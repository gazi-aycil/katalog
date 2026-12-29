import { Outlet, Link } from 'react-router-dom';
import { Box, CssBaseline, Drawer, List, ListItem, ListItemButton, ListItemText } from '@mui/material';
import { logout } from '../../services/auth';
import { Logo } from './Logo';

const drawerWidth = 240;

export default function AdminLayout() {
  return (
    <Box sx={{ display: 'flex' }}>
      <CssBaseline />
      <Drawer
        variant="permanent"
        sx={{
          width: drawerWidth,
          flexShrink: 0,
          [`& .MuiDrawer-paper`]: { width: drawerWidth, boxSizing: 'border-box' },
        }}
      >
        <Box sx={{ overflow: 'auto', p: 2 }}>
          <Box component={Link} to="/" aria-label="Kataloğu aç" sx={{ display: 'block', px: 2, py: 1 }}>
            <Logo height={56} />
          </Box>
          <List>
            <ListItem disablePadding>
              <ListItemButton component={Link} to="/admin">
                <ListItemText primary="Anasayfa" />
              </ListItemButton>
            </ListItem>
            <ListItem disablePadding>
              <ListItemButton component={Link} to="/admin/categories">
                <ListItemText primary="Kategoriler" />
              </ListItemButton>
            </ListItem>
            <ListItem disablePadding>
              <ListItemButton component={Link} to="/admin/products">
                <ListItemText primary="Ürünler" />
              </ListItemButton>
            </ListItem>
            <ListItem disablePadding>
              <ListItemButton component={Link} to="/admin/excel-import">
                <ListItemText primary="Excel ile Toplu İşlem" />
              </ListItemButton>
            </ListItem>
            {/* Yeni Özellik Ayarları Menüsü */}
            <ListItem disablePadding>
              <ListItemButton component={Link} to="/admin/features">
                <ListItemText primary="Özellik Ayarları" />
              </ListItemButton>
            </ListItem>
            <ListItem disablePadding>
              <ListItemButton onClick={logout}>
                <ListItemText primary="Çıkış yap" />
              </ListItemButton>
            </ListItem>
          </List>
        </Box>
      </Drawer>
      <Box component="main" sx={{ flexGrow: 1, p: 3 }}>
        <Outlet />
      </Box>
    </Box>
  );
}