const crypto = require('crypto');
const rateLimit = require('express-rate-limit');

const SESSION_MS = 12 * 60 * 60 * 1000; // 12 saat
const MIN_PASSWORD_LENGTH = 12;

const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || '';
if (ADMIN_PASSWORD.length < MIN_PASSWORD_LENGTH) {
  console.error(`ADMIN_PASSWORD en az ${MIN_PASSWORD_LENGTH} karakter olmalı`);
  process.exit(1);
}

// İmza anahtarı şifreden türetilir: şifre değişince açık oturumlar da geçersiz olur
const signingKey = crypto.scryptSync(ADMIN_PASSWORD, 'katalog-admin-session', 32);

const sign = (value) => crypto.createHmac('sha256', signingKey).update(value).digest();

// Uzunluk farkını sızdırmamak için değerlerin imzaları karşılaştırılır
const safeEqual = (a, b) => crypto.timingSafeEqual(sign(a), sign(b));

function createToken() {
  const expiresAt = Date.now() + SESSION_MS;
  const token = `${expiresAt}.${sign(`session:${expiresAt}`).toString('base64url')}`;
  return { token, expiresAt };
}

function isValidToken(token) {
  const [expiresAt, signature, ...rest] = token.split('.');
  if (!signature || rest.length > 0 || !/^\d+$/.test(expiresAt)) return false;

  const expected = sign(`session:${expiresAt}`).toString('base64url');
  return safeEqual(signature, expected) && Number(expiresAt) > Date.now();
}

function requireAdmin(req, res, next) {
  const [scheme, token] = (req.get('Authorization') || '').split(' ');
  if (scheme === 'Bearer' && token && isValidToken(token)) {
    return next();
  }
  res.status(401).json({ message: 'Bu işlem için giriş yapmalısınız' });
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

function login(req, res) {
  const { password } = req.body || {};
  if (typeof password !== 'string' || !safeEqual(password, ADMIN_PASSWORD)) {
    return res.status(401).json({ message: 'Şifre hatalı' });
  }
  res.json(createToken());
}

module.exports = { login, loginLimiter, requireAdmin, requireAdminForWrites };
