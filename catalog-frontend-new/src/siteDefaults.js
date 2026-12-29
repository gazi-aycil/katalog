// Sitenin ilk içeriği. Panelden kaydedilen içerik (Yönetim > Web sitesi) bunun yerine geçer;
// sunucuya ulaşılamazsa veya panelden hiç kayıt yapılmadıysa site bu değerlerle açılır.
// Uzun yazılarda boş satır yeni paragraf başlatır.
export const DEFAULT_CONTENT = {
  // Boş bırakılan iletişim bilgisi sitede görünmez
  contact: {
    whatsapp: '0505 290 24 44',
    phone: '0505 290 24 44',
    email: '',
    address: 'Koşu Mah. Medeniyet Cad. No: 101, Yeşilyurt / Malatya',
    hours: '',
    instagram: 'rumelidekorr',
    facebook: '',
    whatsappButton: 'WhatsApp’tan yazın',
    whatsappMessage: 'Merhaba, ürünleriniz hakkında bilgi almak istiyorum.'
  },
  announcement: { visible: false, text: '', to: '' },
  look: { color: '#DD4F14' },
  seo: {
    title: 'Duvar, zemin ve cephe kaplamaları',
    description: 'Rumeli Dekor, Malatya: duvar panelleri, tuğla ve taş kaplamalar, porselen karo, doğal taş mozaik, dış mekan ürünleri ve bataryalar.'
  },
  menu: [
    { label: 'Ürün kataloğu', to: '/katalog', visible: true },
    { label: 'Uygulama alanları', to: '/uygulama-alanlari', visible: true },
    { label: 'Hakkımızda', to: '/hakkimizda', visible: true },
    { label: 'İletişim', to: '/iletisim', visible: true }
  ],
  home: {
    hero: {
      title: 'Duvar, zemin ve cephe için kaplamalar',
      text: 'Tuğla, taş, panel, porselen ve doğal taş mozaik. Evinize, iş yerinize ve bahçenize uygun olanı katalogdan seçin.',
      image: '/site/ana-sayfa.webp',
      imageAlt: 'Şöminesi doğal taş mozaikle kaplanmış salon',
      buttonLabel: 'Kataloğu inceleyin',
      buttonTo: '/katalog'
    },
    // Ana sayfa bölümlerinin sırası ve görünürlüğü
    sections: [
      { id: 'spaces', visible: true },
      { id: 'groups', visible: true },
      { id: 'story', visible: true },
      { id: 'steps', visible: true },
      { id: 'extras', visible: true },
      { id: 'band', visible: true }
    ],
    spacesTitle: 'Nereyi yeniliyorsunuz?',
    groupsTitle: 'Ürün grupları',
    story: {
      title: '25 yıllık inşaat tecrübesi, özel dekor malzemeleri',
      text: 'Yılların inşaat birikimini sektörün özel alanlarına yönelttik. Malatya Yeşilyurt’ta, standart malzemelerin dışında bir görünüm arayanlar için dekor ürünleri satıyoruz.',
      buttonLabel: 'Hikayemizi okuyun',
      buttonTo: '/hakkimizda'
    },
    stepsTitle: 'Fiyat nasıl alınır?',
    steps: [
      { title: 'Ürünü seçin', text: 'Katalogda mekana, ürün grubuna veya koda göre arayın.' },
      { title: 'Kodunu gönderin', text: 'Ürün sayfasındaki düğme, kodu ve bağlantıyı WhatsApp mesajına hazır yazar.' },
      { title: 'Fiyatını öğrenin', text: 'Kaç metrekare gerektiğini de yazın, fiyatı ve ürün bilgisini mesajla alın.' }
    ],
    extras: []
  },
  about: {
    title: 'Hakkımızda',
    text: '25 yıllık inşaat tecrübemizi, mekanlara karakter katan özel dekor malzemelerine taşıdık.',
    image: '/site/hakkimizda.webp',
    storyTitle: 'Hikayemiz',
    story: [
      'Rumeli Dekor’un temelinde 25 yıllık inşaat tecrübesi var. Bir yapının nasıl yükseldiğini, malzemenin duvarda, zeminde ve cephede nasıl durduğunu yıllarca işin içinde öğrendik.',
      'Bu birikimi sektörün daha az bilinen, özel alanlarına yönelttik. Her yerde karşınıza çıkan standart malzemeler yerine, mekana karakter katan özel dekor ürünlerine odaklandık: el yapımı tuğlalar, kültür taşları, doğal taş mozaikler, desenli porselenler, dekoratif paneller, eskitme bataryalar.',
      'Bugün Malatya Yeşilyurt’ta bu özel malzemelerin satışını yapıyoruz. Ürünlerimize bir inşaatçının gözüyle bakıyor, güzel görünmesi kadar doğru yerde kullanılmasını da önemsiyoruz.'
    ].join('\n\n'),
    rangeTitle: 'Neler sunuyoruz?',
    range: [
      { title: 'Duvar panelleri', text: 'Strafor, flex, polimer ve PVC paneller. Mermer, ahşap, beton, kaya, taş ve tuğla desenleri.' },
      { title: 'Tuğla kaplama', text: 'El yapımı, klinker, cotto, degrade ve çubuk tuğla.' },
      { title: 'Kültür tuğlası ve kültür taşı', text: 'Eski tuğla ve doğal taş görünümünü duvara taşıyan kaplamalar.' },
      { title: 'Porselen ve doğal taş', text: 'Porselen karo, seramik, porselen mozaik ve doğal taş mozaik.' },
      { title: 'Duvar karosu', text: 'Kabartmalı, düz renk dekoratif duvar karoları.' },
      { title: 'Dış mekan zeminleri', text: 'Wash beton ve terrazzo karolar.' },
      { title: 'Tamamlayıcı ürünler', text: 'Eskitme bataryalar, hamam tasları ve döküm posta kutuları.' }
    ]
  },
  spacesPage: {
    title: 'Uygulama alanları',
    text: 'Kaplamak istediğiniz yeri seçin, oraya uygun ürünler listelensin.',
    note: 'Görseller, ürünlerin kullanımını gösteren örneklerdir.'
  },
  // Mekanlar, ürünlerdeki kullanım alanlarını müşterinin düşündüğü gibi gruplar.
  // usageAreas: paneldeki "Kullanım alanları" adlarıyla aynı olmalı.
  spaces: [
    {
      slug: 'dis-cephe',
      name: 'Dış cephe',
      image: '/site/dis-cephe.webp',
      summary: 'Cephe, söve, saçak ve bina temel alnı için tuğla, taş ve panel kaplamalar.',
      usageAreas: ['Dış Cephe Kaplama', 'Bina Temel Alın Kısmı Kaplama', 'Dış Cephe Pencere Kenar Söve', 'Çatı Saçak Alın Kısmı', 'Çatı Saçak Altı', 'Bina Giriş Üstü Markizlerinizde', 'Villa Giriş Üstü Markizlerinizde']
    },
    {
      slug: 'bahce-ve-havuz',
      name: 'Bahçe ve havuz',
      image: '/site/bahce-ve-havuz.webp',
      summary: 'Yürüyüş yolu, bahçe duvarı, kamelya, havuz içi ve havuz kenarı için ürünler.',
      usageAreas: ['Bahçe Yürüyüş Yolu Döşeme', 'Bahçe Duvarı Kaplama & Döşeme', 'Havuz Kenarları Döşeme', 'Havuz İçi Döşeme', 'Kamelya Yapımı']
    },
    {
      slug: 'mutfak',
      name: 'Mutfak',
      image: '/site/mutfak.webp',
      summary: 'Tezgah alnı, mutfak duvarı ve ada mutfağın yan yüzeyleri için kaplamalar.',
      usageAreas: ['Tezgah Alın Kısmı Döşeme', 'Mutfak İçi Duvar Döşeme', 'Ada Mutfak Yan Döşeme']
    },
    {
      slug: 'banyo',
      name: 'Banyo',
      image: '/site/banyo.webp',
      summary: 'Banyo, lavabo ve WC duvarları için karo, mozaik, taş ve panel seçenekleri.',
      usageAreas: ['Banyo İçi Duvar Döşeme', 'Lavabo & WC Duvarı']
    },
    {
      slug: 'salon',
      name: 'Salon',
      image: '/site/salon.webp',
      summary: 'Salon duvarı ve TV ünitesi arkası için dekoratif panel, tuğla ve taş.',
      usageAreas: ['Salon Duvar Döşeme', 'TV Ünite Arkası']
    },
    {
      slug: 'yatak-odasi',
      name: 'Yatak odası',
      image: '/site/yatak-odasi.webp',
      summary: 'Yatak başı duvarını öne çıkaran panel, tuğla ve taş kaplamalar.',
      usageAreas: ['Yatak Odası Yatak Başı Duvarı']
    },
    {
      slug: 'magaza-ve-ofis',
      name: 'Mağaza ve ofis',
      image: '/site/magaza-ve-ofis.webp',
      summary: 'Vitrin, ara bölme ve iş yeri zeminleri için kaplama ürünleri.',
      usageAreas: ['Mağaza Vitrin Döşeme', 'Mağaza Ara Bölmelerde', 'Ev ve İşyeri Taban Döşemeleri', 'Ev ve İşyeri İç Mekan Taban Döşemeleri Dekor Amaçlı']
    },
    {
      slug: 'bina-girisi',
      name: 'Bina ve villa girişi',
      image: '/site/bina-girisi.webp',
      summary: 'Giriş holü duvarları ve giriş zeminleri için duvar ve zemin kaplamaları.',
      usageAreas: ['Bina Giriş Holü Duvar Döşeme', 'Villa Giriş Holü Duvar Kaplama', 'Bina Girişleri Taban Döşeme']
    }
  ],
  catalogPage: { title: 'Ürün kataloğu', groupsTitle: 'Ürün grupları' },
  contactPage: {
    title: 'İletişim',
    text: 'Fiyat, ölçü ve ürün sorularınızı bize yazın. Ürün kodunu eklerseniz hangi ürünü sorduğunuzu hemen anlarız.',
    formTitle: 'Mesajınızı hazırlayın',
    formText: 'Yazdıklarınız WhatsApp’ta hazır mesaj olarak açılır, siz gönderirsiniz.'
  },
  // Sayfaların altındaki iletişim çağrısı
  band: {
    title: 'Aklınızda bir ürün mü var?',
    text: 'Ürünün kodunu veya aradığınız görünümü yazın, fiyat ve ölçü bilgisini WhatsApp’tan alın.'
  },
  // Panelden eklenen sayfalar: /sayfa/<slug>
  pages: []
};

// Listelere eklenen yeni kaydın boş hâli; anahtar listenin içerikteki yeridir
export const EMPTY_ITEMS = {
  menu: { label: '', to: '', visible: true },
  'home.sections': { id: '', visible: true },
  'home.steps': { title: '', text: '' },
  'home.extras': { title: '', text: '', image: '', buttonLabel: '', buttonTo: '' },
  'about.range': { title: '', text: '' },
  spaces: { slug: '', name: '', image: '', summary: '', usageAreas: [] },
  'spaces.usageAreas': '',
  pages: { slug: '', title: '', text: '', image: '', sections: [] },
  'pages.sections': { title: '', text: '', image: '' }
};
