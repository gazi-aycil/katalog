import { useState } from 'react';
import { Box, Button, IconButton, Typography } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import UploadIcon from '@mui/icons-material/AddPhotoAlternateOutlined';
import CatalogImage from '../Catalog/CatalogImage';
import { useFeedback } from '../../context/FeedbackContext';
import { uploadImages } from '../../services/api';

const MAX_IMAGES = 10;

export default function ImagesField({ images, onChange, onUploadingChange }) {
  const { notify } = useFeedback();
  const [uploading, setUploading] = useState(false);

  const handleFiles = async (event) => {
    const selected = [...event.target.files];
    event.target.value = '';
    const files = selected.slice(0, MAX_IMAGES - images.length);
    if (files.length === 0) return;
    if (files.length < selected.length) notify(`En fazla ${MAX_IMAGES} resim eklenebilir, ilk ${files.length} resim yükleniyor.`, 'warning');

    setUploading(true);
    onUploadingChange(true);
    try {
      const urls = await uploadImages(files);
      onChange((current) => [...current, ...urls]);
    } catch (error) {
      notify(`Resim yüklenemedi. ${error.message}`, 'error');
    } finally {
      setUploading(false);
      onUploadingChange(false);
    }
  };

  return (
    <>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
        İlk resim kapaktır, ürün listelerinde o görünür. En fazla {MAX_IMAGES} resim ekleyebilirsiniz.
      </Typography>
      <Box sx={{ display: 'grid', gap: 1.5, gridTemplateColumns: 'repeat(auto-fill, minmax(130px, 1fr))' }}>
        {images.map((image, index) => (
          <Box key={image}>
            <Box sx={{ position: 'relative' }}>
              <CatalogImage src={image} alt={`Resim ${index + 1}`} width={300} sx={{ aspectRatio: '1', borderRadius: 1 }} />
              <IconButton
                size="small"
                aria-label={`Resim ${index + 1} kaldır`}
                onClick={() => onChange((current) => current.filter((url) => url !== image))}
                sx={{ position: 'absolute', top: 6, right: 6, bgcolor: 'rgba(255,255,255,.92)', '&:hover': { bgcolor: '#fff' } }}
              >
                <CloseIcon fontSize="small" />
              </IconButton>
            </Box>
            {index === 0 ? (
              <Typography variant="body2" sx={{ textAlign: 'center', fontWeight: 700, py: 0.75 }}>Kapak resmi</Typography>
            ) : (
              <Button size="small" fullWidth onClick={() => onChange((current) => [image, ...current.filter((url) => url !== image)])}>Kapak yap</Button>
            )}
          </Box>
        ))}
        {images.length < MAX_IMAGES && (
          <Button
            component="label"
            variant="outlined"
            color="secondary"
            loading={uploading}
            sx={{ aspectRatio: '1', alignSelf: 'start', display: 'flex', flexDirection: 'column', gap: 1, borderStyle: 'dashed' }}
          >
            {!uploading && <UploadIcon />}
            {uploading ? '' : 'Resim ekle'}
            <input type="file" accept="image/*" multiple hidden onChange={handleFiles} />
          </Button>
        )}
      </Box>
    </>
  );
}
