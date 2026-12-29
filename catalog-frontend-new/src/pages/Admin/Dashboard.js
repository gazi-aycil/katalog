import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Box, Button, Card, CardActionArea, List, ListItemButton, ListItemText, Typography } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import CheckIcon from '@mui/icons-material/CheckCircleOutline';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import PageHeader from '../../components/Admin/PageHeader';
import CatalogImage from '../../components/Catalog/CatalogImage';
import { useCatalog } from '../../context/CatalogContext';
import { missingInfo } from '../../utils/adminProducts';
import { listCategories } from '../../utils/catalog';

const RECENT_COUNT = 5;

export default function Dashboard() {
  const { categories, products, features } = useCatalog();
  const categoryList = useMemo(() => listCategories(categories), [categories]);

  const tasks = useMemo(() => {
    const paths = new Map(categoryList.map((category) => [category.id, category]));
    const counts = { resim: 0, ozellik: 0, kategori: 0 };
    products.forEach((product) => missingInfo(product, paths).forEach((key) => { counts[key] += 1; }));
    const categoriesWithoutImage = categoryList.filter(({ path }) => !path[path.length - 1].imageUrl).length;
    return [
      { count: counts.kategori, text: 'ürünün kategorisi yok, kategori sayfalarında görünmüyor', to: '/admin/products?eksik=kategori' },
      { count: counts.resim, text: 'ürünün resmi yok', to: '/admin/products?eksik=resim' },
      { count: counts.ozellik, text: 'ürünün özelliği yok', to: '/admin/products?eksik=ozellik' },
      { count: categoriesWithoutImage, text: 'kategorinin resmi yok', to: '/admin/categories' }
    ].filter((task) => task.count > 0);
  }, [categoryList, products]);

  const recent = useMemo(
    () => [...products].sort((a, b) => String(b.updatedAt).localeCompare(String(a.updatedAt))).slice(0, RECENT_COUNT),
    [products]
  );

  const totals = [
    { label: 'Ürün', count: products.length, to: '/admin/products' },
    { label: 'Kategori', count: categoryList.length, to: '/admin/categories' },
    { label: 'Özellik', count: features.length, to: '/admin/features' }
  ];

  return (
    <Box sx={{ pb: 6 }}>
      <PageHeader title="Genel bakış">
        <Button variant="contained" startIcon={<AddIcon />} component={Link} to="/admin/products/new">Yeni ürün</Button>
      </PageHeader>

      <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: { xs: 1, md: 2 } }}>
        {totals.map(({ label, count, to }) => (
          <Card key={label}>
            <CardActionArea component={Link} to={to} sx={{ p: { xs: 1.5, md: 2.5 } }}>
              <Typography sx={{ fontSize: { xs: '1.5rem', md: '2.1rem' }, fontWeight: 800, lineHeight: 1.1 }}>{count}</Typography>
              <Typography color="text.secondary">{label}</Typography>
            </CardActionArea>
          </Card>
        ))}
      </Box>

      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'repeat(2, minmax(0, 1fr))' }, gap: 2, mt: 2, alignItems: 'start' }}>
        <Card component="section">
          <Typography variant="h6" component="h2" sx={{ px: 2, pt: 2 }}>Tamamlanması gerekenler</Typography>
          {tasks.length === 0 ? (
            <Typography color="text.secondary" sx={{ display: 'flex', gap: 1, p: 2 }}>
              <CheckIcon color="success" /> Eksik bilgi yok.
            </Typography>
          ) : (
            <List>
              {tasks.map(({ count, text, to }) => (
                <ListItemButton key={text} component={Link} to={to}>
                  <ListItemText primary={<><b>{count}</b> {text}</>} />
                  <ChevronRightIcon color="action" />
                </ListItemButton>
              ))}
            </List>
          )}
        </Card>

        <Card component="section">
          <Typography variant="h6" component="h2" sx={{ px: 2, pt: 2 }}>Son değişen ürünler</Typography>
          <List>
            {recent.map((product) => (
              <ListItemButton key={product._id} component={Link} to={`/admin/products/${product._id}`} sx={{ gap: 1.5 }}>
                <CatalogImage src={product.images?.[0]} alt="" width={100} markHeight={28} sx={{ width: 44, height: 44, borderRadius: 1, flexShrink: 0 }} />
                <ListItemText primary={product.name} secondary={`Kod: ${product.barcode}`} />
              </ListItemButton>
            ))}
          </List>
        </Card>
      </Box>
    </Box>
  );
}
