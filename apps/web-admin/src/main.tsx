import { bootstrapReactApp } from '@repo/ui';
import { StrictMode } from 'react';
import { HelmetProvider } from 'react-helmet-async';
import { App } from 'src/app';
// Auto-recover from stale dynamic chunk hash mismatches after new deployments
window.addEventListener('vite:preloadError', (event) => {
  event.preventDefault();
  window.location.reload();
});

bootstrapReactApp({
  appName: 'web-admin',
  htmlSelector: '#root',
  app: (
    <StrictMode>
      <HelmetProvider>
        <App />
      </HelmetProvider>
    </StrictMode>
  ),
});
