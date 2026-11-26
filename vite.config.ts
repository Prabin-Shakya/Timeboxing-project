import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            {
              name: 'three-core',
              test: /node_modules[\\/]three[\\/]/,
              maxSize: 450 * 1024,
            },
            {
              name: 'react-three',
              test: /node_modules[\\/]@react-three[\\/]fiber[\\/]/,
              maxSize: 450 * 1024,
            },
          ],
        },
      },
    },
  },
})
