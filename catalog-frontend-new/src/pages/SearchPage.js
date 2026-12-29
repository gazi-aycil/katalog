import { Container } from '@mui/material';
import ProductList from '../components/Catalog/ProductList';
import { useCatalog } from '../context/CatalogContext';
import usePageTitle from '../utils/usePageTitle';

export default function SearchPage() {
  const { products } = useCatalog();
  usePageTitle('Ürün ara');

  return (
    <Container maxWidth="lg" sx={{ py: { xs: 3, md: 5 } }}>
      <ProductList
        title="Ürün ara"
        products={products}
        autoFocus
        emptyQueryHint="Ürün adı, kodu, kategorisi veya özelliği yazın. Örneğin: tuğla, ST00254, havuz."
      />
    </Container>
  );
}
