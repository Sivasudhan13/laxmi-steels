import { useEffect, useState } from 'react';
import { MapPin, Calendar, X } from 'lucide-react';
import api, { resolveAssetUrl } from '../../services/api';
import { formatDate } from '../../utils/format';

const PROJECT_CATEGORIES = [
  'All',
  'Residential Interiors',
  'Residential Exteriors',
  'Staircase Projects',
  'Balcony Projects',
  'Gate Designs',
  'Commercial Projects',
  'Custom Steel Projects',
];

export default function ProjectsPage() {
  const [projects, setProjects] = useState([]);
  const [activeCat, setActiveCat] = useState('All');
  const [loading, setLoading] = useState(true);
  const [selectedProject, setSelectedProject] = useState(null);
  const [showBefore, setShowBefore] = useState(false);

  useEffect(() => {
    const loadProjects = async () => {
      setLoading(true);
      try {
        const query = activeCat === 'All' ? '' : `?category=${encodeURIComponent(activeCat)}`;
        const res = await api.get(`/projects${query}`);
        setProjects(res.data.data || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    loadProjects();
  }, [activeCat]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="border-b border-charcoal/10 pb-6">
        <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-bronze">
          Architectural Portfolio
        </p>
        <h1 className="mt-1 font-serif text-4xl font-semibold text-charcoal">
          Completed Steel Projects
        </h1>
        <p className="mt-2 text-sm text-charcoal/70">
          Selected residential and commercial installations showcasing our fabrication precision.
        </p>
      </div>

      {/* Category Filter Pills */}
      <div className="mt-6 flex flex-wrap gap-2">
        {PROJECT_CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setActiveCat(cat)}
            className={`rounded-full px-4 py-1.5 text-xs font-medium transition-colors ${
              activeCat === cat
                ? 'bg-charcoal text-ivory'
                : 'border border-charcoal/15 bg-white text-charcoal hover:bg-beige'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-80 animate-pulse rounded-xl bg-beige/60" />
          ))}
        </div>
      ) : projects.length === 0 ? (
        <div className="mt-12 rounded-2xl border border-charcoal/10 bg-white p-12 text-center">
          <p className="font-serif text-2xl text-charcoal">No projects in this category yet</p>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {projects.map((proj) => (
            <article
              key={proj._id}
              onClick={() => {
                setSelectedProject(proj);
                setShowBefore(false);
              }}
              className="card-luxury group cursor-pointer overflow-hidden hover:-translate-y-1 hover:shadow-luxury"
            >
              <div className="relative aspect-[4/3] overflow-hidden bg-beige">
                <img
                  src={resolveAssetUrl(proj.afterImage?.url)}
                  alt={proj.title}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                {proj.beforeImage?.url && (
                  <span className="absolute right-3 top-3 rounded bg-charcoal/85 px-2.5 py-1 text-[10px] font-medium uppercase tracking-wider text-champagne">
                    Before & After
                  </span>
                )}
              </div>
              <div className="p-5">
                <span className="text-[10px] font-semibold uppercase tracking-widest text-bronze">
                  {proj.category}
                </span>
                <h2 className="mt-1 font-serif text-xl font-semibold text-charcoal">
                  {proj.title}
                </h2>
                <p className="mt-2 text-xs leading-relaxed text-charcoal/70 line-clamp-2">
                  {proj.description}
                </p>
                <div className="mt-4 flex flex-wrap items-center gap-3 text-[11px] text-charcoal/60">
                  {proj.location && (
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5 text-champagne" /> {proj.location}
                    </span>
                  )}
                  {proj.completionDate && (
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5 text-champagne" /> {formatDate(proj.completionDate)}
                    </span>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Project Modal */}
      {selectedProject && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-charcoal/70 p-4 backdrop-blur-sm"
          onClick={() => setSelectedProject(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-ivory p-6 shadow-2xl"
          >
            <button
              type="button"
              onClick={() => setSelectedProject(null)}
              className="absolute right-4 top-4 rounded-lg p-1.5 text-charcoal/60 hover:bg-beige"
            >
              <X className="h-5 w-5" />
            </button>

            <span className="text-[11px] font-semibold uppercase tracking-widest text-bronze">
              {selectedProject.category}
            </span>
            <h2 className="mt-1 font-serif text-3xl font-semibold text-charcoal">
              {selectedProject.title}
            </h2>

            <div className="mt-4 overflow-hidden rounded-xl bg-beige">
              <img
                src={resolveAssetUrl(
                  showBefore && selectedProject.beforeImage?.url
                    ? selectedProject.beforeImage.url
                    : selectedProject.afterImage?.url
                )}
                alt={selectedProject.title}
                className="max-h-[420px] w-full object-cover"
              />
            </div>

            {selectedProject.beforeImage?.url && (
              <div className="mt-3 flex gap-2">
                <button
                  type="button"
                  onClick={() => setShowBefore(false)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium ${
                    !showBefore ? 'bg-charcoal text-ivory' : 'bg-beige text-charcoal'
                  }`}
                >
                  After Completion
                </button>
                <button
                  type="button"
                  onClick={() => setShowBefore(true)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium ${
                    showBefore ? 'bg-charcoal text-ivory' : 'bg-beige text-charcoal'
                  }`}
                >
                  Before Site Photo
                </button>
              </div>
            )}

            <p className="mt-4 text-sm leading-relaxed text-charcoal/80">
              {selectedProject.description}
            </p>

            {selectedProject.materialsUsed?.length > 0 && (
              <div className="mt-4 flex flex-wrap gap-2">
                {selectedProject.materialsUsed.map((mat) => (
                  <span key={mat} className="rounded bg-beige px-2.5 py-1 text-xs text-charcoal">
                    {mat}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
