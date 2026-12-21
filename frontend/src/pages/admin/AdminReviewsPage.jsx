import { useEffect, useState } from 'react';
import { Plus, Check, EyeOff, Trash2, Star, X } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import { formatDate } from '../../utils/format';

export default function AdminReviewsPage() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    customerName: '',
    rating: 5,
    projectCategory: 'Residential Interiors',
    reviewText: '',
    status: 'Approved',
    isFeatured: false,
  });

  const loadReviews = async () => {
    setLoading(true);
    try {
      const res = await api.get('/reviews?all=true');
      setReviews(res.data.data || []);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReviews();
  }, []);

  const updateReview = async (id, patch) => {
    try {
      await api.put(`/reviews/${id}`, patch);
      toast.success('Review updated');
      loadReviews();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const deleteReview = async (id) => {
    if (!window.confirm('Delete this review?')) return;
    try {
      await api.delete(`/reviews/${id}`);
      toast.success('Review deleted');
      loadReviews();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await api.post('/reviews/admin', form);
      toast.success('Review added');
      setModalOpen(false);
      loadReviews();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-serif text-3xl font-semibold text-charcoal">Customer Reviews</h1>
          <p className="text-sm text-charcoal/65">Approve, feature, or hide customer feedback.</p>
        </div>
        <button type="button" onClick={() => setModalOpen(true)} className="btn-primary">
          <Plus className="h-4 w-4" /> Add Review
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {loading ? (
          <p className="text-xs text-charcoal/50">Loading reviews...</p>
        ) : reviews.length === 0 ? (
          <p className="text-xs text-charcoal/50">No reviews yet.</p>
        ) : (
          reviews.map((rev) => (
            <div key={rev._id} className="card-luxury p-5 space-y-3">
              <div className="flex items-start justify-between">
                <div>
                  <p className="font-serif text-xl font-semibold">{rev.customerName}</p>
                  <p className="text-xs text-bronze">
                    {rev.projectCategory} • {formatDate(rev.reviewDate)} • {rev.rating}★
                  </p>
                </div>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                    rev.status === 'Approved'
                      ? 'bg-emerald-100 text-emerald-800'
                      : rev.status === 'Pending'
                      ? 'bg-amber-100 text-amber-800'
                      : 'bg-gray-200 text-gray-700'
                  }`}
                >
                  {rev.status}
                </span>
              </div>
              <p className="text-sm text-charcoal/80">“{rev.reviewText}”</p>
              <div className="flex flex-wrap items-center gap-2 border-t border-charcoal/10 pt-3 text-xs">
                <button
                  type="button"
                  onClick={() => updateReview(rev._id, { status: 'Approved' })}
                  className="inline-flex items-center gap-1 rounded bg-emerald-50 px-2.5 py-1 text-emerald-800 hover:bg-emerald-100"
                >
                  <Check className="h-3.5 w-3.5" /> Approve
                </button>
                <button
                  type="button"
                  onClick={() => updateReview(rev._id, { status: 'Hidden' })}
                  className="inline-flex items-center gap-1 rounded bg-beige px-2.5 py-1 text-charcoal hover:bg-beige/80"
                >
                  <EyeOff className="h-3.5 w-3.5" /> Hide
                </button>
                <button
                  type="button"
                  onClick={() => updateReview(rev._id, { isFeatured: !rev.isFeatured })}
                  className={`inline-flex items-center gap-1 rounded px-2.5 py-1 ${
                    rev.isFeatured ? 'bg-champagne text-white' : 'bg-beige/60 text-charcoal'
                  }`}
                >
                  <Star className="h-3.5 w-3.5" /> {rev.isFeatured ? 'Featured' : 'Feature'}
                </button>
                <button
                  type="button"
                  onClick={() => deleteReview(rev._id)}
                  className="ml-auto rounded p-1 text-red-600 hover:bg-red-50"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-charcoal/50 p-4">
          <div className="relative w-full max-w-md rounded-2xl bg-ivory p-6 shadow-2xl">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="absolute right-4 top-4 rounded-lg p-1.5 hover:bg-beige"
            >
              <X className="h-5 w-5" />
            </button>
            <h2 className="font-serif text-2xl font-semibold">Add Verified Review</h2>
            <form onSubmit={handleCreate} className="mt-4 space-y-3">
              <input
                required
                className="input-luxury"
                placeholder="Customer Name *"
                value={form.customerName}
                onChange={(e) => setForm({ ...form, customerName: e.target.value })}
              />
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
              <input
                type="number"
                min="1"
                max="5"
                className="input-luxury"
                value={form.rating}
                onChange={(e) => setForm({ ...form, rating: Number(e.target.value) })}
              />
              <textarea
                required
                rows={3}
                className="input-luxury"
                placeholder="Review text *"
                value={form.reviewText}
                onChange={(e) => setForm({ ...form, reviewText: e.target.value })}
              />
              <button type="submit" className="btn-primary w-full">Save Review</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
