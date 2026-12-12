import { defineConfig } from 'vite'
import { viteSingleFile } from 'vite-plugin-singlefile'
export default defineConfig({
  resolve: { preserveSymlinks: true },
  plugins: [viteSingleFile()],
  build: { chunkSizeWarningLimit: 5000 },
})
