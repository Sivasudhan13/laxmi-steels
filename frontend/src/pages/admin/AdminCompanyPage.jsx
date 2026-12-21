import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import { useSite } from '../../context/SiteContext';

export default function AdminCompanyPage() {
  const { refreshSite } = useSite();
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.get('/company').then((res) => setForm(res.data.data));
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.put('/company', form);
      await refreshSite();
      toast.success('Company information updated');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (!form) return <p className="text-xs text-charcoal/50">Loading...</p>;

  return (
    <form onSubmit={handleSave} className="space-y-6 max-w-4xl">
      <div>
        <h1 className="font-serif text-3xl font-semibold text-charcoal">Company Information</h1>
        <p className="text-sm text-charcoal/65">Configure contact details, WhatsApp number, and About Us content.</p>
      </div>

      <div className="card-luxury p-6 space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-medium">Company Name</label>
            <input
              className="input-luxury"
              value={form.companyName || ''}
              onChange={(e) => setForm({ ...form, companyName: e.target.value })}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium">Tagline</label>
            <input
              className="input-luxury"
              value={form.tagline || ''}
              onChange={(e) => setForm({ ...form, tagline: e.target.value })}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium">Phone Number</label>
            <input
              className="input-luxury"
              value={form.phone || ''}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium">WhatsApp Number (with country code)</label>
            <input
              className="input-luxury"
              placeholder="e.g. 919876543210"
              value={form.whatsapp || ''}
              onChange={(e) => setForm({ ...form, whatsapp: e.target.value })}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium">Email</label>
            <input
              className="input-luxury"
              value={form.email || ''}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium">Business Hours</label>
            <input
              className="input-luxury"
              value={form.businessHours || ''}
              onChange={(e) => setForm({ ...form, businessHours: e.target.value })}
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium">Address</label>
          <input
            className="input-luxury"
            value={form.address || ''}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium">Google Maps Embed URL</label>
          <input
            className="input-luxury"
            value={form.googleMapsEmbedUrl || ''}
            onChange={(e) => setForm({ ...form, googleMapsEmbedUrl: e.target.value })}
          />
        </div>
      </div>

      <div className="card-luxury p-6 space-y-4">
        <h2 className="font-serif text-xl font-semibold">About Us Content</h2>
        {['intro', 'story', 'mission', 'vision', 'expertise', 'qualityStandards', 'materialsAndTech', 'whyChooseUs'].map((field) => (
          <div key={field}>
            <label className="mb-1 block text-xs font-medium capitalize">{field.replace(/([A-Z])/g, ' $1')}</label>
            <textarea
              rows={2}
              className="input-luxury"
              value={form.aboutUs?.[field] || ''}
              onChange={(e) =>
                setForm({
                  ...form,
                  aboutUs: { ...form.aboutUs, [field]: e.target.value },
                })
              }
            />
          </div>
        ))}
      </div>

      <button type="submit" disabled={saving} className="btn-primary">
        {saving ? 'Saving...' : 'Save Company Information'}
      </button>
    </form>
  );
}
