import { Container, Typography } from '@mui/material';
import ContactBand from '../components/Site/ContactBand';
import SpaceGrid from '../components/Site/SpaceGrid';
import { useSite } from '../context/SiteContext';
import usePageTitle from '../utils/usePageTitle';

export default function SpacesPage() {
  const { spacesPage, spaces } = useSite();
  usePageTitle(spacesPage.title, spaces.length > 0 ? `${spaces.map(({ name }) => name).join(', ')} için kaplama ürünleri.` : undefined);

  return (
    <>
      <Container maxWidth="lg" sx={{ py: { xs: 4, md: 7 } }}>
        <Typography variant="h1" sx={{ fontSize: { xs: '1.8rem', md: '2.75rem' } }}>{spacesPage.title}</Typography>
        <Typography color="text.secondary" sx={{ mt: 1.5, mb: { xs: 3, md: 5 }, fontSize: { md: '1.05rem' } }}>{spacesPage.text}</Typography>
        <SpaceGrid withSummary />
        {spacesPage.note && <Typography variant="body2" color="text.secondary" sx={{ mt: 4 }}>{spacesPage.note}</Typography>}
      </Container>
      <ContactBand />
    </>
  );
}
