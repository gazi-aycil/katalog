import { useMemo, useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { Box, Button, Card, IconButton, Link, TextField, Tooltip, Typography } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/DeleteOutline';
import EditIcon from '@mui/icons-material/EditOutlined';
import PageHeader from '../../components/Admin/PageHeader';
import SupplierDialog from '../../components/Admin/SupplierDialog';
import { useCatalog } from '../../context/CatalogContext';
import { useFeedback } from '../../context/FeedbackContext';
import { deleteSupplier } from '../../services/api';
import { isPhoneIncomplete, phoneLink, placeOf, searchSuppliers } from '../../utils/suppliers';

function SupplierRow({ supplier, productCount, onEdit, onDelete }) {
  const { tradeName, contactName, phone, code, group } = supplier;
  const place = placeOf(supplier);

  return (
    <Box
      component="li"
      sx={{ display: 'grid', alignItems: 'center', columnGap: 2, gridTemplateColumns: { xs: 'minmax(0, 1fr) auto', md: 'minmax(0, 2fr) minmax(0, 1.2fr) 90px auto' }, px: 2, py: 1.25, borderTop: 1, borderColor: 'divider', '&:first-of-type': { borderTop: 0 } }}
    >
      <Box sx={{ minWidth: 0 }}>
        <Typography sx={{ fontWeight: 700, overflowWrap: 'anywhere' }}>{tradeName}</Typography>
        <Typography variant="body2" color="text.secondary">{[contactName, code, group].filter(Boolean).join(' · ')}</Typography>
      </Box>
      <Box sx={{ gridColumn: { xs: 1, md: 'auto' }, minWidth: 0 }}>
        {phone && (
          <Typography variant="body2">
            {isPhoneIncomplete(phone)
              ? <>{phone} <Box component="span" sx={{ color: 'warning.dark' }}>(hanesi eksik)</Box></>
              : <Link href={phoneLink(phone)} color="inherit">{phone}</Link>}
          </Typography>
        )}
        <Typography variant="body2" color="text.secondary">{place}</Typography>
      </Box>
      <Typography variant="body2" color="text.secondary" sx={{ gridColumn: { xs: 1, md: 'auto' } }}>
        {productCount
          ? <Link component={RouterLink} to={`/admin/products?tedarikci=${supplier._id}`}>{productCount} ürün</Link>
          : 'Ürün yok'}
      </Typography>
      <Box sx={{ display: 'flex', gridColumn: { xs: 2, md: 'auto' }, gridRow: { xs: '1 / span 3', md: 'auto' } }}>
        <Tooltip title="Düzenle"><IconButton aria-label={`${tradeName} düzenle`} onClick={() => onEdit(supplier)}><EditIcon /></IconButton></Tooltip>
        <Tooltip title="Sil"><IconButton aria-label={`${tradeName} sil`} onClick={() => onDelete(supplier, productCount)}><DeleteIcon /></IconButton></Tooltip>
      </Box>
    </Box>
  );
}

export default function Suppliers() {
  const { suppliers, products, update } = useCatalog();
  const { notify, confirm } = useFeedback();
  const [query, setQuery] = useState('');
  const [dialog, setDialog] = useState(null); // null: kapalı, {}: yeni, { supplier }: düzenleme

  const productCounts = useMemo(() => {
    const counts = new Map();
    products.forEach(({ supplierId }) => supplierId && counts.set(supplierId, (counts.get(supplierId) || 0) + 1));
    return counts;
  }, [products]);
  const found = useMemo(() => searchSuppliers(suppliers, query), [suppliers, query]);

  const askDelete = (supplier, productCount) => {
    if (productCount) return notify(`${supplier.tradeName}, ${productCount} üründe seçili. Önce o ürünlerde tedarikçiyi değiştirin.`, 'error');
    confirm({
      title: 'Tedarikçi silinsin mi?',
      text: `${supplier.tradeName} listeden silinecek. Bu işlem geri alınamaz.`,
      action: 'Tedarikçiyi sil',
      onConfirm: async () => {
        await deleteSupplier(supplier._id);
        update('suppliers', (list) => list.filter((item) => item._id !== supplier._id));
        notify(`${supplier.tradeName} silindi`);
      }
    });
  };

  return (
    <Box sx={{ pb: 6 }}>
      <PageHeader title="Tedarikçiler" description="Ürün formunda buradaki ticari unvanlar çıkar. Bu bilgileri yalnızca panele girenler görür, sitede yayınlanmaz.">
        <Button variant="contained" startIcon={<AddIcon />} onClick={() => setDialog({})}>Yeni tedarikçi</Button>
      </PageHeader>
      <TextField label="Ara" placeholder="Unvan, ad, kod veya il" type="search" size="small" value={query} onChange={(event) => setQuery(event.target.value)} sx={{ width: 360, maxWidth: '100%' }} />
      <Typography color="text.secondary" role="status" sx={{ my: 1.5 }}>{found.length} tedarikçi</Typography>
      {found.length === 0 ? (
        <Card sx={{ p: 5, textAlign: 'center' }}>
          <Typography color="text.secondary">{query ? 'Bu aramaya uyan tedarikçi yok.' : 'Henüz tedarikçi yok. İlkini "Yeni tedarikçi" düğmesiyle ekleyin.'}</Typography>
        </Card>
      ) : (
        <Card component="ul" sx={{ m: 0, p: 0, listStyle: 'none' }}>
          {found.map((supplier) => (
            <SupplierRow
              key={supplier._id}
              supplier={supplier}
              productCount={productCounts.get(supplier._id)}
              onEdit={(item) => setDialog({ supplier: item })}
              onDelete={askDelete}
            />
          ))}
        </Card>
      )}
      {dialog && <SupplierDialog supplier={dialog.supplier} onClose={() => setDialog(null)} />}
    </Box>
  );
}
