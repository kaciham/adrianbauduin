# SEO — Backlog (Problèmes faibles)

> À traiter quand les semaines 1-4 sont terminées

---

## 16. Email professionnel

**Problème :** `bauduin.adrian@gmail.com` visible dans le schema et/ou le formulaire de contact.

**Fix :** Créer `contact@adrianbauduin.com` via Vercel (Email Routing) ou un service comme Zoho Mail / Brevo.

---

## 17. Supprimer la balise `keywords` inutile

**Fichier :** `src/app/layout.tsx`

```ts
// Supprimer — ignoré par Google depuis 2009
keywords: 'ébéniste Lille, trophée bois...',
```

---

## 18. Faute grammaticale dans `About.tsx`

**Fichier :** `src/app/components/About.tsx`

```
❌ "un trophées en bois"
✅ "un trophée en bois"
```

---

## 19. Supprimer les `preconnect` Google Fonts orphelins

**Fichier :** `src/app/layout.tsx`

La police est self-hostée en woff2 mais les balises `<link rel="preconnect" href="https://fonts.googleapis.com">` sont toujours présentes. Les supprimer pour éviter une connexion réseau inutile.

---

## 20. H1 homepage sans nom ni ville

**Fichier :** `src/app/components/Hero.tsx`

**Suggestion :**
```
❌ Titre actuel sans nom/ville
✅ "Adrian Bauduin — Trophées en bois à Lille"
```

---

## 21. Développer le blog

**Fichier :** `src/contents/blogs.tsx` (stub existant)

Fort potentiel de trafic long-tail. Idées d'articles :
- "Comment choisir un trophée en bois sur mesure pour votre événement"
- "Gravure laser vs impression UV : quelle technique pour quel projet ?"
- "Les essences de bois pour trophées : chêne, bouleau, noyer"
- "Trophées sportifs personnalisés à Lille — guide complet"
