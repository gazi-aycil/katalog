import { useState } from 'react';
import { Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, TextField } from '@mui/material';
import { useCatalog } from '../../context/CatalogContext';
import { useFeedback } from '../../context/FeedbackContext';
import { createSupplier, updateSupplier } from '../../services/api';
import { isPhoneIncomplete, sortSuppliers, SUPPLIER_FIELDS, toSupplierForm, validateSupplier } from '../../utils/suppliers';

// supplier: düzenlenen kayıt, initialValues: yeni kayıtta hazır gelen alanlar
export default function SupplierDialog({ supplier, initialValues, onSaved, onClose }) {
  const { suppliers, update } = useCatalog();
  const { notify } = useFeedback();
  const [form, setForm] = useState(() => ({ ...toSupplierForm(supplier), ...initialValues }));
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    event.stopPropagation(); // Ürün formunun içinden açılınca o form da gönderilmesin
    const found = validateSupplier(form, suppliers, supplier?._id);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setSaving(true);
    try {
      const { data } = supplier ? await updateSupplier(supplier._id, form) : await createSupplier(form);
      update('suppliers', (list) => sortSuppliers([...list.filter((item) => item._id !== data._id), data]));
      notify(supplier ? 'Tedarikçi güncellendi' : `${data.tradeName} eklendi`);
      onSaved?.(data);
      onClose();
    } catch (error) {
      notify(error.message, 'error');
      setSaving(false);
    }
  };

  return (
    <Dialog open onClose={saving ? undefined : onClose} maxWidth="sm" fullWidth slotProps={{ paper: { component: 'form', noValidate: true, onSubmit: handleSubmit } }}>
      <DialogTitle>{supplier ? 'Tedarikçiyi düzenle' : 'Yeni tedarikçi'}</DialogTitle>
      <DialogContent>
        <Box sx={{ display: 'grid', gap: 2, pt: 1, gridTemplateColumns: { xs: 'minmax(0, 1fr)', sm: 'repeat(2, minmax(0, 1fr))' } }}>
          {SUPPLIER_FIELDS.map(({ name, label, required, type }) => (
            <TextField
              key={name}
              label={label}
              type={type}
              required={required}
              autoFocus={name === 'tradeName'}
              value={form[name]}
              onChange={(event) => {
                setForm((prev) => ({ ...prev, [name]: event.target.value }));
                setErrors((prev) => ({ ...prev, [name]: undefined }));
              }}
              error={!!errors[name]}
              helperText={errors[name] || (name === 'phone' && isPhoneIncomplete(form.phone) && 'Numaranın hanesi eksik görünüyor')}
              autoComplete="off"
              sx={{ gridColumn: name === 'tradeName' ? '1 / -1' : undefined }}
            />
          ))}
        </Box>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button color="inherit" onClick={onClose} disabled={saving}>Vazgeç</Button>
        <Button type="submit" variant="contained" loading={saving}>{supplier ? 'Kaydet' : 'Tedarikçiyi ekle'}</Button>
      </DialogActions>
    </Dialog>
  );
}
