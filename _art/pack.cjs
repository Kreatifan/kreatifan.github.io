// Offline build. Run after Blender with Node and sharp installed.
const sharp = require('sharp');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const folder = path.join(root, 'assets', 'handoff');
const input = i => path.join(root, '.render-cache', 'reel', 'f' + String(i).padStart(3,'0') + '.png');
const total = 288;
const frames = 8;
const cols = 4;
const output = n => path.join(folder, n + '.webp');

async function atlas(name, indices, width, quality) {
  const height = width * 7 / 8;
  const layers = await Promise.all(indices.map(async (index, i) => {
    const pixels = await sharp(input(index)).resize(width, height).ensureAlpha().raw().toBuffer();
    return { input: pixels, raw: {width,height,channels:4}, left: (i % cols) * width, top: Math.floor(i / cols) * height };
  }));
  const create = { width: cols * width, height: height * indices.length / cols, channels:4, background:'#00000000' };
  await sharp({ create }).composite(layers)
    .webp({ quality, alphaQuality:48, effort:5, smartSubsample:true }).toFile(output(name));
}
async function pack() {
  fs.mkdirSync(folder, { recursive: true });
  for (let i = 0; i < total / frames; i++) {
    const ids = Array.from({length:frames}, (_, slot) => i*frames+slot);
    const name = String(i).padStart(2,'0');
    await Promise.all([atlas('wide-'+name, ids, 896, 80), atlas('small-'+name, ids, 592, 78)]);
  }
  await atlas('skim',Array.from({length:40}, (_,i)=>Math.round(i*(total-1)/39)),288,72);
  await sharp(input(18)).resize(768).webp({quality:85}).toFile(output('poster'));
}
pack().catch(error => {console.error(error);process.exitCode=1});

