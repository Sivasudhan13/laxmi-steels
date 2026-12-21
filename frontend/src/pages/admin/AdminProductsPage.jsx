import { useEffect, useState } from 'react';
import { Plus, Edit2, Trash2, X, Upload } from 'lucide-react';
import toast from 'react-hot-toast';
import api, { resolveAssetUrl } from '../../services/api';
import { formatCurrency } from '../../utils/format';

const emptyProduct = {
  name: '',
  sku: '',
  category: '',
  designType: 'Architectural Custom',
  shortDescription: '',
  description: '',
  materials: 'SS 304, SS 316',
  finishes: 'Satin Brushed, Champagne PVD',
  colorOptions: 'Brushed Silver, Charcoal Matte',
  suitableApplications: 'Residential, Commercial',
  installationInfo: '',
  maintenanceInfo: '',
  images: [],
  pricingConfig: {
    method: 'sqft',
    pricePerSqft: 0,
    startingPrice: 0,
    minimumCharge: 0,
    additionalMaterialCharge: 0,
    designCharge: 0,
    installationCharge: 0,
    showPrice: true,
  },
  isFeatured: false,
  isNewArrival: false,
  isBestSeller: false,
  isPublished: true,
  availability: 'Made to Order',
};

export default function AdminProductsPage() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyProduct);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  const loadData = async () => {
    setLoading(true);
    try {
      const [prodRes, catRes] = await Promise.all([
        api.get('/products?all=true&limit=50'),
        api.get('/categories?all=true'),
      ]);
      setProducts(prodRes.data.data || []);
      setCategories(catRes.data.data || []);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const openCreate = () => {
    setEditingId(null);
    setForm({ ...emptyProduct, category: categories[0]?._id || '' });
    setModalOpen(true);
  };

  const openEdit = (p) => {
    setEditingId(p._id);
    setForm({
      ...emptyProduct,
      ...p,
      category: p.category?._id || p.category || '',
      materials: (p.materials || []).join(', '),
      finishes: (p.finishes || []).join(', '),
      colorOptions: (p.colorOptions || []).join(', '),
      suitableApplications: (p.suitableApplications || []).join(', '),
      pricingConfig: { ...emptyProduct.pricingConfig, ...(p.pricingConfig || {}) },
    });
    setModalOpen(true);
  };

  const handleImageUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    setUploading(true);
    try {
      const fd = new FormData();
      files.forEach((f) => fd.append('images', f));
      fd.append('folder', 'lexmi-steels/products');
      const res = await api.post('/upload', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      const newImgs = (res.data.data || []).map((img) => ({
        url: img.url,
        publicId: img.publicId,
        alt: form.name || 'LEXMI STEELS product',
      }));
      setForm((prev) => ({ ...prev, images: [...prev.images, ...newImgs] }));
      toast.success('Images uploaded');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const splitList = (val) =>
        String(val || '')
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean);

      const payload = {
        ...form,
        materials: splitList(form.materials),
        finishes: splitList(form.finishes),
        colorOptions: splitList(form.colorOptions),
        suitableApplications: splitList(form.suitableApplications),
        pricingConfig: {
          ...form.pricingConfig,
          pricePerSqft: Number(form.pricingConfig.pricePerSqft) || 0,
          startingPrice: Number(form.pricingConfig.startingPrice) || 0,
          minimumCharge: Number(form.pricingConfig.minimumCharge) || 0,
          additionalMaterialCharge: Number(form.pricingConfig.additionalMaterialCharge) || 0,
          designCharge: Number(form.pricingConfig.designCharge) || 0,
          installationCharge: Number(form.pricingConfig.installationCharge) || 0,
        },
      };

      if (editingId) {
        await api.put(`/products/${editingId}`, payload);
        toast.success('Product updated');
      } else {
        await api.post('/products', payload);
        toast.success('Product created');
      }
      setModalOpen(false);
      loadData();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete product "${name}"?`)) return;
    try {
      await api.delete(`/products/${id}`);
      toast.success('Product deleted');
      loadData();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-semibold text-charcoal">Product Catalogue</h1>
          <p className="text-sm text-charcoal/65">Manage architectural steel products and sq.ft. pricing.</p>
        </div>
        <button type="button" onClick={openCreate} className="btn-primary">
          <Plus className="h-4 w-4" /> Add Product
        </button>
      </div>

      <div className="card-luxury overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-charcoal/10 bg-beige/40 text-xs uppercase tracking-wider text-charcoal/70">
            <tr>
              <th className="px-4 py-3">Product</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Pricing</th>
              <th className="px-4 py-3">Flags</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-charcoal/10">
            {loading ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-xs text-charcoal/50">
                  Loading products...
                </td>
              </tr>
            ) : products.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-xs text-charcoal/50">
                  No products found. Click "Add Product" to create one.
                </td>
              </tr>
            ) : (
              products.map((p) => (
                <tr key={p._id} className="hover:bg-beige/20">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      {p.images?.[0]?.url && (
                        <img
                          src={resolveAssetUrl(p.images[0].url)}
                          alt={p.name}
                          className="h-11 w-14 rounded object-cover bg-beige"
                        />
                      )}
                      <div>
                        <p className="font-medium text-charcoal">{p.name}</p>
                        <p className="text-xs text-charcoal/55">SKU: {p.sku}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-xs text-charcoal/75">{p.category?.name}</td>
                  <td className="px-4 py-3 text-xs">
                    {p.pricingConfig?.method === 'custom' || !p.pricingConfig?.showPrice
                      ? 'Custom Quote'
                      : `${formatCurrency(p.pricingConfig?.pricePerSqft)} / sq.ft`}
                  </td>
                  <td className="px-4 py-3 text-[11px]">
                    <div className="flex flex-wrap gap-1">
                      {p.isFeatured && <span className="rounded bg-champagne/20 px-2 py-0.5 text-bronze">Featured</span>}
                      {p.isBestSeller && <span className="rounded bg-beige px-2 py-0.5">Best Seller</span>}
                      {p.isNewArrival && <span className="rounded bg-charcoal text-ivory px-2 py-0.5">New</span>}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                        p.isPublished ? 'bg-emerald-100 text-emerald-800' : 'bg-gray-200 text-gray-700'
                      }`}
                    >
                      {p.isPublished ? 'Published' : 'Draft'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => openEdit(p)}
                        className="rounded p-1.5 text-charcoal/70 hover:bg-beige"
                      >
                        <Edit2 className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(p._id, p.name)}
                        className="rounded p-1.5 text-red-600 hover:bg-red-50"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Create/Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-charcoal/50 p-4 backdrop-blur-sm">
          <div className="relative max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-ivory p-6 shadow-2xl">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="absolute right-4 top-4 rounded-lg p-1.5 text-charcoal/60 hover:bg-beige"
            >
              <X className="h-5 w-5" />
            </button>

            <h2 className="font-serif text-2xl font-semibold text-charcoal">
              {editingId ? 'Edit Product' : 'Add New Product'}
            </h2>

            <form onSubmit={handleSave} className="mt-5 space-y-4">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-medium">Product Name *</label>
                  <input
                    required
                    className="input-luxury"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium">SKU *</label>
                  <input
                    required
                    className="input-luxury"
                    value={form.sku}
                    onChange={(e) => setForm({ ...form, sku: e.target.value })}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium">Category *</label>
                  <select
                    required
                    className="input-luxury"
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                  >
                    <option value="">Select category</option>
                    {categories.map((c) => (
                      <option key={c._id} value={c._id}>
                        {c.name} ({c.group})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium">Design Type</label>
                  <input
                    className="input-luxury"
                    value={form.designType}
                    onChange={(e) => setForm({ ...form, designType: e.target.value })}
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium">Short Description *</label>
                <input
                  required
                  className="input-luxury"
                  value={form.shortDescription}
                  onChange={(e) => setForm({ ...form, shortDescription: e.target.value })}
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium">Full Description *</label>
                <textarea
                  required
                  rows={3}
                  className="input-luxury"
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium">Materials (comma-separated)</label>
                  <input
                    className="input-luxury"
                    value={form.materials}
                    onChange={(e) => setForm({ ...form, materials: e.target.value })}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium">Finishes (comma-separated)</label>
                  <input
                    className="input-luxury"
                    value={form.finishes}
                    onChange={(e) => setForm({ ...form, finishes: e.target.value })}
                  />
                </div>
              </div>

              {/* Pricing Config */}
              <div className="rounded-xl border border-charcoal/10 bg-white p-4 space-y-3">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-bronze">
                  Pricing & Quotation Configuration
                </h3>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  <div>
                    <label className="mb-1 block text-[11px]">Method</label>
                    <select
                      className="input-luxury py-1.5 text-xs"
                      value={form.pricingConfig.method}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          pricingConfig: { ...form.pricingConfig, method: e.target.value },
                        })
                      }
                    >
                      <option value="sqft">Per Sq.ft</option>
                      <option value="quantity">Per Quantity</option>
                      <option value="custom">Custom Quote Only</option>
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px]">Rate / Sq.ft</label>
                    <input
                      type="number"
                      min="0"
                      className="input-luxury py-1.5 text-xs"
                      value={form.pricingConfig.pricePerSqft}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          pricingConfig: { ...form.pricingConfig, pricePerSqft: e.target.value },
                        })
                      }
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px]">Starting Price</label>
                    <input
                      type="number"
                      min="0"
                      className="input-luxury py-1.5 text-xs"
                      value={form.pricingConfig.startingPrice}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          pricingConfig: { ...form.pricingConfig, startingPrice: e.target.value },
                        })
                      }
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px]">Installation Charge</label>
                    <input
                      type="number"
                      min="0"
                      className="input-luxury py-1.5 text-xs"
                      value={form.pricingConfig.installationCharge}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          pricingConfig: {
                            ...form.pricingConfig,
                            installationCharge: e.target.value,
                          },
                        })
                      }
                    />
                  </div>
                </div>
                <label className="flex items-center gap-2 text-xs">
                  <input
                    type="checkbox"
                    checked={form.pricingConfig.showPrice}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        pricingConfig: { ...form.pricingConfig, showPrice: e.target.checked },
                      })
                    }
                  />
                  Show indicative price publicly on website
                </label>
              </div>

              {/* Images */}
              <div className="rounded-xl border border-charcoal/10 bg-white p-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-bronze">
                    Product Images
                  </span>
                  <label className="btn-outline cursor-pointer px-3 py-1.5 text-xs">
                    <Upload className="h-3.5 w-3.5" />
                    {uploading ? 'Uploading...' : 'Upload Images'}
                    <input
                      type="file"
                      multiple
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handleImageUpload}
                      className="hidden"
                    />
                  </label>
                </div>
                {form.images.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-3">
                    {form.images.map((img, idx) => (
                      <div key={idx} className="relative h-20 w-24 overflow-hidden rounded-lg border">
                        <img src={resolveAssetUrl(img.url)} alt="" className="h-full w-full object-cover" />
                        <button
                          type="button"
                          onClick={() =>
                            setForm({
                              ...form,
                              images: form.images.filter((_, i) => i !== idx),
                            })
                          }
                          className="absolute right-1 top-1 rounded-full bg-charcoal/80 p-0.5 text-white"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Visibility Flags */}
              <div className="flex flex-wrap gap-4 text-xs">
                <label className="flex items-center gap-1.5">
                  <input
                    type="checkbox"
                    checked={form.isPublished}
                    onChange={(e) => setForm({ ...form, isPublished: e.target.checked })}
                  />
                  Published
                </label>
                <label className="flex items-center gap-1.5">
                  <input
                    type="checkbox"
                    checked={form.isFeatured}
                    onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })}
                  />
                  Featured
                </label>
                <label className="flex items-center gap-1.5">
                  <input
                    type="checkbox"
                    checked={form.isBestSeller}
                    onChange={(e) => setForm({ ...form, isBestSeller: e.target.checked })}
                  />
                  Best Seller
                </label>
                <label className="flex items-center gap-1.5">
                  <input
                    type="checkbox"
                    checked={form.isNewArrival}
                    onChange={(e) => setForm({ ...form, isNewArrival: e.target.checked })}
                  />
                  New Arrival
                </label>
              </div>

              <div className="flex justify-end gap-3 pt-3">
                <button type="button" onClick={() => setModalOpen(false)} className="btn-outline">
                  Cancel
                </button>
                <button type="submit" disabled={saving} className="btn-primary">
                  {saving ? 'Saving...' : 'Save Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
