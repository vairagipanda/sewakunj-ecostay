import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Play } from 'lucide-react';
import { useSiteStore } from '@/store';
import { SITE_CONFIG } from '@/config';
import { OrganicDivider } from '@/components/common/OrganicDivider';

export const Hero: React.FC = () => {
  const { settings } = useSiteStore();
  const titleParts = (settings?.siteName || 'Sewakunj Eco Stay').split(' ');
  const firstWord = titleParts[0] || 'Sewakunj';
  const restWords = titleParts.slice(1).join(' ') || 'Eco Stay';

  return (
    <section className="relative overflow-hidden bg-parchment-100">
      {/* Full-bleed golden hour mountain background */}
      <div className="relative min-h-[540px] sm:min-h-[600px] lg:min-h-[650px] flex items-center">
        <div className="absolute inset-0 z-0">
          <img
            src={SITE_CONFIG.heroImage}
            alt="Misty Himalayan sunrise over Charkhole hills"
            className="w-full h-full object-cover object-center"
          />
          {/* Warm left-to-right parchment wash so dark display headline reads with high contrast */}
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(92deg, rgba(244,237,224,0.96) 0%, rgba(244,237,224,0.88) 34%, rgba(244,237,224,0.42) 60%, rgba(30,33,28,0.12) 100%)',
            }}
          />
          <div
            className="absolute inset-0 md:hidden"
            style={{
              background:
                'linear-gradient(180deg, rgba(244,237,224,0.92) 0%, rgba(244,237,224,0.78) 55%, rgba(244,237,224,0.35) 100%)',
            }}
          />
        </div>

        {/* Left-aligned editorial content */}
        <div className="relative z-10 container mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-20 sm:pb-24">
          <div className="max-w-xl animate-fade-in">
            <p className="text-xs sm:text-sm font-bold tracking-[0.18em] uppercase text-ink-800 mb-3">
              Mountain Wellness Retreat
            </p>

            <h1 className="display-heading text-6xl sm:text-7xl lg:text-[5.5rem] text-ink-900 mb-4">
              {firstWord}
              <br />
              <span className="text-ink-900">{restWords}</span>
            </h1>

            <p className="font-semibold text-ink-800 text-base sm:text-lg mb-3">
              {settings?.tagline || 'Nature • Connection • Renewal'}
            </p>

            <p className="text-sm sm:text-base text-ink-700 leading-relaxed max-w-md mb-8">
              {settings?.about ||
                'A mindful retreat in the serene hills of Charkhole for families and travelers to unplug, reconnect, and recharge together in the peace of nature.'}
            </p>

            <div className="flex flex-wrap items-center gap-3.5">
              <a
                href="#inquiry"
                className="pill-btn-primary text-sm sm:text-base px-7 py-3.5"
              >
                <span>Reserve Your Family Stay</span>
                <ArrowRight size={17} />
              </a>

              <Link
                to="/gallery"
                className="pill-btn-outline text-sm sm:text-base px-6 py-3.5"
              >
                <Play size={14} className="fill-ink-900" />
                <span>Explore Retreat</span>
              </Link>
            </div>
          </div>
        </div>

        {/* Torn-paper transition into Journey section */}
        <div className="absolute bottom-0 left-0 right-0 z-20 -mb-px">
          <OrganicDivider fill="#F4EDE0" variant={1} />
        </div>
      </div>
    </section>
  );
};
