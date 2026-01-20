import { fileURLToPath } from 'url';
import path from 'path';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export default defineConfig(({ mode }) => {
    const rootEnv = loadEnv(mode, path.resolve(__dirname, '..'), '');
    const localEnv = loadEnv(mode, __dirname, '');
    const env = { ...rootEnv, ...localEnv };
    const devPort = Number(env.VITE_DEV_SERVER_PORT || env.FRONTEND_PORT || 1003);
    const apiTarget = env.VITE_DEV_API_TARGET || `http://localhost:${env.SERVER_PORT || 1000}`;

    return {
      server: {
        port: devPort,
        host: '0.0.0.0',
        proxy: {
          '/api': {
            target: apiTarget,
            changeOrigin: true
          }
        }
      },
      plugins: [react()],
      define: {
        'process.env.API_KEY': JSON.stringify(env.GEMINI_API_KEY),
        'process.env.GEMINI_API_KEY': JSON.stringify(env.GEMINI_API_KEY)
      },
      resolve: {
        alias: {
          '@': path.resolve(__dirname, '.'),
        }
      }
    };
});
