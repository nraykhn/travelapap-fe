import { fileURLToPath, URL } from 'node:url'

import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import vueDevTools from 'vite-plugin-vue-devtools'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    vue(),
    vueDevTools(),
    tailwindcss()
  ],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url))
    },
  },
  server: {
    port: 5176,
    // Tambahkan konfigurasi proxy ini
    proxy: {
      // Jika ada permintaan ke /api-wilayah
      '/api-wilayah': {
        // Alihkan ke server ini
        target: 'https://wilayah.id',
        // 'changeOrigin' diperlukan untuk server virtual
        changeOrigin: true,
        // Tulis ulang path-nya: hapus '/api-wilayah' dari depan
        // /api-wilayah/api/provinces.json -> /api/provinces.json
        rewrite: (path) => path.replace(/^\/api-wilayah/, '')
      }
    }
  }

})
