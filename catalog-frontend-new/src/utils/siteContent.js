import { DEFAULT_CONTENT, EMPTY_ITEMS } from '../siteDefaults';

const isObject = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);

// Kayıtlı içeriği beklenen biçime getirir: eksik veya türü bozuk alan varsayılanı alır, tanınmayan alan atılır.
// Böylece siteye sonradan eklenen bir alan eski kayıtlarda da çalışır.
function fit(saved, base, path) {
  if (Array.isArray(base)) {
    const empty = EMPTY_ITEMS[path];
    if (!Array.isArray(saved)) return base;
    return saved.filter((item) => typeof item === typeof empty && item !== null).map((item) => fit(item, empty, path));
  }
  if (isObject(base)) {
    const source = isObject(saved) ? saved : {};
    return Object.fromEntries(
      Object.entries(base).map(([key, value]) => [key, fit(source[key], value, path ? `${path}.${key}` : key)])
    );
  }
  return typeof saved === typeof base ? saved : base;
}

const isColor = (text) => /^#[0-9a-f]{6}$/i.test(text);

export function mergeContent(saved) {
  const content = fit(saved, DEFAULT_CONTENT, '');
  // Ana sayfa bölümleri sabittir: tanınmayan çıkarılır, eksik olan sona eklenir
  const known = DEFAULT_CONTENT.home.sections;
  const sections = content.home.sections.filter(
    ({ id }, index, list) => known.some((item) => item.id === id) && list.findIndex((item) => item.id === id) === index
  );
  const missing = known.filter(({ id }) => !sections.some((item) => item.id === id));
  return {
    ...content,
    look: isColor(content.look.color) ? content.look : DEFAULT_CONTENT.look, // Bozuk renk siteyi açılmaz hale getirir
    home: { ...content.home, sections: [...sections, ...missing] }
  };
}

// 'home.steps.0.title' gibi bir yoldaki değeri okur / değiştirilmiş kopyayı döndürür
export const getAt = (content, path) => path.split('.').reduce((value, key) => value?.[key], content);
export function setAt(content, path, value) {
  const [key, ...rest] = path.split('.');
  const next = rest.length > 0 ? setAt(content[key], rest.join('.'), value) : value;
  if (Array.isArray(content)) return content.map((item, index) => (index === Number(key) ? next : item));
  return { ...content, [key]: next };
}

export const paragraphs = (text) => text.split(/\n\s*\n/).map((part) => part.trim()).filter(Boolean);

const LETTERS = { ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u', â: 'a', î: 'i', û: 'u' };
export const slugify = (text) =>
  text.toLocaleLowerCase('tr').replace(/[çğıöşüâîû]/g, (letter) => LETTERS[letter]).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60);

// Yeni kayıtlara adres verir. Var olan adres ad değişse de aynı kalır, böylece paylaşılmış bağlantılar bozulmaz.
function withSlugs(items, nameKey) {
  const used = new Set(items.map(({ slug }) => slug).filter(Boolean));
  return items.map((item) => {
    if (item.slug) return item;
    const base = slugify(item[nameKey]) || 'sayfa';
    let slug = base;
    for (let n = 2; used.has(slug); n += 1) slug = `${base}-${n}`;
    used.add(slug);
    return { ...item, slug };
  });
}

function trimmed(value) {
  if (typeof value === 'string') return value.trim();
  if (Array.isArray(value)) return value.map(trimmed);
  if (isObject(value)) return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, trimmed(item)]));
  return value;
}

// Kaydedilecek son hâl
export function prepareContent(content) {
  const clean = trimmed(content);
  const { contact } = clean;
  return {
    ...clean,
    contact: { ...contact, instagram: accountName(contact.instagram), facebook: accountName(contact.facebook) },
    spaces: withSlugs(clean.spaces, 'name'),
    pages: withSlugs(clean.pages, 'title')
  };
}

// Hesap adresi yapıştırılsa da yalnızca kullanıcı adı kalır
const accountName = (text) => text.replace(/^(https?:\/\/)?(www\.|m\.)?(instagram|facebook)\.com\//i, '').replace(/^@/, '').replace(/[/?].*$/, '');

// '0505 290 24 44' -> '905052902444'
export function internationalPhone(text) {
  const digits = text.replace(/\D/g, '').replace(/^00/, '');
  if (digits.length === 10) return `90${digits}`;
  return digits.length === 11 && digits.startsWith('0') ? `9${digits}` : digits;
}

export const isExternal = (to) => /^https:\/\//.test(to);
export const pagePath = (page) => `/sayfa/${page.slug}`;
export const spacePath = (space) => `/uygulama-alanlari/${space.slug}`;

// Bağlantı seçerken önerilen sayfalar: { to, label }
export const sitePages = (content) => [
  { to: '/', label: 'Ana sayfa' },
  { to: '/katalog', label: 'Ürün kataloğu' },
  { to: '/uygulama-alanlari', label: 'Uygulama alanları' },
  { to: '/hakkimizda', label: 'Hakkımızda' },
  { to: '/iletisim', label: 'İletişim' },
  { to: '/ara', label: 'Ürün arama' },
  ...content.spaces.filter(({ slug }) => slug).map((space) => ({ to: spacePath(space), label: space.name })),
  ...content.pages.filter(({ slug }) => slug).map((page) => ({ to: pagePath(page), label: page.title }))
];

// Alan yolu -> hata mesajı. Yayınlanınca siteyi bozacak eksikleri yakalar.
export function validateContent(content) {
  const errors = {};
  const need = (path, message = 'Bu alan boş bırakılamaz') => {
    if (!getAt(content, path).trim()) errors[path] = message;
  };
  const pages = sitePages(content).map(({ to }) => to);
  const checkLink = (path) => {
    const to = getAt(content, path).trim();
    if (!to || isExternal(to) || /^\/(kategori|urun)\/\w+$/.test(to) || pages.includes(to)) return;
    errors[path] = to.startsWith('/') ? 'Sitede böyle bir sayfa yok' : 'Listeden seçin veya https:// ile başlayan bir adres yazın';
  };
  const each = (path, check) => getAt(content, path).forEach((_, index) => check(`${path}.${index}`));

  const { contact, announcement } = content;
  if (!/^\d{10,15}$/.test(internationalPhone(contact.whatsapp))) errors['contact.whatsapp'] = 'Numarayı 0505 123 45 67 biçiminde yazın';
  if (contact.phone.trim() && !/^\d{10,15}$/.test(internationalPhone(contact.phone))) errors['contact.phone'] = 'Numarayı 0505 123 45 67 biçiminde yazın';
  if (contact.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact.email.trim())) errors['contact.email'] = 'E-posta adresi geçersiz';
  need('contact.whatsappButton');
  if (announcement.visible) need('announcement.text', 'Duyuru yazısını yazın veya duyuruyu kapatın');
  checkLink('announcement.to');
  if (!isColor(content.look.color)) errors['look.color'] = 'Rengi #DD4F14 biçiminde yazın';

  ['seo.title', 'seo.description', 'home.hero.title', 'about.title', 'spacesPage.title', 'catalogPage.title', 'contactPage.title', 'band.title'].forEach((path) => need(path));
  ['home.hero', 'home.story'].forEach((path) => checkLink(`${path}.buttonTo`));
  each('menu', (path) => {
    need(`${path}.label`);
    need(`${path}.to`, 'Açılacak sayfayı seçin');
    if (!errors[`${path}.to`]) checkLink(`${path}.to`);
  });
  each('home.steps', (path) => need(`${path}.title`));
  each('home.extras', (path) => {
    need(`${path}.title`);
    checkLink(`${path}.buttonTo`);
  });
  each('about.range', (path) => need(`${path}.title`));
  each('spaces', (path) => {
    need(`${path}.name`);
    if (getAt(content, path).usageAreas.length === 0) errors[`${path}.usageAreas`] = 'En az bir kullanım alanı seçin, yoksa sayfada ürün çıkmaz';
  });
  each('pages', (path) => need(`${path}.title`));
  return errors;
}
