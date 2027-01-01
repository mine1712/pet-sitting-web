import { useEffect, useState } from 'react';
import Header from './components/Header.jsx';
import Hero from './components/Hero.jsx';
import ServiceCard from './components/ServiceCard.jsx';
import BookingForm from './components/BookingForm.jsx';
import ReviewsSection from './components/ReviewsSection.jsx';
import AdminPanel from './components/AdminPanel.jsx';
import { SERVICES } from './data/services.js';

export default function App() {
  const [isAdmin, setIsAdmin] = useState(() => window.location.hash === '#admin');
  useEffect(() => {
    const onHash = () => setIsAdmin(window.location.hash === '#admin');
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);
  if (isAdmin) return <div className="page"><Header isAdmin /><main className="wrap"><AdminPanel /></main></div>;
  return (
    <div className="page">
      <Header />
      <main className="wrap">
        <Hero />
        <section className="grid">{SERVICES.map((s) => <ServiceCard key={s.id} service={s} />)}</section>
        <BookingForm services={SERVICES} />
        <ReviewsSection />
      </main>
    </div>
  );
}
