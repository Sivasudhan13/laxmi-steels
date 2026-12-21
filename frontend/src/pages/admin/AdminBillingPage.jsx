import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import {
  Plus,
  FileDown,
  Trash2,
  X,
  MessageCircle,
  IndianRupee,
  Search,
  CreditCard,
} from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import { formatCurrency, formatDate } from '../../utils/format';
import { buildWhatsAppUrl } from '../../utils/whatsapp';

const PAYMENT_STATUSES = ['Unpaid', 'Partially Paid', 'Paid', 'Cancelled'];
const PAYMENT_METHODS = ['UPI', 'Bank Transfer', 'Cash', 'Card', 'Cheque'];

export default function AdminBillingPage() {
  const location = useLocation();
  const [invoices, setInvoices] = useState([]);
  const [summary, setSummary] = useState({
    totalBilled: 0,
    totalCollected: 0,
    totalPending: 0,
    count: 0,
  });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [paymentModal, setPaymentModal] = useState(null);
  const [paymentInput, setPaymentInput] = useState({
    paidAmount: 0,
    paymentMethod: 'UPI',
    transactionRef: '',
  });

  const [quotationId, setQuotationId] = useState(null);
  const [customerSnapshot, setCustomerSnapshot] = useState({
    name: '',
    phone: '',
    whatsapp: '',
    email: '',
    address: '',
    gstin: '',
  });
  const [items, setItems] = useState([
    { productName: '', hsnCode: '7308', areaSqft: 0, quantity: 1, ratePerSqft: 0, lineTotal: 0 },
  ]);
  const [charges, setCharges] = useState({
    designCharges: 0,
    installationCharges: 0,
    transportCharges: 0,
    additionalCharges: 0,
    discount: 0,
    taxRate: 18,
  });
  const [initialPaid, setInitialPaid] = useState(0);
  const [paymentMethod, setPaymentMethod] = useState('UPI');
  const [dueDate, setDueDate] = useState(
    new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0]
  );
  const [termsAndConditions, setTermsAndConditions] = useState(
    '1. Goods once fabricated cannot be returned.\n2. Balance payment due upon completion of installation.'
  );

  const loadInvoices = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.set('search', search);
      if (statusFilter) params.set('paymentStatus', statusFilter);
      const res = await api.get(`/invoices?${params.toString()}`);
      setInvoices(res.data.data || []);
      if (res.data.summary) setSummary(res.data.summary);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadInvoices();
  }, [search, statusFilter]);

  useEffect(() => {
    const qt = location.state?.fromQuotation;
    if (qt) {
      setQuotationId(qt._id);
      setCustomerSnapshot({
        name: qt.customerSnapshot?.name || '',
        phone: qt.customerSnapshot?.phone || '',
        whatsapp: qt.customerSnapshot?.whatsapp || '',
        email: qt.customerSnapshot?.email || '',
        address: qt.customerSnapshot?.address || '',
        gstin: '',
      });
      if (qt.items?.length > 0) {
        setItems(
          qt.items.map((i) => ({
            productName: i.productName,
            hsnCode: '7308',
            areaSqft: i.areaSqft || 0,
            quantity: i.quantity || 1,
            ratePerSqft: i.ratePerSqft || i.unitPrice || 0,
            lineTotal: i.lineTotal || 0,
          }))
        );
      }
      if (qt.charges) {
        setCharges({
          designCharges: qt.charges.designCharges || 0,
          installationCharges: qt.charges.installationCharges || 0,
          transportCharges: qt.charges.transportCharges || 0,
          additionalCharges: qt.charges.additionalCharges || 0,
          discount: qt.charges.discount || 0,
          taxRate: qt.charges.taxRate ?? 18,
        });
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
  const grandTotal = Math.max(0, taxableBase + taxAmount);

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      await api.post('/invoices', {
        quotation: quotationId,
        customerSnapshot,
        items,
        charges: {
          subtotal,
          ...charges,
          taxAmount,
          grandTotal,
        },
        payment: {
          paidAmount: Number(initialPaid) || 0,
          paymentMethod,
        },
        dueDate,
        termsAndConditions,
      });
      toast.success('Invoice created successfully');
      setModalOpen(false);
      loadInvoices();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleRecordPayment = async (e) => {
    e.preventDefault();
    try {
      await api.put(`/invoices/${paymentModal._id}`, {
        payment: {
          paidAmount: Number(paymentInput.paidAmount) || 0,
          paymentMethod: paymentInput.paymentMethod,
          transactionRef: paymentInput.transactionRef,
          paymentDate: new Date(),
        },
      });
      toast.success('Payment updated');
      setPaymentModal(null);
      loadInvoices();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleDownloadPdf = async (id, num) => {
    try {
      const res = await api.get(`/invoices/${id}/pdf`, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const a = document.createElement('a');
      a.href = url;
      a.download = `${num}.pdf`;
      a.click();
      window.URL.revokeObjectURL(url);
    } catch {
      toast.error('Failed to generate Invoice PDF');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this invoice?')) return;
    try {
      await api.delete(`/invoices/${id}`);
      toast.success('Invoice deleted');
      loadInvoices();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-semibold text-charcoal">
            Billing & Invoices
          </h1>
          <p className="text-sm text-charcoal/65">
            Create GST bills, record customer payments, track balances, and export PDF invoices.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setQuotationId(null);
            setModalOpen(true);
          }}
          className="btn-primary"
        >
          <Plus className="h-4 w-4" /> Create Bill / Invoice
        </button>
      </div>

      {/* Billing Summary Cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="card-luxury p-4">
          <p className="text-xs text-charcoal/60">Total Billed</p>
          <p className="mt-1 font-serif text-2xl font-semibold text-charcoal">
            {formatCurrency(summary.totalBilled)}
          </p>
        </div>
        <div className="card-luxury p-4">
          <p className="text-xs text-charcoal/60">Total Collected</p>
          <p className="mt-1 font-serif text-2xl font-semibold text-emerald-700">
            {formatCurrency(summary.totalCollected)}
          </p>
        </div>
        <div className="card-luxury p-4">
          <p className="text-xs text-charcoal/60">Pending Balance</p>
          <p className="mt-1 font-serif text-2xl font-semibold text-bronze">
            {formatCurrency(summary.totalPending)}
          </p>
        </div>
        <div className="card-luxury p-4">
          <p className="text-xs text-charcoal/60">Total Invoices</p>
          <p className="mt-1 font-serif text-2xl font-semibold text-charcoal">
            {summary.count}
          </p>
        </div>
      </div>

      {/* Search & Filter */}
      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-charcoal/40" />
          <input
            className="input-luxury pl-9"
            placeholder="Search by Invoice #, customer name, or phone..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select
          className="input-luxury w-auto min-w-[180px]"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="">All Payment Statuses</option>
          {PAYMENT_STATUSES.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </div>

      {/* Invoices Table */}
      <div className="card-luxury overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-charcoal/10 bg-beige/40 text-xs uppercase tracking-wider text-charcoal/70">
            <tr>
              <th className="px-4 py-3">Invoice #</th>
              <th className="px-4 py-3">Customer</th>
              <th className="px-4 py-3">Grand Total</th>
              <th className="px-4 py-3">Paid</th>
              <th className="px-4 py-3">Balance Due</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-charcoal/10">
            {loading ? (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-xs text-charcoal/50">
                  Loading invoices...
                </td>
              </tr>
            ) : invoices.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-xs text-charcoal/50">
                  No invoices created yet.
                </td>
              </tr>
            ) : (
              invoices.map((inv) => {
                const waUrl = buildWhatsAppUrl(
                  inv.customerSnapshot?.whatsapp || inv.customerSnapshot?.phone,
                  `Hello ${inv.customerSnapshot?.name}, your LEXMI STEELS Invoice ${inv.invoiceNumber} is ${formatCurrency(inv.charges?.grandTotal)}. Paid: ${formatCurrency(inv.payment?.paidAmount)}. Balance Due: ${formatCurrency(inv.payment?.balanceDue)}.`
                );
                return (
                  <tr key={inv._id} className="hover:bg-beige/20">
                    <td className="px-4 py-3 text-xs font-medium">
                      <p>{inv.invoiceNumber}</p>
                      <p className="text-charcoal/50">{formatDate(inv.invoiceDate)}</p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-charcoal">{inv.customerSnapshot?.name}</p>
                      <p className="text-xs text-charcoal/55">{inv.customerSnapshot?.phone}</p>
                    </td>
                    <td className="px-4 py-3 font-semibold text-charcoal">
                      {formatCurrency(inv.charges?.grandTotal)}
                    </td>
                    <td className="px-4 py-3 text-xs text-emerald-700 font-medium">
                      {formatCurrency(inv.payment?.paidAmount)}
                    </td>
                    <td className="px-4 py-3 text-xs text-bronze font-semibold">
                      {formatCurrency(inv.payment?.balanceDue)}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                          inv.payment?.paymentStatus === 'Paid'
                            ? 'bg-emerald-100 text-emerald-800'
                            : inv.payment?.paymentStatus === 'Partially Paid'
                            ? 'bg-amber-100 text-amber-800'
                            : inv.payment?.paymentStatus === 'Cancelled'
                            ? 'bg-gray-200 text-gray-700'
                            : 'bg-red-100 text-red-700'
                        }`}
                      >
                        {inv.payment?.paymentStatus}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            setPaymentModal(inv);
                            setPaymentInput({
                              paidAmount: inv.payment?.paidAmount || 0,
                              paymentMethod: inv.payment?.paymentMethod || 'UPI',
                              transactionRef: inv.payment?.transactionRef || '',
                            });
                          }}
                          title="Record Payment"
                          className="rounded p-1.5 text-bronze hover:bg-beige"
                        >
                          <CreditCard className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDownloadPdf(inv._id, inv.invoiceNumber)}
                          title="Download Invoice PDF"
                          className="rounded p-1.5 text-charcoal/70 hover:bg-beige"
                        >
                          <FileDown className="h-4 w-4" />
                        </button>
                        {waUrl && (
                          <a
                            href={waUrl}
                            target="_blank"
                            rel="noreferrer"
                            title="Send Bill on WhatsApp"
                            className="rounded p-1.5 text-emerald-700 hover:bg-emerald-50"
                          >
                            <MessageCircle className="h-4 w-4" />
                          </a>
                        )}
                        <button
                          type="button"
                          onClick={() => handleDelete(inv._id)}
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

      {/* Create Invoice Modal */}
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

            <h2 className="font-serif text-2xl font-semibold text-charcoal">
              Create Bill / Tax Invoice
            </h2>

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
                  className="input-luxury"
                  placeholder="Customer GSTIN (Optional)"
                  value={customerSnapshot.gstin}
                  onChange={(e) => setCustomerSnapshot({ ...customerSnapshot, gstin: e.target.value })}
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <input
                  className="input-luxury"
                  placeholder="Billing Address"
                  value={customerSnapshot.address}
                  onChange={(e) => setCustomerSnapshot({ ...customerSnapshot, address: e.target.value })}
                />
                <input
                  type="date"
                  className="input-luxury"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-bronze">
                    Bill Items
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setItems([
                        ...items,
                        { productName: '', hsnCode: '7308', areaSqft: 0, quantity: 1, ratePerSqft: 0, lineTotal: 0 },
                      ])
                    }
                    className="text-xs font-medium text-bronze hover:underline"
                  >
                    + Add Item
                  </button>
                </div>

                {items.map((row, idx) => (
                  <div
                    key={idx}
                    className="grid grid-cols-2 gap-2 rounded-lg border border-charcoal/10 bg-white p-3 sm:grid-cols-7"
                  >
                    <input
                      required
                      className="input-luxury py-1.5 text-xs sm:col-span-2"
                      placeholder="Product / Service *"
                      value={row.productName}
                      onChange={(e) => updateItemRow(idx, 'productName', e.target.value)}
                    />
                    <input
                      className="input-luxury py-1.5 text-xs"
                      placeholder="HSN"
                      value={row.hsnCode}
                      onChange={(e) => updateItemRow(idx, 'hsnCode', e.target.value)}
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
                  <label className="mb-1 block text-[11px]">GST (%)</label>
                  <input
                    type="number"
                    min="0"
                    className="input-luxury py-1.5 text-xs"
                    value={charges.taxRate}
                    onChange={(e) => setCharges({ ...charges, taxRate: Number(e.target.value) })}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px]">Advance Paid</label>
                  <input
                    type="number"
                    min="0"
                    className="input-luxury py-1.5 text-xs"
                    value={initialPaid}
                    onChange={(e) => setInitialPaid(Number(e.target.value))}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium">Payment Method</label>
                  <select
                    className="input-luxury"
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                  >
                    {PAYMENT_METHODS.map((m) => (
                      <option key={m} value={m}>{m}</option>
                    ))}
                  </select>
                </div>
                <div className="flex flex-col justify-center rounded-xl bg-charcoal p-4 text-ivory">
                  <div className="flex justify-between text-xs">
                    <span>Subtotal: {formatCurrency(subtotal)}</span>
                    <span>GST: {formatCurrency(taxAmount)}</span>
                  </div>
                  <div className="mt-1 flex justify-between text-base font-semibold text-champagne">
                    <span>Grand Total: {formatCurrency(grandTotal)}</span>
                    <span>Due: {formatCurrency(Math.max(0, grandTotal - initialPaid))}</span>
                  </div>
                </div>
              </div>

              <textarea
                rows={2}
                className="input-luxury text-xs"
                value={termsAndConditions}
                onChange={(e) => setTermsAndConditions(e.target.value)}
              />

              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setModalOpen(false)} className="btn-outline">
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  Generate Invoice
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Record Payment Modal */}
      {paymentModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-charcoal/50 p-4">
          <div className="relative w-full max-w-md rounded-2xl bg-ivory p-6 shadow-2xl">
            <button
              type="button"
              onClick={() => setPaymentModal(null)}
              className="absolute right-4 top-4 rounded-lg p-1.5 hover:bg-beige"
            >
              <X className="h-5 w-5" />
            </button>
            <h2 className="font-serif text-2xl font-semibold flex items-center gap-2">
              <IndianRupee className="h-5 w-5 text-bronze" /> Record Payment
            </h2>
            <p className="mt-1 text-xs text-charcoal/65">
              {paymentModal.invoiceNumber} • Grand Total: {formatCurrency(paymentModal.charges?.grandTotal)}
            </p>
            <form onSubmit={handleRecordPayment} className="mt-4 space-y-3">
              <div>
                <label className="mb-1 block text-xs font-medium">Total Paid Amount</label>
                <input
                  type="number"
                  min="0"
                  max={paymentModal.charges?.grandTotal}
                  required
                  className="input-luxury"
                  value={paymentInput.paidAmount}
                  onChange={(e) => setPaymentInput({ ...paymentInput, paidAmount: e.target.value })}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium">Payment Method</label>
                <select
                  className="input-luxury"
                  value={paymentInput.paymentMethod}
                  onChange={(e) => setPaymentInput({ ...paymentInput, paymentMethod: e.target.value })}
                >
                  {PAYMENT_METHODS.map((m) => (
                    <option key={m} value={m}>{m}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium">Transaction Reference / Notes</label>
                <input
                  className="input-luxury"
                  placeholder="UPI Ref / Cheque No."
                  value={paymentInput.transactionRef}
                  onChange={(e) => setPaymentInput({ ...paymentInput, transactionRef: e.target.value })}
                />
              </div>
              <button type="submit" className="btn-primary w-full">
                Update Payment
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
