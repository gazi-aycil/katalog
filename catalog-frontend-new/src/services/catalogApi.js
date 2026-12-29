import axios from 'axios';

const api = axios.create({
  baseURL: process.env.REACT_APP_API_BASE_URL || 'https://katalog-2uel.onrender.com/api',
  timeout: 30000
});

// Katalog sayfalarının ihtiyaç duyduğu verinin tamamını tek seferde getirir
export const loadCatalog = async () => {
  const [categories, products, features] = await Promise.all([
    api.get('/categories'),
    api.get('/items'),
    // Özellik türleri yalnızca gruplama için gerekli, gelmezse katalog yine açılır
    api.get('/features').catch(() => ({ data: [] }))
  ]);
  return { categories: categories.data, products: products.data, features: features.data };
};

// Panelden kaydedilmiş site içeriği; hiç kayıt yoksa null
export const loadSiteContent = async () => (await api.get('/site-content')).data.content;
