// Logique de récupération, déduplication et traduction des avis Google
// Via l'API Google Places (Place Details)

export interface GoogleReview {
  author_name: string;
  author_url: string;
  profile_photo_url: string;
  rating: number;
  text: string;
  time: number;
  original_language?: string;
  translated?: boolean;
}

export interface ReviewData {
  nom: string;
  note: number;
  date: string;
  photo: string;
  texte: string;
  googleUrl: string;
  photos?: string[];
}

// ─── Mapping des photos de réalisations attachées aux avis ───
// Clé = nom de l'auteur tel qu'affiché par Google
// Valeur = chemins vers les photos téléchargées dans public/reviews/
const REVIEW_PHOTOS: Record<string, string[]> = {
  "maud Fiori": [
    "/reviews/review_maud_fiori_0.jpg",
    "/reviews/review_maud_fiori_1.jpg",
    "/reviews/review_maud_fiori_2.jpg",
    "/reviews/review_maud_fiori_3.jpg",
  ],
  "Quentin Quesnel": [
    "/reviews/review_quentin_quesnel_0.jpg",
  ],
};

// ─── Traductions françaises pour les avis rédigés en anglais ───
const FRENCH_OVERRIDES: Record<string, string> = {
  // "English Author Name": "Traduction française manuelle...",
};

// ─── Auteurs à exclure (doublons, spam, etc.) ───
const SKIP_AUTHORS: string[] = [
  // "Nom du doublon",
];

// ─── Avis en dur (affichés quand l'API n'est pas configurée) ───
// Vrais avis récupérés depuis la fiche Google le 2026-03-24
const FALLBACK_REVIEWS: ReviewData[] = [
  {
    nom: "maud Fiori",
    note: 5,
    date: "Février 2026",
    photo: "https://lh3.googleusercontent.com/a-/ALV-UjXtJ1Pt53tPiz89z7Ytsz-3G0DV1fvCmU26k-65n5rVmlMtTX9Wow=s128-c0x00000000-cc-rp-mo-ba3",
    texte: "Adrian est très pro, très réactif et tres arrangeant et très sympathique. Son travail est de qualité. Il a su comprendre très vite ce que j'avais en tête ! Encore de nombreuses commandes en perspective !",
    googleUrl: "https://www.google.com/maps/contrib/115542350127832766263/reviews",
    photos: [
      "/reviews/review_maud_fiori_0.jpg",
      "/reviews/review_maud_fiori_1.jpg",
      "/reviews/review_maud_fiori_2.jpg",
      "/reviews/review_maud_fiori_3.jpg",
    ],
  },
  {
    nom: "Julie Vanhulle",
    note: 5,
    date: "Octobre 2025",
    photo: "https://lh3.googleusercontent.com/a/ACg8ocLSMEHAqMQbjnqd-1dI0zuMfIdMWWO1bws6_6hyBeLZcCtw8w=s128-c0x00000000-cc-rp-mo",
    texte: "Nous avons travaillé avec Adrian pour la réalisation de trophées en bois pour nos clients, nous sommes très contents du résultats, les échanges ont été simples et fluides, je recommande !",
    googleUrl: "https://www.google.com/maps/contrib/108785584444689315571/reviews",
  },
  {
    nom: "Anaïs BOITELLE LMC",
    note: 5,
    date: "Septembre 2025",
    photo: "https://lh3.googleusercontent.com/a-/ALV-UjXGbDlyqCZcCdpE7Fsq6TA0jS4JE68-0wUrIj9ZXTRqGQElZXw4=s128-c0x00000000-cc-rp-mo",
    texte: "Nous avons sollicité Adrian pour la création de 100 trophées en bois pour un événement d'entreprise. Nous avons été ravis de cette collaboration. Réactivité, simplicité, force de proposition... et le résultat est vraiment qualitatif ! Je vous recommande fortement.",
    googleUrl: "https://www.google.com/maps/contrib/116219472216615568239/reviews",
  },
  {
    nom: "Quentin Quesnel",
    note: 5,
    date: "Septembre 2025",
    photo: "https://lh3.googleusercontent.com/a/ACg8ocKOvSSGKkXmMU3ykWrNNH2X7xyYjDfRLgB91GYGo1m7vweIrg=s128-c0x00000000-cc-rp-mo",
    texte: "Très satisfait de l'enseigne drapeau commandée à Adrian pour ma cordonnerie ! Réalisation d'une grande finition, conforme au cahier des charges établi précédemment, délai de livraison respecté et produit emballé avec soin. Je vous recommande cet artisan passionné et professionnel !",
    googleUrl: "https://www.google.com/maps/contrib/103865791610932564002/reviews",
    photos: [
      "/reviews/review_quentin_quesnel_0.jpg",
    ],
  },
  {
    nom: "Ophelie Poillon",
    note: 5,
    date: "Septembre 2025",
    photo: "https://lh3.googleusercontent.com/a/ACg8ocIU-NXudW2YWHSHh3QJ39xya73-QE5LXAiaRR9MuQfW99D8c7k=s128-c0x00000000-cc-rp-mo",
    texte: "J'ai eu l'occasion de travailler plusieurs fois avec Adrian, pour la création de matériel en bois, plexi etc. afin de construire des escape games et jeux de société. Non seulement, il est très pro, à l'écoute et fait un travail ultra-quali, mais en plus il est toujours partant pour travailler avec des matériaux de récup - et nous permet ainsi de rester aligné avec nos conviction écologiques ! Bref super artisan, allez y les yeux fermés.",
    googleUrl: "https://www.google.com/maps/contrib/112875693780108687442/reviews",
  },
  {
    nom: "Maxence Olivier",
    note: 5,
    date: "Septembre 2025",
    photo: "https://lh3.googleusercontent.com/a/ACg8ocK2XzotgBjMyXfVeA9lYFnu9bnn3qWgYR3GaVvVt_DibLdYjA=s128-c0x00000000-cc-rp-mo",
    texte: "J'ai contacté Adrian pour un projet, il a été à l'écoute, à su proposer des idées et à réussi à créer mon projet. Il est très professionnel mais surtout très humain. Je recommande Adrian pour tout vos projets autour du bois.",
    googleUrl: "https://www.google.com/maps/contrib/101147942738851360641/reviews",
  },
];

// ─── Mois en français ───
const MOIS_FR = [
  "Janvier", "Février", "Mars", "Avril", "Mai", "Juin",
  "Juillet", "Août", "Septembre", "Octobre", "Novembre", "Décembre",
];

function formatDateFr(timestamp: number): string {
  const d = new Date(timestamp * 1000);
  return `${MOIS_FR[d.getMonth()]} ${d.getFullYear()}`;
}

function normalizeName(name: string): string {
  return name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zA-Z\s]/g, "")
    .trim();
}

// ─── Appel API Google Places ───
async function fetchPlaceReviews(
  sort: "newest" | "most_relevant",
  language: string = "fr"
): Promise<GoogleReview[]> {
  const apiKey = process.env.GOOGLE_PLACES_API_KEY;
  const placeId = process.env.GOOGLE_PLACE_ID;

  if (!apiKey || !placeId) {
    console.warn("[google-reviews] GOOGLE_PLACES_API_KEY ou GOOGLE_PLACE_ID manquant");
    return [];
  }

  const params = new URLSearchParams({
    place_id: placeId,
    fields: "reviews",
    reviews_sort: sort,
    language,
    key: apiKey,
  });

  const url = `https://maps.googleapis.com/maps/api/place/details/json?${params}`;

  try {
    const res = await fetch(url, { next: { revalidate: 86400 } });
    const data = await res.json();

    if (data.status !== "OK") {
      console.error("[google-reviews] API error:", data.status, data.error_message);
      return [];
    }

    return data.result?.reviews || [];
  } catch (error) {
    console.error("[google-reviews] Fetch error:", error);
    return [];
  }
}

// ─── Fonction principale : récupère et déduplique tous les avis ───
export async function fetchGoogleReviews(): Promise<ReviewData[]> {
  const apiKey = process.env.GOOGLE_PLACES_API_KEY;
  const placeId = process.env.GOOGLE_PLACE_ID;

  // Si l'API n'est pas configurée, utiliser les avis en dur
  if (!apiKey || !placeId) {
    return FALLBACK_REVIEWS;
  }

  // 3 appels pour maximiser le nombre d'avis uniques
  const [frenchNewest, frenchRelevant, englishRelevant] = await Promise.all([
    fetchPlaceReviews("newest", "fr"),
    fetchPlaceReviews("most_relevant", "fr"),
    fetchPlaceReviews("most_relevant", "en"),
  ]);

  // Déduplication par author_url (priorité aux versions françaises)
  const seen = new Map<string, GoogleReview>();

  for (const review of [...frenchNewest, ...frenchRelevant]) {
    if (!seen.has(review.author_url)) {
      seen.set(review.author_url, review);
    }
  }

  for (const review of englishRelevant) {
    if (!seen.has(review.author_url)) {
      seen.set(review.author_url, review);
    }
  }

  // Filtrer les auteurs exclus et convertir au format ReviewData
  const reviews: ReviewData[] = [];

  for (const review of seen.values()) {
    if (SKIP_AUTHORS.includes(review.author_name)) continue;

    const texte =
      FRENCH_OVERRIDES[review.author_name] || review.text || "";

    if (!texte.trim()) continue;

    reviews.push({
      nom: review.author_name,
      note: review.rating,
      date: formatDateFr(review.time),
      photo: review.profile_photo_url,
      texte,
      googleUrl: review.author_url,
      photos: REVIEW_PHOTOS[review.author_name] || undefined,
    });
  }

  // Tri : avis avec photos en premier, puis par date décroissante
  reviews.sort((a, b) => {
    const aHasPhotos = a.photos && a.photos.length > 0 ? 1 : 0;
    const bHasPhotos = b.photos && b.photos.length > 0 ? 1 : 0;
    if (bHasPhotos !== aHasPhotos) return bHasPhotos - aHasPhotos;
    return 0; // garder l'ordre Google (pertinence/date)
  });

  return reviews;
}

// ─── Export pour utilisation dans les composants SEO ───
export async function getReviewsAggregateData() {
  const reviews = await fetchGoogleReviews();
  const count = reviews.length;
  const avg =
    count > 0
      ? (reviews.reduce((sum, r) => sum + r.note, 0) / count).toFixed(1)
      : "5.0";

  return { reviews, count, averageRating: avg };
}
