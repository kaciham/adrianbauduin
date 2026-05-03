/**
 * Script de récupération des avis Google via l'API Places
 * Usage : node scripts/fetch-google-reviews.mjs
 *
 * Nécessite un fichier .env.local avec :
 *   GOOGLE_PLACES_API_KEY=...
 *   GOOGLE_PLACE_ID=...
 */

import 'dotenv/config';

const API_KEY = process.env.GOOGLE_PLACES_API_KEY;
const PLACE_ID = process.env.GOOGLE_PLACE_ID;

if (!API_KEY || !PLACE_ID) {
  console.error('❌ Manque GOOGLE_PLACES_API_KEY ou GOOGLE_PLACE_ID dans .env.local');
  process.exit(1);
}

async function fetchReviews(sort, language = 'fr') {
  const params = new URLSearchParams({
    place_id: PLACE_ID,
    fields: 'reviews',
    reviews_sort: sort,
    language,
    key: API_KEY,
  });

  const url = `https://maps.googleapis.com/maps/api/place/details/json?${params}`;
  const res = await fetch(url);
  const data = await res.json();

  if (data.status !== 'OK') {
    console.error(`⚠️  API error (${sort}, ${language}):`, data.status, data.error_message);
    return [];
  }

  return data.result?.reviews || [];
}

async function main() {
  console.log('🔍 Récupération des avis Google...\n');

  const [frNewest, frRelevant, enRelevant] = await Promise.all([
    fetchReviews('newest', 'fr'),
    fetchReviews('most_relevant', 'fr'),
    fetchReviews('most_relevant', 'en'),
  ]);

  console.log(`  📥 newest FR      : ${frNewest.length} avis`);
  console.log(`  📥 relevant FR    : ${frRelevant.length} avis`);
  console.log(`  📥 relevant EN    : ${enRelevant.length} avis`);

  // Déduplication
  const seen = new Map();

  for (const r of [...frNewest, ...frRelevant]) {
    if (!seen.has(r.author_url)) seen.set(r.author_url, r);
  }
  for (const r of enRelevant) {
    if (!seen.has(r.author_url)) seen.set(r.author_url, r);
  }

  const unique = Array.from(seen.values());
  console.log(`\n✅ ${unique.length} avis uniques trouvés :\n`);

  for (const r of unique) {
    console.log(`  ⭐ ${r.rating}/5 — ${r.author_name}`);
    console.log(`     ${r.text?.slice(0, 100)}${r.text?.length > 100 ? '...' : ''}`);
    console.log(`     📅 ${new Date(r.time * 1000).toLocaleDateString('fr-FR')}`);
    console.log(`     🔗 ${r.author_url}`);
    console.log('');
  }

  // Sauvegarder le JSON brut
  const fs = await import('fs');
  const outputPath = 'scripts/reviews-raw.json';
  fs.writeFileSync(outputPath, JSON.stringify(unique, null, 2));
  console.log(`💾 JSON sauvegardé dans ${outputPath}`);
}

main().catch(console.error);
