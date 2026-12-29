// Firma bilgileri. Boş bırakılan alan sitede hiç görünmez, doldurulunca
// iletişim sayfasında ve alt bilgide kendiliğinden çıkar.
export const COMPANY = {
  name: 'Rumeli Dekor',
  whatsapp: '905326111641',
  whatsappDisplay: '0532 611 16 41',
  phone: '0505 290 24 44',
  email: '',
  address: 'Koşu Mah. Medeniyet Cad. No: 101, Yeşilyurt / Malatya',
  mapUrl: 'https://www.google.com/maps/search/?api=1&query=Ko%C5%9Fu%20Mah.%20Medeniyet%20Cad.%20No%3A101%20Ye%C5%9Filyurt%20Malatya',
  hours: '', // ör. 'Pazartesi - Cumartesi 09.00 - 18.00'
  instagram: 'rumelidekorr', // yalnızca kullanıcı adı
  // Hakkımızda sayfasının başındaki firma hikayesi: her satır bir paragraf
  story: [
    'Rumeli Dekor’un temelinde 25 yıllık inşaat tecrübesi var. Bir yapının nasıl yükseldiğini, malzemenin duvarda, zeminde ve cephede nasıl durduğunu yıllarca işin içinde öğrendik.',
    'Bu birikimi sektörün daha az bilinen, özel alanlarına yönelttik. Her yerde karşınıza çıkan standart malzemeler yerine, mekana karakter katan özel dekor ürünlerine odaklandık: el yapımı tuğlalar, kültür taşları, doğal taş mozaikler, desenli porselenler, dekoratif paneller, eskitme bataryalar.',
    'Bugün Malatya Yeşilyurt’ta bu özel malzemelerin satışını yapıyoruz. Ürünlerimize bir inşaatçının gözüyle bakıyor, güzel görünmesi kadar doğru yerde kullanılmasını da önemsiyoruz.'
  ]
};

// Mekanlar, ürünlerdeki kullanım alanlarını müşterinin düşündüğü gibi gruplar.
// usageAreas: yönetim panelindeki "Kullanım alanları" adlarıyla aynı olmalı.
export const SPACES = [
  {
    slug: 'dis-cephe',
    name: 'Dış cephe',
    summary: 'Cephe, söve, saçak ve bina temel alnı için tuğla, taş ve panel kaplamalar.',
    usageAreas: ['Dış Cephe Kaplama', 'Bina Temel Alın Kısmı Kaplama', 'Dış Cephe Pencere Kenar Söve', 'Çatı Saçak Alın Kısmı', 'Çatı Saçak Altı', 'Bina Giriş Üstü Markizlerinizde', 'Villa Giriş Üstü Markizlerinizde']
  },
  {
    slug: 'bahce-ve-havuz',
    name: 'Bahçe ve havuz',
    summary: 'Yürüyüş yolu, bahçe duvarı, kamelya, havuz içi ve havuz kenarı için ürünler.',
    usageAreas: ['Bahçe Yürüyüş Yolu Döşeme', 'Bahçe Duvarı Kaplama & Döşeme', 'Havuz Kenarları Döşeme', 'Havuz İçi Döşeme', 'Kamelya Yapımı']
  },
  {
    slug: 'mutfak',
    name: 'Mutfak',
    summary: 'Tezgah alnı, mutfak duvarı ve ada mutfağın yan yüzeyleri için kaplamalar.',
    usageAreas: ['Tezgah Alın Kısmı Döşeme', 'Mutfak İçi Duvar Döşeme', 'Ada Mutfak Yan Döşeme']
  },
  {
    slug: 'banyo',
    name: 'Banyo',
    summary: 'Banyo, lavabo ve WC duvarları için karo, mozaik, taş ve panel seçenekleri.',
    usageAreas: ['Banyo İçi Duvar Döşeme', 'Lavabo & WC Duvarı']
  },
  {
    slug: 'salon',
    name: 'Salon',
    summary: 'Salon duvarı ve TV ünitesi arkası için dekoratif panel, tuğla ve taş.',
    usageAreas: ['Salon Duvar Döşeme', 'TV Ünite Arkası']
  },
  {
    slug: 'yatak-odasi',
    name: 'Yatak odası',
    summary: 'Yatak başı duvarını öne çıkaran panel, tuğla ve taş kaplamalar.',
    usageAreas: ['Yatak Odası Yatak Başı Duvarı']
  },
  {
    slug: 'magaza-ve-ofis',
    name: 'Mağaza ve ofis',
    summary: 'Vitrin, ara bölme ve iş yeri zeminleri için kaplama ürünleri.',
    usageAreas: ['Mağaza Vitrin Döşeme', 'Mağaza Ara Bölmelerde', 'Ev ve İşyeri Taban Döşemeleri', 'Ev ve İşyeri İç Mekan Taban Döşemeleri Dekor Amaçlı']
  },
  {
    slug: 'bina-girisi',
    name: 'Bina ve villa girişi',
    summary: 'Giriş holü duvarları ve giriş zeminleri için duvar ve zemin kaplamaları.',
    usageAreas: ['Bina Giriş Holü Duvar Döşeme', 'Villa Giriş Holü Duvar Kaplama', 'Bina Girişleri Taban Döşeme']
  }
];

export const spaceImage = (space) => `/site/${space.slug}.webp`;
