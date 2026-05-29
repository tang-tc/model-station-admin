import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': '/src',
    },
  },
  server: {
    port: 3000,
    open: true,
    proxy: {
      '/api': 'http://localhost:3001',
    },
  },
  build: {
    target: 'es2023',
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/antd') || id.includes('node_modules/@ant-design'))
            return 'antd';
          if (id.includes('node_modules/echarts')) return 'echarts';
          if (id.includes('node_modules/react') || id.includes('node_modules/react-router'))
            return 'react-vendor';
          if (id.includes('node_modules/@tanstack')) return 'query';
        },
      },
    },
  },
});
