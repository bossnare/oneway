import { file, serve } from 'bun';
import welcome from './index.html';

const dir = import.meta.dir; // get project dir
const fileServer = import.meta.file; // get file server runner

const server = serve({
  port: 3000,
  routes: {
    '/': welcome,

    '/ping': () =>
      Response.json({
        greeting: 'Bonjour User ❤️',
        message: "Avy amin'ny admin 😒😂",
      }),

    // visit, to get started quickly...
    '/bun': () => welcome,

    '/package': new Response(file('./package.json')),

    '/README': new Response(file('./README.md')),
  },

  development: {
    hmr: true,
    console: true,
  },
});

// just info for development server - please don't touch it - calm
console.log(`you work in directory of the project, at: ${dir}`);
console.log(`File server in: ${fileServer}`);
console.log(
  `Application development run in http://localhost:${server.port}, visit if you want to see magic hot reload`
);
