import { missingInfo, toForm, toProduct, validateForm } from './adminProducts';
import { addChild, editNode, removeNode } from './categoryTree';
import { countFeatureUse } from './productSpecs';

const features = [
  { _id: 'en', name: 'En', type: 'product_measurements' },
  { _id: 'boy', name: 'Boy', type: 'product_measurements' },
  { _id: 'mutfak', name: 'Mutfak', type: 'usage_area' },
  { _id: 'solmaz', name: 'Solmaz', type: 'product_properties' }
];
const product = {
  _id: '1', barcode: 'ST 001', name: 'TUĞLA', categoryId: 'k', price: 'Fiyat Alınız', images: ['a'],
  specs: ['En: 5 cm', 'Boy', 'Mutfak', 'Elle yazılan']
};

test('düzenlenmeden kaydedilen üründe yalnızca değersiz ölçü düşer', () => {
  const saved = toProduct(toForm(product, features), features);
  expect(saved).toEqual({
    supplierId: null,
    barcode: 'ST 001', name: 'TUĞLA', description: '', categoryId: 'k', price: 'Fiyat Alınız', images: ['a'],
    specs: ['Elle yazılan', 'En: 5 cm', 'Mutfak']
  });
});

test('özellik listesi yüklenemediyse üründeki özellikler korunur', () => {
  expect(toProduct(toForm(product, []), []).specs).toEqual(product.specs);
});

test('fiyat virgüllü yazılır, sayı olarak kaydedilir', () => {
  const form = toForm({ ...product, price: 1250.5 }, features);
  expect(form.price).toBe('1250,5');
  expect(toProduct(form, features).price).toBe(1250.5);
});

test('form denetimi', () => {
  const form = toForm(product, features);
  expect(validateForm(form, [product], '1')).toEqual({});
  expect(validateForm({ ...form, barcode: 'st001' }, [product], undefined).barcode).toMatch('TUĞLA');
  expect(Object.keys(validateForm(toForm(null, features), [], undefined))).toEqual(['barcode', 'name', 'categoryId']);
  ['', '0', '1.250', 'abc'].forEach((price) => {
    expect(validateForm({ ...form, showPrice: true, price }, [], '1').price).toBeTruthy();
  });
});

test('eksik bilgiler ve özellik kullanımı', () => {
  expect(missingInfo(product, new Map([['k', {}]]))).toEqual([]);
  expect(missingInfo({ categoryId: 'yok' }, new Map())).toEqual(['resim', 'ozellik', 'kategori']);
  expect(countFeatureUse([product, product], features).get('mutfak')).toBe(2);
});

test('kategori ağacında ekleme, düzenleme ve silme', () => {
  const root = { _id: 'a', name: 'A', subcategories: [{ _id: 'b', name: 'B', subcategories: [{ _id: 'c', name: 'C' }] }] };
  const added = addChild(root, 'c', { name: 'D' });
  expect(added.subcategories[0].subcategories[0].subcategories).toEqual([{ name: 'D' }]);
  expect(editNode(root, 'b', (node) => ({ ...node, name: 'X' })).subcategories[0]).toMatchObject({ name: 'X', subcategories: [{ _id: 'c' }] });
  expect(removeNode(root, 'c').subcategories[0].subcategories).toEqual([]);
  expect(root.subcategories[0].subcategories).toHaveLength(1);
});

test('üründeki tedarikçi düzenlemede korunur', () => {
  expect(toProduct(toForm({ ...product, supplierId: 't1' }, features), features).supplierId).toBe('t1');
});
