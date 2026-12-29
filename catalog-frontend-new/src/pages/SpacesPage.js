import { Container, Typography } from '@mui/material';
import ContactBand from '../components/Site/ContactBand';
import SpaceGrid from '../components/Site/SpaceGrid';
import usePageTitle from '../utils/usePageTitle';

const TEXT = 'Kaplamak istediğiniz yeri seçin, oraya uygun ürünler listelensin.';

export default function SpacesPage() {
  usePageTitle('Uygulama alanları', 'Dış cephe, bahçe, havuz, mutfak, banyo, salon, yatak odası, mağaza ve bina girişi için kaplama ürünleri.');

  return (
    <>
      <Container maxWidth="lg" sx={{ py: { xs: 4, md: 7 } }}>
        <Typography variant="h1" sx={{ fontSize: { xs: '1.8rem', md: '2.75rem' } }}>Uygulama alanları</Typography>
        <Typography color="text.secondary" sx={{ mt: 1.5, mb: { xs: 3, md: 5 }, fontSize: { md: '1.05rem' } }}>{TEXT}</Typography>
        <SpaceGrid withSummary />
        <Typography variant="body2" color="text.secondary" sx={{ mt: 4 }}>Görseller, ürünlerin kullanımını gösteren örneklerdir.</Typography>
      </Container>
      <ContactBand />
    </>
  );
}
