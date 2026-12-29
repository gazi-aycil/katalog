import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AppBar, Box, Button, Container, Divider, Drawer, IconButton, List, ListItemButton, ListItemText, Menu, MenuItem, Toolbar
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import MenuIcon from '@mui/icons-material/Menu';
import SearchIcon from '@mui/icons-material/Search';
import WhatsAppIcon from '@mui/icons-material/WhatsApp';
import { Logo } from './Logo';
import { useCatalog } from '../../context/CatalogContext';
import { generalWhatsappLink } from '../../utils/contact';

export default function CatalogHeader() {
  const { categories } = useCatalog();
  const [menuAnchor, setMenuAnchor] = useState(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const closeMenu = () => setMenuAnchor(null);
  const closeDrawer = () => setDrawerOpen(false);

  const whatsappProps = { component: 'a', href: generalWhatsappLink, target: '_blank', rel: 'noopener noreferrer' };

  return (
    <AppBar position="sticky" elevation={0} sx={{ bgcolor: 'background.paper', color: 'text.primary', borderBottom: 1, borderColor: 'divider' }}>
      <Container maxWidth="lg">
        <Toolbar disableGutters sx={{ minHeight: { xs: 64, md: 84 }, gap: 1 }}>
          <Box component={Link} to="/" aria-label="Rumeli Dekor ana sayfa" sx={{ mr: 'auto', '& svg': { height: { xs: 42, md: 56 } } }}>
            <Logo height={56} />
          </Box>

          <Box component="nav" aria-label="Ana menü" sx={{ display: { xs: 'none', md: 'flex' }, gap: 1 }}>
            <Button
              color="inherit"
              endIcon={<ExpandMoreIcon />}
              disabled={categories.length === 0}
              aria-haspopup="menu"
              aria-expanded={!!menuAnchor}
              onClick={(event) => setMenuAnchor(event.currentTarget)}
            >
              Kategoriler
            </Button>
            <Button color="inherit" component={Link} to="/ara" startIcon={<SearchIcon />}>Ürün ara</Button>
            <Button variant="contained" startIcon={<WhatsAppIcon />} {...whatsappProps} sx={{ ml: 1, px: 2.5 }}>
              WhatsApp’tan yazın
            </Button>
          </Box>
          <Menu anchorEl={menuAnchor} open={!!menuAnchor} onClose={closeMenu}>
            {categories.map((category) => (
              <MenuItem key={category._id} component={Link} to={`/kategori/${category._id}`} onClick={closeMenu}>
                {category.name}
              </MenuItem>
            ))}
          </Menu>

          <Box sx={{ display: { xs: 'flex', md: 'none' } }}>
            <IconButton component={Link} to="/ara" color="inherit" aria-label="Ürün ara" sx={{ p: 1.5 }}><SearchIcon /></IconButton>
            <IconButton color="inherit" aria-label="Menüyü aç" onClick={() => setDrawerOpen(true)} edge="end" sx={{ p: 1.5 }}><MenuIcon /></IconButton>
          </Box>
          <Drawer anchor="right" open={drawerOpen} onClose={closeDrawer} slotProps={{ paper: { sx: { width: 'min(320px, 88vw)' } } }}>
            <Box sx={{ display: 'flex', justifyContent: 'flex-end', p: 1 }}>
              <IconButton aria-label="Menüyü kapat" onClick={closeDrawer}><CloseIcon /></IconButton>
            </Box>
            <List component="nav" aria-label="Kategoriler" sx={{ pt: 0 }}>
              {categories.map((category) => (
                <ListItemButton key={category._id} component={Link} to={`/kategori/${category._id}`} onClick={closeDrawer}>
                  <ListItemText primary={category.name} />
                </ListItemButton>
              ))}
            </List>
            <Divider />
            <Button variant="contained" size="large" startIcon={<WhatsAppIcon />} {...whatsappProps} sx={{ m: 2 }}>
              WhatsApp’tan yazın
            </Button>
          </Drawer>
        </Toolbar>
      </Container>
    </AppBar>
  );
}
