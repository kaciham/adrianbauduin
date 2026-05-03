/**
 * Script de téléchargement des photos attachées aux avis Google
 * Usage : node scripts/download-review-photos.mjs
 *
 * 1. Extraire les URLs des photos via le script Chrome (voir google-reviews-integration.md)
 * 2. Coller les URLs dans le mapping PHOTOS ci-dessous
 * 3. Lancer ce script
 */

import fs from 'fs';
import path from 'path';

// ─── Mapping : Nom de l'auteur → URLs des photos ───
// Remplir après scraping Chrome DevTools
const PHOTOS = {
  // "Nom du Client": [
  //   "https://lh3.googleusercontent.com/geougc-cs/...",
  // ],
};

const OUTPUT_DIR = 'public/reviews';

function safeName(name) {
  return name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]/g, '_')
    .replace(/_+/g, '_');
}

async function downloadPhoto(url, filepath) {
  const res = await fetch(url);
  if (!res.ok) {
    console.error(`  ❌ Erreur HTTP ${res.status} pour ${filepath}`);
    return false;
  }
  const buffer = Buffer.from(await res.arrayBuffer());
  fs.writeFileSync(filepath, buffer);
  return true;
}

async function main() {
  const entries = Object.entries(PHOTOS);

  if (entries.length === 0) {
    console.log('⚠️  Aucune photo configurée dans le mapping PHOTOS.');
    console.log('   Suivez les instructions dans google-reviews-integration.md (étape 3)');
    console.log('   pour extraire les URLs des photos via Chrome DevTools.');
    process.exit(0);
  }

  if (!fs.existsSync(OUTPUT_DIR)) {
    fs.mkdirSync(OUTPUT_DIR, { recursive: true });
  }

  console.log(`📸 Téléchargement des photos de ${entries.length} auteur(s)...\n`);

  const mapping = {};

  for (const [author, urls] of entries) {
    const safe = safeName(author);
    console.log(`  👤 ${author} (${urls.length} photo(s))`);
    const paths = [];

    for (let i = 0; i < urls.length; i++) {
      const filename = `review_${safe}_${i}.jpg`;
      const filepath = path.join(OUTPUT_DIR, filename);
      const ok = await downloadPhoto(urls[i], filepath);

      if (ok) {
        const publicPath = `/reviews/${filename}`;
        paths.push(publicPath);
        console.log(`     ✅ ${publicPath}`);
      }
    }

    mapping[author] = paths;
  }

  console.log('\n─── Mapping pour google-reviews.ts ───\n');
  console.log('const REVIEW_PHOTOS: Record<string, string[]> = {');
  for (const [author, paths] of Object.entries(mapping)) {
    console.log(`  "${author}": [`);
    for (const p of paths) {
      console.log(`    "${p}",`);
    }
    console.log('  ],');
  }
  console.log('};');
}

main().catch(console.error);
