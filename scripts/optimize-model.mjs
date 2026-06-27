// Decoder-free model optimization:
//   dedup + prune + weld + resize/compress textures to WebP.
// WebP is natively supported by browsers/three, so no runtime decoder is needed
// (unlike Draco/Meshopt). Run: node scripts/optimize-model.mjs
import { NodeIO } from '@gltf-transform/core';
import { dedup, prune, weld, textureCompress } from '@gltf-transform/functions';
import sharp from 'sharp';
import { statSync } from 'node:fs';

const SRC = '_assets_backup/hong_kong_food_stall.original.glb';
const OUT = 'public/hong_kong_food_stall.glb';

const mb = (p) => (statSync(p).size / 1048576).toFixed(2);

const io = new NodeIO();
const doc = await io.read(SRC);

await doc.transform(
  dedup(),
  weld(),
  textureCompress({ encoder: sharp, targetFormat: 'webp', resize: [1024, 1024], quality: 80 }),
  prune({ keepLeaves: false })
);

await io.write(OUT, doc);

console.log(`source : ${mb(SRC)} MB`);
console.log(`optimized: ${mb(OUT)} MB  ->  ${OUT}`);
