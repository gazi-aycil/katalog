import { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Box, Button, Chip, Typography } from '@mui/material';
import CatalogGrid from './CatalogGrid';
import { ProductCard } from './CatalogCard';
import SearchForm from './SearchForm';
import { useCatalog } from '../../context/CatalogContext';
import { groupSpecs, searchProducts } from '../../utils/catalog';

// onlyAreas verilirse süzgeçte yalnızca o kullanım alanları çıkar.
// Arama (q) ve kullanım alanı (alan) adreste tutulur; geri dönünce ve paylaşınca korunur
export default function ProductList({ title, titleComponent = 'h1', products, autoFocus, emptyQueryHint, onlyAreas }) {
  const { features } = useCatalog();
  const [params, setParams] = useSearchParams();
  const query = params.get('q') || '';
  const area = params.get('alan') || '';

  const found = useMemo(() => searchProducts(products, query), [products, query]);
  const areasById = useMemo(
    () => new Map(found.map((product) => [product._id, groupSpecs(product.specs, features).usageAreas])),
    [found, features]
  );
  const areas = useMemo(() => {
    const counts = new Map();
    areasById.forEach((list) => new Set(list).forEach((name) => counts.set(name, (counts.get(name) || 0) + 1)));
    // Bütün ürünlerde olan bir alan listeyi daraltmaz, gösterilmez
    return [...counts].filter(([name, count]) => name === area || (count < found.length && (!onlyAreas || onlyAreas.includes(name)))).sort((a, b) => b[1] - a[1]);
  }, [areasById, found, area, onlyAreas]);
  const visible = area ? found.filter((product) => areasById.get(product._id).includes(area)) : found;

  const update = (changes) => {
    const next = new URLSearchParams(params);
    Object.entries(changes).forEach(([key, value]) => (value ? next.set(key, value) : next.delete(key)));
    setParams(next, { replace: true });
  };

  const waitingForQuery = emptyQueryHint && !query;

  return (
    <>
      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, alignItems: 'center', justifyContent: 'space-between' }}>
        <Typography variant="h2" component={titleComponent}>
          {title}
          {!waitingForQuery && (
            <Typography component="span" color="text.secondary" sx={{ ml: 1.5, fontWeight: 500, whiteSpace: 'nowrap' }} role="status">
              {visible.length} ürün
            </Typography>
          )}
        </Typography>
        <SearchForm
          defaultValue={query}
          autoFocus={autoFocus}
          onSearch={(q) => update({ q, alan: '' })}
          sx={{ maxWidth: { xs: 'none', md: 340 }, borderWidth: 1 }}
        />
      </Box>

      {waitingForQuery ? (
        <Typography color="text.secondary" sx={{ py: 6 }}>{emptyQueryHint}</Typography>
      ) : (
        <>
          {areas.length > 0 && (
            <Box role="group" aria-label="Kullanım alanı" sx={{ display: 'flex', gap: 1, overflowX: 'auto', mt: 2, p: 0.5, pb: 1 }}>
              {[['', 'Tümü'], ...areas.map(([name]) => [name, name])].map(([value, label]) => (
                <Chip
                  key={value}
                  label={label}
                  aria-pressed={area === value}
                  color={area === value ? 'secondary' : 'default'}
                  variant={area === value ? 'filled' : 'outlined'}
                  onClick={() => update({ alan: value })}
                  sx={{ flexShrink: 0, height: 38, fontWeight: 600 }}
                />
              ))}
            </Box>
          )}
          {visible.length > 0 ? (
            <CatalogGrid>
              {visible.map((product) => <ProductCard key={product._id} product={product} />)}
            </CatalogGrid>
          ) : (
            <Box sx={{ py: 6 }}>
              <Typography color="text.secondary">
                {query || area ? 'Aramanıza uyan ürün yok. Başka bir ad veya kod deneyin.' : 'Bu kategoride henüz ürün yok.'}
              </Typography>
              {(query || area) && (
                <Button onClick={() => update({ q: '', alan: '' })} sx={{ mt: 1, px: 0 }}>Aramayı temizle</Button>
              )}
            </Box>
          )}
        </>
      )}
    </>
  );
}
