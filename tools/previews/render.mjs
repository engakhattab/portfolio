// Renders every screen in screens.html to assets/imgs/previews/<id>.webp with the local Chrome.
// Usage: node tools/previews/render.mjs   (set CHROME if Chrome is installed elsewhere)
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const chrome = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const profile = mkdtempSync(join(tmpdir(), 'previews-'));
const child = spawn(chrome, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`, 'about:blank']);

const port = await new Promise((ok, fail) => {
  child.on('error', fail);
  child.stderr.on('data', (d) => { const m = /127\.0\.0\.1:(\d+)/.exec(d); if (m) ok(m[1]); });
});
const page = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((t) => t.type === 'page');
const ws = new WebSocket(page.webSocketDebuggerUrl);
await new Promise((ok) => { ws.onopen = ok; });

let id = 0;
const waiting = new Map();
let loaded;
const load = new Promise((ok) => { loaded = ok; });
ws.onmessage = ({ data }) => {
  const m = JSON.parse(data);
  if (m.method === 'Page.loadEventFired') loaded();
  if (m.id) { waiting.get(m.id)(m.result); waiting.delete(m.id); }
};
const send = (method, params = {}) => new Promise((ok) => {
  waiting.set(++id, ok);
  ws.send(JSON.stringify({ id, method, params }));
});

await send('Page.enable');
await send('Emulation.setDeviceMetricsOverride', { width: 800, height: 600, deviceScaleFactor: 1.5, mobile: false });
await send('Page.navigate', { url: new URL('./screens.html', import.meta.url).href });
await load;
const { result } = await send('Runtime.evaluate', {
  awaitPromise: true,
  returnByValue: true,
  expression: `document.fonts.ready.then(() => [...document.querySelectorAll('.s')].map((s) => ({ id: s.id, y: s.offsetTop })))`,
});
for (const s of result.value) {
  const shot = await send('Page.captureScreenshot', {
    format: 'webp', quality: 82, captureBeyondViewport: true,
    clip: { x: 0, y: s.y, width: 800, height: 500, scale: 1 },
  });
  const bytes = Buffer.from(shot.data, 'base64');
  writeFileSync(new URL(`../../assets/imgs/previews/${s.id}.webp`, import.meta.url), bytes);
  console.log(`${s.id}.webp`, Math.round(bytes.length / 1024) + ' KB');
}
await send('Browser.close');
await new Promise((ok) => (child.exitCode === null ? child.on('exit', ok) : ok()));
try { rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); } catch { /* Chrome may still hold a file */ }
process.exit(0);
