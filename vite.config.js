import path from 'path'
import fs from 'fs'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Serve model_assets.json from the parent XG_Boost directory
const serveModelAssets = {
  name: 'serve-model-assets',
  configureServer(server) {
    server.middlewares.use('/model_assets.json', (_req, res) => {
      const filePath = path.resolve(__dirname, '../model_assets.json')
      try {
        const data = fs.readFileSync(filePath)
        res.setHeader('Content-Type', 'application/json')
        res.setHeader('Cache-Control', 'no-store')
        res.end(data)
      } catch {
        res.statusCode = 404
        res.end('model_assets.json not found — run train_model.py first')
      }
    })
  }
}

export default defineConfig({
  plugins: [react(), serveModelAssets],
  server: {
    port: 3000,
    open: true,
    proxy: {
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true,
      }
    }
  }
})
