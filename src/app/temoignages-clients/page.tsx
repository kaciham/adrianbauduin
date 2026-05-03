import type { Metadata } from 'next';
import Link from 'next/link';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import TestimonialWall from '../components/TestimonialWall';
import { getReviewsAggregateData } from '@/lib/google-reviews';
import { businessInfo } from '../next-seo.config';

export const revalidate = 86400; // ISR : revalidation toutes les 24h

export const metadata: Metadata = {
  title: 'Avis Clients | Adrian Bauduin - Trophées en bois sur mesure',
  description:
    'Découvrez les avis de nos clients sur nos trophées en bois sur mesure. Qualité artisanale, design contemporain et satisfaction garantie.',
  alternates: {
    canonical: 'https://adrianbauduin.com/temoignages-clients',
  },
  openGraph: {
    title: 'Avis Clients | Adrian Bauduin',
    description:
      'Découvrez les avis de nos clients sur nos trophées en bois sur mesure.',
    url: 'https://adrianbauduin.com/temoignages-clients',
    siteName: businessInfo.name,
    locale: 'fr_FR',
    type: 'website',
  },
};

export default async function TemoignagesPage() {
  const { reviews, count, averageRating } = await getReviewsAggregateData();

  // JSON-LD pour rich snippets Google (données serveur contrôlées, pas d'input utilisateur)
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    name: 'Adrian Bauduin - Trophées en bois sur mesure',
    image: businessInfo.image,
    url: businessInfo.url,
    telephone: businessInfo.telephone,
    address: {
      '@type': 'PostalAddress',
      streetAddress: businessInfo.address.streetAddress,
      addressLocality: businessInfo.address.addressLocality,
      postalCode: businessInfo.address.postalCode,
      addressCountry: 'FR',
    },
    aggregateRating:
      count > 0
        ? {
            '@type': 'AggregateRating',
            ratingValue: averageRating,
            reviewCount: String(count),
            bestRating: '5',
            worstRating: '1',
          }
        : undefined,
    review: reviews.map((t) => ({
      '@type': 'Review',
      author: { '@type': 'Person', name: t.nom },
      reviewBody: t.texte,
      reviewRating: {
        '@type': 'Rating',
        ratingValue: String(t.note),
        bestRating: '5',
        worstRating: '1',
      },
      datePublished: t.date,
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div className="scroll-smooth">
        <Navbar />
        <main id="main-content" className="bg-gray-50 min-h-screen">
          {/* Header */}
          <section className="pt-28 pb-12 bg-white border-b border-gray-100">
            <div className="container mx-auto px-4 text-center">
              <h1 className="text-3xl md:text-5xl font-bold text-gray-900 mb-4">
                Avis Clients
              </h1>
              <p className="text-lg text-gray-600 max-w-2xl mx-auto mb-6">
                Ce que nos clients disent de nos trophées sur mesure
              </p>
              {count > 0 && (
                <div className="flex items-center justify-center gap-3">
                  <div className="flex gap-0.5">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <svg
                        key={star}
                        className={`w-7 h-7 ${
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
                  <span className="text-gray-700 font-semibold text-lg">
                    {averageRating}/5
                  </span>
                  <span className="text-gray-500">
                    — {count} avis vérifiés sur Google
                  </span>
                </div>
              )}
            </div>
          </section>

          {/* Reviews grid */}
          <section className="py-12">
            <div className="container mx-auto px-4 max-w-6xl">
              {count > 0 ? (
                <TestimonialWall reviews={reviews} />
              ) : (
                <div className="text-center py-16">
                  <p className="text-gray-500 text-lg">
                    Les avis seront affichés ici prochainement.
                  </p>
                </div>
              )}
            </div>
          </section>

          {/* CTA retour */}
          <section className="pb-16 text-center">
            <Link
              href="/#avis"
              className="inline-flex items-center gap-2 bg-gray-900 text-white px-6 py-3 rounded-full hover:bg-gray-800 transition-colors font-medium"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              Retour à l&apos;accueil
            </Link>
          </section>
        </main>
        <Footer />
      </div>
    </>
  );
}
