import { defineConfig } from 'vite'

export default defineConfig({
  server: {
    host: '0.0.0.0',
    port: 5173,
    cors: true,
    hmr: {
      clientPort: 443
    },
    // Allow all hosts for preview environment (required for e2b preview)
    allowedHosts: true,
    headers: {
      'Cross-Origin-Embedder-Policy': 'require-corp',
      'Cross-Origin-Opener-Policy': 'same-origin'
    },
    fs: {
      allow: ['..']
    }
  },
  preview: {
    host: '0.0.0.0',
    port: 4173,
    cors: true
  },
  optimizeDeps: {
    entries: ['./index.html'],
    exclude: []
  }
})
