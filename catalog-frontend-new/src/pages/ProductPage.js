import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { Box, Button, ButtonBase, Chip, Container, Snackbar, Typography } from '@mui/material';
import ShareIcon from '@mui/icons-material/Share';
import WhatsAppIcon from '@mui/icons-material/WhatsApp';
import CatalogBreadcrumbs from '../components/Catalog/CatalogBreadcrumbs';
import CatalogGrid from '../components/Catalog/CatalogGrid';
import CatalogImage from '../components/Catalog/CatalogImage';
import { ProductCard } from '../components/Catalog/CatalogCard';
import ImageZoom from '../components/Catalog/ImageZoom';
import { useCatalog } from '../context/CatalogContext';
import { findCategoryPath, formatPrice, groupSpecs, productCode } from '../utils/catalog';
import { externalLink, useContact } from '../utils/contact';
import usePageTitle from '../utils/usePageTitle';
import NotFound from './NotFound';

const SectionTitle = ({ children }) => (
  <Typography variant="h6" component="h2" sx={{ mt: 3, mb: 1 }}>{children}</Typography>
);

const ChipList = ({ items }) => (
  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75 }}>
    {items.map((item) => (
      <Chip key={item} label={item} sx={{ borderRadius: 1, height: 'auto', py: 0.5, '& .MuiChip-label': { whiteSpace: 'normal' } }} />
    ))}
  </Box>
);

function Gallery({ product }) {
  const images = product.images || [];
  const [selected, setSelected] = useState(0);
  const [zoomed, setZoomed] = useState(false);
  const main = <CatalogImage src={images[selected]} alt={product.name} width={1000} eager sx={{ aspectRatio: '1.1', borderRadius: 1.5 }} />;

  if (images.length === 0) return main;
  return (
    <Box>
      <ButtonBase aria-label="Resmi büyüt" onClick={() => setZoomed(true)} sx={{ display: 'block', width: '100%', cursor: 'zoom-in', borderRadius: 1.5 }}>
        {main}
      </ButtonBase>
      {images.length > 1 && (
        <Box sx={{ display: 'flex', gap: 1, mt: 1, overflowX: 'auto', p: 0.5 }}>
          {images.map((image, index) => (
            <ButtonBase
              key={image}
              aria-label={`Resim ${index + 1}`}
              aria-pressed={selected === index}
              onClick={() => setSelected(index)}
              sx={{ width: 76, height: 76, flexShrink: 0, borderRadius: 1, overflow: 'hidden', border: 3, borderColor: selected === index ? 'accent.main' : 'transparent' }}
            >
              <CatalogImage src={image} alt="" width={160} sx={{ height: '100%' }} />
            </ButtonBase>
          ))}
        </Box>
      )}
      <ImageZoom open={zoomed} onClose={() => setZoomed(false)} images={images} index={selected} onChange={setSelected} alt={product.name} />
    </Box>
  );
}

// Yalnızca telefon görünümünde çıkar
function ShareButton({ product }) {
  const [message, setMessage] = useState('');

  const share = async () => {
    const url = window.location.href;
    if (navigator.share) {
      await navigator.share({ title: product.name, url }).catch(() => {}); // Kullanıcı vazgeçebilir
      return;
    }
    try {
      await navigator.clipboard.writeText(url);
      setMessage('Bağlantı kopyalandı');
    } catch {
      setMessage('Bağlantı kopyalanamadı');
    }
  };

  return (
    <>
      <Button variant="outlined" color="secondary" size="large" startIcon={<ShareIcon />} onClick={share} sx={{ display: { md: 'none' } }}>Paylaş</Button>
      <Snackbar open={!!message} message={message} autoHideDuration={3000} onClose={() => setMessage('')} />
    </>
  );
}

function ProductDetail({ product, path }) {
  const { products, features } = useCatalog();
  const { usageAreas, measurements, properties } = groupSpecs(product.specs, features);
  const { productWhatsappLink } = useContact();
  const price = formatPrice(product.price);
  const siblings = products.filter((item) => item.categoryId === product.categoryId);
  const position = siblings.indexOf(product);
  // Listede bu üründen sonra gelenler, sona gelince baştan devam eder
  const similar = [...siblings.slice(position + 1), ...siblings.slice(0, position)].slice(0, 4);

  const askButton = (sx) => (
    <Button
      variant="contained"
      size="large"
      startIcon={<WhatsAppIcon />}
      {...externalLink(productWhatsappLink(product))}
      sx={sx}
    >
      {price ? 'WhatsApp’tan bilgi alın' : 'WhatsApp’tan fiyat sorun'}
    </Button>
  );

  return (
    <>
      <Container maxWidth="lg" sx={{ py: { xs: 2.5, md: 4 } }}>
        <CatalogBreadcrumbs path={path} />
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'minmax(0, 1.1fr) minmax(0, 1fr)' }, gap: { xs: 2.5, md: 6 }, alignItems: 'start' }}>
          <Gallery product={product} />
          <Box>
            <Typography variant="h1" sx={{ fontSize: { xs: '1.5rem', md: '2rem' }, overflowWrap: 'anywhere' }}>{product.name}</Typography>
            <Typography color="text.secondary" sx={{ fontWeight: 600, mt: 0.5, overflowWrap: 'anywhere' }}>Kod: {productCode(product)}</Typography>
            {price && <Typography sx={{ fontSize: '1.6rem', fontWeight: 800, mt: 1.5 }}>{price}</Typography>}
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.5, mt: 2.5 }}>
              {askButton({ display: { xs: 'none', md: 'inline-flex' } })}
              <ShareButton product={product} />
            </Box>

            {product.description && (
              <>
                <SectionTitle>Açıklama</SectionTitle>
                <Typography color="text.secondary" sx={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>{product.description}</Typography>
              </>
            )}
            {measurements.length > 0 && (
              <>
                <SectionTitle>Ölçüler</SectionTitle>
                <Box component="dl" sx={{ m: 0, borderTop: 1, borderColor: 'divider' }}>
                  {measurements.map(({ name, value }, index) => (
                    <Box key={index} sx={{ display: 'flex', justifyContent: 'space-between', gap: 2, py: 1, borderBottom: 1, borderColor: 'divider' }}>
                      <Typography component="dt" variant="body2" color="text.secondary">{name}</Typography>
                      <Typography component="dd" variant="body2" sx={{ m: 0, fontWeight: 600, textAlign: 'right' }}>{value}</Typography>
                    </Box>
                  ))}
                </Box>
              </>
            )}
            {usageAreas.length > 0 && <><SectionTitle>Kullanım alanları</SectionTitle><ChipList items={usageAreas} /></>}
            {properties.length > 0 && <><SectionTitle>Özellikler</SectionTitle><ChipList items={properties} /></>}
          </Box>
        </Box>

        {similar.length > 0 && (
          <Box component="section" sx={{ mt: { xs: 5, md: 7 } }}>
            <Typography variant="h2">Benzer ürünler</Typography>
            <CatalogGrid>{similar.map((item) => <ProductCard key={item._id} product={item} />)}</CatalogGrid>
          </Box>
        )}
      </Container>

      {/* Telefonda fiyat sorma düğmesi hep görünür */}
      <Box sx={{ display: { xs: 'block', md: 'none' }, position: 'sticky', bottom: 0, zIndex: 2, bgcolor: 'background.paper', borderTop: 1, borderColor: 'divider', px: 2, pt: 1.25, pb: 'max(10px, env(safe-area-inset-bottom))' }}>
        {askButton({ width: '100%' })}
      </Box>
    </>
  );
}

export default function ProductPage() {
  const { productId } = useParams();
  const { categories, products } = useCatalog();
  const product = products.find((item) => item._id === productId);
  usePageTitle(product && `${product.name} ${productCode(product)}`);

  if (!product) return <NotFound />;
  return <ProductDetail key={product._id} product={product} path={findCategoryPath(categories, product.categoryId) || []} />;
}
