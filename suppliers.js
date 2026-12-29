const express = require('express');
const mongoose = require('mongoose');

const text = (label, maxlength = 200) => ({
  type: String, trim: true, default: '', maxlength: [maxlength, `${label} çok uzun`]
});

// Alanlar muhasebe programındaki cari kart listesiyle aynı
const supplierSchema = new mongoose.Schema({
  code: text('Cari kodu', 40),
  contactName: text('Ad soyad'),
  tradeName: { ...text('Ticari unvan'), required: [true, 'Ticari unvanı yazın'] },
  group: text('Grup', 60),
  phone: text('Cep telefonu', 40),
  city: text('İl', 60),
  district: text('İlçe', 60)
}, { timestamps: true });

// Kodu olmayan tedarikçi birden fazla olabilir, dolu kod tekrar edemez
supplierSchema.index({ code: 1 }, { unique: true, partialFilterExpression: { code: { $gt: '' } } });

const Supplier = mongoose.model('Supplier', supplierSchema);
const FIELDS = ['code', 'contactName', 'tradeName', 'group', 'phone', 'city', 'district'];

const pickFields = (body) => Object.fromEntries(FIELDS.filter(field => field in body).map(field => [field, body[field]]));

// Kayıt hatasını ekranda gösterilebilecek bir mesajla iletir
function sendSaveError(res, err) {
  if (err.code === 11000) return res.status(409).json({ message: 'Bu cari kodu başka bir tedarikçide var' });
  if (err.name === 'ValidationError') {
    return res.status(400).json({ message: Object.values(err.errors)[0].message });
  }
  console.error('Tedarikçi kaydetme hatası:', err);
  res.status(500).json({ message: 'Tedarikçi kaydedilemedi' });
}

// Üründe seçilen tedarikçi geçerliyse null, değilse hata mesajı döndürür
async function supplierError(supplierId) {
  if (supplierId === undefined || supplierId === null) return null;
  const valid = typeof supplierId === 'string' && mongoose.isValidObjectId(supplierId);
  return valid && await Supplier.findById(supplierId) ? null : 'Seçilen tedarikçi bulunamadı';
}

// Sitedeki ürün kodu için cari kodunu (supplierCode) ekler, tedarikçinin kimliğini yanıttan çıkarır
async function withSupplierCodes(items) {
  const suppliers = await Supplier.find().lean();
  const codes = new Map(suppliers.map(supplier => [String(supplier._id), supplier.code]));
  return items.map(item => {
    const { supplierId, ...product } = item.toObject();
    const supplierCode = codes.get(String(supplierId));
    return supplierCode ? { ...product, supplierCode } : product;
  });
}

// Bu yolların tamamı giriş ister (server.js); tedarikçi bilgisi müşteriye açılmaz
function supplierRoutes(Item) {
  const router = express.Router();

  // assignments: ürün kimliği -> tedarikçi kimliği. Herkese açık ürün listesinde tedarikçi yer almaz.
  router.get('/', async (req, res) => {
    try {
      const [suppliers, items] = await Promise.all([
        Supplier.find().lean(),
        Item.find({ supplierId: { $ne: null } }).select('supplierId').lean()
      ]);
      suppliers.sort((a, b) => a.tradeName.localeCompare(b.tradeName, 'tr'));
      res.json({
        suppliers,
        assignments: Object.fromEntries(items.map(item => [item._id, item.supplierId]))
      });
    } catch (err) {
      console.error('Tedarikçi listesi hatası:', err);
      res.status(500).json({ message: 'Tedarikçiler alınamadı' });
    }
  });

  router.post('/', async (req, res) => {
    try {
      const supplier = new Supplier(pickFields(req.body));
      await supplier.save();
      res.status(201).json(supplier);
    } catch (err) {
      sendSaveError(res, err);
    }
  });

  router.param('id', (req, res, next, id) =>
    mongoose.isValidObjectId(id) ? next() : res.status(404).json({ message: 'Tedarikçi bulunamadı' })
  );

  router.put('/:id', async (req, res) => {
    try {
      const supplier = await Supplier.findById(req.params.id);
      if (!supplier) return res.status(404).json({ message: 'Tedarikçi bulunamadı' });
      supplier.set(pickFields(req.body));
      await supplier.save();
      res.json(supplier);
    } catch (err) {
      sendSaveError(res, err);
    }
  });

  router.delete('/:id', async (req, res) => {
    try {
      const count = await Item.countDocuments({ supplierId: req.params.id });
      if (count > 0) {
        return res.status(409).json({ message: `Bu tedarikçi ${count} üründe seçili. Önce o ürünlerde tedarikçiyi değiştirin.` });
      }
      const supplier = await Supplier.findByIdAndDelete(req.params.id);
      if (!supplier) return res.status(404).json({ message: 'Tedarikçi bulunamadı' });
      res.json({ message: 'Tedarikçi silindi' });
    } catch (err) {
      console.error('Tedarikçi silme hatası:', err);
      res.status(500).json({ message: 'Tedarikçi silinemedi' });
    }
  });

  return router;
}

module.exports = { Supplier, supplierError, supplierRoutes, withSupplierCodes };
