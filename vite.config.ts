import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// Compatível com GitHub Pages em domínio raiz (usuario.github.io)
// e em subcaminho de repositório (usuario.github.io/repositorio/)
export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
});
