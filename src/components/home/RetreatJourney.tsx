import React from 'react';
import { Home, Mountain, Sun } from 'lucide-react';

const JOURNEY_STEPS = [
  {
    day: 'Day 1',
    title: 'Arrive & Unwind',
    description:
      'Check in, settle into your cozy hill room, breathe in pine air, and enjoy a peaceful sunset nature walk.',
    icon: Home,
    accent: 'text-terracotta-600 bg-terracotta-100',
  },
  {
    day: 'Day 2',
    title: 'Reconnect & Explore',
    description:
      'Morning ridge views, guided village and forest trails, and wholesome home-cooked organic Himalayan meals.',
    icon: Mountain,
    accent: 'text-sage-700 bg-sage-100',
  },
  {
    day: 'Day 3',
    title: 'Reflect & Renew',
    description:
      'A gentle sunrise tea session, quiet family reflection overlooking the valley, and a relaxed late checkout.',
    icon: Sun,
    accent: 'text-terracotta-600 bg-terracotta-100',
  },
];

export const RetreatJourney: React.FC = () => {
  return (
    <section id="journey" className="relative bg-parchment-100 pt-8 pb-16 sm:pb-20">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
          {/* Left column title + terracotta ribbon */}
          <div className="lg:col-span-3 space-y-3">
            <h2 className="display-heading text-4xl sm:text-5xl text-ink-900">
              The Retreat
              <br />
              Journey
            </h2>
            <div>
              <span className="ribbon-badge">A 3-Day Family Reset</span>
            </div>
            <p className="text-sm text-ink-600 leading-relaxed max-w-xs pt-1">
              A balanced mix of rest, mountain air, local culture, and meaningful family bonding.
            </p>
          </div>

          {/* Right column 3-step illustrated path */}
          <div className="lg:col-span-9 relative">
            {/* Dashed curved trail behind steps on desktop */}
            <svg
              className="hidden md:block absolute top-10 left-12 right-12 w-[calc(100%-6rem)] h-16 pointer-events-none"
              viewBox="0 0 800 80"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M 40 60 Q 200 5, 400 45 T 760 28"
                stroke="#8B7E6A"
                strokeWidth="2"
                strokeDasharray="6 6"
                fill="none"
                opacity="0.55"
              />
            </svg>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 relative z-10">
              {JOURNEY_STEPS.map((step, idx) => (
                <div
                  key={step.day}
                  className={`flex flex-col items-start ${
                    idx === 1 ? 'md:mt-2' : idx === 2 ? 'md:-mt-2' : ''
                  }`}
                >
                  <div
                    className={`w-14 h-14 rounded-2xl ${step.accent} border border-parchment-300/70 shadow-sm flex items-center justify-center mb-4`}
                  >
                    <step.icon size={26} strokeWidth={1.8} />
                  </div>
                  <span className="inline-block font-serif italic text-xs font-semibold text-terracotta-600 bg-terracotta-50 border border-terracotta-200 rounded-full px-3 py-0.5 mb-2">
                    {step.day}
                  </span>
                  <h3 className="font-bold text-lg text-ink-900 mb-1.5">{step.title}</h3>
                  <p className="text-sm text-ink-600 leading-relaxed">{step.description}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
