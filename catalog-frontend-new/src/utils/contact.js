import { COMPANY } from '../company';
import { formatPrice, productCode } from './catalog';

export const whatsappLink = (message) => `https://wa.me/${COMPANY.whatsapp}?text=${encodeURIComponent(message)}`;

export const generalWhatsappLink = whatsappLink('Merhaba, ürünleriniz hakkında bilgi almak istiyorum.');

// Yeni sekmede açılan WhatsApp bağlantısının ortak özellikleri
export const externalLink = (href) => ({ component: 'a', href, target: '_blank', rel: 'noopener noreferrer' });

// Aynı isimde çok ürün olduğu için ürünü kodu ve sayfa adresi ayırt eder
export const productWhatsappLink = (product) => {
  const price = formatPrice(product.price);
  const code = productCode(product);
  const details = [code && `Kod: ${code}`, price && `Fiyat: ${price}`]
    .filter(Boolean)
    .join(', ');
  return whatsappLink(
    `Merhaba, ${product.name}${details && ` (${details})`} ürünü hakkında bilgi almak istiyorum.\n` +
    `${window.location.origin}/urun/${product._id}`
  );
};

// Doldurulmuş iletişim bilgileri: { label, text, href }
export const contactDetails = [
  { label: 'WhatsApp', text: COMPANY.whatsappDisplay, href: generalWhatsappLink },
  { label: 'Telefon', text: COMPANY.phone, href: `tel:${COMPANY.phone.replace(/\s+/g, '')}` },
  { label: 'E-posta', text: COMPANY.email, href: `mailto:${COMPANY.email}` },
  { label: 'Instagram', text: COMPANY.instagram && `@${COMPANY.instagram}`, href: `https://www.instagram.com/${COMPANY.instagram}` },
  { label: 'Adres', text: COMPANY.address, href: COMPANY.mapUrl },
  { label: 'Çalışma saatleri', text: COMPANY.hours }
].filter((detail) => detail.text);
