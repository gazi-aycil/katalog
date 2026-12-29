import { useCallback, useEffect, useMemo, useState } from 'react';
import { Box, Button, Card, Chip, IconButton, Skeleton, TextField, Tooltip, Typography } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/DeleteOutline';
import EditIcon from '@mui/icons-material/EditOutlined';
import DiscountDialog from '../../components/Admin/DiscountDialog';
import PageHeader from '../../components/Admin/PageHeader';
import { useCatalog } from '../../context/CatalogContext';
import { useFeedback } from '../../context/FeedbackContext';
import { deleteDiscount, getDiscounts } from '../../services/api';
import { buildTargets, coveredProducts, describeTarget, formatRate, matchesQuery, TARGET_LABELS } from '../../utils/discounts';

function DiscountRow({ row, onEdit, onDelete }) {
  const { discount, target, count } = row;
  const name = target?.name || `Silinmiş ${TARGET_LABELS[discount.targetType].toLocaleLowerCase('tr')}`;

  return (
    <Box component="li" sx={{ display: 'flex', alignItems: 'center', gap: { xs: 1, sm: 2 }, px: 2, py: 1.25, borderTop: 1, borderColor: 'divider', '&:first-of-type': { borderTop: 0 } }}>
      <Typography sx={{ fontWeight: 800, fontSize: { xs: '1.05rem', sm: '1.2rem' }, width: { xs: 60, sm: 76 }, flexShrink: 0, color: target ? 'primary.main' : 'text.disabled' }}>{formatRate(discount.rate)}</Typography>
      <Box sx={{ flexGrow: 1, minWidth: 0 }}>
        <Typography sx={{ fontWeight: 700, overflowWrap: 'anywhere' }}>{name}</Typography>
        <Typography variant="body2" color="text.secondary">
          {target
            ? [TARGET_LABELS[discount.targetType], target.detail, discount.targetType !== 'product' && `${count} ürün`].filter(Boolean).join(' · ')
            : 'Bu iskonto artık bir şeye uygulanmıyor, silebilirsiniz.'}
        </Typography>
      </Box>
      <Box sx={{ display: 'flex', flexShrink: 0 }}>
        {target && <Tooltip title="Oranı değiştir"><IconButton aria-label={`${name} iskontosunu değiştir`} onClick={() => onEdit(discount)}><EditIcon /></IconButton></Tooltip>}
        <Tooltip title="Sil"><IconButton aria-label={`${name} iskontosunu sil`} onClick={() => onDelete(discount, name)}><DeleteIcon /></IconButton></Tooltip>
      </Box>
    </Box>
  );
}

export default function Discounts() {
  const { products, categories, suppliers } = useCatalog();
  const { notify, confirm } = useFeedback();
  const [discounts, setDiscounts] = useState(null); // null: yükleniyor
  const [loadError, setLoadError] = useState('');
  const [query, setQuery] = useState('');
  const [type, setType] = useState(''); // '': tümü
  const [dialog, setDialog] = useState(null); // null: kapalı, {}: yeni, { discount }: düzenleme

  const load = useCallback(async () => {
    setLoadError('');
    try {
      setDiscounts((await getDiscounts()).data);
    } catch (error) {
      setLoadError(error.message);
    }
  }, []);
  useEffect(() => {
    load();
  }, [load]);

  const targets = useMemo(() => buildTargets({ products, categories, suppliers }), [products, categories, suppliers]);
  const rows = useMemo(
    () => (discounts || [])
      .map((discount) => ({ discount, target: describeTarget(discount, targets), count: coveredProducts(discount, targets).length }))
      .sort((a, b) => (a.target?.name || '').localeCompare(b.target?.name || '', 'tr')),
    [discounts, targets]
  );
  const found = rows.filter(({ discount, target }) =>
    (!type || discount.targetType === type) && matchesQuery(`${target?.name || ''} ${target?.detail || ''}`, query)
  );

  const handleSaved = (saved) => setDiscounts((list) => [...list.filter((item) => item._id !== saved._id), saved]);
  const askDelete = (discount, name) => confirm({
    title: 'İskonto silinsin mi?',
    text: `${name} için tanımlı ${formatRate(discount.rate)} iskonto silinecek.`,
    action: 'İskontoyu sil',
    onConfirm: async () => {
      await deleteDiscount(discount._id);
      setDiscounts((list) => list.filter((item) => item._id !== discount._id));
      notify('İskonto silindi');
    }
  });

  return (
    <Box sx={{ pb: 6 }}>
      <PageHeader title="İskontolar" description="Ürün, kategori veya tedarikçi için iskonto oranı tanımlayın. Oran, ürün sayfasındaki kodun sonuna eklenir; fiyatları değiştirmez. Birden fazla iskontoya giren üründe sırasıyla ürün, en alt kategori ve tedarikçi iskontosu geçerlidir.">
        {discounts && <Button variant="contained" startIcon={<AddIcon />} onClick={() => setDialog({})}>Yeni iskonto</Button>}
      </PageHeader>

      {loadError && !discounts && (
        <Card sx={{ p: 5, textAlign: 'center' }} role="alert">
          <Typography sx={{ mb: 2 }}>İskontolar yüklenemedi. {loadError}</Typography>
          <Button variant="contained" onClick={load}>Tekrar dene</Button>
        </Card>
      )}
      {!loadError && !discounts && <Skeleton variant="rounded" height={240} />}

      {discounts?.length === 0 && (
        <Card sx={{ p: 5, textAlign: 'center' }}>
          <Typography color="text.secondary">Henüz iskonto yok. İlkini "Yeni iskonto" düğmesiyle tanımlayın.</Typography>
        </Card>
      )}
      {discounts?.length > 0 && (
        <>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 1.5 }}>
            <TextField label="Ara" placeholder="Ad veya kod" type="search" size="small" value={query} onChange={(event) => setQuery(event.target.value)} sx={{ width: 300, maxWidth: '100%' }} />
            <Box role="group" aria-label="İskonto türü" sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
              {[['', 'Tümü'], ...Object.entries(TARGET_LABELS)].map(([value, label]) => (
                <Chip key={value} label={label} color={type === value ? 'secondary' : 'default'} aria-pressed={type === value} onClick={() => setType(value)} />
              ))}
            </Box>
          </Box>
          <Typography color="text.secondary" role="status" sx={{ my: 1.5 }}>{found.length} iskonto</Typography>
          {found.length === 0 ? (
            <Card sx={{ p: 5, textAlign: 'center' }}><Typography color="text.secondary">Bu aramaya uyan iskonto yok.</Typography></Card>
          ) : (
            <Card component="ul" sx={{ m: 0, p: 0, listStyle: 'none' }}>
              {found.map((row) => <DiscountRow key={row.discount._id} row={row} onEdit={(discount) => setDialog({ discount })} onDelete={askDelete} />)}
            </Card>
          )}
        </>
      )}

      {dialog && <DiscountDialog discount={dialog.discount} discounts={discounts} targets={targets} onSaved={handleSaved} onClose={() => setDialog(null)} />}
    </Box>
  );
}
