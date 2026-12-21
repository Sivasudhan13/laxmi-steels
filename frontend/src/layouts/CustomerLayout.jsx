import { Outlet, Link } from 'react-router-dom';
import { MessageCircle } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { useSite } from '../context/SiteContext';
import { buildWhatsAppUrl } from '../utils/whatsapp';

export default function CustomerLayout() {
  const { company } = useSite();
  const waUrl = company?.whatsapp
    ? buildWhatsAppUrl(
        company.whatsapp,
        'Hello LEXMI STEELS, I would like to discuss an architectural steel project.'
      )
    : null;

  return (
    <div className="flex min-h-screen flex-col bg-ivory text-charcoal">
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />

      {/* Floating WhatsApp / Enquire button */}
      <div className="fixed bottom-5 right-5 z-30 flex items-center gap-2.5">
        {waUrl ? (
          <a
            href={waUrl}
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-2 rounded-full bg-charcoal px-4 py-3 text-xs font-semibold text-ivory shadow-luxury transition-transform hover:scale-105 hover:bg-bronze"
          >
            <MessageCircle className="h-4 w-4 text-champagne" />
            <span className="hidden sm:inline">WhatsApp Us</span>
          </a>
        ) : (
          <Link
            to="/contact"
            className="flex items-center gap-2 rounded-full bg-charcoal px-4 py-3 text-xs font-semibold text-ivory shadow-luxury transition-transform hover:scale-105 hover:bg-bronze"
          >
            <MessageCircle className="h-4 w-4 text-champagne" />
            <span>Enquire Now</span>
          </Link>
        )}
      </div>
    </div>
  );
}
