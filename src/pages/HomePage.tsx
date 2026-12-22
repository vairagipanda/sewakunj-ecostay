import React, { useEffect, useState } from 'react';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { Hero } from '@/components/home/Hero';
import { RetreatJourney } from '@/components/home/RetreatJourney';
import { StayPlayReset } from '@/components/home/StayPlayReset';
import { AvailabilityAndCare } from '@/components/home/AvailabilityAndCare';
import { GuestNotesAndInquiry } from '@/components/home/GuestNotesAndInquiry';

const HomePage: React.FC = () => {
  const [selectedDates, setSelectedDates] = useState<string>('');

  useEffect(() => {
    document.title = 'Sewakunj Eco Stay - Mountain Retreat in Charkhole';
  }, []);

  return (
    <div className="min-h-screen bg-parchment-100 text-ink-900">
      <Header />
      <main>
        <Hero />
        <RetreatJourney />
        <StayPlayReset />
        <AvailabilityAndCare onSelectDates={setSelectedDates} />
        <GuestNotesAndInquiry preferredDates={selectedDates} />
      </main>
      <Footer />
    </div>
  );
};

export default HomePage;
