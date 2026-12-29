import { Link as RouterLink } from 'react-router-dom';
import { Box, Container, Link, Typography } from '@mui/material';
import { Logo } from './Logo';
import { useCatalog } from '../../context/CatalogContext';
import { WHATSAPP_DISPLAY, generalWhatsappLink } from '../../utils/contact';

const linkSx = { color: '#D5D1CE', py: 0.5, display: 'block', width: 'fit-content', fontSize: '0.9rem' };

export default function CatalogFooter() {
  const { categories } = useCatalog();

  return (
    <Box component="footer" sx={{ bgcolor: 'secondary.main', color: '#fff' }}>
      <Container maxWidth="lg" sx={{ py: 5, display: 'grid', gap: 4, gridTemplateColumns: { xs: '1fr', md: '1fr 1fr 2fr' } }}>
        <Logo height={66} dark />
        <Box>
          <Typography component="h2" variant="h6" sx={{ mb: 0.5 }}>İletişim</Typography>
          <Link href={generalWhatsappLink} target="_blank" rel="noopener noreferrer" underline="hover" sx={linkSx}>
            WhatsApp: {WHATSAPP_DISPLAY}
          </Link>
        </Box>
        {categories.length > 0 && (
          <Box component="nav" aria-labelledby="footer-categories">
            <Typography id="footer-categories" component="h2" variant="h6" sx={{ mb: 0.5 }}>Kategoriler</Typography>
            <Box sx={{ columnCount: { xs: 1, sm: 2 } }}>
              {categories.map((category) => (
                <Link key={category._id} component={RouterLink} to={`/kategori/${category._id}`} underline="hover" sx={linkSx}>
                  {category.name}
                </Link>
              ))}
            </Box>
          </Box>
        )}
      </Container>
    </Box>
  );
}
