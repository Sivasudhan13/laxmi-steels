import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import api from '../../services/api';
import { useSite } from '../../context/SiteContext';
import ProductCard from '../../components/ProductCard';
import QuickEnquiryModal from '../../components/QuickEnquiryModal';

export default function ProductsPage() {
  const { categories } = useSite();
  const [searchParams, setSearchParams] = useSearchParams();

  const [products, setProducts] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, pages: 1 });
  const [loading, setLoading] = useState(true);
  const [quickProduct, setQuickProduct] = useState(null);

  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [category, setCategory] = useState(searchParams.get('category') || '');
  const [group, setGroup] = useState(searchParams.get('group') || '');
  const [material, setMaterial] = useState(searchParams.get('material') || '');
  const [sort, setSort] = useState(searchParams.get('sort') || 'newest');
  const [featured, setFeatured] = useState(searchParams.get('featured') === 'true');
  const [newArrival, setNewArrival] = useState(searchParams.get('newArrival') === 'true');
  const [page, setPage] = useState(Number(searchParams.get('page')) || 1);

  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        params.set('page', page);
        params.set('limit', 12);
        params.set('sort', sort);
        if (search) params.set('search', search);
        if (category) params.set('category', category);
        if (group) params.set('group', group);
        if (material) params.set('material', material);
        if (featured) params.set('featured', 'true');
        if (newArrival) params.set('newArrival', 'true');

        const res = await api.get(`/products?${params.toString()}`);
        setProducts(res.data.data || []);
        setPagination(res.data.pagination || { total: 0, page: 1, pages: 1 });
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, [page, sort, search, category, group, material, featured, newArrival]);

  const clearFilters = () => {
    setSearch('');
    setCategory('');
    setGroup('');
    setMaterial('');
    setFeatured(false);
    setNewArrival(false);
    setSort('newest');
    setPage(1);
    setSearchParams({});
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="border-b border-charcoal/10 pb-6">
        <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-bronze">
          Architectural Catalogue
        </p>
        <h1 className="mt-1 font-serif text-4xl font-semibold text-charcoal">
          Steel Design Collection
        </h1>
        <p className="mt-2 text-sm text-charcoal/70">
          Explore interior railings, exterior gates, pergolas, and custom architectural steelwork.
        </p>
      </div>

      {/* Filters Toolbar */}
      <div className="mt-6 rounded-2xl border border-charcoal/10 bg-white p-4 shadow-sm">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
          <div className="relative md:col-span-4">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-charcoal/40" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search designs, materials, SKU..."
              className="input-luxury pl-9"
            />
          </div>

          <div className="md:col-span-3">
            <select
              value={group}
              onChange={(e) => {
                setGroup(e.target.value);
                setCategory('');
                setPage(1);
              }}
              className="input-luxury"
            >
              <option value="">All Solution Groups</option>
              <option value="Interior Steel Works">Interior Steel Works</option>
              <option value="Exterior Steel Works">Exterior Steel Works</option>
              <option value="Custom Solutions">Custom Solutions</option>
            </select>
          </div>

          <div className="md:col-span-3">
            <select
              value={category}
              onChange={(e) => {
                setCategory(e.target.value);
                setPage(1);
              }}
              className="input-luxury"
            >
              <option value="">All Categories</option>
              {categories.map((cat) => (
                <option key={cat._id} value={cat.slug}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              value={sort}
              onChange={(e) => {
                setSort(e.target.value);
                setPage(1);
              }}
              className="input-luxury"
            >
              <option value="newest">Latest</option>
              <option value="popular">Most Popular</option>
              <option value="price_asc">Rate: Low to High</option>
              <option value="price_desc">Rate: High to Low</option>
              <option value="name_asc">Name: A–Z</option>
            </select>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-charcoal/8 pt-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 text-xs text-charcoal/60">
              <SlidersHorizontal className="h-3.5 w-3.5" /> Quick Filters:
            </span>
            <button
              type="button"
              onClick={() => {
                setFeatured(!featured);
                setPage(1);
              }}
              className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                featured ? 'bg-charcoal text-ivory' : 'bg-beige/70 text-charcoal hover:bg-beige'
              }`}
            >
              Featured
            </button>
            <button
              type="button"
              onClick={() => {
                setNewArrival(!newArrival);
                setPage(1);
              }}
              className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                newArrival ? 'bg-charcoal text-ivory' : 'bg-beige/70 text-charcoal hover:bg-beige'
              }`}
            >
              New Arrivals
            </button>
            {['SS 316', 'SS 304', 'PVD', 'Glass'].map((mat) => (
              <button
                key={mat}
                type="button"
                onClick={() => {
                  setMaterial(material === mat ? '' : mat);
                  setPage(1);
                }}
                className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                  material === mat
                    ? 'bg-champagne text-white'
                    : 'bg-beige/70 text-charcoal hover:bg-beige'
                }`}
              >
                {mat}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={clearFilters}
            className="inline-flex items-center gap-1 text-xs text-bronze hover:text-charcoal"
          >
            <X className="h-3.5 w-3.5" /> Reset Filters
          </button>
        </div>
      </div>

      {/* Results */}
      {loading ? (
        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
            <div key={n} className="h-80 animate-pulse rounded-xl bg-beige/60" />
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="mt-14 rounded-2xl border border-charcoal/10 bg-white p-12 text-center">
          <p className="font-serif text-2xl text-charcoal">No matching products found</p>
          <p className="mt-2 text-sm text-charcoal/65">
            Try adjusting your search or clearing the active filters.
          </p>
          <button type="button" onClick={clearFilters} className="btn-outline mt-5">
            Clear All Filters
          </button>
        </div>
      ) : (
        <>
          <p className="mt-6 text-xs text-charcoal/60">
            Showing {products.length} of {pagination.total} design(s)
          </p>
          <div className="mt-4 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {products.map((product) => (
              <ProductCard
                key={product._id}
                product={product}
                onQuickEnquiry={setQuickProduct}
              />
            ))}
          </div>

          {pagination.pages > 1 && (
            <div className="mt-10 flex items-center justify-center gap-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
                className="btn-outline px-4 py-1.5 text-xs disabled:opacity-40"
              >
                Previous
              </button>
              <span className="px-3 text-xs font-medium text-charcoal/70">
                Page {pagination.page} of {pagination.pages}
              </span>
              <button
                type="button"
                disabled={page >= pagination.pages}
                onClick={() => setPage((p) => p + 1)}
                className="btn-outline px-4 py-1.5 text-xs disabled:opacity-40"
              >
                Next
              </button>
            </div>
          )}
        </>
      )}

      <QuickEnquiryModal product={quickProduct} onClose={() => setQuickProduct(null)} />
    </div>
  );
}
