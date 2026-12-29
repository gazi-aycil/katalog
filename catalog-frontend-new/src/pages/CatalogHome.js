import { useNavigate } from 'react-router-dom';
import { Box, Container, Typography } from '@mui/material';
import CatalogGrid from '../components/Catalog/CatalogGrid';
import { CategoryCard } from '../components/Catalog/CatalogCard';
import SearchForm from '../components/Catalog/SearchForm';
import { useSite } from '../context/SiteContext';
import { useCatalog } from '../context/CatalogContext';
import { countProducts } from '../utils/catalog';
import usePageTitle from '../utils/usePageTitle';

export default function CatalogHome() {
  const { categories, products } = useCatalog();
  const navigate = useNavigate();
  const { catalogPage } = useSite();
  usePageTitle(catalogPage.title);

  return (
    <>
      <Container maxWidth="lg" sx={{ pt: { xs: 3.5, md: 6 } }}>
        <Box sx={{ display: 'flex', flexDirection: { xs: 'column', md: 'row' }, gap: { xs: 2.5, md: 6 }, alignItems: { md: 'flex-end' }, justifyContent: 'space-between', pb: { xs: 3, md: 4 }, borderBottom: 1, borderColor: 'divider' }}>
          <Box>
            <Typography variant="h1" sx={{ fontSize: { xs: '1.9rem', md: '2.75rem' } }}>{catalogPage.title}</Typography>
            <Typography color="text.secondary" sx={{ mt: 1 }}>{categories.length} grupta {products.length} ürün</Typography>
          </Box>
          <SearchForm
            onSearch={(q) => navigate(q ? `/ara?q=${encodeURIComponent(q)}` : '/ara')}
            sx={{ maxWidth: { xs: 'none', md: 460 } }}
          />
        </Box>
      </Container>

      <Container maxWidth="lg" component="section" sx={{ py: { xs: 4, md: 6 } }}>
        <Typography variant="h2">{catalogPage.groupsTitle}</Typography>
        <CatalogGrid columns={3}>
          {categories.map((category) => (
            <CategoryCard key={category._id} category={category} count={countProducts(category, products)} />
          ))}
        </CatalogGrid>
      </Container>
    </>
  );
}
