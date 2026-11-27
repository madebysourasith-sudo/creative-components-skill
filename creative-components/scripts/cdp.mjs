// Minimal Chrome DevTools Protocol driver: spawn headless Chrome on the real GPU,
// evaluate in the page, capture screenshots. No npm dependencies: it uses Node's
// built-in WebSocket (Node 22+, or Node 18–21 with --experimental-websocket).
import { spawn } from 'node:child_process';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { existsSync } from 'node:fs';
const CHROME = process.env.CHROME_BIN || [
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/Applications/Chromium.app/Contents/MacOS/Chromium',
  '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser',
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
].find(p => existsSync(p)) || 'google-chrome';
const sleep = ms => new Promise(r => setTimeout(r, ms));

export async function launch({ port = 9333 + (process.pid % 400), width = 1440, height = 900, quiet = true, dpr = 1, life = +(process.env.LIFE || 170000) } = {}) {
  const profile = mkdtempSync(join(tmpdir(), 'aera-cdp-'));
  const args = [
    '--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`,
    '--enable-gpu', '--use-gl=angle', '--use-angle=metal', '--ignore-gpu-blocklist',
    `--window-size=${width},${height}`, '--hide-scrollbars', '--mute-audio',
    '--no-first-run', '--no-default-browser-check', '--disable-features=Translate',
    '--autoplay-policy=no-user-gesture-required', 'about:blank',
  ];
  const child = spawn(CHROME, args, { stdio: quiet ? 'ignore' : 'inherit' });
  const kill = () => { try { child.kill('SIGKILL'); } catch { } };
  process.on('exit', kill);
  for (const sig of ['SIGINT', 'SIGTERM', 'SIGHUP']) process.on(sig, () => { kill(); process.exit(1); });
  process.on('uncaughtException', e => { console.error(e); kill(); process.exit(1); });
  process.on('unhandledRejection', e => { console.error(e); kill(); process.exit(1); });
  setTimeout(() => { console.error('cdp: life timeout'); kill(); process.exit(3); }, life).unref();
  let info = null;
  for (let i = 0; i < 120 && !info; i++) {
    try { info = await (await fetch(`http://127.0.0.1:${port}/json/version`)).json(); } catch { await sleep(250); }
  }
  if (!info) { child.kill('SIGKILL'); throw new Error('Chrome did not open a debugging port'); }
  const page = await pageTarget(port);
  const session = await connect(page.webSocketDebuggerUrl);
  await session.send('Page.enable');
  await session.send('Runtime.enable');
  await session.send('Log.enable').catch(() => { });
  await session.send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: dpr, mobile: false });
  return {
    port, session, child,
    async close() { try { await session.close(); } catch { } child.kill('SIGKILL'); },
  };
}

async function pageTarget(port) {
  for (let i = 0; i < 40; i++) {
    const list = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
    const page = list.find(t => t.type === 'page' && t.webSocketDebuggerUrl);
    if (page) return page;
    await sleep(200);
  }
  throw new Error('no page target');
}

export function connect(url) {
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(url);
    const pending = new Map();
    const listeners = [];
    let id = 0;
    ws.addEventListener('message', event => {
      const message = JSON.parse(event.data);
      if (message.id && pending.has(message.id)) {
        const { resolve: ok, reject: no } = pending.get(message.id);
        pending.delete(message.id);
        message.error ? no(new Error(message.error.message)) : ok(message.result);
      } else if (message.method) for (const fn of listeners) fn(message);
    });
    ws.addEventListener('error', e => reject(new Error('websocket error')));
    ws.addEventListener('open', () => resolve({
      send(method, params = {}) {
        const next = ++id;
        return new Promise((ok, no) => { pending.set(next, { resolve: ok, reject: no }); ws.send(JSON.stringify({ id: next, method, params })); });
      },
      on(fn) { listeners.push(fn); },
      close() { return new Promise(done => { ws.addEventListener('close', done); ws.close(); }); },
    }));
  });
}

/* ---- conveniences ------------------------------------------------------- */

export async function evaluate(session, fn, { timeout = 180000 } = {}) {
  const expression = typeof fn === 'string' ? fn : `(${fn})()`;
  const result = await session.send('Runtime.evaluate', {
    expression, awaitPromise: true, returnByValue: true, timeout, userGesture: true,
  });
  if (result.exceptionDetails) throw new Error('page: ' + (result.exceptionDetails.exception?.description || result.exceptionDetails.text));
  return result.result?.value;
}

export async function goto(session, url, { ready = 'document.body.dataset.ready==="true"', timeout = 120000 } = {}) {
  const loaded = new Promise(done => {
    const off = message => { if (message.method === 'Page.loadEventFired') done(); };
    session.on(off);
  });
  await session.send('Page.navigate', { url });
  if (!ready) { await Promise.race([loaded, sleep(timeout)]); return; }
  const started = Date.now();
  while (Date.now() - started < timeout) {
    try { if (await evaluate(session, `!!(${ready})`)) return Date.now() - started; } catch { }
    await sleep(250);
  }
  throw new Error('page never became ready: ' + ready);
}

export async function shot(session, path, { format = 'png' } = {}) {
  const { data } = await session.send('Page.captureScreenshot', { format, captureBeyondViewport: false });
  writeFileSync(path, Buffer.from(data, 'base64'));
  return path;
}

export const rest = sleep;
