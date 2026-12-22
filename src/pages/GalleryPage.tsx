import React, { useEffect } from 'react';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { GalleryGrid } from '@/components/gallery/GalleryGrid';
import { useSiteStore } from '@/store';
import { GallerySkeleton } from '@/components/common';
import { OrganicDivider } from '@/components/common/OrganicDivider';

const GalleryPage: React.FC = () => {
  const { gallery, isLoading } = useSiteStore();

  useEffect(() => {
    document.title = 'Gallery - Sewakunj Eco Stay';
  }, []);

  return (
    <div className="min-h-screen bg-parchment-100 text-ink-900">
      <Header />
      <main>
        <section className="relative bg-sage-600 text-parchment-50 pt-14">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8 text-center pb-10">
            <p className="text-xs font-bold tracking-[0.2em] uppercase text-sage-100 mb-2">
              Moments From Charkhole
            </p>
            <h1 className="display-heading text-5xl sm:text-6xl text-parchment-50 mb-3">
              Retreat Gallery
            </h1>
            <p className="text-base sm:text-lg text-parchment-100/90 max-w-xl mx-auto">
              Morning mists, wooden interiors, forest walks, and golden sunsets captured at Sewakunj.
            </p>
          </div>
          <div className="-mb-px">
            <OrganicDivider fill="#F4EDE0" variant={1} />
          </div>
        </section>

        <section className="py-14 sm:py-16">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            {isLoading && gallery.length === 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
                {[...Array(8)].map((_, i) => (
                  <GallerySkeleton key={i} />
                ))}
              </div>
            ) : gallery.length > 0 ? (
              <GalleryGrid />
            ) : (
              <div className="organic-card p-12 text-center max-w-md mx-auto">
                <p className="text-lg font-semibold text-ink-800">Gallery coming soon</p>
                <p className="text-sm text-ink-600 mt-1">
                  Photos uploaded via the admin panel sync straight to Google Drive.
                </p>
              </div>
            )}
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
};

export default GalleryPage;
