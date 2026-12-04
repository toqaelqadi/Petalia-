import { formatMonth } from './format';

// Order shape from the backend: _id, orderNumber, client (populated object or null),
// items [{ product, name, quantity, unitPrice }], deliveryArea (populated or null),
// deliveryFee, total, status, shippingAddress, createdAt.

export function getStockStatus(stock) {
  if (stock === 0) return 'Out of Stock';
  if (stock <= 5) return 'Low Stock';
  return 'In Stock';
}

export function getClientStatus(client) {
  return client.isBlocked ? 'Blocked' : 'Active';
}

export function getOrderSubtotal(order) {
  return order.items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0);
}

export function getAreaName(order) {
  return order.deliveryArea?.name ?? 'Unknown area';
}

// The backend counts revenue from delivered orders only.
const isRevenueOrder = (order) => order.status === 'delivered';
const isRequestedOrder = (order) => order.status !== 'cancelled';

export function sortOrdersNewestFirst(orders) {
  return [...orders].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

export function getClientOrders(clientId, orders) {
  return sortOrdersNewestFirst(orders.filter((order) => order.client?._id === clientId));
}

export function getClientStats(clientId, orders) {
  const clientOrders = getClientOrders(clientId, orders);
  return {
    orderCount: clientOrders.length,
    totalSpent: clientOrders.filter(isRevenueOrder).reduce((sum, order) => sum + order.total, 0),
    lastOrderDate: clientOrders[0]?.createdAt ?? null,
  };
}

// The last six calendar months, ending with the current one.
function getRecentMonthKeys(count = 6) {
  const now = new Date();
  return Array.from({ length: count }, (_, index) => {
    const date = new Date(now.getFullYear(), now.getMonth() - (count - 1 - index), 1);
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
  });
}

function getMonthKey(isoDate) {
  const date = new Date(isoDate);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
}

export function getRevenueByMonth(orders) {
  return getRecentMonthKeys().map((monthKey) => ({
    label: formatMonth(monthKey),
    value: orders
      .filter((order) => isRevenueOrder(order) && getMonthKey(order.createdAt) === monthKey)
      .reduce((sum, order) => sum + order.total, 0),
  }));
}

export function getOrdersByMonth(orders) {
  return getRecentMonthKeys().map((monthKey) => ({
    label: formatMonth(monthKey),
    value: orders.filter((order) => getMonthKey(order.createdAt) === monthKey).length,
  }));
}

export function getBestSellingProducts(orders, limit = 5) {
  const totals = new Map();
  orders.filter(isRequestedOrder).forEach((order) => {
    order.items.forEach((item) => {
      const current = totals.get(item.product) ?? { productId: item.product, name: item.name, quantity: 0 };
      current.quantity += item.quantity;
      totals.set(item.product, current);
    });
  });
  return [...totals.values()].sort((a, b) => b.quantity - a.quantity).slice(0, limit);
}

export function getRequestedAreas(orders) {
  const counts = new Map();
  orders.filter(isRequestedOrder).forEach((order) => {
    const name = getAreaName(order);
    counts.set(name, (counts.get(name) ?? 0) + 1);
  });
  return [...counts.entries()]
    .map(([label, value]) => ({ label, value }))
    .sort((a, b) => b.value - a.value);
}
