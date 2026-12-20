import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { MAX_MESSAGES, demoDrafts, draftReplies, splitMessages } from './desk.mjs';

const here = (name) => new URL(name, import.meta.url);

async function readBody(req) {
  let body = '';
  for await (const chunk of req) {
    body += chunk;
    if (body.length > 50_000) throw new Error('That is too much text for one go.');
  }
  return JSON.parse(body);
}

export function createApp({ facts, page, demo, apiKey, model, url }) {
  return http.createServer(async (req, res) => {
    const send = (status, body, type = 'application/json') => {
      res.writeHead(status, {
        'content-type': `${type}; charset=utf-8`,
        'cache-control': 'no-store',
        'x-content-type-options': 'nosniff',
        'content-security-policy': "default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; connect-src 'self'; frame-ancestors 'none'",
      });
      res.end(type === 'application/json' ? JSON.stringify(body) : body);
    };
    // Only this computer may use the page, so other websites can't spend your API credit.
    const host = req.headers.host ?? '';
    if (!/^(localhost|127\.0\.0\.1):\d+$/.test(host)) return send(403, { error: 'Open this on your own computer.' });
    if (req.method === 'GET' && req.url === '/') return send(200, page, 'text/html');
    if (req.method !== 'POST' || req.url !== '/draft') return send(404, { error: 'Not found.' });
    if (req.headers.origin !== `http://${host}`) return send(403, { error: 'Blocked.' });
    try {
      const messages = splitMessages((await readBody(req)).text ?? '');
      if (!messages.length) return send(400, { error: 'Paste at least one customer message.' });
      if (messages.length > MAX_MESSAGES) return send(400, { error: `Paste up to ${MAX_MESSAGES} messages at a time.` });
      send(200, { drafts: demo ? demoDrafts(messages) : await draftReplies({ facts, messages, apiKey, model, url }) });
    } catch (e) {
      send(502, { error: e.name === 'TimeoutError' ? 'Grok took too long. Try again.' : e.message });
    }
  });
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  if (existsSync(here('.env'))) process.loadEnvFile(here('.env'));
  const demo = process.argv.includes('--demo');
  const apiKey = process.env.XAI_API_KEY;
  if (!demo && !apiKey) {
    console.error('Add your key to a file called .env, like this: XAI_API_KEY=your-key\nOr run "npm run demo" to look around first.');
    process.exit(1);
  }
  const mine = existsSync(here('shop.txt'));
  if (!mine) console.log('Using the example shop. Copy shop.example.txt to shop.txt and put in your own facts.');
  const facts = await readFile(here(mine ? 'shop.txt' : 'shop.example.txt'), 'utf8');
  const page = await readFile(here('index.html'), 'utf8');
  const port = Number(process.env.PORT) || 3000;
  createApp({ facts, page, demo, apiKey, model: process.env.GROK_MODEL || undefined })
    .listen(port, '127.0.0.1', () => console.log(`Reply Desk is open at http://localhost:${port}`));
}
