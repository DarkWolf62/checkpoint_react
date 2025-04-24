import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import './index.css';
import reportWebVitals from './reportWebVitals';
import App from "./app/components/App";

import { createTheme, CssBaseline, ThemeProvider } from '@mui/material';

const root = ReactDOM.createRoot(
  document.getElementById('root') as HTMLElement
);
const darkTheme = createTheme({
  palette: {
      mode: "dark",
      background: {
          default: "#000000",
          paper: "#000000",
      },
      primary: {
        main: '#1a237e',
      },
      text: {
          primary: "#ffffff",
      },
  },
  components: {
    MuiAppBar: {
      styleOverrides: {
        root: {
          backgroundColor: '#1a237e',
        },
      },
    },
      MuiContainer: {
          styleOverrides: {
              root: {
                  maxWidth: 'none',
              },
          },
      },
  },
});

root.render(
  <React.StrictMode>
      <BrowserRouter>
      <ThemeProvider theme={darkTheme}>
          <CssBaseline />
          <App/>
          </ThemeProvider>
      </BrowserRouter>
  </React.StrictMode>
);

// If you want to start measuring performance in your app, pass a function
// to log results (for example: reportWebVitals(console.log))
// or send to an analytics endpoint. Learn more: https://bit.ly/CRA-vitals
reportWebVitals();
