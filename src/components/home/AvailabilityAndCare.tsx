import React, { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Users, Accessibility, ShieldCheck, Leaf, ArrowRight } from 'lucide-react';
import { useSiteStore } from '@/store';
import { SITE_CONFIG } from '@/config';
import type { DayStatus } from '@/types';

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

const CARE_ITEMS = [
  {
    icon: Users,
    title: 'Family Sessions',
    description: 'Guided nature walks, bonfire evenings, and creative activities for all ages.',
  },
  {
    icon: Accessibility,
    title: 'Accessible Stays',
    description: 'Easy-access rooms, warm hospitality, and supportive paths for elders & kids.',
  },
  {
    icon: ShieldCheck,
    title: 'Family Safety',
    description: 'Trusted on-site host team, first-aid readiness, and a calm village setting.',
  },
  {
    icon: Leaf,
    title: 'Your Dietary Needs',
    description: 'Fresh veg, home-style, allergy-aware, and custom meals prepared on request.',
  },
];

interface AvailabilityAndCareProps {
  onSelectDates?: (datesLabel: string) => void;
}

export const AvailabilityAndCare: React.FC<AvailabilityAndCareProps> = ({ onSelectDates }) => {
  const { availability } = useSiteStore();
  const today = new Date();
  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());
  const [selectedIso, setSelectedIso] = useState<string[]>([]);

  const monthLabel = new Intl.DateTimeFormat('en-US', { month: 'short', year: 'numeric' }).format(
    new Date(viewYear, viewMonth, 1)
  );

  const days = useMemo(() => {
    const firstDay = new Date(viewYear, viewMonth, 1);
    const totalDays = new Date(viewYear, viewMonth + 1, 0).getDate();
    // Shift JS Sunday=0 to Monday=0
    const startOffset = (firstDay.getDay() + 6) % 7;

    const cells: Array<{ day: number | null; iso: string; status: DayStatus }> = [];
    for (let i = 0; i < startOffset; i++) {
      cells.push({ day: null, iso: `empty-${i}`, status: 'available' });
    }
    for (let d = 1; d <= totalDays; d++) {
      const mm = String(viewMonth + 1).padStart(2, '0');
      const dd = String(d).padStart(2, '0');
      const iso = `${viewYear}-${mm}-${dd}`;
      const status: DayStatus = availability[iso] || 'available';
      cells.push({ day: d, iso, status });
    }
    return cells;
  }, [viewYear, viewMonth, availability]);

  const prevMonth = () => {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const nextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const toggleDate = (iso: string, status: DayStatus) => {
    if (status === 'booked') return;
    setSelectedIso((prev) =>
      prev.includes(iso) ? prev.filter((d) => d !== iso) : [...prev, iso].sort()
    );
  };

  const handleReserve = () => {
    const sorted = [...selectedIso].sort();
    const label =
      sorted.length === 0
        ? ''
        : sorted.length === 1
        ? sorted[0]
        : `${sorted[0]} to ${sorted[sorted.length - 1]}`;
    if (onSelectDates && label) {
      onSelectDates(label);
    }
    document.getElementById('inquiry')?.scrollIntoView({ behavior: 'smooth' });
  };

  const statusStyles: Record<DayStatus, string> = {
    available: 'bg-sage-200/70 text-ink-900 hover:bg-sage-300',
    limited: 'bg-parchment-200 text-ink-800 hover:bg-parchment-300',
    booked: 'bg-parchment-300/60 text-ink-500 line-through cursor-not-allowed opacity-70',
  };

  return (
    <section id="availability" className="relative bg-parchment-100 py-14 sm:py-20 overflow-hidden">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left: Check Availability Calendar */}
          <div className="lg:col-span-5">
            <h2 className="display-heading text-3xl sm:text-4xl text-ink-900 mb-5">
              Check Availability
              <br />
              &amp; Book Your Retreat
            </h2>

            <div className="flex flex-col sm:flex-row gap-5 items-start">
              <div className="organic-card p-4 sm:p-5 w-full sm:max-w-[300px]">
                <div className="flex items-center justify-between mb-3">
                  <button
                    type="button"
                    onClick={prevMonth}
                    aria-label="Previous month"
                    className="p-1.5 rounded-full hover:bg-parchment-200 text-ink-700"
                  >
                    <ChevronLeft size={18} />
                  </button>
                  <span className="font-bold text-ink-900 text-sm">{monthLabel}</span>
                  <button
                    type="button"
                    onClick={nextMonth}
                    aria-label="Next month"
                    className="p-1.5 rounded-full hover:bg-parchment-200 text-ink-700"
                  >
                    <ChevronRight size={18} />
                  </button>
                </div>

                <div className="grid grid-cols-7 gap-1 text-center mb-1.5">
                  {WEEKDAYS.map((w) => (
                    <span key={w} className="text-[10px] font-bold text-ink-500 uppercase">
                      {w}
                    </span>
                  ))}
                </div>

                <div className="grid grid-cols-7 gap-1">
                  {days.map((cell) =>
                    cell.day === null ? (
                      <div key={cell.iso} className="h-8" />
                    ) : (
                      <button
                        key={cell.iso}
                        type="button"
                        disabled={cell.status === 'booked'}
                        onClick={() => toggleDate(cell.iso, cell.status)}
                        className={`h-8 rounded-lg text-xs font-semibold transition-all ${
                          selectedIso.includes(cell.iso)
                            ? 'bg-terracotta-500 text-parchment-50 ring-2 ring-terracotta-300'
                            : statusStyles[cell.status]
                        }`}
                      >
                        {cell.day}
                      </button>
                    )
                  )}
                </div>
              </div>

              {/* Legend */}
              <div className="flex sm:flex-col gap-3 text-xs font-medium text-ink-700 pt-1">
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-sage-400 inline-block" />
                  <span>Available</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-parchment-300 inline-block" />
                  <span>Limited</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-parchment-400/70 inline-block" />
                  <span>Booked</span>
                </div>
                {selectedIso.length > 0 && (
                  <p className="text-[11px] text-terracotta-600 font-semibold mt-1">
                    {selectedIso.length} night{selectedIso.length > 1 ? 's' : ''} picked
                  </p>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={handleReserve}
              className="pill-btn-primary text-sm mt-5 w-full sm:w-auto px-8"
            >
              <span>Reserve Selected Dates</span>
              <ArrowRight size={16} />
            </button>
          </div>

          {/* Right: Family Care & Accessibility + warm photo */}
          <div className="lg:col-span-7 grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
            <div className="md:col-span-7">
              <h2 className="display-heading text-3xl sm:text-4xl text-ink-900 mb-6">
                Family Care &amp; Accessibility
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                {CARE_ITEMS.map((item) => (
                  <div key={item.title} className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-xl bg-sage-100 border border-sage-200 flex items-center justify-center text-sage-700 flex-shrink-0">
                      <item.icon size={20} strokeWidth={1.8} />
                    </div>
                    <div>
                      <h3 className="font-bold text-sm text-ink-900 mb-0.5">{item.title}</h3>
                      <p className="text-xs text-ink-600 leading-relaxed">{item.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="md:col-span-5">
              <div className="rounded-3xl overflow-hidden shadow-warm-lg border-4 border-parchment-50 aspect-[4/4]">
                <img
                  src={SITE_CONFIG.familyNatureImage}
                  alt="Family exploring nature together at Sewakunj Eco Stay"
                  className="w-full h-full object-cover"
                  loading="lazy"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
