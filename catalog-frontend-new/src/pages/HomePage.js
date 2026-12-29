import { Link } from 'react-router-dom';
import { Box, Button, Container, Typography } from '@mui/material';
import WhatsAppIcon from '@mui/icons-material/WhatsApp';
import ContactBand from '../components/Site/ContactBand';
import ProductGroups from '../components/Site/ProductGroups';
import SpaceGrid from '../components/Site/SpaceGrid';
import { externalLink, generalWhatsappLink } from '../utils/contact';
import usePageTitle from '../utils/usePageTitle';

const STEPS = [
  { title: 'Ürünü seçin', text: 'Katalogda mekana, ürün grubuna veya koda göre arayın.' },
  { title: 'Kodunu gönderin', text: 'Ürün sayfasındaki düğme, kodu ve bağlantıyı WhatsApp mesajına hazır yazar.' },
  { title: 'Fiyatını öğrenin', text: 'Kaç metrekare gerektiğini de yazın, fiyatı ve ürün bilgisini mesajla alın.' }
];

const SectionHead = ({ title, to, link }) => (
  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, alignItems: 'baseline', justifyContent: 'space-between', mb: { xs: 2, md: 3 } }}>
    <Typography variant="h2" sx={{ fontSize: { xs: '1.5rem', md: '2rem' } }}>{title}</Typography>
    {to && <Button component={Link} to={to} sx={{ px: 0 }}>{link}</Button>}
  </Box>
);

function Hero() {
  return (
    <Box sx={{ position: 'relative', bgcolor: 'secondary.main', color: '#fff', overflow: 'hidden' }}>
      <Box
        component="img"
        src="/site/ana-sayfa.webp"
        alt="Şöminesi doğal taş mozaikle kaplanmış salon"
        fetchPriority="high"
        sx={{ display: 'block', width: { xs: '100%', md: '58%' }, height: { xs: 300, md: 600 }, ml: 'auto', objectFit: 'cover', objectPosition: 'center 60%' }}
      />
      {/* Koyu yüzeyin kenarı logodaki açık kapının eğimini izler */}
      <Box
        sx={{
          position: { md: 'absolute' },
          inset: { md: '0 auto 0 0' },
          width: { md: '54%' },
          bgcolor: 'secondary.main',
          clipPath: { md: 'polygon(0 0, 78% 0, 100% 100%, 0 100%)' }
        }}
      />
      <Container maxWidth="lg" sx={{ position: { md: 'absolute' }, inset: { md: 0 }, display: 'flex', alignItems: 'center' }}>
        <Box sx={{ maxWidth: { md: 470 }, py: { xs: 4, md: 0 } }}>
          <Typography variant="h1" sx={{ fontSize: { xs: '2rem', md: '3rem' }, textWrap: 'balance' }}>
            Duvar, zemin ve cephe için kaplamalar
          </Typography>
          <Typography sx={{ mt: 2, mb: 3.5, color: '#D5D1CE', fontSize: { md: '1.1rem' }, maxWidth: '42ch' }}>
            Tuğla, taş, panel, porselen ve doğal taş mozaik. Evinize, iş yerinize ve bahçenize uygun olanı katalogdan seçin.
          </Typography>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.5 }}>
            <Button variant="contained" size="large" component={Link} to="/katalog">Kataloğu inceleyin</Button>
            <Button variant="outlined" size="large" color="inherit" startIcon={<WhatsAppIcon />} {...externalLink(generalWhatsappLink)}>WhatsApp’tan yazın</Button>
          </Box>
        </Box>
      </Container>
    </Box>
  );
}

export default function HomePage() {
  usePageTitle();

  return (
    <>
      <Hero />

      <Container component="section" maxWidth="lg" sx={{ py: { xs: 5, md: 9 } }}>
        <SectionHead title="Nereyi yeniliyorsunuz?" to="/uygulama-alanlari" link="Bütün uygulama alanları" />
        <SpaceGrid />
      </Container>

      <Box component="section" sx={{ bgcolor: 'background.paper', borderTop: 1, borderBottom: 1, borderColor: 'divider' }}>
        <Container maxWidth="lg" sx={{ py: { xs: 5, md: 9 } }}>
          <SectionHead title="Ürün grupları" to="/katalog" link="Kataloğun tamamı" />
          <ProductGroups />
        </Container>
      </Box>

      <Box component="section" sx={{ bgcolor: 'secondary.main', color: '#fff' }}>
        <Container maxWidth="lg" sx={{ py: { xs: 5, md: 8 }, display: 'grid', gap: { xs: 2, md: 6 }, gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: '1fr 1.4fr' }, alignItems: 'center' }}>
          <Typography variant="h2" sx={{ fontSize: { xs: '1.7rem', md: '2.4rem' }, textWrap: 'balance' }}>25 yıllık inşaat tecrübesi, özel dekor malzemeleri</Typography>
          <Box>
            <Typography sx={{ color: '#D5D1CE', fontSize: { md: '1.1rem' }, lineHeight: 1.7 }}>
              Yılların inşaat birikimini sektörün özel alanlarına yönelttik. Malatya Yeşilyurt’ta, standart malzemelerin dışında bir görünüm arayanlar için dekor ürünleri satıyoruz.
            </Typography>
            <Button variant="outlined" color="inherit" component={Link} to="/hakkimizda" sx={{ mt: 2.5 }}>Hikayemizi okuyun</Button>
          </Box>
        </Container>
      </Box>

      <Container component="section" maxWidth="lg" sx={{ py: { xs: 5, md: 9 } }}>
        <SectionHead title="Fiyat nasıl alınır?" />
        <Box component="ol" sx={{ m: 0, p: 0, listStyle: 'none', display: 'grid', gap: { xs: 3, md: 5 }, gridTemplateColumns: { xs: '1fr', md: 'repeat(3, minmax(0, 1fr))' } }}>
          {STEPS.map(({ title, text }, index) => (
            <Box component="li" key={title} sx={{ display: 'flex', gap: 2 }}>
              <Typography aria-hidden sx={{ fontSize: '2.6rem', fontWeight: 800, lineHeight: 1, color: 'accent.main' }}>{index + 1}</Typography>
              <Box>
                <Typography variant="h6" component="h3">{title}</Typography>
                <Typography color="text.secondary">{text}</Typography>
              </Box>
            </Box>
          ))}
        </Box>
      </Container>

      <ContactBand />
    </>
  );
}
