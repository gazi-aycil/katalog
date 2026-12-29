import { useMemo } from 'react';
import { useSite } from '../context/SiteContext';
import { formatPrice, productCode } from './catalog';
import { internationalPhone } from './siteContent';

// Yeni sekmede açılan WhatsApp bağlantısının ortak özellikleri
export const externalLink = (href) => ({ component: 'a', href, target: '_blank', rel: 'noopener noreferrer' });

// Aynı isimde çok ürün olduğu için ürünü kodu ve sayfa adresi ayırt eder
const productMessage = (product) => {
  const price = formatPrice(product.price);
  const code = productCode(product);
  const details = [code && `Kod: ${code}`, price && `Fiyat: ${price}`]
    .filter(Boolean)
    .join(', ');
  return (
    `Merhaba, ${product.name}${details && ` (${details})`} ürünü hakkında bilgi almak istiyorum.\n` +
    `${window.location.origin}/urun/${product._id}`
  );
};

const mapLink = (address) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;

// Panelde girilen iletişim bilgilerinden bağlantıları üretir
function buildContact(contact) {
  const number = internationalPhone(contact.whatsapp);
  const whatsappLink = (message) => `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
  const generalWhatsappLink = whatsappLink(contact.whatsappMessage);

  return {
    whatsappLink,
    generalWhatsappLink,
    whatsappButton: contact.whatsappButton,
    productWhatsappLink: (product) => whatsappLink(productMessage(product)),
    // Doldurulmuş iletişim bilgileri: { label, text, href }
    contactDetails: [
      { label: 'WhatsApp', text: contact.whatsapp, href: generalWhatsappLink },
      { label: 'Telefon', text: contact.phone, href: `tel:+${internationalPhone(contact.phone)}` },
      { label: 'E-posta', text: contact.email, href: `mailto:${contact.email}` },
      { label: 'Instagram', text: contact.instagram && `@${contact.instagram}`, href: `https://www.instagram.com/${encodeURIComponent(contact.instagram)}` },
      { label: 'Facebook', text: contact.facebook, href: `https://www.facebook.com/${encodeURIComponent(contact.facebook)}` },
      { label: 'Adres', text: contact.address, href: mapLink(contact.address) },
      { label: 'Çalışma saatleri', text: contact.hours }
    ].filter((detail) => detail.text)
  };
}

export function useContact() {
  const { contact } = useSite();
  return useMemo(() => buildContact(contact), [contact]);
}
