import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  return {
    plugins: [react()],
    server: {
      proxy: {
        '/v1': {
          target: env.VITE_LLM_PROXY_TARGET || 'http://localhost:20128',
          changeOrigin: true,
          secure: false,
        }
      }
    }
  }
})
