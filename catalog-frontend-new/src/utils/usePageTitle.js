import { useEffect } from 'react';
import { useSite } from '../context/SiteContext';

// Sekme başlığını ve arama motorlarında görünen açıklamayı ayarlar
export default function usePageTitle(title, description) {
  const { seo } = useSite();
  const text = description || seo.description;

  useEffect(() => {
    document.title = title ? `${title} | Rumeli Dekor` : `Rumeli Dekor | ${seo.title}`;
    document.querySelector('meta[name="description"]')?.setAttribute('content', text);
  }, [title, text, seo.title]);
}
