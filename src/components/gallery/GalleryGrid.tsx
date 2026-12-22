import React, { useState } from 'react';
import { X, ChevronLeft, ChevronRight } from 'lucide-react';
import { useSiteStore } from '@/store';

export const GalleryGrid: React.FC = () => {
  const { gallery } = useSiteStore();
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [currentImage, setCurrentImage] = useState(0);

  const openLightbox = (index: number) => {
    setCurrentImage(index);
    setLightboxOpen(true);
  };

  const closeLightbox = () => setLightboxOpen(false);
  const nextImage = () => setCurrentImage((prev) => (prev + 1) % gallery.length);
  const prevImage = () => setCurrentImage((prev) => (prev - 1 + gallery.length) % gallery.length);

  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
        {gallery.map((item, index) => (
          <button
            key={item.id}
            type="button"
            onClick={() => openLightbox(index)}
            className="text-left bg-parchment-50 p-2 pb-4 rounded-xl border border-parchment-200 shadow-warm hover:shadow-warm-lg hover:-translate-y-1 transition-all duration-300 group"
          >
            <div className="relative overflow-hidden rounded-lg aspect-[4/3]">
              <img
                src={item.image}
                alt={item.title}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                loading="lazy"
              />
            </div>
            <div className="pt-2.5 px-1 flex items-center justify-between gap-2">
              <h3 className="font-semibold text-sm text-ink-900 truncate">{item.title}</h3>
              {item.category && (
                <span className="text-[10px] font-bold uppercase tracking-wider text-sage-700 bg-sage-100 px-2 py-0.5 rounded-full flex-shrink-0">
                  {item.category}
                </span>
              )}
            </div>
          </button>
        ))}
      </div>

      {lightboxOpen && gallery[currentImage] && (
        <div
          className="fixed inset-0 z-50 bg-ink-900/95 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <button
            type="button"
            onClick={closeLightbox}
            aria-label="Close lightbox"
            className="absolute top-4 right-4 text-parchment-100 hover:text-terracotta-300 p-2 z-10"
          >
            <X size={30} />
          </button>

          <button
            type="button"
            onClick={prevImage}
            aria-label="Previous image"
            className="absolute left-3 sm:left-6 text-parchment-100 hover:text-terracotta-300 p-2"
          >
            <ChevronLeft size={40} />
          </button>

          <button
            type="button"
            onClick={nextImage}
            aria-label="Next image"
            className="absolute right-3 sm:right-6 text-parchment-100 hover:text-terracotta-300 p-2"
          >
            <ChevronRight size={40} />
          </button>

          <div className="max-w-5xl max-h-[88vh] flex flex-col items-center">
            <img
              src={gallery[currentImage].image}
              alt={gallery[currentImage].title}
              className="max-w-full max-h-[75vh] object-contain rounded-xl shadow-warm-lg"
            />
            <p className="text-parchment-50 text-center mt-4 font-serif italic text-lg">
              {gallery[currentImage].title}
            </p>
            <p className="text-parchment-300 text-xs mt-1">
              {currentImage + 1} / {gallery.length}
            </p>
          </div>
        </div>
      )}
    </>
  );
};
