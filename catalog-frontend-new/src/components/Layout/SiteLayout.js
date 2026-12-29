import { Outlet } from 'react-router-dom';
import { Box } from '@mui/material';
import { CatalogProvider } from '../../context/CatalogContext';
import ScrollManager from './ScrollManager';
import SiteFooter from './SiteFooter';
import SiteHeader from './SiteHeader';

export default function SiteLayout() {
  return (
    <CatalogProvider>
      <ScrollManager />
      <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
        <SiteHeader />
        <Box component="main" sx={{ flexGrow: 1 }}>
          <Outlet />
        </Box>
        <SiteFooter />
      </Box>
    </CatalogProvider>
  );
}
