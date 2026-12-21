import { Link } from 'react-router-dom';
import { Phone, Mail, MapPin, Clock, MessageCircle } from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { buildWhatsAppUrl } from '../utils/whatsapp';

export default function Footer() {
  const { company, content, categories } = useSite();
  const waUrl = company?.whatsapp
    ? buildWhatsAppUrl(company.whatsapp, 'Hello LEXMI STEELS, I would like to enquire about your architectural steel solutions.')
    : null;

  return (
    <footer className="bg-charcoal text-ivory">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <h3 className="font-serif text-2xl font-semibold tracking-[0.14em] text-ivory">
              {company?.companyName || 'LEXMI STEELS'}
            </h3>
            <p className="mt-1 text-xs uppercase tracking-[0.2em] text-champagne">
              {company?.tagline || 'Interior & Exterior Steel Solutions'}
            </p>
            <p className="mt-4 text-sm leading-relaxed text-ivory/70">
              {content?.footer?.description ||
                company?.description ||
                'Precision architectural steel fabrication for residential and commercial spaces.'}
            </p>
          </div>

          <div>
            <h4 className="font-serif text-lg font-medium text-champagne">Navigation</h4>
            <ul className="mt-4 space-y-2.5 text-sm text-ivory/75">
              <li><Link to="/products" className="hover:text-champagne transition-colors">Product Catalogue</Link></li>
              <li><Link to="/categories" className="hover:text-champagne transition-colors">Categories</Link></li>
              <li><Link to="/projects" className="hover:text-champagne transition-colors">Our Projects</Link></li>
              <li><Link to="/about" className="hover:text-champagne transition-colors">About Us</Link></li>
              <li><Link to="/reviews" className="hover:text-champagne transition-colors">Customer Reviews</Link></li>
              <li><Link to="/cart" className="hover:text-champagne transition-colors">Enquiry Cart</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-serif text-lg font-medium text-champagne">Specialties</h4>
            <ul className="mt-4 space-y-2.5 text-sm text-ivory/75">
              {categories.slice(0, 6).map((cat) => (
                <li key={cat._id}>
                  <Link
                    to={`/products?category=${cat.slug}`}
                    className="hover:text-champagne transition-colors"
                  >
                    {cat.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-serif text-lg font-medium text-champagne">Contact Studio</h4>
            <ul className="mt-4 space-y-3 text-sm text-ivory/75">
              {company?.phone && (
                <li className="flex items-start gap-2.5">
                  <Phone className="mt-0.5 h-4 w-4 shrink-0 text-champagne" />
                  <a href={`tel:${company.phone}`} className="hover:text-champagne">
                    {company.phone}
                  </a>
                </li>
              )}
              {company?.email && (
                <li className="flex items-start gap-2.5">
                  <Mail className="mt-0.5 h-4 w-4 shrink-0 text-champagne" />
                  <a href={`mailto:${company.email}`} className="hover:text-champagne">
                    {company.email}
                  </a>
                </li>
              )}
              {company?.address && (
                <li className="flex items-start gap-2.5">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-champagne" />
                  <span>{company.address}</span>
                </li>
              )}
              {company?.businessHours && (
                <li className="flex items-start gap-2.5">
                  <Clock className="mt-0.5 h-4 w-4 shrink-0 text-champagne" />
                  <span>{company.businessHours}</span>
                </li>
              )}
              {waUrl && (
                <li className="pt-2">
                  <a
                    href={waUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-lg border border-champagne/40 px-3.5 py-2 text-xs font-medium text-champagne transition-colors hover:bg-champagne hover:text-charcoal"
                  >
                    <MessageCircle className="h-4 w-4" />
                    WhatsApp Consultation
                  </a>
                </li>
              )}
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-ivory/10 pt-6 text-xs text-ivory/50 sm:flex-row">
          <p>{content?.footer?.copyrightText || '© LEXMI STEELS. All rights reserved.'}</p>
          <div className="flex items-center gap-5">
            <Link to="/contact" className="hover:text-ivory">Request Quote</Link>
            <Link to="/admin/login" className="hover:text-ivory">Admin Portal</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
