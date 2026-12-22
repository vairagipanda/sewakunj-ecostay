import React from 'react';
import { Users, Bed, Maximize, Phone } from 'lucide-react';
import type { Room } from '@/types';
import { formatPrice } from '@/utils';
import { SITE_CONFIG } from '@/config';

interface RoomCardProps {
  room: Room;
}

export const RoomCard: React.FC<RoomCardProps> = ({ room }) => {
  return (
    <div className="group organic-card overflow-hidden hover:shadow-warm-lg transition-all duration-300 hover:-translate-y-1 flex flex-col">
      <div className="relative h-56 overflow-hidden">
        <img
          src={room.image || SITE_CONFIG.placeholderImage}
          alt={room.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />
        {room.badge && (
          <div className="absolute top-3.5 right-3.5 px-3.5 py-1 bg-terracotta-500 text-parchment-50 rounded-full text-xs font-bold shadow-sm">
            {room.badge}
          </div>
        )}
      </div>

      <div className="p-6 flex-1 flex flex-col">
        <h3 className="display-heading text-2xl text-ink-900 mb-2">{room.name}</h3>
        <p className="text-sm text-ink-600 mb-4 line-clamp-3 leading-relaxed">
          {room.description}
        </p>

        <div className="flex items-center gap-4 mb-4 text-xs font-medium text-ink-600 flex-wrap">
          {room.maxGuests && (
            <span className="inline-flex items-center gap-1">
              <Users size={14} className="text-sage-600" /> {room.maxGuests} Guests
            </span>
          )}
          {room.bedType && (
            <span className="inline-flex items-center gap-1">
              <Bed size={14} className="text-sage-600" /> {room.bedType}
            </span>
          )}
          {room.size && (
            <span className="inline-flex items-center gap-1">
              <Maximize size={14} className="text-sage-600" /> {room.size}
            </span>
          )}
        </div>

        {room.amenities && room.amenities.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mb-5">
            {room.amenities.slice(0, 4).map((amenity, i) => (
              <span
                key={i}
                className="px-2.5 py-1 bg-sage-100 text-sage-700 rounded-full text-[11px] font-semibold"
              >
                {amenity}
              </span>
            ))}
          </div>
        )}

        <div className="mt-auto flex items-center justify-between pt-4 border-t border-parchment-200">
          <div>
            <span className="font-display font-extrabold text-3xl text-terracotta-600">
              {formatPrice(room.price)}
            </span>
            <span className="text-ink-500 text-xs ml-1">/{room.priceUnit}</span>
          </div>
          <a
            href="tel:9874178324"
            className="pill-btn-primary text-xs px-5 py-2.5"
          >
            <Phone size={13} />
            Book Now
          </a>
        </div>
      </div>
    </div>
  );
};
