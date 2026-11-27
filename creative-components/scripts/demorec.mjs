// Demo film of a live interactive component: virtual clock (rAF, timers, CSS animations stepped per frame),
// real CDP mouse events following a scripted path, a drawn cursor on top, one screenshot per frame.
// node demorec.mjs <scenario.json> <outdir>    env: DPR (2 = 4K), FPS (30), FROM/TO frame range
// scenario: { page, dur, start:[x,y], steps:[ {t, to:"selector"|[x,y], d, dx, dy} | {t, click:true} | {t, press:true} | {t, release:true} ] }
import { launch, evaluate, rest } from './cdp.mjs';
import { mkdirSync, writeFileSync, readFileSync, readFile } from 'node:fs';
import http from 'node:http'; import path from 'node:path';
const [scnPath, out] = process.argv.slice(2);
const SC = JSON.parse(readFileSync(scnPath, 'utf8'));
const FPS = +(process.env.FPS || 30), DPR = +(process.env.DPR || 2), N = Math.round(SC.dur * FPS);
mkdirSync(out, { recursive: true });
const ROOT = process.env.ROOT || process.cwd(); // folder that holds the page
const srv = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]));
  readFile(f, (e, b) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': f.endsWith('.html') ? 'text/html; charset=utf-8' : 'application/octet-stream' }); r.end(b); }); });
await new Promise(r => srv.listen(0, r));
const b = await launch({ width: 1920, height: 1080, dpr: DPR, life: 3600000 }), s = b.session;
const errs = []; s.on(m => { if (m.method === 'Runtime.exceptionThrown') errs.push((m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text).slice(0, 200)); });

await s.send('Page.addScriptToEvaluateOnNewDocument', { source: `(() => {
  const t0 = performance.now(), d0 = Date.now();
  const V = { t: t0, q: [], id: 0, seen: new WeakSet() };
  performance.now = () => V.t; Date.now = () => d0 + (V.t - t0);
  const realRaf = window.requestAnimationFrame.bind(window);
  window.__vpaint = () => new Promise(r => realRaf(() => realRaf(r)));
  window.requestAnimationFrame = cb => { const id = ++V.id; V.q.push([id, cb]); return id; };
  window.cancelAnimationFrame = id => { V.q = V.q.filter(e => e[0] !== id); };
  const rST = setTimeout.bind(window), rCT = clearTimeout.bind(window), rSI = setInterval.bind(window), rCI = clearInterval.bind(window);
  const T = new Map(); let tid = 1e7;
  const add = (fn, ms, a, every) => { const id = ++tid; T.set(id, { at: V.t + ms, fn, a, every }); return id; };
  window.setTimeout = (fn, ms = 0, ...a) => window.__vlive && +ms >= 1 ? add(fn, +ms, a, 0) : +ms >= 50 ? add(fn, +ms, a, 0) : rST(fn, ms, ...a);
  window.setInterval = (fn, ms = 0, ...a) => +ms >= 16 ? add(fn, +ms, a, +ms) : rSI(fn, ms, ...a);
  window.clearTimeout = id => { if (!T.delete(id)) rCT(id); };
  window.clearInterval = id => { if (!T.delete(id)) rCI(id); };
  const fire = () => { for (;;) { let best = null; for (const [id, e] of T) if (e.at <= V.t && (!best || e.at < best[1].at)) best = [id, e];
      if (!best) break; const [id, e] = best; if (e.every) e.at += e.every; else T.delete(id);
      try { typeof e.fn === 'function' ? e.fn(...e.a) : (0, eval)(e.fn); } catch (err) { rST(() => { throw err; }); } } };
  window.__vstep = dt => {
    V.t += dt; fire();
    const q = V.q; V.q = [];
    for (const [, cb] of q) { try { cb(V.t); } catch (e) { rST(() => { throw e; }); } }
    for (const a of document.getAnimations()) {
      if (!V.seen.has(a)) { V.seen.add(a); try { a.pause(); } catch {} }
      if (a.playState === 'finished') continue;
      if (a.playState !== 'paused') { try { a.pause(); } catch {} }
      const next = (a.currentTime || 0) + dt * (a.playbackRate || 1);
      const end = a.effect ? a.effect.getComputedTiming().endTime : Infinity;
      if (isFinite(end) && next >= end) { try { a.finish(); } catch { a.currentTime = end; } } else a.currentTime = next;
    }
  };
  // drawn cursor (arrow / hand), never hit-tested
  const ARROW = '<svg width="26" height="34" viewBox="0 0 26 34"><path d="M3 2v25l6.4-6 4.1 9.6 4.3-1.9-4-9.3H23z" fill="#111" stroke="#fff" stroke-width="2" stroke-linejoin="round"/></svg>';
  const HAND = '<svg width="30" height="34" viewBox="0 0 30 34"><path d="M11 3.4c0-1.5 2.9-1.5 2.9 0v9.4l.1-2.6c0-1.5 2.8-1.5 2.8 0v3l.1-1.9c0-1.5 2.8-1.5 2.8 0v2.6l.1-1c0-1.5 2.7-1.5 2.7 0v7.6c0 5.2-3 9-7.6 9h-1.6c-3.1 0-4.8-1.6-6.4-4.2L3.5 18.7c-.8-1.3.9-2.8 2.2-1.6L11 21.6z" fill="#fff" stroke="#111" stroke-width="1.7" stroke-linejoin="round"/></svg>';
  window.__cur = (x, y, down) => {
    let c = document.getElementById('__cur');
    if (!c) { c = document.createElement('div'); c.id = '__cur';
      c.style.cssText = 'position:fixed;left:0;top:0;z-index:2147483647;pointer-events:none;will-change:transform;filter:drop-shadow(0 2px 3px rgba(0,0,0,.28))';
      document.documentElement.appendChild(c); }
    const el = document.elementFromPoint(x, y);
    let hand = false; for (let e = el; e && e.nodeType === 1; e = e.parentElement) { const cs = getComputedStyle(e).cursor; if (cs === 'pointer') { hand = true; break; } if (cs !== 'auto') break; }
    const k = hand ? 'h' : 'a'; if (c.dataset.k !== k) { c.dataset.k = k; c.innerHTML = hand ? HAND : ARROW; }
    const ox = hand ? -11 : -3, oy = hand ? -3 : -2;
    c.style.transform = 'translate(' + (x + ox) + 'px,' + (y + oy) + 'px) scale(' + (down ? .86 : 1) + ')';
    c.style.transformOrigin = hand ? '11px 3px' : '3px 2px';
  };
})()` });
await s.send('Page.navigate', { url: `http://127.0.0.1:${srv.address().port}/${SC.page}` });
for (let i = 0; i < 200; i++) { await rest(250); if (await evaluate(s, `document.readyState === 'complete' && typeof __vstep === 'function' && document.fonts.status === 'loaded'`).catch(() => false)) break; }
await rest(+(process.env.SETTLE || 2000));

const mouse = (type, x, y, buttons) => s.send('Input.dispatchMouseEvent', { type, x, y, button: type === 'mouseMoved' ? (buttons ? 'left' : 'none') : 'left', buttons, clickCount: 1, pointerType: 'mouse' });
const ease = u => u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
const resolve = async to => Array.isArray(to) ? to : JSON.parse(await evaluate(s, `(() => { const r = document.querySelector(${JSON.stringify(to)}).getBoundingClientRect(); return JSON.stringify([r.x + r.width / 2, r.y + r.height / 2]); })()`));
let pos = SC.start || [1700, 1000], down = false, move = null;
const steps = SC.steps.slice().sort((a, b) => a.t - b.t); let si = 0;
const dt = 1000 / FPS, FROM = +(process.env.FROM || 0), TO = Math.min(N, +(process.env.TO || N)), t0 = Date.now();
for (let i = 0; i < TO; i++) {
  const t = i / FPS;
  while (si < steps.length && steps[si].t <= t + 1e-6) {
    const st = steps[si++];
    if (st.to) { const p = await resolve(st.to); move = { a: pos.slice(), b: [p[0] + (st.dx || 0), p[1] + (st.dy || 0)], t0: st.t, d: st.d || .8, arc: st.arc ?? 40 }; }
    if (st.click || st.press) { down = true; await mouse('mousePressed', pos[0], pos[1], 1); }
    if (st.click) steps.splice(si, 0, { t: st.t + .1, release: true }), steps.sort((a, b) => a.t - b.t);
    if (st.release) { down = false; await mouse('mouseReleased', pos[0], pos[1], 0); }
  }
  if (move) {
    const u = Math.min(1, (t - move.t0) / move.d), e = ease(u), lift = Math.sin(Math.PI * e) * move.arc;
    const dx = move.b[0] - move.a[0], dy = move.b[1] - move.a[1], L = Math.hypot(dx, dy) || 1;
    const np = [move.a[0] + dx * e + (-dy / L) * lift, move.a[1] + dy * e + (dx / L) * lift];
    if (Math.hypot(np[0] - pos[0], np[1] - pos[1]) > .05) { pos = np; await mouse('mouseMoved', pos[0], pos[1], down ? 1 : 0); }
    if (u >= 1) move = null;
  }
  await evaluate(s, `__vstep(${dt}); __cur(${pos[0]}, ${pos[1]}, ${down}); 1`);
  if (i < FROM) continue;
  await evaluate(s, `__vpaint()`);
  const { data } = await s.send('Page.captureScreenshot', { format: 'jpeg', quality: +(process.env.Q || 93) });
  writeFileSync(`${out}/f${String(i).padStart(5, '0')}.jpg`, Buffer.from(data, 'base64'));
  if (i % 60 === 0) console.log('frame', i, '/', N, ((Date.now() - t0) / 1000).toFixed(0) + 's');
}
console.log('done', TO - FROM, 'frames', ((Date.now() - t0) / 1000).toFixed(0) + 's', 'errors', JSON.stringify([...new Set(errs)].slice(0, 5)));
await b.close(); srv.close(); process.exit(0);
