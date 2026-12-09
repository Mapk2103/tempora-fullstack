import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { randomUUID } from 'node:crypto'

const buildId = process.env.VERCEL_DEPLOYMENT_ID || randomUUID()

// Configuración para deployment en Vercel
// VITE_API_URL debe estar configurada en las variables de entorno
export default defineConfig({
  plugins: [
    react(),
    {
      name: 'tempora-build-version',
      apply: 'build',
      generateBundle() {
        this.emitFile({
          type: 'asset',
          fileName: 'version.json',
          source: JSON.stringify({ buildId })
        })
      }
    }
  ],
  define: {
    'import.meta.env.VITE_APP_BUILD_ID': JSON.stringify(buildId)
  },
  root: '.',
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    sourcemap: false
  },
  server: {
    port: 3500,
    open: true
  }
})



