import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Use 'backend' hostname in Docker, 'localhost' otherwise
const apiTarget = process.env.DOCKER_ENV === 'true'
  ? 'http://backend:8000'
  : 'http://localhost:8000'

export default defineConfig({
  plugins: [react()],
  server: {
    allowedHosts: true,
    proxy: {
      '/api': {
        target: apiTarget,
        changeOrigin: true,
      },
    },
  },
})
