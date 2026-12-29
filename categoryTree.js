// Kategori ağacında kökten hedefe giden düğümleri döndürür, bulunamazsa null
function findCategoryPath(nodes, targetId) {
  const searchId = String(targetId);
  for (const node of nodes || []) {
    if (!node) continue;
    if (String(node._id) === searchId) return [node];
    const rest = findCategoryPath(node.subcategories, searchId);
    if (rest) return [node, ...rest];
  }
  return null;
}

// Üründe saklanan kategori adları: ana kategori ve (varsa) ürünün bağlı olduğu alt kategori
function categoryNames(path) {
  return {
    category: path[0].name,
    subcategory: path.length > 1 ? path[path.length - 1].name : ''
  };
}

// Ürün eklenebilen (alt kategorisi olmayan) kategorilerin yolları
function listLeafPaths(nodes, parents = []) {
  return (nodes || []).filter(Boolean).flatMap(node => {
    const path = [...parents, node];
    return node.subcategories?.length > 0 ? listLeafPaths(node.subcategories, path) : [path];
  });
}

module.exports = { findCategoryPath, categoryNames, listLeafPaths };
