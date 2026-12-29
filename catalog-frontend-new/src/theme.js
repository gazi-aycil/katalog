import { createTheme } from '@mui/material/styles';

// Renkler logodan gelir. Logo turuncusu beyaz yazıyla küçük metinde yeterince okunmaz,
// bu yüzden düğme ve bağlantılarda koyu tonu (primary) kullanılır.
const theme = createTheme({
  palette: {
    primary: { main: '#C24410', light: '#DD4F14', dark: '#A63809', contrastText: '#FFFFFF' },
    secondary: { main: '#232323', light: '#4A4A4A', dark: '#000000', contrastText: '#FFFFFF' },
    accent: { main: '#DD4F14' },
    text: { primary: '#232323', secondary: '#6A6562' },
    divider: '#E7E3E0',
    background: { default: '#FAFAFA', paper: '#FFFFFF' }
  },
  typography: {
    fontFamily: '"Montserrat", "Helvetica", "Arial", sans-serif',
    h1: { fontWeight: 800, fontSize: '2.75rem', lineHeight: 1.12, letterSpacing: '-0.02em' },
    h2: { fontWeight: 800, fontSize: '1.7rem', lineHeight: 1.25, letterSpacing: '-0.01em' },
    h3: { fontWeight: 700, fontSize: '2.2rem' },
    h4: { fontWeight: 700, fontSize: '1.75rem' },
    h5: { fontWeight: 700 },
    h6: { fontWeight: 700, fontSize: '1.1rem' },
    button: { fontWeight: 700 }
  },
  shape: { borderRadius: 8 },
  components: {
    MuiCard: { styleOverrides: { root: { boxShadow: 'none', border: '1px solid #E7E3E0' } } },
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: { root: { textTransform: 'none' } }
    },
    MuiCssBaseline: {
      styleOverrides: {
        ':focus-visible': { outline: '3px solid #DD4F14', outlineOffset: 2 }
      }
    }
  }
});

export default theme;
