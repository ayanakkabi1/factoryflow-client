import api from './axios';

export const dashboardService = { get: () => api.get('/dashboard') };
export const materialsService = {
  list: (params) => api.get('/materials', { params }),
  get: (id) => api.get(`/materials/${id}`),
  create: (payload) => api.post('/materials', payload),
  update: (id, payload) => api.put(`/materials/${id}`, payload),
  addStock: (id, payload) => api.post(`/materials/${id}/stock`, payload),
  movements: (id) => api.get(`/materials/${id}/movements`),
};
export const productsService = {
  list: (params) => api.get('/products', { params }),
  get: (id) => api.get(`/products/${id}`),
  create: (payload) => api.post('/products', payload),
  update: (id, payload) => api.put(`/products/${id}`, payload),
};
export const operatorsService = { list: (params) => api.get('/operators', { params }) };
export const ordersService = {
  list: (params) => api.get('/orders', { params }),
  mine: (params) => api.get('/orders/my', { params }),
  get: (id) => api.get(`/orders/${id}`),
  create: (payload) => api.post('/orders', payload),
  update: (id, payload) => api.put(`/orders/${id}`, payload),
  cancel: (id) => api.patch(`/orders/${id}/cancel`),
  start: (id) => api.patch(`/orders/${id}/start`),
  finish: (id) => api.patch(`/orders/${id}/finish`),
};
