import { Outlet } from 'react-router-dom';
import { Box, Button, Skeleton, Typography } from '@mui/material';
import { useCatalog } from '../../context/CatalogContext';
import CatalogGrid from '../Catalog/CatalogGrid';

// Ürün verisi gelene kadar yükleniyor, gelmezse hata gösterir; gelince içeriği veya alt sayfayı açar
export default function CatalogGate({ children }) {
  const { status, reload } = useCatalog();

  if (status === 'loading') {
    return (
      <Box sx={{ maxWidth: 1200, mx: 'auto', px: { xs: 2, sm: 3 }, py: 4 }} role="status" aria-label="Ürünler yükleniyor">
        <Skeleton width="50%" height={48} />
        <CatalogGrid>
          {Array.from({ length: 8 }, (_, i) => <Skeleton key={i} variant="rounded" height={260} />)}
        </CatalogGrid>
      </Box>
    );
  }

  if (status === 'error') {
    return (
      <Box sx={{ px: 2, py: 10, textAlign: 'center' }} role="alert">
        <Typography variant="h2" component="p" gutterBottom>Ürünler yüklenemedi</Typography>
        <Typography color="text.secondary" sx={{ mb: 3 }}>İnternet bağlantınızı kontrol edip tekrar deneyin.</Typography>
        <Button variant="contained" size="large" onClick={reload}>Tekrar dene</Button>
      </Box>
    );
  }

  return children || <Outlet />;
}
