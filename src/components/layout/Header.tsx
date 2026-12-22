import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, ArrowRight } from 'lucide-react';
import { useSiteStore } from '@/store';
import { SITE_CONFIG } from '@/config';
import { cn } from '@/utils';

export const Header: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const location = useLocation();
  const { settings } = useSiteStore();

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 24);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setIsOpen(false);
  }, [location]);

  const isHome = location.pathname === '/';

  const navLinks = [
    { path: isHome ? '#journey' : '/#journey', label: 'Retreat', isAnchor: isHome },
    { path: '/rooms', label: 'Stays', isAnchor: false },
    { path: '/gallery', label: 'Gallery', isAnchor: false },
    { path: isHome ? '#availability' : '/#availability', label: 'Availability', isAnchor: isHome },
    { path: '/contact', label: 'Contact', isAnchor: false },
  ];

  const isActive = (path: string) => location.pathname === path;

  return (
    <header
      className={cn(
        'sticky top-0 z-50 transition-all duration-300',
        isScrolled
          ? 'bg-parchment-100/95 backdrop-blur-md shadow-warm border-b border-parchment-300/60'
          : 'bg-parchment-100/85 backdrop-blur-sm border-b border-parchment-300/30'
      )}
    >
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2.5 group flex-shrink-0">
            <img
              src={settings?.logo || SITE_CONFIG.defaultLogo}
              alt={settings?.siteName || 'Sewakunj Eco Stay'}
              className="h-11 sm:h-12 w-auto object-contain"
            />
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-7">
            {navLinks.map((link) =>
              link.isAnchor ? (
                <a
                  key={link.label}
                  href={link.path}
                  className="text-sm font-semibold text-ink-800 hover:text-terracotta-500 transition-colors"
                >
                  {link.label}
                </a>
              ) : (
                <Link
                  key={link.label}
                  to={link.path}
                  className={cn(
                    'text-sm font-semibold transition-colors relative py-1',
                    isActive(link.path)
                      ? 'text-terracotta-600 after:content-[""] after:absolute after:bottom-0 after:left-0 after:right-0 after:h-0.5 after:bg-terracotta-500 after:rounded-full'
                      : 'text-ink-800 hover:text-terracotta-500'
                  )}
                >
                  {link.label}
                </Link>
              )
            )}
            <Link
              to={isHome ? '/#inquiry' : '/contact'}
              onClick={(e) => {
                if (isHome) {
                  e.preventDefault();
                  document.getElementById('inquiry')?.scrollIntoView({ behavior: 'smooth' });
                }
              }}
              className="pill-btn-primary text-sm px-5 py-2.5"
            >
              <span>Reserve Your Stay</span>
              <ArrowRight size={15} />
            </Link>
          </nav>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setIsOpen(!isOpen)}
            aria-label={isOpen ? 'Close menu' : 'Open menu'}
            className="md:hidden p-2 rounded-lg text-ink-900 hover:bg-parchment-200/70 transition-colors"
          >
            {isOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {isOpen && (
        <div className="md:hidden bg-parchment-50 border-t border-parchment-300 shadow-warm-lg">
          <nav className="container mx-auto px-4 py-4 flex flex-col gap-1.5">
            {navLinks.map((link) =>
              link.isAnchor ? (
                <a
                  key={link.label}
                  href={link.path}
                  onClick={() => setIsOpen(false)}
                  className="px-4 py-3 rounded-xl text-sm font-semibold text-ink-800 hover:bg-parchment-200/60"
                >
                  {link.label}
                </a>
              ) : (
                <Link
                  key={link.label}
                  to={link.path}
                  className={cn(
                    'px-4 py-3 rounded-xl text-sm font-semibold transition-colors',
                    isActive(link.path)
                      ? 'bg-terracotta-50 text-terracotta-600'
                      : 'text-ink-800 hover:bg-parchment-200/60'
                  )}
                >
                  {link.label}
                </Link>
              )
            )}
            <Link
              to="/contact"
              className="pill-btn-primary text-sm mt-2 w-full justify-center"
            >
              <span>Reserve Your Stay</span>
              <ArrowRight size={15} />
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
};
