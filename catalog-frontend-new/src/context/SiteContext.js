import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { Box, Button } from '@mui/material';
import { ThemeProvider } from '@mui/material/styles';
import { loadSiteContent } from '../services/catalogApi';
import { DEFAULT_CONTENT } from '../siteDefaults';
import { createSiteTheme } from '../theme';
import { internationalPhone, mergeContent } from '../utils/siteContent';
import { endPreview, isPreview, PREVIEW_KEY, readPreview } from '../utils/sitePreview';

const CACHE_KEY = 'siteContent';
const FIRST_VISIT_WAIT = 1200; // ms

// Yönetim paneli bu sağlayıcının dışındadır, orada varsayılan içerik okunur
const SiteContext = createContext(DEFAULT_CONTENT);
export const useSite = () => useContext(SiteContext);

// { content } biçiminde son görülen içerik; tarayıcı depolamayı kapattıysa null
const readCache = () => {
  try {
    return JSON.parse(localStorage.getItem(CACHE_KEY));
  } catch {
    return null;
  }
};
const writeCache = (text) => {
  try {
    localStorage.setItem(CACHE_KEY, text);
  } catch {
    // Depolama kapalıysa içerik her ziyarette yeniden beklenir
  }
};

function useSiteContent() {
  const [preview] = useState(isPreview);
  // null: ilk ziyaret, içerik henüz gelmedi
  const [content, setContent] = useState(() => {
    if (preview) return mergeContent(readPreview());
    const cached = readCache();
    return cached && mergeContent(cached.content);
  });

  useEffect(() => {
    if (preview) {
      // Panelde yeniden "Önizle" denince açık önizleme de yenilenir
      const refresh = ({ key }) => key === PREVIEW_KEY && setContent(mergeContent(readPreview()));
      window.addEventListener('storage', refresh);
      return () => window.removeEventListener('storage', refresh);
    }

    let active = true;
    // Sunucu geç uyanırsa ziyaretçi bekletilmez, ilk içerikle açılır
    const timer = setTimeout(() => setContent((current) => current || DEFAULT_CONTENT), FIRST_VISIT_WAIT);
    loadSiteContent()
      .then((saved) => {
        if (!active) return;
        const text = JSON.stringify({ content: saved });
        const unchanged = text === JSON.stringify(readCache());
        writeCache(text);
        setContent((current) => (current && unchanged ? current : mergeContent(saved)));
      })
      .catch(() => active && setContent((current) => current || DEFAULT_CONTENT));
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [preview]);

  return { content, preview };
}

// Arama motorları için index.html'deki işletme bilgisini güncel tutar
function updateBusinessData({ contact, seo }) {
  const script = document.querySelector('script[type="application/ld+json"]');
  if (!script) return;
  const accounts = [
    contact.instagram && `https://www.instagram.com/${contact.instagram}`,
    contact.facebook && `https://www.facebook.com/${contact.facebook}`
  ].filter(Boolean);
  script.textContent = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'HomeGoodsStore',
    name: 'Rumeli Dekor',
    description: seo.description,
    telephone: `+${internationalPhone(contact.phone || contact.whatsapp)}`,
    ...(contact.email && { email: contact.email }),
    ...(contact.address && { address: contact.address }),
    ...(accounts.length > 0 && { sameAs: accounts })
  });
}

const PreviewBar = () => (
  <Box role="status" sx={{ position: 'fixed', left: 16, bottom: 16, zIndex: 'tooltip', display: 'flex', alignItems: 'center', gap: 1.5, pl: 2, pr: 1, py: 0.75, borderRadius: 1, bgcolor: '#232323', color: '#fff', boxShadow: 4 }}>
    Önizleme, henüz yayında değil
    <Button size="small" color="inherit" onClick={endPreview}>Kapat</Button>
  </Box>
);

// Sitenin yazılarını, görsellerini ve rengini panelden kaydedilen içerikten sağlar
export function SiteProvider({ children }) {
  const { content, preview } = useSiteContent();
  const color = content?.look.color;
  const theme = useMemo(() => createSiteTheme(color), [color]);

  useEffect(() => {
    if (content) updateBusinessData(content);
  }, [content]);

  if (!content) return null;
  return (
    <SiteContext.Provider value={content}>
      <ThemeProvider theme={theme}>
        {children}
        {preview && <PreviewBar />}
      </ThemeProvider>
    </SiteContext.Provider>
  );
}
