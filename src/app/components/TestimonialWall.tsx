'use client';

import Image from 'next/image';
import { useState } from 'react';
import type { ReviewData } from '@/lib/google-reviews';

// ─── Étoiles ───
function Stars({ rating }: { rating: number }) {
  return (
    <div className="flex gap-0.5" aria-label={`Note : ${rating} sur 5`}>
      {[1, 2, 3, 4, 5].map((star) => (
        <svg
          key={star}
          className={`w-5 h-5 ${star <= rating ? 'text-yellow-400' : 'text-gray-300'}`}
          fill="currentColor"
          viewBox="0 0 20 20"
        >
          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
        </svg>
      ))}
    </div>
  );
}

// ─── Icône Google ───
function GoogleIcon() {
  return (
    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none">
      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 01-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4"/>
      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
    </svg>
  );
}

// ─── Grille de photos d'un avis ───
function ReviewPhotos({ photos, nom }: { photos: string[]; nom: string }) {
  const count = photos.length;

  if (count === 1) {
    return (
      <div className="relative w-full h-56 rounded-t-xl overflow-hidden">
        <Image
          src={photos[0]}
          alt={`Réalisation pour ${nom}`}
          fill
          className="object-cover"
          sizes="(max-width: 768px) 100vw, 50vw"
        />
      </div>
    );
  }

  return (
    <div className={`grid ${count === 2 ? 'grid-cols-2' : 'grid-cols-2'} gap-1 rounded-t-xl overflow-hidden`}>
      {photos.slice(0, 4).map((photo, i) => (
        <div key={i} className="relative h-32">
          <Image
            src={photo}
            alt={`Réalisation ${i + 1} pour ${nom}`}
            fill
            className="object-cover"
            sizes="(max-width: 768px) 50vw, 25vw"
          />
        </div>
      ))}
    </div>
  );
}

// ─── Carte d'avis (featured ou standard) ───
function ReviewCard({ review, featured = false }: { review: ReviewData; featured?: boolean }) {
  const [expanded, setExpanded] = useState(false);
  const isLong = review.texte.length > 200;
  const displayText = expanded || !isLong ? review.texte : review.texte.slice(0, 200) + '...';

  if (featured && review.photos && review.photos.length > 0) {
    return (
      <a
        href={review.googleUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="block group col-span-full"
      >
        <div className="bg-white rounded-2xl shadow-md hover:shadow-xl transition-all duration-300 overflow-hidden border border-gray-100">
          <div className="flex flex-col md:flex-row">
            {/* Photos à gauche */}
            <div className="relative w-full md:w-1/2 min-h-64 md:min-h-80">
              <Image
                src={review.photos[0]}
                alt={`Réalisation pour ${review.nom}`}
                fill
                className="object-cover"
                sizes="(max-width: 768px) 100vw, 50vw"
              />
              {review.photos.length > 1 && (
                <div className="absolute bottom-2 right-2 bg-black/60 text-white text-xs px-2 py-1 rounded-full">
                  +{review.photos.length - 1} photos
                </div>
              )}
            </div>
            {/* Contenu à droite */}
            <div className="flex flex-col justify-between p-6 md:p-8 w-full md:w-1/2">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <Stars rating={review.note} />
                  <GoogleIcon />
                </div>
                <p className="text-gray-700 text-base leading-relaxed mb-4">
                  &ldquo;{review.texte}&rdquo;
                </p>
              </div>
              <div className="flex items-center gap-3 mt-4 pt-4 border-t border-gray-100">
                <Image
                  src={review.photo}
                  alt={review.nom}
                  width={44}
                  height={44}
                  className="rounded-full"
                  unoptimized
                />
                <div>
                  <p className="font-semibold text-gray-900 text-sm">{review.nom}</p>
                  <p className="text-gray-500 text-xs">{review.date}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </a>
    );
  }

  return (
    <a
      href={review.googleUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="block group"
    >
      <div className="bg-white rounded-2xl shadow-md hover:shadow-xl transition-all duration-300 overflow-hidden border border-gray-100 h-full flex flex-col">
        {/* Photos en haut */}
        {review.photos && review.photos.length > 0 && (
          <ReviewPhotos photos={review.photos} nom={review.nom} />
        )}

        {/* Contenu */}
        <div className="p-5 flex flex-col flex-1">
          <div className="flex items-center justify-between mb-3">
            <Stars rating={review.note} />
            <GoogleIcon />
          </div>

          <p className="text-gray-700 text-sm leading-relaxed flex-1">
            &ldquo;{displayText}&rdquo;
          </p>

          {isLong && (
            <button
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setExpanded(!expanded);
              }}
              className="text-amber-700 hover:text-amber-800 text-xs font-medium mt-2 self-start"
            >
              {expanded ? 'Voir moins' : 'Voir plus'}
            </button>
          )}

          <div className="flex items-center gap-3 mt-4 pt-4 border-t border-gray-100">
            <Image
              src={review.photo}
              alt={review.nom}
              width={36}
              height={36}
              className="rounded-full"
              unoptimized
            />
            <div>
              <p className="font-semibold text-gray-900 text-sm">{review.nom}</p>
              <p className="text-gray-500 text-xs">{review.date}</p>
            </div>
          </div>
        </div>
      </div>
    </a>
  );
}

// ─── Composant principal ───
export default function TestimonialWall({ reviews }: { reviews: ReviewData[] }) {
  if (!reviews || reviews.length === 0) {
    return null;
  }

  const firstReview = reviews[0];
  const hasPhotos = firstReview.photos && firstReview.photos.length > 0;
  const otherReviews = reviews.slice(hasPhotos ? 1 : 0);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {/* Carte featured si le 1er avis a des photos */}
      {hasPhotos && <ReviewCard review={firstReview} featured />}

      {/* Grille standard */}
      {otherReviews.map((review, i) => (
        <ReviewCard key={review.googleUrl || i} review={review} />
      ))}
    </div>
  );
}
