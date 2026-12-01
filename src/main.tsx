import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App, { AppErrorBoundary } from './App.tsx';
import './index.css';
import { LanguageProvider } from './context/LanguageContext';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AppErrorBoundary>
      <LanguageProvider>
        <App />
      </LanguageProvider>
    </AppErrorBoundary>
  </StrictMode>,
);
