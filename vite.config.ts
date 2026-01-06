import { defineConfig } from 'vite'
import { resolve } from 'path'
import path from "node:path";

export default defineConfig({
  build: {
    outDir: 'dist',
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html')
      }
    }
  },
  resolve: {
    alias: [{find: "@", replacement: path.resolve(__dirname, "src")}]
  },
  server: {
    port: 3001
  },
  css: {
    modules: {
      localsConvention: 'camelCase'
    }
  }
})