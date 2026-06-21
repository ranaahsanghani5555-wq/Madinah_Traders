import { api } from './client.js';

/** Generic REST resource client matching the standard API envelope. */
export function resource(path) {
  return {
    list: (params = {}) => api.get(`/${path}`, { params }).then((r) => r.data),
    get: (id) => api.get(`/${path}/${id}`).then((r) => r.data.data),
    create: (payload) => api.post(`/${path}`, payload).then((r) => r.data.data),
    update: (id, payload) => api.patch(`/${path}/${id}`, payload).then((r) => r.data.data),
    remove: (id) => api.delete(`/${path}/${id}`).then((r) => r.data.data),
  };
}

export const categoriesApi = resource('categories');
export const suppliersApi = resource('suppliers');
export const customersApi = resource('customers');
export const employeesApi = resource('employees');
export const productsApi = resource('products');

export const purchasesApi = resource('purchases');
export const salesApi = resource('sales');
export const distributionsApi = resource('distributions');
export const ordersApi = resource('orders');
export const paymentsApi = resource('payments');
export const expensesApi = resource('expenses');

export const ordersExtra = {
  convertToSale: (id, payload = {}) =>
    api.post(`/orders/${id}/convert-to-sale`, payload).then((r) => r.data.data),
};

export const servicesApi = resource('services');

export const returnsApi = {
  list: (params = {}) => api.get('/returns', { params }).then((r) => r.data),
  create: (payload) => api.post('/returns', payload).then((r) => r.data.data),
};

export const contactsApi = {
  list: (params = {}) => api.get('/contacts', { params }).then((r) => r.data),
  create: (payload) => api.post('/contacts', payload).then((r) => r.data.data),
  updateStatus: (id, status) => api.patch(`/contacts/${id}`, { status }).then((r) => r.data.data),
};

export const notificationsApi = {
  list: (params = {}) => api.get('/notifications', { params }).then((r) => r.data),
  markRead: (id) => api.patch(`/notifications/${id}/read`).then((r) => r.data.data),
  markAllRead: () => api.patch('/notifications/read-all').then((r) => r.data.data),
};

export const settingsApi = {
  get: () => api.get('/settings').then((r) => r.data.data),
  getPublic: () => api.get('/settings/public').then((r) => r.data.data),
  update: (payload) => api.patch('/settings', payload).then((r) => r.data.data),
};

export const importApi = {
  products: (rows) => api.post('/products/import', { rows }).then((r) => r.data.data),
  customers: (rows) => api.post('/customers/import', { rows }).then((r) => r.data.data),
};

export const auditApi = {
  list: (params = {}) => api.get('/audit-logs', { params }).then((r) => r.data),
};

export const reportsApi = {
  get: (type, params = {}) => api.get(`/reports/${type}`, { params }).then((r) => r.data.data),
  statement: (params = {}) => api.get('/reports/statement', { params }).then((r) => r.data.data),
  adminDashboard: () => api.get('/reports/dashboard').then((r) => r.data.data),
  myDashboard: () => api.get('/reports/my-dashboard').then((r) => r.data.data),
  downloadCSV: async (type, params = {}) => {
    const res = await api.get(`/reports/${type}`, { params: { ...params, format: 'csv' }, responseType: 'blob' });
    const url = window.URL.createObjectURL(new Blob([res.data]));
    const a = document.createElement('a');
    a.href = url;
    a.download = `${type}-report.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.URL.revokeObjectURL(url);
  },
};

export const attendanceApi = {
  checkIn: () => api.post('/attendance/check-in').then((r) => r.data.data),
  checkOut: () => api.post('/attendance/check-out').then((r) => r.data.data),
  me: (params = {}) => api.get('/attendance/me', { params }).then((r) => r.data.data),
  list: (params = {}) => api.get('/attendance', { params }).then((r) => r.data),
  upsert: (payload) => api.patch('/attendance', payload).then((r) => r.data.data),
};

export const approvalsApi = {
  queue: (params = {}) => api.get('/approvals', { params }).then((r) => r.data),
  approve: (model, id) => api.patch(`/approvals/${model}/${id}/approve`).then((r) => r.data.data),
  reject: (model, id, reason) =>
    api.patch(`/approvals/${model}/${id}/reject`, { reason }).then((r) => r.data.data),
};

export const stockApi = {
  list: (params = {}) => api.get('/stock', { params }).then((r) => r.data),
  movements: (productId) => api.get(`/stock/${productId}/movements`).then((r) => r.data.data),
  adjust: (payload) => api.post('/stock/adjust', payload).then((r) => r.data.data),
};

/** Multipart create/update for products (image gallery). */
export const productsUpload = {
  create: (formData) =>
    api.post('/products', formData, { headers: { 'Content-Type': 'multipart/form-data' } }).then((r) => r.data.data),
  update: (id, formData) =>
    api.patch(`/products/${id}`, formData, { headers: { 'Content-Type': 'multipart/form-data' } }).then((r) => r.data.data),
};
