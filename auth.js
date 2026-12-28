const crypto = require('crypto');
const { promisify } = require('util');
const mongoose = require('mongoose');
const { rateLimit } = require('express-rate-limit');

const scrypt = promisify(crypto.scrypt);

const SESSION_MS = 12 * 60 * 60 * 1000; // 12 saat
const MIN_PASSWORD_LENGTH = 10;

const userSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true, trim: true, lowercase: true },
  passwordHash: { type: String, required: true }
}, { timestamps: true });

// Anahtarın kendisi değil özeti saklanır; veritabanını gören biri oturum açamaz
const sessionSchema = new mongoose.Schema({
  tokenHash: { type: String, required: true, unique: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  expiresAt: { type: Date, required: true, index: { expireAfterSeconds: 0 } }
});

const User = mongoose.model('User', userSchema);
const Session = mongoose.model('Session', sessionSchema);

async function hashPassword(password) {
  const salt = crypto.randomBytes(16);
  const hash = await scrypt(password, salt, 64);
  return `${salt.toString('hex')}:${hash.toString('hex')}`;
}

async function verifyPassword(password, stored) {
  const [salt, hash] = stored.split(':').map(part => Buffer.from(part, 'hex'));
  return crypto.timingSafeEqual(await scrypt(password, salt, 64), hash);
}

// Kullanıcı yoksa da aynı sürede yanıt vermek için karşılaştırılan özet
const dummyHash = hashPassword(crypto.randomBytes(16).toString('hex'));

const hashToken = (token) => crypto.createHash('sha256').update(token).digest('hex');

// Kullanıcıyı oluşturur; varsa şifresini değiştirip açık oturumlarını kapatır
async function saveUser(username, password) {
  if (password.length < MIN_PASSWORD_LENGTH) {
    throw new Error(`Şifre en az ${MIN_PASSWORD_LENGTH} karakter olmalı`);
  }
  const name = username.trim().toLowerCase();
  const passwordHash = await hashPassword(password);

  const existing = await User.findOne({ username: name });
  if (!existing) {
    await new User({ username: name, passwordHash }).save();
    return 'created';
  }
  existing.passwordHash = passwordHash;
  await existing.save();
  await Session.deleteMany({ userId: existing._id });
  return 'updated';
}

async function login(req, res) {
  try {
    const { username, password } = req.body || {};
    if (typeof username !== 'string' || typeof password !== 'string') {
      return res.status(400).json({ message: 'Kullanıcı adı ve şifre gerekli' });
    }

    const user = await User.findOne({ username: username.trim().toLowerCase() });
    const passwordOk = await verifyPassword(password, user ? user.passwordHash : await dummyHash);
    if (!user || !passwordOk) {
      return res.status(401).json({ message: 'Kullanıcı adı veya şifre hatalı' });
    }

    const token = crypto.randomBytes(32).toString('base64url');
    const expiresAt = Date.now() + SESSION_MS;
    await new Session({ tokenHash: hashToken(token), userId: user._id, expiresAt }).save();
    res.json({ token, expiresAt });
  } catch (err) {
    console.error('Giriş hatası:', err);
    res.status(500).json({ message: 'Giriş yapılamadı' });
  }
}

async function logout(req, res) {
  try {
    await Session.deleteOne({ _id: req.session._id });
    res.json({ message: 'Çıkış yapıldı' });
  } catch (err) {
    console.error('Çıkış hatası:', err);
    res.status(500).json({ message: 'Çıkış yapılamadı' });
  }
}

async function requireAdmin(req, res, next) {
  try {
    const [scheme, token] = (req.get('Authorization') || '').split(' ');
    const session = scheme === 'Bearer' && token
      ? await Session.findOne({ tokenHash: hashToken(token) })
      : null;

    // MongoDB süresi dolanları gecikmeli siler, bu yüzden tarih burada da kontrol edilir
    if (!session || session.expiresAt <= new Date() || !(await User.findById(session.userId))) {
      return res.status(401).json({ message: 'Bu işlem için giriş yapmalısınız' });
    }
    req.session = session;
    next();
  } catch (err) {
    console.error('Oturum kontrolü hatası:', err);
    res.status(500).json({ message: 'Oturum kontrol edilemedi' });
  }
}

// Okuma istekleri herkese açık, diğer her şey giriş ister
function requireAdminForWrites(req, res, next) {
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) {
    return next();
  }
  requireAdmin(req, res, next);
}

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  skipSuccessfulRequests: true,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Çok fazla hatalı deneme. 15 dakika sonra tekrar deneyin.' }
});

module.exports = { saveUser, login, logout, loginLimiter, requireAdmin, requireAdminForWrites };
