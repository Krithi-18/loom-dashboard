import axios from 'axios';

const API_BASE = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE,
  headers: { 'Content-Type': 'application/json' }
});

// Attach token to requests
api.interceptors.request.use(config => {
  const isManufacturerRoute = config.url?.includes('/manufacturer') ||
    config.url?.includes('/raw-materials') ||
    config.url?.includes('/manufacturing-raw-materials') ||
    config.url?.includes('/production') ||
    config.url?.includes('/finished-products') ||
    config.url?.includes('/bill-of-materials') ||
    config.url?.includes('/manufacturing-history') ||
    config.url?.includes('/manufacturing');

  if (isManufacturerRoute) {
    const manufacturerToken = localStorage.getItem('manufacturerToken');
    if (manufacturerToken) {
      config.headers['Authorization'] = `Bearer ${manufacturerToken}`;
    }
  } else {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers['x-auth-token'] = token;
    }
  }

  return config;
});

// Auth
export const authAPI = {
  login: (email, password) => api.post('/auth/login', { email, password }),
  me: () => api.get('/auth/me')
};

// Settings
export const settingsAPI = {
  get: () => api.get('/settings'),
  update: (data) => api.put('/settings', data)
};

// Parts
export const partsAPI = {
  list: (q) => api.get('/parts', { params: { q } }),
  get: (id) => api.get(`/parts/${id}`),
  create: (data) => api.post('/parts', data),
  update: (id, data) => api.put(`/parts/${id}`, data),
  delete: (id) => api.delete(`/parts/${id}`)
};

// Machines
export const machinesAPI = {
  list: () => api.get('/machines'),
  get: (id) => api.get(`/machines/${id}`),
  create: (data) => api.post('/machines', data),
  update: (id, data) => api.put(`/machines/${id}`, data),
  delete: (id) => api.delete(`/machines/${id}`)
};

// Inventory
export const inventoryAPI = {
  issueForManufacturing: (data) => api.post('/inventory/issue-for-manufacturing', data)
};

// Suppliers
export const suppliersAPI = {
  list: () => api.get('/suppliers'),
  create: (data) => api.post('/suppliers', data),
  update: (id, data) => api.put(`/suppliers/${id}`, data),
  delete: (id) => api.delete(`/suppliers/${id}`)
};

// Purchases
export const purchasesAPI = {
  list: () => api.get('/purchases'),
  create: (data) => api.post('/purchases', data),
  return: (data) => api.post('/purchases/return', data)
};

// Customers
export const customersAPI = {
  list: () => api.get('/customers'),
  create: (data) => api.post('/customers', data),
  update: (id, data) => api.put(`/customers/${id}`, data),
  invoices: (id) => api.get(`/customers/${id}/invoices`)
};

// Invoices
export const invoicesAPI = {
  list: () => api.get('/invoices'),
  get: (id) => api.get(`/invoices/${id}`),
  create: (data) => api.post('/invoices', data)
};

// Reports
export const reportsAPI = {
  dailySales: () => api.get('/reports/sales/daily'),
  monthlySales: () => api.get('/reports/sales/monthly'),
  partsSales: () => api.get('/reports/sales/parts'),
  currentStock: () => api.get('/reports/inventory/current'),
  lowStock: () => api.get('/reports/inventory/low')
};

// Employees
export const employeesAPI = {
  list: () => api.get('/employees'),
  create: (data) => api.post('/employees', data),
  update: (id, data) => api.put(`/employees/${id}`, data),
  remove: (id) => api.delete(`/employees/${id}`),
  addAttendance: (id, entry) => api.post(`/employees/${id}/attendance`, entry)
};

// Sales Returns
export const returnsAPI = {
  list: () => api.get('/returns'),
  get: (id) => api.get(`/returns/${id}`),
  create: (data) => api.post('/returns', data),
  approve: (id) => api.put(`/returns/${id}/approve`),
  reject: (id, notes) => api.put(`/returns/${id}/reject`, { notes }),
  delete: (id) => api.delete(`/returns/${id}`)
};

// Purchase Returns
export const purchaseReturnsAPI = {
  list: () => api.get('/purchase-returns'),
  get: (id) => api.get(`/purchase-returns/${id}`),
  create: (data) => api.post('/purchase-returns', data),
  approve: (id) => api.put(`/purchase-returns/${id}/approve`),
  reject: (id, notes) => api.put(`/purchase-returns/${id}/reject`, { notes }),
  delete: (id) => api.delete(`/purchase-returns/${id}`)
};

// Sales - Track spare parts sold
export const salesAPI = {
  recordSale: (data) => api.post('/sales/record', data),
  listRecords: () => api.get('/sales/records'),
  getRecord: (id) => api.get(`/sales/records/${id}`),
  updateRecord: (id, data) => api.put(`/sales/records/${id}`, data),
  deleteRecord: (id) => api.delete(`/sales/records/${id}`),
  getStats: () => api.get('/sales/stats'),
  getByDateRange: (startDate, endDate) => api.get('/sales/by-date', { params: { startDate, endDate } })
};

// Manufacturer Auth
export const manufacturerAuthAPI = {
  login: (manufacturerId, password) => api.post('/manufacturer/auth/login', { manufacturerId, password }),
  register: (data) => api.post('/manufacturer/auth/register', data),
  verify: () => api.get('/manufacturer/auth/verify'),
  logout: () => api.post('/manufacturer/auth/logout')
};

// Raw Materials
export const rawMaterialsAPI = {
  getAll: () => api.get('/raw-materials'),
  list: () => api.get('/raw-materials'),
  available: () => api.get('/raw-materials/available'),
  lowStock: () => api.get('/raw-materials/low-stock'),
  get: (id) => api.get(`/raw-materials/${id}`),
  create: (data) => api.post('/raw-materials', data),
  update: (id, data) => api.put(`/raw-materials/${id}`, data),
  request: (id, quantity) => api.post(`/raw-materials/${id}/request`, { quantityRequested: quantity }),
  delete: (id) => api.delete(`/raw-materials/${id}`)
};

// Manufacturing Raw Materials (issued from inventory)
export const manufacturingRawMaterialsAPI = {
  list: () => api.get('/manufacturing-raw-materials'),
  available: () => api.get('/manufacturing-raw-materials/available'),
  lowStock: () => api.get('/manufacturing-raw-materials/low-stock'),
  request: (id, quantity) => api.post(`/manufacturing-raw-materials/${id}/request`, { quantityRequested: quantity })
};

// Finished Products
export const finishedProductsAPI = {
  list: () => api.get('/finished-products'),
  get: (id) => api.get(`/finished-products/${id}`),
  create: (data) => api.post('/finished-products', data),
  update: (id, data) => api.put(`/finished-products/${id}`, data),
  delete: (id) => api.delete(`/finished-products/${id}`)
};

// Production
export const productionAPI = {
  // Dashboard metrics
  getDashboardMetrics: () => api.get('/production/dashboard/metrics'),
  getRawMaterials: (params) => api.get('/production/raw-materials', { params }),

  // Production operations
  list: (status) => api.get('/production', { params: { status } }),
  availableProducts: () => api.get('/production/products/available'),
  get: (id) => api.get(`/production/${id}`),
  start: (data) => api.post('/production/start', data),
  complete: (id, quantityProduced) => api.put(`/production/${id}/complete`, { quantityProduced }),
  cancel: (id, restoreMaterials) => api.put(`/production/${id}/cancel`, { restoreMaterials }),

  // Statistics
  getStats: (params) => api.get('/production/stats/summary', { params }),

  // Simplified Manufacturing
  consumeMaterial: (data) => api.post('/production/consume-material', data),
  addProduct: (data) => api.post('/production/add-product', data)
};

// Bill of Materials
export const bomAPI = {
  getAll: () => api.get('/bill-of-materials'),
  getByProduct: (productId) => api.get(`/bill-of-materials/product/${productId}`),
  get: (id) => api.get(`/bill-of-materials/${id}`),
  create: (data) => api.post('/bill-of-materials', data),
  update: (id, data) => api.put(`/bill-of-materials/${id}`, data),
  updateByProduct: (productId, data) => api.put(`/bill-of-materials/product/${productId}`, data),
  delete: (id) => api.delete(`/bill-of-materials/${id}`),
  deleteByProduct: (productId) => api.delete(`/bill-of-materials/product/${productId}`)
};

// Manufacturing History
export const manufacturingHistoryAPI = {
  list: () => api.get('/manufacturing-history'),
  get: (id) => api.get(`/manufacturing-history/${id}`),
  getByProduct: (productId) => api.get(`/manufacturing-history/product/${productId}`),
  getStats: () => api.get('/manufacturing-history/stats'),
  getByDateRange: (startDate, endDate) => api.get('/manufacturing-history/by-date', { params: { startDate, endDate } })
};

// Manufacturing Workflow API
export const manufacturingAPI = {
  // Phase 1: Product Manufacturing
  createProduction: (data) => api.post('/manufacturing/create', data),
  getProductions: (status) => api.get('/manufacturing/productions', { params: { status } }),
  getProduction: (productionId) => api.get(`/manufacturing/production/${productionId}`),

  // Phase 2: Spare Parts Consumption
  consumeSparePart: (data) => api.post('/manufacturing/consume', data),
  getConsumptions: (productionId) => api.get(`/manufacturing/consumption/${productionId}`),
  getSpareParts: (search) => api.get('/manufacturing/spare-parts', { params: { search } }),

  // Phase 3: Production Completion
  completeProduction: (productionId, data) => api.post(`/manufacturing/complete/${productionId}`, data),
  getProductionSummary: (productionId) => api.get(`/manufacturing/summary/${productionId}`),

  // Completed Machines
  getMachines: (status) => api.get('/manufacturing/machines', { params: { status } }),
  updateMachineQuality: (id, data) => api.put(`/manufacturing/machines/${id}/quality`, data)
};

export default api;
