import { Box, Link } from '@mui/material';
import { useSite } from '../../context/SiteContext';
import { linkProps } from '../../utils/linkProps';

// Bütün sayfaların en üstündeki duyuru şeridi
export default function Announcement() {
  const { visible, text, to } = useSite().announcement;
  if (!visible || !text) return null;
  return (
    <Box role="region" aria-label="Duyuru" sx={{ bgcolor: 'secondary.main', color: '#fff', textAlign: 'center', px: 2, py: 1, fontSize: '0.95rem', fontWeight: 600, overflowWrap: 'anywhere' }}>
      {to ? <Link color="inherit" {...linkProps(to)}>{text}</Link> : text}
    </Box>
  );
}
