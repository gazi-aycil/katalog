import { Link } from 'react-router-dom';
import { Box, Card, Typography } from '@mui/material';
import CatalogImage from './CatalogImage';
import { formatPrice } from '../../utils/catalog';

function CatalogCard({ to, image, title, subtitle, footer, ratio }) {
  return (
    <Card
      component={Link}
      to={to}
      sx={{ display: 'flex', flexDirection: 'column', color: 'inherit', textDecoration: 'none', transition: 'border-color .15s', '&:hover': { borderColor: 'accent.main' } }}
    >
      <CatalogImage src={image} alt="" width={600} sx={{ aspectRatio: ratio }} />
      <Box sx={{ p: { xs: 1.25, md: 2 }, display: 'flex', flexDirection: 'column', flexGrow: 1 }}>
        <Typography component="h3" sx={{ fontWeight: 700, lineHeight: 1.3, fontSize: { xs: '0.85rem', md: '0.95rem' }, overflowWrap: 'anywhere' }}>
          {title}
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.25 }}>{subtitle}</Typography>
        {footer && (
          <Typography variant="body2" color="primary" sx={{ fontWeight: 700, mt: 'auto', pt: 1 }}>{footer}</Typography>
        )}
      </Box>
    </Card>
  );
}

export const CategoryCard = ({ category, count }) => (
  <CatalogCard
    to={`/kategori/${category._id}`}
    image={category.imageUrl}
    title={category.name}
    subtitle={`${count} ürün`}
    ratio="3 / 2"
  />
);

export const ProductCard = ({ product }) => (
  <CatalogCard
    to={`/urun/${product._id}`}
    image={product.images?.[0]}
    title={product.name}
    subtitle={`Kod: ${product.barcode}`}
    footer={formatPrice(product.price) || 'Fiyat sorun'}
    ratio="1"
  />
);
