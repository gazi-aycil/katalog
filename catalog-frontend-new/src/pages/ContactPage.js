import { useState } from 'react';
import { Box, Button, Card, Container, Link, MenuItem, TextField, Typography } from '@mui/material';
import WhatsAppIcon from '@mui/icons-material/WhatsApp';
import { SPACES } from '../company';
import { contactDetails, whatsappLink } from '../utils/contact';
import usePageTitle from '../utils/usePageTitle';

const EMPTY = { name: '', space: '', area: '', message: '' };

const buildMessage = ({ name, space, area, message }) =>
  [
    `Merhaba, ben ${name.trim()}.`,
    space && `Uygulama alanı: ${space}`,
    area.trim() && `Yaklaşık alan: ${area.trim()} m²`,
    message.trim()
  ].filter(Boolean).join('\n');

export default function ContactPage() {
  const [form, setForm] = useState(EMPTY);
  usePageTitle('İletişim', 'Rumeli Dekor iletişim bilgileri. Ürün ve fiyat sorularınızı WhatsApp’tan yazın.');

  const field = (name) => ({
    name,
    value: form[name],
    onChange: (event) => setForm((prev) => ({ ...prev, [name]: event.target.value })),
    fullWidth: true
  });

  // Form bir yere kaydedilmez, WhatsApp mesajına dönüşür; gönderme kararı ziyaretçide kalır
  const handleSubmit = (event) => {
    event.preventDefault();
    window.open(whatsappLink(buildMessage(form)), '_blank', 'noopener');
  };

  return (
    <Container maxWidth="lg" sx={{ py: { xs: 4, md: 7 }, display: 'grid', gap: { xs: 4, md: 8 }, gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: '1fr 1.2fr' }, alignItems: 'start' }}>
      <Box>
        <Typography variant="h1" sx={{ fontSize: { xs: '1.8rem', md: '2.75rem' } }}>İletişim</Typography>
        <Typography color="text.secondary" sx={{ mt: 1.5, mb: 4, fontSize: { md: '1.05rem' }, maxWidth: '44ch' }}>
          Fiyat, ölçü ve ürün sorularınızı bize yazın. Ürün kodunu eklerseniz hangi ürünü sorduğunuzu hemen anlarız.
        </Typography>
        <Box component="dl" sx={{ m: 0 }}>
          {contactDetails.map(({ label, text, href }) => (
            <Box key={label} sx={{ py: 2, borderTop: 1, borderColor: 'divider' }}>
              <Typography component="dt" variant="body2" color="text.secondary">{label}</Typography>
              <Typography component="dd" sx={{ m: 0, fontWeight: 700, fontSize: '1.2rem' }}>
                {href ? <Link href={href} target="_blank" rel="noopener noreferrer" color="inherit">{text}</Link> : text}
              </Typography>
            </Box>
          ))}
        </Box>
      </Box>

      <Card component="form" onSubmit={handleSubmit} sx={{ p: { xs: 2.5, md: 4 }, display: 'grid', gap: 2.5 }}>
        <Box>
          <Typography variant="h2" sx={{ fontSize: '1.4rem' }}>Mesajınızı hazırlayın</Typography>
          <Typography color="text.secondary">Yazdıklarınız WhatsApp’ta hazır mesaj olarak açılır, siz gönderirsiniz.</Typography>
        </Box>
        <TextField label="Adınız" required autoComplete="name" {...field('name')} />
        <Box sx={{ display: 'grid', gap: 2.5, gridTemplateColumns: { xs: 'minmax(0, 1fr)', sm: '1.4fr 1fr' } }}>
          <TextField select label="Uygulama alanı" {...field('space')}>
            <MenuItem value="">Belirtmek istemiyorum</MenuItem>
            {SPACES.map(({ slug, name }) => <MenuItem key={slug} value={name}>{name}</MenuItem>)}
          </TextField>
          <TextField label="Yaklaşık alan (m²)" slotProps={{ htmlInput: { inputMode: 'decimal' } }} {...field('area')} />
        </Box>
        <TextField label="Mesajınız" required multiline minRows={4} placeholder="Örn. ST00254 kodlu ürünün fiyatını öğrenmek istiyorum." {...field('message')} />
        <Button type="submit" variant="contained" size="large" startIcon={<WhatsAppIcon />} sx={{ justifySelf: { sm: 'start' } }}>WhatsApp’ta aç</Button>
      </Card>
    </Container>
  );
}
