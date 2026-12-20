import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';

const files = new Map([
  ['/', ['index.html', 'text/html; charset=utf-8']],
  ['/app.js', ['app.js', 'text/javascript; charset=utf-8']],
  ['/styles.css', ['styles.css', 'text/css; charset=utf-8']],
]);
const port = Number(process.env.PORT || 4180);
createServer(async (request, response) => {
  const asset = files.get(new URL(request.url, `http://127.0.0.1:${port}`).pathname);
  if (!asset) {
    response.writeHead(404).end('Not found');
    return;
  }
  try {
    const content = await readFile(new URL(asset[0], import.meta.url));
    response.writeHead(200, { 'Content-Type': asset[1], 'Cache-Control': 'no-store' }).end(content);
  } catch {
    response.writeHead(500).end('Unable to read demo asset');
  }
}).listen(port, '127.0.0.1', () => console.log(`QA demo: http://127.0.0.1:${port}`));
