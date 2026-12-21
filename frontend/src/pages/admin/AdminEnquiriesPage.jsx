import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  Eye,
  FileDown,
  MessageCircle,
  FileSpreadsheet,
  X,
} from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import { formatCurrency, formatDate } from '../../utils/format';
import { buildWhatsAppUrl } from '../../utils/whatsapp';

const STATUSES = [
  'New',
  'Contacted',
  'Site Visit Scheduled',
  'Measurement Pending',
  'Quotation Preparing',
  'Quotation Sent',
  'Negotiation',
  'Confirmed',
  'Work In Progress',
  'Completed',
  'Cancelled',
];

export default function AdminEnquiriesPage() {
  const navigate = useNavigate();
  const [enquiries, setEnquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [selected, setSelected] = useState(null);
  const [notes, setNotes] = useState('');
  const [statusVal, setStatusVal] = useState('');

  const loadEnquiries = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.set('search', search);
      if (statusFilter) params.set('status', statusFilter);
      const res = await api.get(`/enquiries?${params.toString()}`);
      setEnquiries(res.data.data || []);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEnquiries();
  }, [search, statusFilter]);

  const openDetail = (enq) => {
    setSelected(enq);
    setNotes(enq.internalNotes || '');
    setStatusVal(enq.status);
  };

  const handleUpdate = async () => {
    try {
      await api.put(`/enquiries/${selected._id}`, {
        status: statusVal,
        internalNotes: notes,
      });
      toast.success('Enquiry updated');
      setSelected(null);
      loadEnquiries();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleDownloadPdf = async (id, refId) => {
    try {
      const res = await api.get(`/enquiries/${id}/pdf`, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const a = document.createElement('a');
      a.href = url;
      a.download = `${refId}.pdf`;
      a.click();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      toast.error('Failed to download PDF');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-semibold text-charcoal">Enquiries</h1>
        <p className="text-sm text-charcoal/65">
          Track customer leads, schedule site measurements, and convert enquiries to quotations.
        </p>
      </div>

      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-charcoal/40" />
          <input
            className="input-luxury pl-9"
            placeholder="Search by Enquiry ID, customer name, phone..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select
          className="input-luxury w-auto min-w-[200px]"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="">All Statuses</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </div>

      <div className="card-luxury overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-charcoal/10 bg-beige/40 text-xs uppercase tracking-wider text-charcoal/70">
            <tr>
              <th className="px-4 py-3">Enquiry ID</th>
              <th className="px-4 py-3">Customer</th>
              <th className="px-4 py-3">Product(s)</th>
              <th className="px-4 py-3">Area</th>
              <th className="px-4 py-3">Est. Amount</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-charcoal/10">
            {loading ? (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-xs text-charcoal/50">
                  Loading enquiries...
                </td>
              </tr>
            ) : enquiries.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-xs text-charcoal/50">
                  No enquiries found.
                </td>
              </tr>
            ) : (
              enquiries.map((enq) => {
                const waUrl = buildWhatsAppUrl(
                  enq.customerSnapshot?.whatsapp || enq.customerSnapshot?.phone,
                  `Hello ${enq.customerSnapshot?.name}, regarding your LEXMI STEELS enquiry ${enq.enquiryId}...`
                );
                return (
                  <tr key={enq._id} className="hover:bg-beige/20">
                    <td className="px-4 py-3 font-medium text-xs">
                      <p>{enq.enquiryId}</p>
                      <p className="text-charcoal/50">{formatDate(enq.createdAt)}</p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-charcoal">{enq.customerSnapshot?.name}</p>
                      <p className="text-xs text-charcoal/60">{enq.customerSnapshot?.phone}</p>
                    </td>
                    <td className="px-4 py-3 text-xs">
                      {enq.items?.length > 0
                        ? enq.items.map((i) => i.productSnapshot?.name).join(', ')
                        : 'General Consultation'}
                    </td>
                    <td className="px-4 py-3 text-xs">{enq.totalAreaSqft || 0} sq.ft</td>
                    <td className="px-4 py-3 text-xs font-medium">
                      {enq.totalEstimatedAmount > 0
                        ? formatCurrency(enq.totalEstimatedAmount)
                        : 'Custom'}
                    </td>
                    <td className="px-4 py-3">
                      <span className="rounded-full bg-beige px-2.5 py-0.5 text-[11px] font-medium text-bronze">
                        {enq.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => openDetail(enq)}
                          title="View Details"
                          className="rounded p-1.5 text-charcoal/70 hover:bg-beige"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        {waUrl && (
                          <a
                            href={waUrl}
                            target="_blank"
                            rel="noreferrer"
                            title="Open WhatsApp"
                            className="rounded p-1.5 text-emerald-700 hover:bg-emerald-50"
                          >
                            <MessageCircle className="h-4 w-4" />
                          </a>
                        )}
                        <button
                          type="button"
                          onClick={() => handleDownloadPdf(enq._id, enq.enquiryId)}
                          title="Download PDF"
                          className="rounded p-1.5 text-charcoal/70 hover:bg-beige"
                        >
                          <FileDown className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            navigate('/admin/dashboard/quotations', { state: { fromEnquiry: enq } })
                          }
                          title="Create Quotation"
                          className="rounded p-1.5 text-bronze hover:bg-beige"
                        >
                          <FileSpreadsheet className="h-4 w-4" />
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

      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-charcoal/50 p-4 backdrop-blur-sm">
          <div className="relative max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-ivory p-6 shadow-2xl">
            <button
              type="button"
              onClick={() => setSelected(null)}
              className="absolute right-4 top-4 rounded-lg p-1.5 text-charcoal/60 hover:bg-beige"
            >
              <X className="h-5 w-5" />
            </button>

            <p className="text-xs font-semibold uppercase tracking-widest text-bronze">
              {selected.enquiryId}
            </p>
            <h2 className="mt-1 font-serif text-2xl font-semibold text-charcoal">
              {selected.customerSnapshot?.name}
            </h2>
            <p className="text-xs text-charcoal/70">
              Phone: {selected.customerSnapshot?.phone} • Email: {selected.customerSnapshot?.email || 'N/A'}
            </p>
            {selected.customerSnapshot?.address && (
              <p className="mt-1 text-xs text-charcoal/70">Address: {selected.customerSnapshot.address}</p>
            )}

            <div className="mt-5 space-y-2.5">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-charcoal/60">
                Requested Items
              </h3>
              {selected.items?.length > 0 ? (
                selected.items.map((item, idx) => (
                  <div key={idx} className="rounded-lg border border-charcoal/10 bg-white p-3 text-xs">
                    <p className="font-semibold text-charcoal">{item.productSnapshot?.name}</p>
                    <p className="mt-1 text-charcoal/70">
                      Area: {item.areaSqft || 0} sq.ft | Qty: {item.quantity || 1} | Material: {item.materialPreference || 'Any'} | Finish: {item.finishPreference || 'Any'}
                    </p>
                    {item.notes && <p className="mt-1 italic text-charcoal/60">Note: {item.notes}</p>}
                  </div>
                ))
              ) : (
                <p className="text-xs text-charcoal/60">General project enquiry.</p>
              )}
            </div>

            {selected.additionalRequirements && (
              <div className="mt-4 rounded-lg bg-white p-3 text-xs border border-charcoal/10">
                <span className="font-semibold">Customer Notes:</span> {selected.additionalRequirements}
              </div>
            )}

            <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium">Update Status</label>
                <select
                  className="input-luxury"
                  value={statusVal}
                  onChange={(e) => setStatusVal(e.target.value)}
                >
                  {STATUSES.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="mt-3">
              <label className="mb-1 block text-xs font-medium">Internal Notes</label>
              <textarea
                rows={3}
                className="input-luxury"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Site measurement notes, follow-up details..."
              />
            </div>

            <div className="mt-5 flex justify-end gap-2">
              <button type="button" onClick={() => setSelected(null)} className="btn-outline">
                Close
              </button>
              <button type="button" onClick={handleUpdate} className="btn-primary">
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
