import React, { useEffect } from 'react';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { ContactForm } from '@/components/contact/ContactForm';
import { Phone, Mail, MapPin, Clock, Leaf } from 'lucide-react';
import { useSiteStore } from '@/store';
import { OrganicDivider } from '@/components/common/OrganicDivider';

const ContactPage: React.FC = () => {
  const { settings } = useSiteStore();

  useEffect(() => {
    document.title = 'Contact & Plan Your Stay - Sewakunj Eco Stay';
  }, []);

  return (
    <div className="min-h-screen bg-parchment-100 text-ink-900">
      <Header />
      <main>
        <section className="relative bg-terracotta-500 text-parchment-50 pt-14">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8 text-center pb-10">
            <p className="text-xs font-bold tracking-[0.2em] uppercase text-parchment-200 mb-2">
              Plan Your Mountain Reset
            </p>
            <h1 className="display-heading text-5xl sm:text-6xl text-parchment-50 mb-3">
              Get In Touch
            </h1>
            <p className="text-base sm:text-lg text-parchment-100/90 max-w-xl mx-auto">
              Inquire about dates, family packages, dietary requests, or custom stays.
            </p>
          </div>
          <div className="-mb-px">
            <OrganicDivider fill="#F4EDE0" variant={3} />
          </div>
        </section>

        <section className="py-14 sm:py-16">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
              {/* Form card */}
              <div className="lg:col-span-7 organic-card p-6 sm:p-8">
                <div className="flex items-start justify-between mb-6">
                  <div>
                    <h2 className="display-heading text-3xl text-ink-900">
                      Send Us an Inquiry
                    </h2>
                    <p className="text-sm text-ink-600 mt-1">
                      Saved instantly and synced to our retreat desk.
                    </p>
                  </div>
                  <Leaf className="text-terracotta-500 flex-shrink-0" size={26} />
                </div>
                <ContactForm />
              </div>

              {/* Contact info */}
              <div className="lg:col-span-5 space-y-4">
                <div className="organic-card p-5 flex items-start gap-4">
                  <div className="w-11 h-11 rounded-xl bg-terracotta-100 flex items-center justify-center text-terracotta-600 flex-shrink-0">
                    <Phone size={20} />
                  </div>
                  <div>
                    <h3 className="font-bold text-ink-900 mb-1">Phone / WhatsApp</h3>
                    {(settings?.phones || ['9874178324']).map((phone) => (
                      <a
                        key={phone}
                        href={`tel:${phone}`}
                        className="block text-sm text-ink-700 hover:text-terracotta-600"
                      >
                        {phone}
                      </a>
                    ))}
                  </div>
                </div>

                <div className="organic-card p-5 flex items-start gap-4">
                  <div className="w-11 h-11 rounded-xl bg-sage-100 flex items-center justify-center text-sage-700 flex-shrink-0">
                    <Mail size={20} />
                  </div>
                  <div>
                    <h3 className="font-bold text-ink-900 mb-1">Email</h3>
                    <a
                      href={`mailto:${settings?.email}`}
                      className="text-sm text-ink-700 hover:text-terracotta-600"
                    >
                      {settings?.email || 'himadridaskol@gmail.com'}
                    </a>
                  </div>
                </div>

                <div className="organic-card p-5 flex items-start gap-4">
                  <div className="w-11 h-11 rounded-xl bg-terracotta-100 flex items-center justify-center text-terracotta-600 flex-shrink-0">
                    <MapPin size={20} />
                  </div>
                  <div>
                    <h3 className="font-bold text-ink-900 mb-1">Location</h3>
                    <p className="text-sm text-ink-700">
                      {settings?.address || 'Charkhole, Lulagaon Khasmahal, West Bengal 734301'}
                    </p>
                  </div>
                </div>

                <div className="organic-card p-5 flex items-start gap-4">
                  <div className="w-11 h-11 rounded-xl bg-sage-100 flex items-center justify-center text-sage-700 flex-shrink-0">
                    <Clock size={20} />
                  </div>
                  <div>
                    <h3 className="font-bold text-ink-900 mb-1">Check-in &amp; Support</h3>
                    <p className="text-sm text-ink-700">
                      Check-in: 12:00 PM • Check-out: 11:00 AM
                      <br />
                      24/7 host support for arriving guests
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
};

export default ContactPage;
