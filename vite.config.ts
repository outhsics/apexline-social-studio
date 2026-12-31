import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// 静态托管使用 Vite 默认的 dist 目录与根路径，照片来自 public/images。
export default defineConfig({ plugins: [react()] })
