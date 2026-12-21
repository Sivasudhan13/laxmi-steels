import { Link } from 'react-router-dom';
import { Eye, ShoppingBag, MessageCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import { resolveAssetUrl } from '../services/api';
import { formatCurrency } from '../utils/format';
import { buildWhatsAppUrl, buildProductWhatsAppMessage } from '../utils/whatsapp';
import { useCart } from '../context/CartContext';
import { useSite } from '../context/SiteContext';

export default function ProductCard({ product }) {
  const { addItem } = useCart();
  const { company } = useSite();
  const currency = company?.quotationDefaults?.currencySymbol || '₹';

  const primaryImage = resolveAssetUrl(product.images?.[0]?.url);
  const showPrice = product.pricingConfig?.showPrice !== false;
  const pricePerSqft = product.pricingConfig?.pricePerSqft;
  const startingPrice = product.pricingConfig?.startingPrice;

  const handleAddToCart = () => {
    addItem({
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
      widthFeet: 0,
      widthInches: 0,
      heightFeet: 0,
      heightInches: 0,
      areaSqft: 0,
      quantity: 1,
      materialPreference: product.materials?.[0] || '',
      finishPreference: product.finishes?.[0] || '',
      colorPreference: product.colorOptions?.[0] || '',
      notes: '',
      estimatedAmount: 0,
      pricingConfig: product.pricingConfig,
    });
  };

  const handleDirectWhatsAppEnquiry = () => {
    const message = buildProductWhatsAppMessage({ product, currency });
    const waUrl = buildWhatsAppUrl(company?.whatsapp, message);
    if (!waUrl) {
      toast.error('Owner WhatsApp number is not configured yet. Please set it in Admin > Company Information.');
      return;
    }
    window.open(waUrl, '_blank', 'noopener,noreferrer');
  };

  return (
    <article className="card-luxury group flex flex-col overflow-hidden hover:-translate-y-1 hover:shadow-luxury">
      <Link to={`/products/${product.slug}`} className="relative aspect-[4/3] overflow-hidden bg-beige">
        {primaryImage ? (
          <img
            src={primaryImage}
            alt={product.images?.[0]?.alt || product.name}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-xs uppercase tracking-widest text-charcoal/40">
            No Image
          </div>
        )}

        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          {product.isFeatured && (
            <span className="rounded-md bg-charcoal/90 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-champagne">
              Featured
            </span>
          )}
          {product.isNewArrival && (
            <span className="rounded-md bg-champagne px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-white">
              New
            </span>
          )}
        </div>
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between gap-2 text-[11px] uppercase tracking-wider text-bronze">
          <span className="truncate">{product.category?.name || 'Architectural Steel'}</span>
          {product.designType && (
            <span className="shrink-0 text-charcoal/50">{product.designType}</span>
          )}
        </div>

        <Link to={`/products/${product.slug}`} className="mt-2 block">
          <h3 className="font-serif text-xl font-semibold leading-snug text-charcoal transition-colors group-hover:text-bronze line-clamp-2">
            {product.name}
          </h3>
        </Link>

        <p className="mt-2 text-xs leading-relaxed text-charcoal/70 line-clamp-2">
          {product.shortDescription}
        </p>

        {product.materials?.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {product.materials.slice(0, 2).map((mat) => (
              <span
                key={mat}
                className="rounded bg-beige/80 px-2 py-0.5 text-[11px] text-charcoal/80"
              >
                {mat}
              </span>
            ))}
          </div>
        )}

        <div className="mt-auto pt-4">
          <div className="mb-3 flex items-baseline justify-between border-t border-charcoal/10 pt-3">
            <div>
              <span className="text-xs font-medium text-bronze">
                {product.availability || 'Custom Quotation'}
              </span>
            </div>

            <Link
              to={`/products/${product.slug}`}
              className="inline-flex items-center gap-1 text-xs font-medium text-charcoal/75 hover:text-bronze"
            >
              <Eye className="h-3.5 w-3.5" />
              Details
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={handleAddToCart}
              className="flex items-center justify-center gap-1.5 rounded-lg border border-charcoal/20 bg-ivory px-3 py-2 text-xs font-medium text-charcoal transition-colors hover:bg-charcoal hover:text-ivory"
            >
              <ShoppingBag className="h-3.5 w-3.5" />
              Add to Cart
            </button>
            <button
              type="button"
              onClick={handleDirectWhatsAppEnquiry}
              className="flex items-center justify-center gap-1.5 rounded-lg bg-champagne px-3 py-2 text-xs font-medium text-white transition-colors hover:bg-bronze"
            >
              <MessageCircle className="h-3.5 w-3.5" />
              Enquire
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
