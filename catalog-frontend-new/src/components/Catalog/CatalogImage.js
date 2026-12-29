import { useState } from 'react';
import { Box } from '@mui/material';
import { LogoMark } from '../Layout/Logo';
import { resizedImage } from '../../utils/catalog';

// Görsel yoksa veya açılmazsa logodaki kapı simgesini gösterir
export default function CatalogImage({ src, alt, width, eager = false, markHeight = 64, sx }) {
  const [failedSrc, setFailedSrc] = useState(null);
  const base = { display: 'block', width: '100%', bgcolor: '#F1EEEC', ...sx };

  if (!src || failedSrc === src) {
    return (
      <Box sx={{ ...base, display: 'grid', placeItems: 'center' }}>
        <LogoMark height={markHeight} />
      </Box>
    );
  }

  return (
    <Box
      component="img"
      src={resizedImage(src, width)}
      alt={alt}
      loading={eager ? 'eager' : 'lazy'}
      onError={() => setFailedSrc(src)}
      sx={{ objectFit: 'cover', ...base }}
    />
  );
}
