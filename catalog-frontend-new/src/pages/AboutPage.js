import { Link } from 'react-router-dom';
import { Box, Button, Container, Typography } from '@mui/material';
import ContactBand from '../components/Site/ContactBand';
import PageIntro from '../components/Site/PageIntro';
import Paragraphs from '../components/Site/Paragraphs';
import { useSite } from '../context/SiteContext';
import usePageTitle from '../utils/usePageTitle';

export default function AboutPage() {
  const { about } = useSite();
  usePageTitle(about.title, about.text);

  return (
    <>
      <PageIntro title={about.title} text={about.text} image={about.image} />

      <Container maxWidth="lg" sx={{ py: { xs: 5, md: 8 } }}>
        {about.story && (
          <Box component="section" sx={{ display: 'grid', gap: { xs: 2, md: 6 }, gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: '1fr 2fr' }, mb: { xs: 5, md: 8 } }}>
            <Typography variant="h2">{about.storyTitle}</Typography>
            <Paragraphs text={about.story} />
          </Box>
        )}

        {about.range.length > 0 && <Box component="section" sx={{ display: 'grid', gap: { xs: 2, md: 6 }, gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: '1fr 2fr' } }}>
          <Box>
            <Typography variant="h2">{about.rangeTitle}</Typography>
            <Button variant="outlined" color="secondary" component={Link} to="/katalog" sx={{ mt: 2 }}>Kataloğu açın</Button>
          </Box>
          <Box component="dl" sx={{ m: 0 }}>
            {about.range.map(({ title, text }, index) => (
              <Box key={index} sx={{ py: 2, borderTop: 1, borderColor: 'divider', display: 'grid', gap: { xs: 0.5, sm: 3 }, gridTemplateColumns: { xs: '1fr', sm: '1fr 1.6fr' } }}>
                <Typography component="dt" sx={{ fontWeight: 700 }}>{title}</Typography>
                <Typography component="dd" color="text.secondary" sx={{ m: 0 }}>{text}</Typography>
              </Box>
            ))}
          </Box>
        </Box>}
      </Container>
      <ContactBand />
    </>
  );
}
