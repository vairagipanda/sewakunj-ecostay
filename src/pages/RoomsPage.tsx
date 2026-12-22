import React, { useEffect } from 'react';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { RoomCard } from '@/components/rooms/RoomCard';
import { useSiteStore } from '@/store';
import { RoomCardSkeleton } from '@/components/common';
import { OrganicDivider } from '@/components/common/OrganicDivider';
import { Phone, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

const RoomsPage: React.FC = () => {
  const { rooms, isLoading, settings } = useSiteStore();

  useEffect(() => {
    document.title = 'Stays & Rooms - Sewakunj Eco Stay';
  }, []);

  return (
    <div className="min-h-screen bg-parchment-100 text-ink-900">
      <Header />
      <main>
        {/* Terracotta Organic Header */}
        <section className="relative bg-terracotta-500 text-parchment-50 pt-14">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8 text-center pb-10">
            <p className="text-xs font-bold tracking-[0.2em] uppercase text-parchment-200 mb-2">
              Comfortable Hill Retreats
            </p>
            <h1 className="display-heading text-5xl sm:text-6xl text-parchment-50 mb-3">
              Our Stays &amp; Cabins
            </h1>
            <p className="text-base sm:text-lg text-parchment-100/90 max-w-xl mx-auto">
              Warm, nature-facing rooms surrounded by pine forests and Himalayan sunrise views.
            </p>
          </div>
          <div className="-mb-px">
            <OrganicDivider fill="#F4EDE0" variant={2} />
          </div>
        </section>

        {/* Rooms Grid */}
        <section className="py-14 sm:py-16">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            {isLoading && rooms.length === 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
                {[...Array(3)].map((_, i) => (
                  <RoomCardSkeleton key={i} />
                ))}
              </div>
            ) : rooms.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
                {rooms.map((room) => (
                  <RoomCard key={room.id} room={room} />
                ))}
              </div>
            ) : (
              <div className="organic-card p-12 text-center max-w-lg mx-auto">
                <p className="text-lg font-semibold text-ink-800 mb-2">
                  Rooms are being updated
                </p>
                <p className="text-sm text-ink-600 mb-6">
                  Call us directly or send an inquiry for current availability and family packages.
                </p>
                <Link to="/contact" className="pill-btn-primary text-sm">
                  Send Inquiry <ArrowRight size={15} />
                </Link>
              </div>
            )}
          </div>
        </section>

        {/* Bottom CTA */}
        <section className="py-14 bg-sage-600 text-parchment-50">
          <div className="container mx-auto px-4 text-center">
            <h2 className="display-heading text-4xl sm:text-5xl mb-3">
              Ready to Reserve Your Stay?
            </h2>
            <p className="text-parchment-100/90 mb-7 max-w-lg mx-auto text-sm sm:text-base">
              Reach out directly for custom family itineraries, meal preferences, and seasonal dates.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <a
                href={`tel:${settings?.phones?.[0] || '9874178324'}`}
                className="pill-btn-primary bg-parchment-50 text-ink-900 hover:bg-parchment-100"
              >
                <Phone size={16} />
                Call {settings?.phones?.[0] || '9874178324'}
              </a>
              <Link
                to="/contact"
                className="pill-btn-outline bg-transparent text-parchment-50 border-parchment-100/60 hover:bg-parchment-50/15"
              >
                Plan a Retreat <ArrowRight size={15} />
              </Link>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
};

export default RoomsPage;
