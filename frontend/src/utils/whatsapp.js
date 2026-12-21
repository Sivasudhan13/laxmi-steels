export const buildWhatsAppUrl = (whatsappNumber, message) => {
  const cleanNumber = (whatsappNumber || '').replace(/[^\d]/g, '');
  if (!cleanNumber) return null;
  return `https://wa.me/${cleanNumber}?text=${encodeURIComponent(message)}`;
};

export const buildProductWhatsAppMessage = ({
  product,
  areaSqft = 0,
  widthFeet = 0,
  heightFeet = 0,
  quantity = 1,
  material = '',
  finish = '',
  estimatedAmount = 0,
  currency = '₹',
}) => {
  const lines = [
    `*PRODUCT ENQUIRY – LEXMI STEELS*`,
    `Product: ${product.name}`,
    product.sku ? `SKU: ${product.sku}` : null,
    product.category?.name ? `Category: ${product.category.name}` : null,
    product.designType ? `Design Type: ${product.designType}` : null,
    material || product.materials?.[0]
      ? `Material: ${material || product.materials.join(', ')}`
      : null,
    finish || product.finishes?.[0]
      ? `Finish: ${finish || product.finishes.join(', ')}`
      : null,
    widthFeet > 0 && heightFeet > 0 ? `Dimensions: ${widthFeet} ft × ${heightFeet} ft` : null,
    areaSqft > 0 ? `Area: ${areaSqft} Sq.ft` : null,
    quantity > 1 ? `Quantity: ${quantity}` : null,
    typeof window !== 'undefined' && product.slug
      ? `Link: ${window.location.origin}/products/${product.slug}`
      : null,
  ].filter(Boolean);

  return lines.join('\n');
};

export const buildCartWhatsAppMessage = ({ items, totalAreaSqft, totalEstimatedAmount, currency = '₹' }) => {
  const itemLines = items.map((item, idx) => {
    const parts = [
      `${idx + 1}. *${item.productSnapshot?.name}*`,
      item.productSnapshot?.sku ? `SKU: ${item.productSnapshot.sku}` : null,
      item.areaSqft > 0 ? `Area: ${item.areaSqft} sq.ft` : null,
      `Qty: ${item.quantity || 1}`,
      item.materialPreference ? `Material: ${item.materialPreference}` : null,
      item.finishPreference ? `Finish: ${item.finishPreference}` : null,
      item.notes ? `Notes: ${item.notes}` : null,
    ].filter(Boolean);
    return parts.join(' | ');
  });

  return [
    `*ENQUIRY CART – LEXMI STEELS*`,
    `\n${itemLines.join('\n')}`,
    totalAreaSqft > 0 ? `\nTotal Area: ${totalAreaSqft.toFixed(2)} Sq.ft` : null,
  ]
    .filter(Boolean)
    .join('\n');
};
