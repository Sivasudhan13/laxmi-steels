import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Menu, X, ShoppingBag, ArrowUpRight, Phone } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { useCart } from '../context/CartContext';
import { useSite } from '../context/SiteContext';
import { resolveAssetUrl } from '../services/api';

const navLinks = [
  { to: '/', label: 'Home' },
  { to: '/products', label: 'Products' },
  { to: '/categories', label: 'Categories' },
  { to: '/projects', label: 'Our Projects' },
  { to: '/about', label: 'About Us' },
  { to: '/reviews', label: 'Reviews' },
  { to: '/contact', label: 'Contact' },
];

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { totalItems } = useCart();
  const { company, content } = useSite();

  return (
    <>
      {content?.promotionalBanner?.enabled && content?.promotionalBanner?.text && (
        <div className="bg-charcoal text-ivory text-xs py-2 px-4 text-center tracking-wide">
          <span>{content.promotionalBanner.text}</span>
        </div>
      )}

      <header className="sticky top-0 z-40 border-b border-charcoal/10 bg-ivory/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
          <Link to="/" className="flex items-center gap-3 group">
            {company?.logo?.url ? (
              <img
                src={resolveAssetUrl(company.logo.url)}
                alt={company.companyName || 'LEXMI STEELS'}
                className="h-9 w-auto object-contain"
              />
            ) : (
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-charcoal text-champagne font-serif text-lg font-bold tracking-wider">
                LS
              </div>
            )}
            <div>
              <span className="block font-serif text-xl font-semibold tracking-[0.14em] text-charcoal">
                {company?.companyName || 'LEXMI STEELS'}
              </span>
              <span className="block text-[10px] uppercase tracking-[0.22em] text-bronze">
                Architectural Steel
              </span>
            </div>
          </Link>

          <nav className="hidden lg:flex items-center gap-7">
            {navLinks.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === '/'}
                className={({ isActive }) =>
                  `text-sm font-medium tracking-wide transition-colors ${
                    isActive
                      ? 'text-champagne border-b border-champagne pb-0.5'
                      : 'text-charcoal/80 hover:text-charcoal'
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            <Link
              to="/cart"
              aria-label="Enquiry Cart"
              className="relative flex items-center justify-center rounded-lg border border-charcoal/15 bg-white p-2 text-charcoal transition-colors hover:border-champagne hover:text-bronze"
            >
              <ShoppingBag className="h-5 w-5" />
              {totalItems > 0 && (
                <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-champagne px-1 text-[11px] font-semibold text-white">
                  {totalItems}
                </span>
              )}
            </Link>

            <Link
              to="/contact"
              className="hidden sm:inline-flex items-center gap-1.5 rounded-lg bg-charcoal px-4 py-2 text-xs font-semibold uppercase tracking-wider text-ivory transition-colors hover:bg-bronze"
            >
              Enquire Now
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>

            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
              className="rounded-lg border border-charcoal/15 p-2 text-charcoal lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-charcoal/40 backdrop-blur-sm lg:hidden"
            onClick={() => setMobileOpen(false)}
          >
            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'tween', duration: 0.25 }}
              onClick={(e) => e.stopPropagation()}
              className="ml-auto flex h-full w-80 max-w-[85vw] flex-col justify-between bg-ivory p-6 shadow-2xl"
            >
              <div>
                <div className="flex items-center justify-between border-b border-charcoal/10 pb-4">
                  <span className="font-serif text-xl font-semibold tracking-widest text-charcoal">
                    {company?.companyName || 'LEXMI STEELS'}
                  </span>
                  <button
                    type="button"
                    onClick={() => setMobileOpen(false)}
                    aria-label="Close menu"
                    className="rounded-lg p-1.5 text-charcoal/70 hover:bg-beige"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>

                <nav className="mt-6 flex flex-col gap-1">
                  {navLinks.map((link) => (
                    <NavLink
                      key={link.to}
                      to={link.to}
                      end={link.to === '/'}
                      onClick={() => setMobileOpen(false)}
                      className={({ isActive }) =>
                        `rounded-lg px-3.5 py-2.5 text-base font-medium transition-colors ${
                          isActive
                            ? 'bg-beige text-bronze font-semibold'
                            : 'text-charcoal/80 hover:bg-beige/60'
                        }`
                      }
                    >
                      {link.label}
                    </NavLink>
                  ))}
                </nav>
              </div>

              <div className="space-y-3 border-t border-charcoal/10 pt-5">
                <Link
                  to="/cart"
                  onClick={() => setMobileOpen(false)}
                  className="btn-outline w-full justify-between"
                >
                  <span>Enquiry Cart</span>
                  <span className="rounded-full bg-champagne px-2 py-0.5 text-xs text-white">
                    {totalItems}
                  </span>
                </Link>
                <Link
                  to="/contact"
                  onClick={() => setMobileOpen(false)}
                  className="btn-primary w-full"
                >
                  Enquire Now
                </Link>
                {company?.phone && (
                  <a
                    href={`tel:${company.phone}`}
                    className="flex items-center justify-center gap-2 text-xs text-charcoal/70 hover:text-charcoal"
                  >
                    <Phone className="h-3.5 w-3.5" />
                    {company.phone}
                  </a>
                )}
              </div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
