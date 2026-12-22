import React from 'react';
import { Link } from 'react-router-dom';
import { Home, Leaf, Utensils, ArrowRight } from 'lucide-react';
import { useSiteStore } from '@/store';
import { SITE_CONFIG } from '@/config';
import { formatPrice } from '@/utils';
import { OrganicDivider } from '@/components/common/OrganicDivider';

export const StayPlayReset: React.FC = () => {
  const { rooms, gallery } = useSiteStore();

  const primaryRoom = rooms[0];
  const heroCabinImage = primaryRoom?.image || SITE_CONFIG.cabinImage;

  const cards = [
    {
      title: primaryRoom?.name || 'Family Cabins',
      description: primaryRoom
        ? `${primaryRoom.description} Starting ${formatPrice(primaryRoom.price)}/${primaryRoom.priceUnit}.`
        : 'Private, cozy, and nature-facing rooms built for peaceful mountain rest.',
      image: primaryRoom?.image || SITE_CONFIG.placeholderImage,
      icon: Home,
      to: '/rooms',
    },
    {
      title: 'Activity Packages',
      description: 'Guided forest trails, sunrise viewpoint hikes, birdwatching, and village walks.',
      image: gallery[2]?.image || SITE_CONFIG.trailImage,
      icon: Leaf,
      to: '/gallery',
    },
    {
      title: 'Wellness Meals',
      description: 'Wholesome, home-cooked, locally sourced organic and family-friendly Himalayan menus.',
      image: gallery[4]?.image || SITE_CONFIG.mealImage,
      icon: Utensils,
      to: '/contact',
    },
  ];

  return (
    <section className="relative bg-terracotta-500 text-parchment-50">
      {/* Top organic torn edge */}
      <div className="-mt-px">
        <OrganicDivider fill="#F4EDE0" flip variant={2} />
      </div>

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Left: Featured warm cabin photograph */}
          <div className="lg:col-span-4">
            <div className="rounded-3xl overflow-hidden shadow-warm-lg border-4 border-parchment-50/20 aspect-[4/3]">
              <img
                src={heroCabinImage}
                alt={primaryRoom?.name || 'Sewakunj Eco Stay wooden cabin in the hills'}
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          {/* Center title */}
          <div className="lg:col-span-2 text-center lg:text-left">
            <h2 className="display-heading text-4xl sm:text-5xl text-parchment-50 mb-3">
              Stay, Play
              <br />
              &amp; Reset
            </h2>
            <p className="text-sm text-parchment-100/90 leading-relaxed mb-4">
              Comfortable stays and curated experiences for every family.
            </p>
            <Link
              to="/rooms"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-parchment-50 underline underline-offset-4 hover:text-parchment-200 transition-colors"
            >
              View all rooms <ArrowRight size={14} />
            </Link>
          </div>

          {/* Right: 3 rounded cream cards with overlapping icon badge */}
          <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-3 gap-4">
            {cards.map((card) => (
              <Link
                key={card.title}
                to={card.to}
                className="group bg-parchment-50 rounded-2xl overflow-hidden shadow-warm hover:shadow-warm-lg hover:-translate-y-1 transition-all duration-300 flex flex-col"
              >
                <div className="relative h-32 sm:h-36 overflow-hidden">
                  <img
                    src={card.image}
                    alt={card.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    loading="lazy"
                  />
                </div>
                <div className="relative px-4 pt-6 pb-4 flex-1">
                  <div className="absolute -top-5 left-4 w-10 h-10 rounded-full bg-parchment-50 border border-parchment-200 shadow-sm flex items-center justify-center text-sage-600">
                    <card.icon size={18} strokeWidth={2} />
                  </div>
                  <h3 className="font-bold text-ink-900 text-base mb-1">{card.title}</h3>
                  <p className="text-xs text-ink-600 leading-relaxed line-clamp-3">
                    {card.description}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom organic torn edge */}
      <div className="-mb-px">
        <OrganicDivider fill="#F4EDE0" variant={3} />
      </div>
    </section>
  );
};
