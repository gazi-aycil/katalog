import { Link as RouterLink } from 'react-router-dom';
import { Breadcrumbs, Link, Typography } from '@mui/material';

// current: bulunulan sayfanın adı. Ürün sayfasında verilmez, yol ürünün kategorisinde biter.
export default function CatalogBreadcrumbs({ path, current }) {
  return (
    <Breadcrumbs aria-label="Sayfa yolu" sx={{ fontSize: '0.875rem', mb: 2 }}>
      <Link component={RouterLink} to="/katalog" color="inherit">Katalog</Link>
      {path.map((category) => (
        <Link key={category._id} component={RouterLink} to={`/kategori/${category._id}`} color="inherit">
          {category.name}
        </Link>
      ))}
      {current && <Typography color="text.primary" sx={{ fontSize: 'inherit', fontWeight: 600 }}>{current}</Typography>}
    </Breadcrumbs>
  );
}
