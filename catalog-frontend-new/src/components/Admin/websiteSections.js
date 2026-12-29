// Paneldeki "Web sitesi" ekranının tarifi: hangi bölümde hangi alanlar düzenlenir.
// path: içerikteki yeri (siteDefaults.js). preview: "Önizle" düğmesinin açtığı sayfa.
// Alan türleri: text (varsayılan), long, image, link, switch, color, areas, list, order
const TITLE = { path: 'title', label: 'Başlık' };
const TEXT = { path: 'text', label: 'Yazı', type: 'long' };
const LONG_HELP = 'Boş satır bırakırsanız yeni paragraf başlar';
const LINK_HELP = 'Listeden bir sayfa seçin veya https:// ile başlayan bir adres yazın';

const HOME_SECTIONS = {
  spaces: 'Uygulama alanları',
  groups: 'Ürün grupları',
  story: 'Koyu zeminli tanıtım',
  steps: 'Fiyat adımları',
  extras: 'Eklediğiniz bölümler',
  band: 'İletişim çağrısı'
};

export const SECTIONS = [
  {
    id: 'iletisim-bilgileri',
    label: 'İletişim bilgileri',
    preview: '/iletisim',
    groups: [
      {
        title: 'Bilgiler',
        text: 'Boş bıraktığınız bilgi sitede görünmez.',
        fields: [
          { path: 'contact.whatsapp', label: 'WhatsApp numarası', required: true, half: true },
          { path: 'contact.phone', label: 'Telefon', half: true },
          { path: 'contact.email', label: 'E-posta', half: true },
          { path: 'contact.hours', label: 'Çalışma saatleri', half: true, placeholder: 'Pazartesi - Cumartesi 09.00 - 18.00' },
          { path: 'contact.address', label: 'Adres', help: 'Harita bağlantısı bu adresten oluşur' },
          { path: 'contact.instagram', label: 'Instagram kullanıcı adı', half: true },
          { path: 'contact.facebook', label: 'Facebook sayfa adı', half: true }
        ]
      },
      {
        title: 'WhatsApp düğmesi',
        fields: [
          { path: 'contact.whatsappButton', label: 'Düğmenin yazısı', required: true },
          { path: 'contact.whatsappMessage', label: 'Hazır mesaj', type: 'long', help: 'Müşteri düğmeye basınca WhatsApp’ta bu mesaj yazılı gelir' }
        ]
      },
      {
        title: 'İletişim sayfası',
        fields: [
          { path: 'contactPage.title', label: 'Başlık', required: true },
          { path: 'contactPage.text', label: 'Yazı', type: 'long' },
          { path: 'contactPage.formTitle', label: 'Form başlığı' },
          { path: 'contactPage.formText', label: 'Form açıklaması', type: 'long' }
        ]
      },
      {
        title: 'İletişim çağrısı',
        text: 'Ana sayfanın ve diğer firma sayfalarının en altında görünür.',
        fields: [
          { path: 'band.title', label: 'Başlık', required: true },
          { path: 'band.text', label: 'Yazı', type: 'long' }
        ]
      }
    ]
  },
  {
    id: 'ana-sayfa',
    label: 'Ana sayfa',
    preview: '/',
    groups: [
      {
        title: 'Açılış',
        fields: [
          { path: 'home.hero.title', label: 'Başlık', required: true },
          { path: 'home.hero.text', label: 'Yazı', type: 'long' },
          { path: 'home.hero.image', label: 'Görsel', type: 'image' },
          { path: 'home.hero.imageAlt', label: 'Görselde ne var?', help: 'Görme engelli ziyaretçilere okunur' },
          { path: 'home.hero.buttonLabel', label: 'Düğme yazısı', half: true },
          { path: 'home.hero.buttonTo', label: 'Düğmenin açtığı sayfa', type: 'link', half: true, help: LINK_HELP }
        ]
      },
      {
        title: 'Bölümlerin sırası',
        text: 'Oklarla sırasını değiştirin, göstermek istemediğinizi kapatın.',
        fields: [{ path: 'home.sections', type: 'order', label: 'Bölümler', names: HOME_SECTIONS }]
      },
      {
        title: 'Bölüm başlıkları',
        fields: [
          { path: 'home.spacesTitle', label: 'Uygulama alanları başlığı', half: true },
          { path: 'home.groupsTitle', label: 'Ürün grupları başlığı', half: true }
        ]
      },
      {
        title: 'Koyu zeminli tanıtım',
        fields: [
          { path: 'home.story.title', label: 'Başlık' },
          { path: 'home.story.text', label: 'Yazı', type: 'long' },
          { path: 'home.story.buttonLabel', label: 'Düğme yazısı', half: true },
          { path: 'home.story.buttonTo', label: 'Düğmenin açtığı sayfa', type: 'link', half: true, help: LINK_HELP }
        ]
      },
      {
        title: 'Fiyat adımları',
        fields: [
          { path: 'home.stepsTitle', label: 'Başlık' },
          { path: 'home.steps', type: 'list', label: 'Adımlar', add: 'Adım ekle', nameKey: 'title', fields: [{ ...TITLE, required: true }, TEXT] }
        ]
      },
      {
        title: 'Eklediğiniz bölümler',
        text: 'Kampanya, yeni ürün veya duyurmak istediğiniz herhangi bir şey için ana sayfaya bölüm ekleyin.',
        fields: [
          {
            path: 'home.extras', type: 'list', label: 'Bölümler', add: 'Bölüm ekle', nameKey: 'title',
            fields: [
              { ...TITLE, required: true },
              { ...TEXT, help: LONG_HELP },
              { path: 'image', label: 'Görsel (isteğe bağlı)', type: 'image' },
              { path: 'buttonLabel', label: 'Düğme yazısı (isteğe bağlı)', half: true },
              { path: 'buttonTo', label: 'Düğmenin açtığı sayfa', type: 'link', half: true, help: LINK_HELP }
            ]
          }
        ]
      }
    ]
  },
  {
    id: 'hakkimizda',
    label: 'Hakkımızda',
    preview: '/hakkimizda',
    groups: [
      {
        title: 'Açılış',
        fields: [
          { path: 'about.title', label: 'Başlık', required: true },
          { path: 'about.text', label: 'Yazı', type: 'long' },
          { path: 'about.image', label: 'Görsel', type: 'image' }
        ]
      },
      {
        title: 'Firma hikayesi',
        fields: [
          { path: 'about.storyTitle', label: 'Başlık' },
          { path: 'about.story', label: 'Hikaye', type: 'long', rows: 10, help: LONG_HELP }
        ]
      },
      {
        title: 'Sunduklarınız',
        fields: [
          { path: 'about.rangeTitle', label: 'Başlık' },
          { path: 'about.range', type: 'list', label: 'Ürün türleri', add: 'Ürün türü ekle', nameKey: 'title', fields: [{ ...TITLE, required: true }, TEXT] }
        ]
      }
    ]
  },
  {
    id: 'uygulama-alanlari',
    label: 'Uygulama alanları',
    preview: '/uygulama-alanlari',
    groups: [
      {
        title: 'Sayfa yazıları',
        fields: [
          { path: 'spacesPage.title', label: 'Başlık', required: true },
          { path: 'spacesPage.text', label: 'Yazı', type: 'long' },
          { path: 'spacesPage.note', label: 'Sayfa altındaki not' }
        ]
      },
      {
        title: 'Alanlar',
        text: 'Her alanın kendi sayfası vardır ve seçtiğiniz kullanım alanlarına uygun ürünleri listeler.',
        fields: [
          {
            path: 'spaces', type: 'list', label: 'Alanlar', add: 'Alan ekle', nameKey: 'name',
            fields: [
              { path: 'name', label: 'Alanın adı', required: true },
              { path: 'summary', label: 'Kısa açıklama', type: 'long' },
              { path: 'image', label: 'Görsel', type: 'image' },
              { path: 'usageAreas', label: 'Kullanım alanları', type: 'areas', required: true, help: 'Bu kullanım alanlarından biri işaretli olan ürünler sayfada çıkar' }
            ]
          }
        ]
      }
    ]
  },
  {
    id: 'ek-sayfalar',
    label: 'Ek sayfalar',
    preview: '/',
    groups: [
      {
        title: 'Sayfalar',
        text: 'Sık sorulan sorular, teslimat bilgisi veya referanslar gibi yeni sayfalar ekleyin. Sayfayı yayınladıktan sonra Menü bölümünden menüye koyabilirsiniz.',
        fields: [
          {
            path: 'pages', type: 'list', label: 'Sayfalar', add: 'Sayfa ekle', nameKey: 'title', pagePath: true,
            fields: [
              { path: 'title', label: 'Sayfa başlığı', required: true },
              { path: 'text', label: 'Giriş yazısı', type: 'long' },
              { path: 'image', label: 'Üst görsel (isteğe bağlı)', type: 'image' },
              {
                path: 'sections', type: 'list', label: 'Sayfanın bölümleri', add: 'Bölüm ekle', nameKey: 'title',
                fields: [TITLE, { ...TEXT, rows: 5, help: LONG_HELP }, { path: 'image', label: 'Görsel (isteğe bağlı)', type: 'image' }]
              }
            ]
          }
        ]
      }
    ]
  },
  {
    id: 'menu',
    label: 'Menü',
    preview: '/',
    groups: [
      {
        title: 'Menü bağlantıları',
        text: 'Üst menüde ve sayfanın altındaki listede bu sırayla görünür.',
        fields: [
          {
            path: 'menu', type: 'list', label: 'Bağlantılar', add: 'Bağlantı ekle', nameKey: 'label',
            fields: [
              { path: 'label', label: 'Menüdeki adı', required: true, half: true },
              { path: 'to', label: 'Açılan sayfa', type: 'link', required: true, half: true, help: LINK_HELP },
              { path: 'visible', label: 'Menüde göster', type: 'switch' }
            ]
          }
        ]
      }
    ]
  },
  {
    id: 'genel',
    label: 'Genel',
    preview: '/',
    groups: [
      {
        title: 'Duyuru şeridi',
        text: 'Bütün sayfaların en üstünde görünür. Tatil, kampanya veya taşınma gibi haberler için kullanın.',
        fields: [
          { path: 'announcement.visible', label: 'Duyuruyu göster', type: 'switch' },
          { path: 'announcement.text', label: 'Duyuru yazısı' },
          { path: 'announcement.to', label: 'Tıklanınca açılan sayfa (isteğe bağlı)', type: 'link', help: LINK_HELP }
        ]
      },
      {
        title: 'Renk',
        fields: [{ path: 'look.color', label: 'Sitenin ana rengi', type: 'color', help: 'Düğmelerde ve bağlantılarda kullanılır. Üstündeki yazı okunsun diye gerekirse biraz koyulaştırılır. Logonun rengi değişmez.' }]
      },
      {
        title: 'Arama sonuçları',
        text: 'Google’da ve tarayıcı sekmesinde görünen bilgiler.',
        fields: [
          { path: 'seo.title', label: 'Ana sayfa başlığı', required: true, help: 'Başına “Rumeli Dekor |” eklenir' },
          { path: 'seo.description', label: 'Site açıklaması', type: 'long', required: true, help: 'Bir iki cümle, en fazla 160 karakter önerilir' }
        ]
      },
      {
        title: 'Katalog sayfası',
        fields: [
          { path: 'catalogPage.title', label: 'Başlık', required: true, half: true },
          { path: 'catalogPage.groupsTitle', label: 'Ürün grupları başlığı', half: true }
        ]
      }
    ]
  }
];

const fieldPaths = (section) => section.groups.flatMap(({ fields }) => fields.map(({ path }) => path));

// Hatalı alanın hangi bölümde olduğunu bulur
export const sectionHasError = (section, errors) =>
  Object.keys(errors).some((key) => fieldPaths(section).some((path) => key === path || key.startsWith(`${path}.`)));
