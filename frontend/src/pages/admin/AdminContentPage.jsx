import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import { useSite } from '../../context/SiteContext';

export default function AdminContentPage() {
  const { refreshSite } = useSite();
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.get('/content').then((res) => setForm(res.data.data));
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.put('/content', form);
      await refreshSite();
      toast.success('Website content updated');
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
        <h1 className="font-serif text-3xl font-semibold text-charcoal">Website Content & SEO</h1>
        <p className="text-sm text-charcoal/65">Control hero copy, promotional banner, footer, and SEO metadata.</p>
      </div>

      <div className="card-luxury p-6 space-y-4">
        <h2 className="font-serif text-xl font-semibold">Homepage Hero</h2>
        <input
          className="input-luxury"
          placeholder="Hero Heading"
          value={form.hero?.heading || ''}
          onChange={(e) => setForm({ ...form, hero: { ...form.hero, heading: e.target.value } })}
        />
        <input
          className="input-luxury"
          placeholder="Hero Subheading"
          value={form.hero?.subheading || ''}
          onChange={(e) => setForm({ ...form, hero: { ...form.hero, subheading: e.target.value } })}
        />
        <textarea
          rows={2}
          className="input-luxury"
          placeholder="Hero Description"
          value={form.hero?.description || ''}
          onChange={(e) => setForm({ ...form, hero: { ...form.hero, description: e.target.value } })}
        />
      </div>

      <div className="card-luxury p-6 space-y-3">
        <h2 className="font-serif text-xl font-semibold">Promotional Top Banner</h2>
        <label className="flex items-center gap-2 text-xs">
          <input
            type="checkbox"
            checked={form.promotionalBanner?.enabled || false}
            onChange={(e) =>
              setForm({
                ...form,
                promotionalBanner: { ...form.promotionalBanner, enabled: e.target.checked },
              })
            }
          />
          Enable Top Announcement Banner
        </label>
        <input
          className="input-luxury"
          placeholder="Banner text..."
          value={form.promotionalBanner?.text || ''}
          onChange={(e) =>
            setForm({
              ...form,
              promotionalBanner: { ...form.promotionalBanner, text: e.target.value },
            })
          }
        />
      </div>

      <div className="card-luxury p-6 space-y-3">
        <h2 className="font-serif text-xl font-semibold">SEO & Footer</h2>
        <input
          className="input-luxury"
          placeholder="SEO Meta Title"
          value={form.seo?.title || ''}
          onChange={(e) => setForm({ ...form, seo: { ...form.seo, title: e.target.value } })}
        />
        <textarea
          rows={2}
          className="input-luxury"
          placeholder="SEO Meta Description"
          value={form.seo?.description || ''}
          onChange={(e) => setForm({ ...form, seo: { ...form.seo, description: e.target.value } })}
        />
        <input
          className="input-luxury"
          placeholder="Footer Copyright Text"
          value={form.footer?.copyrightText || ''}
          onChange={(e) =>
            setForm({ ...form, footer: { ...form.footer, copyrightText: e.target.value } })
          }
        />
      </div>

      <button type="submit" disabled={saving} className="btn-primary">
        {saving ? 'Saving...' : 'Save Website Content'}
      </button>
    </form>
  );
}
