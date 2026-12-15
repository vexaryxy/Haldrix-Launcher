import React from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import { LauncherProvider } from './store';
import { App } from './App';

createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <LauncherProvider>
      <App />
    </LauncherProvider>
  </React.StrictMode>
);
