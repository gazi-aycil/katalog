import { Link } from 'react-router-dom';
import { Box, Button, Container, Typography } from '@mui/material';
import WhatsAppIcon from '@mui/icons-material/WhatsApp';
import { externalLink, generalWhatsappLink } from '../../utils/contact';

export default function ContactBand() {
  return (
    <Box component="section" sx={{ bgcolor: '#F1EBE6' }}>
      <Container maxWidth="lg" sx={{ py: { xs: 5, md: 7 }, display: 'flex', flexWrap: 'wrap', gap: 3, alignItems: 'center', justifyContent: 'space-between' }}>
        <Box sx={{ maxWidth: '52ch' }}>
          <Typography variant="h2">Aklınızda bir ürün mü var?</Typography>
          <Typography sx={{ mt: 1 }}>Ürünün kodunu veya aradığınız görünümü yazın, fiyat ve ölçü bilgisini WhatsApp’tan alın.</Typography>
        </Box>
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.5 }}>
          <Button variant="contained" size="large" startIcon={<WhatsAppIcon />} {...externalLink(generalWhatsappLink)}>WhatsApp’tan yazın</Button>
          <Button variant="outlined" color="secondary" size="large" component={Link} to="/iletisim">İletişim bilgileri</Button>
        </Box>
      </Container>
    </Box>
  );
}
