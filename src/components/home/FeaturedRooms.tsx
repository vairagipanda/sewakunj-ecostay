import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Users, Bed, Maximize } from 'lucide-react';
import { useSiteStore } from '@/store';
import { formatPrice } from '@/utils';

export const FeaturedRooms: React.FC = () => {
  const { rooms } = useSiteStore();
  const featuredRooms = rooms.slice(0, 3);

  if (featuredRooms.length === 0) {
    return null;
  }

  return (
    <section className="py-20 bg-white">
      <div className="container mx-auto px-4">
        {/* Section Header */}
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-display font-bold text-gray-900 mb-4">
            Our Cozy Rooms
          </h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Choose from our selection of comfortable rooms, each designed to make you feel at home
          </p>
        </div>

        {/* Rooms Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {featuredRooms.map((room, index) => (
            <div
              key={room.id}
              className="group bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-2xl transition-all duration-300 hover:-translate-y-2"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              {/* Image */}
              <div className="relative h-64 overflow-hidden">
                <img
                  src={room.image}
                  alt={room.name}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                />
                {room.badge && (
                  <div className="absolute top-4 right-4 px-4 py-2 bg-primary-600 text-white rounded-full text-sm font-semibold shadow-lg">
                    {room.badge}
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              </div>

              {/* Content */}
              <div className="p-6">
                <h3 className="text-2xl font-bold text-gray-900 mb-2 group-hover:text-primary-600 transition-colors">
                  {room.name}
                </h3>
                <p className="text-gray-600 mb-4 line-clamp-2">
                  {room.description}
                </p>

                {/* Room Info */}
                <div className="flex items-center gap-4 mb-4 text-sm text-gray-500">
                  {room.maxGuests && (
                    <div className="flex items-center gap-1">
                      <Users size={16} />
                      <span>{room.maxGuests} Guests</span>
                    </div>
                  )}
                  {room.bedType && (
                    <div className="flex items-center gap-1">
                      <Bed size={16} />
                      <span>{room.bedType}</span>
                    </div>
                  )}
                  {room.size && (
                    <div className="flex items-center gap-1">
                      <Maximize size={16} />
                      <span>{room.size}</span>
                    </div>
                  )}
                </div>

                {/* Amenities */}
                <div className="flex flex-wrap gap-2 mb-4">
                  {room.amenities.slice(0, 3).map((amenity, i) => (
                    <span
                      key={i}
                      className="px-3 py-1 bg-primary-50 text-primary-700 rounded-full text-xs font-medium"
                    >
                      {amenity}
                    </span>
                  ))}
                </div>

                {/* Price and CTA */}
                <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                  <div>
                    <span className="text-3xl font-bold text-primary-600">
                      {formatPrice(room.price)}
                    </span>
                    <span className="text-gray-500 text-sm ml-1">
                      /{room.priceUnit}
                    </span>
                  </div>
                  <a
                    href="tel:9874178324"
                    className="px-6 py-2 bg-primary-600 text-white rounded-full font-medium hover:bg-primary-700 transition-colors shadow-sm hover:shadow-md"
                  >
                    Book Now
                  </a>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* View All Button */}
        {rooms.length > 3 && (
          <div className="text-center mt-12">
            <Link
              to="/rooms"
              className="inline-flex items-center gap-2 px-8 py-4 bg-gray-900 text-white rounded-full font-semibold hover:bg-gray-800 transition-colors shadow-lg hover:shadow-xl group"
            >
              <span>View All Rooms</span>
              <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>
        )}
      </div>
    </section>
  );
};
