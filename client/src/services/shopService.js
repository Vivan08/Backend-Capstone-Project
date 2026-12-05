import api from './apiClient';

export const cartService = {
  get: () => api.get('/cart'),
  add: (productId, quantity = 1, variant = '') => api.post('/cart', { productId, quantity, variant }),
  update: (itemId, quantity) => api.put(`/cart/${itemId}`, { quantity }),
  remove: (itemId) => api.del(`/cart/${itemId}`),
  clear: () => api.del('/cart'),
};

export const wishlistService = {
  list: () => api.get('/wishlist'),
  ids: () => api.get('/wishlist/ids'),
  toggle: (productId) => api.post(`/wishlist/${productId}`),
};
