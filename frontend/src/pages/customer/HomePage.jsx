import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  ShieldCheck,
  Ruler,
  Sparkles,
  Wrench,
  Star,
  MapPin,
  Phone,
  Mail,
} from 'lucide-react';
import toast from 'react-hot-toast';
import api, { resolveAssetUrl } from '../../services/api';
import { useSite } from '../../context/SiteContext';
import ProductCard from '../../components/ProductCard';
import QuickEnquiryModal from '../../components/QuickEnquiryModal';
import StatisticsSection from '../../components/StatisticsSection';

const iconMap = {
  Ruler,
  ShieldCheck,
  Sparkles,
  Wrench,
};

export default function HomePage() {
  const { company, content, categories } = useSite();
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [bestSellers, setBestSellers] = useState([]);
  const [latestProducts, setLatestProducts] = useState([]);
  const [projects, setProjects] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [quickProduct, setQuickProduct] = useState(null);

  const [contactForm, setContactForm] = useState({
    name: '',
    phone: '',
    email: '',
    installationLocation: '',
    additionalRequirements: '',
  });
  const [sendingContact, setSendingContact] = useState(false);

  useEffect(() => {
    const loadHomeData = async () => {
      try {
        const [featRes, bestRes, latRes, projRes, revRes] = await Promise.all([
          api.get('/products?featured=true&limit=4'),
          api.get('/products?bestSeller=true&limit=4'),
          api.get('/products?sort=newest&limit=4'),
          api.get('/projects?featured=true'),
          api.get('/reviews?featured=true'),
        ]);
        setFeaturedProducts(featRes.data.data || []);
        setBestSellers(bestRes.data.data || []);
        setLatestProducts(latRes.data.data || []);
        setProjects((projRes.data.data || []).slice(0, 3));
        setReviews((revRes.data.data || []).slice(0, 3));
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    loadHomeData();
  }, []);

  const handleContactSubmit = async (e) => {
    e.preventDefault();
    setSendingContact(true);
    try {
      const res = await api.post('/enquiries', {
        enquiryType: 'general',
        customer: {
          name: contactForm.name,
          phone: contactForm.phone,
          whatsapp: contactForm.phone,
          email: contactForm.email,
          installationLocation: contactForm.installationLocation,
        },
        items: [],
        additionalRequirements: contactForm.additionalRequirements,
      });
      toast.success(`Enquiry received! Ref: ${res.data.data.enquiryId}`);
      if (res.data.data.whatsappUrl) {
        window.open(res.data.data.whatsappUrl, '_blank', 'noopener,noreferrer');
      }
      setContactForm({
        name: '',
        phone: '',
        email: '',
        installationLocation: '',
        additionalRequirements: '',
      });
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSendingContact(false);
    }
  };

  const heroImage =
    content?.hero?.heroImages?.[0] ||
    'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1600&q=80';

  return (
    <div>
      {/* 1. Compact Luxury Hero Section */}
      <section className="relative overflow-hidden border-b border-charcoal/10 bg-beige/40">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-8 px-4 py-10 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-12">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="lg:col-span-7"
          >
            <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-bronze">
              {content?.hero?.subheading || 'LEXMI STEELS • INTERIOR & EXTERIOR DESIGN'}
            </p>
            <h1 className="mt-3 font-serif text-4xl font-semibold leading-[1.12] text-charcoal sm:text-5xl">
              {content?.hero?.heading || 'Architectural Steel Craftsmanship for Modern Living'}
            </h1>
            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-charcoal/75 sm:text-base">
              {content?.hero?.description ||
                'Bespoke stainless steel railings, glass balustrades, designer gates, and custom architectural fabrication.'}
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Link to="/products" className="btn-primary">
                {content?.hero?.primaryCtaText || 'Explore Catalogue'}
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link to="/contact" className="btn-outline">
                {content?.hero?.secondaryCtaText || 'Request Quotation'}
              </Link>
            </div>
          </motion.div>

          <div className="lg:col-span-5">
            <div className="relative aspect-[16/10] overflow-hidden rounded-2xl shadow-luxury">
              <img
                src={resolveAssetUrl(heroImage)}
                alt="LEXMI STEELS Architectural Steelwork"
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 2. Featured Products (Immediately Visible) */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-bronze">
              Curated Catalogue
            </p>
            <h2 className="mt-1 font-serif text-3xl font-semibold text-charcoal sm:text-4xl">
              Featured Architectural Designs
            </h2>
          </div>
          <Link
            to="/products"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-bronze hover:text-charcoal"
          >
            View All Products <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {loading ? (
          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="h-80 animate-pulse rounded-xl bg-beige/60" />
            ))}
          </div>
        ) : featuredProducts.length > 0 ? (
          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {featuredProducts.map((product) => (
              <ProductCard
                key={product._id}
                product={product}
                onQuickEnquiry={setQuickProduct}
              />
            ))}
          </div>
        ) : (
          <p className="mt-8 text-sm text-charcoal/60">
            No featured products published yet. Visit our full catalogue to explore designs.
          </p>
        )}
      </section>

      {/* 3. Product Categories */}
      <section className="bg-beige/55 py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-bronze">
                Specialties
              </p>
              <h2 className="mt-1 font-serif text-3xl font-semibold text-charcoal sm:text-4xl">
                Interior, Exterior & Custom Categories
              </h2>
            </div>
            <Link
              to="/categories"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-bronze hover:text-charcoal"
            >
              Browse All Categories <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {categories.slice(0, 8).map((cat) => (
              <Link
                key={cat._id}
                to={`/products?category=${cat.slug}`}
                className="group rounded-xl border border-charcoal/10 bg-white p-5 transition-all hover:-translate-y-0.5 hover:border-champagne hover:shadow-card"
              >
                <span className="text-[10px] font-semibold uppercase tracking-widest text-champagne">
                  {cat.group}
                </span>
                <h3 className="mt-1.5 font-serif text-xl font-semibold text-charcoal group-hover:text-bronze">
                  {cat.name}
                </h3>
                {cat.description && (
                  <p className="mt-1.5 text-xs text-charcoal/65 line-clamp-2">{cat.description}</p>
                )}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Best Selling Designs */}
      {bestSellers.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-bronze">
                Most Requested
              </p>
              <h2 className="mt-1 font-serif text-3xl font-semibold text-charcoal sm:text-4xl">
                Best Selling Designs
              </h2>
            </div>
            <Link to="/products?bestSeller=true" className="text-sm font-medium text-bronze hover:text-charcoal">
              See More
            </Link>
          </div>
          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {bestSellers.map((p) => (
              <ProductCard key={p._id} product={p} onQuickEnquiry={setQuickProduct} />
            ))}
          </div>
        </section>
      )}

      {/* 5. Latest Products */}
      {latestProducts.length > 0 && (
        <section className="border-t border-charcoal/10 bg-white/60 py-14">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex items-end justify-between">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-bronze">
                  Fresh Arrivals
                </p>
                <h2 className="mt-1 font-serif text-3xl font-semibold text-charcoal sm:text-4xl">
                  Latest Architectural Additions
                </h2>
              </div>
              <Link to="/products?sort=newest" className="text-sm font-medium text-bronze hover:text-charcoal">
                View All
              </Link>
            </div>
            <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {latestProducts.map((p) => (
                <ProductCard key={p._id} product={p} onQuickEnquiry={setQuickProduct} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 6. Why Choose LEXMI STEELS */}
      {content?.whyChooseUs?.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="text-center">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-bronze">
              The LEXMI STEELS Standard
            </p>
            <h2 className="mt-1 font-serif text-3xl font-semibold text-charcoal sm:text-4xl">
              Why Architects & Homeowners Choose Us
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {content.whyChooseUs.map((item, idx) => {
              const IconComp = iconMap[item.icon] || ShieldCheck;
              return (
                <div key={idx} className="card-luxury p-6">
                  <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-beige text-bronze">
                    <IconComp className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 font-serif text-xl font-semibold text-charcoal">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-charcoal/70">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* 7. Completed Projects */}
      {projects.length > 0 && (
        <section className="bg-beige/45 py-14">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-bronze">
                  Portfolio
                </p>
                <h2 className="mt-1 font-serif text-3xl font-semibold text-charcoal sm:text-4xl">
                  Completed Architectural Projects
                </h2>
              </div>
              <Link to="/projects" className="text-sm font-medium text-bronze hover:text-charcoal">
                Explore Portfolio
              </Link>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
              {projects.map((proj) => (
                <Link
                  key={proj._id}
                  to={`/projects`}
                  className="card-luxury group overflow-hidden"
                >
                  <div className="aspect-[4/3] overflow-hidden bg-beige">
                    <img
                      src={resolveAssetUrl(proj.afterImage?.url)}
                      alt={proj.title}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className="p-5">
                    <span className="text-[10px] font-semibold uppercase tracking-widest text-bronze">
                      {proj.category}
                    </span>
                    <h3 className="mt-1 font-serif text-xl font-semibold text-charcoal">
                      {proj.title}
                    </h3>
                    <p className="mt-1.5 text-xs text-charcoal/70 line-clamp-2">
                      {proj.description}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 8. Company Statistics (Only if enabled by Admin) */}
      <StatisticsSection statistics={content?.statistics} />

      {/* 9. Customer Reviews (Only approved reviews) */}
      {reviews.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-bronze">
                Client Perspectives
              </p>
              <h2 className="mt-1 font-serif text-3xl font-semibold text-charcoal sm:text-4xl">
                Customer Reviews
              </h2>
            </div>
            <Link to="/reviews" className="text-sm font-medium text-bronze hover:text-charcoal">
              All Reviews
            </Link>
          </div>
          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
            {reviews.map((rev) => (
              <div key={rev._id} className="card-luxury p-6">
                <div className="flex items-center gap-1 text-champagne">
                  {Array.from({ length: rev.rating }).map((_, i) => (
                    <Star key={i} className="h-4 w-4 fill-champagne" />
                  ))}
                </div>
                <p className="mt-3 text-sm leading-relaxed text-charcoal/80">
                  “{rev.reviewText}”
                </p>
                <div className="mt-4 border-t border-charcoal/10 pt-3">
                  <p className="font-serif text-base font-semibold text-charcoal">
                    {rev.customerName}
                  </p>
                  <p className="text-[11px] text-bronze">{rev.projectCategory}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 10. About the Company */}
      <section className="border-t border-charcoal/10 bg-white py-14">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-6">
            <div className="aspect-[16/10] overflow-hidden rounded-2xl bg-beige shadow-card">
              <img
                src={resolveAssetUrl(
                  company?.aboutUs?.companyImage ||
                    'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=80'
                )}
                alt="About LEXMI STEELS"
                loading="lazy"
                className="h-full w-full object-cover"
              />
            </div>
          </div>
          <div className="lg:col-span-6">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-bronze">
              About {company?.companyName || 'LEXMI STEELS'}
            </p>
            <h2 className="mt-2 font-serif text-3xl font-semibold text-charcoal sm:text-4xl">
              Crafted Steelwork for Enduring Spaces
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-charcoal/75 sm:text-base">
              {company?.aboutUs?.intro ||
                'LEXMI STEELS is an architectural steel design and custom fabrication studio dedicated to precision craftsmanship.'}
            </p>
            <p className="mt-3 text-sm leading-relaxed text-charcoal/70">
              {company?.aboutUs?.expertise}
            </p>
            <Link to="/about" className="btn-outline mt-6">
              Read Our Story <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* 11. Contact / Enquiry Section */}
      <section className="bg-beige/60 py-14">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-5">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-bronze">
              Consultation
            </p>
            <h2 className="mt-2 font-serif text-3xl font-semibold text-charcoal sm:text-4xl">
              Start Your Custom Steel Project
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-charcoal/75">
              Share your project requirements or request an on-site measurement. Our engineering and design team will prepare a tailored quotation.
            </p>

            <div className="mt-6 space-y-3 text-sm text-charcoal/80">
              {company?.phone && (
                <div className="flex items-center gap-3">
                  <Phone className="h-4 w-4 text-bronze" />
                  <span>{company.phone}</span>
                </div>
              )}
              {company?.email && (
                <div className="flex items-center gap-3">
                  <Mail className="h-4 w-4 text-bronze" />
                  <span>{company.email}</span>
                </div>
              )}
              {company?.address && (
                <div className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-bronze" />
                  <span>{company.address}</span>
                </div>
              )}
            </div>
          </div>

          <div className="lg:col-span-7">
            <form onSubmit={handleContactSubmit} className="card-luxury p-6 sm:p-8 space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium">Full Name *</label>
                  <input
                    required
                    className="input-luxury"
                    value={contactForm.name}
                    onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                    placeholder="Your name"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium">Phone / WhatsApp *</label>
                  <input
                    required
                    className="input-luxury"
                    value={contactForm.phone}
                    onChange={(e) => setContactForm({ ...contactForm, phone: e.target.value })}
                    placeholder="+91..."
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium">Email</label>
                  <input
                    type="email"
                    className="input-luxury"
                    value={contactForm.email}
                    onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                    placeholder="you@example.com"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium">Project Location</label>
                  <input
                    className="input-luxury"
                    value={contactForm.installationLocation}
                    onChange={(e) =>
                      setContactForm({ ...contactForm, installationLocation: e.target.value })
                    }
                    placeholder="City / Area"
                  />
                </div>
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium">Project Requirements *</label>
                <textarea
                  required
                  rows={3}
                  className="input-luxury"
                  value={contactForm.additionalRequirements}
                  onChange={(e) =>
                    setContactForm({ ...contactForm, additionalRequirements: e.target.value })
                  }
                  placeholder="Describe railings, gates, partitions, or approximate dimensions..."
                />
              </div>
              <button type="submit" disabled={sendingContact} className="btn-primary w-full sm:w-auto">
                {sendingContact ? 'Sending...' : 'Submit Enquiry'}
              </button>
            </form>
          </div>
        </div>
      </section>

      <QuickEnquiryModal product={quickProduct} onClose={() => setQuickProduct(null)} />
    </div>
  );
}
