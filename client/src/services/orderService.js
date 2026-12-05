import api from './apiClient';

export const orderService = {
  create: (body) => api.post('/orders', body),
  mine: (page = 1) => api.get('/orders/mine', { page }),
  get: (id) => api.get(`/orders/${id}`),
  pay: (id, body) => api.post(`/orders/${id}/pay`, body),
  cancel: (id) => api.put(`/orders/${id}/cancel`),
};

export const adminService = {
  stats: () => api.get('/admin/stats'),
  orders: (params) => api.get('/admin/orders', params),
  updateOrderStatus: (id, status) => api.put(`/admin/orders/${id}/status`, { status }),
  users: (params) => api.get('/admin/users', params),
  toggleUser: (id) => api.put(`/admin/users/${id}/toggle-active`),
};
