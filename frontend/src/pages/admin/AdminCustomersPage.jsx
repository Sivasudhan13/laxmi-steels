import { useEffect, useState } from 'react';
import { Search, Eye, X } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import { formatDate, formatCurrency } from '../../utils/format';

export default function AdminCustomersPage() {
  const [customers, setCustomers] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [detail, setDetail] = useState(null);

  const loadCustomers = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/customers${search ? `?search=${encodeURIComponent(search)}` : ''}`);
      setCustomers(res.data.data || []);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCustomers();
  }, [search]);

  const openDetail = async (id) => {
    try {
      const res = await api.get(`/customers/${id}`);
      setDetail(res.data.data);
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-semibold text-charcoal">Customers</h1>
        <p className="text-sm text-charcoal/65">View client profiles, enquiry history, and quotations.</p>
      </div>

      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-charcoal/40" />
        <input
          className="input-luxury pl-9"
          placeholder="Search customer by name, phone, email..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="card-luxury overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-charcoal/10 bg-beige/40 text-xs uppercase tracking-wider text-charcoal/70">
            <tr>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Phone</th>
              <th className="px-4 py-3">Email</th>
              <th className="px-4 py-3">Enquiries</th>
              <th className="px-4 py-3">Last Enquiry</th>
              <th className="px-4 py-3 text-right">Details</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-charcoal/10">
            {loading ? (
              <tr><td colSpan={6} className="px-4 py-8 text-center text-xs">Loading...</td></tr>
            ) : customers.length === 0 ? (
              <tr><td colSpan={6} className="px-4 py-8 text-center text-xs">No customers yet.</td></tr>
            ) : (
              customers.map((c) => (
                <tr key={c._id} className="hover:bg-beige/20">
                  <td className="px-4 py-3 font-medium">{c.name}</td>
                  <td className="px-4 py-3 text-xs">{c.phone}</td>
                  <td className="px-4 py-3 text-xs">{c.email || '-'}</td>
                  <td className="px-4 py-3 text-xs font-semibold text-bronze">{c.totalEnquiries}</td>
                  <td className="px-4 py-3 text-xs">{formatDate(c.lastEnquiryAt)}</td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => openDetail(c._id)}
                      className="rounded p-1.5 text-charcoal/70 hover:bg-beige"
                    >
                      <Eye className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {detail && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-charcoal/50 p-4 backdrop-blur-sm">
          <div className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-ivory p-6 shadow-2xl">
            <button
              type="button"
              onClick={() => setDetail(null)}
              className="absolute right-4 top-4 rounded-lg p-1.5 hover:bg-beige"
            >
              <X className="h-5 w-5" />
            </button>
            <h2 className="font-serif text-2xl font-semibold">{detail.customer?.name}</h2>
            <p className="text-xs text-charcoal/70">
              {detail.customer?.phone} • {detail.customer?.email || 'No email'}
            </p>

            <h3 className="mt-5 text-xs font-semibold uppercase tracking-wider text-bronze">
              Enquiries ({detail.enquiries?.length || 0})
            </h3>
            <div className="mt-2 space-y-2">
              {detail.enquiries?.map((e) => (
                <div key={e._id} className="flex justify-between rounded-lg bg-white p-3 text-xs border">
                  <span>{e.enquiryId} ({formatDate(e.createdAt)})</span>
                  <span className="font-medium text-bronze">{e.status}</span>
                </div>
              ))}
            </div>

            <h3 className="mt-5 text-xs font-semibold uppercase tracking-wider text-bronze">
              Quotations ({detail.quotations?.length || 0})
            </h3>
            <div className="mt-2 space-y-2">
              {detail.quotations?.map((q) => (
                <div key={q._id} className="flex justify-between rounded-lg bg-white p-3 text-xs border">
                  <span>{q.quotationNumber} • {formatCurrency(q.charges?.finalAmount)}</span>
                  <span className="font-medium text-bronze">{q.status}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
