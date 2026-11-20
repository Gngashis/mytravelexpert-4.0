// Static production server for local verification. Mirrors static-host semantics:
// real files / <dir>/index.html are 200; anything else is a GENUINE HTTP 404 serving dist/404.html.
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { join, extname, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../dist/', import.meta.url));
const port = Number(process.env.PORT || 4563);
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.mp4': 'video/mp4', '.webm': 'video/webm', '.xml': 'application/xml', '.txt': 'text/plain', '.ico': 'image/x-icon', '.woff2': 'font/woff2' };

const slugify = (v) =>
  v.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

async function tryFile(relPath) {
  const cleanRel = normalize(relPath).replace(/^(\.\.[/\\])+/, '');
  let f = join(root, cleanRel);
  if (!f.startsWith(root)) return null;
  try {
    const s = await stat(f);
    if (s.isDirectory()) f = join(f, 'index.html');
    await stat(f);
    return f;
  } catch {
    return null;
  }
}

async function resolveFile(urlPath) {
  const decoded = decodeURIComponent(urlPath);
  const direct = await tryFile(decoded);
  if (direct) return direct;

  // Fallback for case/space slug variations on detail routes (e.g. /packages/Darjeeling-pelling-zuluk or /hotels/DIVINE -PEELING-VEG-VIEWPOINT)
  const parts = decoded.split('/').filter(Boolean);
  if (parts.length === 2 && ['destinations', 'packages', 'hotels', 'magazine'].includes(parts[0].toLowerCase())) {
    const slugged = `/${parts[0].toLowerCase()}/${slugify(parts[1])}`;
    const bySlug = await tryFile(slugged);
    if (bySlug) return bySlug;
  }
  return null;
}

createServer(async (req, res) => {
  const url = new URL(req.url, 'http://x');
  let file = await resolveFile(url.pathname);
  let status = 200;
  if (!file) { file = join(root, '404.html'); status = 404; }
  const body = await readFile(file);
  const ext = extname(file);
  const headers = { 'Content-Type': types[ext] || 'application/octet-stream' };
  if (/\/(assets|images|media)\//.test(url.pathname) && status === 200) headers['Cache-Control'] = 'public, max-age=31536000, immutable';
  if (ext === '.html') headers['Cache-Control'] = 'no-cache';
  // support Range for video
  const range = req.headers.range;
  if (range && status === 200) {
    const m = /bytes=(\d*)-(\d*)/.exec(range);
    const start = m[1] ? parseInt(m[1]) : 0;
    const end = m[2] ? Math.min(parseInt(m[2]), body.length - 1) : body.length - 1;
    res.writeHead(206, { ...headers, 'Content-Range': `bytes ${start}-${end}/${body.length}`, 'Accept-Ranges': 'bytes', 'Content-Length': end - start + 1 });
    return res.end(body.subarray(start, end + 1));
  }
  res.writeHead(status, { ...headers, 'Content-Length': body.length, 'Accept-Ranges': 'bytes' });
  res.end(req.method === 'HEAD' ? undefined : body);
}).listen(port, '127.0.0.1', () => console.log(`serving dist on http://127.0.0.1:${port}`));
