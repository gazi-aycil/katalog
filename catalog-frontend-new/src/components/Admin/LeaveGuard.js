import { useEffect } from 'react';
import { useBlocker } from 'react-router-dom';
import { Button, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle } from '@mui/material';

// Kaydedilmemiş değişiklik varken sayfadan çıkışı sorar
export default function LeaveGuard({ active }) {
  const blocker = useBlocker(({ currentLocation, nextLocation }) => active() && currentLocation.pathname !== nextLocation.pathname);

  useEffect(() => {
    const warn = (event) => active() && event.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [active]);

  return (
    <Dialog open={blocker.state === 'blocked'} onClose={() => blocker.reset?.()} maxWidth="xs" fullWidth>
      <DialogTitle>Değişiklikler kaydedilmedi</DialogTitle>
      <DialogContent><DialogContentText>Sayfadan çıkarsanız yaptığınız değişiklikler kaybolur.</DialogContentText></DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button color="inherit" onClick={() => blocker.proceed?.()}>Kaydetmeden çık</Button>
        <Button variant="contained" onClick={() => blocker.reset?.()}>Düzenlemeye dön</Button>
      </DialogActions>
    </Dialog>
  );
}
