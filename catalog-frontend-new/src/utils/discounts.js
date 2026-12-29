import { listCategories, normalize } from './catalog';
import { supplierDetail } from './suppliers';

export const TARGET_LABELS = { product: 'Ürün', category: 'Kategori', supplier: 'Tedarikçi' };

export const productLabel = (product) => `${product.barcode} · ${product.name}`;

export const formatRate = (rate) => `%${rate.toLocaleString('tr-TR', { maximumFractionDigits: 2 })}`;

// "12,5" -> 12.5, geçersizse null
export const parseRate = (text) => {
  const value = /^\d{1,3}([.,]\d{1,2})?$/.test(text.trim()) ? Number(text.trim().replace(',', '.')) : 0;
  return value > 0 && value <= 100 ? value : null;
};

// İskontonun hedefini bulmak için hazırlanan dizinler
export const buildTargets = ({ products, categories, suppliers }) => ({
  products,
  product: new Map(products.map((product) => [product._id, product])),
  category: new Map(listCategories(categories).map((category) => [category.id, category])),
  supplier: new Map(suppliers.map((supplier) => [supplier._id, supplier]))
});

// İskontonun kapsadığı ürünler; kategori iskontosu bütün alt kategorileri de kapsar
export const coveredProducts = ({ targetType, targetId }, targets) =>
  targets.products.filter((product) => {
    if (targetType === 'product') return product._id === targetId;
    if (targetType === 'supplier') return product.supplierId === targetId;
    return !!targets.category.get(product.categoryId)?.path.some((node) => node._id === targetId);
  });

// Listede gösterilecek ad ve ayrıntı. Hedef sonradan silinmişse null.
export const describeTarget = ({ targetType, targetId }, targets) => {
  const target = targets[targetType].get(targetId);
  if (!target) return null;
  if (targetType === 'product') return { name: target.name, detail: target.barcode };
  if (targetType === 'supplier') return { name: target.tradeName, detail: supplierDetail(target) };
  const names = target.path.map((node) => node.name);
  return { name: names[names.length - 1], detail: names.slice(0, -1).join(' › ') || 'Ana kategori' };
};

export const matchesQuery = (text, query) => {
  const content = normalize(text);
  return normalize(query).split(/\s+/).filter(Boolean).every((word) => content.includes(word));
};
