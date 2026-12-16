import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  // 相对路径，兼容 GitHub Pages 子路径与后续自定义域名部署。
  base: './',
  plugins: [react()],
  server: {
    host: '127.0.0.1',
    port: 5173,
    strictPort: true,
    watch: {
      // 避免编辑器或脚本写入临时文件时触发 Windows 文件监听异常。
      ignored: ['**/*.tmpdir/**', '**/*.tmp', 'tests/screenshots/**'],
    },
  },
  preview: {
    host: '127.0.0.1',
    port: 4173,
    strictPort: true,
  },
});
