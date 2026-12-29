// Kategori ağacında değişiklik: verilen ağacı bozmadan yenisini döndürür
const mapChildren = (node, change) => ({ ...node, subcategories: change(node.subcategories || []) });

export const editNode = (node, id, change) =>
  node._id === id ? change(node) : mapChildren(node, (children) => children.map((child) => editNode(child, id, change)));

export const addChild = (root, parentId, child) =>
  editNode(root, parentId, (parent) => mapChildren(parent, (children) => [...children, child]));

export const removeNode = (root, id) =>
  mapChildren(root, (children) => children.filter((child) => child._id !== id).map((child) => removeNode(child, id)));
