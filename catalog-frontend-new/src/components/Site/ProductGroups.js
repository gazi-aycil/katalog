import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Box, Skeleton, Typography } from '@mui/material';
import ArrowIcon from '@mui/icons-material/ArrowForward';
import { useCatalog } from '../../context/CatalogContext';
import { countProducts } from '../../utils/catalog';

const listSx = { m: 0, p: 0, listStyle: 'none', display: 'grid', columnGap: 6, gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'repeat(2, minmax(0, 1fr))' } };

// Katalogdaki ana kategoriler; veri gelmezse sayfanın kalanı etkilenmez
export default function ProductGroups() {
  const { status, categories, products } = useCatalog();
  const counts = useMemo(() => categories.map((category) => countProducts(category, products)), [categories, products]);

  if (status === 'error') return null;
  return (
    <Box component="ul" sx={listSx}>
      {status === 'loading'
        ? Array.from({ length: 8 }, (_, i) => <Box component="li" key={i} sx={{ py: 2, borderTop: 1, borderColor: 'divider' }}><Skeleton width="60%" height={32} /></Box>)
        : categories.map((category, index) => (
          <Box component="li" key={category._id} sx={{ borderTop: 1, borderColor: 'divider' }}>
            <Box
              component={Link}
              to={`/kategori/${category._id}`}
              sx={{ display: 'flex', alignItems: 'center', gap: 2, py: 2, color: 'inherit', textDecoration: 'none', '&:hover': { color: 'primary.main' }, '&:hover svg': { transform: 'translateX(4px)' }, '& svg': { transition: 'transform .2s', color: 'accent.main' } }}
            >
              <Typography component="h3" sx={{ fontWeight: 700, fontSize: { xs: '1.05rem', md: '1.2rem' }, flexGrow: 1 }}>{category.name}</Typography>
              <Typography variant="body2" color="text.secondary" sx={{ whiteSpace: 'nowrap' }}>{counts[index]} ürün</Typography>
              <ArrowIcon fontSize="small" />
            </Box>
          </Box>
        ))}
    </Box>
  );
}
