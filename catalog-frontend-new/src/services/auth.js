import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'https://katalog-2uel.onrender.com/api';
const STORAGE_KEY = 'adminSession';
const SESSION_EVENT = 'admin-session-change';

const notify = () => window.dispatchEvent(new Event(SESSION_EVENT));

// Geçerli oturum anahtarını döndürür, yoksa veya süresi dolduysa null
export const getToken = () => {
  try {
    const session = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return session && session.expiresAt > Date.now() ? session.token : null;
  } catch {
    return null;
  }
};

export const clearSession = () => {
  localStorage.removeItem(STORAGE_KEY);
  notify();
};

export const onSessionChange = (callback) => {
  window.addEventListener(SESSION_EVENT, callback);
  window.addEventListener('storage', callback); // Diğer sekmelerdeki giriş/çıkış
  return () => {
    window.removeEventListener(SESSION_EVENT, callback);
    window.removeEventListener('storage', callback);
  };
};

// Oturumu sunucuda da kapatır; sunucuya ulaşılamasa bile bu cihazdan çıkılır
export const logout = () => {
  const token = getToken();
  clearSession();
  if (!token) return;
  axios.post(`${API_BASE_URL}/logout`, null, {
    headers: { Authorization: `Bearer ${token}` }
  }).catch(() => {});
};

// api.js istek gövdelerini konsola yazdığı için şifre oradan gönderilmez
export const login = async (username, password) => {
  try {
    const { data } = await axios.post(`${API_BASE_URL}/login`, { username, password }, { timeout: 60000 });
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    notify();
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Sunucuya bağlanılamıyor. Lütfen tekrar deneyin.');
  }
};
