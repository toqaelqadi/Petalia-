// Values match the Express/Mongoose backend exactly (lowercase enums).
export const PRODUCT_CATEGORIES = [
  { value: 'flower', label: 'Flowers' },
  { value: 'bouquet', label: 'Ready Bouquet' },
  { value: 'gift', label: 'Gifts' },
];

export const PRODUCT_ART_OPTIONS = [
  { value: 'rose', label: 'Rose' },
  { value: 'peony', label: 'Peony' },
  { value: 'tulip', label: 'Tulip' },
  { value: 'sunflower', label: 'Sunflower' },
  { value: 'lavender', label: 'Lavender' },
  { value: 'daisy', label: 'Daisy' },
  { value: 'chocolate', label: 'Chocolate' },
  { value: 'giftbox', label: 'Gift box' },
  { value: 'candle', label: 'Candle' },
  { value: 'bear', label: 'Bear' },
  { value: 'card', label: 'Card' },
  { value: 'mug', label: 'Mug' },
];

export const PRODUCT_ART_DEFAULTS = {
  flower: { art: 'rose', tint: '#FFD6E4' },
  bouquet: { art: 'rose', tint: '#FFD6E4' },
  gift: { art: 'giftbox', tint: '#FFF0B8' },
};

export const ORDER_STATUSES = [
  { value: 'pending', label: 'Pending' },
  { value: 'confirmed', label: 'Confirmed' },
  { value: 'shipped', label: 'Shipped' },
  { value: 'delivered', label: 'Delivered' },
  { value: 'cancelled', label: 'Cancelled' },
];

export const CLIENT_STATUSES = ['Active', 'Blocked'];

// Same thresholds as the backend inventory endpoint (0 = out, 1-5 = low).
export const STOCK_STATUSES = ['In Stock', 'Low Stock', 'Out of Stock'];

export const categoryLabel = (value) => PRODUCT_CATEGORIES.find((item) => item.value === value)?.label ?? value;
export const orderStatusLabel = (value) => ORDER_STATUSES.find((item) => item.value === value)?.label ?? value;
