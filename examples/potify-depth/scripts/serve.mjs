// Loopback preview for desktop development. Use HTTPS hosting for phone tests.
import {createServer} from 'node:http';
import {readFile,realpath} from 'node:fs/promises';
import {extname,join,sep} from 'node:path';

const root = await realpath(new URL('../dist/',import.meta.url));
const types = {
  '.html':'text/html; charset=utf-8', '.css':'text/css', '.js':'text/javascript',
  '.mjs':'text/javascript', '.wasm':'application/wasm', '.woff2':'font/woff2',
  '.svg':'image/svg+xml', '.txt':'text/plain; charset=utf-8', '.tflite':'application/octet-stream'
};
const port = Number(process.env.PORT || 8080);
createServer(async (req,res) => {
  if (!['GET','HEAD'].includes(req.method)) return res.writeHead(405).end();
  try {
    const url = new URL(req.url,'http://localhost');
    const path = await realpath(join(root,url.pathname === '/' ? 'index.html' : url.pathname));
    const type = types[extname(path)];
    if (!type || !path.startsWith(root + sep)) return res.writeHead(404).end();
    const data = await readFile(path);
    res.writeHead(200, {
      'Content-Type':type,'Content-Length':data.length, 'Cache-Control':'no-store',
      'X-Content-Type-Options':'nosniff', 'Permissions-Policy':'camera=(self), microphone=()'
    }).end(req.method === 'GET' ? data : undefined);
  } catch {
    res.writeHead(404).end();
  }
}).listen(port, '127.0.0.1',()=> console.log('Sky Garden · http://127.0.0.1:' + port + '/'));
