import { Link } from 'react-router-dom';
import { Box, Button, Container, Typography } from '@mui/material';
import WhatsAppIcon from '@mui/icons-material/WhatsApp';
import { useSite } from '../../context/SiteContext';
import { externalLink, useContact } from '../../utils/contact';

export default function ContactBand() {
  const { band } = useSite();
  const { generalWhatsappLink, whatsappButton } = useContact();

  return (
    <Box component="section" sx={{ bgcolor: '#F1EBE6' }}>
      <Container maxWidth="lg" sx={{ py: { xs: 5, md: 7 }, display: 'flex', flexWrap: 'wrap', gap: 3, alignItems: 'center', justifyContent: 'space-between' }}>
        <Box sx={{ maxWidth: '52ch' }}>
          <Typography variant="h2">{band.title}</Typography>
          <Typography sx={{ mt: 1 }}>{band.text}</Typography>
        </Box>
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.5 }}>
          <Button variant="contained" size="large" startIcon={<WhatsAppIcon />} {...externalLink(generalWhatsappLink)}>{whatsappButton}</Button>
          <Button variant="outlined" color="secondary" size="large" component={Link} to="/iletisim">İletişim bilgileri</Button>
        </Box>
      </Container>
    </Box>
  );
}
