// Kategori kimliği -> kendisinden köke doğru kategori kimlikleri
function categoryChains(nodes, parents = [], chains = new Map()) {
  for (const node of (nodes || []).filter(Boolean)) {
    const chain = [String(node._id), ...parents];
    chains.set(chain[0], chain);
    categoryChains(node.subcategories, chain, chains);
  }
  return chains;
}

// Herkese açık ürün listesini hazırlar. Sitedeki ürün kodu için cari kodunu (supplierCode) ve
// geçerli iskonto oranını (discountRate) ekler, tedarikçinin kimliğini çıkarır.
// Ürün birden fazla iskontoya giriyorsa en özel olan geçerlidir: ürün, en alttan üste kategori, tedarikçi.
function toPublicProducts(items, { categories, suppliers, discounts }) {
  const codes = new Map(suppliers.map(supplier => [String(supplier._id), supplier.code]));
  const rates = new Map(discounts.map(({ targetType, targetId, rate }) => [`${targetType}:${targetId}`, rate]));
  const chains = categoryChains(categories);

  return items.map(({ supplierId, ...product }) => {
    const target = [
      `product:${product._id}`,
      ...(chains.get(String(product.categoryId)) || []).map(id => `category:${id}`),
      `supplier:${supplierId}`
    ].find(key => rates.has(key));
    const supplierCode = codes.get(String(supplierId));
    return {
      ...product,
      ...(supplierCode && { supplierCode }),
      ...(target && { discountRate: rates.get(target) })
    };
  });
}

module.exports = { toPublicProducts };
