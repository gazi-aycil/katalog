import { buildTargets, coveredProducts, describeTarget, formatRate, parseRate } from './discounts';

const targets = buildTargets({
  categories: [{ _id: 'k1', name: 'Duvar', subcategories: [{ _id: 'k2', name: 'Panel', subcategories: [{ _id: 'k3', name: 'Mermer' }] }] }],
  products: [
    { _id: 'u1', name: 'A', barcode: 'ST1', categoryId: 'k3', supplierId: 't1' },
    { _id: 'u2', name: 'B', barcode: 'ST2', categoryId: 'k1' }
  ],
  suppliers: [{ _id: 't1', tradeName: 'ÖRNEK', contactName: 'KİŞİ' }]
});
const covered = (targetType, targetId) => coveredProducts({ targetType, targetId }, targets).map((product) => product._id);

test('oran okuma ve yazma', () => {
  expect(parseRate('12,5')).toBe(12.5);
  expect(parseRate(' 100 ')).toBe(100);
  ['', '0', '101', '-5', 'on', '5,123'].forEach((text) => expect(parseRate(text)).toBeNull());
  expect(formatRate(12.5)).toBe('%12,5');
});

test('kategori iskontosu alt kategorileri kapsar', () => {
  expect(covered('category', 'k1')).toEqual(['u1', 'u2']);
  expect(covered('category', 'k2')).toEqual(['u1']);
  expect(covered('supplier', 't1')).toEqual(['u1']);
  expect(covered('product', 'u2')).toEqual(['u2']);
});

test('hedefin adı, silinmişse null', () => {
  expect(describeTarget({ targetType: 'category', targetId: 'k3' }, targets)).toEqual({ name: 'Mermer', detail: 'Duvar › Panel' });
  expect(describeTarget({ targetType: 'product', targetId: 'yok' }, targets)).toBeNull();
});
