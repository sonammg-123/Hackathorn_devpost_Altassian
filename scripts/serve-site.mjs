import { createServer } from 'node:http';
import { realpath, stat, readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { extname, resolve, sep } from 'node:path';

const SITE_ROOT = await realpath(fileURLToPath(new URL('../site/', import.meta.url)));
const MIME_TYPES = new Map([
  ['.html', 'text/html; charset=utf-8'], ['.css', 'text/css; charset=utf-8'],
  ['.js', 'text/javascript; charset=utf-8'], ['.mjs', 'text/javascript; charset=utf-8'],
  ['.svg', 'image/svg+xml'], ['.gif', 'image/gif'], ['.png', 'image/png'],
  ['.jpg', 'image/jpeg'], ['.jpeg', 'image/jpeg'], ['.webp', 'image/webp'],
  ['.ico', 'image/x-icon'], ['.json', 'application/json; charset=utf-8'],
  ['.txt', 'text/plain; charset=utf-8'],
]);
const isInsideSite = (path) => path === SITE_ROOT || path.startsWith(SITE_ROOT + sep);
function sendText(response, status, message) {
  const body = Buffer.from(message + '\n');
  response.writeHead(status, { 'Content-Type': 'text/plain; charset=utf-8', 'Content-Length': body.length, 'X-Content-Type-Options': 'nosniff', 'Cache-Control': 'no-store' });
  response.end(body);
}
const server = createServer(async (request, response) => {
  if (request.method !== 'GET' && request.method !== 'HEAD') { response.setHeader('Allow', 'GET, HEAD'); sendText(response, 405, 'Method not allowed'); return; }
  const rawPath = String(request.url || '/').split('?', 1)[0];
  let pathname;
  try { pathname = decodeURIComponent(rawPath).replace(/\\/g, '/'); }
  catch { sendText(response, 400, 'Bad request path'); return; }
  if (pathname.split('/').includes('..')) { sendText(response, 403, 'Path traversal is not allowed'); return; }
  const candidate = resolve(SITE_ROOT, pathname.replace(/^\\/+/, '') || 'index.html');
  if (!isInsideSite(candidate)) { sendText(response, 403, 'Path traversal is not allowed'); return; }
  try {
    const actualPath = await realpath(candidate);
    if (!isInsideSite(actualPath)) { sendText(response, 403, 'Path traversal is not allowed'); return; }
    const info = await stat(actualPath);
    if (!info.isFile()) { sendText(response, 404, 'Not found'); return; }
    const body = await readFile(actualPath);
    response.writeHead(200, { 'Content-Type': MIME_TYPES.get(extname(actualPath).toLowerCase()) || 'application/octet-stream', 'Content-Length': body.length, 'X-Content-Type-Options': 'nosniff', 'Cache-Control': 'no-cache' });
    response.end(request.method === 'HEAD' ? undefined : body);
  } catch (error) {
    if (error?.code === 'ENOENT' || error?.code === 'ENOTDIR') { sendText(response, 404, 'Not found'); return; }
    console.error('Unable to serve ' + pathname + ':', error); sendText(response, 500, 'Internal server error');
  }
});
const port = Number(process.env.PORT || 8080);
const host = process.env.HOST || '127.0.0.1';
if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('PORT must be an integer between 1 and 65535.');
server.listen(port, host, () => console.log('JoeyGPT TeamMate site running at http://localhost:' + port));
