import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import {
  AppBar, Box, Divider, Drawer, IconButton, List, ListItemButton, ListItemIcon, ListItemText, Toolbar
} from '@mui/material';
import CategoryIcon from '@mui/icons-material/AccountTreeOutlined';
import CloseIcon from '@mui/icons-material/Close';
import DashboardIcon from '@mui/icons-material/SpaceDashboardOutlined';
import DiscountIcon from '@mui/icons-material/PercentOutlined';
import ExcelIcon from '@mui/icons-material/UploadFileOutlined';
import FeatureIcon from '@mui/icons-material/SellOutlined';
import LogoutIcon from '@mui/icons-material/Logout';
import SupplierIcon from '@mui/icons-material/LocalShippingOutlined';
import WebsiteIcon from '@mui/icons-material/LanguageOutlined';
import MenuIcon from '@mui/icons-material/Menu';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import ProductIcon from '@mui/icons-material/Inventory2Outlined';
import { loadAdminCatalog } from '../../services/api';
import { logout } from '../../services/auth';
import { CatalogProvider } from '../../context/CatalogContext';
import { FeedbackProvider } from '../../context/FeedbackContext';
import CatalogGate from './CatalogGate';
import { Logo } from './Logo';
import ScrollManager from './ScrollManager';

const DRAWER_WIDTH = 250;
const LINKS = [
  { to: '/admin', label: 'Genel bakış', icon: DashboardIcon, end: true },
  { to: '/admin/products', label: 'Ürünler', icon: ProductIcon },
  { to: '/admin/categories', label: 'Kategoriler', icon: CategoryIcon },
  { to: '/admin/suppliers', label: 'Tedarikçiler', icon: SupplierIcon },
  { to: '/admin/discounts', label: 'İskontolar', icon: DiscountIcon },
  { to: '/admin/features', label: 'Özellikler', icon: FeatureIcon },
  { to: '/admin/excel-import', label: 'Excel ile ekle', icon: ExcelIcon },
  { to: '/admin/website', label: 'Web sitesi', icon: WebsiteIcon }
];

const itemSx = {
  borderRadius: 1,
  mb: 0.5,
  '& .MuiListItemIcon-root': { minWidth: 40 },
  '&.active': { bgcolor: '#FBEAE3', color: 'primary.main', '& .MuiListItemIcon-root': { color: 'primary.main' }, '& .MuiListItemText-primary': { fontWeight: 700 } }
};

function Navigation({ onNavigate }) {
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', flexGrow: 1, px: 1.5, pb: 2 }}>
      <List component="nav" aria-label="Yönetim menüsü">
        {LINKS.map(({ to, label, icon: Icon, end }) => (
          <ListItemButton key={to} component={NavLink} to={to} end={end} onClick={onNavigate} sx={itemSx}>
            <ListItemIcon><Icon /></ListItemIcon>
            <ListItemText primary={label} />
          </ListItemButton>
        ))}
      </List>
      <Box sx={{ mt: 'auto' }}>
        <Divider sx={{ mb: 1 }} />
        <ListItemButton component="a" href="/" target="_blank" sx={itemSx}>
          <ListItemIcon><OpenInNewIcon /></ListItemIcon>
          <ListItemText primary="Siteyi aç" />
        </ListItemButton>
        <ListItemButton onClick={logout} sx={itemSx}>
          <ListItemIcon><LogoutIcon /></ListItemIcon>
          <ListItemText primary="Çıkış yap" />
        </ListItemButton>
      </Box>
    </Box>
  );
}

export default function AdminLayout() {
  const [menuOpen, setMenuOpen] = useState(false);
  const closeMenu = () => setMenuOpen(false);
  const paperProps = { paper: { sx: { width: DRAWER_WIDTH } } };

  return (
    <CatalogProvider load={loadAdminCatalog}>
      <FeedbackProvider>
        <ScrollManager />
        <AppBar
          position="sticky"
          elevation={0}
          sx={{ display: { md: 'none' }, bgcolor: 'background.paper', color: 'text.primary', borderBottom: 1, borderColor: 'divider' }}
        >
          <Toolbar>
            <Box component={Link} to="/admin" aria-label="Genel bakış" sx={{ display: 'flex', mr: 'auto' }}><Logo height={40} /></Box>
            <IconButton color="inherit" edge="end" aria-label="Menüyü aç" onClick={() => setMenuOpen(true)}><MenuIcon /></IconButton>
          </Toolbar>
        </AppBar>
        <Drawer anchor="right" open={menuOpen} onClose={closeMenu} sx={{ display: { md: 'none' } }} slotProps={paperProps}>
          <IconButton aria-label="Menüyü kapat" onClick={closeMenu} sx={{ alignSelf: 'flex-end', m: 1 }}><CloseIcon /></IconButton>
          <Navigation onNavigate={closeMenu} />
        </Drawer>

        <Box sx={{ display: 'flex' }}>
          <Drawer variant="permanent" sx={{ display: { xs: 'none', md: 'block' }, width: DRAWER_WIDTH, flexShrink: 0 }} slotProps={paperProps}>
            <Box component={Link} to="/admin" aria-label="Genel bakış" sx={{ display: 'block', px: 3, pt: 3, pb: 1 }}><Logo height={56} /></Box>
            <Navigation />
          </Drawer>
          <Box component="main" sx={{ flexGrow: 1, minWidth: 0 }}>
            <Box sx={{ maxWidth: 1080, mx: 'auto', px: { xs: 2, md: 4 }, pt: { xs: 2.5, md: 4 } }}>
              <CatalogGate />
            </Box>
          </Box>
        </Box>
      </FeedbackProvider>
    </CatalogProvider>
  );
}
