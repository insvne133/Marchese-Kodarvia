import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// base relativo para que funcione en GitHub Pages (/<repo>/)
export default defineConfig({
  plugins: [react()],
  base: './',
})
