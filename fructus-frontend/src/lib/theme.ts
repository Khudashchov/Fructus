import { createTheme } from '@mui/material/styles';

export const orchardTheme = createTheme({
  palette: {
    primary: {
      main: '#8fbc8f',
      light: '#b8d4b8',
      dark: '#5a8a5a',
      contrastText: '#ffffff',
    },
    secondary: {
      main: '#c9b8a8',
      light: '#e0d5c9',
      dark: '#a08878',
      contrastText: '#4a4a4a',
    },
    background: {
      default: '#faf8f5',
      paper: '#ffffff',
    },
    success: {
      main: '#a8d5a2',
      light: '#c5e5c0',
    },
    warning: {
      main: '#f5d89a',
      light: '#fae9c0',
    },
    info: {
      main: '#a8d4e6',
      light: '#c5e4f0',
    },
    text: {
      primary: '#4a5548',
      secondary: '#6b7b68',
    },
  },
  typography: {
    fontFamily: '"Geist", "Roboto", "Helvetica", "Arial", sans-serif',
    h4: {
      fontWeight: 600,
    },
    h5: {
      fontWeight: 600,
    },
    h6: {
      fontWeight: 600,
    },
  },
  shape: {
    borderRadius: 12,
  },
  components: {
    MuiCard: {
      styleOverrides: {
        root: {
          boxShadow: '0 4px 20px rgba(143, 188, 143, 0.12)',
          transition: 'transform 0.2s ease, box-shadow 0.2s ease',
          '&:hover': {
            transform: 'translateY(-4px)',
            boxShadow: '0 8px 30px rgba(143, 188, 143, 0.2)',
          },
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          textTransform: 'none',
          borderRadius: 8,
          fontWeight: 500,
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          borderRadius: 8,
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          boxShadow: '0 2px 12px rgba(0, 0, 0, 0.06)',
        },
      },
    },
  },
});
