import { useNavigate } from 'react-router-dom';
import { Box, Container, Typography } from '@mui/material';
import CatalogGrid from '../components/Catalog/CatalogGrid';
import { CategoryCard } from '../components/Catalog/CatalogCard';
import SearchForm from '../components/Catalog/SearchForm';
import { useCatalog } from '../context/CatalogContext';
import { countProducts } from '../utils/catalog';
import usePageTitle from '../utils/usePageTitle';

export default function CatalogHome() {
  const { categories, products } = useCatalog();
  const navigate = useNavigate();
  usePageTitle();

  return (
    <>
      <Box sx={{ bgcolor: 'background.paper' }}>
        <Container maxWidth="lg" sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: { xs: 3, md: 6 }, alignItems: 'center', py: { xs: 3.5, md: 0 } }}>
          <Box>
            <Typography variant="h1" sx={{ fontSize: { xs: '1.8rem', md: '2.75rem' }, textWrap: 'balance' }}>
              Duvar, zemin ve cephe kaplamaları
            </Typography>
            <Typography color="text.secondary" sx={{ mt: 2, mb: 3, maxWidth: '44ch', fontSize: { md: '1.05rem' } }}>
              {products.length} ürünü inceleyin, beğendiğinizin fiyatını WhatsApp’tan sorun.
            </Typography>
            <SearchForm onSearch={(q) => navigate(q ? `/ara?q=${encodeURIComponent(q)}` : '/ara')} />
          </Box>
          {/* Eğik kenar logodaki kapıdan gelir */}
          <Box
            component="img"
            src="/hero.webp"
            alt=""
            sx={{ display: 'block', width: '100%', height: { xs: 190, md: 440 }, objectFit: 'cover', clipPath: 'polygon(0 9%, 100% 0, 100% 100%, 0 91%)' }}
          />
        </Container>
      </Box>

      <Container maxWidth="lg" component="section" sx={{ py: { xs: 4, md: 6 } }}>
        <Typography variant="h2">Kategoriler</Typography>
        <CatalogGrid columns={3}>
          {categories.map((category) => (
            <CategoryCard key={category._id} category={category} count={countProducts(category, products)} />
          ))}
        </CatalogGrid>
      </Container>
    </>
  );
}
