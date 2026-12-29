// Kayıtlı ürünlerin category/subcategory adlarını kategori ağacına göre düzeltir.
// Önizleme: node scripts/update-item-categories.js
// Uygulama: node scripts/update-item-categories.js --apply
const path = require('path');
const mongoose = require('mongoose');
const { findCategoryPath, categoryNames } = require('../categoryTree');

process.loadEnvFile(path.join(__dirname, '..', '.env'));
const apply = process.argv.includes('--apply');

async function main() {
  await mongoose.connect(process.env.MONGODB_URI);
  const { db } = mongoose.connection;
  const categories = await db.collection('categories').find().toArray();
  const items = await db.collection('items')
    .find({}, { projection: { categoryId: 1, category: 1, subcategory: 1 } }).toArray();

  const updates = [];
  let orphans = 0;
  for (const item of items) {
    const found = findCategoryPath(categories, item.categoryId);
    if (!found) {
      orphans++;
      continue;
    }
    const names = categoryNames(found);
    if (names.category !== item.category || names.subcategory !== (item.subcategory || '')) {
      updates.push({ updateOne: { filter: { _id: item._id }, update: { $set: names } } });
    }
  }

  console.log(`Ürün: ${items.length}, düzeltilecek: ${updates.length}, kategorisi bulunamayan: ${orphans}`);
  if (!apply) return console.log('Önizleme yapıldı, değişiklik yazılmadı. Yazmak için --apply ekleyin.');
  if (updates.length === 0) return;
  const result = await db.collection('items').bulkWrite(updates);
  console.log(`Güncellenen: ${result.modifiedCount}`);
}

main()
  .catch(err => {
    console.error(`Hata: ${err.message}`);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
