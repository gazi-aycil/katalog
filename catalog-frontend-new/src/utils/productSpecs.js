// Üründeki özellik metinleri ("Su Geçirmez", "Genişlik: 50 cm") ile özellik listesi arasındaki dönüşüm
const MEASUREMENT = 'product_measurements';

const matchFeature = (spec, features) => {
  const text = spec.trim();
  const exact = features.find((f) => f.name.trim() === text);
  if (exact) return { feature: exact, value: '' };

  const separator = text.indexOf(':');
  if (separator === -1) return null;
  const name = text.slice(0, separator).trim();
  const feature = features.find((f) => f.type === MEASUREMENT && f.name.trim() === name);
  return feature ? { feature, value: text.slice(separator + 1).trim() } : null;
};

// Listedeki özelliklerle eşleşenleri seçili getirir, eşleşmeyenleri manuel olarak ayırır
export const splitSpecs = (specs, features) => {
  const selected = [];
  const values = {};
  const manual = [];

  specs.forEach((spec) => {
    const match = matchFeature(spec, features);
    // Aynı ölçü ikinci kez geçiyorsa değeri kaybolmasın diye metin olarak kalır
    if (!match || selected.includes(match.feature)) {
      manual.push(spec);
      return;
    }
    selected.push(match.feature);
    if (match.value) values[match.feature._id] = match.value;
  });

  return { selected, values, manual };
};

export const buildSpecs = (manual, selected, values) => [
  ...manual,
  ...selected.map((f) => (f.type === MEASUREMENT && values[f._id] ? `${f.name}: ${values[f._id]}` : f.name))
];

// Her özelliğin kaç üründe kullanıldığı: Map(özellik kimliği -> ürün sayısı)
export const countFeatureUse = (products, features) => {
  const counts = new Map();
  products.forEach((product) =>
    splitSpecs(product.specs || [], features).selected.forEach(({ _id }) => counts.set(_id, (counts.get(_id) || 0) + 1))
  );
  return counts;
};
