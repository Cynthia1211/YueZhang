import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';
import { resumePlugin } from './scripts/resume.js';

export default defineConfig({ base: './', plugins: [react(), resumePlugin(fileURLToPath(new URL('./public/data', import.meta.url)))] });
