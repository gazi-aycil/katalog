import { useParams } from 'react-router-dom';
import { Box, Container, Typography } from '@mui/material';
import ContactBand from '../components/Site/ContactBand';
import PageIntro from '../components/Site/PageIntro';
import TextSection from '../components/Site/TextSection';
import { useSite } from '../context/SiteContext';
import usePageTitle from '../utils/usePageTitle';
import NotFound from './NotFound';

function PageContent({ page }) {
  usePageTitle(page.title, page.text || undefined);

  return (
    <>
      {page.image ? (
        <PageIntro title={page.title} text={page.text} image={page.image} />
      ) : (
        <Container maxWidth="lg" sx={{ pt: { xs: 4, md: 7 } }}>
          <Typography variant="h1" sx={{ fontSize: { xs: '1.8rem', md: '2.75rem' }, textWrap: 'balance', overflowWrap: 'anywhere' }}>{page.title}</Typography>
          {page.text && <Typography color="text.secondary" sx={{ mt: 1.5, maxWidth: '60ch', fontSize: { md: '1.05rem' }, whiteSpace: 'pre-line' }}>{page.text}</Typography>}
        </Container>
      )}
      <Container maxWidth="lg" sx={{ py: { xs: 4, md: 7 } }}>
        <Box sx={{ display: 'grid', gap: { xs: 5, md: 8 } }}>
          {page.sections.map((section, index) => <TextSection key={index} {...section} />)}
        </Box>
      </Container>
      <ContactBand />
    </>
  );
}

// Panelden eklenen sayfa
export default function CustomPage() {
  const { slug } = useParams();
  const page = useSite().pages.find((item) => item.slug === slug);
  return page ? <PageContent page={page} /> : <NotFound />;
}
