import { useEffect } from 'react';

const DEFAULT_DESCRIPTION =
  'Rumeli Dekor, Malatya: duvar panelleri, tuğla ve taş kaplamalar, porselen karo, doğal taş mozaik, dış mekan ürünleri ve bataryalar.';

// Sekme başlığını ve arama motorlarında görünen açıklamayı ayarlar
export default function usePageTitle(title, description = DEFAULT_DESCRIPTION) {
  useEffect(() => {
    document.title = title ? `${title} | Rumeli Dekor` : 'Rumeli Dekor | Duvar, zemin ve cephe kaplamaları';
    document.querySelector('meta[name="description"]')?.setAttribute('content', description);
  }, [title, description]);
}
