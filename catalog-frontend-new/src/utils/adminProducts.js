import { normalize } from './catalog';
import { buildSpecs, splitSpecs } from './productSpecs';

const MEASUREMENT = 'product_measurements';
const ASK_FOR_PRICE = 'Fiyat Alınız'; // Sunucunun ve Excel'in kullandığı değer

export const MISSING_LABELS = { resim: 'Resim yok', ozellik: 'Özellik yok', kategori: 'Kategori yok' };

// Üründe eksik olan bilgiler; paths: kategori kimliği -> kategori yolu
export const missingInfo = (product, paths) =>
  [
    !product.images?.length && 'resim',
    !product.specs?.length && 'ozellik',
    !paths.has(product.categoryId) && 'kategori'
  ].filter(Boolean);

export const toForm = (product, features) => {
  const { selected, values, manual } = splitSpecs(product?.specs || [], features);
  const hasPrice = Number(product?.price) > 0;
  return {
    barcode: product?.barcode || '',
    name: product?.name || '',
    description: product?.description || '',
    categoryId: product?.categoryId || '',
    showPrice: hasPrice,
    price: hasPrice ? String(product.price).replace('.', ',') : '',
    images: product?.images || [],
    supplierId: product?.supplierId || '',
    chosen: selected.filter((feature) => feature.type !== MEASUREMENT).map((feature) => feature._id),
    values,
    manual
  };
};

export const toProduct = (form, features) => {
  const selected = features.filter((feature) =>
    feature.type === MEASUREMENT ? form.values[feature._id]?.trim() : form.chosen.includes(feature._id)
  );
  return {
    barcode: form.barcode.trim(),
    name: form.name.trim(),
    description: form.description.trim(),
    categoryId: form.categoryId,
    price: form.showPrice ? Number(form.price.trim().replace(',', '.')) : ASK_FOR_PRICE,
    images: form.images,
    supplierId: form.supplierId || null,
    specs: buildSpecs(form.manual, selected, form.values)
  };
};

const codeKey = (code) => normalize(code).replace(/\s+/g, '');

// Alan adı -> hata mesajı. Boşsa form kaydedilebilir.
export const validateForm = (form, products, productId) => {
  const errors = {};
  if (!form.barcode.trim()) errors.barcode = 'Ürün kodunu yazın';
  else {
    const code = codeKey(form.barcode);
    const other = products.find((product) => product._id !== productId && codeKey(product.barcode) === code);
    if (other) errors.barcode = `Bu kod başka bir üründe var: ${other.name} (${other.barcode})`;
  }
  if (!form.name.trim()) errors.name = 'Ürün adını yazın';
  if (!form.categoryId) errors.categoryId = 'Bir kategori seçin';
  if (form.showPrice && !(/^\d+([.,]\d{1,2})?$/.test(form.price.trim()) && toProduct(form, []).price > 0)) {
    errors.price = 'Fiyatı 1250 veya 1250,50 şeklinde yazın';
  }
  return errors;
};
