-- ============================================================
-- AyeStream — Schéma Supabase (PostgreSQL)
-- À exécuter dans Supabase SQL Editor (Project > SQL Editor > New query)
-- ============================================================

-- Extension pour générer des UUID
create extension if not exists "pgcrypto";

-- ------------------------------------------------------------
-- ENUMS
-- ------------------------------------------------------------
do $$ begin
  create type product_type as enum ('automatic', 'manual');
exception
  when duplicate_object then null;
end $$;

do $$ begin
  create type product_category as enum ('streaming', 'ia', 'musique', 'autre');
exception
  when duplicate_object then null;
end $$;

do $$ begin
  create type payment_status as enum ('pending', 'paid', 'failed', 'cancelled', 'refunded');
exception
  when duplicate_object then null;
end $$;

do $$ begin
  create type order_fulfillment_status as enum ('awaiting_payment', 'delivered', 'whatsapp_pending', 'whatsapp_sent', 'failed');
exception
  when duplicate_object then null;
end $$;

-- ------------------------------------------------------------
-- TABLE: products
-- Catalogue des offres vendues (automatique ou manuel WhatsApp)
-- ------------------------------------------------------------
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  category product_category not null default 'streaming',
  type product_type not null default 'automatic',
  price integer not null check (price >= 0), -- prix en FCFA (entier, pas de décimales)
  compare_at_price integer check (compare_at_price >= 0),
  image text,
  description text not null default '',
  features text[] not null default '{}', -- liste des avantages affichés sur la fiche produit
  duration_label text default '1 mois', -- ex: "1 mois", "3 mois", "1 an"
  active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_products_active on public.products (active);
create index if not exists idx_products_category on public.products (category);
create index if not exists idx_products_slug on public.products (slug);

-- ------------------------------------------------------------
-- TABLE: accounts
-- Stock de comptes prêts à être assignés automatiquement
-- (Netflix, Disney+, Prime Video, Crunchyroll, Paramount+...)
-- ------------------------------------------------------------
create table if not exists public.accounts (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete cascade,
  service text not null, -- ex: "Netflix Premium"
  email text not null,
  password text not null, -- voir note sécurité en bas de fichier
  profile_info text, -- ex: "Profil 2 — code PIN 1234"
  available boolean not null default true,
  assigned_to uuid,
 assigned_at timestamptz,
  created_at timestamptz not null default now()
);

-- ------------------------------------------------------------
-- TABLE: orders
-- Commandes clients
-- ------------------------------------------------------------
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique, -- référence courte affichée au client, ex: AYE-7F3K2Q
  product_id uuid not null references public.products (id),
  product_title text not null, -- snapshot au moment de la commande (au cas où le produit change)
  product_price integer not null,
  product_type product_type not null,
  customer_email text not null,
  customer_phone text,
  activation_email text, -- email à activer pour les services manuels (Spotify, ChatGPT, etc.)
  payment_status payment_status not null default 'pending',
  fulfillment_status order_fulfillment_status not null default 'awaiting_payment',
  fedapay_transaction_id text,
  fedapay_reference text,
  account_id uuid references public.accounts (id), -- compte auto-assigné si type=automatic
  whatsapp_link text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_orders_status on public.orders (payment_status);
create index if not exists idx_orders_email on public.orders (customer_email);
create index if not exists idx_orders_created on public.orders (created_at desc);
create index if not exists idx_orders_fedapay_tx on public.orders (fedapay_transaction_id);

-- Add the FK from accounts.assigned_to now that orders exists
do $$ begin
  alter table public.accounts
    add constraint accounts_assigned_to_fkey
    foreign key (assigned_to) references public.orders (id) on delete set null;
exception
  when duplicate_object then null;
end $$;

create index if not exists idx_accounts_available on public.accounts (product_id, available);

-- ------------------------------------------------------------
-- TABLE: settings
-- Branding dynamique (logo, favicon, couleurs, bannières) — ligne unique
-- ------------------------------------------------------------
create table if not exists public.settings (
  id integer primary key default 1,
  site_name text not null default 'AyeStream',
  logo_url text,
  favicon_url text,
  primary_color text not null default '#39D10A',
  secondary_color text not null default '#1A1A1A',
  banner_url text,
  banner_text text,
  whatsapp_number text,
  updated_at timestamptz not null default now(),
  constraint settings_singleton check (id = 1)
);

insert into public.settings (id, logo_url, favicon_url)
values (1, '/branding/ayestream-icon-512.png', '/branding/ayestream-icon-512.png')
  on conflict (id) do nothing;

-- ------------------------------------------------------------
-- TRIGGERS — updated_at automatique
-- ------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists trg_products_updated_at on public.products;
create trigger trg_products_updated_at
  before update on public.products
  for each row execute function public.set_updated_at();

drop trigger if exists trg_orders_updated_at on public.orders;
create trigger trg_orders_updated_at
  before update on public.orders
  for each row execute function public.set_updated_at();

drop trigger if exists trg_settings_updated_at on public.settings;
create trigger trg_settings_updated_at
  before update on public.settings
  for each row execute function public.set_updated_at();

-- ------------------------------------------------------------
-- FUNCTION: assign_available_account
-- Assigne atomiquement un compte disponible à une commande
-- (utilise FOR UPDATE SKIP LOCKED pour éviter les doubles-assignations
-- en cas de paiements simultanés). Appelée depuis le backend via RPC
-- avec la clé service_role.
-- ------------------------------------------------------------
create or replace function public.assign_available_account(
  p_product_id uuid,
  p_order_id uuid
)
returns table (
  account_id uuid,
  service text,
  account_email text,
  account_password text,
  profile_info text
)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_account record;
begin
  select a.id, a.service, a.email, a.password, a.profile_info
  into v_account
  from public.accounts a
  where a.product_id = p_product_id
    and a.available = true
  order by a.created_at asc
  limit 1
  for update skip locked;

  if not found then
    return; -- aucun compte disponible : la table reste vide
  end if;

  update public.accounts
  set available = false,
      assigned_to = p_order_id,
      assigned_at = now()
  where id = v_account.id;

  account_id := v_account.id;
  service := v_account.service;
  account_email := v_account.email;
  account_password := v_account.password;
  profile_info := v_account.profile_info;
  return next;
end;
$$;

-- ------------------------------------------------------------
-- ROW LEVEL SECURITY
-- ------------------------------------------------------------
alter table public.products enable row level security;
alter table public.accounts enable row level security;
alter table public.orders enable row level security;
alter table public.settings enable row level security;

-- Lecture publique des produits actifs uniquement (frontend, clé anon)
drop policy if exists "Public can read active products" on public.products;
create policy "Public can read active products"
  on public.products for select
  using (active = true);

-- Lecture publique des settings (branding affiché sur le site)
drop policy if exists "Public can read settings" on public.settings;
create policy "Public can read settings"
  on public.settings for select
  using (true);

-- Les tables "accounts" et "orders" contiennent des données sensibles
-- (identifiants de comptes, emails clients). Aucun accès anon : tout passe
-- exclusivement par les API routes serveur avec la clé SUPABASE_SERVICE_ROLE_KEY,
-- qui contourne RLS. Les utilisateurs authentifiés admin (Supabase Auth)
-- peuvent lire/écrire via les policies ci-dessous.

drop policy if exists "Admins manage products" on public.products;
create policy "Admins manage products"
  on public.products for all
  using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');

drop policy if exists "Admins manage accounts" on public.accounts;
create policy "Admins manage accounts"
  on public.accounts for all
  using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');

drop policy if exists "Admins manage orders" on public.orders;
create policy "Admins manage orders"
  on public.orders for all
  using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');

drop policy if exists "Admins manage settings" on public.settings;
create policy "Admins manage settings"
  on public.settings for update
  using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');

-- ------------------------------------------------------------
-- DONNÉES DE DÉMARRAGE (optionnel — à adapter/supprimer)
-- ------------------------------------------------------------
insert into public.products (title, slug, category, type, price, image, description, features, duration_label, sort_order)
values
  ('Netflix Premium', 'netflix-premium', 'streaming', 'automatic', 3500, '/images/products/netflix.jpg',
   'Accès Netflix Premium 4K Ultra HD, livré automatiquement par email dès paiement confirmé.',
   array['Qualité 4K Ultra HD', 'Jusqu''à 4 écrans simultanés', 'Livraison automatique immédiate', 'Support réactif 7j/7'],
   '1 mois', 1),
  ('Disney+ Standard', 'disney-plus-standard', 'streaming', 'automatic', 3000, '/images/products/disney.jpg',
   'Accès Disney+ complet : films, séries, Marvel, Star Wars, Pixar et National Geographic.',
   array['Catalogue complet Disney/Marvel/Star Wars', 'Livraison automatique immédiate', 'Compatible TV, mobile, PC'],
   '1 mois', 2),
  ('Prime Video', 'prime-video', 'streaming', 'automatic', 2500, '/images/products/prime.jpg',
   'Accès Prime Video pour profiter des films et séries Amazon Original.',
   array['Catalogue Amazon Original', 'Livraison automatique immédiate'],
   '1 mois', 3),
  ('Crunchyroll Premium', 'crunchyroll-premium', 'streaming', 'automatic', 2500, '/images/products/crunchyroll.jpg',
   'Tout l''anime en simulcast, sans publicité, en qualité optimale.',
   array['Simulcast sans publicité', 'Livraison automatique immédiate'],
   '1 mois', 4),
  ('Paramount+', 'paramount-plus', 'streaming', 'automatic', 2500, '/images/products/paramount.jpg',
   'Accès Paramount+ : films, séries originales et sport.',
   array['Films et séries originales', 'Livraison automatique immédiate'],
   '1 mois', 5),
  ('Spotify Premium', 'spotify-premium', 'musique', 'manual', 2000, '/images/products/spotify.jpg',
   'Musique en illimité sans publicité, qualité audio supérieure. Activation manuelle sous 24h via WhatsApp.',
   array['Sans publicité', 'Téléchargement hors-ligne', 'Activation via WhatsApp sous 24h'],
   '1 mois', 6),
  ('Apple Music', 'apple-music', 'musique', 'manual', 2000, '/images/products/apple-music.jpg',
   'Accès Apple Music illimité. Activation manuelle sous 24h via WhatsApp.',
   array['Catalogue complet', 'Activation via WhatsApp sous 24h'],
   '1 mois', 7),
  ('ChatGPT Plus', 'chatgpt-plus', 'ia', 'manual', 8000, '/images/products/chatgpt.jpg',
   'Accès prioritaire à ChatGPT Plus, GPT-4 et outils avancés. Activation manuelle via WhatsApp.',
   array['Accès GPT-4 prioritaire', 'Réponses plus rapides', 'Activation via WhatsApp sous 24h'],
   '1 mois', 8),
  ('Claude IA Pro', 'claude-ia-pro', 'ia', 'manual', 8000, '/images/products/claude.jpg',
   'Accès Claude Pro pour vos projets, votre code et votre rédaction. Activation manuelle via WhatsApp.',
   array['Limites d''usage étendues', 'Accès aux derniers modèles', 'Activation via WhatsApp sous 24h'],
   '1 mois', 9),
  ('Grok IA', 'grok-ia', 'ia', 'manual', 7000, '/images/products/grok.jpg',
   'Accès Grok IA. Activation manuelle via WhatsApp.',
   array['Accès aux fonctionnalités premium', 'Activation via WhatsApp sous 24h'],
   '1 mois', 10)
on conflict (slug) do nothing;

-- ------------------------------------------------------------
-- NOTE DE SÉCURITÉ IMPORTANTE
-- ------------------------------------------------------------
-- Les identifiants stockés dans "accounts.password" sont en clair pour
-- permettre leur envoi automatique par email après assignation. Cette
-- table n'est JAMAIS exposée au frontend (RLS + accès exclusif via
-- service_role côté serveur). Pour un niveau de sécurité supérieur en
-- production, envisager un chiffrement applicatif (ex: pgsodium / AES)
-- avec déchiffrement uniquement au moment de l'envoi de l'email.
