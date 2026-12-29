import axios from 'axios';
import { getToken, clearSession } from './auth';
import { loadCatalog } from './catalogApi';

const API = axios.create({
  baseURL: process.env.REACT_APP_API_BASE_URL || 'https://katalog-2uel.onrender.com/api',
  timeout: 30000
});

API.interceptors.request.use((config) => {
  const token = getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Hatalar ekranda gösterilebilecek bir mesajla iletilir
API.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) clearSession(); // Oturum bitti, giriş ekranı açılır
    const message = error.response
      ? error.response.data?.message || 'Sunucuda bir hata oluştu. Lütfen tekrar deneyin.'
      : 'Sunucuya bağlanılamıyor. İnternet bağlantınızı kontrol edin.';
    return Promise.reject(new Error(message));
  }
);

export const createCategory = (category) => API.post('/categories', category);
export const getCategoryById = (id) => API.get(`/categories/${id}`);
export const updateCategory = (id, category) => API.put(`/categories/${id}`, category);
export const deleteCategory = (id) => API.delete(`/categories/${id}`);

export const createItem = (item) => API.post('/items', item);
export const updateItem = (id, item) => API.put(`/items/${id}`, item);
export const deleteItem = (id) => API.delete(`/items/${id}`);

export const createSupplier = (supplier) => API.post('/suppliers', supplier);
export const updateSupplier = (id, supplier) => API.put(`/suppliers/${id}`, supplier);
export const deleteSupplier = (id) => API.delete(`/suppliers/${id}`);

// Katalog verisine tedarikçileri ekler. Ürünün tedarikçisi herkese açık listede gelmez, ayrıca alınır.
export const loadAdminCatalog = async () => {
  const [catalog, { data }] = await Promise.all([loadCatalog(), API.get('/suppliers')]);
  return {
    ...catalog,
    suppliers: data.suppliers,
    products: catalog.products.map((product) => ({ ...product, supplierId: data.assignments[product._id] }))
  };
};

export const getDiscounts = () => API.get('/discounts');
export const createDiscount = (discount) => API.post('/discounts', discount);
export const updateDiscount = (id, discount) => API.put(`/discounts/${id}`, discount);
export const deleteDiscount = (id) => API.delete(`/discounts/${id}`);

// Web sitesi içeriği: { version, content }
export const getSiteContent = async () => (await API.get('/site-content')).data;
export const saveSiteContent = async (content, baseVersion) => (await API.put('/site-content', { content, baseVersion })).data;
export const getSiteVersions = async () => (await API.get('/site-content/versions')).data;
export const getSiteVersion = async (id) => (await API.get(`/site-content/versions/${id}`)).data.content;

export const createFeature = (feature) => API.post('/features', feature);
export const deleteFeature = (id) => API.delete(`/features/${id}`);

// Resimleri yükler, adreslerini döndürür
export const uploadImages = async (files) => {
  const formData = new FormData();
  files.forEach((file) => formData.append('images', file));
  const { data } = await API.post('/upload-images', formData, { timeout: 120000 });
  return data.imageUrls;
};

export const exportProductsTemplate = () => API.get('/export/products-template', { responseType: 'blob' });
export const exportProducts = () => API.get('/export/products', { responseType: 'blob' });
export const importProductsExcel = (file) => {
  const formData = new FormData();
  formData.append('excelFile', file);
  return API.post('/import/products-excel', formData, { timeout: 120000 });
};
