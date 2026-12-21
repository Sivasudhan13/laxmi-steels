import { useEffect, useState } from 'react';
import { Plus, Trash2, Upload, X } from 'lucide-react';
import toast from 'react-hot-toast';
import api, { resolveAssetUrl } from '../../services/api';

const PROJECT_CATEGORIES = [
  'Residential Interiors',
  'Residential Exteriors',
  'Staircase Projects',
  'Balcony Projects',
  'Gate Designs',
  'Commercial Projects',
  'Custom Steel Projects',
];

export default function AdminProjectsPage() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    title: '',
    category: 'Staircase Projects',
    description: '',
    location: '',
    materialsUsed: '',
    afterImage: { url: '' },
    beforeImage: { url: '' },
    isFeatured: true,
    isPublished: true,
  });

  const loadProjects = async () => {
    setLoading(true);
    try {
      const res = await api.get('/projects?all=true');
      setProjects(res.data.data || []);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProjects();
  }, []);

  const uploadSingle = async (e, field) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const fd = new FormData();
      fd.append('images', file);
      fd.append('folder', 'lexmi-steels/projects');
      const res = await api.post('/upload', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setForm((prev) => ({ ...prev, [field]: res.data.data[0] }));
      toast.success('Image uploaded');
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await api.post('/projects', {
        ...form,
        materialsUsed: form.materialsUsed
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
      });
      toast.success('Project added');
      setModalOpen(false);
      loadProjects();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this project?')) return;
    try {
      await api.delete(`/projects/${id}`);
      toast.success('Project deleted');
      loadProjects();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-serif text-3xl font-semibold text-charcoal">Projects / Portfolio</h1>
          <p className="text-sm text-charcoal/65">Showcase completed residential and commercial installations.</p>
        </div>
        <button type="button" onClick={() => setModalOpen(true)} className="btn-primary">
          <Plus className="h-4 w-4" /> Add Project
        </button>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
        {loading ? (
          <p className="text-xs text-charcoal/50">Loading...</p>
        ) : (
          projects.map((p) => (
            <div key={p._id} className="card-luxury overflow-hidden">
              <img
                src={resolveAssetUrl(p.afterImage?.url)}
                alt={p.title}
                className="h-44 w-full object-cover bg-beige"
              />
              <div className="p-4">
                <span className="text-[10px] font-semibold uppercase tracking-widest text-bronze">
                  {p.category}
                </span>
                <h3 className="mt-1 font-serif text-xl font-semibold">{p.title}</h3>
                <p className="mt-1 text-xs text-charcoal/65 line-clamp-2">{p.description}</p>
                <div className="mt-3 flex justify-end">
                  <button
                    type="button"
                    onClick={() => handleDelete(p._id)}
                    className="rounded p-1.5 text-red-600 hover:bg-red-50"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-charcoal/50 p-4">
          <div className="relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-ivory p-6 shadow-2xl">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="absolute right-4 top-4 rounded-lg p-1.5 hover:bg-beige"
            >
              <X className="h-5 w-5" />
            </button>
            <h2 className="font-serif text-2xl font-semibold">Add Project</h2>
            <form onSubmit={handleCreate} className="mt-4 space-y-3">
              <input
                required
                className="input-luxury"
                placeholder="Project Title *"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
              />
              <select
                className="input-luxury"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
              >
                {PROJECT_CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
              <textarea
                required
                rows={3}
                className="input-luxury"
                placeholder="Project Description *"
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
              />
              <input
                className="input-luxury"
                placeholder="Location (optional)"
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
              />
              <input
                className="input-luxury"
                placeholder="Materials Used (comma-separated)"
                value={form.materialsUsed}
                onChange={(e) => setForm({ ...form, materialsUsed: e.target.value })}
              />
              <div className="grid grid-cols-2 gap-3">
                <label className="btn-outline cursor-pointer text-xs">
                  <Upload className="h-3.5 w-3.5" />
                  {form.afterImage?.url ? 'After Image ✓' : 'After Image *'}
                  <input type="file" accept="image/*" onChange={(e) => uploadSingle(e, 'afterImage')} className="hidden" />
                </label>
                <label className="btn-outline cursor-pointer text-xs">
                  <Upload className="h-3.5 w-3.5" />
                  {form.beforeImage?.url ? 'Before Image ✓' : 'Before Image'}
                  <input type="file" accept="image/*" onChange={(e) => uploadSingle(e, 'beforeImage')} className="hidden" />
                </label>
              </div>
              <button type="submit" className="btn-primary w-full">Save Project</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
