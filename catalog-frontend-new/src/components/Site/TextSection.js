import { Box, Button, Typography } from '@mui/material';
import { resizedImage } from '../../utils/catalog';
import { linkProps } from '../../utils/linkProps';
import Paragraphs from './Paragraphs';

// Panelden eklenen bölüm: başlık, yazı, isteğe bağlı görsel ve düğme
export default function TextSection({ title, text, image, buttonLabel, buttonTo }) {
  return (
    <Box component="section" sx={{ display: 'grid', gap: { xs: 2.5, md: 6 }, gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: image ? 'repeat(2, minmax(0, 1fr))' : 'minmax(0, 1fr)' }, alignItems: 'center' }}>
      <Box>
        {title && <Typography variant="h2" sx={{ mb: 1.5, fontSize: { xs: '1.5rem', md: '2rem' }, textWrap: 'balance', overflowWrap: 'anywhere' }}>{title}</Typography>}
        <Paragraphs text={text} />
        {buttonLabel && buttonTo && <Button variant="contained" size="large" {...linkProps(buttonTo)} sx={{ mt: 2.5 }}>{buttonLabel}</Button>}
      </Box>
      {image && <Box component="img" src={resizedImage(image, 1000)} alt="" loading="lazy" sx={{ display: 'block', width: '100%', aspectRatio: '3 / 2', objectFit: 'cover', borderRadius: 1 }} />}
    </Box>
  );
}
