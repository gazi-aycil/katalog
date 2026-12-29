import { useEffect, useState } from 'react';
import { Button, CircularProgress, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle, List, ListItemButton, ListItemText } from '@mui/material';
import { useFeedback } from '../../context/FeedbackContext';
import { getSiteVersion, getSiteVersions } from '../../services/api';

const formatDate = (date) => new Date(date).toLocaleString('tr-TR', { dateStyle: 'long', timeStyle: 'short' });

// Seçilen sürüm yayına alınmaz, düzenleme ekranına yüklenir. onPick(null): sitenin ilk hâli
export default function VersionsDialog({ onPick, onClose }) {
  const { notify } = useFeedback();
  const [versions, setVersions] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    getSiteVersions().then(setVersions).catch((error) => {
      notify(error.message, 'error');
      onClose();
    });
  }, [notify, onClose]);

  const pick = async (id) => {
    setBusy(true);
    try {
      onPick(id && await getSiteVersion(id));
      onClose();
    } catch (error) {
      notify(error.message, 'error');
      setBusy(false);
    }
  };

  return (
    <Dialog open onClose={onClose} maxWidth="xs" fullWidth>
      <DialogTitle>Önceki sürümler</DialogTitle>
      <DialogContent>
        <DialogContentText>Seçtiğiniz sürüm ekrana yüklenir. Siz kaydedip yayınlayana kadar site değişmez.</DialogContentText>
        {versions ? (
          <List>
            {versions.map(({ _id, createdAt }, index) => (
              <ListItemButton key={_id} disabled={busy || index === 0} onClick={() => pick(_id)}>
                <ListItemText primary={formatDate(createdAt)} secondary={index === 0 ? 'Şu an yayında' : undefined} />
              </ListItemButton>
            ))}
            <ListItemButton disabled={busy || versions.length === 0} onClick={() => pick(null)}>
              <ListItemText primary="Sitenin ilk hâli" secondary={versions.length === 0 ? 'Şu an yayında' : 'Panelden hiç değişiklik yapılmadan önceki içerik'} />
            </ListItemButton>
          </List>
        ) : <CircularProgress sx={{ display: 'block', mx: 'auto', my: 3 }} aria-label="Yükleniyor" />}
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}><Button color="inherit" onClick={onClose}>Kapat</Button></DialogActions>
    </Dialog>
  );
}
