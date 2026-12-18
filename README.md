# AyeStream

Plateforme web complète de vente d'accès premium (streaming, intelligence artificielle, musique) avec **livraison automatique par email** pour certains services et **activation manuelle accompagnée via WhatsApp** pour d'autres — paiement sécurisé via **FedaPay**.

![Stack](https://img.shields.io/badge/Next.js-14-black) ![Stack](https://img.shields.io/badge/TypeScript-5-blue) ![Stack](https://img.shields.io/badge/Supabase-PostgreSQL-3ECF8E) ![Stack](https://img.shields.io/badge/TailwindCSS-3-38BDF8)

---

## 1. Aperçu fonctionnel

| Fonctionnalité | Détail |
|---|---|
| Catalogue public | Pages Offres / Détail produit, filtres par catégorie |
| Paiement | FedaPay (Mobile Money & carte bancaire), webhook signé |
| Livraison automatique | Netflix, Disney+, Prime Video, Crunchyroll, Paramount+ — assignation atomique d'un compte en stock + email Resend |
| Activation manuelle | Spotify, Apple Music, ChatGPT, Claude IA, Grok IA — lien WhatsApp pré-rempli, **affiché uniquement après paiement confirmé côté serveur** |
| Back-office admin | Produits, comptes (stock), commandes (+ export CSV), branding dynamique, statistiques |
| Sécurité | RLS Supabase, clé service_role serveur uniquement, signature webhook FedaPay, rate limiting, validation Zod partout |

---

## 2. Stack technique

- **Frontend** : Next.js 14 (App Router) + TypeScript + TailwindCSS + Framer Motion + Lucide React
- **Backend** : Next.js API Routes (Route Handlers)
- **Base de données** : Supabase (PostgreSQL + Auth + RLS)
- **Emails** : Resend + React Email
- **Paiement** : FedaPay API
- **Déploiement** : Vercel

---

## 3. Structure du projet

```
ayestream/
├── middleware.ts                 # Protection des routes /admin/* (session Supabase Auth)
├── supabase/
│   └── schema.sql                # Schéma complet : tables, RLS, fonctions, données de démo
├── public/
│   ├── favicon.ico
│   └── branding/                 # Logo AyeStream (icône + logo complet, fond transparent)
└── src/
    ├── app/
    │   ├── page.tsx               # Accueil
    │   ├── offres/                # Catalogue + filtres
    │   ├── produit/[slug]/        # Détail produit
    │   ├── checkout/[slug]/       # Tunnel d'achat
    │   ├── confirmation/[orderId]/# Confirmation (email livré / bouton WhatsApp)
    │   ├── admin/
    │   │   ├── login/             # Connexion admin (hors sidebar)
    │   │   └── (dashboard)/       # Produits, Comptes, Commandes, Stats, Branding
    │   └── api/
    │       ├── orders/            # Création + lecture de commande
    │       ├── payment/initiate/  # Création transaction FedaPay
    │       ├── payment/webhook/   # ⚠️ Source de vérité du paiement
    │       ├── products/          # Catalogue public
    │       └── admin/             # CRUD protégé (produits, comptes, commandes, branding, stats)
    ├── components/
    │   ├── ui/                    # Button, Card, Input, Badge, Select...
    │   ├── layout/                # Header, Footer, BrandTheme (couleurs dynamiques)
    │   ├── home/                  # Sections de la page d'accueil
    │   ├── products/               # ProductCard, ProductGrid, CategoryFilter
    │   ├── checkout/, confirmation/, admin/
    │   └── icons/WhatsAppIcon.tsx # Icône WhatsApp en SVG (style Lucide), pas d'emoji
    ├── emails/                    # Templates React Email (confirmation, livraison, support)
    ├── lib/
    │   ├── supabase/{client,server,admin}.ts
    │   ├── fedapay.ts             # Création transaction + vérification signature webhook
    │   ├── resend.ts
    │   ├── whatsapp.ts            # Génération du lien wa.me pré-rempli
    │   ├── rate-limit.ts          # Anti-spam basique
    │   ├── auth-guard.ts          # Vérification session admin dans les routes API
    │   └── validations.ts         # Schémas Zod (checkout, produit, compte, settings)
    └── types/index.ts
```

---

## 4. Prérequis

- Node.js ≥ 18.17
- Un compte [Supabase](https://supabase.com) (gratuit)
- Un compte [Resend](https://resend.com) (gratuit)
- Un compte [FedaPay](https://fedapay.com) (sandbox puis live)
- Un compte [Vercel](https://vercel.com) pour le déploiement
- Un numéro WhatsApp Business

---

## 5. Installation locale

```bash
# 1. Installer les dépendances
npm install

# 2. Copier le fichier d'environnement et renseigner vos clés
cp .env.example .env.local

# 3. Lancer le serveur de développement
npm run dev
```

Le site est accessible sur `http://localhost:3000`, l'admin sur `http://localhost:3000/admin`.

---

## 6. Configuration Supabase

### 6.1 Créer le projet et exécuter le schéma

1. Créez un nouveau projet sur [supabase.com](https://supabase.com).
2. Allez dans **SQL Editor > New query**, collez le contenu de `supabase/schema.sql`, puis exécutez-le.
   - Crée les tables `products`, `accounts`, `orders`, `settings`.
   - Active les Row Level Security policies (lecture publique du catalogue/branding uniquement ; `accounts`/`orders` réservées au backend + admins authentifiés).
   - Crée la fonction `assign_available_account` (assignation atomique d'un compte, anti-double-vente avec `FOR UPDATE SKIP LOCKED`).
   - Insère 10 produits de démonstration (à adapter ou supprimer depuis l'admin).
3. Récupérez vos clés dans **Project Settings > API** :
   - `Project URL` → `NEXT_PUBLIC_SUPABASE_URL`
   - `anon public` → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `service_role` (⚠️ secrète) → `SUPABASE_SERVICE_ROLE_KEY`

### 6.2 Créer un compte administrateur

Dans **Authentication > Users > Add user**, créez un utilisateur avec l'email/mot de passe qui serviront à se connecter sur `/admin/login`. Ce compte aura automatiquement les droits admin grâce aux policies RLS (`auth.role() = 'authenticated'`).

### 6.3 Héberger des images (logo, visuels produits)

Créez un bucket public dans **Storage** (ex: `assets`) pour héberger vos visuels de produits, votre logo ou favicon personnalisés, puis collez les URLs publiques générées dans l'admin (Produits / Branding). Le logo AyeStream par défaut est déjà inclus dans `public/branding/` et préconfiguré dans `schema.sql`.

---

## 7. Configuration FedaPay

1. Créez un compte sur [fedapay.com](https://fedapay.com), démarrez en mode **sandbox**.
2. Récupérez votre clé secrète (`FEDAPAY_SECRET_KEY`) et publique (`NEXT_PUBLIC_FEDAPAY_PUBLIC_KEY`) dans le dashboard FedaPay.
3. Configurez un **webhook** pointant vers :
   ```
   https://votre-domaine.com/api/payment/webhook
   ```
   sur l'événement `transaction.approved`.
4. Renseignez le secret de signature du webhook dans `FEDAPAY_WEBHOOK_SECRET`.
5. Une fois vos tests validés, repassez `FEDAPAY_ENVIRONMENT=live` avec vos clés de production.

**Important — flux de confirmation** : le frontend ne fait jamais confiance à une redirection client pour valider un paiement. Seul `/api/payment/webhook` (1) vérifie la signature FedaPay, (2) re-vérifie le statut réel de la transaction auprès de l'API FedaPay, puis (3) marque la commande comme payée et déclenche la livraison. C'est aussi ce webhook qui génère le lien WhatsApp — la page de confirmation ne l'affiche que lorsque `payment_status === 'paid'`.

---

## 8. Configuration Resend

1. Créez un compte sur [resend.com](https://resend.com).
2. Vérifiez votre domaine d'envoi (ou utilisez le domaine de test `onboarding@resend.dev` en développement).
3. Générez une clé API → `RESEND_API_KEY`.
4. Renseignez `RESEND_FROM_EMAIL` avec une adresse de votre domaine vérifié, ex: `AyeStream <commandes@votredomaine.com>`.

Templates inclus dans `src/emails/` : confirmation de paiement, livraison d'accès, message support.

---

## 9. Configuration WhatsApp

Renseignez `NEXT_PUBLIC_WHATSAPP_NUMBER` au format international sans `+` ni espace (ex: `22900000000`). Ce numéro peut aussi être modifié depuis **Admin > Branding**.

---

## 10. Variables d'environnement

Voir `.env.example` pour la liste complète et commentée. Résumé :

| Variable | Description |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Accès public Supabase (RLS) |
| `SUPABASE_SERVICE_ROLE_KEY` | Accès serveur complet — **jamais exposé au frontend** |
| `RESEND_API_KEY` / `RESEND_FROM_EMAIL` | Envoi d'emails transactionnels |
| `FEDAPAY_SECRET_KEY` / `FEDAPAY_WEBHOOK_SECRET` / `FEDAPAY_ENVIRONMENT` | Paiement |
| `NEXT_PUBLIC_WHATSAPP_NUMBER` | Numéro pour l'activation manuelle |
| `ADMIN_SESSION_SECRET` | Réservé à un usage futur de signature de session personnalisée |
| `NEXT_PUBLIC_SITE_URL` | URL publique du site (callback FedaPay, sitemap, OG) |
| `RATE_LIMIT_MAX_REQUESTS` / `RATE_LIMIT_WINDOW_MS` | Anti-spam des routes publiques |

---

## 11. Déploiement sur Vercel

1. Poussez le projet sur GitHub/GitLab.
2. Sur [vercel.com](https://vercel.com), importez le dépôt.
3. Renseignez toutes les variables de `.env.example` dans **Project Settings > Environment Variables**.
4. Définissez `NEXT_PUBLIC_SITE_URL` avec votre domaine de production.
5. Déployez. Mettez ensuite à jour l'URL du webhook FedaPay avec votre domaine Vercel/personnalisé.

Le projet est 100% compatible avec le plan gratuit Vercel + Supabase + Resend pour démarrer.

---

## 12. Sécurité — ce qui est déjà en place

- **RLS Supabase** : `products`/`settings` lisibles publiquement (lecture seule) ; `accounts`/`orders` accessibles uniquement via la clé `service_role` (backend) ou un admin authentifié.
- **Clé service_role** jamais importée côté client (fichiers `src/lib/supabase/admin.ts`, utilisés exclusivement dans des Route Handlers / Server Components).
- **Webhook FedaPay signé** : vérification HMAC + re-vérification du statut auprès de l'API FedaPay avant toute mise à jour (`src/lib/fedapay.ts`, `src/app/api/payment/webhook/route.ts`).
- **Assignation de comptes atomique** : fonction PostgreSQL `assign_available_account` avec `FOR UPDATE SKIP LOCKED` pour éviter qu'un même compte soit vendu deux fois en cas de paiements simultanés.
- **Validation systématique** des entrées (Zod) sur toutes les routes API publiques et admin.
- **Rate limiting** basique sur les routes sensibles (création de commande, initiation de paiement, login admin).
- **Authentification admin** via Supabase Auth + `middleware.ts` qui protège toutes les routes `/admin/*`.
- **En-têtes de sécurité HTTP** (`X-Frame-Options`, `X-Content-Type-Options`, etc.) définis dans `next.config.js`.
- **WhatsApp affiché uniquement après confirmation réelle du paiement**, jamais avant.

### À renforcer pour une mise en production à fort trafic
- Remplacer le rate limiter en mémoire par Upstash Redis (multi-instance).
- Chiffrer `accounts.password` au repos (ex: pgsodium) avec déchiffrement au moment de l'envoi email.
- Ajouter un CAPTCHA (ex: Cloudflare Turnstile) sur le formulaire de checkout si besoin.
- Mettre en place une rotation régulière des clés API.

---

## 13. Modèle de données (résumé)

- **products** — catalogue (titre, slug, catégorie, type `automatic`/`manual`, prix, image, avantages...)
- **accounts** — stock de comptes prêts à être assignés (service, email, mot de passe, disponibilité)
- **orders** — commandes (statuts paiement/livraison, email client, email d'activation, lien WhatsApp généré)
- **settings** — branding (logo, favicon, couleurs, bannière, numéro WhatsApp) — ligne unique

Voir `supabase/schema.sql` pour le détail complet (types, contraintes, index, policies).

---

## 14. Scripts disponibles

```bash
npm run dev         # Serveur de développement
npm run build        # Build de production
npm run start         # Démarrer le build de production
npm run lint           # ESLint
npm run type-check      # Vérification TypeScript sans build
```

---

## 15. Charte graphique

| Couleur | Usage |
|---|---|
| `#1A1A1A` | Noir doux (fond sombre, texte principal) |
| `#39D10A` | Vert principal (CTA, accents) |
| `#FFFFFF` | Blanc |
| `#F3F4F6` | Gris clair (fonds secondaires) |

Polices : **Sora** (titres) / **Inter** (texte courant) / **JetBrains Mono** (données techniques), chargées via `next/font/google`. Toutes les icônes utilisent **Lucide React**, complété par une icône WhatsApp SVG sur-mesure (`src/components/icons/WhatsAppIcon.tsx`) au même style — aucun emoji n'est utilisé dans l'interface.

Le logo fourni est inclus dans `public/branding/` (versions icône seule et logo complet, fond transparent) et préconfiguré comme branding par défaut. Modifiable à tout moment depuis **Admin > Branding**.

---

## 16. Support

Pour toute question sur l'architecture ou l'extension du projet (paniers multi-produits, codes promo, abonnements récurrents, multi-langue...), la base de code est structurée pour être facilement étendue : ajoutez vos tables dans `supabase/schema.sql`, vos types dans `src/types`, vos routes dans `src/app/api`, et vos composants dans `src/components`.
