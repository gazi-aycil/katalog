import { useMemo } from 'react';
import { Link as RouterLink, useParams } from 'react-router-dom';
import { Container, Link } from '@mui/material';
import ProductList from '../components/Catalog/ProductList';
import CatalogGate from '../components/Layout/CatalogGate';
import PageIntro from '../components/Site/PageIntro';
import { useCatalog } from '../context/CatalogContext';
import { useSite } from '../context/SiteContext';
import { productsForAreas } from '../utils/catalog';
import usePageTitle from '../utils/usePageTitle';
import NotFound from './NotFound';

function SpaceProducts({ space }) {
  const { products } = useCatalog();
  const suitable = useMemo(() => productsForAreas(products, space.usageAreas), [products, space]);
  return <ProductList title="Uygun ürünler" titleComponent="h2" products={suitable} onlyAreas={space.usageAreas} />;
}

function SpaceContent({ space }) {
  const { spacesPage } = useSite();
  usePageTitle(`${space.name} kaplamaları`, space.summary);

  return (
    <>
      <PageIntro title={space.name} text={space.summary} image={space.image}>
        <Link component={RouterLink} to="/uygulama-alanlari" color="text.secondary" sx={{ display: 'inline-block', mb: 1.5 }}>{spacesPage.title}</Link>
      </PageIntro>
      <CatalogGate>
        <Container maxWidth="lg" sx={{ py: { xs: 4, md: 6 } }}><SpaceProducts space={space} /></Container>
      </CatalogGate>
    </>
  );
}

export default function SpacePage() {
  const { slug } = useParams();
  const space = useSite().spaces.find((item) => item.slug === slug);
  return space ? <SpaceContent key={slug} space={space} /> : <NotFound />;
}
