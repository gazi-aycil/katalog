const express = require('express');
const mongoose = require('mongoose');
const { findCategoryPath } = require('./categoryTree');
const { Supplier } = require('./suppliers');

// İskonto tanımı bir ürüne, herhangi bir seviyedeki kategoriye veya tedarikçiye bağlıdır.
// Geçerli oran sitedeki ürün kodunun sonuna eklenir (publicProducts.js), fiyatlara uygulanmaz.
const discountSchema = new mongoose.Schema({
  targetType: { type: String, required: true, enum: ['product', 'category', 'supplier'] },
  targetId: { type: mongoose.Schema.Types.ObjectId, required: true },
  rate: {
    type: Number,
    required: [true, 'İskonto oranını yazın'],
    validate: { validator: rate => rate > 0 && rate <= 100, message: 'İskonto oranı 0’dan büyük, en fazla 100 olmalı' }
  }
}, { timestamps: true });

// Bir hedefin tek iskontosu olur
discountSchema.index({ targetType: 1, targetId: 1 }, { unique: true });

const Discount = mongoose.model('Discount', discountSchema);

function sendSaveError(res, err) {
  if (err.code === 11000) return res.status(409).json({ message: 'Bu seçim için zaten bir iskonto tanımlı' });
  if (err.name === 'ValidationError') {
    const [error] = Object.values(err.errors);
    return res.status(400).json({ message: error.name === 'CastError' ? 'İskonto bilgileri geçersiz' : error.message });
  }
  console.error('İskonto kaydetme hatası:', err);
  res.status(500).json({ message: 'İskonto kaydedilemedi' });
}

// Bu yolların tamamı giriş ister (server.js)
function discountRoutes({ Item, Category }) {
  const router = express.Router();

  const targetExists = {
    product: id => Item.findById(id),
    supplier: id => Supplier.findById(id),
    category: async id => findCategoryPath(await Category.find().lean(), id)
  };

  router.get('/', async (req, res) => {
    try {
      res.json(await Discount.find().lean());
    } catch (err) {
      console.error('İskonto listesi hatası:', err);
      res.status(500).json({ message: 'İskontolar alınamadı' });
    }
  });

  router.post('/', async (req, res) => {
    try {
      const { targetType, targetId, rate } = req.body;
      const known = typeof targetType === 'string' && Object.hasOwn(targetExists, targetType);
      if (!known || typeof targetId !== 'string' || !mongoose.isValidObjectId(targetId)) {
        return res.status(400).json({ message: 'İskontonun uygulanacağı ürün, kategori veya tedarikçiyi seçin' });
      }
      if (!await targetExists[targetType](targetId)) {
        return res.status(400).json({ message: 'Seçilen kayıt bulunamadı, silinmiş olabilir' });
      }
      const discount = new Discount({ targetType, targetId, rate });
      await discount.save();
      res.status(201).json(discount);
    } catch (err) {
      sendSaveError(res, err);
    }
  });

  router.param('id', (req, res, next, id) =>
    mongoose.isValidObjectId(id) ? next() : res.status(404).json({ message: 'İskonto bulunamadı' })
  );

  // Yalnızca oran değişir; başka bir hedef için yeni iskonto tanımlanır
  router.put('/:id', async (req, res) => {
    try {
      const discount = await Discount.findById(req.params.id);
      if (!discount) return res.status(404).json({ message: 'İskonto bulunamadı' });
      discount.set({ rate: req.body.rate ?? null });
      await discount.save();
      res.json(discount);
    } catch (err) {
      sendSaveError(res, err);
    }
  });

  router.delete('/:id', async (req, res) => {
    try {
      const discount = await Discount.findByIdAndDelete(req.params.id);
      if (!discount) return res.status(404).json({ message: 'İskonto bulunamadı' });
      res.json({ message: 'İskonto silindi' });
    } catch (err) {
      console.error('İskonto silme hatası:', err);
      res.status(500).json({ message: 'İskonto silinemedi' });
    }
  });

  return router;
}

module.exports = { Discount, discountRoutes };
