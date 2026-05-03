# SEO — Semaines 3-4 (Problèmes médiums)

> Délai cible : dans les 4 semaines suivant la semaine 1

---

## 10. Schema `openingHoursSpecification` invalide

**Fichier :** `src/app/layout.tsx` ou le composant qui contient le JSON-LD LocalBusiness

**Problème :** Les jours sont fournis avec des URLs complètes au lieu de simples strings.

```json
// ❌ Actuel
"dayOfWeek": ["http://schema.org/Monday"]

// ✅ Correct
"dayOfWeek": ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"]
```

---

## 11. Schémas Schema.org manquants

Ajouter dans `src/app/layout.tsx` (ou dans un composant dédié `JsonLd.tsx`) :

### Person (Knowledge Graph)
```json
{
  "@context": "https://schema.org",
  "@type": "Person",
  "name": "Adrian Bauduin",
  "jobTitle": "Ébéniste designer",
  "url": "https://adrianbauduin.com",
  "sameAs": [],
  "address": {
    "@type": "PostalAddress",
    "addressLocality": "Lambersart",
    "addressRegion": "Hauts-de-France",
    "addressCountry": "FR"
  }
}
```

### WebSite avec SearchAction (Sitelinks)
```json
{
  "@context": "https://schema.org",
  "@type": "WebSite",
  "name": "Adrian Bauduin",
  "url": "https://adrianbauduin.com",
  "potentialAction": {
    "@type": "SearchAction",
    "target": "https://adrianbauduin.com/?q={search_term_string}",
    "query-input": "required name=search_term_string"
  }
}
```

### Service × 3 dans `hasOfferCatalog`
```json
{
  "@context": "https://schema.org",
  "@type": "LocalBusiness",
  "hasOfferCatalog": {
    "@type": "OfferCatalog",
    "name": "Services de création",
    "itemListElement": [
      { "@type": "Offer", "itemOffered": { "@type": "Service", "name": "Gravure laser" } },
      { "@type": "Offer", "itemOffered": { "@type": "Service", "name": "Impression UV" } },
      { "@type": "Offer", "itemOffered": { "@type": "Service", "name": "Découpe CNC" } }
    ]
  }
}
```

---

## 12. Ajouter des liens vers `/faq` et `/ebeniste-lille` dans la navigation

**Fichier :** `src/app/components/Footer.tsx`

Ces pages existent et ont du contenu SEO fort mais sont inaccessibles sans connaître l'URL. Les ajouter au footer au minimum.

---

## 13. Remplacer `bg-fixed` (parallax CSS) par une alternative compositable

**Fichier :** composant(s) utilisant `background-attachment: fixed`

**Problème :** `bg-fixed` / `background-attachment: fixed` est ignoré sur iOS Safari et désactive la composition GPU sur mobile → CLS + jank.

**Fix :** Utiliser `transform: translateY()` via un scroll listener, ou supprimer l'effet parallax sur mobile avec une media query :
```css
@media (max-width: 768px) {
  .parallax-bg {
    background-attachment: scroll;
  }
}
```

---

## 14. Réserver `min-height` pour SociableKit et section Partenaires

**Fichier :** composant(s) `GoogleReviews.tsx` et `Collaborations.tsx`

**Problème :** Les widgets se chargent côté client sans espace réservé → layout shift (CLS).

```tsx
// Avant
<div id="sociablekit-widget"></div>

// Après
<div id="sociablekit-widget" style={{ minHeight: '300px' }}></div>
```

---

## 15. Mentions légales + Politique de confidentialité (obligation légale RGPD)

**Problème :** Le site collecte des données via un formulaire de contact, GTM et Google Analytics sans page légale. Obligation en France pour tout site commercial.

**À créer :**
- `src/app/mentions-legales/page.tsx`
- `src/app/politique-confidentialite/page.tsx`

**Contenu minimum mentions légales :**
- Éditeur : nom, adresse, SIRET/numéro de déclaration
- Hébergeur : Vercel Inc., 340 Pine Street, San Francisco
- Contact : email professionnel

**Contenu minimum politique de confidentialité :**
- Données collectées (formulaire de contact, analytics)
- Durée de conservation
- Droits RGPD (accès, rectification, suppression)
- Contact DPO ou responsable
