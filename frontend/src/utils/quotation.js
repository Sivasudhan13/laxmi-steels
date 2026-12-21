/**
 * Calculates total square feet from feet + inches or direct sq.ft. input.
 */
export const calculateAreaSqft = ({
  widthFeet = 0,
  widthInches = 0,
  heightFeet = 0,
  heightInches = 0,
  directSqft = 0,
  useDirectSqft = false,
}) => {
  if (useDirectSqft) {
    return Math.max(0, Number(directSqft) || 0);
  }
  const totalWidth = (Number(widthFeet) || 0) + (Number(widthInches) || 0) / 12;
  const totalHeight = (Number(heightFeet) || 0) + (Number(heightInches) || 0) / 12;
  const area = totalWidth * totalHeight;
  return Number(area.toFixed(2));
};

/**
 * Computes indicative quotation breakdown for a product.
 */
export const calculateIndicativeQuotation = ({
  pricingConfig = {},
  areaSqft = 0,
  quantity = 1,
  includeInstallation = true,
}) => {
  const {
    method = 'sqft',
    pricePerSqft = 0,
    startingPrice = 0,
    minimumCharge = 0,
    additionalMaterialCharge = 0,
    designCharge = 0,
    installationCharge = 0,
    showPrice = true,
  } = pricingConfig;

  if (!showPrice || method === 'custom') {
    return {
      isCustomQuote: true,
      basePrice: 0,
      additionalMaterialCharge: 0,
      designCharge: 0,
      installationCharge: 0,
      total: 0,
    };
  }

  let basePrice = 0;
  if (method === 'sqft') {
    basePrice = (Number(areaSqft) || 0) * (Number(pricePerSqft) || 0) * (Number(quantity) || 1);
  } else if (method === 'quantity') {
    basePrice = (Number(startingPrice) || 0) * (Number(quantity) || 1);
  }

  if (minimumCharge > 0 && basePrice > 0 && basePrice < minimumCharge) {
    basePrice = minimumCharge;
  }

  const matCharge = Number(additionalMaterialCharge) || 0;
  const desCharge = Number(designCharge) || 0;
  const instCharge = includeInstallation ? Number(installationCharge) || 0 : 0;

  const total =
    basePrice > 0
      ? Math.round(basePrice + matCharge + desCharge + instCharge)
      : 0;

  return {
    isCustomQuote: false,
    basePrice: Math.round(basePrice),
    additionalMaterialCharge: matCharge,
    designCharge: desCharge,
    installationCharge: instCharge,
    total,
  };
};
