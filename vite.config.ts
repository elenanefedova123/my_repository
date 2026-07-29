import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// This file tells the "Vite" dev server how to run the app.
// You almost never need to edit it.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    open: true, // automatically open the browser when you run `npm run dev`
    // Send any request starting with /api to the backend server (port 3001)
    // so the Clients tab can fetch data during development.
    proxy: {
      '/api': 'http://localhost:3001',
    },
  },
})
