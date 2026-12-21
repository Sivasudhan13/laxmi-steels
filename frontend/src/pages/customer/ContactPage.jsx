import { useState } from 'react';
import { Phone, Mail, MapPin, Clock, MessageCircle, CheckCircle2 } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import { useSite } from '../../context/SiteContext';
import { buildWhatsAppUrl } from '../../utils/whatsapp';

export default function ContactPage() {
  const { company } = useSite();
  const [form, setForm] = useState({
    name: '',
    phone: '',
    whatsapp: '',
    email: '',
    installationLocation: '',
    address: '',
    additionalRequirements: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [submittedRef, setSubmittedRef] = useState('');
  const [submittedWaUrl, setSubmittedWaUrl] = useState('');

  const waUrl = company?.whatsapp
    ? buildWhatsAppUrl(
        company.whatsapp,
        'Hello LEXMI STEELS, I would like to schedule a consultation or request a quotation.'
      )
    : null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await api.post('/enquiries', {
        enquiryType: 'general',
        customer: {
          name: form.name,
          phone: form.phone,
          whatsapp: form.whatsapp || form.phone,
          email: form.email,
          installationLocation: form.installationLocation,
          address: form.address,
        },
        items: [],
        additionalRequirements: form.additionalRequirements,
      });
      setSubmittedRef(res.data.data.enquiryId);
      setSubmittedWaUrl(res.data.data.whatsappUrl || '');
      if (res.data.data.whatsappUrl) {
        window.open(res.data.data.whatsappUrl, '_blank', 'noopener,noreferrer');
      }
      toast.success('Enquiry submitted!');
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
          Get In Touch
        </p>
        <h1 className="mt-1 font-serif text-4xl font-semibold text-charcoal">
          Contact & Consultation
        </h1>
        <p className="mt-2 text-sm text-charcoal/70">
          Reach out for site measurements, architectural drawings review, or bespoke steel quotations.
        </p>
      </div>

      <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12">
        <div className="lg:col-span-5 space-y-6">
          <div className="card-luxury p-6 space-y-4">
            <h2 className="font-serif text-2xl font-semibold text-charcoal">Studio Details</h2>
            {company?.phone && (
              <div className="flex items-start gap-3 text-sm">
                <Phone className="mt-0.5 h-4 w-4 text-bronze" />
                <div>
                  <p className="text-xs text-charcoal/55">Phone</p>
                  <a href={`tel:${company.phone}`} className="font-medium hover:text-bronze">
                    {company.phone}
                  </a>
                </div>
              </div>
            )}
            {company?.email && (
              <div className="flex items-start gap-3 text-sm">
                <Mail className="mt-0.5 h-4 w-4 text-bronze" />
                <div>
                  <p className="text-xs text-charcoal/55">Email</p>
                  <a href={`mailto:${company.email}`} className="font-medium hover:text-bronze">
                    {company.email}
                  </a>
                </div>
              </div>
            )}
            {company?.address && (
              <div className="flex items-start gap-3 text-sm">
                <MapPin className="mt-0.5 h-4 w-4 text-bronze" />
                <div>
                  <p className="text-xs text-charcoal/55">Address</p>
                  <p className="font-medium">{company.address}</p>
                </div>
              </div>
            )}
            {company?.businessHours && (
              <div className="flex items-start gap-3 text-sm">
                <Clock className="mt-0.5 h-4 w-4 text-bronze" />
                <div>
                  <p className="text-xs text-charcoal/55">Business Hours</p>
                  <p className="font-medium">{company.businessHours}</p>
                </div>
              </div>
            )}
            {waUrl && (
              <a
                href={waUrl}
                target="_blank"
                rel="noreferrer"
                className="btn-accent w-full mt-2"
              >
                <MessageCircle className="h-4 w-4" />
                Chat on WhatsApp
              </a>
            )}
          </div>

          {company?.googleMapsEmbedUrl && (
            <div className="overflow-hidden rounded-2xl border border-charcoal/10 bg-white">
              <iframe
                src={company.googleMapsEmbedUrl}
                title="LEXMI STEELS Location"
                className="h-64 w-full border-0"
                loading="lazy"
                allowFullScreen
              />
            </div>
          )}
        </div>

        <div className="lg:col-span-7">
          {submittedRef ? (
            <div className="card-luxury p-10 text-center">
              <CheckCircle2 className="mx-auto h-12 w-12 text-champagne" />
              <h2 className="mt-4 font-serif text-3xl font-semibold text-charcoal">
                Thank You for Reaching Out
              </h2>
              <p className="mt-2 text-sm text-charcoal/75">
                Your enquiry reference ID is{' '}
                <span className="font-semibold text-charcoal">{submittedRef}</span>.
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
                    Send to Owner WhatsApp
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setSubmittedRef('');
                    setSubmittedWaUrl('');
                    setForm({
                      name: '',
                      phone: '',
                      whatsapp: '',
                      email: '',
                      installationLocation: '',
                      address: '',
                      additionalRequirements: '',
                    });
                  }}
                  className="btn-outline"
                >
                  Send Another Enquiry
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="card-luxury p-6 sm:p-8 space-y-4">
              <h2 className="font-serif text-2xl font-semibold text-charcoal">
                Send an Enquiry
              </h2>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium">Full Name *</label>
                  <input
                    required
                    className="input-luxury"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="Your full name"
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
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium">WhatsApp Number</label>
                  <input
                    className="input-luxury"
                    value={form.whatsapp}
                    onChange={(e) => setForm({ ...form, whatsapp: e.target.value })}
                    placeholder="Optional if same as phone"
                  />
                </div>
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
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium">City / Location</label>
                  <input
                    className="input-luxury"
                    value={form.installationLocation}
                    onChange={(e) => setForm({ ...form, installationLocation: e.target.value })}
                    placeholder="Installation city"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium">Site Address</label>
                  <input
                    className="input-luxury"
                    value={form.address}
                    onChange={(e) => setForm({ ...form, address: e.target.value })}
                    placeholder="Street / Project name"
                  />
                </div>
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium">Project Details *</label>
                <textarea
                  required
                  rows={4}
                  className="input-luxury"
                  value={form.additionalRequirements}
                  onChange={(e) => setForm({ ...form, additionalRequirements: e.target.value })}
                  placeholder="Tell us about your staircase, balcony, gate, or custom steelwork..."
                />
              </div>
              <button type="submit" disabled={submitting} className="btn-primary">
                {submitting ? 'Submitting...' : 'Submit Enquiry'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
