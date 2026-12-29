import { countProducts, findCategoryPath, formatPrice, groupSpecs, productCode, productsForAreas, resizedImage, searchProducts } from './catalog';

const categories = [{ _id: 'a', name: 'Duvar', subcategories: [{ _id: 'b', name: 'Panel', subcategories: [] }] }];
const products = [
  { _id: '1', name: 'DIŞ CEPHE TAŞI', barcode: 'ST 00310', categoryId: 'b', specs: ['Su Geçirmez'] },
  { _id: '2', name: 'PORSELEN KARO', barcode: 'ST00254', categoryId: 'a' }
];
const ids = (query) => searchProducts(products, query).map((product) => product._id);

test('kategori yolu ve ürün sayısı', () => {
  expect(findCategoryPath(categories, 'b').map((c) => c.name)).toEqual(['Duvar', 'Panel']);
  expect(findCategoryPath(categories, 'yok')).toBeNull();
  expect(countProducts(categories[0], products)).toBe(2);
});

test('arama Türkçe harflere ve koddaki boşluğa takılmaz', () => {
  expect(ids('dis tasi')).toEqual(['1']);
  expect(ids('gecirmez')).toEqual(['1']);
  expect(ids('st00310')).toEqual(['1']);
  expect(ids('ST 00254')).toEqual(['2']);
  expect(ids('olmayan')).toEqual([]);
  expect(ids(' ')).toEqual(['1', '2']);
});

test('özellikler türüne göre ayrılır', () => {
  const features = [{ name: 'Mutfak', type: 'usage_area' }, { name: 'En', type: 'product_measurements' }];
  expect(groupSpecs(['Mutfak', 'En: 5:2 cm', 'Solmaz'], features)).toEqual({
    usageAreas: ['Mutfak'],
    measurements: [{ name: 'En', value: '5:2 cm' }],
    properties: ['Solmaz']
  });
});

test('fiyat ve görsel adresi', () => {
  expect(formatPrice('Fiyat Alınız')).toBeNull();
  expect(formatPrice('1250.5')).toBe('1.250,50 ₺');
  expect(resizedImage('https://ik.imagekit.io/x/a.jpg', 400)).toBe('https://ik.imagekit.io/x/a.jpg?tr=w-400');
  expect(resizedImage('https://baska.com/a.jpg', 400)).toBe('https://baska.com/a.jpg');
  expect(resizedImage(undefined, 400)).toBeUndefined();
});

test('mekana uygun ürünler', () => {
  expect(productsForAreas(products, ['Su Geçirmez', 'Başka']).map((product) => product._id)).toEqual(['1']);
  expect(productsForAreas(products, ['Başka'])).toEqual([]);
});

test('ürün kodu cari koduyla başlar ve aranabilir', () => {
  const product = { _id: '9', name: 'TUĞLA', barcode: 'ST 001', supplierCode: 'CR1' };
  expect(productCode(product)).toBe('CR1_ST 001');
  expect(productCode({ barcode: 'ST 001' })).toBe('ST 001');
  expect(searchProducts([product], 'cr1_st001')).toEqual([product]);
  expect(searchProducts([product], 'cr1')).toEqual([product]);
});

test('iskonto oranı kodun sonuna eklenir', () => {
  const product = { _id: '9', name: 'TUĞLA', barcode: 'ST 001', supplierCode: 'CR1', discountRate: 12.5 };
  expect(productCode(product)).toBe('CR1_ST 001_12,5');
  expect(productCode({ barcode: 'ST 001', discountRate: 10 })).toBe('ST 001_10');
  expect(searchProducts([product], 'CR1_ST001_12,5')).toEqual([product]);
  expect(searchProducts([product], '12,5')).toEqual([]);
});
