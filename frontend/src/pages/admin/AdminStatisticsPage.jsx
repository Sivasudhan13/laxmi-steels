import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import { useSite } from '../../context/SiteContext';

export default function AdminStatisticsPage() {
  const { refreshSite } = useSite();
  const [stats, setStats] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.get('/statistics').then((res) => setStats(res.data.data));
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.put('/statistics', stats);
      await refreshSite();
      toast.success('Statistics updated');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (!stats) return <p className="text-xs text-charcoal/50">Loading...</p>;

  const fields = [
    { key: 'yearsExperience', label: 'Years of Experience' },
    { key: 'completedProjects', label: 'Completed Projects' },
    { key: 'happyCustomers', label: 'Happy Customers' },
    { key: 'designVarieties', label: 'Product Design Varieties' },
    { key: 'customerReviews', label: 'Customer Reviews' },
    { key: 'residentialProjects', label: 'Residential Projects' },
    { key: 'commercialProjects', label: 'Commercial Projects' },
  ];

  return (
    <form onSubmit={handleSave} className="space-y-6 max-w-3xl">
      <div>
        <h1 className="font-serif text-3xl font-semibold text-charcoal">Company Statistics</h1>
        <p className="text-sm text-charcoal/65">
          Configure verified business milestones. Numbers are hidden publicly until enabled below.
        </p>
      </div>

      <div className="card-luxury p-6 space-y-5">
        <label className="flex items-center gap-2.5 text-sm font-medium text-charcoal">
          <input
            type="checkbox"
            checked={stats.showStatistics || false}
            onChange={(e) => setStats({ ...stats, showStatistics: e.target.checked })}
          />
          Publish Statistics Section on Customer Website
        </label>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {fields.map((f) => (
            <div key={f.key}>
              <label className="mb-1 block text-xs font-medium">{f.label}</label>
              <input
                type="number"
                min="0"
                className="input-luxury"
                value={stats[f.key] ?? 0}
                onChange={(e) => setStats({ ...stats, [f.key]: Number(e.target.value) })}
              />
            </div>
          ))}
        </div>
      </div>

      <button type="submit" disabled={saving} className="btn-primary">
        {saving ? 'Saving...' : 'Save Statistics'}
      </button>
    </form>
  );
}
