-- =====================================================================
-- AyeStream — Catalogue des offres
-- À exécuter dans Supabase > SQL Editor, APRÈS schema.sql.
--
-- Rejouable sans risque : chaque offre est identifiée par son slug.
-- Si elle existe déjà, elle est mise à jour ; sinon elle est créée.
-- Les autres offres de la base ne sont pas modifiées.
--
-- image = null : le site affiche la carte visuelle du service.
-- Pour utiliser une vraie image, renseignez son URL dans l'admin
-- (Produits > modifier > Image).
--
-- Livraison :
--   automatic -> un compte du stock (admin > Comptes) est envoyé par
--                email après paiement. Sans compte en stock, la commande
--                passe « à traiter » dans l'admin.
--   manual    -> activation accompagnée sur WhatsApp après paiement.
-- =====================================================================

insert into public.products
  (title, slug, category, type, price, compare_at_price, image, description, features, duration_label, active, sort_order)
values
  ('Netflix', 'netflix-premium', 'streaming', 'automatic', 2500, null, null,
   'Films et séries Netflix. Vos identifiants sont envoyés par email dès que FedaPay confirme le paiement.',
   array['Accès d''un mois', 'Identifiants envoyés par email', 'Support WhatsApp 7j/7'],
   '1 mois', true, 1),

  ('Disney+', 'disney-plus-standard', 'streaming', 'automatic', 4000, null, null,
   'Disney, Pixar, Marvel, Star Wars et National Geographic. Identifiants envoyés par email après confirmation du paiement.',
   array['Accès d''un mois', 'Identifiants envoyés par email', 'Support WhatsApp 7j/7'],
   '1 mois', true, 2),

  ('Prime Video', 'prime-video', 'streaming', 'automatic', 2500, null, null,
   'Films, séries et Amazon Originals. Identifiants envoyés par email après confirmation du paiement.',
   array['Accès d''un mois', 'Identifiants envoyés par email', 'Support WhatsApp 7j/7'],
   '1 mois', true, 3),

  ('Crunchyroll', 'crunchyroll-premium', 'streaming', 'automatic', 2500, null, null,
   'Le catalogue anime de Crunchyroll, en simulcast. Identifiants envoyés par email après confirmation du paiement.',
   array['Accès d''un mois', 'Identifiants envoyés par email', 'Support WhatsApp 7j/7'],
   '1 mois', true, 4),

  ('Paramount+', 'paramount-plus', 'streaming', 'automatic', 4000, null, null,
   'Films, séries originales Paramount+. Identifiants envoyés par email après confirmation du paiement.',
   array['Accès d''un mois', 'Identifiants envoyés par email', 'Support WhatsApp 7j/7'],
   '1 mois', true, 5),

  ('Spotify Premium', 'spotify-premium', 'musique', 'manual', 1500, null, null,
   'Musique sans publicité et en écoute hors ligne. Activation accompagnée sur WhatsApp après confirmation du paiement.',
   array['Accès d''un mois', 'Sans publicité, écoute hors ligne', 'Activation sur WhatsApp'],
   '1 mois', true, 6),

  ('Apple Music', 'apple-music', 'musique', 'manual', 2000, null, null,
   'Le catalogue Apple Music en illimité. Activation accompagnée sur WhatsApp après confirmation du paiement.',
   array['Accès d''un mois', 'Catalogue complet', 'Activation sur WhatsApp'],
   '1 mois', true, 7),

  ('Pack Apple — Music, TV+ et iCloud+ 400 Go', 'pack-apple', 'musique', 'manual', 5000, null, null,
   'Trois abonnements Apple en un : Apple Music, Apple TV+ et iCloud+ avec 400 Go de stockage. Activation accompagnée sur WhatsApp après confirmation du paiement.',
   array['Apple Music', 'Apple TV+', 'iCloud+ 400 Go', 'Activation sur WhatsApp'],
   '1 mois', true, 8),

  -- Snapchat+ : créées MASQUÉES, sans prix. Renseignez le prix dans
  -- l'admin (Produits) puis activez « Visible sur le site ».
  ('Snapchat+ — 1 mois', 'snapchat-plus-mensuel', 'autre', 'manual', 0, null, null,
   'Abonnement Snapchat+ d''un mois. Activation accompagnée sur WhatsApp après confirmation du paiement.',
   array['Fonctionnalités Snapchat+', 'Activation sur WhatsApp'],
   '1 mois', false, 9),

  ('Snapchat+ — 12 mois', 'snapchat-plus-annuel', 'autre', 'manual', 0, null, null,
   'Abonnement Snapchat+ d''un an. Activation accompagnée sur WhatsApp après confirmation du paiement.',
   array['Fonctionnalités Snapchat+', 'Activation sur WhatsApp'],
   '12 mois', false, 10)

on conflict (slug) do update set
  title            = excluded.title,
  category         = excluded.category,
  type             = excluded.type,
  -- prix 0 (Snapchat+) : on conserve le prix déjà saisi dans l'admin
  price            = case when excluded.price = 0 then public.products.price else excluded.price end,
  compare_at_price = excluded.compare_at_price,
  image            = excluded.image,
  description      = excluded.description,
  features         = excluded.features,
  duration_label   = excluded.duration_label,
  -- une offre Snapchat déjà rendue visible avec un prix n'est pas re-masquée
  active           = case when excluded.price = 0 then public.products.active else excluded.active end,
  sort_order       = excluded.sort_order,
  updated_at       = now();
