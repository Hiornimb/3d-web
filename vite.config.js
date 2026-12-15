import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

const port = Number(process.env.PORT) || 5173

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: { host: true, port, strictPort: Boolean(process.env.PORT), allowedHosts: true },
  preview: { host: true, port },
  build: {
    target: 'es2022',
    chunkSizeWarningLimit: 1500,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/three/')) return 'three'
          if (id.includes('@react-three')) return 'r3f'
          if (id.includes('node_modules/gsap') || id.includes('node_modules/lenis')) return 'motion-libs'
        },
      },
    },
  },
  test: { environment: 'node', include: ['src/**/*.test.js'] },
})
