import { defineConfig } from 'vite'; import react from '@vitejs/plugin-react';
export default defineConfig({base:process.env.GITHUB_ACTIONS==='true'?'/Voxate/':'/',plugins:[react()],server:{host:true,allowedHosts:true,proxy:{'/api':'http://localhost:8000','/media':'http://localhost:8000'}},preview:{allowedHosts:true}});
