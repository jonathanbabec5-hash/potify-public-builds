// POTIFY Depth. Run on the build machine. Clients load assets from the app itself.
// This file also works on its own: node assets.mjs --depth-only public/depth/vendor
import { createHash, randomUUID } from 'node:crypto';
import { mkdir, readFile, rename, rm, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const args = process.argv.slice(2);
const verify = args.includes('--verify');
const flags = args.filter(arg => arg !== '--verify');
const depthOnly = flags[0] === '--depth-only';
if (flags.length && !(depthOnly && flags.length === 2 && flags[1] && !flags[1].startsWith('--'))) {
  throw new Error('Usage: node scripts/assets.mjs [--verify] [--depth-only path/to/vendor]');
}
const dist = fileURLToPath(new URL('../dist/', import.meta.url));
const vendor = depthOnly ? resolve(flags[1]) : join(dist, 'depth/vendor');
const vision = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.22-rc.20250304/';
const model = 'https://storage.googleapis.com/mediapipe-models/face_detector/blaze_face_short_range/float16/1/blaze_face_short_range.tflite';
const notice = Buffer.from(`Google MediaPipe Tasks Vision web runtime, version 0.10.22-rc.20250304
https://www.npmjs.com/package/@mediapipe/tasks-vision/v/0.10.22-rc.20250304
Copyright The MediaPipe Authors. See Apache-2.0.txt.
vision_bundle.mjs and wasm/ are redistributed unmodified.
BlazeFace short-range float16 model v1 by Google, licensed under Apache 2.0.
https://storage.googleapis.com/mediapipe-models/face_detector/blaze_face_short_range/float16/1/blaze_face_short_range.tflite
Locally named face.tflite, SHA256 b4578f35940bf5a1a655214a1cce5cab13eba73c1297cd78e1a04c2380b0152f.
`.replaceAll('\r\n','\n'));
const files = [];
function add(name, source, sha256, base = vendor) {
  files.push({ path: join(base,name), source, sha256 });
}
add('NOTICE.txt', notice, 'eba857d3f7c1cf24f6fdfb20e8ded89dc1414e0a0e08815aaa0fdad4f55a02ef');
add('Apache-2.0.txt', 'https://www.apache.org/licenses/LICENSE-2.0.txt', 'cfc7749b96f63bd31c3c42b5c471bf756814053e847c10f3eb003417bc523d30');
add('face.tflite', model, 'b4578f35940bf5a1a655214a1cce5cab13eba73c1297cd78e1a04c2380b0152f');
for (const [name, hash] of Object.entries({
  'vision_bundle.mjs': '3252b10e0fd26c4095e4b6ee545c1c898120b3a3813388ecd4876abe6f1399a9',
  'wasm/vision_wasm_internal.js': '4a97e2520ba506c680ecd6ba6acfb146888afa0e2746d57f205352bc6ebb82eb',
  'wasm/vision_wasm_internal.wasm': 'f00ec4731faa23b3e714d00e88d4d10e2df5c0a427d3a2b4ae6e3526fdd14ef7',
  'wasm/vision_wasm_nosimd_internal.js': '927def7b465c51b86e4b3060f93646aca4e27121f4b8fc0483786e407ea9cf1f',
  'wasm/vision_wasm_nosimd_internal.wasm': '3821ea9b1f7fb8c549ef2a064ef5c85750bf375c545a49fd6eea0df44a95f1f4'
})) add(name, vision + name, hash);

if (!depthOnly) {
  const fonts = join(dist, 'fonts');
  for (const [font, hash] of Object.entries({
    'dm-sans': '258f9f1b553bb57419619f41d3b1445226c7bc63d2a3409efef4a68426709e94',
    'fraunces': '7f9d191d999336d3b9790afa72e1358e50a13b06d4f289341e92a311967a80f9'
  })) {
    const source = 'https://cdn.jsdelivr.net/npm/@fontsource-variable/' + font + '@5.2.5/';
    const name = font + '-latin-wght-normal.woff2';
    add(name, source + 'files/' + name, hash, fonts);
    add(font + '-LICENSE.txt', source + 'LICENSE', '18aabf190848725e2576eefb5c29ba06aac1029d02132252a7f312eac2e50cf3', fonts);
  }
}

function digest(bytes) {
  return createHash('sha256').update(bytes).digest('hex');
}
async function download(source) {
  if (Buffer.isBuffer(source)) return source;
  for (let attempt = 0; ; attempt++) {
    try {
      const res = await fetch(source, {signal:AbortSignal.timeout(60000)});
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return Buffer.from(await res.arrayBuffer());
    } catch (err) {
      if (attempt >= 2) throw new Error('Could not fetch ' + source, {cause:err});
      await new Promise(resolve => setTimeout(resolve, 500 * (attempt + 1)));
    }
  }
}
async function check({path, source, sha256}) {
  try {
    if (digest(await readFile(path)) === sha256) return;
  } catch (err) {
    if (err.code !== 'ENOENT') throw err;
  }
  if (verify) throw new Error('Missing or altered asset: ' + path);
  const bytes = await download(source);
  if (digest(bytes) !== sha256) throw new Error('SHA-256 mismatch: ' + path);
  await mkdir(dirname(path), {recursive:true});
  const temp = path + '.' + randomUUID();
  try {
    await writeFile(temp, bytes, {flag:'wx'});
    await rename(temp,path);
  } finally {
    await rm(temp,{force:true});
  }
}
await Promise.all(files.map(check));
console.log('POTIFY Depth verified ' + files.length + ' assets with SHA-256.');
