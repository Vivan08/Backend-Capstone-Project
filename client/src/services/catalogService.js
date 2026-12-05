import api from './apiClient';

export const catalogService = {
  listProducts: (params) => api.get('/products', params),
  listBrands: () => api.get('/products/brands'),
  getProduct: (idOrSlug) => api.get(`/products/${idOrSlug}`),
  createProduct: (body) => api.post('/products', body),
  updateProduct: (id, body) => api.put(`/products/${id}`, body),
  deleteProduct: (id) => api.del(`/products/${id}`),

  listReviews: (productId) => api.get(`/products/${productId}/reviews`),
  saveReview: (productId, body) => api.post(`/products/${productId}/reviews`, body),
  deleteReview: (reviewId) => api.del(`/reviews/${reviewId}`),

  listCategories: () => api.get('/categories'),
  createCategory: (body) => api.post('/categories', body),
  updateCategory: (id, body) => api.put(`/categories/${id}`, body),
  deleteCategory: (id) => api.del(`/categories/${id}`),
};
