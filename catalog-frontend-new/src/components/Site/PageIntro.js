import { Box, Container, Typography } from '@mui/material';
import { resizedImage } from '../../utils/catalog';

// Firma sayfalarının açılışı: solda başlık ve metin, sağda logodaki kapı gibi eğik kesilmiş görsel
export default function PageIntro({ title, text, image, children }) {
  return (
    <Box sx={{ bgcolor: 'background.paper' }}>
      <Container maxWidth="lg" sx={{ display: 'grid', gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'repeat(2, minmax(0, 1fr))' }, gap: { xs: 3, md: 6 }, alignItems: 'center', py: { xs: 3.5, md: 0 } }}>
        <Box sx={{ py: { md: 6 } }}>
          {children}
          <Typography variant="h1" sx={{ fontSize: { xs: '1.8rem', md: '2.75rem' }, textWrap: 'balance', overflowWrap: 'anywhere' }}>{title}</Typography>
          <Typography color="text.secondary" sx={{ mt: 2, maxWidth: '50ch', fontSize: { md: '1.05rem' }, whiteSpace: 'pre-line' }}>{text}</Typography>
        </Box>
        {image && <Box
          component="img"
          src={resizedImage(image, 1200)}
          alt=""
          sx={{ display: 'block', width: '100%', height: { xs: 220, md: 380 }, objectFit: 'cover', clipPath: 'polygon(0 9%, 100% 0, 100% 100%, 0 91%)' }}
        />}
      </Container>
    </Box>
  );
}
