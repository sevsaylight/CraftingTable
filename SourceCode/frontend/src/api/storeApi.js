import apiClient from './apiClient';

// --- Account ---
export const syncAccount = async (fullName) => {
  const { data } = await apiClient.post('/account/sync', fullName ? { fullName } : {});
  return data;
};

export const fetchMyProfile = async () => {
  const { data } = await apiClient.get('/account/me');
  return data;
};

// --- Categories & Catalog (Public) ---
export const fetchCategories = async () => {
  const { data } = await apiClient.get('/categories');
  return data;
};

export const fetchCatalog = async (params = {}) => {
  const { data } = await apiClient.get('/catalog', { params });
  return data;
};

export const fetchProductDetail = async (productId) => {
  const { data } = await apiClient.get(`/catalog/${productId}`);
  return data;
};

// --- Product Q&A ---
export const fetchProductQuestions = async (productId) => {
  const { data } = await apiClient.get(`/catalog/${productId}/questions`);
  return data;
};

export const askProductQuestion = async (productId, questionText) => {
  const { data } = await apiClient.post(`/catalog/${productId}/questions`, { questionText });
  return data;
};

// --- Checkout & Orders (Authenticated) ---
export const placeOrder = async (payload) => {
  const { data } = await apiClient.post('/checkout', payload);
  return data;
};

export const fetchMyOrders = async () => {
  const { data } = await apiClient.get('/orders');
  return data;
};

export const fetchMyOrderById = async (orderId) => {
  const { data } = await apiClient.get(`/orders/${orderId}`);
  return data;
};

// --- Admin: Catalog ---
export const fetchAdminProducts = async () => {
  const { data } = await apiClient.get('/admin/catalog');
  return data;
};

export const createAdminProduct = async (payload) => {
  const { data } = await apiClient.post('/admin/catalog', payload);
  return data;
};

export const updateAdminProduct = async (productId, payload) => {
  const { data } = await apiClient.put(`/admin/catalog/${productId}`, payload);
  return data;
};

export const setAdminProductActive = async (productId, active) => {
  const { data } = await apiClient.patch(`/admin/catalog/${productId}/status`, null, {
    params: { active },
  });
  return data;
};

export const uploadAdminProductImage = async (productId, file) => {
  const formData = new FormData();
  formData.append('file', file);
  const { data } = await apiClient.post(`/admin/catalog/${productId}/image`, formData);
  return data;
};

// --- Admin: Inventory ---
export const fetchAdminInventory = async (maxStock) => {
  const params = maxStock !== undefined && maxStock !== '' ? { maxStock } : {};
  const { data } = await apiClient.get('/admin/inventory', { params });
  return data;
};

export const updateAdminStock = async (productId, stockQuantity) => {
  const { data } = await apiClient.patch(`/admin/inventory/${productId}/stock`, { stockQuantity });
  return data;
};

// --- Admin: Support Q&A ---
export const fetchAdminQuestions = async (status) => {
  const params = status ? { status } : {};
  const { data } = await apiClient.get('/admin/support/questions', { params });
  return data;
};

export const answerAdminQuestion = async (questionId, answerText) => {
  const { data } = await apiClient.patch(`/admin/support/questions/${questionId}/answer`, {
    answerText,
  });
  return data;
};

// --- Admin: Orders ---
export const fetchAdminOrders = async (status) => {
  const params = status ? { status } : {};
  const { data } = await apiClient.get('/admin/orders', { params });
  return data;
};

export const updateAdminOrderStatus = async (orderId, status) => {
  const { data } = await apiClient.patch(`/admin/orders/${orderId}/status`, { status });
  return data;
};
