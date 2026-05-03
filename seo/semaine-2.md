# SEO — Semaine 2 (Problèmes hauts)

> Délai cible : dans les 2 semaines suivant la semaine 1

---

## 5. Meta title homepage trop long (88 caractères)

**Fichier :** `src/app/layout.tsx` ou `src/app/page.tsx` (metadata export)

**Problème :** "Adrian Bauduin - Designer et ébéniste, créateur de trophées en bois sur mesure à Lille" — tronqué dans les SERPs, "à Lille" (signal local crucial) disparaît.

**Fix :**
```ts
export const metadata = {
  title: 'Adrian Bauduin - Trophées en bois sur mesure à Lille', // 52 chars
}
```

---

## 6. Redirect www → non-www en 307 au lieu de 308

**Problème :** Un redirect 307 (temporaire) ne transfère pas le PageRank. Doit être permanent (308).

**Fix :** Dans le dashboard Vercel → Settings → Domains → vérifier la configuration du redirect www.
Ou ajouter dans `vercel.json` :
```json
{
  "redirects": [
    {
      "source": "https://www.adrianbauduin.com/(.*)",
      "destination": "https://adrianbauduin.com/$1",
      "permanent": true
    }
  ]
}
```

---

## 7. Performance LCP — double preload + image héros sans `priority`

### 7a. Ajouter `priority` sur le composant `<Image>` du héros

**Fichier :** `src/app/components/Hero.tsx`

```tsx
// Avant
<Image src="..." alt="..." />

// Après
<Image src="..." alt="..." priority />
```

Cela ajoute `fetchPriority="high"` et `<link rel="preload">` automatiquement.

### 7b. Supprimer le double preload manuel

**Fichier :** `src/app/layout.tsx` (ou head)

Si un `<link rel="preload">` manuel pour l'image héros existe dans le layout, le supprimer — `priority` sur `<Image>` le gère déjà.

---

## 8. Décommenter les témoignages dans `/ebeniste-lille`

**Fichier :** `src/app/ebeniste-lille/page.tsx` — lignes ~172-195

Les témoignages de CIC Nord Ouest et DFCG Hauts-de-France sont commentés. Ce sont les signaux d'autorité E-E-A-T les plus puissants du site.

**Fix :** Retirer les balises `{/* ... */}` autour du bloc témoignages.

---

## 9. Sécurité — CSP + HSTS incomplet

**Fichier :** `vercel.json`

```json
{
  "headers": [
    {
      "source": "/(.*)",
      "headers": [
        {
          "key": "Strict-Transport-Security",
          "value": "max-age=63072000; includeSubDomains; preload"
        },
        {
          "key": "Content-Security-Policy",
          "value": "default-src 'self'; img-src 'self' data: *.sociablekit.com; script-src 'self' 'unsafe-inline' *.googletagmanager.com *.sociablekit.com; style-src 'self' 'unsafe-inline'; connect-src 'self' *.google-analytics.com"
        }
      ]
    }
  ]
}
```

> Adapter les domaines selon les services réellement utilisés (GTM, SociableKit, Analytics).
