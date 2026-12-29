// Kökten hedef kategoriye giden düğümler, bulunamazsa null
export const findCategoryPath = (nodes, id) => {
  for (const node of nodes || []) {
    if (node._id === id) return [node];
    const rest = findCategoryPath(node.subcategories, id);
    if (rest) return [node, ...rest];
  }
  return null;
};

// Bütün kategoriler, kökten kendisine giden yolla: { id, path, label, isLeaf }
export const listCategories = (nodes, parents = []) =>
  (nodes || []).flatMap((node) => {
    const path = [...parents, node];
    const children = node.subcategories || [];
    return [
      { id: node._id, path, label: path.map(({ name }) => name).join(' › '), isLeaf: children.length === 0 },
      ...listCategories(children, path)
    ];
  });

export const productsOf = (category, products) =>
  products.filter((product) => product.categoryId === category._id);

export const countProducts = (category, products) =>
  (category.subcategories || []).reduce(
    (total, child) => total + countProducts(child, products),
    productsOf(category, products).length
  );

const ASCII = { ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u', â: 'a', î: 'i' };
export const normalize = (text) =>
  String(text ?? '').toLocaleLowerCase('tr').replace(/[çğıöşüâî]/g, (letter) => ASCII[letter]);

// Ürün sayfasındaki kod: CariKodu_Barkod_İskonto (ör. CR1_ST001_12,5). Olmayan parça yazılmaz.
export const productCode = ({ supplierCode, barcode, discountRate }) =>
  [supplierCode, barcode, discountRate && String(discountRate).replace('.', ',')].filter(Boolean).join('_');

// Her kelime ürünün ad, kategori veya özelliklerinde geçmeli. Kod boşluksuz da yazılabilir.
export const searchProducts = (products, query) => {
  const text = normalize(query).trim();
  if (!text) return products;
  const words = text.split(/\s+/);
  const code = text.replace(/\s+/g, '');

  return products.filter((product) => {
    // Kodun tamamı yalnızca alt çizgiyle yazılınca aranır; "10" yazınca %10 iskontolu ürünler çıkmasın
    const searched = code.includes('_') ? productCode(product) : product.barcode;
    if (normalize(searched).replace(/\s+/g, '').includes(code)) return true;
    const content = normalize(
      [product.name, product.barcode, product.supplierCode, product.category, product.subcategory, ...(product.specs || [])].join(' ')
    );
    return words.every((word) => content.includes(word));
  });
};

// Verilen kullanım alanlarından en az birine uygun ürünler
export const productsForAreas = (products, areas) =>
  products.filter((product) => (product.specs || []).some((spec) => areas.includes(spec.trim())));

// Özellikleri panelde tanımlı türlerine göre ayırır, tanımsız olanlar genel özellik sayılır
export const groupSpecs = (specs, features) => {
  const types = new Map(features.map((feature) => [feature.name.trim(), feature.type]));
  const groups = { usageAreas: [], measurements: [], properties: [] };

  (specs || []).forEach((spec) => {
    const text = spec.trim();
    if (!text) return;
    const separator = text.indexOf(':');
    const name = separator === -1 ? text : text.slice(0, separator).trim();
    const type = types.get(text) || types.get(name);

    if (type === 'usage_area') groups.usageAreas.push(text);
    else if (separator !== -1) groups.measurements.push({ name, value: text.slice(separator + 1).trim() });
    else groups.properties.push(text);
  });
  return groups;
};

// Sayısal fiyatı yazar, fiyat girilmemişse null döner
export const formatPrice = (price) => {
  const value = Number(price);
  if (!value) return null;
  return `${value.toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ₺`;
};

// ImageKit görseli istenen genişlikte küçültür
export const resizedImage = (url, width) =>
  url?.startsWith('https://ik.imagekit.io/') && !url.includes('?') ? `${url}?tr=w-${width}` : url;
