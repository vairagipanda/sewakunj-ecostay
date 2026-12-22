import React from 'react';
import { Leaf, Mountain, Coffee, Wifi, Utensils, Bird, Sun, Heart } from 'lucide-react';

const features = [
  {
    icon: Leaf,
    title: 'Eco-Friendly',
    description: 'Sustainable living with minimal environmental impact',
    color: 'text-green-600',
    bgColor: 'bg-green-50',
  },
  {
    icon: Mountain,
    title: 'Mountain Views',
    description: 'Breathtaking panoramic views of the Himalayas',
    color: 'text-blue-600',
    bgColor: 'bg-blue-50',
  },
  {
    icon: Utensils,
    title: 'Organic Food',
    description: 'Fresh, locally sourced organic meals',
    color: 'text-orange-600',
    bgColor: 'bg-orange-50',
  },
  {
    icon: Wifi,
    title: 'Modern Amenities',
    description: 'Free WiFi and all modern conveniences',
    color: 'text-purple-600',
    bgColor: 'bg-purple-50',
  },
  {
    icon: Bird,
    title: 'Nature Trails',
    description: 'Guided nature walks and bird watching',
    color: 'text-teal-600',
    bgColor: 'bg-teal-50',
  },
  {
    icon: Sun,
    title: 'Peaceful Retreat',
    description: 'Away from city noise, perfect for relaxation',
    color: 'text-yellow-600',
    bgColor: 'bg-yellow-50',
  },
  {
    icon: Coffee,
    title: 'Local Culture',
    description: 'Experience authentic Himalayan hospitality',
    color: 'text-pink-600',
    bgColor: 'bg-pink-50',
  },
  {
    icon: Heart,
    title: 'Family Friendly',
    description: 'Perfect destination for families and groups',
    color: 'text-red-600',
    bgColor: 'bg-red-50',
  },
];

export const Features: React.FC = () => {
  return (
    <section className="py-20 bg-gray-50">
      <div className="container mx-auto px-4">
        {/* Section Header */}
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-display font-bold text-gray-900 mb-4">
            Why Choose Sewakunj?
          </h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Experience the perfect blend of nature, comfort, and authentic Himalayan hospitality
          </p>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feature, index) => (
            <div
              key={index}
              className="group bg-white p-6 rounded-2xl shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-2"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <div className={`w-14 h-14 ${feature.bgColor} rounded-2xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300`}>
                <feature.icon className={`${feature.color}`} size={28} />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                {feature.title}
              </h3>
              <p className="text-gray-600 text-sm">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
