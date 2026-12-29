import { useMemo } from 'react';
import { useParams } from 'react-router-dom';
import { Box, Container, Typography } from '@mui/material';
import CatalogBreadcrumbs from '../components/Catalog/CatalogBreadcrumbs';
import CatalogGrid from '../components/Catalog/CatalogGrid';
import { CategoryCard } from '../components/Catalog/CatalogCard';
import ProductList from '../components/Catalog/ProductList';
import { useCatalog } from '../context/CatalogContext';
import { countProducts, findCategoryPath, productsOf } from '../utils/catalog';
import usePageTitle from '../utils/usePageTitle';
import NotFound from './NotFound';

export default function CategoryPage() {
  const { categoryId } = useParams();
  const { categories, products } = useCatalog();
  const path = useMemo(() => findCategoryPath(categories, categoryId), [categories, categoryId]);
  const category = path?.[path.length - 1];
  const ownProducts = useMemo(() => (category ? productsOf(category, products) : []), [category, products]);
  usePageTitle(category?.name);

  if (!category) return <NotFound />;
  const children = category.subcategories || [];

  return (
    <Container maxWidth="lg" sx={{ py: { xs: 2.5, md: 4 } }}>
      <CatalogBreadcrumbs path={path.slice(0, -1)} current={category.name} />
      {children.length > 0 ? (
        <>
          <Typography variant="h2" component="h1">{category.name}</Typography>
          <CatalogGrid columns={3}>
            {children.map((child) => (
              <CategoryCard key={child._id} category={child} count={countProducts(child, products)} />
            ))}
          </CatalogGrid>
          {ownProducts.length > 0 && (
            <Box sx={{ mt: 6 }}>
              <ProductList title="Diğer ürünler" titleComponent="h2" products={ownProducts} />
            </Box>
          )}
        </>
      ) : (
        <ProductList title={category.name} products={ownProducts} />
      )}
    </Container>
  );
}
