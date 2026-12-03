const isNumber = (value) => String(value).trim() !== '' && Number.isFinite(Number(value));
const isWholeNumber = (value) => isNumber(value) && Number.isInteger(Number(value));
const isHttpUrl = (value) => {
  try {
    return ['http:', 'https:'].includes(new URL(value).protocol);
  } catch {
    return false;
  }
};

export const hasErrors = (errors) => Object.keys(errors).length > 0;

export function validateProductForm({ name, price, stock, imageUrl }) {
  const errors = {};
  if (!name.trim()) errors.name = 'Enter a product name.';
  if (!isNumber(price) || Number(price) < 0) errors.price = 'Enter a price of 0 EGP or more.';
  if (!isWholeNumber(stock) || Number(stock) < 0) errors.stock = 'Enter a whole stock quantity of 0 or more.';
  if (imageUrl.trim() && !isHttpUrl(imageUrl.trim())) errors.imageUrl = 'Enter a full image link starting with http:// or https://.';
  return errors;
}

export function validateAreaForm({ name, deliveryFee, estimatedDeliveryTime }) {
  const errors = {};
  if (!name.trim()) errors.name = 'Enter an area name.';
  if (!isNumber(deliveryFee) || Number(deliveryFee) < 0) errors.deliveryFee = 'Enter a delivery fee of 0 EGP or more.';
  if (!estimatedDeliveryTime.trim()) errors.estimatedDeliveryTime = 'Enter the estimated delivery time, for example 45-60 min.';
  return errors;
}
