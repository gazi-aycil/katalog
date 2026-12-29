import { useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Box, Button, Card, Chip, IconButton, MenuItem, Pagination, TextField, Tooltip, Typography } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import CopyIcon from '@mui/icons-material/ContentCopy';
import DeleteIcon from '@mui/icons-material/DeleteOutline';
import EditIcon from '@mui/icons-material/EditOutlined';
import CategoryPicker from '../../components/Admin/CategoryPicker';
import SupplierPicker from '../../components/Admin/SupplierPicker';
import PageHeader from '../../components/Admin/PageHeader';
import CatalogImage from '../../components/Catalog/CatalogImage';
import { useCatalog } from '../../context/CatalogContext';
import { useFeedback } from '../../context/FeedbackContext';
import { deleteItem } from '../../services/api';
import { MISSING_LABELS, missingInfo } from '../../utils/adminProducts';
import { formatPrice, listCategories, searchProducts } from '../../utils/catalog';

const PAGE_SIZE = 25;
const NO_SUPPLIER = 'yok';
const NO_SUPPLIER_OPTION = [{ _id: NO_SUPPLIER, tradeName: 'Tedarikçisi seçilmemiş' }];

function ProductRow({ product, category, supplier, missing, onDelete }) {
  const editLink = { component: Link, to: `/admin/products/${product._id}`, state: { fromList: true } };

  return (
    <Box
      component="li"
      sx={{ display: 'flex', alignItems: 'center', gap: { xs: 1, md: 2 }, px: { xs: 1, md: 2 }, py: 1, borderTop: 1, borderColor: 'divider', '&:first-of-type': { borderTop: 0 }, '&:hover': { bgcolor: '#FBF8F6' } }}
    >
      <Box {...editLink} sx={{ display: 'flex', alignItems: 'center', gap: { xs: 1.5, md: 2 }, flexGrow: 1, minWidth: 0, color: 'inherit', textDecoration: 'none' }}>
        <CatalogImage src={product.images?.[0]} alt="" width={120} markHeight={32} sx={{ width: 56, height: 56, borderRadius: 1, flexShrink: 0 }} />
        <Box sx={{ minWidth: 0, flexGrow: 1 }}>
          <Typography sx={{ fontWeight: 700, lineHeight: 1.3, overflowWrap: 'anywhere' }}>{product.name}</Typography>
          <Typography variant="body2" color="text.secondary">
            <Box component="span" sx={{ color: 'text.primary', fontWeight: 600 }}>{product.barcode}</Box>
            {category && ` · ${category.label}`}
          </Typography>
          {supplier && <Typography variant="body2" color="text.secondary">Tedarikçi: {supplier.tradeName}</Typography>}
          {missing.length > 0 && (
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, mt: 0.5 }}>
              {missing.map((key) => <Chip key={key} size="small" variant="outlined" color="warning" label={MISSING_LABELS[key]} />)}
            </Box>
          )}
        </Box>
        <Typography variant="body2" sx={{ display: { xs: 'none', sm: 'block' }, whiteSpace: 'nowrap' }}>
          {formatPrice(product.price) || 'Fiyat sorun'}
        </Typography>
      </Box>
      <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, flexShrink: 0 }}>
        <Tooltip title="Düzenle">
          <IconButton {...editLink} aria-label={`${product.barcode} düzenle`} sx={{ display: { xs: 'none', sm: 'inline-flex' } }}><EditIcon /></IconButton>
        </Tooltip>
        <Tooltip title="Kopyalayıp yeni ürün oluştur">
          <IconButton component={Link} to={`/admin/products/new?kopya=${product._id}`} state={{ fromList: true }} aria-label={`${product.barcode} kopyala`}><CopyIcon /></IconButton>
        </Tooltip>
        <Tooltip title="Sil">
          <IconButton aria-label={`${product.barcode} sil`} onClick={() => onDelete(product)}><DeleteIcon /></IconButton>
        </Tooltip>
      </Box>
    </Box>
  );
}

// Arama, filtre ve sayfa numarası adreste tutulur; üründen geri dönünce liste aynı yerde açılır
export default function Products() {
  const { categories, products, suppliers, update } = useCatalog();
  const { notify, confirm } = useFeedback();
  const [params, setParams] = useSearchParams();
  const query = params.get('q') || '';
  const categoryId = params.get('kategori') || '';
  const missingFilter = params.get('eksik') || '';
  const supplierId = params.get('tedarikci') || '';
  const filtered = !!(query || categoryId || missingFilter || supplierId);

  const paths = useMemo(() => new Map(listCategories(categories).map((category) => [category.id, category])), [categories]);

  const suppliersById = useMemo(() => new Map(suppliers.map((supplier) => [supplier._id, supplier])), [suppliers]);

  const found = useMemo(() => {
    const newestFirst = [...searchProducts(products, query)].reverse();
    return newestFirst.filter((product) =>
      (!categoryId || paths.get(product.categoryId)?.path.some((node) => node._id === categoryId)) &&
      (!missingFilter || missingInfo(product, paths).includes(missingFilter)) &&
      (!supplierId || (product.supplierId || NO_SUPPLIER) === supplierId)
    );
  }, [products, query, categoryId, missingFilter, supplierId, paths]);

  const pageCount = Math.max(1, Math.ceil(found.length / PAGE_SIZE));
  const page = Math.min(Math.max(1, Number(params.get('sayfa')) || 1), pageCount);

  const setFilter = (changes) => {
    const next = new URLSearchParams(params);
    next.delete('sayfa');
    Object.entries(changes).forEach(([key, value]) => (value ? next.set(key, value) : next.delete(key)));
    setParams(next, { replace: true });
  };

  const askDelete = (product) => confirm({
    title: 'Ürün silinsin mi?',
    text: `${product.name} (${product.barcode}) siteden kaldırılacak. Bu işlem geri alınamaz.`,
    action: 'Ürünü sil',
    onConfirm: async () => {
      await deleteItem(product._id);
      update('products', (list) => list.filter((item) => item._id !== product._id));
      notify('Ürün silindi');
    }
  });

  return (
    <Box sx={{ pb: 6 }}>
      <PageHeader title="Ürünler">
        <Button variant="contained" startIcon={<AddIcon />} component={Link} to="/admin/products/new" state={{ fromList: true }}>Yeni ürün</Button>
      </PageHeader>

      <Box sx={{ display: 'grid', gap: 1.5, gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'repeat(2, minmax(0, 1fr))' } }}>
        <TextField
          label="Ara"
          placeholder="Ürün adı veya kod"
          type="search"
          size="small"
          value={query}
          onChange={(event) => setFilter({ q: event.target.value })}
        />
        <CategoryPicker categories={categories} value={categoryId} onChange={(id) => setFilter({ kategori: id })} placeholder="Tüm kategoriler" size="small" />
        <TextField
          select
          label="Eksik bilgi"
          size="small"
          value={missingFilter in MISSING_LABELS ? missingFilter : ''}
          onChange={(event) => setFilter({ eksik: event.target.value })}
          slotProps={{ select: { displayEmpty: true }, inputLabel: { shrink: true } }}
        >
          <MenuItem value="">Tüm ürünler</MenuItem>
          {Object.entries(MISSING_LABELS).map(([key, label]) => <MenuItem key={key} value={key}>{label}</MenuItem>)}
        </TextField>
        <SupplierPicker value={supplierId} onChange={(id) => setFilter({ tedarikci: id })} extraOptions={NO_SUPPLIER_OPTION} placeholder="Tüm tedarikçiler" size="small" />
      </Box>

      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, minHeight: 44, mt: 1 }}>
        <Typography color="text.secondary" role="status">{found.length} ürün</Typography>
        {filtered && <Button size="small" onClick={() => setFilter({ q: '', kategori: '', eksik: '', tedarikci: '' })}>Filtreleri temizle</Button>}
      </Box>

      {found.length === 0 ? (
        <Card sx={{ p: 5, textAlign: 'center' }}>
          <Typography color="text.secondary">
            {filtered ? 'Bu filtrelere uyan ürün yok.' : 'Henüz ürün yok. İlk ürünü "Yeni ürün" düğmesiyle ekleyin.'}
          </Typography>
        </Card>
      ) : (
        <Card component="ul" sx={{ m: 0, p: 0, listStyle: 'none' }}>
          {found.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE).map((product) => (
            <ProductRow
              key={product._id}
              product={product}
              category={paths.get(product.categoryId)}
              supplier={suppliersById.get(product.supplierId)}
              missing={missingInfo(product, paths)}
              onDelete={askDelete}
            />
          ))}
        </Card>
      )}

      {pageCount > 1 && (
        <Pagination
          count={pageCount}
          page={page}
          onChange={(_, value) => {
            setFilter({ sayfa: value > 1 ? String(value) : '' });
            window.scrollTo(0, 0);
          }}
          color="primary"
          sx={{ mt: 3, '& ul': { justifyContent: 'center' } }}
        />
      )}
    </Box>
  );
}
