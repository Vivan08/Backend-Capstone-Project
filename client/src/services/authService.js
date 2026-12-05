import api from './apiClient';

export const authService = {
  register: (body) => api.post('/auth/register', body),
  login: (body) => api.post('/auth/login', body),
  logout: () => api.post('/auth/logout'),
  me: () => api.get('/auth/me'),
  updateProfile: (body) => api.put('/auth/profile', body),
  changePassword: (body) => api.put('/auth/change-password', body),
  forgotPassword: (email) => api.post('/auth/forgot-password', { email }),
  resetPassword: (token, password) => api.post(`/auth/reset-password/${token}`, { password }),
  addAddress: (body) => api.post('/auth/addresses', body),
  updateAddress: (id, body) => api.put(`/auth/addresses/${id}`, body),
  deleteAddress: (id) => api.del(`/auth/addresses/${id}`),
};
