const express = require('express');
const mongoose = require('mongoose');
const { requireAdmin } = require('./auth');

// Web sitesinin yazıları, görselleri ve menüsü. Her kayıt yeni bir sürümdür, en yenisi yayındadır.
// Alanların listesi ve ilk değerleri arayüzdedir (catalog-frontend-new/src/siteDefaults.js).
const siteContentSchema = new mongoose.Schema({
  content: { type: mongoose.Schema.Types.Mixed, required: true }
}, { timestamps: true, minimize: false });

const SiteContent = mongoose.model('SiteContent', siteContentSchema);

const MAX_VERSIONS = 20;
const MAX_SIZE = 200 * 1024;
const MAX_TEXT = 10000;
const MAX_LIST = 100;
const MAX_DEPTH = 8;

// Ziyaretçinin tarayıcısında adres olarak kullanılan alanlar; javascript: gibi adresler kabul edilmez
const ADDRESS = /^(|\/(?![/\\]).*|https:\/\/.+)$/;
const ADDRESS_FIELDS = {
  to: 'Bağlantılar / veya https:// ile başlamalı',
  buttonTo: 'Bağlantılar / veya https:// ile başlamalı',
  image: 'Görsel adresi geçersiz'
};

const isObject = value => value !== null && typeof value === 'object' && !Array.isArray(value);

// Kaydedilemeyecek içerik için hata mesajı, sorun yoksa null döndürür
function contentError(content) {
  if (!isObject(content)) return 'Site içeriği geçersiz';

  const check = (value, key, depth) => {
    if (depth > MAX_DEPTH) return 'Site içeriği geçersiz';
    if (typeof value === 'string') {
      if (value.length > MAX_TEXT) return `Bir yazı en fazla ${MAX_TEXT} karakter olabilir`;
      return Object.hasOwn(ADDRESS_FIELDS, key) && !ADDRESS.test(value) ? ADDRESS_FIELDS[key] : null;
    }
    if (Object.hasOwn(ADDRESS_FIELDS, key)) return ADDRESS_FIELDS[key];
    if (typeof value === 'boolean') return null;
    if (Array.isArray(value)) {
      if (value.length > MAX_LIST) return `Bir listede en fazla ${MAX_LIST} kayıt olabilir`;
      return firstError(value.map(item => ['', item]), depth);
    }
    if (isObject(value)) return firstError(Object.entries(value), depth);
    return 'Site içeriği geçersiz';
  };
  const firstError = (entries, depth) => {
    for (const [key, value] of entries) {
      const error = /[$.]|^__proto__$/.test(key) ? 'Site içeriği geçersiz' : check(value, key, depth + 1);
      if (error) return error;
    }
    return null;
  };

  return check(content, '', 0) || (Buffer.byteLength(JSON.stringify(content)) > MAX_SIZE ? 'Site içeriği çok büyük' : null);
}

const latest = () => SiteContent.findOne().sort({ _id: -1 }).lean();

function fail(res, err, message) {
  console.error(`${message}:`, err);
  res.status(500).json({ message });
}

function siteContentRoutes() {
  const router = express.Router();

  // Herkese açık: site bu içerikle çizilir. Hiç kayıt yoksa content null gelir.
  router.get('/', async (req, res) => {
    try {
      const current = await latest();
      res.set('Cache-Control', 'no-cache');
      res.json({ version: current ? current._id : null, content: current ? current.content : null });
    } catch (err) {
      fail(res, err, 'Site içeriği alınamadı');
    }
  });

  router.get('/versions', requireAdmin, async (req, res) => {
    try {
      res.json(await SiteContent.find().select('createdAt').sort({ _id: -1 }).lean());
    } catch (err) {
      fail(res, err, 'Önceki sürümler alınamadı');
    }
  });

  router.get('/versions/:id', requireAdmin, async (req, res) => {
    try {
      const version = mongoose.isValidObjectId(req.params.id) && await SiteContent.findById(req.params.id).lean();
      if (!version) return res.status(404).json({ message: 'Sürüm bulunamadı' });
      res.json({ content: version.content });
    } catch (err) {
      fail(res, err, 'Sürüm alınamadı');
    }
  });

  // baseVersion: düzenlemenin başladığı sürüm. Arada başkası kaydettiyse üzerine yazılmaz.
  router.put('/', requireAdmin, async (req, res) => {
    try {
      const { content, baseVersion } = req.body;
      const error = contentError(content);
      if (error) return res.status(400).json({ message: error });

      const current = await latest();
      if (String(current?._id ?? '') !== String(baseVersion ?? '')) {
        return res.status(409).json({ message: 'Siz düzenlerken site başka bir pencereden değiştirildi. Sayfayı yenileyip tekrar deneyin.' });
      }

      const saved = new SiteContent({ content });
      await saved.save();
      const old = await SiteContent.find().select('_id').sort({ _id: -1 }).skip(MAX_VERSIONS).lean();
      if (old.length > 0) await SiteContent.deleteMany({ _id: { $in: old.map(({ _id }) => _id) } });
      res.json({ version: saved._id, content: saved.content });
    } catch (err) {
      fail(res, err, 'Site içeriği kaydedilemedi');
    }
  });

  return router;
}

module.exports = { contentError, siteContentRoutes };
