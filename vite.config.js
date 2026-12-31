import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import site from './site/plugin.js';

export default defineConfig({ plugins: [react(), site()] });
