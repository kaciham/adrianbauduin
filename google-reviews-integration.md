# Intégration Google Reviews — Guide de réplication

## Vue d'ensemble

Cette documentation décrit le processus complet pour intégrer les avis Google (textes + photos des clients) sur un site Next.js, avec synchronisation automatique via l'API Google Places.

**Stack utilisé :** Next.js 14+ (App Router), TypeScript, Tailwind CSS, Motion (Framer Motion)

---

## Architecture

```
src/
├── lib/
│   └── google-reviews.ts          # Logique de fetch, déduplication, traduction
├── app/
│   ├── api/
│   │   └── sync-reviews/
│   │       └── route.ts           # Endpoint API pour sync manuel
│   └── temoignages-clients/
│       └── page.tsx               # Page des témoignages (ISR 24h)
├── components/
│   └── TestimonialWall.tsx        # Composant d'affichage des avis
public/
└── reviews/                       # Photos des avis (téléchargées manuellement)
scripts/
├── fetch-google-reviews.mjs       # Script de récupération initiale (API)
└── download-review-photos.mjs     # Script de téléchargement des photos
.env.local                         # Clés API
```

---

## Étape 1 — Configuration Google Places API

### 1.1 Obtenir une clé API

1. Aller sur [Google Cloud Console](https://console.cloud.google.com/)
2. Créer un projet (ou utiliser un existant)
3. Activer l'API **Places API**
4. Créer une clé API dans **APIs & Services > Credentials**
5. (Recommandé) Restreindre la clé à l'API Places uniquement

### 1.2 Trouver le Place ID

```bash
curl "https://maps.googleapis.com/maps/api/place/findplacefromtext/json?\
input=NOM+DE+L+ENTREPRISE+VILLE&\
inputtype=textquery&\
fields=place_id,name,formatted_address&\
key=VOTRE_CLE_API"
```

Le `place_id` retourné ressemble à : `ChIJA77O4nrVwkcRGNO7dcmmrb0`

### 1.3 Fichier .env.local

```env
GOOGLE_PLACES_API_KEY=AIzaSy...votre_cle
GOOGLE_PLACE_ID=ChIJ...votre_place_id
```

**Important :** Ajouter `.env.local` au `.gitignore`.

---

## Étape 2 — Récupération des avis (API)

### 2.1 Limitations de l'API Google Places

- **Maximum 5 avis par requête** (limitation Google, pas contournable)
- Deux tris disponibles : `newest` et `most_relevant`
- En combinant les deux tris, on récupère jusqu'à ~8 avis uniques
- Les **photos attachées aux avis** ne sont PAS disponibles via l'API
- Le paramètre `language=fr` retourne les avis traduits en français

### 2.2 Stratégie de récupération maximale

Pour obtenir le maximum d'avis, on fait **3 appels API** :

```typescript
// 1. Avis les plus récents en français
GET /place/details/json?place_id=XXX&fields=reviews&reviews_sort=newest&language=fr&key=XXX

// 2. Avis les plus pertinents en français
GET /place/details/json?place_id=XXX&fields=reviews&reviews_sort=most_relevant&language=fr&key=XXX

// 3. Avis les plus pertinents en anglais (pour récupérer les avis natifs en anglais)
GET /place/details/json?place_id=XXX&fields=reviews&reviews_sort=most_relevant&key=XXX
```

### 2.3 Déduplication

Les avis sont dédupliqués par `author_url` (identifiant unique du compte Google) :

```typescript
const seen = new Map<string, GoogleReview>();

// Priorité aux versions françaises
for (const review of [...frenchNewest, ...frenchRelevant]) {
  if (!seen.has(review.author_url)) {
    seen.set(review.author_url, review);
  }
}

// Ajouter les avis anglais non trouvés en français
for (const review of englishRelevant) {
  if (!seen.has(review.author_url)) {
    seen.set(review.author_url, review);
  }
}
```

### 2.4 Structure d'un avis retourné par l'API

```json
{
  "author_name": "Nom du client",
  "author_url": "https://www.google.com/maps/contrib/XXXXX/reviews",
  "profile_photo_url": "https://lh3.googleusercontent.com/a/...",
  "rating": 5,
  "text": "Texte de l'avis...",
  "time": 1753344487,
  "original_language": "fr",
  "translated": false
}
```

---

## Étape 3 — Récupération des photos des avis (Browser scraping)

L'API Google Places ne fournit **pas** les photos attachées aux avis individuels. Il faut les récupérer via le navigateur.

### 3.1 Méthode manuelle (Chrome DevTools / MCP Chrome)

1. Ouvrir la fiche Google Maps de l'établissement
2. Naviguer vers l'onglet "Avis" (URL avec `!9m1!1b1`)
3. Scroller pour charger tous les avis
4. Cliquer sur les boutons "Plus" pour développer les textes
5. Extraire les URLs des photos via JavaScript :

```javascript
// Script à exécuter dans la console du navigateur sur la page Google Maps
const reviewEls = document.querySelectorAll('[data-review-id]');
const seen = new Map();

reviewEls.forEach(el => {
  const author = el.querySelector('.d4r55')?.textContent?.trim() || '';
  if (!author || seen.has(author)) return;

  const photoBtns = el.querySelectorAll('.KtCyie button.Tya61d');
  const photos = [];
  photoBtns.forEach(btn => {
    const style = btn.getAttribute('style') || '';
    const match = style.match(/url\("?([^")\s]+)"?\)/);
    if (match) {
      // Convertir en haute résolution
      photos.push(match[1].replace(/=w\d+-h\d+-p/, '=w1600-h1200-p'));
    }
  });

  if (photos.length > 0) {
    seen.set(author, photos);
  }
});

console.log(JSON.stringify(Object.fromEntries(seen), null, 2));
```

### 3.2 Téléchargement des photos

Les URLs Google User Content (`lh3.googleusercontent.com/geougc-cs/...`) sont accessibles publiquement. Télécharger avec curl ou fetch :

```bash
curl -L "URL_PHOTO" -o public/reviews/review_nom_auteur_0.jpg
```

Ou via un script Node.js :

```javascript
const res = await fetch(url);
const buffer = Buffer.from(await res.arrayBuffer());
fs.writeFileSync(`public/reviews/review_${safeName}_${index}.jpg`, buffer);
```

### 3.3 Mapping photos → avis

Les photos sont associées aux avis via un mapping manuel dans `google-reviews.ts` :

```typescript
const REVIEW_PHOTOS: Record<string, string[]> = {
  "Nom du Client": [
    "/reviews/review_nom_du_client_0.jpg",
    "/reviews/review_nom_du_client_1.jpg",
  ],
  // ...
};
```

**Ce mapping est la seule partie manuelle** de l'intégration. Il doit être mis à jour quand de nouveaux avis avec photos apparaissent.

---

## Étape 4 — Traductions françaises

Pour les avis rédigés en anglais, ajouter des traductions manuelles :

```typescript
const FRENCH_OVERRIDES: Record<string, string> = {
  "Grace Johnston": "Face au défi d'une cuisine parisienne...",
  "Derek Lum": "Mark a conçu, fabriqué et installé...",
};
```

Si l'avis existe dans `FRENCH_OVERRIDES`, cette version est utilisée. Sinon, le texte retourné par l'API (en français via `language=fr`) est utilisé tel quel.

---

## Étape 5 — Synchronisation automatique (ISR)

### 5.1 Page avec revalidation

```typescript
// src/app/temoignages-clients/page.tsx
export const revalidate = 86400; // 24 heures en secondes

export default async function TemoignagesPage() {
  const temoignages = await fetchGoogleReviews();
  // ... render
}
```

Next.js régénère automatiquement la page toutes les 24h au prochain visiteur.

### 5.2 Endpoint de sync manuel

```typescript
// src/app/api/sync-reviews/route.ts
export const dynamic = "force-dynamic";

export async function GET() {
  const reviews = await fetchGoogleReviews();
  return NextResponse.json({ success: true, count: reviews.length, reviews });
}
```

Appeler `GET /api/sync-reviews` pour vérifier les données à tout moment.

### 5.3 Forcer une revalidation

```bash
# Vérifier les données actuelles
curl http://localhost:3000/api/sync-reviews

# En production, forcer la revalidation ISR via l'API Next.js
curl "https://votresite.fr/api/revalidate?path=/temoignages-clients&secret=VOTRE_SECRET"
```

---

## Étape 6 — Composant d'affichage

### 6.1 Interface des données

```typescript
interface ReviewData {
  nom: string;        // Nom de l'auteur (normalisé)
  note: number;       // Note (1-5)
  date: string;       // "Juillet 2025"
  photo: string;      // URL photo de profil Google
  texte: string;      // Texte de l'avis (en français)
  googleUrl: string;  // Lien vers le profil Google de l'auteur
  photos?: string[];  // Photos de réalisations attachées à l'avis
}
```

### 6.2 Layout recommandé

Le composant `TestimonialWall` utilise une grille statique :

- **1er avis** (le plus de photos) : carte featured pleine largeur, image à gauche / texte à droite
- **Reste** : grille 2-3 colonnes responsive
- Chaque carte est un lien `<a>` vers la fiche Google Maps
- Photos en haut de la carte en grille (1 photo = pleine largeur, 2-4 photos = grille 2x2)
- Étoiles + texte + auteur + icône Google en bas

### 6.3 Schema JSON-LD

Inclure le schema pour le SEO (rich snippets étoiles dans Google) :

```typescript
const jsonLd = {
  "@context": "https://schema.org",
  "@type": "LocalBusiness",
  "name": "Nom de l'entreprise",
  "aggregateRating": {
    "@type": "AggregateRating",
    "ratingValue": "5",
    "reviewCount": "15",
  },
  "review": reviews.map((t) => ({
    "@type": "Review",
    "author": { "@type": "Person", "name": t.nom },
    "reviewBody": t.texte,
    "reviewRating": { "@type": "Rating", "ratingValue": String(t.note) },
  })),
};
```

---

## Checklist pour un nouveau projet

1. [ ] Créer un projet Google Cloud + activer Places API + créer clé API
2. [ ] Trouver le Place ID via l'API findplacefromtext
3. [ ] Créer `.env.local` avec `GOOGLE_PLACES_API_KEY` et `GOOGLE_PLACE_ID`
4. [ ] Copier `src/lib/google-reviews.ts` et adapter :
   - `REVIEW_PHOTOS` (mapping photos → auteurs)
   - `FRENCH_OVERRIDES` (traductions des avis anglais)
   - `SKIP_AUTHORS` (doublons à exclure)
5. [ ] Copier `src/app/api/sync-reviews/route.ts`
6. [ ] Copier `src/components/TestimonialWall.tsx`
7. [ ] Créer la page des témoignages avec `revalidate = 86400`
8. [ ] Scraper les photos des avis via Chrome (script JS ci-dessus)
9. [ ] Télécharger les photos dans `public/reviews/`
10. [ ] Mettre à jour le mapping `REVIEW_PHOTOS`
11. [ ] Tester avec `curl /api/sync-reviews`
12. [ ] Ajouter `reviews/` dans `next.config.ts` > `images.remotePatterns` si nécessaire

---

## Coûts API

- **Places API** : ~17$ pour 1000 requêtes Place Details
- Avec ISR 24h : ~30 requêtes/mois (3 appels x 1 revalidation/jour)
- **Coût mensuel estimé : < 1$**

---

## Limitations connues

| Limitation | Contournement |
|---|---|
| API limitée à 5 avis/requête | 3 appels combinés (newest FR, relevant FR, relevant EN) |
| Photos des avis non disponibles via API | Scraping manuel via Chrome |
| Pas de webhook Google pour nouveaux avis | ISR (revalidation périodique) |
| Avis traduits automatiquement en anglais | Paramètre `language=fr` + overrides manuels |
| Doublons (même personne, 2 comptes Google) | `SKIP_AUTHORS` pour exclure les doublons |
