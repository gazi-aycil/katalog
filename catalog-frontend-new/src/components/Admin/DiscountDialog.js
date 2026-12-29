import { useState } from 'react';
import { Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, InputAdornment, TextField, ToggleButton, ToggleButtonGroup, Typography } from '@mui/material';
import CategoryPicker from './CategoryPicker';
import ProductPicker from './ProductPicker';
import SupplierPicker from './SupplierPicker';
import { useCatalog } from '../../context/CatalogContext';
import { useFeedback } from '../../context/FeedbackContext';
import { createDiscount, updateDiscount } from '../../services/api';
import { coveredProducts, describeTarget, parseRate, TARGET_LABELS } from '../../utils/discounts';

const MISSING_TARGET = { product: 'Bir ürün seçin', category: 'Bir kategori seçin', supplier: 'Bir tedarikçi seçin' };

// discount: düzenlenen kayıt (yalnızca oranı değişir), verilmezse yeni iskonto
export default function DiscountDialog({ discount, discounts, targets, onSaved, onClose }) {
  const { categories, products } = useCatalog();
  const { notify } = useFeedback();
  const [targetType, setTargetType] = useState(discount?.targetType || 'product');
  const [targetId, setTargetId] = useState(discount?.targetId || '');
  const [rate, setRate] = useState(discount ? String(discount.rate).replace('.', ',') : '');
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const selectTarget = (id) => {
    setTargetId(id);
    setErrors((prev) => ({ ...prev, target: undefined }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const value = parseRate(rate);
    const found = {};
    if (!targetId) found.target = MISSING_TARGET[targetType];
    else if (!discount && discounts.some((item) => item.targetType === targetType && item.targetId === targetId)) {
      found.target = 'Bu seçim için iskonto tanımlı. Oranını listeden değiştirebilirsiniz.';
    }
    if (value === null) found.rate = '0’dan büyük, en fazla 100 olan bir oran yazın (ör. 10 veya 12,5)';
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setSaving(true);
    try {
      const { data } = discount
        ? await updateDiscount(discount._id, { rate: value })
        : await createDiscount({ targetType, targetId, rate: value });
      onSaved(data);
      notify(discount ? 'İskonto oranı güncellendi' : 'İskonto tanımlandı');
      onClose();
    } catch (error) {
      notify(error.message, 'error');
      setSaving(false);
    }
  };

  const pickerProps = { value: targetId, onChange: selectTarget, error: !!errors.target, helperText: errors.target, required: true };
  const target = discount && describeTarget(discount, targets);

  return (
    <Dialog open onClose={saving ? undefined : onClose} maxWidth="sm" fullWidth slotProps={{ paper: { component: 'form', noValidate: true, onSubmit: handleSubmit } }}>
      <DialogTitle>{discount ? 'İskonto oranını değiştir' : 'Yeni iskonto'}</DialogTitle>
      <DialogContent>
        <Box sx={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 2.5, pt: 1 }}>
          {discount ? (
            <Box>
              <Typography variant="body2" color="text.secondary">{TARGET_LABELS[targetType]}</Typography>
              <Typography sx={{ fontWeight: 700 }}>{target?.name}</Typography>
              <Typography variant="body2" color="text.secondary">{target?.detail}</Typography>
            </Box>
          ) : (
            <>
              <ToggleButtonGroup
                exclusive
                fullWidth
                color="primary"
                aria-label="İskonto neye uygulanacak?"
                value={targetType}
                onChange={(_, type) => {
                  if (!type) return;
                  setTargetType(type);
                  selectTarget('');
                }}
              >
                {Object.entries(TARGET_LABELS).map(([type, label]) => <ToggleButton key={type} value={type} sx={{ textTransform: 'none' }}>{label}</ToggleButton>)}
              </ToggleButtonGroup>
              {targetType === 'product' && <ProductPicker products={products} {...pickerProps} />}
              {targetType === 'category' && (
                <CategoryPicker categories={categories} {...pickerProps} helperText={errors.target || 'Ana kategori veya herhangi bir alt kategori. Altındakilerin tümünü kapsar.'} />
              )}
              {targetType === 'supplier' && <SupplierPicker {...pickerProps} />}
            </>
          )}
          <TextField
            label="İskonto oranı"
            required
            autoFocus={!!discount}
            value={rate}
            onChange={(event) => {
              setRate(event.target.value);
              setErrors((prev) => ({ ...prev, rate: undefined }));
            }}
            error={!!errors.rate}
            helperText={errors.rate}
            slotProps={{ htmlInput: { inputMode: 'decimal' }, input: { startAdornment: <InputAdornment position="start">%</InputAdornment> } }}
          />
          {targetId && targetType !== 'product' && (
            <Typography color="text.secondary" role="status">Şu an {coveredProducts({ targetType, targetId }, targets).length} ürünü kapsıyor.</Typography>
          )}
        </Box>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button color="inherit" onClick={onClose} disabled={saving}>Vazgeç</Button>
        <Button type="submit" variant="contained" loading={saving}>{discount ? 'Kaydet' : 'İskontoyu tanımla'}</Button>
      </DialogActions>
    </Dialog>
  );
}
