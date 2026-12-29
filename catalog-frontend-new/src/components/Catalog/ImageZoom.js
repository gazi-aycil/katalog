import { Box, Dialog, IconButton } from '@mui/material';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import CloseIcon from '@mui/icons-material/Close';
import { resizedImage } from '../../utils/catalog';

const buttonSx = { position: 'absolute', bgcolor: 'rgba(255,255,255,.92)', '&:hover': { bgcolor: '#fff' } };

export default function ImageZoom({ open, onClose, images, index, onChange, alt }) {
  const many = images.length > 1;
  const move = (step) => onChange((index + step + images.length) % images.length);

  const handleKeyDown = (event) => {
    if (!many) return;
    if (event.key === 'ArrowLeft') move(-1);
    if (event.key === 'ArrowRight') move(1);
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      onKeyDown={handleKeyDown}
      fullScreen
      aria-label={`${alt} büyük resim`}
      slotProps={{ paper: { sx: { bgcolor: 'secondary.main' } } }}
    >
      <Box
        component="img"
        src={resizedImage(images[index], 1600)}
        alt={`${alt}, resim ${index + 1}`}
        sx={{ width: '100%', height: '100%', objectFit: 'contain' }}
      />
      <IconButton aria-label="Kapat" onClick={onClose} sx={{ ...buttonSx, top: 16, right: 16 }}><CloseIcon /></IconButton>
      {many && (
        <>
          <IconButton aria-label="Önceki resim" onClick={() => move(-1)} sx={{ ...buttonSx, left: 16, top: '50%' }}><ChevronLeftIcon /></IconButton>
          <IconButton aria-label="Sonraki resim" onClick={() => move(1)} sx={{ ...buttonSx, right: 16, top: '50%' }}><ChevronRightIcon /></IconButton>
        </>
      )}
    </Dialog>
  );
}
