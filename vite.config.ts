import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
  // Cargar variables de entorno de manera segura para Vercel
  // Usamos '.' en lugar de process.cwd() para evitar errores en ciertos entornos de servidor
  const env = loadEnv(mode, '.', '');
  
  return {
    plugins: [react()],
    define: {
      // Blindaje: Inyectamos la variable API_KEY en el código compilado
      // Si no existe, se define como string vacío para evitar colapsos
      'process.env.API_KEY': JSON.stringify(env.API_KEY || '')
    }
  };
});