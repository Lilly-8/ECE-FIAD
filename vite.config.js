import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    host: true,
    proxy: {
      '/api': {
        target: 'https://zw7x4gf7-7287.usw3.devtunnels.ms',
        changeOrigin: true,
        secure: false,
      },
    },
  },
})
