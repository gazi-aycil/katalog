import { Box, Container, Link, Typography } from '@mui/material';
import { Logo } from './Logo';
import { useCatalog } from '../../context/CatalogContext';
import { useSite } from '../../context/SiteContext';
import { useContact } from '../../utils/contact';
import { linkProps } from '../../utils/linkProps';
import { spacePath } from '../../utils/siteContent';

const textSx = { color: '#D5D1CE', py: 0.5, display: 'block', width: 'fit-content', fontSize: '0.9rem' };

const FooterNav = ({ title, links }) => (
  <Box component="nav" aria-label={title}>
    <Typography component="h2" variant="h6" sx={{ mb: 0.5 }}>{title}</Typography>
    {links.map(({ to, label }, index) => (
      <Link key={index} {...linkProps(to)} underline="hover" sx={textSx}>{label}</Link>
    ))}
  </Box>
);

export default function SiteFooter() {
  const { categories } = useCatalog();
  const { menu, spaces } = useSite();
  // WhatsApp düğmesi her sayfanın üst menüsünde olduğu için alt bilgide tekrarlanmaz
  const footerDetails = useContact().contactDetails.filter(({ label }) => label !== 'WhatsApp');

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
        <FooterNav title="Site" links={menu.filter((item) => item.visible)} />
        {spaces.length > 0 && <FooterNav title="Uygulama alanları" links={spaces.map((space) => ({ to: spacePath(space), label: space.name }))} />}
        {categories.length > 0 && (
          <FooterNav title="Ürün grupları" links={categories.map(({ _id, name }) => ({ to: `/kategori/${_id}`, label: name }))} />
        )}
      </Container>
    </Box>
  );
}
