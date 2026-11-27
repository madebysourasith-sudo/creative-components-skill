// generic component tester: node ctest.mjs <page.html> <outdir> '<json steps>'
// steps: {move:[x,y]} {click:[x,y]} {drag:[x0,y0,x1,y1,n]} {key:'ArrowRight'} {type:'2580'} {wait:ms} {shot:'name'} {eval:'js'}
import { launch, goto, evaluate, shot, rest } from './cdp.mjs';
import { mkdirSync, readFile } from 'node:fs';
import http from 'node:http'; import path from 'node:path';
const [page, out, stepsJson] = process.argv.slice(2); mkdirSync(out, { recursive: true });
const ROOT = path.dirname(page), FILE = path.basename(page);
const srv = http.createServer((req, res) => { const f = path.join(ROOT, decodeURIComponent(req.url.split('?')[0]));
  readFile(f, (e, buf) => { if (e) { res.writeHead(404); return res.end(); } res.writeHead(200, { 'content-type': f.endsWith('.html') ? 'text/html; charset=utf-8' : 'application/octet-stream' }); res.end(buf); }); });
await new Promise(r => srv.listen(0, r));
const W = +(process.env.W || 1440), H = +(process.env.H || 900);
const b = await launch({ width: W, height: H, dpr: +(process.env.DPR || 1) }), s = b.session;
const errs = []; s.on(m => { if (m.method === 'Runtime.exceptionThrown') errs.push((m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text).slice(0, 300)); if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') errs.push(m.params.args.map(a => a.value ?? a.description).join(' ').slice(0, 300)); });
const mouse = (type, x, y, o = {}) => s.send('Input.dispatchMouseEvent', { type, x, y, button: 'left', buttons: type === 'mouseReleased' ? 0 : 1, clickCount: 1, ...o });
const key = async k => { const m = { ArrowRight: 39, ArrowLeft: 37, ArrowUp: 38, ArrowDown: 40, Enter: 13, Escape: 27, ' ': 32, Tab: 9, Home: 36, End: 35 }; const code = m[k] || k.charCodeAt(0);
  await s.send('Input.dispatchKeyEvent', { type: 'keyDown', key: k, windowsVirtualKeyCode: code, code: k.length === 1 ? (/[0-9]/.test(k) ? 'Digit' + k : 'Key' + k.toUpperCase()) : k, text: k === 'Enter' ? '\r' : k.length === 1 ? k : undefined });
  await s.send('Input.dispatchKeyEvent', { type: 'keyUp', key: k, windowsVirtualKeyCode: code }); };
try {
  await goto(s, `http://127.0.0.1:${srv.address().port}/${FILE}`, { ready: 'document.readyState==="complete"', timeout: 30000 });
  await rest(1500);
  for (const st of JSON.parse(stepsJson || '[]')) {
    if (st.move) await mouse('mouseMoved', st.move[0], st.move[1], { buttons: 0 });
    if (st.click) { await mouse('mouseMoved', st.click[0], st.click[1], { buttons: 0 }); await mouse('mousePressed', ...st.click); await rest(70); await mouse('mouseReleased', ...st.click); }
    if (st.drag) { const [x0, y0, x1, y1, n = 14] = st.drag; await mouse('mouseMoved', x0, y0, { buttons: 0 }); await mouse('mousePressed', x0, y0); for (let i = 1; i <= n; i++) { await mouse('mouseMoved', x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n); await rest(25); } if (!st.hold) await mouse('mouseReleased', x1, y1); }
    if (st.release) await mouse('mouseReleased', st.release[0], st.release[1]);
    if (st.key) await key(st.key);
    if (st.type) for (const c of st.type) { await key(c); await rest(60); }
    if (st.wait) await rest(st.wait);
    if (st.eval) console.log('eval:', await evaluate(s, st.eval));
    if (st.shot) await shot(s, `${out}/${st.shot}.png`);
  }
} finally {
  console.log(errs.length ? 'ERRORS:\n' + errs.join('\n') : 'no errors');
  await b.close(); srv.close(); process.exit(0);
}
