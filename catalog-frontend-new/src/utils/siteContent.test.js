import { DEFAULT_CONTENT } from '../siteDefaults';
import { getAt, internationalPhone, mergeContent, paragraphs, prepareContent, setAt, slugify, validateContent } from './siteContent';

test('kayıt yoksa ve kayıt bozuksa varsayılan içerik kullanılır', () => {
  expect(mergeContent(null)).toEqual(DEFAULT_CONTENT);
  const merged = mergeContent({ contact: 5, home: { hero: { title: 'Yeni', text: null }, steps: 'x' }, menu: [null, 'a', { label: 'A' }], fazla: 1 });
  expect(merged.contact).toEqual(DEFAULT_CONTENT.contact);
  expect(merged.home.hero.title).toBe('Yeni');
  expect(merged.home.hero.text).toBe(DEFAULT_CONTENT.home.hero.text);
  expect(merged.home.steps).toEqual(DEFAULT_CONTENT.home.steps);
  expect(merged.menu).toEqual([{ label: 'A', to: '', visible: true }]);
  expect(merged).not.toHaveProperty('fazla');
  expect(mergeContent({ look: { color: 'kötü' } }).look.color).toBe('#DD4F14');
});

test('boşaltılan yazı ve silinen liste kaydı geri gelmez', () => {
  const merged = mergeContent({ contact: { phone: '' }, spaces: [], pages: [{ title: 'S', slug: 's', sections: [{ title: 'B' }] }] });
  expect(merged.contact.phone).toBe('');
  expect(merged.spaces).toEqual([]);
  expect(merged.pages[0].sections).toEqual([{ title: 'B', text: '', image: '' }]);
});

test('ana sayfa bölümleri eksilmez, sıra korunur', () => {
  const { sections } = mergeContent({ home: { sections: [{ id: 'steps', visible: false }, { id: 'yok' }, { id: 'steps', visible: true }] } }).home;
  expect(sections[0]).toEqual({ id: 'steps', visible: false });
  expect(sections.map(({ id }) => id).sort()).toEqual(['band', 'extras', 'groups', 'spaces', 'steps', 'story']);
});

test('varsayılan içerik geçerlidir', () => {
  expect(validateContent(DEFAULT_CONTENT)).toEqual({});
});

test('hatalı alanlar bulunur', () => {
  let content = setAt(DEFAULT_CONTENT, 'contact.whatsapp', '123');
  content = setAt(content, 'menu.0.to', '/sayfa/yok');
  content = setAt(content, 'home.hero.buttonTo', 'javascript:alert(1)');
  content = setAt(content, 'spaces.1.usageAreas', []);
  content = setAt(content, 'look.color', 'kırmızı');
  expect(Object.keys(validateContent(content)).sort()).toEqual(['contact.whatsapp', 'home.hero.buttonTo', 'look.color', 'menu.0.to', 'spaces.1.usageAreas']);
  expect(getAt(DEFAULT_CONTENT, 'menu.0.to')).toBe('/katalog');
});

test('adres yalnızca yeni kayda verilir ve benzersizdir', () => {
  const space = DEFAULT_CONTENT.spaces[0];
  const { spaces, contact } = prepareContent({
    ...DEFAULT_CONTENT,
    contact: { ...DEFAULT_CONTENT.contact, instagram: 'https://www.instagram.com/deneme/?hl=tr' },
    spaces: [{ ...space, name: 'Cephe' }, { ...space, slug: '', name: ' Dış Cephe ' }]
  });
  expect(spaces.map(({ slug, name }) => [slug, name])).toEqual([['dis-cephe', 'Cephe'], ['dis-cephe-2', 'Dış Cephe']]);
  expect(contact.instagram).toBe('deneme');
  expect(slugify('Şömine & IŞIK İşleri!')).toBe('somine-isik-isleri');
});

test('telefon ve paragraflar', () => {
  expect(internationalPhone('0505 290 24 44')).toBe('905052902444');
  expect(internationalPhone('+90 505 290 24 44')).toBe('905052902444');
  expect(paragraphs('a\nb\n\n  \nc\n')).toEqual(['a\nb', 'c']);
});
