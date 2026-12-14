// Compacta os carros de models/kenney-car-kit e embute no index.html
// (a página não pode baixar arquivos de outros sites, então os modelos vão dentro dela).
// Uso: npm install && npm run pack-cars
import {readFileSync, writeFileSync} from 'node:fs';
import {NodeIO} from '@gltf-transform/core';
import {ALL_EXTENSIONS} from '@gltf-transform/extensions';
import {weld, dedup, prune, quantize} from '@gltf-transform/functions';

const CARS = ['sedan', 'hatchbackSports', 'suv', 'suvLuxury', 'van', 'truck'];
const root = new URL('..', import.meta.url).pathname;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS);
const out = {};
let bytes = 0;
for (const name of CARS) {
  const doc = await io.read(`${root}models/kenney-car-kit/${name}.glb`);
  doc.setLogger({debug() {}, info() {}, warn() {}, error: console.error});
  await doc.transform(weld(), dedup(), prune(), quantize({quantizePosition: 12, quantizeNormal: 8}));
  const glb = await io.writeBinary(doc);
  bytes += glb.length;
  out[name] = Buffer.from(glb).toString('base64');
}
const page = `${root}index.html`;
const html = readFileSync(page, 'utf8');
const re = /(<script id="car-models" type="application\/json">)[\s\S]*?(<\/script>)/;
if (!re.test(html)) throw new Error('car-models script not found in index.html');
writeFileSync(page, html.replace(re, (_, a, b) => a + JSON.stringify(out) + b));
console.log(`${CARS.length} carros, ${(bytes / 1024).toFixed(0)} KB`);
