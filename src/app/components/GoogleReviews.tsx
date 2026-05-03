import Link from 'next/link';
import { getReviewsAggregateData } from '@/lib/google-reviews';
import TestimonialWall from './TestimonialWall';

export default async function GoogleReviews() {
  const { reviews, count, averageRating } = await getReviewsAggregateData();

  if (count === 0) return null;

  return (
    <section id="avis" className="bg-gray-50 py-16">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-6xl font-bold mb-6 text-gray-900">
            Avis Clients
          </h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Découvrez ce que nos clients pensent de nos créations
          </p>
          <div className="flex items-center justify-center gap-2 mt-4">
            <div className="flex gap-0.5">
              {[1, 2, 3, 4, 5].map((star) => (
                <svg
                  key={star}
                  className={`w-6 h-6 ${
                    star <= Math.round(Number(averageRating))
                      ? 'text-yellow-400'
                      : 'text-gray-300'
                  }`}
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                </svg>
              ))}
            </div>
            <span className="text-gray-600 text-sm font-medium">
              {averageRating}/5 — {count} avis Google
            </span>
          </div>
        </div>

        <div className="max-w-6xl mx-auto">
          <TestimonialWall reviews={reviews} />
        </div>

        <div className="text-center mt-10">
          <Link
            href="/temoignages-clients"
            className="inline-flex items-center gap-2 text-amber-700 hover:text-amber-800 font-medium transition-colors"
          >
            Voir tous les témoignages
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </Link>
        </div>
      </div>
    </section>
  );
}
