/* Maskot: foto kucing (kucing.webp) yang dilengkungkan di GPU supaya bernapas, berkedip, mengibas ekor, dan melirik jari.
   Pakai: <canvas class="cat" data-mood="senang|bangga|ngantuk|cemas">. Satu kanvas WebGL dipakai bersama semua maskot di layar. */
(function () {
  'use strict';
  const N = 480, foto = new Image(), diam = matchMedia('(prefers-reduced-motion: reduce)');
  // Semua titik dalam piksel foto 640 x 640. Shader bekerja mundur: dari titik layar ke titik foto.
  const FS = `precision highp float; varying vec2 v; uniform sampler2D f;
  uniform float napas, tutup, ekor, miring, hop, tekan; uniform vec2 geser, kuping, lirik;
  vec2 putar(vec2 p, vec2 c, float a) { float s = sin(a), k = cos(a); p -= c; return c + vec2(k * p.x + s * p.y, -s * p.x + k * p.y); }
  vec4 ambil(vec2 p) { vec2 u = p / 640.; if (u.x < 0. || u.y < 0. || u.x > 1. || u.y > 1.) return vec4(0.); return texture2D(f, u); }
  vec4 mata(vec4 c, vec2 q, vec2 m) {
    vec2 e = (q - m) / vec2(28., 26.); float d = length(e); if (d > 1.) return c;
    if (d < .74) c = ambil(q - lirik * (1. - d * d * 1.8)); // bola mata melirik
    float garis = .08 + .36 * (1. - e.x * e.x), atas = mix(-1.15, garis, tutup), bawah = mix(1.15, garis, tutup), tepi = smoothstep(1., .86, d);
    vec4 b = c;
    if (e.y < atas) b = ambil(vec2(q.x, m.y - 27. - (atas - e.y) * 15.));
    else if (e.y > bawah) b = ambil(vec2(q.x, m.y + 27. + (e.y - bawah) * 13.));
    float bayang = smoothstep(.34, 0., abs(e.y - atas)) * step(e.y, atas) * .16 * smoothstep(.02, .3, tutup);
    b.rgb *= 1. - bayang;
    float g = smoothstep(.13, .03, abs(e.y - atas)) * smoothstep(.95, .7, abs(e.x)) * smoothstep(.05, .5, tutup);
    b.rgb = mix(b.rgb, vec3(.24, .17, .17), g * .85);
    return mix(c, b, tepi);
  }
  void main() {
    vec2 p = vec2(v.x, 1. - v.y) * 640.;
    p.y += hop; p.y = 630. + (p.y - 630.) * (1. + tekan); p.x = 372. + (p.x - 372.) * (1. - tekan * .7);
    float dada = exp(-pow((p.y - 430.) / 120., 2.)) * smoothstep(210., 60., abs(p.x - 372.));
    p.x = 372. + (p.x - 372.) * (1. - napas * .016 * dada);
    p.y += napas * 3.2 * (1. - smoothstep(280., 590., p.y));
    float wk = 1. - smoothstep(250., 350., p.y);
    p = mix(p, putar(p, vec2(375., 300.), miring), wk) - geser * wk;
    float t = smoothstep(150., 50., p.y);
    p = mix(p, putar(p, vec2(290., 128.), kuping.x), t * step(p.x, 375.) * smoothstep(375., 330., p.x));
    p = mix(p, putar(p, vec2(478., 128.), kuping.y), t * step(375., p.x) * smoothstep(375., 430., p.x));
    float we = smoothstep(238., 120., p.x) * smoothstep(420., 470., p.y);
    p = putar(p, vec2(236., 580.), ekor * we);
    vec4 c = ambil(p); c = mata(c, p, vec2(329., 175.)); c = mata(c, p, vec2(423., 178.));
    gl_FragColor = c;
  }`;
  const VS = 'attribute vec2 a; varying vec2 v; void main() { v = a * .5 + .5; gl_Position = vec4(a, 0., 1.); }';
  let gl = null, U = {}, layar = null, siap = false, jari = [0, 0], lihat = [0, 0], jalan = 0;
  function pasang() {
    layar = document.createElement('canvas'); layar.width = layar.height = N;
    gl = layar.getContext('webgl', { premultipliedAlpha: true, preserveDrawingBuffer: true, antialias: false }); if (!gl) return;
    const P = gl.createProgram();
    for (const [j, s] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]]) { const o = gl.createShader(j); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) { console.warn(gl.getShaderInfoLog(o)); gl = null; return; } gl.attachShader(P, o); }
    gl.linkProgram(P); gl.useProgram(P);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(P, 0, 'a'); gl.vertexAttribPointer(gl.getAttribLocation(P, 'a'), 2, gl.FLOAT, false, 0, 0);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]].forEach(([k, x]) => gl.texParameteri(gl.TEXTURE_2D, k, x));
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, foto);
    'napas tutup ekor miring hop tekan geser kuping lirik'.split(' ').forEach(k => { U[k] = gl.getUniformLocation(P, k); });
    layar.addEventListener('webglcontextlost', e => { e.preventDefault(); gl = null; }); layar.addEventListener('webglcontextrestored', () => pasang());
  }
  // denyut: 0 di luar, naik turun sekali selama "lama" detik, berulang tiap "tiap" detik
  const denyut = (t, tiap, lama, geser) => { const x = (t + geser) % tiap; return x < lama ? Math.sin(x / lama * Math.PI) : 0; };
  const S = Math.sin;
  function pose(mood, t, hop) {
    const ayun = S(t * .9) * .6 + S(t * .53 + 1) * .4, kedip = Math.min(1, 1.25 * Math.max(denyut(t, 4.3, .24, 0), denyut(t, 11, .22, 6.6)));
    const p = { napas: S(t * 2.1), tutup: kedip, ekor: S(t * 1.7) * .13 + S(t * .6) * .07, miring: ayun * .045, hop: 0, tekan: 0, geser: [ayun * 4, 0], kuping: [denyut(t, 6.1, .3, 2) * .2 * S(t * 40), denyut(t, 8.3, .34, 5) * -.2 * S(t * 38)], lirik: [lihat[0] * 5, lihat[1] * 3.5] };
    if (mood === 'bangga') { p.tutup = Math.min(1, Math.max(0, .5 + S(t * 1.5) * 1.6)); p.miring = S(t * 2.2) * .085; p.ekor = S(t * 4.2) * .2; p.geser = [S(t * 2.2) * 6, -2]; }
    if (mood === 'ngantuk') { const a = .5 + .5 * S(t * .55); p.napas = S(t * 1.2) * 1.3; p.tutup = Math.min(1, .93 + a * .1 - denyut(t, 9, 1.6, 4) * .6); p.miring = .05 + a * .05; p.geser = [3, 3 + a * 9]; p.ekor = S(t * .7) * .06; p.kuping = [-.05, .05]; }
    if (mood === 'cemas') { p.kuping = [-.36 + S(t * 3) * .03, .36 - S(t * 3.4) * .03]; p.miring = S(t * 1.3) * .03; p.geser = [S(t * 1.3) * 3, 5]; p.napas = S(t * 3.6); p.ekor = denyut(t, 2.4, .7, 0) * .22 * S(t * 11) - .05; p.lirik = [S(t * .8) * 6, 1]; }
    if (hop >= 0 && hop < 1) { const h = S(Math.min(1, hop * 1.35) * Math.PI); p.hop = Math.max(0, h) * 46; p.tekan = hop < .74 ? -Math.max(0, h) * .05 : S((hop - .74) / .26 * Math.PI) * .07; }
    return p;
  }
  function gambar(mood, t, hop) {
    if (!gl) return foto;
    const p = pose(mood, t, hop); gl.viewport(0, 0, N, N);
    Object.keys(U).forEach(k => Array.isArray(p[k]) ? gl.uniform2f(U[k], p[k][0], p[k][1]) : gl.uniform1f(U[k], p[k]));
    gl.drawArrays(gl.TRIANGLES, 0, 3); return layar;
  }
  let akhir = 0;
  function putaran(ms) {
    jalan = 0; const semua = [...document.querySelectorAll('canvas.cat')]; if (!semua.length || document.hidden || !siap) return;
    if (!diam.matches) jalan = requestAnimationFrame(putaran);
    if (!diam.matches && ms - akhir < 30 && semua.every(c => c.isi)) return; akhir = ms; // sekitar 30 gambar per detik cukup dan hemat baterai
    lihat = lihat.map((x, i) => x + (jari[i] - x) * .14);
    for (const c of semua) {
      const r = c.getBoundingClientRect(); if (!r.width || r.bottom < 0 || r.top > innerHeight) continue;
      const w = Math.min(N, Math.round(r.width * Math.min(2, devicePixelRatio || 1))); if (c.width !== w) c.width = c.height = w;
      const g = c.getContext('2d'), hop = c.hop ? (ms - c.hop) / 650 : -1; if (hop > 1) c.hop = 0;
      g.clearRect(0, 0, w, w); g.drawImage(gambar(c.dataset.mood, diam.matches ? 1 : ms / 1000, hop), 0, 0, w, w); c.isi = 1;
    }
  }
  const mulai = () => { if (!jalan) jalan = requestAnimationFrame(putaran); };
  foto.onload = () => { try { pasang(); } catch (e) { gl = null; } siap = true; mulai(); }; foto.src = 'kucing.webp';
  document.addEventListener('visibilitychange', mulai);
  document.addEventListener('pointermove', e => { jari = [e.clientX / innerWidth * 2 - 1, e.clientY / innerHeight * 2 - 1]; }, { passive: true });
  document.addEventListener('pointerdown', e => { jari = [e.clientX / innerWidth * 2 - 1, e.clientY / innerHeight * 2 - 1]; }, { passive: true });
  new MutationObserver(mulai).observe(document.documentElement, { childList: true, subtree: true });
  window.Kucing = { lompat(c) { c.hop = performance.now(); mulai(); }, pose };
})();
