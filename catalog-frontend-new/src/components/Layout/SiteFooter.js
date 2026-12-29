import { Link as RouterLink } from 'react-router-dom';
import { Box, Container, Link, Typography } from '@mui/material';
import { Logo } from './Logo';
import { SPACES } from '../../company';
import { useCatalog } from '../../context/CatalogContext';
import { contactDetails } from '../../utils/contact';

// WhatsApp düğmesi her sayfanın üst menüsünde olduğu için alt bilgide tekrarlanmaz
const footerDetails = contactDetails.filter(({ label }) => label !== 'WhatsApp');

const textSx = { color: '#D5D1CE', py: 0.5, display: 'block', width: 'fit-content', fontSize: '0.9rem' };

const FooterNav = ({ title, links }) => (
  <Box component="nav" aria-label={title}>
    <Typography component="h2" variant="h6" sx={{ mb: 0.5 }}>{title}</Typography>
    {links.map(({ to, label }) => (
      <Link key={to} component={RouterLink} to={to} underline="hover" sx={textSx}>{label}</Link>
    ))}
  </Box>
);

export default function SiteFooter() {
  const { categories } = useCatalog();

  return (
    <Box component="footer" sx={{ bgcolor: 'secondary.main', color: '#fff' }}>
      <Container maxWidth="lg" sx={{ py: 6, display: 'grid', gap: 4, gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', md: '1.3fr 1fr 1fr 1.5fr' } }}>
        <Box>
          <Logo height={66} dark />
          <Box sx={{ mt: 2 }}>
            {footerDetails.map(({ label, text, href }) =>
              href ? (
                <Link key={label} href={href} target="_blank" rel="noopener noreferrer" underline="hover" sx={textSx}>{label}: {text}</Link>
              ) : (
                <Typography key={label} sx={textSx}>{label}: {text}</Typography>
              )
            )}
          </Box>
        </Box>
        <FooterNav
          title="Site"
          links={[
            { to: '/katalog', label: 'Ürün kataloğu' },
            { to: '/uygulama-alanlari', label: 'Uygulama alanları' },
            { to: '/hakkimizda', label: 'Hakkımızda' },
            { to: '/iletisim', label: 'İletişim' }
          ]}
        />
        <FooterNav title="Uygulama alanları" links={SPACES.map(({ slug, name }) => ({ to: `/uygulama-alanlari/${slug}`, label: name }))} />
        {categories.length > 0 && (
          <FooterNav title="Ürün grupları" links={categories.map(({ _id, name }) => ({ to: `/kategori/${_id}`, label: name }))} />
        )}
      </Container>
    </Box>
  );
}
