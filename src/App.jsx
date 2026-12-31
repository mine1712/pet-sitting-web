import Header from './components/Header.jsx';
import Hero from './components/Hero.jsx';
import ServiceCard from './components/ServiceCard.jsx';
import BookingForm from './components/BookingForm.jsx';
import ReviewsSection from './components/ReviewsSection.jsx';
import { SERVICES } from './data/services.js';
export default function App() {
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
