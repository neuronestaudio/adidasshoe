import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  // Adizero Adios Pro Evo 3 gets its own fixed port (next free in the
  // cinematic-landing registry) so it never collides with the other sites.
  server: { port: 5182, strictPort: true },
  preview: { port: 5182, strictPort: true },
})
