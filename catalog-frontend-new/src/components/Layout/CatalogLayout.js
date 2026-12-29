import { Box } from '@mui/material';
import { CatalogProvider } from '../../context/CatalogContext';
import CatalogFooter from './CatalogFooter';
import CatalogHeader from './CatalogHeader';
import CatalogOutlet from './CatalogOutlet';
import ScrollManager from './ScrollManager';

export default function CatalogLayout() {
  return (
    <CatalogProvider>
      <ScrollManager />
      <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
        <CatalogHeader />
        <Box component="main" sx={{ flexGrow: 1 }}>
          <CatalogOutlet />
        </Box>
        <CatalogFooter />
      </Box>
    </CatalogProvider>
  );
}
