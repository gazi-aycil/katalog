import { Link } from 'react-router-dom';
import { Box, Button, Container, Typography } from '@mui/material';
import ContactBand from '../components/Site/ContactBand';
import PageIntro from '../components/Site/PageIntro';
import { COMPANY } from '../company';
import usePageTitle from '../utils/usePageTitle';

const RANGE = [
  { title: 'Duvar panelleri', text: 'Strafor, flex, polimer ve PVC paneller. Mermer, ahşap, beton, kaya, taş ve tuğla desenleri.' },
  { title: 'Tuğla kaplama', text: 'El yapımı, klinker, cotto, degrade ve çubuk tuğla.' },
  { title: 'Kültür tuğlası ve kültür taşı', text: 'Eski tuğla ve doğal taş görünümünü duvara taşıyan kaplamalar.' },
  { title: 'Porselen ve doğal taş', text: 'Porselen karo, seramik, porselen mozaik ve doğal taş mozaik.' },
  { title: 'Duvar karosu', text: 'Kabartmalı, düz renk dekoratif duvar karoları.' },
  { title: 'Dış mekan zeminleri', text: 'Wash beton ve terrazzo karolar.' },
  { title: 'Tamamlayıcı ürünler', text: 'Eskitme bataryalar, hamam tasları ve döküm posta kutuları.' }
];

export default function AboutPage() {
  usePageTitle('Hakkımızda', 'Rumeli Dekor, 25 yıllık inşaat tecrübesiyle Malatya’da özel dekor malzemeleri satışı yapar.');

  return (
    <>
      <PageIntro
        title="Hakkımızda"
        text="25 yıllık inşaat tecrübemizi, mekanlara karakter katan özel dekor malzemelerine taşıdık."
        image="/site/hakkimizda.webp"
      />

      <Container maxWidth="lg" sx={{ py: { xs: 5, md: 8 } }}>
        {COMPANY.story.length > 0 && (
          <Box component="section" sx={{ display: 'grid', gap: { xs: 2, md: 6 }, gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: '1fr 2fr' }, mb: { xs: 5, md: 8 } }}>
            <Typography variant="h2">Hikayemiz</Typography>
            <Box sx={{ maxWidth: '68ch', '& p + p': { mt: 2 } }}>
              {COMPANY.story.map((paragraph) => <Typography key={paragraph} sx={{ fontSize: '1.05rem', lineHeight: 1.7 }}>{paragraph}</Typography>)}
            </Box>
          </Box>
        )}

        <Box component="section" sx={{ display: 'grid', gap: { xs: 2, md: 6 }, gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: '1fr 2fr' } }}>
          <Box>
            <Typography variant="h2">Neler sunuyoruz?</Typography>
            <Button variant="outlined" color="secondary" component={Link} to="/katalog" sx={{ mt: 2 }}>Kataloğu açın</Button>
          </Box>
          <Box component="dl" sx={{ m: 0 }}>
            {RANGE.map(({ title, text }) => (
              <Box key={title} sx={{ py: 2, borderTop: 1, borderColor: 'divider', display: 'grid', gap: { xs: 0.5, sm: 3 }, gridTemplateColumns: { xs: '1fr', sm: '1fr 1.6fr' } }}>
                <Typography component="dt" sx={{ fontWeight: 700 }}>{title}</Typography>
                <Typography component="dd" color="text.secondary" sx={{ m: 0 }}>{text}</Typography>
              </Box>
            ))}
          </Box>
        </Box>
      </Container>
      <ContactBand />
    </>
  );
}
