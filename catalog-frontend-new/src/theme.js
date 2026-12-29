import { createTheme, darken, getContrastRatio } from '@mui/material/styles';

// Renkler logodan gelir. Logo turuncusu beyaz yazıyla küçük metinde yeterince okunmaz,
// bu yüzden düğme ve bağlantılarda koyu tonu (primary) kullanılır.
const LOGO_ORANGE = '#DD4F14';
const LOGO_PALETTE = { main: '#C24410', light: LOGO_ORANGE, dark: '#A63809', contrastText: '#FFFFFF' };

// Panelde seçilen renk üstüne beyaz yazı okunana kadar koyulaştırılır
function primaryPalette(color) {
  if (color.toUpperCase() === LOGO_ORANGE) return LOGO_PALETTE;
  let main = color;
  while (getContrastRatio(main, '#FFFFFF') < 4.5) main = darken(main, 0.05);
  return { main, light: color, dark: darken(main, 0.2), contrastText: '#FFFFFF' };
}

export const createSiteTheme = (color = LOGO_ORANGE) => createTheme({
  palette: {
    primary: primaryPalette(color),
    secondary: { main: '#232323', light: '#4A4A4A', dark: '#000000', contrastText: '#FFFFFF' },
    accent: { main: color },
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

export default createSiteTheme();
