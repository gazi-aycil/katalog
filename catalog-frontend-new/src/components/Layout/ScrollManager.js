import { useEffect, useLayoutEffect } from 'react';
import { useLocation, useNavigationType } from 'react-router-dom';

const positions = new Map();

// Yeni sayfa baştan açılır, geri dönünce kalınan yere gidilir
export default function ScrollManager() {
  const { key } = useLocation();
  const navigationType = useNavigationType();

  useEffect(() => {
    window.history.scrollRestoration = 'manual';
    return () => {
      window.history.scrollRestoration = 'auto';
    };
  }, []);

  useLayoutEffect(() => {
    // REPLACE yalnızca arama ve filtre değişimidir, sayfa yerinde kalır
    if (navigationType !== 'REPLACE') {
      window.scrollTo(0, navigationType === 'POP' ? positions.get(key) ?? 0 : 0);
    }
    const save = () => positions.set(key, window.scrollY);
    save();
    window.addEventListener('scroll', save, { passive: true });
    return () => window.removeEventListener('scroll', save);
  }, [key, navigationType]);

  return null;
}
