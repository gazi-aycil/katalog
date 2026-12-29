import { Link } from 'react-router-dom';
import { Box, Typography } from '@mui/material';
import { useSite } from '../../context/SiteContext';
import { spacePath } from '../../utils/siteContent';
import CatalogImage from '../Catalog/CatalogImage';

// withSummary: adın altında kısa açıklama da yazar
export default function SpaceGrid({ withSummary = false }) {
  const { spaces } = useSite();

  return (
    <Box sx={{ display: 'grid', gap: { xs: 2, md: 3 }, gridTemplateColumns: { xs: 'repeat(2, minmax(0, 1fr))', md: `repeat(${withSummary ? 2 : 4}, minmax(0, 1fr))` } }}>
      {spaces.map((space) => (
        <Box
          key={space.slug}
          component={Link}
          to={spacePath(space)}
          sx={{ color: 'inherit', textDecoration: 'none', '&:hover img': { transform: 'scale(1.04)' }, '&:hover h3': { color: 'primary.main' } }}
        >
          <Box sx={{ overflow: 'hidden', borderRadius: 1 }}>
            <CatalogImage
              src={space.image}
              alt=""
              width={800}
              sx={{ aspectRatio: withSummary ? { xs: '1', md: '16 / 9' } : '1', transition: 'transform .3s', '@media (prefers-reduced-motion: reduce)': { transition: 'none' } }}
            />
          </Box>
          <Typography component="h3" sx={{ fontWeight: 700, fontSize: { xs: '1rem', md: '1.15rem' }, mt: 1.25 }}>{space.name}</Typography>
          {withSummary && <Typography color="text.secondary" sx={{ mt: 0.25, fontSize: { xs: '0.875rem', md: '1rem' } }}>{space.summary}</Typography>}
        </Box>
      ))}
    </Box>
  );
}
