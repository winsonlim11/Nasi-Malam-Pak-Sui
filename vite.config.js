import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'node:path';

// Dev-only: accepts raw image uploads from /upload.html and saves them
// (resized & compressed) to public/menu/menu-N.jpg
function menuUploadPlugin() {
  return {
    name: 'menu-upload',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use('/__upload-logo', (req, res) => {
        if (req.method !== 'POST') {
          res.statusCode = 405;
          return res.end('POST only');
        }
        const chunks = [];
        req.on('data', (c) => chunks.push(c));
        req.on('end', async () => {
          try {
            const buf = Buffer.concat(chunks);
            const { default: sharp } = await import('sharp');
            const out = path.resolve(process.cwd(), 'public', 'logo.png');
            await sharp(buf)
              .resize({ width: 512, height: 512, fit: 'inside', withoutEnlargement: true })
              .png()
              .toFile(out);
            res.statusCode = 200;
            res.end('ok');
          } catch (e) {
            res.statusCode = 500;
            res.end(String(e && e.message ? e.message : e));
          }
        });
      });

      server.middlewares.use('/__upload-menu', (req, res) => {
        if (req.method !== 'POST') {
          res.statusCode = 405;
          return res.end('POST only');
        }
        const url = new URL(req.url, 'http://localhost');
        const i = parseInt(url.searchParams.get('i') || '0', 10);
        if (!i || i < 1 || i > 50) {
          res.statusCode = 400;
          return res.end('bad index');
        }
        const chunks = [];
        req.on('data', (c) => chunks.push(c));
        req.on('end', async () => {
          try {
            const buf = Buffer.concat(chunks);
            const { default: sharp } = await import('sharp');
            const out = path.resolve(process.cwd(), 'public/menu', `menu-${i}.jpg`);
            await sharp(buf)
              .rotate()
              .resize({ width: 1080, height: 1080, fit: 'inside', withoutEnlargement: true })
              .jpeg({ quality: 82, mozjpeg: true })
              .toFile(out);
            res.statusCode = 200;
            res.end('ok');
          } catch (e) {
            res.statusCode = 500;
            res.end(String(e && e.message ? e.message : e));
          }
        });
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), menuUploadPlugin()],
  server: {
    port: 4173,
    host: true,
  },
});
