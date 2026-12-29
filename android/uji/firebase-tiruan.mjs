// Tiruan kecil Firebase Realtime Database untuk uji: GET, PATCH, dan aliran EventSource di /r/<ruang>.json
import http from 'node:http';
export function tiruan(port) {
  const db = {}, alir = new Set(), log = []; const st = { tolak: false, mati: false };
  const srv = http.createServer((q, r) => {
    const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'GET, PATCH', 'Access-Control-Allow-Headers': '*' }, m = q.url.match(/^\/r\/([0-9a-f]{64})\.json(\?.*)?$/);
    if (st.mati) return q.socket.destroy(); if (q.method === 'OPTIONS') { r.writeHead(200, cors); return r.end(); }
    if (!m || st.tolak) { r.writeHead(m ? 401 : 404, cors); return r.end('{"error":"Permission denied"}'); }
    const k = m[1];
    if (q.method === 'PATCH') { let b = ''; q.on('data', d => { b += d; }); q.on('end', () => { const d = JSON.parse(b); log.push(b); db[k] = { ...db[k], ...d }; alir.forEach(a => { if (a.k === k) a.r.write(`event: patch\ndata: ${JSON.stringify({ path: '/', data: d })}\n\n`); }); r.writeHead(204, cors); r.end(); }); return; }
    if (/event-stream/.test(q.headers.accept || '')) { const a = { k, r }; alir.add(a); q.on('close', () => alir.delete(a)); r.writeHead(200, { ...cors, 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache' }); r.write(`event: put\ndata: ${JSON.stringify({ path: '/', data: db[k] || null })}\n\n`); return; }
    r.writeHead(200, { ...cors, 'Content-Type': 'application/json' }); r.end(JSON.stringify(db[k] || null));
  }).listen(port, '127.0.0.1');
  return { db, log, st, alir, putus() { alir.forEach(a => a.r.destroy()); }, tutup() { alir.forEach(a => a.r.destroy()); srv.close(); } };
}
