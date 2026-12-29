import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { Alert, Button, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle, Snackbar } from '@mui/material';

const FeedbackContext = createContext(null);
export const useFeedback = () => useContext(FeedbackContext);

// Paneldeki bildirimler ve onay penceresi:
//   notify('Kaydedildi')  notify('Olmadı', 'error')
//   confirm({ title, text, action: 'Sil', onConfirm })
export function FeedbackProvider({ children }) {
  const [message, setMessage] = useState({ id: 0, open: false, text: '', severity: 'success' });
  const [question, setQuestion] = useState({ open: false });
  const [busy, setBusy] = useState(false);

  const notify = useCallback((text, severity = 'success') => {
    setMessage((prev) => ({ id: prev.id + 1, open: true, text, severity }));
  }, []);
  const confirm = useCallback((options) => setQuestion({ ...options, open: true }), []);

  // İçerik kapanış animasyonu bitene kadar kalsın diye yalnızca open değişir
  const closeMessage = (_, reason) => {
    if (reason !== 'clickaway') setMessage((prev) => ({ ...prev, open: false }));
  };
  const closeQuestion = () => setQuestion((prev) => ({ ...prev, open: false }));

  const handleConfirm = async () => {
    setBusy(true);
    try {
      await question.onConfirm();
    } catch (error) {
      notify(error.message, 'error');
    } finally {
      setBusy(false);
      closeQuestion();
    }
  };

  const value = useMemo(() => ({ notify, confirm }), [notify, confirm]);

  return (
    <FeedbackContext.Provider value={value}>
      {children}
      <Dialog open={question.open} onClose={busy ? undefined : closeQuestion} maxWidth="xs" fullWidth>
        <DialogTitle>{question.title}</DialogTitle>
        <DialogContent><DialogContentText>{question.text}</DialogContentText></DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button color="inherit" onClick={closeQuestion} disabled={busy}>Vazgeç</Button>
          <Button color="error" variant="contained" onClick={handleConfirm} loading={busy}>{question.action}</Button>
        </DialogActions>
      </Dialog>
      <Snackbar
        key={message.id} // Yeni bildirimin süresi baştan başlar
        open={message.open}
        autoHideDuration={message.severity === 'success' ? 4000 : 8000}
        onClose={closeMessage}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      >
        <Alert severity={message.severity} variant="filled" onClose={closeMessage}>{message.text}</Alert>
      </Snackbar>
    </FeedbackContext.Provider>
  );
}
