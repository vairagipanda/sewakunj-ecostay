import React from 'react';
import { Leaf } from 'lucide-react';
import { useSiteStore } from '@/store';
import { SITE_CONFIG } from '@/config';
import { ContactForm } from '@/components/contact/ContactForm';
import { OrganicDivider } from '@/components/common/OrganicDivider';

interface GuestNotesAndInquiryProps {
  preferredDates?: string;
}

export const GuestNotesAndInquiry: React.FC<GuestNotesAndInquiryProps> = ({ preferredDates }) => {
  const { testimonials, gallery } = useSiteStore();

  const noteOne = testimonials[0] || {
    id: 'note-1',
    name: 'The Rahman Family',
    location: 'Kolkata',
    rating: 5,
    text: 'A truly refreshing break for our whole family. We felt closer, calmer and more present.',
    order: 1,
  };

  const noteTwo = testimonials[1] || {
    id: 'note-2',
    name: 'Sara & Imran',
    location: 'Siliguri',
    rating: 5,
    text: 'The hillside walks were engaging for the kids and deeply relaxing for us. A perfect balance.',
    order: 2,
  };

  const polaroidSrc = gallery[0]?.image || SITE_CONFIG.polaroidImage;

  return (
    <section id="inquiry" className="relative bg-sage-600 text-parchment-50 overflow-hidden">
      {/* Subtle dusk campfire image across bottom */}
      <img
        src={SITE_CONFIG.campfireImage}
        alt=""
        aria-hidden="true"
        className="absolute inset-0 w-full h-full object-cover object-bottom opacity-35 mix-blend-multiply pointer-events-none"
      />
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'linear-gradient(135deg, rgba(73,94,54,0.92) 0%, rgba(73,94,54,0.78) 55%, rgba(42,55,31,0.88) 100%)',
        }}
      />

      {/* Top organic torn edge */}
      <div className="relative z-10 -mt-px">
        <OrganicDivider fill="#F4EDE0" flip variant={1} />
      </div>

      <div className="relative z-10 container mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          {/* Left: Guest Notes + Tilted Polaroid */}
          <div className="lg:col-span-7">
            <h2 className="display-heading text-3xl sm:text-5xl text-parchment-50 mb-8">
              Guest Notes
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-6 items-center">
              <div className="sm:col-span-4 space-y-2">
                <p className="font-serif italic text-parchment-50 text-base leading-relaxed">
                  “{noteOne.text}”
                </p>
                <p className="text-xs font-semibold text-parchment-200">
                  — {noteOne.name}
                  {noteOne.location ? ` (${noteOne.location})` : ''}
                </p>
              </div>

              <div className="sm:col-span-4 flex justify-center">
                <div className="bg-parchment-50 p-2.5 pb-6 rounded-md shadow-polaroid -rotate-2 hover:rotate-0 transition-transform duration-300 max-w-[230px] w-full">
                  <img
                    src={polaroidSrc}
                    alt="Scenic mountain view at Sewakunj Eco Stay"
                    className="w-full aspect-[4/3] object-cover rounded-sm"
                    loading="lazy"
                  />
                  <p className="mt-2.5 text-center font-serif italic text-xs text-ink-700">
                    Charkhole morning views
                  </p>
                </div>
              </div>

              <div className="sm:col-span-4 space-y-2">
                <p className="font-serif italic text-parchment-50 text-base leading-relaxed">
                  “{noteTwo.text}”
                </p>
                <p className="text-xs font-semibold text-parchment-200">
                  — {noteTwo.name}
                  {noteTwo.location ? ` (${noteTwo.location})` : ''}
                </p>
              </div>
            </div>
          </div>

          {/* Right: Floating cream Inquiry card */}
          <div className="lg:col-span-5">
            <div className="bg-parchment-50 text-ink-900 rounded-3xl p-6 sm:p-8 shadow-warm-lg border border-parchment-200 relative">
              <div className="flex items-start justify-between gap-4 mb-5">
                <h2 className="display-heading text-2xl sm:text-3xl text-ink-900">
                  Inquire or Plan
                  <br />
                  a Custom Family Retreat
                </h2>
                <Leaf className="text-terracotta-500 flex-shrink-0" size={28} strokeWidth={1.6} />
              </div>

              <ContactForm preferredDatesValue={preferredDates} />
            </div>
          </div>
        </div>
      </div>

      {/* Bottom organic torn edge */}
      <div className="relative z-10 -mb-px">
        <OrganicDivider fill="#F4EDE0" variant={2} />
      </div>
    </section>
  );
};
