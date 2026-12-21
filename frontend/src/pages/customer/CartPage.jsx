import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Trash2, ShoppingBag, Info, CheckCircle2, ArrowRight, MessageCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import api, { resolveAssetUrl } from '../../services/api';
import { useCart } from '../../context/CartContext';
import { useSite } from '../../context/SiteContext';
import { formatCurrency } from '../../utils/format';
import { calculateAreaSqft, calculateIndicativeQuotation } from '../../utils/quotation';
import { buildWhatsAppUrl, buildCartWhatsAppMessage } from '../../utils/whatsapp';

export default function CartPage() {
  const {
    items,
    updateItem,
    removeItem,
    clearCart,
    totalAreaSqft,
    totalEstimatedAmount,
  } = useCart();
  const { company } = useSite();
  const currency = company?.quotationDefaults?.currencySymbol || '₹';

  const [customer, setCustomer] = useState({
    name: '',
    phone: '',
    whatsapp: '',
    email: '',
    installationLocation: '',
    address: '',
  });
  const [additionalRequirements, setAdditionalRequirements] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submittedRef, setSubmittedRef] = useState('');
  const [submittedWaUrl, setSubmittedWaUrl] = useState('');

  const handleDimensionChange = (item, field, value) => {
    const next = { ...item, [field]: value };
    let area = Number(next.areaSqft) || 0;

    if (field !== 'areaSqft') {
      area = calculateAreaSqft({
        widthFeet: next.widthFeet,
        heightFeet: next.heightFeet,
        useDirectSqft: false,
      });
    }

    const est = calculateIndicativeQuotation({
      pricingConfig: item.pricingConfig || {
        method: item.productSnapshot?.pricingMethod || 'sqft',
        pricePerSqft: item.productSnapshot?.pricePerSqft || 0,
        startingPrice: item.productSnapshot?.startingPrice || 0,
        showPrice: (item.productSnapshot?.pricePerSqft || 0) > 0,
      },
      areaSqft: area,
      quantity: next.quantity,
    });

    updateItem(item.cartKey, {
      [field]: value,
      areaSqft: area,
      estimatedAmount: est.total,
    });
  };

  const handleSubmitCart = async (e) => {
    e.preventDefault();
    if (items.length === 0) {
      toast.error('Your enquiry cart is empty.');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        enquiryType: 'cart',
        customer: {
          ...customer,
          whatsapp: customer.whatsapp || customer.phone,
        },
        items: items.map((i) => ({
          product: i.product || null,
          productSnapshot: i.productSnapshot,
          widthFeet: Number(i.widthFeet) || 0,
          widthInches: Number(i.widthInches) || 0,
          heightFeet: Number(i.heightFeet) || 0,
          heightInches: Number(i.heightInches) || 0,
          areaSqft: Number(i.areaSqft) || 0,
          quantity: Number(i.quantity) || 1,
          materialPreference: i.materialPreference || '',
          finishPreference: i.finishPreference || '',
          colorPreference: i.colorPreference || '',
          notes: i.notes || '',
          estimatedAmount: Number(i.estimatedAmount) || 0,
        })),
        additionalRequirements,
      };

      const res = await api.post('/enquiries', payload);
      setSubmittedRef(res.data.data.enquiryId);
      setSubmittedWaUrl(res.data.data.whatsappUrl || '');
      if (res.data.data.whatsappUrl) {
        window.open(res.data.data.whatsappUrl, '_blank', 'noopener,noreferrer');
      }
      clearCart();
      toast.success('Enquiry submitted successfully!');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (submittedRef) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
        <div className="card-luxury p-10">
          <CheckCircle2 className="mx-auto h-14 w-14 text-champagne" />
          <h1 className="mt-4 font-serif text-3xl font-semibold text-charcoal">
            Enquiry Submitted Successfully
          </h1>
          <p className="mt-2 text-sm text-charcoal/75">
            Your Enquiry Reference ID:{' '}
            <span className="font-semibold text-charcoal">{submittedRef}</span>
          </p>
          <p className="mt-3 text-xs leading-relaxed text-charcoal/65">
            Our architectural steel team has received your project items and dimensions. We will contact you shortly to arrange site measurement and issue a formal customized quotation.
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
                Send Enquiry to Owner WhatsApp
              </a>
            )}
            <Link to="/products" className="btn-primary">
              Continue Exploring Catalogue
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="border-b border-charcoal/10 pb-6">
        <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-bronze">
          Project Estimator
        </p>
        <h1 className="mt-1 font-serif text-4xl font-semibold text-charcoal">
          Enquiry Cart
        </h1>
      </div>

      {items.length === 0 ? (
        <div className="mt-12 rounded-2xl border border-charcoal/10 bg-white p-14 text-center">
          <ShoppingBag className="mx-auto h-12 w-12 text-charcoal/25" />
          <h2 className="mt-4 font-serif text-2xl font-semibold text-charcoal">
            Your Enquiry Cart is Empty
          </h2>
          <p className="mt-2 text-sm text-charcoal/65">
            Add architectural steel designs to calculate square feet estimates and submit a combined enquiry.
          </p>
          <Link to="/products" className="btn-primary mt-6">
            Browse Products <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Items List */}
          <div className="lg:col-span-7 space-y-4">
            {items.map((item) => (
              <div key={item.cartKey} className="card-luxury p-5">
                <div className="flex items-start gap-4">
                  {item.productSnapshot?.image && (
                    <img
                      src={resolveAssetUrl(item.productSnapshot.image)}
                      alt={item.productSnapshot.name}
                      className="h-20 w-24 shrink-0 rounded-lg object-cover bg-beige"
                    />
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-[10px] font-semibold uppercase tracking-wider text-bronze">
                          {item.productSnapshot?.categoryName}
                        </p>
                        <h3 className="font-serif text-xl font-semibold text-charcoal">
                          {item.productSnapshot?.name}
                        </h3>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeItem(item.cartKey)}
                        className="rounded-lg p-1.5 text-charcoal/45 hover:bg-beige hover:text-red-600"
                        title="Remove item"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                      <div>
                        <label className="mb-1 block text-[10px] text-charcoal/60">Width (ft)</label>
                        <input
                          type="number"
                          min="0"
                          step="0.5"
                          value={item.widthFeet || ''}
                          onChange={(e) =>
                            handleDimensionChange(item, 'widthFeet', e.target.value)
                          }
                          className="input-luxury py-1.5 text-xs"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-[10px] text-charcoal/60">Height (ft)</label>
                        <input
                          type="number"
                          min="0"
                          step="0.5"
                          value={item.heightFeet || ''}
                          onChange={(e) =>
                            handleDimensionChange(item, 'heightFeet', e.target.value)
                          }
                          className="input-luxury py-1.5 text-xs"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-[10px] text-charcoal/60">Area (Sq.ft)</label>
                        <input
                          type="number"
                          min="0"
                          step="0.5"
                          value={item.areaSqft || ''}
                          onChange={(e) =>
                            handleDimensionChange(item, 'areaSqft', e.target.value)
                          }
                          className="input-luxury py-1.5 text-xs"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-[10px] text-charcoal/60">Qty</label>
                        <input
                          type="number"
                          min="1"
                          value={item.quantity || 1}
                          onChange={(e) =>
                            handleDimensionChange(item, 'quantity', Math.max(1, Number(e.target.value) || 1))
                          }
                          className="input-luxury py-1.5 text-xs"
                        />
                      </div>
                    </div>

                    <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                      <input
                        className="input-luxury py-1.5 text-xs"
                        placeholder="Material / Finish preference"
                        value={item.materialPreference || ''}
                        onChange={(e) =>
                          updateItem(item.cartKey, { materialPreference: e.target.value })
                        }
                      />
                      <input
                        className="input-luxury py-1.5 text-xs"
                        placeholder="Project notes for this item"
                        value={item.notes || ''}
                        onChange={(e) => updateItem(item.cartKey, { notes: e.target.value })}
                      />
                    </div>

                    <div className="mt-3 flex items-center justify-between border-t border-charcoal/10 pt-2.5 text-xs">
                      <span className="text-charcoal/65">
                        Area: <strong>{Number(item.areaSqft || 0).toFixed(2)} sq.ft</strong>
                      </span>
                      <span className="font-semibold text-bronze">Custom Quotation</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}

            <div className="rounded-xl border border-champagne/30 bg-beige/50 p-4 text-xs leading-relaxed text-charcoal/75 flex items-start gap-2">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-bronze" />
              <span>
                All displayed prices and calculations are indicative estimates. Final pricing will be confirmed after site measurement, design finalization, material selection and project evaluation.
              </span>
            </div>
          </div>

          {/* Summary & Customer Submit Form */}
          <div className="lg:col-span-5">
            <form onSubmit={handleSubmitCart} className="card-luxury p-6 space-y-4 sticky top-24">
              <h2 className="font-serif text-2xl font-semibold text-charcoal">
                Quotation Summary
              </h2>

              <div className="space-y-2 rounded-xl bg-beige/50 p-4 text-sm">
                <div className="flex justify-between">
                  <span className="text-charcoal/70">Selected Designs</span>
                  <span className="font-medium">{items.length}</span>
                </div>
                <div className="flex justify-between border-t border-charcoal/10 pt-2 text-base font-semibold">
                  <span>Total Estimated Area</span>
                  <span className="text-bronze">{totalAreaSqft.toFixed(2)} Sq.ft.</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  const msg = buildCartWhatsAppMessage({
                    items,
                    totalAreaSqft,
                    totalEstimatedAmount,
                    currency,
                  });
                  const waUrl = buildWhatsAppUrl(company?.whatsapp, msg);
                  if (!waUrl) {
                    toast.error('Owner WhatsApp number is not configured yet. Please set it in Admin > Company Information.');
                    return;
                  }
                  window.open(waUrl, '_blank', 'noopener,noreferrer');
                }}
                className="btn-accent w-full py-3"
              >
                <MessageCircle className="h-4 w-4" />
                Send Products Directly to Owner WhatsApp
              </button>

              <p className="text-center text-[11px] text-charcoal/55">
                — Or submit your contact details below for a callback —
              </p>

              <div className="space-y-3 pt-2">
                <input
                  required
                  className="input-luxury"
                  placeholder="Your Full Name *"
                  value={customer.name}
                  onChange={(e) => setCustomer({ ...customer, name: e.target.value })}
                />
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <input
                    required
                    className="input-luxury"
                    placeholder="Phone Number *"
                    value={customer.phone}
                    onChange={(e) => setCustomer({ ...customer, phone: e.target.value })}
                  />
                  <input
                    className="input-luxury"
                    placeholder="WhatsApp Number"
                    value={customer.whatsapp}
                    onChange={(e) => setCustomer({ ...customer, whatsapp: e.target.value })}
                  />
                </div>
                <input
                  type="email"
                  className="input-luxury"
                  placeholder="Email Address"
                  value={customer.email}
                  onChange={(e) => setCustomer({ ...customer, email: e.target.value })}
                />
                <input
                  className="input-luxury"
                  placeholder="Installation City / Location"
                  value={customer.installationLocation}
                  onChange={(e) =>
                    setCustomer({ ...customer, installationLocation: e.target.value })
                  }
                />
                <input
                  className="input-luxury"
                  placeholder="Project Address"
                  value={customer.address}
                  onChange={(e) => setCustomer({ ...customer, address: e.target.value })}
                />
                <textarea
                  rows={3}
                  className="input-luxury"
                  placeholder="Additional project notes or preferred visit time..."
                  value={additionalRequirements}
                  onChange={(e) => setAdditionalRequirements(e.target.value)}
                />
              </div>

              <button type="submit" disabled={submitting} className="btn-primary w-full">
                {submitting ? 'Submitting Enquiry...' : 'Submit Combined Enquiry'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
