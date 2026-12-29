import { formatPrice } from './catalog';

const WHATSAPP_NUMBER = '905326111641';
export const WHATSAPP_DISPLAY = '0532 611 16 41';

const whatsappLink = (message) => `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;

export const generalWhatsappLink = whatsappLink('Merhaba, ürünleriniz hakkında bilgi almak istiyorum.');

// Aynı isimde çok ürün olduğu için ürünü barkod ve sayfa adresi ayırt eder
export const productWhatsappLink = (product) => {
  const price = formatPrice(product.price);
  const details = [product.barcode && `Barkod: ${product.barcode}`, price && `Fiyat: ${price}`]
    .filter(Boolean)
    .join(', ');
  return whatsappLink(
    `Merhaba, ${product.name}${details && ` (${details})`} ürünü hakkında bilgi almak istiyorum.\n` +
    `${window.location.origin}/urun/${product._id}`
  );
};
