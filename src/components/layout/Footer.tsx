import React from 'react';
import { Link } from 'react-router-dom';
import { Mountain, Users, Flower2, Leaf, Phone, Mail, MapPin, ShieldCheck } from 'lucide-react';
import { useSiteStore } from '@/store';

const VALUES = [
  { icon: Mountain, label: 'Nature\nImmersion' },
  { icon: Users, label: 'Real\nFamily Time' },
  { icon: Flower2, label: 'Wellness &\nMindfulness' },
  { icon: Leaf, label: 'Sustainable\n& Local' },
];

export const Footer: React.FC = () => {
  const { settings } = useSiteStore();

  return (
    <footer className="bg-parchment-100 text-ink-800 border-t border-parchment-300/60">
      {/* Organic Value Emblems Strip (matches bottom strip of reference) */}
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col lg:flex-row items-center justify-between gap-8">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 sm:gap-10 flex-1 max-w-3xl">
            {VALUES.map((val, idx) => (
              <div key={idx} className="flex flex-col items-center text-center gap-2">
                <div className="w-11 h-11 rounded-full bg-sage-100 border border-sage-200 flex items-center justify-center text-sage-700">
                  <val.icon size={22} strokeWidth={1.7} />
                </div>
                <span className="text-xs font-semibold text-ink-800 whitespace-pre-line leading-tight">
                  {val.label}
                </span>
              </div>
            ))}
          </div>

          <div className="bg-terracotta-500 text-parchment-50 rounded-full px-6 py-2.5 text-sm font-serif italic shadow-warm whitespace-nowrap">
            {settings?.siteName || 'Sewakunj Eco Stay'} • Charkhole
          </div>
        </div>
      </div>

      {/* Compact info strip */}
      <div className="bg-parchment-200/70 border-t border-parchment-300/70">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-5">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4 text-xs sm:text-sm text-ink-600">
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-x-5 gap-y-2">
              <a
                href={`tel:${settings?.phones?.[0] || '9874178324'}`}
                className="inline-flex items-center gap-1.5 hover:text-terracotta-600 font-medium"
              >
                <Phone size={14} className="text-terracotta-500" />
                {settings?.phones?.[0] || '9874178324'}
              </a>
              <a
                href={`mailto:${settings?.email || 'himadridaskol@gmail.com'}`}
                className="inline-flex items-center gap-1.5 hover:text-terracotta-600 font-medium"
              >
                <Mail size={14} className="text-terracotta-500" />
                {settings?.email || 'himadridaskol@gmail.com'}
              </a>
              <span className="inline-flex items-center gap-1.5">
                <MapPin size={14} className="text-sage-600" />
                {settings?.address || 'Charkhole, West Bengal 734301'}
              </span>
            </div>

            <div className="flex items-center gap-4">
              <Link to="/rooms" className="hover:text-terracotta-600 font-medium">
                Stays
              </Link>
              <Link to="/gallery" className="hover:text-terracotta-600 font-medium">
                Gallery
              </Link>
              <Link to="/contact" className="hover:text-terracotta-600 font-medium">
                Contact
              </Link>
              <Link
                to="/admin"
                className="inline-flex items-center gap-1 text-ink-500 hover:text-terracotta-600 font-medium"
              >
                <ShieldCheck size={14} />
                Admin
              </Link>
            </div>
          </div>
          <div className="mt-3 pt-3 border-t border-parchment-300/60 text-center md:text-left text-[11px] text-ink-500">
            © {new Date().getFullYear()} {settings?.siteName || 'Sewakunj Eco Stay'}. All rights reserved.
          </div>
        </div>
      </div>
    </footer>
  );
};
