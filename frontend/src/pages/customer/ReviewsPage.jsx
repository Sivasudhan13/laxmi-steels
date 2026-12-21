import { useEffect, useState } from 'react';
import { Star } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import { formatDate } from '../../utils/format';

export default function ReviewsPage() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({
    customerName: '',
    rating: 5,
    projectCategory: 'Residential Interiors',
    reviewText: '',
  });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const loadReviews = async () => {
      try {
        const res = await api.get('/reviews');
        setReviews(res.data.data || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    loadReviews();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await api.post('/reviews', form);
      toast.success(res.data.message || 'Review submitted for approval!');
      setForm({
        customerName: '',
        rating: 5,
        projectCategory: 'Residential Interiors',
        reviewText: '',
      });
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="border-b border-charcoal/10 pb-6">
        <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-bronze">
          Client Testimonials
        </p>
        <h1 className="mt-1 font-serif text-4xl font-semibold text-charcoal">
          Customer Reviews
        </h1>
        <p className="mt-2 text-sm text-charcoal/70">
          Verified feedback from homeowners, architects, and commercial clients.
        </p>
      </div>

      <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12">
        <div className="lg:col-span-8">
          {loading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((n) => (
                <div key={n} className="h-36 animate-pulse rounded-xl bg-beige/60" />
              ))}
            </div>
          ) : reviews.length === 0 ? (
            <div className="card-luxury p-10 text-center">
              <p className="font-serif text-2xl text-charcoal">No published reviews yet</p>
              <p className="mt-2 text-sm text-charcoal/65">
                Be the first to share your experience working with LEXMI STEELS.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              {reviews.map((rev) => (
                <div key={rev._id} className="card-luxury p-6">
                  <div className="flex items-center justify-between">
                    <div className="flex gap-1 text-champagne">
                      {Array.from({ length: rev.rating }).map((_, i) => (
                        <Star key={i} className="h-4 w-4 fill-champagne" />
                      ))}
                    </div>
                    <span className="text-[11px] text-charcoal/50">
                      {formatDate(rev.reviewDate)}
                    </span>
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-charcoal/80">
                    “{rev.reviewText}”
                  </p>
                  <div className="mt-4 border-t border-charcoal/10 pt-3">
                    <p className="font-serif text-lg font-semibold text-charcoal">
                      {rev.customerName}
                    </p>
                    <p className="text-xs text-bronze">{rev.projectCategory}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-4">
          <form onSubmit={handleSubmit} className="card-luxury p-6 space-y-4">
            <h2 className="font-serif text-2xl font-semibold text-charcoal">
              Share Your Experience
            </h2>
            <p className="text-xs text-charcoal/65">
              All submitted reviews are verified before publishing.
            </p>

            <div>
              <label className="mb-1 block text-xs font-medium">Your Name *</label>
              <input
                required
                className="input-luxury"
                value={form.customerName}
                onChange={(e) => setForm({ ...form, customerName: e.target.value })}
                placeholder="Full name"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium">Project Category</label>
              <select
                className="input-luxury"
                value={form.projectCategory}
                onChange={(e) => setForm({ ...form, projectCategory: e.target.value })}
              >
                <option>Residential Interiors</option>
                <option>Residential Exteriors</option>
                <option>Staircase Projects</option>
                <option>Balcony Projects</option>
                <option>Gate Designs</option>
                <option>Commercial Projects</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium">Rating</label>
              <div className="flex gap-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setForm({ ...form, rating: star })}
                    className="p-1"
                  >
                    <Star
                      className={`h-6 w-6 ${
                        star <= form.rating
                          ? 'fill-champagne text-champagne'
                          : 'text-charcoal/25'
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium">Your Review *</label>
              <textarea
                required
                rows={4}
                minLength={10}
                className="input-luxury"
                value={form.reviewText}
                onChange={(e) => setForm({ ...form, reviewText: e.target.value })}
                placeholder="Describe our craftsmanship, finishing, and installation..."
              />
            </div>

            <button type="submit" disabled={submitting} className="btn-primary w-full">
              {submitting ? 'Submitting...' : 'Submit Review'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
