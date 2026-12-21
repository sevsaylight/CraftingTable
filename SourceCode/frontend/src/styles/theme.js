import { createTheme } from '@mui/material/styles';

const theme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#2E7D32',
      dark: '#1B5E20',
      light: '#60AD5E',
      contrastText: '#FFFFFF',
    },
    secondary: {
      main: '#6D4C41',
      dark: '#4E342E',
      light: '#9C786C',
      contrastText: '#FFFFFF',
    },
    background: {
      default: '#F4F5F0',
      paper: '#FFFFFF',
    },
    text: {
      primary: '#1F2421',
      secondary: '#525B56',
    },
    warning: {
      main: '#D97706',
    },
    error: {
      main: '#C62828',
    },
    divider: '#DCE1D9',
  },
  shape: {
    borderRadius: 4,
  },
  typography: {
    fontFamily: '"Inter", "Segoe UI", "Roboto", "Helvetica", "Arial", sans-serif',
    h1: { fontWeight: 800, letterSpacing: '-0.02em' },
    h2: { fontWeight: 800, letterSpacing: '-0.015em' },
    h3: { fontWeight: 700, letterSpacing: '-0.01em' },
    h4: { fontWeight: 700 },
    h5: { fontWeight: 700 },
    h6: { fontWeight: 700 },
    button: {
      textTransform: 'none',
      fontWeight: 600,
    },
  },
  components: {
    MuiButton: {
      defaultProps: {
        disableElevation: true,
      },
      styleOverrides: {
        root: {
          borderRadius: 4,
          paddingInline: 18,
        },
        containedPrimary: {
          borderBottom: '3px solid #1B5E20',
        },
      },
    },
    MuiCard: {
      defaultProps: {
        variant: 'outlined',
      },
      styleOverrides: {
        root: {
          borderColor: '#DCE1D9',
          transition: 'border-color 0.2s ease, transform 0.15s ease',
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          borderRadius: 4,
          fontWeight: 600,
        },
      },
    },
    MuiAppBar: {
      styleOverrides: {
        root: {
          backgroundColor: '#1F2421',
          borderBottom: '3px solid #2E7D32',
        },
      },
    },
  },
});

export default theme;
