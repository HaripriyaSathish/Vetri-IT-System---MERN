import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
// fonts are served from our own domain (no external Google Fonts stylesheet, which can't carry an SRI hash);
// same families and weights the Google Fonts link loaded
import '@fontsource/plus-jakarta-sans/400.css';
import '@fontsource/plus-jakarta-sans/500.css';
import '@fontsource/plus-jakarta-sans/600.css';
import '@fontsource/plus-jakarta-sans/700.css';
import '@fontsource/plus-jakarta-sans/800.css';
import '@fontsource/inter/400.css';
import '@fontsource/inter/500.css';
import '@fontsource/inter/600.css';
import '@fontsource/inter/700.css';
import App from './App';
import { SsrDataContext, readSsrData } from './lib/ssrData';

const root = document.getElementById('root');
const ssrData = readSsrData();

const app = (
  <React.StrictMode>
    <HelmetProvider>
      <SsrDataContext.Provider value={ssrData}>
        <BrowserRouter>
          <App />
        </BrowserRouter>
      </SsrDataContext.Provider>
    </HelmetProvider>
  </React.StrictMode>
);

// Public pages arrive as complete HTML (server/src/middleware/ssr.js): React takes over that markup.
// The admin, unknown addresses and the Vite dev server are rendered here in the browser.
if (ssrData) ReactDOM.hydrateRoot(root, app);
else ReactDOM.createRoot(root).render(app);
