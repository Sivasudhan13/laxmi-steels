import { useEffect, useState, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  ZoomIn,
  Upload,
  X,
  Wrench,
  ShieldCheck,
  MessageCircle,
} from 'lucide-react';
import toast from 'react-hot-toast';
import api, { resolveAssetUrl } from '../../services/api';
import { useCart } from '../../context/CartContext';
import { useSite } from '../../context/SiteContext';
import { formatCurrency } from '../../utils/format';
import QuotationCalculator from '../../components/QuotationCalculator';
import ProductCard from '../../components/ProductCard';

export default function ProductDetailPage() {
  const { slug } = useParams();
  const { addItem } = useCart();
  const { company } = useSite();
  const currency = company?.quotationDefaults?.currencySymbol || '₹';

  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeImage, setActiveImage] = useState(0);
  const [zoomOpen, setZoomOpen] = useState(false);

  const enquiryFormRef = useRef(null);
  const [enquiryForm, setEnquiryForm] = useState({
    name: '',
    phone: '',
    whatsapp: '',
    email: '',
    widthFeet: '',
    heightFeet: '',
    areaSqft: '',
    materialPreference: '',
    finishPreference: '',
    installationLocation: '',
    address: '',
    additionalRequirements: '',
  });
  const [refImage, setRefImage] = useState(null);
  const [uploadingRef, setUploadingRef] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submittedId, setSubmittedId] = useState('');
  const [submittedWaUrl, setSubmittedWaUrl] = useState('');

  useEffect(() => {
    const loadProduct = async () => {
      setLoading(true);
      setActiveImage(0);
      setSubmittedId('');
      try {
        const res = await api.get(`/products/${slug}`);
        const p = res.data.data;
        setProduct(p);
        setRelated(res.data.related || []);
        setEnquiryForm((prev) => ({
          ...prev,
          materialPreference: p.materials?.[0] || '',
          finishPreference: p.finishes?.[0] || '',
        }));
      } catch (err) {
        toast.error(err.message);
      } finally {
        setLoading(false);
      }
    };
    loadProduct();
  }, [slug]);

  const handleEnquireWithDimensions = (payload) => {
    setEnquiryForm((prev) => ({
      ...prev,
      widthFeet: payload.widthFeet || '',
      heightFeet: payload.heightFeet || '',
      areaSqft: payload.areaSqft || '',
      materialPreference: payload.materialPreference || prev.materialPreference,
      finishPreference: payload.finishPreference || prev.finishPreference,
    }));
    enquiryFormRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleReferenceUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingRef(true);
    try {
      const fd = new FormData();
      fd.append('image', file);
      const res = await api.post('/upload/reference', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setRefImage(res.data.data);
      toast.success('Reference image uploaded');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setUploadingRef(false);
    }
  };

  const handleSingleEnquirySubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const area = Number(enquiryForm.areaSqft) || 0;
      const rate = product.pricingConfig?.pricePerSqft || 0;
      const est = product.pricingConfig?.showPrice && area > 0 && rate > 0 ? area * rate : 0;

      const res = await api.post('/enquiries', {
        enquiryType: 'single',
        customer: {
          name: enquiryForm.name,
          phone: enquiryForm.phone,
          whatsapp: enquiryForm.whatsapp || enquiryForm.phone,
          email: enquiryForm.email,
          address: enquiryForm.address,
          installationLocation: enquiryForm.installationLocation,
        },
        items: [
          {
            product: product._id,
            productSnapshot: {
              name: product.name,
              slug: product.slug,
              sku: product.sku,
              categoryName: product.category?.name || '',
              image: product.images?.[0]?.url || '',
              pricingMethod: product.pricingConfig?.method || 'sqft',
              pricePerSqft: rate,
              startingPrice: product.pricingConfig?.startingPrice || 0,
            },
            widthFeet: Number(enquiryForm.widthFeet) || 0,
            heightFeet: Number(enquiryForm.heightFeet) || 0,
            areaSqft: area,
            quantity: 1,
            materialPreference: enquiryForm.materialPreference,
            finishPreference: enquiryForm.finishPreference,
            estimatedAmount: est,
          },
        ],
        referenceImage: refImage || undefined,
        additionalRequirements: enquiryForm.additionalRequirements,
      });

      setSubmittedId(res.data.data.enquiryId);
      setSubmittedWaUrl(res.data.data.whatsappUrl || '');
      if (res.data.data.whatsappUrl) {
        window.open(res.data.data.whatsappUrl, '_blank', 'noopener,noreferrer');
      }
      toast.success('Product enquiry submitted!');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="h-96 animate-pulse rounded-2xl bg-beige/60" />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <h1 className="font-serif text-3xl text-charcoal">Product Not Found</h1>
        <Link to="/products" className="btn-primary mt-6">
          Back to Catalogue
        </Link>
      </div>
    );
  }

  const images = product.images?.length ? product.images : [];
  const mainImgUrl = resolveAssetUrl(images[activeImage]?.url);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <Link
        to="/products"
        className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-bronze hover:text-charcoal"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> Back to Catalogue
      </Link>

      <div className="mt-6 grid grid-cols-1 gap-10 lg:grid-cols-12">
        {/* Left: Gallery */}
        <div className="lg:col-span-6 space-y-4">
          <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-charcoal/10 bg-beige">
            {mainImgUrl ? (
              <>
                <img
                  src={mainImgUrl}
                  alt={images[activeImage]?.alt || product.name}
                  className="h-full w-full object-cover"
                />
                <button
                  type="button"
                  onClick={() => setZoomOpen(true)}
                  className="absolute bottom-3 right-3 flex items-center gap-1.5 rounded-lg bg-charcoal/80 px-3 py-1.5 text-xs text-ivory backdrop-blur-sm hover:bg-charcoal"
                >
                  <ZoomIn className="h-3.5 w-3.5" /> Zoom
                </button>
              </>
            ) : (
              <div className="flex h-full items-center justify-center text-sm text-charcoal/40">
                No Image Available
              </div>
            )}
          </div>

          {images.length > 1 && (
            <div className="flex gap-3 overflow-x-auto pb-1">
              {images.map((img, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setActiveImage(idx)}
                  className={`h-20 w-24 shrink-0 overflow-hidden rounded-lg border-2 transition-all ${
                    activeImage === idx ? 'border-champagne' : 'border-transparent opacity-70 hover:opacity-100'
                  }`}
                >
                  <img
                    src={resolveAssetUrl(img.url)}
                    alt={img.alt || product.name}
                    className="h-full w-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}

          {/* Specs & Details */}
          <div className="card-luxury p-6 space-y-5">
            <div>
              <h3 className="font-serif text-xl font-semibold text-charcoal">
                Architectural Specifications
              </h3>
              {product.specifications?.length > 0 ? (
                <dl className="mt-3 divide-y divide-charcoal/10 text-sm">
                  {product.specifications.map((spec, i) => (
                    <div key={i} className="flex justify-between py-2.5 gap-4">
                      <dt className="text-charcoal/65">{spec.label}</dt>
                      <dd className="font-medium text-charcoal text-right">{spec.value}</dd>
                    </div>
                  ))}
                </dl>
              ) : (
                <p className="mt-2 text-xs text-charcoal/60">
                  Custom-engineered to project architectural drawings.
                </p>
              )}
            </div>

            {product.suitableApplications?.length > 0 && (
              <div>
                <h4 className="text-xs font-semibold uppercase tracking-wider text-bronze">
                  Suitable Applications
                </h4>
                <div className="mt-2 flex flex-wrap gap-2">
                  {product.suitableApplications.map((app) => (
                    <span key={app} className="rounded-md bg-beige px-2.5 py-1 text-xs text-charcoal">
                      {app}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 gap-4 border-t border-charcoal/10 pt-4 sm:grid-cols-2">
              {product.installationInfo && (
                <div>
                  <h4 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-bronze">
                    <Wrench className="h-3.5 w-3.5" /> Installation
                  </h4>
                  <p className="mt-1 text-xs leading-relaxed text-charcoal/70">
                    {product.installationInfo}
                  </p>
                </div>
              )}
              {product.maintenanceInfo && (
                <div>
                  <h4 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-bronze">
                    <ShieldCheck className="h-3.5 w-3.5" /> Maintenance
                  </h4>
                  <p className="mt-1 text-xs leading-relaxed text-charcoal/70">
                    {product.maintenanceInfo}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right: Info, Sq.ft Calculator, Enquiry */}
        <div className="lg:col-span-6 space-y-6">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs uppercase tracking-widest text-bronze">
              <span>{product.category?.name}</span>
              <span>•</span>
              <span>SKU: {product.sku}</span>
            </div>
            <h1 className="mt-2 font-serif text-3xl font-semibold text-charcoal sm:text-4xl">
              {product.name}
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-charcoal/80">
              {product.description}
            </p>

            <div className="mt-4 flex flex-wrap items-center gap-4 border-y border-charcoal/10 py-3.5">
              <span className="text-sm font-semibold text-bronze">
                Bespoke Quotation Upon Measurement
              </span>
              {product.availability && (
                <span className="rounded-full bg-beige px-3 py-1 text-xs text-charcoal">
                  {product.availability}
                </span>
              )}
            </div>
          </div>

          <QuotationCalculator product={product} onAddToCart={addItem} />

          {/* Direct WhatsApp Product Enquiry */}
          <div ref={enquiryFormRef} className="card-luxury p-6">
            <h3 className="font-serif text-2xl font-semibold text-charcoal">
              Direct WhatsApp Enquiry
            </h3>
            <p className="mt-1 text-xs text-charcoal/70">
              No forms needed — click below to send this product&apos;s details directly to our owner on WhatsApp. We will call or message you back on WhatsApp.
            </p>
            <button
              type="button"
              onClick={() => {
                const msg = [
                  `*PRODUCT ENQUIRY – LEXMI STEELS*`,
                  `Product: ${product.name}`,
                  product.sku ? `SKU: ${product.sku}` : null,
                  product.category?.name ? `Category: ${product.category.name}` : null,
                  product.materials?.length ? `Materials: ${product.materials.join(', ')}` : null,
                  `Link: ${window.location.href}`,
                ]
                  .filter(Boolean)
                  .join('\n');
                const cleanWa = (company?.whatsapp || '').replace(/[^\d]/g, '');
                if (!cleanWa) {
                  toast.error('Owner WhatsApp number is not configured yet. Please set it in Admin > Company Information.');
                  return;
                }
                window.open(`https://wa.me/${cleanWa}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener,noreferrer');
              }}
              className="btn-accent mt-4 w-full py-3"
            >
              <MessageCircle className="h-4 w-4" />
              Send Product Details on WhatsApp
            </button>
          </div>
        </div>
      </div>

      {/* Related Products */}
      {related.length > 0 && (
        <section className="mt-16 border-t border-charcoal/10 pt-12">
          <h2 className="font-serif text-3xl font-semibold text-charcoal">Related Designs</h2>
          <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((p) => (
              <ProductCard key={p._id} product={p} />
            ))}
          </div>
        </section>
      )}

      {/* Zoom Modal */}
      {zoomOpen && mainImgUrl && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-charcoal/85 p-4 backdrop-blur-sm"
          onClick={() => setZoomOpen(false)}
        >
          <button
            type="button"
            onClick={() => setZoomOpen(false)}
            className="absolute right-5 top-5 rounded-full bg-white/15 p-2 text-white hover:bg-white/25"
          >
            <X className="h-6 w-6" />
          </button>
          <img
            src={mainImgUrl}
            alt={product.name}
            className="max-h-[90vh] max-w-[92vw] rounded-xl object-contain"
          />
        </div>
      )}
    </div>
  );
}
