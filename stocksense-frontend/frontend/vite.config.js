import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Port 5173 is the only origin the Spring Boot CORS config allows (SecurityConfig.java).
export default defineConfig({ plugins: [react()], server: { port: 5173, strictPort: true } });
