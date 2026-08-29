import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv } from 'vite';
import { name, version } from './package.json';

process.env = {
  ...process.env,
  ...loadEnv(process.env.NODE_ENV || 'development', process.cwd()),
  VITE_APP_VERSION: version,
  VITE_APP_NAME: name,
};

// Opt-in for Docker / LAN: VITE_DEV_HOST=1|true, VITE_WATCH_POLL=1
const devBindAll = process.env.VITE_DEV_HOST === '1' || process.env.VITE_DEV_HOST === 'true';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: +(process.env.APP_PORT || 7021),
    ...(devBindAll && { host: true, strictPort: true }),
    ...(process.env.VITE_WATCH_POLL === '1' && { watch: { usePolling: true } }),
  },
  resolve: {
    alias: {
      src: '/src',
    },
  },
  base: '/',
});
