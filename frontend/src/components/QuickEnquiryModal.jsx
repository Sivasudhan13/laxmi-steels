import { useState } from 'react';
import { X, CheckCircle2, MessageCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';
import { useSite } from '../context/SiteContext';
import { buildWhatsAppUrl } from '../utils/whatsapp';

export default function QuickEnquiryModal({ product, onClose }) {
  const { company } = useSite();
  const [form, setForm] = useState({
    name: '',
    phone: '',
    whatsapp: '',
    email: '',
    areaSqft: '',
    installationLocation: '',
    materialPreference: product?.materials?.[0] || '',
    finishPreference: product?.finishes?.[0] || '',
    additionalRequirements: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [submittedRef, setSubmittedRef] = useState('');
  const [submittedWaUrl, setSubmittedWaUrl] = useState('');

  if (!product) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const area = Number(form.areaSqft) || 0;
      const rate = product.pricingConfig?.pricePerSqft || 0;
      const est = product.pricingConfig?.showPrice && area > 0 && rate > 0 ? area * rate : 0;

      const res = await api.post('/enquiries', {
        enquiryType: 'single',
        customer: {
          name: form.name,
          phone: form.phone,
          whatsapp: form.whatsapp || form.phone,
          email: form.email,
          installationLocation: form.installationLocation,
        },
        items: [
          {
            product: product._id,
            productSnapshot: {
              name: product.name,
              slug: product.slug,
              sku: product.sku,
              categoryName: product.category?.name || '',
              image: product.images?.[0]?.url || '',
              pricingMethod: product.pricingConfig?.method || 'sqft',
              pricePerSqft: rate,
              startingPrice: product.pricingConfig?.startingPrice || 0,
            },
            areaSqft: area,
            quantity: 1,
            materialPreference: form.materialPreference,
            finishPreference: form.finishPreference,
            estimatedAmount: est,
          },
        ],
        additionalRequirements: form.additionalRequirements,
      });

      setSubmittedRef(res.data.data.enquiryId);
      setSubmittedWaUrl(res.data.data.whatsappUrl || '');
      if (res.data.data.whatsappUrl) {
        window.open(res.data.data.whatsappUrl, '_blank', 'noopener,noreferrer');
      }
      toast.success('Enquiry submitted successfully!');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const waUrl = company?.whatsapp
    ? buildWhatsAppUrl(
        company.whatsapp,
        `Hello LEXMI STEELS, I am interested in "${product.name}" (SKU: ${product.sku}). Please share details and quotation.`
      )
    : null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-charcoal/50 p-4 backdrop-blur-sm">
      <div className="relative max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-ivory p-6 shadow-2xl">
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 rounded-lg p-1.5 text-charcoal/60 hover:bg-beige"
        >
          <X className="h-5 w-5" />
        </button>

        {submittedRef ? (
          <div className="py-6 text-center">
            <CheckCircle2 className="mx-auto h-12 w-12 text-champagne" />
            <h3 className="mt-4 font-serif text-2xl font-semibold text-charcoal">
              Enquiry Received
            </h3>
            <p className="mt-2 text-sm text-charcoal/70">
              Reference ID: <span className="font-semibold text-charcoal">{submittedRef}</span>
            </p>
            <p className="mt-2 text-xs text-charcoal/60">
              Our architectural team will contact you shortly for site measurement and quotation.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              {submittedWaUrl && (
                <a
                  href={submittedWaUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-accent"
                >
                  <MessageCircle className="h-4 w-4" />
                  Send to Owner on WhatsApp
                </a>
              )}
              <button type="button" onClick={onClose} className="btn-primary">
                Close
              </button>
            </div>
          </div>
        ) : (
          <>
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-bronze">
              Quick Product Enquiry
            </p>
            <h3 className="mt-1 font-serif text-2xl font-semibold text-charcoal">
              {product.name}
            </h3>

            <form onSubmit={handleSubmit} className="mt-5 space-y-3.5">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium">Your Name *</label>
                  <input
                    required
                    className="input-luxury"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="Full name"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium">Phone Number *</label>
                  <input
                    required
                    className="input-luxury"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="+91..."
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium">Email</label>
                  <input
                    type="email"
                    className="input-luxury"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="you@example.com"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium">Approx. Area (Sq.ft)</label>
                  <input
                    type="number"
                    min="0"
                    step="0.1"
                    className="input-luxury"
                    value={form.areaSqft}
                    onChange={(e) => setForm({ ...form, areaSqft: e.target.value })}
                    placeholder="e.g. 45"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium">Installation City / Location</label>
                <input
                  className="input-luxury"
                  value={form.installationLocation}
                  onChange={(e) => setForm({ ...form, installationLocation: e.target.value })}
                  placeholder="City / Locality"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium">Requirements / Notes</label>
                <textarea
                  rows={3}
                  className="input-luxury"
                  value={form.additionalRequirements}
                  onChange={(e) => setForm({ ...form, additionalRequirements: e.target.value })}
                  placeholder="Share dimensions, preferred finish, or site details..."
                />
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button type="submit" disabled={submitting} className="btn-primary flex-1">
                  {submitting ? 'Submitting...' : 'Submit Enquiry'}
                </button>
                {waUrl && (
                  <a
                    href={waUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="btn-outline"
                  >
                    <MessageCircle className="h-4 w-4 text-champagne" />
                    WhatsApp
                  </a>
                )}
              </div>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
