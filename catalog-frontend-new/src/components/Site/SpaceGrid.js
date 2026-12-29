import { Link } from 'react-router-dom';
import { Box, Typography } from '@mui/material';
import { SPACES, spaceImage } from '../../company';

// withSummary: adın altında kısa açıklama da yazar
export default function SpaceGrid({ withSummary = false }) {
  return (
    <Box sx={{ display: 'grid', gap: { xs: 2, md: 3 }, gridTemplateColumns: { xs: 'repeat(2, minmax(0, 1fr))', md: `repeat(${withSummary ? 2 : 4}, minmax(0, 1fr))` } }}>
      {SPACES.map((space) => (
        <Box
          key={space.slug}
          component={Link}
          to={`/uygulama-alanlari/${space.slug}`}
          sx={{ color: 'inherit', textDecoration: 'none', '&:hover img': { transform: 'scale(1.04)' }, '&:hover h3': { color: 'primary.main' } }}
        >
          <Box sx={{ overflow: 'hidden', borderRadius: 1 }}>
            <Box
              component="img"
              src={spaceImage(space)}
              alt=""
              loading="lazy"
              sx={{ display: 'block', width: '100%', aspectRatio: withSummary ? { xs: '1', md: '16 / 9' } : '1', objectFit: 'cover', transition: 'transform .3s', '@media (prefers-reduced-motion: reduce)': { transition: 'none' } }}
            />
          </Box>
          <Typography component="h3" sx={{ fontWeight: 700, fontSize: { xs: '1rem', md: '1.15rem' }, mt: 1.25 }}>{space.name}</Typography>
          {withSummary && <Typography color="text.secondary" sx={{ mt: 0.25, fontSize: { xs: '0.875rem', md: '1rem' } }}>{space.summary}</Typography>}
        </Box>
      ))}
    </Box>
  );
}
