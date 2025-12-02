import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    vue()
  ],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url))
    },
  },
  server: {
    // 允许所有的外部IP地址访问
    host: '0.0.0.0',
    port: 5173, // 可根据需要修改端口
    open: true, // 可选，打开浏览器
  },

})
