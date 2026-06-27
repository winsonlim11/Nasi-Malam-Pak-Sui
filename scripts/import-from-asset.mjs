// Ambil foto dari folder ./asset, urutkan, jadikan public/menu/menu-N.jpg
import sharp from 'sharp';
import { readdirSync, statSync } from 'node:fs';
import { join, extname } from 'node:path';

const SRC = 'asset';
const OUT = 'public/menu';
const EXT = new Set(['.jpg', '.jpeg', '.png', '.webp', '.jfif']);

const files = readdirSync(SRC)
  .filter((f) => EXT.has(extname(f).toLowerCase()))
  .filter((f) => statSync(join(SRC, f)).isFile())
  .sort((a, b) => a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' }));

if (!files.length) {
  console.log('Tidak ada gambar di folder asset/');
  process.exit(0);
}

let i = 0;
for (const f of files) {
  i += 1;
  await sharp(join(SRC, f))
    .rotate()
    .resize({ width: 1080, height: 1080, fit: 'inside', withoutEnlargement: true })
    .jpeg({ quality: 82, mozjpeg: true })
    .toFile(join(OUT, `menu-${i}.jpg`));
  console.log(`${f}  ->  menu-${i}.jpg`);
}
console.log(`\nSelesai: ${i} foto -> public/menu/menu-1.jpg .. menu-${i}.jpg`);
