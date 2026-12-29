import { isPhoneIncomplete, searchSuppliers, supplierDetail, toSupplierForm, validateSupplier } from './suppliers';

const suppliers = [
  { _id: '1', tradeName: 'ÖRNEK TUĞLA', contactName: 'ALİ IŞIK', code: 'CR1', city: 'İZMİR', district: 'TORBALI' },
  { _id: '2', tradeName: 'DENEME MERMER' }
];

test('eksik haneli telefon', () => {
  expect(isPhoneIncomplete('0 555 111 22')).toBe(true);
  expect(isPhoneIncomplete('0555 111 22 33')).toBe(false);
  expect(isPhoneIncomplete('+90 555 111 22 33')).toBe(false);
  expect(isPhoneIncomplete('')).toBe(false);
});

test('arama ve ayrıntı', () => {
  expect(searchSuppliers(suppliers, 'tuğla izmir').map((supplier) => supplier._id)).toEqual(['1']);
  expect(supplierDetail(suppliers[0])).toBe('ALİ IŞIK · TORBALI / İZMİR');
  expect(supplierDetail(suppliers[1])).toBe('');
});

test('unvan zorunlu, unvan ve kod tekrar edemez', () => {
  const form = (values) => ({ ...toSupplierForm(), ...values });
  expect(Object.keys(validateSupplier(form(), suppliers))).toEqual(['tradeName']);
  expect(Object.keys(validateSupplier(form({ tradeName: 'örnek  tuğla', code: 'cr1' }), suppliers))).toEqual(['tradeName', 'code']);
  expect(validateSupplier(form({ tradeName: 'ÖRNEK TUĞLA', code: 'CR1' }), suppliers, '1')).toEqual({});
});
