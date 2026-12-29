import { useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import {
  AppBar, Box, Button, Container, Divider, Drawer, IconButton, List, ListItemButton, ListItemText, ListSubheader, Menu, MenuItem, Toolbar
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import MenuIcon from '@mui/icons-material/Menu';
import SearchIcon from '@mui/icons-material/Search';
import WhatsAppIcon from '@mui/icons-material/WhatsApp';
import { Logo } from './Logo';
import { useCatalog } from '../../context/CatalogContext';
import { useSite } from '../../context/SiteContext';
import { externalLink, useContact } from '../../utils/contact';
import { linkProps } from '../../utils/linkProps';
import { isExternal } from '../../utils/siteContent';

const CATALOG_PATHS = /^\/(katalog|kategori|urun|ara)(\/|$)/;

const navSx = {
  borderRadius: 0,
  borderBottom: 3,
  borderColor: 'transparent',
  '&.active': { borderColor: 'accent.main' }
};

export default function SiteHeader() {
  const { categories } = useCatalog();
  const menu = useSite().menu.filter((item) => item.visible);
  const { generalWhatsappLink, whatsappButton } = useContact();
  const { pathname } = useLocation();
  const [menuAnchor, setMenuAnchor] = useState(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const closeMenu = () => setMenuAnchor(null);
  const closeDrawer = () => setDrawerOpen(false);

  return (
    <AppBar position="sticky" elevation={0} sx={{ bgcolor: 'background.paper', color: 'text.primary', borderBottom: 1, borderColor: 'divider' }}>
      <Container maxWidth="lg">
        <Toolbar disableGutters sx={{ minHeight: { xs: 64, md: 84 }, gap: 1 }}>
          <Box component={Link} to="/" aria-label="Rumeli Dekor ana sayfa" sx={{ mr: 'auto', '& svg': { height: { xs: 42, md: 56 } } }}>
            <Logo height={56} />
          </Box>

          <Box component="nav" aria-label="Ana menü" sx={{ display: { xs: 'none', lg: 'flex' }, alignItems: 'center', gap: 1 }}>
            {/* Katalog bağlantısı ürün gruplarını açan menüdür */}
            {menu.map(({ to, label }, index) => (to === '/katalog' ? (
              <Button
                key={index}
                color="inherit"
                className={CATALOG_PATHS.test(pathname) ? 'active' : undefined}
                endIcon={<ExpandMoreIcon />}
                aria-haspopup="menu"
                aria-expanded={!!menuAnchor}
                onClick={(event) => setMenuAnchor(event.currentTarget)}
                sx={navSx}
              >
                {label}
              </Button>
            ) : (
              <Button key={index} color="inherit" {...linkProps(to)} {...(!isExternal(to) && { component: NavLink, end: to === '/' })} sx={navSx}>{label}</Button>
            )))}
            <IconButton color="inherit" component={Link} to="/ara" aria-label="Ürün ara"><SearchIcon /></IconButton>
            <Button variant="contained" startIcon={<WhatsAppIcon />} {...externalLink(generalWhatsappLink)} sx={{ ml: 1, px: 2.5 }}>
              {whatsappButton}
            </Button>
          </Box>
          <Menu anchorEl={menuAnchor} open={!!menuAnchor} onClose={closeMenu}>
            <MenuItem component={Link} to="/katalog" onClick={closeMenu} sx={{ fontWeight: 700 }}>Tüm ürün grupları</MenuItem>
            {categories.map((category) => (
              <MenuItem key={category._id} component={Link} to={`/kategori/${category._id}`} onClick={closeMenu}>
                {category.name}
              </MenuItem>
            ))}
          </Menu>

          <Box sx={{ display: { xs: 'flex', lg: 'none' } }}>
            <IconButton component={Link} to="/ara" color="inherit" aria-label="Ürün ara" sx={{ p: 1.5 }}><SearchIcon /></IconButton>
            <IconButton color="inherit" aria-label="Menüyü aç" onClick={() => setDrawerOpen(true)} edge="end" sx={{ p: 1.5 }}><MenuIcon /></IconButton>
          </Box>
          <Drawer anchor="right" open={drawerOpen} onClose={closeDrawer} slotProps={{ paper: { sx: { width: 'min(320px, 88vw)' } } }}>
            <Box sx={{ display: 'flex', justifyContent: 'flex-end', p: 1 }}>
              <IconButton aria-label="Menüyü kapat" onClick={closeDrawer}><CloseIcon /></IconButton>
            </Box>
            <Box component="nav" aria-label="Ana menü">
              <List sx={{ pt: 0 }}>
                {menu.map(({ to, label }, index) => (
                  <ListItemButton key={index} {...linkProps(to)} onClick={closeDrawer} selected={pathname === to}>
                    <ListItemText primary={label} slotProps={{ primary: { fontWeight: 700 } }} />
                  </ListItemButton>
                ))}
              </List>
              <Button variant="contained" size="large" startIcon={<WhatsAppIcon />} {...externalLink(generalWhatsappLink)} sx={{ mx: 2, mb: 2, display: 'flex' }}>
                {whatsappButton}
              </Button>
              {categories.length > 0 && (
                <>
                  <Divider />
                  <List subheader={<ListSubheader>Ürün grupları</ListSubheader>}>
                    {categories.map((category) => (
                      <ListItemButton key={category._id} component={Link} to={`/kategori/${category._id}`} onClick={closeDrawer}>
                        <ListItemText primary={category.name} />
                      </ListItemButton>
                    ))}
                  </List>
                </>
              )}
            </Box>
          </Drawer>
        </Toolbar>
      </Container>
    </AppBar>
  );
}
