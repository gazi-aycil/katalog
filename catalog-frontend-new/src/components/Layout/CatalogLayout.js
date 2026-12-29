import { Outlet } from 'react-router-dom';
import { Box, Button, Container, Skeleton, Typography } from '@mui/material';
import { CatalogProvider, useCatalog } from '../../context/CatalogContext';
import CatalogGrid from '../Catalog/CatalogGrid';
import CatalogFooter from './CatalogFooter';
import CatalogHeader from './CatalogHeader';
import ScrollManager from './ScrollManager';

function CatalogContent() {
  const { status, reload } = useCatalog();

  if (status === 'loading') {
    return (
      <Container maxWidth="lg" sx={{ py: 6 }} role="status" aria-label="Katalog yükleniyor">
        <Skeleton width="50%" height={48} />
        <CatalogGrid>
          {Array.from({ length: 8 }, (_, i) => <Skeleton key={i} variant="rounded" height={260} />)}
        </CatalogGrid>
      </Container>
    );
  }

  if (status === 'error') {
    return (
      <Container maxWidth="sm" sx={{ py: 12, textAlign: 'center' }} role="alert">
        <Typography variant="h2" component="h1" gutterBottom>Katalog yüklenemedi</Typography>
        <Typography color="text.secondary" sx={{ mb: 3 }}>İnternet bağlantınızı kontrol edip tekrar deneyin.</Typography>
        <Button variant="contained" size="large" onClick={reload}>Tekrar dene</Button>
      </Container>
    );
  }

  return <Outlet />;
}

export default function CatalogLayout() {
  return (
    <CatalogProvider>
      <ScrollManager />
      <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
        <CatalogHeader />
        <Box component="main" sx={{ flexGrow: 1 }}>
          <CatalogContent />
        </Box>
        <CatalogFooter />
      </Box>
    </CatalogProvider>
  );
}
