import { useState, useMemo } from 'react';
import { Calculator, ShoppingBag, Info, MessageCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import { calculateAreaSqft, calculateIndicativeQuotation } from '../utils/quotation';
import { formatCurrency } from '../utils/format';
import { buildWhatsAppUrl, buildProductWhatsAppMessage } from '../utils/whatsapp';
import { useSite } from '../context/SiteContext';

export default function QuotationCalculator({ product, onAddToCart }) {
  const { company } = useSite();
  const currency = company?.quotationDefaults?.currencySymbol || '₹';

  const [useDirectSqft, setUseDirectSqft] = useState(false);
  const [widthFeet, setWidthFeet] = useState(10);
  const [widthInches, setWidthInches] = useState(0);
  const [heightFeet, setHeightFeet] = useState(3);
  const [heightInches, setHeightInches] = useState(0);
  const [directSqft, setDirectSqft] = useState(30);
  const [quantity, setQuantity] = useState(1);
  const [includeInstallation, setIncludeInstallation] = useState(true);
  const [materialPreference, setMaterialPreference] = useState(product.materials?.[0] || '');
  const [finishPreference, setFinishPreference] = useState(product.finishes?.[0] || '');
  const [colorPreference, setColorPreference] = useState(product.colorOptions?.[0] || '');

  const areaSqft = useMemo(
    () =>
      calculateAreaSqft({
        widthFeet,
        widthInches,
        heightFeet,
        heightInches,
        directSqft,
        useDirectSqft,
      }),
    [widthFeet, widthInches, heightFeet, heightInches, directSqft, useDirectSqft]
  );

  const estimate = useMemo(
    () =>
      calculateIndicativeQuotation({
        pricingConfig: product.pricingConfig,
        areaSqft,
        quantity,
        includeInstallation,
      }),
    [product.pricingConfig, areaSqft, quantity, includeInstallation]
  );

  const buildCartPayload = () => ({
    product: product._id,
    productSnapshot: {
      name: product.name,
      slug: product.slug,
      sku: product.sku,
      categoryName: product.category?.name || '',
      image: product.images?.[0]?.url || '',
      pricingMethod: product.pricingConfig?.method || 'sqft',
      pricePerSqft: product.pricingConfig?.pricePerSqft || 0,
      startingPrice: product.pricingConfig?.startingPrice || 0,
    },
    widthFeet: useDirectSqft ? 0 : Number(widthFeet) || 0,
    widthInches: useDirectSqft ? 0 : Number(widthInches) || 0,
    heightFeet: useDirectSqft ? 0 : Number(heightFeet) || 0,
    heightInches: useDirectSqft ? 0 : Number(heightInches) || 0,
    areaSqft,
    quantity: Number(quantity) || 1,
    materialPreference,
    finishPreference,
    colorPreference,
    notes: '',
    estimatedAmount: estimate.total,
    pricingConfig: product.pricingConfig,
  });

  return (
    <div className="rounded-2xl border border-charcoal/12 bg-beige/45 p-5 sm:p-6">
      <div className="flex items-center justify-between gap-2 border-b border-charcoal/10 pb-3.5">
        <div className="flex items-center gap-2">
          <Calculator className="h-5 w-5 text-bronze" />
          <h3 className="font-serif text-xl font-semibold text-charcoal">
            Square Feet Quotation Estimator
          </h3>
        </div>
        <button
          type="button"
          onClick={() => setUseDirectSqft(!useDirectSqft)}
          className="text-xs font-medium text-bronze underline underline-offset-4 hover:text-charcoal"
        >
          {useDirectSqft ? 'Enter Width & Height' : 'Enter Direct Sq.ft'}
        </button>
      </div>

      <div className="mt-4 space-y-4">
        {!useDirectSqft ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div>
              <label className="mb-1 block text-[11px] font-medium text-charcoal/70">Width (Ft)</label>
              <input
                type="number"
                min="0"
                step="0.5"
                value={widthFeet}
                onChange={(e) => setWidthFeet(e.target.value)}
                className="input-luxury"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-medium text-charcoal/70">Width (In)</label>
              <input
                type="number"
                min="0"
                max="11"
                value={widthInches}
                onChange={(e) => setWidthInches(e.target.value)}
                className="input-luxury"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-medium text-charcoal/70">Height (Ft)</label>
              <input
                type="number"
                min="0"
                step="0.5"
                value={heightFeet}
                onChange={(e) => setHeightFeet(e.target.value)}
                className="input-luxury"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-medium text-charcoal/70">Height (In)</label>
              <input
                type="number"
                min="0"
                max="11"
                value={heightInches}
                onChange={(e) => setHeightInches(e.target.value)}
                className="input-luxury"
              />
            </div>
          </div>
        ) : (
          <div>
            <label className="mb-1 block text-xs font-medium text-charcoal/75">
              Approximate Total Area (Sq.ft.)
            </label>
            <input
              type="number"
              min="0"
              step="0.5"
              value={directSqft}
              onChange={(e) => setDirectSqft(e.target.value)}
              className="input-luxury"
            />
          </div>
        )}

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {product.materials?.length > 0 && (
            <div>
              <label className="mb-1 block text-[11px] font-medium text-charcoal/70">Material</label>
              <select
                value={materialPreference}
                onChange={(e) => setMaterialPreference(e.target.value)}
                className="input-luxury"
              >
                {product.materials.map((m) => (
                  <option key={m} value={m}>{m}</option>
                ))}
              </select>
            </div>
          )}

          {product.finishes?.length > 0 && (
            <div>
              <label className="mb-1 block text-[11px] font-medium text-charcoal/70">Finish</label>
              <select
                value={finishPreference}
                onChange={(e) => setFinishPreference(e.target.value)}
                className="input-luxury"
              >
                {product.finishes.map((f) => (
                  <option key={f} value={f}>{f}</option>
                ))}
              </select>
            </div>
          )}

          <div>
            <label className="mb-1 block text-[11px] font-medium text-charcoal/70">Quantity / Units</label>
            <input
              type="number"
              min="1"
              value={quantity}
              onChange={(e) => setQuantity(Math.max(1, Number(e.target.value) || 1))}
              className="input-luxury"
            />
          </div>
        </div>

        {/* Result Box */}
        <div className="rounded-xl bg-white p-4 shadow-sm border border-charcoal/8">
          <div className="flex items-center justify-between text-sm">
            <span className="text-charcoal/70">Calculated Area</span>
            <span className="font-semibold text-charcoal">{areaSqft} Sq.ft.</span>
          </div>
          <div className="mt-2 border-t border-charcoal/10 pt-2.5 text-xs text-bronze font-medium">
            Custom Quotation — Send your dimensions on WhatsApp for a tailored architectural quote.
          </div>
        </div>

        <p className="flex items-start gap-1.5 text-[11px] leading-relaxed text-charcoal/60">
          <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-champagne" />
          All displayed prices and calculations are indicative estimates. Final pricing will be confirmed after site measurement, design finalization, material selection and project evaluation.
        </p>

        <div className="flex flex-col gap-2.5 sm:flex-row">
          <button
            type="button"
            onClick={() => onAddToCart(buildCartPayload())}
            className="btn-primary flex-1"
          >
            <ShoppingBag className="h-4 w-4" />
            Add to Enquiry Cart
          </button>
          <button
            type="button"
            onClick={() => {
              const payload = buildCartPayload();
              const msg = buildProductWhatsAppMessage({
                product,
                areaSqft: payload.areaSqft,
                widthFeet: payload.widthFeet,
                heightFeet: payload.heightFeet,
                quantity: payload.quantity,
                material: payload.materialPreference,
                finish: payload.finishPreference,
                estimatedAmount: payload.estimatedAmount,
                currency,
              });
              const waUrl = buildWhatsAppUrl(company?.whatsapp, msg);
              if (!waUrl) {
                toast.error('Owner WhatsApp number is not configured yet. Please set it in Admin > Company Information.');
                return;
              }
              window.open(waUrl, '_blank', 'noopener,noreferrer');
            }}
            className="btn-accent flex-1"
          >
            <MessageCircle className="h-4 w-4" />
            Enquire on WhatsApp
          </button>
        </div>
      </div>
    </div>
  );
}
