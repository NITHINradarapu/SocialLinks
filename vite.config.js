import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    rolldownOptions: {
      output: {
        // Keep the large, rarely-changing vendor code in its own cacheable chunks.
        codeSplitting: {
          groups: [
            // Only the Firebase packages needed on first paint are grouped here.
            // Firestore is deliberately left out: src/firebase.js imports it
            // dynamically so anonymous visitors to the landing page never
            // download it, and naming it in a group would force it back into
            // the initial graph and undo that.
            {
              name: 'firebase',
              test: /node_modules[\\/](?:firebase[\\/](?:app|auth)|@firebase[\\/](?:app|auth|util|component|logger|installations|app-check))/,
            },
            { name: 'react', test: /node_modules[\\/](react|react-dom|react-router|react-router-dom|scheduler)[\\/]/ },
          ],
        },
      },
    },
  },
})
