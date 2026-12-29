import { normalize } from './catalog';

export const SUPPLIER_FIELDS = [
  { name: 'tradeName', label: 'Ticari unvan', required: true },
  { name: 'contactName', label: 'Ad soyad' },
  { name: 'phone', label: 'Cep telefonu', type: 'tel' },
  { name: 'code', label: 'Cari kodu' },
  { name: 'group', label: 'Grup' },
  { name: 'city', label: 'İl' },
  { name: 'district', label: 'İlçe' }
];

export const toSupplierForm = (supplier) =>
  Object.fromEntries(SUPPLIER_FIELDS.map(({ name }) => [name, supplier?.[name] || '']));

const digits = (phone) => (phone || '').replace(/\D/g, '');

// Cep numarası 0'la birlikte 11, 0'sız 10, 90'la 12 hanedir; daha kısası eksik yazılmıştır
export const isPhoneIncomplete = (phone) => {
  const number = digits(phone).replace(/^(90|0)/, '');
  return number.length > 0 && number.length < 10;
};

export const phoneLink = (phone) => `tel:${digits(phone)}`;

export const placeOf = ({ city, district }) => [district, city].filter(Boolean).join(' / ');

// Aynı firmanın iki kaydı varsa ad soyad ve yer ayırt eder
export const supplierDetail = (supplier) => [supplier.contactName, placeOf(supplier)].filter(Boolean).join(' · ');

export const searchSuppliers = (suppliers, query) => {
  const words = normalize(query).split(/\s+/).filter(Boolean);
  return suppliers.filter((supplier) => {
    const text = normalize(SUPPLIER_FIELDS.map(({ name }) => supplier[name]).join(' '));
    return words.every((word) => text.includes(word));
  });
};

export const sortSuppliers = (suppliers) => [...suppliers].sort((a, b) => a.tradeName.localeCompare(b.tradeName, 'tr'));

const sameText = (a, b) => normalize(a).trim().replace(/\s+/g, ' ') === normalize(b).trim().replace(/\s+/g, ' ');

// Alan adı -> hata mesajı. Boşsa form kaydedilebilir.
export const validateSupplier = (form, suppliers, supplierId) => {
  const errors = {};
  const others = suppliers.filter((supplier) => supplier._id !== supplierId);
  if (!form.tradeName.trim()) errors.tradeName = 'Ticari unvanı yazın';
  else if (others.some((supplier) => sameText(supplier.tradeName, form.tradeName))) errors.tradeName = 'Bu ticari unvan kayıtlı';
  if (form.code.trim() && others.some((supplier) => sameText(supplier.code || '', form.code))) errors.code = 'Bu cari kodu başka bir tedarikçide var';
  return errors;
};
