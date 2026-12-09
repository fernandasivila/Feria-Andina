import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

const apiProxyTarget = 'http://localhost:3000'

// https://vite.dev/config/
export default defineConfig({
  devtools: {
    apply: 'serve',
  },
  plugins: [react()],
  server: {
    proxy: {
      '/auth': apiProxyTarget,
      '/products': apiProxyTarget,
      '/orders': apiProxyTarget,
      '/sales': apiProxyTarget,
      '/health': apiProxyTarget,
    },
  },
  preview: {
    proxy: {
      '/auth': apiProxyTarget,
      '/products': apiProxyTarget,
      '/orders': apiProxyTarget,
      '/sales': apiProxyTarget,
      '/health': apiProxyTarget,
    },
  },
})
