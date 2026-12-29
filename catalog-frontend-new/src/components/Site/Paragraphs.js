import { Box, Typography } from '@mui/material';
import { paragraphs } from '../../utils/siteContent';

// Panelde yazılan uzun metin: boş satır yeni paragraf başlatır
export default function Paragraphs({ text }) {
  return (
    <Box sx={{ maxWidth: '68ch', '& p + p': { mt: 2 } }}>
      {paragraphs(text).map((paragraph, index) => (
        <Typography key={index} sx={{ fontSize: '1.05rem', lineHeight: 1.7, whiteSpace: 'pre-line', overflowWrap: 'anywhere' }}>{paragraph}</Typography>
      ))}
    </Box>
  );
}
