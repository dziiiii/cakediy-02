import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  // 添加 base 配置，支持 GitHub Pages 部署
  // 如果你的仓库名称是 cakediy-02，base 应该设置为 '/cakediy-02/'
  base: '/cakediy-02/',
})