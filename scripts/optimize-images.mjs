// One-off: converts the cafe's original photos into optimised WebP (large + small).
import sharp from 'sharp';
import path from 'node:path';
const [src, out] = process.argv.slice(2);
const map = {
  'CHICKEN-KOTHTHU-LRW.jpg': 'chicken-koththu',
  'ROAST-CHICKEN-KOTHTHU-LRW.jpg': 'roast-chicken-koththu',
  'RICE-AND-CURY-LRW.jpg': 'rice-and-curry',
  'NASIGOREANG-LRW.jpg': 'nasi-goreng',
  'MIX-FRIED-RICE-LRW.jpg': 'mix-fried-rice',
  'CHICKEN-FRIED-RICE-LRW-1.jpg': 'chicken-fried-rice',
  'FISH-CURY-LRw.jpg': 'fish-curry',
  'CHICKEN-CURY-LRW.jpg': 'chicken-curry',
  'DHAL-CURY-LRW.jpg': 'dhal-curry',
  'STRING-HOPERS-WITH-CURY-LRW.jpg': 'string-hoppers',
  'EGGROLLS-LRW.jpg': 'egg-rolls',
  'FISH-ROLLS-LRW.jpg': 'fish-rolls',
  'FISH-BUNS-LRW.jpg': 'fish-buns',
  'CREAM-CARMEAL1-LRW.jpg': 'creme-caramel',
};
for (const [file, name] of Object.entries(map)) {
  const input = path.join(src, file);
  await sharp(input).resize({ width: 1600 }).webp({ quality: 78 }).toFile(path.join(out, `${name}.webp`));
  await sharp(input).resize({ width: 700 }).webp({ quality: 72 }).toFile(path.join(out, `${name}-sm.webp`));
  console.log('✓', name);
}
