import { Link } from 'react-router-dom';
import { Button, Container, Typography } from '@mui/material';
import usePageTitle from '../utils/usePageTitle';

export default function NotFound() {
  usePageTitle('Sayfa bulunamadı');
  return (
    <Container maxWidth="sm" sx={{ py: 12, textAlign: 'center' }}>
      <Typography variant="h2" component="h1" gutterBottom>Sayfa bulunamadı</Typography>
      <Typography color="text.secondary" sx={{ mb: 3 }}>Aradığınız sayfa veya ürün kaldırılmış olabilir.</Typography>
      <Button variant="contained" size="large" component={Link} to="/katalog">Kataloğu aç</Button>
    </Container>
  );
}
