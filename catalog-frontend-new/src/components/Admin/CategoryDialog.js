import { useState } from 'react';
import { Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, TextField } from '@mui/material';
import CatalogImage from '../Catalog/CatalogImage';
import { useFeedback } from '../../context/FeedbackContext';
import { uploadImages } from '../../services/api';
import { normalize } from '../../utils/catalog';

// siblings: aynı seviyedeki diğer kategoriler (aynı ad iki kez kullanılmasın)
export default function CategoryDialog({ title, category, siblings, onSave, onClose }) {
  const { notify } = useFeedback();
  const [name, setName] = useState(category?.name || '');
  const [imageUrl, setImageUrl] = useState(category?.imageUrl || '');
  const [error, setError] = useState('');
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  const handleFile = async (event) => {
    const file = event.target.files[0];
    event.target.value = '';
    if (!file) return;
    setUploading(true);
    try {
      const [url] = await uploadImages([file]);
      setImageUrl(url);
    } catch (err) {
      notify(`Resim yüklenemedi. ${err.message}`, 'error');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return setError('Kategori adını yazın');
    if (siblings.some((sibling) => normalize(sibling.name).trim() === normalize(trimmed))) return setError('Burada aynı adda bir kategori var');

    setSaving(true);
    try {
      await onSave({ name: trimmed, imageUrl });
      onClose();
    } catch (err) {
      notify(err.message, 'error');
      setSaving(false);
    }
  };

  return (
    <Dialog open onClose={saving ? undefined : onClose} maxWidth="xs" fullWidth slotProps={{ paper: { component: 'form', noValidate: true, onSubmit: handleSubmit } }}>
      <DialogTitle>{title}</DialogTitle>
      <DialogContent>
        <TextField
          label="Kategori adı"
          value={name}
          onChange={(event) => {
            setName(event.target.value);
            setError('');
          }}
          error={!!error}
          helperText={error}
          margin="dense"
          fullWidth
          required
          autoFocus
        />
        <CatalogImage src={imageUrl} alt="Kategori resmi" width={600} sx={{ aspectRatio: '3 / 2', borderRadius: 1, mt: 2 }} />
        <Box sx={{ display: 'flex', gap: 1, mt: 1 }}>
          <Button component="label" variant="outlined" color="secondary" loading={uploading}>
            {imageUrl ? 'Resmi değiştir' : 'Resim ekle'}
            <input type="file" accept="image/*" hidden onChange={handleFile} />
          </Button>
          {imageUrl && <Button color="inherit" onClick={() => setImageUrl('')} disabled={uploading}>Resmi kaldır</Button>}
        </Box>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button color="inherit" onClick={onClose} disabled={saving}>Vazgeç</Button>
        <Button type="submit" variant="contained" loading={saving} disabled={uploading}>Kaydet</Button>
      </DialogActions>
    </Dialog>
  );
}
