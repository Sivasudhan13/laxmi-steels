import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Plus, FileDown, Trash2, X, MessageCircle, Receipt } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import { formatCurrency, formatDate } from '../../utils/format';
import { buildWhatsAppUrl } from '../../utils/whatsapp';

const QUOTATION_STATUSES = ['Draft', 'Sent', 'Accepted', 'Rejected', 'Expired'];

export default function AdminQuotationsPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const [quotations, setQuotations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);

  const [customerSnapshot, setCustomerSnapshot] = useState({
    name: '',
    phone: '',
    whatsapp: '',
    email: '',
    address: '',
  });
  const [enquiryId, setEnquiryId] = useState(null);
  const [items, setItems] = useState([
    { productName: '', material: '', finish: '', areaSqft: 0, quantity: 1, ratePerSqft: 0, lineTotal: 0 },
  ]);
  const [charges, setCharges] = useState({
    designCharges: 0,
    installationCharges: 0,
    transportCharges: 0,
    additionalCharges: 0,
    discount: 0,
    taxRate: 18,
  });
  const [validityDate, setValidityDate] = useState(
    new Date(Date.now() + 15 * 86400000).toISOString().split('T')[0]
  );
  const [status, setStatus] = useState('Draft');
  const [termsAndConditions, setTermsAndConditions] = useState(
    '1. All prices are indicative until final site measurement.\n2. Quotation valid for 15 days.'
  );

  const loadQuotations = async () => {
    setLoading(true);
    try {
      const res = await api.get('/quotations');
      setQuotations(res.data.data || []);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadQuotations();
  }, []);

  // Pre-fill if navigated from Enquiries page
  useEffect(() => {
    const enq = location.state?.fromEnquiry;
    if (enq) {
      setEnquiryId(enq._id);
      setCustomerSnapshot(enq.customerSnapshot || {});
      if (enq.items?.length > 0) {
        setItems(
          enq.items.map((i) => {
            const area = Number(i.areaSqft) || 0;
            const rate = Number(i.productSnapshot?.pricePerSqft) || 0;
            const qty = Number(i.quantity) || 1;
            const lineTotal = area > 0 && rate > 0 ? Math.round(area * rate * qty) : Number(i.estimatedAmount) || 0;
            return {
              productName: i.productSnapshot?.name || 'Custom Steelwork',
              material: i.materialPreference || '',
              finish: i.finishPreference || '',
              areaSqft: area,
              quantity: qty,
              ratePerSqft: rate,
              lineTotal,
            };
          })
        );
      }
      setModalOpen(true);
    }
  }, [location.state]);

  const updateItemRow = (idx, field, val) => {
    setItems((prev) =>
      prev.map((row, i) => {
        if (i !== idx) return row;
        const next = { ...row, [field]: val };
        if (['areaSqft', 'ratePerSqft', 'quantity'].includes(field)) {
          const area = Number(next.areaSqft) || 0;
          const rate = Number(next.ratePerSqft) || 0;
          const qty = Number(next.quantity) || 1;
          next.lineTotal = Math.round((area > 0 ? area * rate : rate) * qty);
        }
        return next;
      })
    );
  };

  const subtotal = items.reduce((sum, i) => sum + (Number(i.lineTotal) || 0), 0);
  const taxableBase =
    subtotal +
    Number(charges.designCharges || 0) +
    Number(charges.installationCharges || 0) +
    Number(charges.transportCharges || 0) +
    Number(charges.additionalCharges || 0) -
    Number(charges.discount || 0);
  const taxAmount = Math.round((Math.max(0, taxableBase) * Number(charges.taxRate || 0)) / 100);
  const finalAmount = Math.max(0, taxableBase + taxAmount);

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      await api.post('/quotations', {
        enquiry: enquiryId,
        customerSnapshot,
        items,
        charges: {
          subtotal,
          ...charges,
          taxAmount,
          finalAmount,
        },
        termsAndConditions,
        validityDate,
        status,
      });
      toast.success('Quotation created');
      setModalOpen(false);
      loadQuotations();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleDownloadPdf = async (id, num) => {
    try {
      const res = await api.get(`/quotations/${id}/pdf`, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const a = document.createElement('a');
      a.href = url;
      a.download = `${num}.pdf`;
      a.click();
      window.URL.revokeObjectURL(url);
    } catch {
      toast.error('Failed to generate PDF');
    }
  };

  const handleStatusChange = async (id, newStatus) => {
    try {
      await api.put(`/quotations/${id}`, { status: newStatus });
      toast.success('Quotation status updated');
      loadQuotations();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this quotation?')) return;
    try {
      await api.delete(`/quotations/${id}`);
      toast.success('Quotation deleted');
      loadQuotations();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-serif text-3xl font-semibold text-charcoal">Quotations</h1>
          <p className="text-sm text-charcoal/65">Generate itemized square-feet quotations and export PDFs.</p>
        </div>
        <button
          type="button"
          onClick={() => {
            setEnquiryId(null);
            setModalOpen(true);
          }}
          className="btn-primary"
        >
          <Plus className="h-4 w-4" /> Create Quotation
        </button>
      </div>

      <div className="card-luxury overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-charcoal/10 bg-beige/40 text-xs uppercase tracking-wider text-charcoal/70">
            <tr>
              <th className="px-4 py-3">Quotation #</th>
              <th className="px-4 py-3">Customer</th>
              <th className="px-4 py-3">Valid Until</th>
              <th className="px-4 py-3">Final Amount</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-charcoal/10">
            {loading ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-xs text-charcoal/50">
                  Loading quotations...
                </td>
              </tr>
            ) : quotations.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-xs text-charcoal/50">
                  No quotations created yet.
                </td>
              </tr>
            ) : (
              quotations.map((q) => {
                const waUrl = buildWhatsAppUrl(
                  q.customerSnapshot?.whatsapp || q.customerSnapshot?.phone,
                  `Hello ${q.customerSnapshot?.name}, your LEXMI STEELS quotation ${q.quotationNumber} for ${formatCurrency(q.charges?.finalAmount)} is ready.`
                );
                return (
                  <tr key={q._id} className="hover:bg-beige/20">
                    <td className="px-4 py-3 font-medium text-xs">{q.quotationNumber}</td>
                    <td className="px-4 py-3">
                      <p className="font-medium">{q.customerSnapshot?.name}</p>
                      <p className="text-xs text-charcoal/55">{q.customerSnapshot?.phone}</p>
                    </td>
                    <td className="px-4 py-3 text-xs">{formatDate(q.validityDate)}</td>
                    <td className="px-4 py-3 font-semibold text-bronze">
                      {formatCurrency(q.charges?.finalAmount)}
                    </td>
                    <td className="px-4 py-3">
                      <select
                        value={q.status}
                        onChange={(e) => handleStatusChange(q._id, e.target.value)}
                        className="rounded-md border border-charcoal/15 bg-white px-2 py-1 text-xs"
                      >
                        {QUOTATION_STATUSES.map((s) => (
                          <option key={s} value={s}>{s}</option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() =>
                            navigate('/admin/dashboard/billing', { state: { fromQuotation: q } })
                          }
                          title="Convert to Bill / Invoice"
                          className="rounded p-1.5 text-bronze hover:bg-beige"
                        >
                          <Receipt className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDownloadPdf(q._id, q.quotationNumber)}
                          title="Download PDF"
                          className="rounded p-1.5 text-charcoal/70 hover:bg-beige"
                        >
                          <FileDown className="h-4 w-4" />
                        </button>
                        {waUrl && (
                          <a
                            href={waUrl}
                            target="_blank"
                            rel="noreferrer"
                            title="Send via WhatsApp"
                            className="rounded p-1.5 text-emerald-700 hover:bg-emerald-50"
                          >
                            <MessageCircle className="h-4 w-4" />
                          </a>
                        )}
                        <button
                          type="button"
                          onClick={() => handleDelete(q._id)}
                          className="rounded p-1.5 text-red-600 hover:bg-red-50"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-charcoal/50 p-4 backdrop-blur-sm">
          <div className="relative max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-2xl bg-ivory p-6 shadow-2xl">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="absolute right-4 top-4 rounded-lg p-1.5 text-charcoal/60 hover:bg-beige"
            >
              <X className="h-5 w-5" />
            </button>

            <h2 className="font-serif text-2xl font-semibold text-charcoal">Create Quotation</h2>

            <form onSubmit={handleSave} className="mt-5 space-y-5">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <input
                  required
                  className="input-luxury"
                  placeholder="Customer Name *"
                  value={customerSnapshot.name}
                  onChange={(e) => setCustomerSnapshot({ ...customerSnapshot, name: e.target.value })}
                />
                <input
                  required
                  className="input-luxury"
                  placeholder="Phone *"
                  value={customerSnapshot.phone}
                  onChange={(e) => setCustomerSnapshot({ ...customerSnapshot, phone: e.target.value })}
                />
                <input
                  type="date"
                  required
                  className="input-luxury"
                  value={validityDate}
                  onChange={(e) => setValidityDate(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-bronze">
                    Line Items
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setItems([
                        ...items,
                        { productName: '', material: '', finish: '', areaSqft: 0, quantity: 1, ratePerSqft: 0, lineTotal: 0 },
                      ])
                    }
                    className="text-xs font-medium text-bronze hover:underline"
                  >
                    + Add Item
                  </button>
                </div>

                {items.map((row, idx) => (
                  <div key={idx} className="grid grid-cols-2 gap-2 rounded-lg bg-white p-3 sm:grid-cols-6 border border-charcoal/10">
                    <input
                      required
                      className="input-luxury py-1.5 text-xs sm:col-span-2"
                      placeholder="Product / Work *"
                      value={row.productName}
                      onChange={(e) => updateItemRow(idx, 'productName', e.target.value)}
                    />
                    <input
                      type="number"
                      min="0"
                      step="0.1"
                      className="input-luxury py-1.5 text-xs"
                      placeholder="Sq.ft"
                      value={row.areaSqft}
                      onChange={(e) => updateItemRow(idx, 'areaSqft', e.target.value)}
                    />
                    <input
                      type="number"
                      min="0"
                      className="input-luxury py-1.5 text-xs"
                      placeholder="Rate"
                      value={row.ratePerSqft}
                      onChange={(e) => updateItemRow(idx, 'ratePerSqft', e.target.value)}
                    />
                    <input
                      type="number"
                      min="1"
                      className="input-luxury py-1.5 text-xs"
                      placeholder="Qty"
                      value={row.quantity}
                      onChange={(e) => updateItemRow(idx, 'quantity', e.target.value)}
                    />
                    <input
                      type="number"
                      min="0"
                      className="input-luxury py-1.5 text-xs font-semibold"
                      placeholder="Total"
                      value={row.lineTotal}
                      onChange={(e) => updateItemRow(idx, 'lineTotal', Number(e.target.value))}
                    />
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-6">
                <div>
                  <label className="mb-1 block text-[11px]">Design</label>
                  <input
                    type="number"
                    min="0"
                    className="input-luxury py-1.5 text-xs"
                    value={charges.designCharges}
                    onChange={(e) => setCharges({ ...charges, designCharges: Number(e.target.value) })}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px]">Installation</label>
                  <input
                    type="number"
                    min="0"
                    className="input-luxury py-1.5 text-xs"
                    value={charges.installationCharges}
                    onChange={(e) => setCharges({ ...charges, installationCharges: Number(e.target.value) })}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px]">Transport</label>
                  <input
                    type="number"
                    min="0"
                    className="input-luxury py-1.5 text-xs"
                    value={charges.transportCharges}
                    onChange={(e) => setCharges({ ...charges, transportCharges: Number(e.target.value) })}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px]">Additional</label>
                  <input
                    type="number"
                    min="0"
                    className="input-luxury py-1.5 text-xs"
                    value={charges.additionalCharges}
                    onChange={(e) => setCharges({ ...charges, additionalCharges: Number(e.target.value) })}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px]">Discount</label>
                  <input
                    type="number"
                    min="0"
                    className="input-luxury py-1.5 text-xs"
                    value={charges.discount}
                    onChange={(e) => setCharges({ ...charges, discount: Number(e.target.value) })}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px]">Tax (%)</label>
                  <input
                    type="number"
                    min="0"
                    className="input-luxury py-1.5 text-xs"
                    value={charges.taxRate}
                    onChange={(e) => setCharges({ ...charges, taxRate: Number(e.target.value) })}
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between rounded-xl bg-charcoal p-4 text-ivory">
                <div className="text-xs">
                  <span>Subtotal: {formatCurrency(subtotal)}</span>
                  <span className="mx-2">•</span>
                  <span>Tax: {formatCurrency(taxAmount)}</span>
                </div>
                <div className="text-lg font-semibold text-champagne">
                  Final Amount: {formatCurrency(finalAmount)}
                </div>
              </div>

              <textarea
                rows={3}
                className="input-luxury text-xs"
                value={termsAndConditions}
                onChange={(e) => setTermsAndConditions(e.target.value)}
              />

              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setModalOpen(false)} className="btn-outline">
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  Save Quotation
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
