import { Link } from 'react-router-dom';
import { ArrowRight, ShieldCheck, Layers, Award } from 'lucide-react';
import { useSite } from '../../context/SiteContext';
import { resolveAssetUrl } from '../../services/api';

export default function AboutPage() {
  const { company } = useSite();
  const about = company?.aboutUs || {};

  const sections = [
    { title: 'Our Story', body: about.story },
    { title: 'Our Mission', body: about.mission },
    { title: 'Our Vision', body: about.vision },
    { title: 'Our Expertise', body: about.expertise },
    { title: 'Quality Standards', body: about.qualityStandards },
    { title: 'Materials & Technology', body: about.materialsAndTech },
  ].filter((s) => s.body);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-bronze">
            About {company?.companyName || 'LEXMI STEELS'}
          </p>
          <h1 className="mt-2 font-serif text-4xl font-semibold text-charcoal sm:text-5xl">
            Architectural Steel Design & Precision Fabrication
          </h1>
          <p className="mt-4 text-base leading-relaxed text-charcoal/80">
            {about.intro ||
              'LEXMI STEELS is an architectural steel design and custom fabrication studio dedicated to precision craftsmanship for residential and commercial spaces.'}
          </p>
          {about.experience && (
            <p className="mt-3 text-sm leading-relaxed text-charcoal/70">{about.experience}</p>
          )}
          <div className="mt-6 flex flex-wrap gap-3">
            <Link to="/products" className="btn-primary">
              Explore Catalogue <ArrowRight className="h-4 w-4" />
            </Link>
            <Link to="/contact" className="btn-outline">
              Schedule Consultation
            </Link>
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="aspect-[16/10] overflow-hidden rounded-2xl bg-beige shadow-luxury">
            <img
              src={resolveAssetUrl(
                about.companyImage ||
                  'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80'
              )}
              alt="LEXMI STEELS Studio"
              className="h-full w-full object-cover"
            />
          </div>
        </div>
      </div>

      {sections.length > 0 && (
        <div className="mt-16 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {sections.map((sec, idx) => (
            <div key={sec.title} className="card-luxury p-6">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-beige text-bronze">
                {idx % 3 === 0 ? (
                  <Layers className="h-5 w-5" />
                ) : idx % 3 === 1 ? (
                  <ShieldCheck className="h-5 w-5" />
                ) : (
                  <Award className="h-5 w-5" />
                )}
              </div>
              <h2 className="mt-4 font-serif text-2xl font-semibold text-charcoal">
                {sec.title}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-charcoal/75">{sec.body}</p>
            </div>
          ))}
        </div>
      )}

      {about.whyChooseUs && (
        <div className="mt-14 rounded-2xl bg-charcoal p-8 text-ivory sm:p-10">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-champagne">
            Our Commitment
          </p>
          <h2 className="mt-2 font-serif text-3xl font-semibold">Why Choose LEXMI STEELS</h2>
          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-ivory/80 sm:text-base">
            {about.whyChooseUs}
          </p>
        </div>
      )}
    </div>
  );
}
