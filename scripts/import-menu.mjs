// Ambil SEMUA foto yang kamu taruh di public/menu/ (nama/format bebas),
// urutkan berdasarkan nama file, lalu hasilkan menu-1.jpg .. menu-N.jpg
// (di-resize & dikompres biar ringan). File asli dipindah ke public/menu/_source/.
// Jalankan: npm run import-menu
import sharp from 'sharp';
import { readdirSync, mkdirSync, renameSync, statSync } from 'node:fs';
import { join, extname } from 'node:path';

const DIR = 'public/menu';
const SRC = join(DIR, '_source');
const EXT = new Set(['.jpg', '.jpeg', '.png', '.webp', '.jfif', '.bmp']);

const files = readdirSync(DIR)
  .filter((f) => EXT.has(extname(f).toLowerCase()))
  .filter((f) => !/^menu-\d+\.jpg$/i.test(f)) // jangan proses hasil sebelumnya
  .filter((f) => statSync(join(DIR, f)).isFile())
  .sort((a, b) => a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' }));

if (files.length === 0) {
  console.log('Tidak ada foto baru di public/menu/. Taruh dulu foto-fotonya di folder itu.');
  process.exit(0);
}

mkdirSync(SRC, { recursive: true });

let i = 0;
for (const f of files) {
  i += 1;
  const out = join(DIR, `menu-${i}.jpg`);
  await sharp(join(DIR, f))
    .rotate() // hormati orientasi EXIF
    .resize({ width: 1080, height: 1080, fit: 'inside', withoutEnlargement: true })
    .jpeg({ quality: 82, mozjpeg: true })
    .toFile(out);
  renameSync(join(DIR, f), join(SRC, f)); // simpan asli
  console.log(`${f}  ->  menu-${i}.jpg`);
}

console.log(`\nSelesai. ${i} foto diproses jadi menu-1.jpg .. menu-${i}.jpg`);
console.log('Refresh http://localhost:4173/ untuk melihat hasilnya.');
