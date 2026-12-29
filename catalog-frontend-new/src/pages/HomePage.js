import { Fragment } from 'react';
import { Link } from 'react-router-dom';
import { Box, Button, Container, Typography } from '@mui/material';
import WhatsAppIcon from '@mui/icons-material/WhatsApp';
import ContactBand from '../components/Site/ContactBand';
import ProductGroups from '../components/Site/ProductGroups';
import SpaceGrid from '../components/Site/SpaceGrid';
import TextSection from '../components/Site/TextSection';
import { useSite } from '../context/SiteContext';
import { resizedImage } from '../utils/catalog';
import { externalLink, useContact } from '../utils/contact';
import { linkProps } from '../utils/linkProps';
import usePageTitle from '../utils/usePageTitle';

const SectionHead = ({ title, to, link }) => (
  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, alignItems: 'baseline', justifyContent: 'space-between', mb: { xs: 2, md: 3 } }}>
    <Typography variant="h2" sx={{ fontSize: { xs: '1.5rem', md: '2rem' } }}>{title}</Typography>
    {to && <Button component={Link} to={to} sx={{ px: 0 }}>{link}</Button>}
  </Box>
);

function Hero() {
  const { hero } = useSite().home;
  const { generalWhatsappLink, whatsappButton } = useContact();

  return (
    <Box sx={{ position: 'relative', bgcolor: 'secondary.main', color: '#fff', overflow: 'hidden' }}>
      {hero.image && <Box
        component="img"
        src={resizedImage(hero.image, 1400)}
        alt={hero.imageAlt}
        fetchPriority="high"
        sx={{ display: 'block', width: { xs: '100%', md: '58%' }, height: { xs: 300, md: 600 }, ml: 'auto', objectFit: 'cover', objectPosition: 'center 60%' }}
      />}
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
      <Container maxWidth="lg" sx={{ position: { md: hero.image ? 'absolute' : 'relative' }, inset: { md: 0 }, display: 'flex', alignItems: 'center' }}>
        <Box sx={{ maxWidth: { md: 470 }, py: { xs: 4, md: hero.image ? 0 : 10 } }}>
          <Typography variant="h1" sx={{ fontSize: { xs: '2rem', md: '3rem' }, textWrap: 'balance' }}>
            {hero.title}
          </Typography>
          <Typography sx={{ mt: 2, mb: 3.5, color: '#D5D1CE', fontSize: { md: '1.1rem' }, maxWidth: '42ch' }}>
            {hero.text}
          </Typography>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.5 }}>
            {hero.buttonLabel && <Button variant="contained" size="large" {...linkProps(hero.buttonTo)}>{hero.buttonLabel}</Button>}
            <Button variant="outlined" size="large" color="inherit" startIcon={<WhatsAppIcon />} {...externalLink(generalWhatsappLink)}>{whatsappButton}</Button>
          </Box>
        </Box>
      </Container>
    </Box>
  );
}

// Bölümler panelde sıralanır ve gizlenir (home.sections)
const SECTIONS = {
  spaces: ({ home }) => (
    <Container component="section" maxWidth="lg" sx={{ py: { xs: 5, md: 9 } }}>
      <SectionHead title={home.spacesTitle} to="/uygulama-alanlari" link="Bütün uygulama alanları" />
      <SpaceGrid />
    </Container>
  ),
  groups: ({ home }) => (
    <Box component="section" sx={{ bgcolor: 'background.paper', borderTop: 1, borderBottom: 1, borderColor: 'divider' }}>
      <Container maxWidth="lg" sx={{ py: { xs: 5, md: 9 } }}>
        <SectionHead title={home.groupsTitle} to="/katalog" link="Kataloğun tamamı" />
        <ProductGroups />
      </Container>
    </Box>
  ),
  story: ({ home: { story } }) => (
    <Box component="section" sx={{ bgcolor: 'secondary.main', color: '#fff' }}>
      <Container maxWidth="lg" sx={{ py: { xs: 5, md: 8 }, display: 'grid', gap: { xs: 2, md: 6 }, gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: '1fr 1.4fr' }, alignItems: 'center' }}>
        <Typography variant="h2" sx={{ fontSize: { xs: '1.7rem', md: '2.4rem' }, textWrap: 'balance' }}>{story.title}</Typography>
        <Box>
          <Typography sx={{ color: '#D5D1CE', fontSize: { md: '1.1rem' }, lineHeight: 1.7, whiteSpace: 'pre-line' }}>{story.text}</Typography>
          {story.buttonLabel && story.buttonTo && <Button variant="outlined" color="inherit" {...linkProps(story.buttonTo)} sx={{ mt: 2.5 }}>{story.buttonLabel}</Button>}
        </Box>
      </Container>
    </Box>
  ),
  steps: ({ home }) => home.steps.length > 0 && (
    <Container component="section" maxWidth="lg" sx={{ py: { xs: 5, md: 9 } }}>
      <SectionHead title={home.stepsTitle} />
      <Box component="ol" sx={{ m: 0, p: 0, listStyle: 'none', display: 'grid', gap: { xs: 3, md: 5 }, gridTemplateColumns: { xs: '1fr', md: 'repeat(3, minmax(0, 1fr))' } }}>
        {home.steps.map(({ title, text }, index) => (
          <Box component="li" key={index} sx={{ display: 'flex', gap: 2 }}>
            <Typography aria-hidden sx={{ fontSize: '2.6rem', fontWeight: 800, lineHeight: 1, color: 'accent.main' }}>{index + 1}</Typography>
            <Box>
              <Typography variant="h6" component="h3">{title}</Typography>
              <Typography color="text.secondary">{text}</Typography>
            </Box>
          </Box>
        ))}
      </Box>
    </Container>
  ),
  extras: ({ home }) => home.extras.length > 0 && (
    <Container maxWidth="lg" sx={{ py: { xs: 5, md: 9 }, display: 'grid', gap: { xs: 5, md: 8 } }}>
      {home.extras.map((section, index) => <TextSection key={index} {...section} />)}
    </Container>
  ),
  band: () => <ContactBand />
};

export default function HomePage() {
  const { home } = useSite();
  usePageTitle();

  return (
    <>
      <Hero />
      {home.sections.filter(({ visible }) => visible).map(({ id }) => <Fragment key={id}>{SECTIONS[id]({ home })}</Fragment>)}
    </>
  );
}
