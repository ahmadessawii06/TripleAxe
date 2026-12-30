import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { gameServer } from './server/vite.js'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), gameServer()],
})
