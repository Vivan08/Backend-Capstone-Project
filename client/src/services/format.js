export const inr = (n) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n || 0);

export const formatDate = (d, withTime = false) =>
  new Date(d).toLocaleString('en-IN', withTime
    ? { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }
    : { day: 'numeric', month: 'short', year: 'numeric' });

export const discountPct = (price, mrp) => (mrp > price ? Math.round(((mrp - price) / mrp) * 100) : 0);

// Display-only mirror of the server pricing rules; the server always recalculates the real totals.
export const FREE_SHIPPING_ABOVE = 5000;
export const calcTotals = (itemsPrice) => {
  const shippingPrice = itemsPrice === 0 || itemsPrice >= FREE_SHIPPING_ABOVE ? 0 : 99;
  const taxPrice = Math.round(itemsPrice * 0.18);
  return { itemsPrice, shippingPrice, taxPrice, totalPrice: itemsPrice + shippingPrice + taxPrice };
};

export const ORDER_STEPS = ['Placed', 'Confirmed', 'Shipped', 'Delivered'];
export const ORDER_STATUSES = [...ORDER_STEPS, 'Cancelled'];
export const NEXT_STATUS = { Placed: ['Confirmed', 'Cancelled'], Confirmed: ['Shipped', 'Cancelled'], Shipped: ['Delivered'], Delivered: [], Cancelled: [] };
