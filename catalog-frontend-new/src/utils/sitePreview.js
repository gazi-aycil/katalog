// Panelde kaydedilmemiş içeriğin sitede önizlenmesi. İçerik yalnızca bu tarayıcıda durur, sunucuya gitmez.
export const PREVIEW_KEY = 'siteOnizleme';
const PARAM = 'onizleme';

export function openPreview(content, path = '/') {
  localStorage.setItem(PREVIEW_KEY, JSON.stringify(content));
  window.open(`${path}?${PARAM}=1`, PREVIEW_KEY);
}

// Önizleme sekmesi, içinde gezinilirken ve yenilenince de önizleme olarak kalır
export function isPreview() {
  try {
    if (new URLSearchParams(window.location.search).has(PARAM)) sessionStorage.setItem(PREVIEW_KEY, '1');
    return sessionStorage.getItem(PREVIEW_KEY) === '1' && localStorage.getItem(PREVIEW_KEY) !== null;
  } catch {
    return false;
  }
}

export function readPreview() {
  try {
    return JSON.parse(localStorage.getItem(PREVIEW_KEY));
  } catch {
    return null;
  }
}

export function endPreview() {
  sessionStorage.removeItem(PREVIEW_KEY);
  window.location.replace(window.location.pathname);
}
