import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useSite } from '../../context/SiteContext';
import { resolveAssetUrl } from '../../services/api';

const GROUPS = ['Interior Steel Works', 'Exterior Steel Works', 'Custom Solutions'];

export default function CategoriesPage() {
  const { categories, loading } = useSite();

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="border-b border-charcoal/10 pb-6">
        <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-bronze">
          Architectural Taxonomy
        </p>
        <h1 className="mt-1 font-serif text-4xl font-semibold text-charcoal">
          Product Categories
        </h1>
        <p className="mt-2 text-sm text-charcoal/70">
          Browse our specialized interior, exterior, and custom steel fabrication disciplines.
        </p>
      </div>

      {loading ? (
        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div key={n} className="h-40 animate-pulse rounded-xl bg-beige/60" />
          ))}
        </div>
      ) : (
        <div className="mt-10 space-y-14">
          {GROUPS.map((groupName) => {
            const groupCats = categories.filter((c) => c.group === groupName);
            if (groupCats.length === 0) return null;

            return (
              <section key={groupName}>
                <div className="flex items-center justify-between border-b border-charcoal/10 pb-3">
                  <h2 className="font-serif text-2xl font-semibold text-charcoal sm:text-3xl">
                    {groupName}
                  </h2>
                  <Link
                    to={`/products?group=${encodeURIComponent(groupName)}`}
                    className="inline-flex items-center gap-1 text-xs font-medium uppercase tracking-wider text-bronze hover:text-charcoal"
                  >
                    View All <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>

                <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {groupCats.map((cat) => (
                    <Link
                      key={cat._id}
                      to={`/products?category=${cat.slug}`}
                      className="card-luxury group flex items-center gap-4 p-5 hover:-translate-y-0.5 hover:border-champagne"
                    >
                      {cat.image?.url && (
                        <img
                          src={resolveAssetUrl(cat.image.url)}
                          alt={cat.name}
                          className="h-16 w-16 shrink-0 rounded-lg object-cover bg-beige"
                        />
                      )}
                      <div className="min-w-0 flex-1">
                        <h3 className="font-serif text-xl font-semibold text-charcoal group-hover:text-bronze">
                          {cat.name}
                        </h3>
                        {cat.description && (
                          <p className="mt-1 text-xs text-charcoal/65 line-clamp-2">
                            {cat.description}
                          </p>
                        )}
                      </div>
                      <ArrowRight className="h-4 w-4 shrink-0 text-charcoal/30 transition-transform group-hover:translate-x-1 group-hover:text-bronze" />
                    </Link>
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
