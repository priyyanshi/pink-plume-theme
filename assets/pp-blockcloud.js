/* Pink Plume: the block cloud, its signs, and the shop room inside the cloud.
   Built from the design prototypes; loaded on the home page after pp-cloud.js. */
(function () {
  "use strict";
  if (window.__ppBlockOn) return; window.__ppBlockOn = true;

  var PPV = { size: function () { var w = innerWidth || 1280, h = innerHeight || 860; this.w = w; this.h = h; if (this.mob === undefined) { this.mob = w < 700; this.sk = this.mob ? 1.45 : 1; }
    this.kf = this.mob ? Math.min(1, w / 930) : Math.min(1, w / 1280, h / 860); } }; PPV.size();
/* A small loader for the block cloud: it builds the page markup below from its template once,
   keeps every {{value}} in it in step with the component, and wires its on… handlers to real events. */
var PPRT = (function () {
  var EV = { onClick: 'click', onKeyDown: 'keydown', onPointerDown: 'pointerdown', onPointerMove: 'pointermove', onPointerUp: 'pointerup', onPointerCancel: 'pointercancel', onPointerLeave: 'pointerleave' };
  function get(path, scope, vals) {
    var parts = path.split('.'), v = scope && Object.prototype.hasOwnProperty.call(scope, parts[0]) ? scope[parts[0]] : vals[parts[0]];
    for (var i = 1; i < parts.length && v != null; i++) v = v[parts[i]];
    return v;
  }
  function fill(tpl, scope, vals) {
    return tpl.replace(/\{\{\s*([\w.]+)\s*\}\}/g, function (_, p) { var v = get(p, scope, vals); return v == null ? '' : String(v); });
  }
  function Mount(comp, template, host) {
    this.comp = comp; this.binds = []; this.refs = []; this.vals = comp.renderVals();
    var t = document.createElement('template'); t.innerHTML = template.trim();
    var frag = document.createDocumentFragment();
    for (var n = t.content.firstChild; n; n = n.nextSibling) this.build(n, frag, null, this.binds);
    host.appendChild(frag);
    var self = this; this.refs.forEach(function (r) { var f = get(r.path, r.scope, self.vals); if (typeof f === 'function') f(r.el); });
  }
  Mount.prototype.build = function (src, parent, scope, binds) {
    var self = this;
    if (src.nodeType === 3) {
      var txt = src.nodeValue, tn = document.createTextNode(txt.indexOf('{{') < 0 ? txt : fill(txt, scope, this.vals));
      if (txt.indexOf('{{') >= 0) binds.push({ k: 't', el: tn, tpl: txt, scope: scope, last: tn.nodeValue });
      parent.appendChild(tn); return;
    }
    if (src.nodeType !== 1) return;
    if (src.localName === 'sc-for') {
      var a = document.createComment('for'), b = document.createComment('/for'); parent.appendChild(a); parent.appendChild(b);
      var lp = (src.getAttribute('list') || '').replace(/[{}\s]/g, '');
      var fb = { k: 'for', a: a, b: b, list: lp, as: src.getAttribute('as') || 'item', kids: Array.prototype.slice.call(src.childNodes), scope: scope, sig: null, inner: [] };
      binds.push(fb); this.fillFor(fb); return;
    }
    var el = src.cloneNode(false);
    Array.prototype.slice.call(src.attributes).forEach(function (at) {
      var v = at.value, m = /^\{\{\s*([\w.]+)\s*\}\}$/.exec(v);
      if (EV[at.name] || /^on[A-Z]/.test(at.name) || /^on[a-z]+$/.test(at.name) && m) {
        el.removeAttribute(at.name);
        var evn = EV[at.name] || at.name.slice(2).toLowerCase(), handlerPath = m ? m[1] : null;
        if (!handlerPath) return;
        el.addEventListener(evn, function (e) { var f = get(handlerPath, scope, self.vals); if (typeof f === 'function') f(e); });
        return;
      }
      if (at.name === 'ref') { el.removeAttribute('ref'); if (m) self.refs.push({ el: el, path: m[1], scope: scope }); return; }
      if (v.indexOf('{{') >= 0) { var val = fill(v, scope, self.vals); el.setAttribute(at.name, val); binds.push({ k: 'a', el: el, name: at.name, tpl: v, scope: scope, last: val }); }
    });
    parent.appendChild(el);
    for (var c = src.firstChild; c; c = c.nextSibling) this.build(c, el, scope, binds);
  };
  Mount.prototype.fillFor = function (fb) {
    var list = get(fb.list, fb.scope, this.vals) || [], sig;
    try { sig = JSON.stringify(list); } catch (e) { sig = String(Math.random()); }
    if (sig === fb.sig) { this.run(fb.inner, list, fb); return; }
    fb.sig = sig; var p = fb.a.parentNode;
    while (fb.a.nextSibling && fb.a.nextSibling !== fb.b) p.removeChild(fb.a.nextSibling);
    fb.inner = []; var frag = document.createDocumentFragment(), self = this;
    list.forEach(function (item) {
      var sc = Object.create(fb.scope || null); sc[fb.as] = item; var bl = [];
      fb.kids.forEach(function (k) { self.build(k, frag, sc, bl); }); fb.inner.push({ sc: sc, binds: bl });
    });
    p.insertBefore(frag, fb.b);
  };
  Mount.prototype.run = function (inner, list, fb) { var self = this; inner.forEach(function (it, i) { it.sc[fb.as] = list[i]; self.apply(it.binds); }); };
  Mount.prototype.apply = function (binds) {
    for (var i = 0; i < binds.length; i++) {
      var b = binds[i];
      if (b.k === 'for') { this.fillFor(b); continue; }
      var v = fill(b.tpl, b.scope, this.vals);
      if (v === b.last) continue; b.last = v;
      if (b.k === 't') b.el.nodeValue = v; else b.el.setAttribute(b.name, v);
    }
  };
  Mount.prototype.update = function () { this.vals = this.comp.renderVals(); this.apply(this.binds); };
  var mounts = [], queued = false;
  function schedule() { if (queued) return; queued = true; requestAnimationFrame(function () { queued = false; mounts.forEach(function (m) { try { m.update(); } catch (e) { if (window.console) console.error(e); } }); }); }
  return { mount: function (comp, template, host) { var m = new Mount(comp, template, host); mounts.push(m); return m; }, schedule: schedule };
})();
class DCLogic {
  constructor(p) { this.props = p || {}; this.state = {}; }
  setState(s) { Object.assign(this.state, typeof s === 'function' ? s(this.state) : s); PPRT.schedule(); }
}


class Component extends DCLogic {
  constructor(p) { super(p); this.state = { busy: true, grab: false, nogl: false, mat: 11, bs: 8, fz: 2.5, menu: false, ovA: 0, ovC: '#FFFFFF', filmOn: false, ft: 0 }; this.bs = 8; }
  componentDidMount() { this.boot(); }
  componentWillUnmount() { this.dead = true; if (this.film) this.film.dead = true; cancelAnimationFrame(this.raf); if (this.io) this.io.disconnect(); }
  opt(k, d) { const v = this.props[k]; return v === undefined || v === null ? d : v; }
  hash(x, y, z) { let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 1440662683); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967295; }
  hex(c) { const v = parseInt(String(c).replace('#', '').slice(0, 6), 16); return [(v >> 16) & 255, (v >> 8) & 255, v & 255]; }
  css(a) { return 'rgb(' + a[0] + ',' + a[1] + ',' + a[2] + ')'; }
  col(k, d) { const v = this.props[k]; return this.hex(/^#[0-9a-fA-F]{6}/.test(v || '') ? v : d).map((x) => x / 255); }

  boot() {
    if (this.dead) return;
    if (!this.cv || !this.skyCv) { setTimeout(() => this.boot(), 60); return; }
    this.mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    this.sky = { top: this.hex('#3E3480'), bot: this.hex('#FF9A7B'), tint: [0.98, 0.78, 0.8], night: 0.45, evening: true };   // sunset: violet above, peach at the horizon
    setTimeout(() => {
      if (this.dead) return;
      this.C = this.buildCloud(); this.spin = 0; this.tYaw = 0; this.pitch = 0.14; this.tPitch = 0.14;
      const ok = this.initGL();
      this.cv.addEventListener('wheel', (e) => this.onWheel(e), { passive: false });
      this.cv.addEventListener('webglcontextlost', (e) => { e.preventDefault(); this.lost = true; });
      this.cv.addEventListener('webglcontextrestored', () => { this.lost = !this.initGL(); });
      this.setState({ busy: false, nogl: !ok });
      // the world behind the windows: a white room with an old television, and the dark hologram room inside its screen. It has its own canvas, laid over the cloud
      if (ok && this.filmCv) { const FC = this.filmClass(); this.film = new FC(this); this.film.cv = this.filmCv; this.film.manual = true; this.film.paused = true; this.film.boot(); }
      this.drawSky();
      if (ok && !this.manual) this.loop();
    }, 30);
  }

  peekFilm() { const f = this.film; if (!f || f.state.nogl || !f.gl) return; f.o = 0; f.oT = 0; f.peek = true; f.leaving = false; f.paused = false; f.lastT = undefined; if (!f.looping) { f.looping = true; f.loop(); } this.setState({ filmPeek: true }); }
  showFilm() { const f = this.film; if (!f || f.state.nogl || !f.gl) return; f.peek = false; if (this.filmCv) this.filmCv.style.clipPath = ''; f.o = 0; f.oT = 1; f.leaving = false; f.paused = false; f.lastT = undefined; if (!f.looping) { f.looping = true; f.loop(); } this.filmT = performance.now(); this.setState({ filmOn: true, filmPeek: false }); }
  leaveFilm() { const f = this.film, out = !!(f && this.fly && this.filmCv); if (f) { f.peek = true; f.oT = 0; if (!out) f.paused = true; } if (!out && this.filmCv) this.filmCv.style.clipPath = ''; this.setState({ filmOn: false, filmPeek: out }); if (this.fly) { const F = this.fly; F.p = Math.min(F.p, 0.8); F.to = 0; F.spin0 = F.spinT; F.pitch0 = 0.14; } this.lastT = undefined; }   // leaving is the way in, backwards: the room shrinks into the window's arch as we fly back out
  darkWin(i) { const w = this.C && this.C.wins[i], a = this.wd, gl = this.gl; if (!w || !w.lit || !a || !this.wbuf) return; for (let v = i * 225; v < i * 225 + 225; v++) if (a[v * 9 + 8] > 0.5) a[v * 9 + 3] += 0.5; w.lit = false; gl.bindBuffer(gl.ARRAY_BUFFER, this.wbuf); gl.bufferSubData(gl.ARRAY_BUFFER, 0, a); }   // the shop's window is a dark one: its room is dark
  filmClass() { return class FilmRoom {
  constructor(host) { this.host = host; this.props = {}; this.INSIDE = true; this.MOB = PPV.mob; this.state = { busy: true, nogl: false, room: false, cur: 0, ptrCur: 'default' }; }
  setState(s) { Object.assign(this.state, s); this.host.setState({ ft: (this.host.state.ft || 0) + 1 }); }
  componentDidMount() { this.boot(); }
  componentWillUnmount() { this.dead = true; cancelAnimationFrame(this.raf); if (this.io) this.io.disconnect(); }
  opt(k, d) { const v = this.props[k]; return v === undefined || v === null ? d : v; }
  names() { return ['Ring', 'Necklace', 'Earrings', 'Bracelet', 'Brooch', 'Small painting']; }
  // the shop's own pieces (names and prices from the store, in its own order); the pictures are still stand-ins
  // on the real site the room shows the store's own pieces: their names, prices, pictures and pages, from the data the theme puts on the page
  catOf(p) { const s = ((p.tags || []).join(' ') + ' ' + (p.title || '')).toLowerCase(); return /\bsets?\b/.test(s) ? 'set' : /earring/.test(s) ? 'earrings' : /bracelet/.test(s) ? 'bracelet' : /necklace/.test(s) ? 'necklace' : /pendant/.test(s) ? 'pendant' : 'necklace'; }
  items() { if (!this.IT) { const D = typeof window !== 'undefined' && window.PP_DATA, P = D && D.products ? D.products.filter(Boolean) : []; if (P.length) { this.REAL = true; this.IT = P.slice(0, 64).map((p) => [p.title || '', (p.cents || 0) / 100, this.catOf(p), p.url || '', (p.imgs || [])[0] || '']); } }
    return this.IT || (this.IT = [['Persian 4:1 Raindrop Necklace', 205, 'necklace'], ['Spiral 4:1 Net Necklace', 210, 'necklace'], ['European 4:1 Double Piercing Earrings', 48, 'earrings'], ['European 4:1 Pendant Necklace', 185, 'necklace'], ['Persian 6:1 Raindrop Earrings', 35, 'earrings'], ['Persian 6:1 Raindrop Bracelet', 85, 'bracelet'],
    ['European 4:1 Double Ring Bracelet', 115, 'bracelet'], ['White Orchid Earrings', 120, 'earrings'], ['Cream orchids earrings', 120, 'earrings'], ['Button Pendant', 250, 'pendant'], ['Pearl earrings', 22, 'earrings'], ['Spiral 4:1 Bracelet', 98, 'bracelet'],
    ['Spiral 4:1 Double Piercing Earrings', 48, 'earrings'], ['Persian 6:1 Asymmetrical Raindrop Set', 325, 'set'], ['Spiral 4:1 Net Set', 378, 'set'], ['European 4:1 Pendant Set', 348, 'set'], ['Cream orchids necklace', 175, 'necklace'], ['Cream Orchids Set', 240, 'set']]); }
  artOf(i) { if (this.REAL) return i; return ({ ring: 0, necklace: 1, earrings: 2, bracelet: 3, pendant: 4, set: 1 })[this.items()[i][2]] + 6 * (i % 4); }
  makeOrder() { const it = this.items(), o = it.map((_, i) => i).filter((i) => this.flt === 'all' || it[i][2] === this.flt); if (this.srt === 'low') o.sort((a, b) => it[a][1] - it[b][1]); else if (this.srt === 'high') o.sort((a, b) => it[b][1] - it[a][1]); else if (this.srt === 'name') o.sort((a, b) => it[a][0].localeCompare(it[b][0])); return o; }
  setFS(k, v) { this[k] = v; this.order = this.makeOrder(); this.cur = 0; this.slide = 0; this.menu = ''; this.setState({ cur: 0 }); }
  pagesN() { return Math.max(1, Math.ceil(this.order.length / this.O.per)); }
  boot() {
    if (this.dead) return;
    if (!this.cv) { setTimeout(() => this.boot(), 60); return; }
    this.mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    this.N = 24; this.o = 0; this.oT = 0; this.cur = 0; this.O = this.O || { b: 1, per: (PPV.mob ? 6 : 8), tint: 0, film: 0 }; this.flt = this.flt || 'all'; this.srt = this.srt || 'featured'; this.menu = ''; this.order = this.makeOrder(); this.slide = 0; this.hov = -1; this.ptr = [(PPV.w / 2), (PPV.h / 2)]; this.lift = new Float32Array(this.N); this.rect = [(PPV.w / 2), (PPV.h / 2), 60, 75]; this.sway = [0, 0];
    const ok = this.initGL();
    this.cv.addEventListener('wheel', (e) => this.onWheel(e), { passive: false });
    this.setState({ busy: false, nogl: !ok });
    if (ok && !this.manual) this.loop();
  }
  realArt() { const AC = 8, AR = 8, TW = 256, TH = 320, cv = document.createElement('canvas'); cv.width = TW * AC; cv.height = TH * AR; this.AC = AC; this.AR = AR; this.artCv = cv;
    const c = cv.getContext('2d'); c.fillStyle = '#000'; c.fillRect(0, 0, cv.width, cv.height);
    this.items().forEach((it, i) => { if (!it[4] || i >= AC * AR) return; const im = new Image(); im.crossOrigin = 'anonymous';
      im.onload = () => { const x0 = (i % AC) * TW, y0 = ((i / AC) | 0) * TH, k = Math.min(TW / im.width, TH / im.height), w = im.width * k, h = im.height * k; c.fillStyle = '#000'; c.fillRect(x0, y0, TW, TH); c.drawImage(im, x0 + (TW - w) / 2, y0 + (TH - h) / 2, w, h); this.artDirty = true; };
      im.src = it[4]; });   // each photo is fitted whole into its own cell, on black, as her scans are
    return cv; }
  art() {
    const TW = 256, TH = 320, cv = document.createElement('canvas'); cv.width = TW * 6; cv.height = TH * 4; const c = cv.getContext('2d');
    let sd = 77; const R = () => { sd = (Math.imul(sd, 1103515245) + 12345) >>> 0; return sd / 4294967296; };
    const metals = [['#F4D58A', '#B8893A'], ['#E8EAF0', '#8D93A3'], ['#F2B8A0', '#B56E58']], gems = ['#F0689E', '#7FD6E8', '#B79CF2', '#9BE0A8', '#FFD23F', '#FF8A5C'];
    for (let i = 0; i < 24; i++) { const x0 = (i % 6) * TW, y0 = ((i / 6) | 0) * TH, cx = x0 + TW / 2, cy = y0 + TH / 2, m = metals[i % 3], g = gems[(i * 5 + 1) % 6], kind = i % 6;
      c.save(); c.beginPath(); c.rect(x0, y0, TW, TH); c.clip();
      const bg = c.createRadialGradient(cx, cy, 10, cx, cy, 230); bg.addColorStop(0, '#16151A'); bg.addColorStop(1, '#050506'); c.fillStyle = bg; c.fillRect(x0, y0, TW, TH);
      for (let k = 0; k < 90; k++) { c.fillStyle = 'rgba(255,255,255,' + (0.03 + R() * 0.07) + ')'; c.fillRect(x0 + R() * TW, y0 + R() * TH, 1, 1); }   // scanner dust
      const grad = c.createLinearGradient(cx - 60, cy - 60, cx + 60, cy + 60); grad.addColorStop(0, m[0]); grad.addColorStop(1, m[1]); c.strokeStyle = grad; c.fillStyle = grad; c.lineCap = 'round';
      const gem = (x, y, r) => { const q = c.createRadialGradient(x - r * 0.3, y - r * 0.3, 1, x, y, r); q.addColorStop(0, '#FFFFFF'); q.addColorStop(0.35, g); q.addColorStop(1, 'rgba(0,0,0,0.55)'); c.fillStyle = q; c.beginPath(); c.arc(x, y, r, 0, 6.283); c.fill(); c.fillStyle = grad; };
      if (kind === 0) { c.lineWidth = 13; c.beginPath(); c.ellipse(cx, cy + 22, 62, 50, 0, 0, 6.283); c.stroke(); gem(cx, cy - 34, 22); }                         // ring
      else if (kind === 1) { c.lineWidth = 3; c.setLineDash([2, 7]); c.beginPath(); c.moveTo(cx - 88, y0 + 34); c.quadraticCurveTo(cx, cy + 96, cx + 88, y0 + 34); c.stroke(); c.setLineDash([]); gem(cx, cy + 42, 20); }   // necklace
      else if (kind === 2) { for (const s of [-1, 1]) { c.lineWidth = 4; c.beginPath(); c.arc(cx + s * 46, cy - 62, 12, Math.PI, 0); c.stroke(); c.beginPath(); c.moveTo(cx + s * 46, cy - 50); c.lineTo(cx + s * 46, cy - 8); c.stroke(); gem(cx + s * 46, cy + 22, 26); } }   // earrings
      else if (kind === 3) { for (let k = 0; k < 16; k++) { const a = k / 16 * 6.283; if (k % 4 === 0) gem(cx + Math.cos(a) * 72, cy + Math.sin(a) * 72, 13); else { c.beginPath(); c.arc(cx + Math.cos(a) * 72, cy + Math.sin(a) * 72, 9, 0, 6.283); c.fill(); } } }   // bracelet
      else if (kind === 4) { c.beginPath(); for (let k = 0; k < 16; k++) { const a = k / 16 * 6.283, r = k % 2 ? 42 : 78; c.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); } c.closePath(); c.fill(); gem(cx, cy, 24); }   // brooch
      else { c.fillStyle = '#EFE7DA'; c.fillRect(cx - 78, cy - 100, 156, 200); for (let k = 0; k < 7; k++) { c.fillStyle = gems[(i + k * 2) % 6]; c.globalAlpha = 0.75; c.beginPath(); c.ellipse(cx - 60 + R() * 120, cy - 80 + R() * 160, 14 + R() * 34, 10 + R() * 26, R() * 3, 0, 6.283); c.fill(); } c.globalAlpha = 1; }   // small painting
      c.restore(); }
    return cv;
  }
  hash(i, k) { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); }
  initGL() {
    const gl = this.cv.getContext('webgl2', { antialias: false, alpha: false }); if (!gl) return false; this.gl = gl;
    const prog = (vs, fs) => { const mk = (t, src) => { const s = gl.createShader(t); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { console.error('shader: ' + gl.getShaderInfoLog(s)); return null; } return s; };
      const a = mk(gl.VERTEX_SHADER, vs), b = mk(gl.FRAGMENT_SHADER, fs); if (!a || !b) return null; const p = gl.createProgram(); gl.attachShader(p, a); gl.attachShader(p, b); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { console.error('link: ' + gl.getProgramInfoLog(p)); return null; }
      const U = {}, nu = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); for (let i = 0; i < nu; i++) { const nm = gl.getActiveUniform(p, i).name.replace('[0]', ''); U[nm] = gl.getUniformLocation(p, nm); } return { p: p, U: U }; };
    const QV = `#version 300 es
precision highp float; layout(location=0) in vec2 aQ; uniform mat4 uVP; uniform mat4 uM; out vec2 vQ; out vec3 vW;
void main(){ vQ = aQ; vec4 w = uM * vec4(aQ, 0., 1.); vW = w.xyz; gl_Position = uVP * w; }`;
    // a piece floating on the white page, and its soft shadow
    this.PQ = prog(QV, `#version 300 es
precision highp float; in vec2 vQ; uniform sampler2D uTex; uniform vec4 uUV; uniform float uMode; uniform float uA; uniform float uLit; out vec4 o;
void main(){
  vec2 a2 = abs(vQ) * 2.;
  if (uMode > 0.5) { float a = (1. - smoothstep(0.45, 1.0, a2.x)) * (1. - smoothstep(0.45, 1.0, a2.y)); o = vec4(0., 0., 0., a * uA); return; }
  vec2 dd = a2 - 0.93; float d = length(max(dd, 0.)) - 0.07; if (d > 0.) { o = vec4(0.); return; }
  vec3 c = texture(uTex, uUV.xy + (vQ + 0.5) * vec2(1., -1.) * uUV.zw + vec2(0., uUV.w)).rgb; c = c * (1. + uLit) + uLit * 0.05; o = vec4(c, 1.);
}`);
    // a screen on the room's back wall: a softly lit panel with the piece glowing on it. Its black scan background melts into the panel
    this.PS = prog(`#version 300 es
precision highp float; layout(location=0) in vec2 aQ; uniform mat4 uVP; uniform mat4 uM; uniform float uBulge; out vec2 vQ0; out float vZ;
void main(){ vQ0 = aQ; float r2 = dot(aQ, aQ) * 2.; vZ = 1. - r2; vec4 w = uM * vec4(aQ, uBulge * (1. - r2), 1.); gl_Position = uVP * w; }`, `#version 300 es
precision highp float; in vec2 vQ0; in float vZ; uniform sampler2D uTex; uniform vec4 uUV; uniform float uMono; uniform float uDim; uniform float uT; uniform float uRefl; uniform vec3 uTint; out vec4 o;
float hh(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
void main(){
  vec2 vQ = vQ0;
  // a little trouble with the signal near the bottom of each picture: a slight ripple, and now and then a thin band that slips sideways
  float low = smoothstep(-0.2, -0.5, vQ.y); float band = floor((vQ.y + 0.5) * 46.); float slip = hh(vec2(band, floor(uT * 9.))) > 0.985 ? (hh(vec2(band, floor(uT * 9.) + 4.)) - 0.5) * 0.05 : 0.;
  vQ.x += low * (sin(vQ.y * 150. + uT * 4.) * 0.004 + slip);
  vec2 a2 = abs(vQ) * 2.; vec2 dd = a2 - vec2(0.975, 0.96); float d = length(max(dd, 0.)) - 0.03; if (d > 0.) { o = vec4(0.); return; }
  // a hologram: only the light of the piece itself, hanging in the air. The scan's black is simply no light, so the room shows through
  vec3 c = vec3(0.); float u = vQ.x / 0.504 + 0.5; if (u > 0. && u < 1.) { vec3 im = texture(uTex, uUV.xy + vec2(u, 0.5 - vQ.y) * uUV.zw).rgb; float e = smoothstep(0., 0.08, u) * smoothstep(1., 0.92, u) * smoothstep(0.5, 0.44, abs(vQ.y)); c = max(im - 0.085, 0.) * 1.5 * e; }
  float g = dot(c, vec3(0.3, 0.59, 0.11)); c = mix(c, g * vec3(1.0, 0.8, 0.9), 0.15 + 0.85 * uMono) * uDim;
  float scan = 0.88 + 0.12 * sin(vQ.y * 330. - uT * 3.), fl = 0.99 + 0.01 * hh(vec2(floor(uT * 18.), 5.)); c *= scan * fl;
  vec3 air = uTint * uDim;   // the faint sheet of light the picture hangs in: a haze, a rim, and four corner marks
  c += air * 0.028 * scan; c += air * 0.16 * smoothstep(-0.02, 0., d); c += air * 0.022 * smoothstep(0.2, 1., vZ);   // the swell of the curve catches a little more light
  vec2 cm = abs(abs(vQ) - vec2(0.455, 0.44)); c += air * 0.35 * step(max(cm.x * 1.6, cm.y), 0.035) * step(min(cm.x * 1.6, cm.y), 0.004);
  if (uRefl > 0.) { float f = smoothstep(0.5, -0.5, vQ0.y); o = vec4(c * uRefl * f * f, 1.); return; }   // its reflection in the polished floor fades with depth
  o = vec4(c, 1.);
}`);
    // the words under each floating picture, drawn in light like a hologram
    this.PH = prog(QV, `#version 300 es
precision highp float; in vec2 vQ; uniform sampler2D uTxt; uniform vec4 uUV; uniform float uDim; uniform float uT; uniform float uKind; uniform vec3 uTint; out vec4 o;
float hh(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
void main(){
  if (uKind > 1.5) { vec2 u2 = vQ + 0.5; float wd = mix(0.07, 0.5, u2.y); float a = smoothstep(wd, wd * 0.3, abs(vQ.x)) * (1. - u2.y * 0.8) * (0.75 + 0.25 * sin(u2.y * 60. - uT * 5.)); o = vec4(uTint * a * 0.07 * uDim, 1.); return; }   // the beam
  if (uKind > 0.5) { float r = length(vQ) * 2.; float a = smoothstep(0.09, 0., abs(r - 0.82)) * 0.7 + smoothstep(0.05, 0., abs(r - 0.55)) * 0.3 + exp(-r * r * 5.) * 0.5; o = vec4(uTint * a * uDim * step(r, 1.), 1.); return; }   // the projector's ring on the floor
  vec2 uv = vQ + 0.5; float band = floor(uv.y * 30.); float slip = hh(vec2(band, floor(uT * 8.))) > 0.99 ? (hh(vec2(band, floor(uT * 8.) + 2.)) - 0.5) * 0.02 : 0.; uv.x += slip;
  vec2 st = uUV.xy + vec2(uv.x, 1. - uv.y) * uUV.zw; float t = texture(uTxt, st).r, t2 = texture(uTxt, st + vec2(0.0016, 0.)).r;
  float scan = 0.88 + 0.12 * sin(uv.y * 210. - uT * 3.), fl = 0.99 + 0.01 * hh(vec2(floor(uT * 20.), 3.));
  vec3 c = (uTint * t + uTint * vec3(0.85, 0.7, 1.0) * t2 * 0.22) * scan * fl;   // pink light, with a faint violet ghost to one side
  if (uKind > -0.5) c += uTint * 0.03 * smoothstep(0.5, 0.2, abs(vQ.x)) * smoothstep(0.5, 0.1, abs(vQ.y)) * scan;
  o = vec4(c * uDim, 1.);
}`);
    // the room: dark, black and white, with two wall lights, ceiling beams and a tiled floor that mirrors the screens
    this.PR = prog(`#version 300 es
precision highp float; layout(location=0) in vec3 aP; layout(location=1) in vec3 aN; uniform mat4 uVP; uniform vec3 uRoom; out vec3 vW; flat out vec3 vN;
void main(){ vW = vec3((aP.x - 0.5) * uRoom.x, aP.y * uRoom.y, aP.z * uRoom.z); vN = aN; gl_Position = uVP * vec4(vW, 1.); }`, this.INSIDE ? `#version 300 es
precision highp float; in vec3 vW; flat in vec3 vN; uniform vec3 uRoom; uniform vec3 uEye; uniform vec2 uScr[5]; uniform float uZs; out vec4 o;
float hh(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
void main(){
  // inside the cloud: every surface is the cloud's own rose-gold blocks, in the dark, lit by the floating pieces
  vec3 n = vN; vec2 t = abs(n.z) > 0.5 ? vW.xy : abs(n.y) > 0.5 ? vW.xz : vW.zy;
  float B = 0.6; vec2 g = t / B, id = floor(g), f = fract(g) - 0.5; float h = hh(id + n.xy * 7.3 + n.z * 3.1), h2 = hh(id * 1.7 + 3.);
  float e = max(abs(f.x), abs(f.y)), bev = smoothstep(0.34, 0.5, e);
  vec3 base = mix(vec3(0.50, 0.30, 0.32), vec3(0.68, 0.45, 0.42), h);   // rose gold, each block its own shade
  vec3 lit = vec3(0.);
  for (int i = 0; i < 5; i++) { vec3 L = vec3(uScr[i].x, 2.5, uZs) - vW; float d2 = dot(L, L); float nd = max(0., dot(n, normalize(L))) * 0.75 + 0.25; lit += uScr[i].y * nd * vec3(1.0, 0.42, 0.66) * 2.6 / (1. + d2 * 0.42); }   // pink light from the holograms
  vec3 win = vec3(1.0, 0.72, 0.56) * 0.5 * exp(-vW.z * 0.32) * smoothstep(0., 3., vW.y + 0.5);   // a little warm evening light from the window we came in by
  if (n.z < -0.5) lit *= 0.4;   // the wall right behind the pieces stays dim, so they stand out against it
  vec3 c = base * (0.035 + lit * 0.42 + win);
  c *= 0.78 + 0.34 * h2;   // the blocks sit at slightly different depths
  vec2 tl = vec2(-f.x, f.y); float hi = smoothstep(0.36, 0.5, max(tl.x, tl.y)) * step(e, 0.5), lo = bev - hi;
  c *= 1. - 0.55 * max(lo, 0.); c += base * (lit * 0.12 + win * 0.4) * hi;   // bevels: the near edges catch the light, the far ones fall into shadow
  float ax = min(vW.x + uRoom.x * 0.5, uRoom.x * 0.5 - vW.x), ay = min(vW.y, uRoom.y - vW.y), az = min(vW.z, uRoom.z - vW.z);
  float ad = min(abs(n.x) > 0.5 ? 1e3 : ax, min(abs(n.y) > 0.5 ? 1e3 : ay, abs(n.z) > 0.5 ? 1e3 : az)); c *= 0.35 + 0.65 * smoothstep(0., 2.2, ad);   // soft, rounded-feeling corners
  if (n.y > 0.5) { float refl = 0.; for (int i = 0; i < 5; i++) { float sx = vW.x - uScr[i].x, sz = vW.z - uZs + 0.1; refl += uScr[i].y * exp(-sx * sx / 3.4) * exp(-sz * sz / 4.5); } c += vec3(1.0, 0.5, 0.72) * refl * 0.06 * (1. - bev * 0.6); }
  c = mix(c, vec3(0.03, 0.012, 0.024), 1. - exp(-length(vW - uEye) * 0.045));   // a plum dark swallows the far blocks
  c += (hh(gl_FragCoord.xy) - 0.5) / 255.; o = vec4(c, 1.);
}` : `#version 300 es
precision highp float; in vec3 vW; flat in vec3 vN; uniform vec3 uRoom; uniform vec3 uEye; uniform vec2 uScr[5]; uniform float uZs; out vec4 o;
float hh(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
void main(){
  float dz = uRoom.z - vW.z; vec3 c;
  if (vN.z < -0.5) { c = vec3(0.11);   // back wall
    for (int k = 0; k < 2; k++) { vec2 sc = vec2(k == 0 ? -7.4 : 7.4, 3.6); float d = length(vW.xy - sc); c += 0.20 * smoothstep(2.0, 1.45, d) + 0.07 * exp(-d * 0.55); }
    c *= 1. - 0.3 * exp(-vW.y * 2.2); }
  else if (vN.y > 0.5) { vec2 t = vW.xz / 1.75; vec2 f = abs(fract(t) - 0.5); float grout = smoothstep(0.478, 0.492, max(f.x, f.y)); c = vec3(0.05 + 0.012 * hh(floor(t))) - grout * 0.02;   // floor tiles
    float refl = 0.; for (int i = 0; i < 5; i++) { float sx = vW.x - uScr[i].x, sz = vW.z - uZs + 0.1; refl += uScr[i].y * exp(-sx * sx / 3.4) * exp(-sz * sz / 4.5); }
    c += vec3(1.0, 0.82, 0.9) * refl * 0.13 * (0.85 + 0.15 * hh(floor(t))) * (1. - grout * 0.5);
    for (int k = 0; k < 2; k++) { float sx = vW.x - (k == 0 ? -7.4 : 7.4); c += 0.07 * exp(-sx * sx / 5.) * exp(-dz * 0.4); } }
  else if (vN.y < -0.5) { vec2 t = vW.xz / 1.3; vec2 f = abs(fract(t) - 0.5); float seam = smoothstep(0.462, 0.484, max(f.x, f.y)); c = vec3(0.02) + seam * 0.085;   // ceiling: sleek black tiles with fine seams
    float gl2 = 0.; for (int i = 0; i < 5; i++) { float sx = vW.x - uScr[i].x, sz = vW.z - uZs; gl2 += uScr[i].y * exp(-sx * sx / 3.2) * exp(-sz * sz / 5.); }
    c += gl2 * 0.16 * (1. - seam) * (0.9 + 0.1 * hh(floor(t)));   // their polish catches the screens' light
    for (int k = 0; k < 2; k++) { float sx = vW.x - (k == 0 ? -7.4 : 7.4); c += 0.18 * exp(-sx * sx / 3.5) * exp(-dz * 0.4) * (1. - seam); } }
  else { c = vec3(0.04) + 0.05 * exp(-dz * 0.45) * smoothstep(0., 3.5, vW.y); }
  c *= exp(-length(vW - uEye) * 0.03);
  o = vec4(c, 1.);
}`);
    // a plain block: the benches (with a thin strip of light along the top), and the old television's body, legs and aerial
    this.PB = prog(`#version 300 es
precision highp float; layout(location=0) in vec3 aP; layout(location=1) in vec3 aN; uniform mat4 uVP; uniform mat4 uM; out vec3 vL; flat out vec3 vN;
void main(){ vL = aP; vN = aN; gl_Position = uVP * uM * vec4(aP, 1.); }`, `#version 300 es
precision highp float; in vec3 vL; flat in vec3 vN; uniform vec3 uCol; uniform float uStrip; out vec4 o;
void main(){ vec3 c = uCol * (vN.y < -0.5 ? 1.0 : vN.y > 0.5 ? 0.35 : abs(vN.x) > 0.5 ? 0.5 : 0.72);   // (the cube's faces point inward, so the top is the face whose normal points down)
  if (uStrip > 0.5 && vN.y < -0.5 && vL.z > 0.78 && vL.z < 0.86 && vL.x > 0.05 && vL.x < 0.95) c = vec3(0.92);
  o = vec4(c, 1.); }`);
    // the white room: empty, and so long that it fades into white
    this.PW = prog(`#version 300 es
precision highp float; layout(location=0) in vec3 aP; layout(location=1) in vec3 aN; uniform mat4 uVP; uniform vec3 uRoom; out vec3 vW; flat out vec3 vN;
void main(){ vW = vec3((aP.x - 0.5) * uRoom.x, aP.y * uRoom.y, aP.z * uRoom.z - 30.); vN = aN; gl_Position = uVP * vec4(vW, 1.); }`, `#version 300 es
precision highp float; in vec3 vW; flat in vec3 vN; uniform vec3 uRoom; uniform vec3 uEye; uniform vec3 uTV; out vec4 o;
float hh(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
void main(){
  float dl = vW.x + uRoom.x * 0.5, dr = uRoom.x * 0.5 - vW.x, df = vW.y, dc = uRoom.y - vW.y; vec3 c;
  if (vN.y > 0.5) { c = vec3(0.915); c *= (1. - 0.13 * exp(-dl * 1.7)) * (1. - 0.13 * exp(-dr * 1.7));
    vec2 t = vW.xz / 2.6; vec2 f = abs(fract(t) - 0.5); c -= 0.018 * smoothstep(0.488, 0.497, max(f.x, f.y));   // the faintest floor joints, so the length of the room can be felt
    vec2 q = (vW.xz - uTV.xz) / vec2(1.25, 0.95); c *= 1. - 0.34 * exp(-dot(q, q) * 1.4); }   // the television's shadow
  else if (vN.y < -0.5) { c = vec3(0.90) * (1. - 0.12 * exp(-dl * 1.7)) * (1. - 0.12 * exp(-dr * 1.7)); }
  else { c = vec3(vN.x > 0. ? 0.955 : 0.925) * (1. - 0.15 * exp(-df * 1.9)) * (1. - 0.12 * exp(-dc * 1.9)); }
  float fog = 1. - exp(-max(0., vW.z - uTV.z - 0.5) * 0.14); c = mix(c, vec3(0.012), fog * fog * (3. - 2. * fog));   // behind the television the room runs back into the dark
  c += (hh(gl_FragCoord.xy) - 0.5) / 255.; o = vec4(c, 1.);
}`);
    // the front of the old television: a wood cabinet, a bulging glass screen showing the dark room inside it, two knobs and a speaker grille
    this.PT = prog(QV, `#version 300 es
precision highp float; in vec2 vQ; uniform sampler2D uB; uniform float uT; out vec4 o;
float hh(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
void main(){
  vec2 w = vQ * vec2(1.7, 1.25); vec3 c = vec3(0.30, 0.19, 0.11) * (0.86 + 0.14 * sin(w.y * 46. + sin(w.x * 7.) * 2.2));   // walnut
  vec2 e = abs(w) - vec2(0.85, 0.625); c *= 1. - 0.5 * smoothstep(-0.05, 0., max(e.x, e.y));
  vec2 sc = w - vec2(-0.17, 0.0), hs = vec2(0.51, 0.40);
  vec2 dd = abs(sc) - (hs + 0.07 - 0.12); float db = length(max(dd, 0.)) + min(max(dd.x, dd.y), 0.) - 0.12; if (db < 0.) c = vec3(0.09, 0.085, 0.08) * (1. + 0.9 * smoothstep(-0.07, 0., db));   // the dark surround of the tube
  vec2 d2 = abs(sc) - (hs - 0.1); float ds = length(max(d2, 0.)) + min(max(d2.x, d2.y), 0.) - 0.1;
  if (ds < 0.) { vec2 q = sc / vec2(hs.y * ${(PPV.w / PPV.h).toFixed(4)}, hs.y); float r2 = dot(q, q); q *= (1. + 0.16 * r2) / 1.07; vec3 b = texture(uB, q * 0.5 + 0.5).rgb * 1.5;
    b *= 0.82 + 0.18 * sin(sc.y * 300. + uT * 9.); b += (hh(vQ * 91. + fract(uT) * 7.) - 0.5) * 0.07; b *= 1. - 0.5 * dot(sc / hs, sc / hs) * 0.5;
    b += 0.10 * smoothstep(0.5, 0.0, length(sc / hs - vec2(-0.5, 0.55)));   // a soft reflection of the white room on the glass
    c = max(b, 0.) + 0.03; c = mix(c, vec3(0.09), smoothstep(-0.012, 0., ds)); }
  for (int k = 0; k < 2; k++) { vec2 kc = w - vec2(0.62, k == 0 ? 0.33 : 0.09); float r = length(kc); if (r < 0.085) c = vec3(0.78, 0.74, 0.66) * (0.75 + 0.25 * smoothstep(0.085, 0.02, r)) * (abs(kc.x - kc.y * (k == 0 ? 0.6 : -0.3)) < 0.012 ? 0.45 : 1.); }
  if (abs(w.x - 0.62) < 0.13 && w.y < -0.1 && w.y > -0.48) c *= 0.62 + 0.38 * step(0.5, fract(w.y * 26.));   // speaker grille
  o = vec4(c, 1.);
}`);
    // the last pass: puts the page and the room together and lays the film look over the room (grain, torn lines, colour fringes, dark corners)
    this.PF = prog(`#version 300 es
void main(){ vec2 p = vec2(gl_VertexID == 1 ? 3. : -1., gl_VertexID == 2 ? 3. : -1.); gl_Position = vec4(p, 0., 1.); }`, `#version 300 es
precision highp float; uniform sampler2D uA; uniform sampler2D uB; uniform vec2 uRes; uniform vec2 uC; uniform vec2 uHm; uniform vec2 uHp; uniform float uO; uniform float uK; uniform float uG; uniform float uT; uniform float uRad; uniform float uFs; out vec4 o;
float hh(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
void main(){
  vec2 fc = gl_FragCoord.xy; float sc = uRes.y / ${PPV.mob ? '844.' : '860.'};
  // torn lines: now and then a thin band of the picture jumps sideways; hard while the room is opening, faint afterwards
  float tk = floor(uT * 13.), band = floor(fc.y / (9. * sc)), hb = hh(vec2(band, tk)); float tear = hb > 1. - uG * 0.5 ? (hh(vec2(band, tk + 3.)) - 0.5) * uG * 110. * sc : 0.;
  float wide = floor(fc.y / (70. * sc)); tear += hh(vec2(wide, tk + 9.)) > 1. - uG * 0.35 ? (hh(vec2(wide, tk + 5.)) - 0.5) * uG * 40. * sc : 0.;
  vec2 p0 = fc - uC; vec2 e0 = abs(p0) - uHm; float d0 = length(max(e0, 0.)); float nearW = uO > 0.55 ? 1. : exp(-d0 / (70. * sc));   // on the white page only the clicked piece and its neighbourhood tear
  vec2 fa = fc; fa.x += tear * nearW;
  vec3 a = texture(uA, clamp(fa / uRes, 0., 1.)).rgb;
  vec2 p = fa - uC; vec2 dd = abs(p) - (uHm - uRad); float d = length(max(dd, 0.)) + min(max(dd.x, dd.y), 0.) - uRad;
  vec2 q = p / uHp; float r2 = dot(q, q); vec2 qd = q * (1. + uK * r2) / (1. + 2. * uK);   // the room bulges like the glass of an old set while it opens
  float off = 0.0016 * uFs + uG * 0.012; vec2 st = qd * 0.5 + 0.5;
  vec3 b = vec3(texture(uB, st + qd * off).r, texture(uB, st).g, texture(uB, st - qd * off).b);
  if (st.x < 0. || st.x > 1. || st.y < 0. || st.y > 1.) b = vec3(0.);
  b *= 1. - 0.045 * uFs * sin(fc.y * 1.5 / sc); b *= 1. - 0.55 * (0.4 + 0.6 * uFs) * pow(clamp(length(q) * 0.74, 0., 1.), 2.4);
  b += (hh(fc + fract(uT) * 91.) - 0.5) * 0.085 * uFs; b += 0.002 * uFs * (hh(vec2(tk, 1.)) - 0.5);   // grain, and a slight flicker
  b = max(b, 0.); b = b * (1. + 0.15 * b);
  float m = smoothstep(1.5, -1.5, d) * step(0.0005, uO);
  vec3 col = mix(a, b, m);
  col += vec3(0.25, 0.9, 0.55) * 0.5 * uG * smoothstep(5. * sc, 0., abs(d)) * step(0.0005, uO);   // a green fringe on the opening's edge, as on a bad signal
  o = vec4(col, 1.);
}`);
    if (!this.PQ || !this.PS || !this.PR || !this.PB || !this.PF || !this.PH || !this.PW || !this.PT) return false;
    const F = [[[1, 0, 0], [0, 0, 1], [0, 1, 0], [-1, 0, 0]], [[0, 0, 0], [0, 1, 0], [0, 0, 1], [1, 0, 0]], [[0, 0, 0], [0, 0, 1], [1, 0, 0], [0, 1, 0]], [[0, 1, 0], [1, 0, 0], [0, 0, 1], [0, -1, 0]], [[0, 0, 1], [0, 1, 0], [1, 0, 0], [0, 0, -1]], [[0, 0, 0], [1, 0, 0], [0, 1, 0], [0, 0, 1]]], vd = [];
    F.forEach(([o, a, b, n]) => { for (const [u, v] of [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]]) vd.push(o[0] + a[0] * u + b[0] * v, o[1] + a[1] * u + b[1] * v, o[2] + a[2] * u + b[2] * v, n[0], n[1], n[2]); });
    this.rv = gl.createVertexArray(); gl.bindVertexArray(this.rv); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(vd), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 24, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 24, 12);
    this.qv = gl.createVertexArray(); gl.bindVertexArray(this.qv); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-0.5, -0.5, 0.5, -0.5, 0.5, 0.5, -0.5, -0.5, 0.5, 0.5, -0.5, 0.5]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 8, 0);
    { const G = 14, gd = []; for (let y = 0; y < G; y++) for (let x = 0; x < G; x++) for (const [u, v] of [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]]) gd.push((x + u) / G - 0.5, (y + v) / G - 0.5); this.gn = gd.length / 2;
      this.gv = gl.createVertexArray(); gl.bindVertexArray(this.gv); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(gd), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 8, 0); }
    gl.bindVertexArray(null);
    this.tex = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, this.items() && this.REAL ? this.realArt() : this.art()); gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    this.txt = gl.createTexture(); const upText = () => { if (this.dead) return; gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, this.txt); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, this.labels()); gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.activeTexture(gl.TEXTURE0); };
    upText(); if (document.fonts && document.fonts.ready) document.fonts.ready.then(upText);   // drawn again once the typeface has arrived
    return true;
  }
  // the hologram words for all 24 pieces, on one sheet: two columns of twelve
  labels() { const CW = 768, CH = 140, cv = document.createElement('canvas'); cv.width = CW * 2; cv.height = CH * 12; const c = cv.getContext('2d'); c.fillStyle = '#000'; c.fillRect(0, 0, cv.width, cv.height); c.textBaseline = 'top';
    const F = (w, s) => { c.font = w + ' ' + s + "px 'Space Mono', ui-monospace, monospace"; };
    for (let i = 0; i < this.items().length; i++) { const x = (i % 2) * CW, y = ((i / 2) | 0) * CH, nm = this.items()[i][0].toUpperCase();
      c.fillStyle = '#9A9A9A'; F(700, 24); c.fillText('PIECE ' + String(i + 1).padStart(2, '0'), x + 26, y + 16); c.textAlign = 'right'; c.fillText('PRICE', x + CW - 26, y + 16); c.textAlign = 'left';
      c.fillStyle = '#FFFFFF'; let fz = 58; F(700, fz); while (c.measureText(nm).width > 560 && fz > 20) { fz -= 2; F(700, fz); } c.fillText(nm, x + 26, y + 50 + (58 - fz) * 0.55);
      F(700, 44); c.textAlign = 'right'; c.fillText('$' + this.items()[i][1], x + CW - 26, y + 58); c.textAlign = 'left';
      c.fillStyle = '#6E6E6E'; c.fillRect(x + 26, y + 124, CW - 52, 2); }
    { const x = CW, y = 11 * CH; c.fillStyle = '#FFFFFF'; c.textAlign = 'center'; c.font = "700 112px 'Space Mono', ui-monospace, monospace"; c.fillText('EXIT', x + CW / 2, y + 16); c.textAlign = 'left'; }   // the lit sign over the way out
    return cv; }
  // the filter and sort bar, painted as one strip of light: the pieces' categories, then the sort, which steps on with each click
  barItems() { const FL = [['all', 'ALL'], ['necklace', 'NECKLACES'], ['earrings', 'EARRINGS'], ['bracelet', 'BRACELETS'], ['pendant', 'PENDANTS'], ['set', 'SETS']], SO = [['featured', 'FEATURED'], ['low', 'PRICE \u2191'], ['high', 'PRICE \u2193'], ['name', 'A\u2013Z']];
    const out = FL.map(([k, l]) => ({ kind: 'flt', val: k, label: l, on: this.flt === k })); const si = Math.max(0, SO.findIndex((q) => q[0] === this.srt)); out.push({ kind: 'srt', val: SO[(si + 1) % SO.length][0], label: 'SORT: ' + SO[si][1], on: false }); return out; }
  barArt() { const W = 2048, H = 112, cv = this.barCv || (this.barCv = document.createElement('canvas')); cv.width = W; cv.height = H; const c = cv.getContext('2d'); c.fillStyle = '#000'; c.fillRect(0, 0, W, H);
    const it = this.barItems(), F = (s) => { c.font = "700 " + s + "px 'Space Mono', ui-monospace, monospace"; }; F(34); c.textBaseline = 'middle';
    const n = this.order ? this.order.length : 0, cnt = n + (n === 1 ? ' PIECE' : ' PIECES'); const gap = 54, ws = it.map((q) => c.measureText(q.label).width); const cw = c.measureText(cnt).width; let tot = cw + gap * 1.6 + ws.reduce((a, b) => a + b, 0) + gap * (it.length - 1) + gap * 0.8; let x = (W - tot) / 2;
    c.strokeStyle = 'rgba(255,255,255,0.32)'; c.lineWidth = 2; c.strokeRect(10, 8, W - 20, H - 16); c.fillStyle = 'rgba(255,255,255,0.05)'; c.fillRect(10, 8, W - 20, H - 16);
    c.fillStyle = 'rgba(255,255,255,0.45)'; c.fillText(cnt, x, H / 2); x += cw + gap * 0.8; c.fillStyle = 'rgba(255,255,255,0.3)'; c.fillRect(x, 28, 2, H - 56); x += gap * 0.8;
    this.barU = []; it.forEach((q, i) => { if (q.kind === 'srt') { x += gap * 0.4; c.fillStyle = 'rgba(255,255,255,0.3)'; c.fillRect(x - gap * 0.7, 28, 2, H - 56); x += gap * 0.4; }
      const hv = this.barHov === i, w = ws[i]; if (q.on) { c.strokeStyle = 'rgba(255,255,255,0.85)'; c.lineWidth = 3; c.strokeRect(x - 16, 22, w + 32, H - 44); }
      c.fillStyle = q.on || hv ? '#FFFFFF' : 'rgba(255,255,255,0.55)'; c.fillText(q.label, x, H / 2 + 1); if (hv && !q.on) c.fillRect(x, H - 30, w, 3);
      this.barU.push([(x - 18) / W, (x + w + 18) / W]); x += w + gap; });
    this.barKey = this.flt + '|' + this.srt + '|' + this.barHov + '|' + n; return cv; }
  // both scenes are first drawn into pictures, so the last pass can warp and grade them
  target(w, h) { const gl = this.gl; if (this.fbW === w && this.fbH === h) return; this.fbW = w; this.fbH = h; const ms = Math.min(4, gl.getParameter(gl.MAX_SAMPLES));
    this.fbM = []; this.fbT = []; this.sc = [];   // each scene has its own drawing surface, so one is never wiped before its picture has been taken
    for (let k = 0; k < 2; k++) { const fm = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fm); const rc = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, rc); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, ms, gl.RGBA8, w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, rc);
      const rd = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, rd); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, ms, gl.DEPTH_COMPONENT24, w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, rd); this.fbM.push(fm);
      const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE1 + k); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); this.fbT.push(f); this.sc.push(t); }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.activeTexture(gl.TEXTURE0); }
  enter() { this.oT = 1; }
  close() { this.oT = 0; this.leaving = false; if (this.host) this.host.leaveFilm(); }
  step(d) { if (this.oT < 1) return; const nP = this.pagesN(); if (nP < 2) return; this.cur = ((this.cur + d) % nP + nP) % nP; this.slide += Math.max(-1, Math.min(1, d)); this.setState({ cur: this.cur }); }
  setO(k, n) { this.O[k] = n; if (k === 'per') { this.cur = 0; this.slide = 0; } this.setState({ cur: this.cur, ot: (this.state.ot || 0) + 1 }); }
  onWheel(e) { if (this.state.nogl) return; if (this.oT < 1) { e.preventDefault(); if (e.deltaY > 0) this.enter(); else if (e.deltaY < -20 && this.o < 0.02) this.host.leaveFilm(); return; }
    e.preventDefault(); const n = performance.now(); if (n - (this.wT || 0) < 420 || Math.abs(e.deltaY) + Math.abs(e.deltaX) < 8) return; this.wT = n; this.step((Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY) > 0 ? 1 : -1); }
  loop() { const tick = () => { if (this.dead) return; this.raf = requestAnimationFrame(tick);
      if (!this.io && window.IntersectionObserver) { this.io = new IntersectionObserver((es) => { this.off = !es[es.length - 1].isIntersecting; }); this.io.observe(this.cv); }
      if (this.paused || document.hidden || this.off) { this.lastT = undefined; return; } this.frame(performance.now() / 1000); }; tick(); }
  camera(e, g, fk) { let f = [g[0] - e[0], g[1] - e[1], g[2] - e[2]]; const fl = Math.hypot(f[0], f[1], f[2]); f = f.map((v) => v / fl);
    let s = [-f[2], 0, f[0]]; const sl = Math.hypot(s[0], s[2]); s = s.map((v) => v / sl); const u = [s[1] * f[2] - s[2] * f[1], s[2] * f[0] - s[0] * f[2], s[0] * f[1] - s[1] * f[0]];
    const tn = (this.MOB ? 0.68 : Math.tan(0.45)) * (fk || 1), asp = PPV.w / PPV.h, nr = 0.05, fr = 400, V = [s[0], u[0], -f[0], 0, s[1], u[1], -f[1], 0, s[2], u[2], -f[2], 0, -(s[0] * e[0] + s[1] * e[1] + s[2] * e[2]), -(u[0] * e[0] + u[1] * e[1] + u[2] * e[2]), f[0] * e[0] + f[1] * e[1] + f[2] * e[2], 1];
    const P = [1 / (tn * asp), 0, 0, 0, 0, 1 / tn, 0, 0, 0, 0, (fr + nr) / (nr - fr), -1, 0, 0, 2 * fr * nr / (nr - fr), 0], VP = new Float32Array(16);
    for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) VP[c * 4 + r] = P[r] * V[c * 4] + P[4 + r] * V[c * 4 + 1] + P[8 + r] * V[c * 4 + 2] + P[12 + r] * V[c * 4 + 3];
    return VP; }
  mdl(p, a, pt, w, h) { const t2 = a + Math.PI, c = Math.cos(t2), sn = Math.sin(t2), cp = Math.cos(pt), sp = Math.sin(pt); return [c * w, 0, -sn * w, 0, sp * sn * h, cp * h, sp * c * h, 0, cp * sn, -sp, cp * c, 0, p[0], p[1], p[2], 1]; }
  box(gl, U, x, y, z, w, h, d, yaw, roll) { const c = Math.cos(yaw || 0), s = Math.sin(yaw || 0), cr = Math.cos(roll || 0), sr = Math.sin(roll || 0);   // a block by its centre-bottom, turned about the upright axis and, for the aerial, leaned sideways
    const X = [c * cr * w, sr * w, -s * cr * w], Y = [-c * sr * h, cr * h, s * sr * h], Z = [s * d, 0, c * d];
    gl.uniformMatrix4fv(U.uM, false, [X[0], X[1], X[2], 0, Y[0], Y[1], Y[2], 0, Z[0], Z[1], Z[2], 0, x - (X[0] + Z[0]) / 2, y - (X[1] + Z[1]) / 2, z - (X[2] + Z[2]) / 2, 1]); gl.drawArrays(gl.TRIANGLES, 0, 36); }
  frame(now) {
    const gl = this.gl, cv = this.cv, dpr = Math.min(2, window.devicePixelRatio || 1), still = this.mq && this.mq.matches; if (cv.width !== PPV.w * dpr) { cv.width = PPV.w * dpr; cv.height = PPV.h * dpr; }
    const W = cv.width, H = cv.height, dt = this.lastT === undefined ? 0 : Math.max(0, Math.min(0.05, now - this.lastT)); this.lastT = now; const k = (r) => still ? 1 : 1 - Math.exp(-dt * r), lerp = (a, b, m) => a + (b - a) * m, ss = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
    { const sp = still ? 9 : dt / (this.oT < this.o ? 0.9 : 2.4); this.o += Math.max(-sp, Math.min(sp, this.oT - this.o)); const rm = this.o > 0.8; if (rm !== this.state.room) this.setState({ room: rm }); if (this.leaving && this.o <= 0.03) { this.leaving = false; this.host.leaveFilm(); } }
    this.slide += (0 - this.slide) * k(5); this.sway[0] += ((this.ptr[0] / (PPV.w / 2) - 1) - this.sway[0]) * k(4); this.sway[1] += ((this.ptr[1] / (PPV.h / 2) - 1) - this.sway[1]) * k(4);
    // we come in at the near end of the long dark room and walk down it to the pictures hanging near the far wall
    const o = this.o, walk = ss(0, 1, o), eo = walk, tm = still ? 0 : now, sx = this.sway[0], sy = this.sway[1];
    this.target(W, H); gl.viewport(0, 0, W, H); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.tex);
    if (this.artDirty && this.artCv && (!this.artT || performance.now() - this.artT > 400)) { this.artDirty = false; this.artT = performance.now(); try { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, this.artCv); gl.generateMipmap(gl.TEXTURE_2D); } catch (e) {} }
    const resolve = (kk) => { gl.bindFramebuffer(gl.READ_FRAMEBUFFER, this.fbM[kk]); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, this.fbT[kk]); gl.blitFramebuffer(0, 0, W, H, 0, 0, W, H, gl.COLOR_BUFFER_BIT, gl.NEAREST); };
    // ---- the dark room inside the television: six pieces at a time, hanging in the air as holograms ----
    { gl.bindFramebuffer(gl.FRAMEBUFFER, this.fbM[1]); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.depthMask(true);
      const Op = this.O, per = Op.per, nP = this.pagesN(), LY = per === 3 ? [3, 2.75, 1.74, 3.2, [2.5]] : this.MOB ? [2, 1.45, 0.92, 1.66, [4.3, 2.85, 1.4]] : per === 8 ? [4, 1.64, 1.04, 2.15, [3.3, 1.65]] : [3, 2.06, 1.3, 2.75, [3.3, 1.38]];   // how many across, each picture's width and height, the gap, and the rows' heights
      const XD = this.MOB ? 1.03 : 0, XW = this.MOB ? 0.23 : 0, room = [24, this.MOB ? 6.2 : 4.9, 16.5], ZS = 14.0, NC = LY[0], PW2 = LY[1], PH2 = LY[2], CX = LY[3], RY = LY[4], PAGE = 10.6, ins = eo, tint = [[0.91, 0.34, 0.56], [0.45, 0.78, 1.0], [0.93, 0.93, 0.96], [1.0, 0.8, 0.45]][Op.tint];
      const LK = this.MOB ? 0.05 + 0.05 * (1 - walk) : Math.max(0.10 * (1 - walk), [0, 0.3, 0.6][this.O.b]); this.LK = LK;   // a narrow phone frame gets a gentler lens;   // the lens now fills the whole view: the room is drawn wider to match, so nothing is left black round the edge
      const EY = this.MOB ? 2.9 : 2.25, e = [sx * 0.4 * ins, EY - sy * 0.14 * ins, lerp(0.3, 6.6, walk)], g = [sx * 0.12 * ins, EY + 0.05, 16.5], VP = this.camera(e, g, (1 + 2 * LK) / (1 + LK));
      const cells = []; for (let pg = -1; pg <= 1; pg++) for (let q = 0; q < per; q++) { const page = ((this.cur + pg) % nP + nP) % nP, sl = page * per + q, i = sl < this.order.length && (nP > 1 || pg === 0) ? this.order[sl] : -1, x = (pg - this.slide) * PAGE + ((NC - 1) / 2 - (q % NC)) * CX; if (i >= 0 && Math.abs(x) < 9) cells.push({ i: i, x: x, y: RY[(q / NC) | 0] + (still ? 0 : Math.sin(now * 0.8 + i * 1.3) * 0.025), on: pg === 0 }); }
      const R = this.PR; gl.useProgram(R.p); gl.uniformMatrix4fv(R.U.uVP, false, VP); gl.uniform3fv(R.U.uRoom, room); gl.uniform3fv(R.U.uEye, e); gl.uniform1f(R.U.uZs, ZS); const su = new Float32Array(10); for (let n2 = 0; n2 < NC; n2++) { su[n2 * 2] = (n2 - (NC - 1) / 2) * CX; su[n2 * 2 + 1] = 1; } gl.uniform2fv(R.U.uScr, su);
      gl.bindVertexArray(this.rv); gl.drawArrays(gl.TRIANGLES, 0, 36);
      const S = this.PS, drawPics = (refl) => { gl.useProgram(S.p); gl.uniformMatrix4fv(S.U.uVP, false, VP); gl.uniform1i(S.U.uTex, 0); gl.uniform1f(S.U.uT, tm); gl.uniform1f(S.U.uRefl, refl); gl.uniform1f(S.U.uBulge, 0); gl.uniform3fv(S.U.uTint, tint); gl.bindVertexArray(this.gv);
        for (const c of cells) { const hv = this.hov === c.i ? 1 : 0; gl.uniform4f(S.U.uUV, (this.artOf(c.i) % (this.AC || 6)) / (this.AC || 6), ((this.artOf(c.i) / (this.AC || 6)) | 0) / (this.AR || 4), 1 / (this.AC || 6), 1 / (this.AR || 4)); gl.uniform1f(S.U.uMono, 0); gl.uniform1f(S.U.uDim, (c.on ? 0.9 : 0.45) + hv * 0.35);
          gl.uniformMatrix4fv(S.U.uM, false, this.mdl([c.x, refl ? -c.y : c.y, ZS - hv * 0.35], 0, 0, PW2, refl ? -PH2 : PH2)); gl.drawArrays(gl.TRIANGLES, 0, this.gn); } };
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.disable(gl.DEPTH_TEST); drawPics(0.22); gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND);
      const B = this.PB; gl.useProgram(B.p); gl.uniformMatrix4fv(B.U.uVP, false, VP); gl.uniform3f(B.U.uCol, this.INSIDE ? 0.13 : 0.085, this.INSIDE ? 0.07 : 0.085, this.INSIDE ? 0.08 : 0.09); gl.uniform1f(B.U.uStrip, 1); gl.bindVertexArray(this.rv);
      for (const sgn of [-1, 1]) for (const bz of [4.2, 11.2]) this.box(gl, B.U, sgn * 4.6, 0, bz, 3.0, 0.44, 0.58, sgn * 1.2);
      { gl.uniform1f(B.U.uStrip, 0); gl.uniform3f(B.U.uCol, 0.42, 0.40, 0.43); for (const sg of [-1, 1]) this.box(gl, B.U, sg * 0.45, 4.74 + XD, 16.18, 0.035, 0.2 + XW, 0.035, 0); gl.uniform3f(B.U.uCol, 0.055, 0.03, 0.045); this.box(gl, B.U, 0, 4.42 + XD, 16.2, 1.08, 0.32, 0.06, 0); gl.uniform3f(B.U.uCol, 0.085, 0.085, 0.09); gl.uniform1f(B.U.uStrip, 1); }   // the way out: a sign hung from the ceiling on two wires near the back wall, in the middle above the pieces
      // the pictures and their words, all in light
      const Hp = this.PH; gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.depthMask(false); gl.useProgram(Hp.p); gl.uniformMatrix4fv(Hp.U.uVP, false, VP); gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, this.txt); gl.uniform1i(Hp.U.uTxt, 3); gl.activeTexture(gl.TEXTURE0); gl.uniform1f(Hp.U.uT, tm); gl.uniform3fv(Hp.U.uTint, tint); gl.bindVertexArray(this.qv);
      drawPics(0);
      gl.useProgram(Hp.p); gl.uniform1f(Hp.U.uKind, 0); gl.bindVertexArray(this.qv);
      for (const c of cells) { gl.uniform4f(Hp.U.uUV, (c.i % 2) / 2, ((c.i / 2) | 0) / 12, 1 / 2, 1 / 12); gl.uniform1f(Hp.U.uDim, (c.on ? 0.95 : 0.4) + (this.hov === c.i ? 0.4 : 0));
        gl.uniformMatrix4fv(Hp.U.uM, false, this.mdl([c.x, c.y - PH2 / 2 - 0.26, ZS - 0.03], 0, 0.1, PW2, PW2 * 140 / 768)); gl.drawArrays(gl.TRIANGLES, 0, 6); }
      this.barOn = PPV.w > 700 && (window.innerWidth || 1280) > 700 && this.o > 0.6; const BW = 8.0, BR = 10, BY = 0.44, BH = 0.36, BZ = ZS - 0.6;   // desktop only: on a phone the filter and sort stay as buttons
      if (this.barOn) { const gl3 = gl; if (!this.barTx) { this.barTx = gl3.createTexture(); this.barKey = ''; } gl3.activeTexture(gl3.TEXTURE3); gl3.bindTexture(gl3.TEXTURE_2D, this.barTx);
        if (this.barKey !== this.flt + '|' + this.srt + '|' + this.barHov + '|' + (this.order ? this.order.length : 0)) { gl3.texImage2D(gl3.TEXTURE_2D, 0, gl3.RGBA, gl3.RGBA, gl3.UNSIGNED_BYTE, this.barArt()); gl3.texParameteri(gl3.TEXTURE_2D, gl3.TEXTURE_MIN_FILTER, gl3.LINEAR); gl3.texParameteri(gl3.TEXTURE_2D, gl3.TEXTURE_WRAP_S, gl3.CLAMP_TO_EDGE); gl3.texParameteri(gl3.TEXTURE_2D, gl3.TEXTURE_WRAP_T, gl3.CLAMP_TO_EDGE); }
        gl3.uniform1f(Hp.U.uKind, -1); gl3.uniform1f(Hp.U.uDim, 0.9); const NS = 40; for (let s2 = 0; s2 < NS; s2++) { const u = (s2 + 0.5) / NS, th = (0.5 - u) * BW / BR; gl3.uniform4f(Hp.U.uUV, s2 / NS, 0, 1 / NS, 1); gl3.uniformMatrix4fv(Hp.U.uM, false, this.mdl([Math.sin(th) * BR, BY, BZ - BR * (1 - Math.cos(th))], th, 0, BW / NS * 1.004, BH)); gl3.drawArrays(gl3.TRIANGLES, 0, 6); }   // a strip of light that bends round toward us at its ends
        gl3.uniform1f(Hp.U.uKind, 0); gl3.bindTexture(gl3.TEXTURE_2D, this.txt); gl3.activeTexture(gl3.TEXTURE0); }
      { const hx2 = this.hovExit ? 1 : 0; gl.uniform3f(Hp.U.uTint, 0.78, 0.36, 0.52); gl.uniform4f(Hp.U.uUV, 1 / 2, 11 / 12, 1 / 2, 1 / 12); gl.uniform1f(Hp.U.uDim, 0.55 + hx2 * 0.35); gl.uniformMatrix4fv(Hp.U.uM, false, this.mdl([0, 4.59 + XD, 16.15], 0, 0, 2.1, 2.1 * 140 / 768)); gl.drawArrays(gl.TRIANGLES, 0, 6); gl.uniform3fv(Hp.U.uTint, tint); }
      gl.depthMask(true); gl.disable(gl.BLEND);
      const proj = (x, y, z) => { const zz = z === undefined ? ZS : z, X = VP[0] * x + VP[4] * y + VP[8] * zz + VP[12], Y = VP[1] * x + VP[5] * y + VP[9] * zz + VP[13], w = VP[3] * x + VP[7] * y + VP[11] * zz + VP[15]; let qx = X / w, qy = Y / w; const dx = qx, dy = qy; for (let n3 = 0; n3 < 6; n3++) { const r2 = qx * qx + qy * qy, m = (1 + 2 * LK) / (1 + LK * r2); qx = dx * m; qy = dy * m; } return [(PPV.w / 2) + qx * (PPV.w / 2), (PPV.h / 2) - qy * (PPV.h / 2)]; };   // where a point of the room lands on screen, through the lens
      this.barHit = this.barOn && this.barU ? this.barU.map(([ua, ub]) => { const pts = []; for (const u of [ua, (ua + ub) / 2, ub]) { const th = (0.5 - u) * BW / BR, x = Math.sin(th) * BR, z = BZ - BR * (1 - Math.cos(th)); pts.push(proj(x, BY + BH / 2, z), proj(x, BY - BH / 2, z)); } return { x0: Math.min(...pts.map((q) => q[0])), x1: Math.max(...pts.map((q) => q[0])), y0: Math.min(...pts.map((q) => q[1])), y1: Math.max(...pts.map((q) => q[1])) }; }) : null;
      { const a = proj(0.6, 4.76 + XD, 16.2), b = proj(-0.6, 4.4 + XD, 16.2); this.exitHit = { x0: Math.min(a[0], b[0]), x1: Math.max(a[0], b[0]), y0: Math.min(a[1], b[1]), y1: Math.max(a[1], b[1]) }; }
      this.hit = cells.filter((c) => c.on).map((c) => { const a = proj(c.x + PW2 / 2, c.y + PH2 / 2), b = proj(c.x - PW2 / 2, c.y - PH2 / 2 - 0.5); return { i: c.i, x0: Math.min(a[0], b[0]), x1: Math.max(a[0], b[0]), y0: Math.min(a[1], b[1]), y1: Math.max(a[1], b[1]) }; });
      resolve(1); }
    // ---- together, with the film look ----
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, W, H); gl.disable(gl.DEPTH_TEST); const F = this.PF, sc = W / PPV.w; gl.useProgram(F.p);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, this.sc[0]); gl.uniform1i(F.U.uA, 1); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, this.sc[1]); gl.uniform1i(F.U.uB, 2); gl.activeTexture(gl.TEXTURE0);
    // the whole picture is the room now; the signal tears for a moment as we arrive, then settles to the faint film look
    const glitch = still ? 0 : (o < 0.22 ? (1 - o / 0.22) * 0.3 : 0);   // a brief soft tear on arrival, then the picture holds still
    gl.uniform2f(F.U.uRes, W, H); gl.uniform2f(F.U.uC, (PPV.w / 2) * sc, (PPV.h / 2) * sc); gl.uniform2f(F.U.uHm, ((PPV.w / 2) + 60) * sc, ((PPV.h / 2) + 40) * sc); gl.uniform2f(F.U.uHp, (PPV.w / 2) * sc, (PPV.h / 2) * sc); gl.uniform1f(F.U.uO, 1); gl.uniform1f(F.U.uK, this.LK); { const fs = [1, 0.45, 0][this.O.film]; gl.uniform1f(F.U.uG, this.peek || this.oT < 1 && this.o < 0.5 && this.leaving ? 0.015 : (o < 0.22 ? glitch * Math.max(0.35, fs) : glitch * fs)); gl.uniform1f(F.U.uFs, fs); } gl.uniform1f(F.U.uT, tm); gl.uniform1f(F.U.uRad, 0);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    this.pick();
  }
  pick() { let best = -1; if (this.oT >= 1 && this.o > 0.95) { const [px, py] = this.ptr; for (const h of this.hit || []) if (px >= h.x0 && px <= h.x1 && py >= h.y0 && py <= h.y1) best = h.i; }
    if (best !== this.hov) { this.hov = best; } const xh = this.exitHit, he = !!(xh && this.oT >= 1 && this.o > 0.95 && this.ptr[0] >= xh.x0 && this.ptr[0] <= xh.x1 && this.ptr[1] >= xh.y0 && this.ptr[1] <= xh.y1); if (he !== this.hovExit) this.hovExit = he; let bh = -1; if (this.barHit && this.oT >= 1 && this.o > 0.95) this.barHit.forEach((q, i) => { if (this.ptr[0] >= q.x0 && this.ptr[0] <= q.x1 && this.ptr[1] >= q.y0 && this.ptr[1] <= q.y1) bh = i; }); this.barHov = bh; if (this.cv) this.cv.style.cursor = he || bh >= 0 ? 'pointer' : ''; }
  renderVals() { if (!this.order) { this.flt = this.flt || 'all'; this.srt = this.srt || 'featured'; this.O = this.O || { b: 1, per: (PPV.mob ? 6 : 8), tint: 0, film: 0 }; this.order = this.makeOrder(); } const rm = this.state.room, pg = this.state.cur;
    return {
      setCanvas: (el) => { if (el) this.cv = el; }, cursor: rm ? 'default' : 'pointer', roomDisp: rm ? 'block' : 'none', pageDisp: rm ? 'none' : 'block', roomFlex: rm ? 'flex' : 'none',
      note: this.state.nogl ? 'This board needs WebGL, which this browser has turned off' : 'Click, or scroll down, to walk down the room to the pieces.',
      close: () => this.close(), prev: () => this.step(-1), next: () => this.step(1),
      ...(() => { const FL = [['all', 'All pieces'], ['necklace', 'Necklaces'], ['earrings', 'Earrings'], ['bracelet', 'Bracelets'], ['pendant', 'Pendants'], ['set', 'Sets']], SO = [['featured', 'Featured'], ['low', 'Price: low to high'], ['high', 'Price: high to low'], ['name', 'Name: A to Z']];
        const row = (key, cur) => ([k, l]) => ({ label: l, on: cur === k ? 'true' : 'false', bg: cur === k ? '#E8578F' : 'rgba(12,12,14,0.92)', fg: cur === k ? '#0B0B0C' : '#E8578F', pick: () => this.setFS(key, k) }), tog = (m) => () => { this.menu = this.menu === m ? '' : m; this.setState({ cur: this.cur }); };
        return { filters: FL.map(row('flt', this.flt)), sorts: SO.map(row('srt', this.srt)), fltLbl: 'Filter: ' + (FL.find((q) => q[0] === this.flt) || FL[0])[1] + (this.menu === 'f' ? ' ▴' : ' ▾'), srtLbl: 'Sort: ' + (SO.find((q) => q[0] === this.srt) || SO[0])[1] + (this.menu === 's' ? ' ▴' : ' ▾'),
          fltDisp: this.menu === 'f' ? 'flex' : 'none', srtDisp: this.menu === 's' ? 'flex' : 'none', fltOpen: this.menu === 'f' ? 'true' : 'false', srtOpen: this.menu === 's' ? 'true' : 'false', fltTog: tog('f'), srtTog: tog('s'), count: (this.order ? this.order.length : 0) + (this.order && this.order.length === 1 ? ' piece' : ' pieces') }; })(),
      opts: (() => { const O = this.O || { b: 1, per: (PPV.mob ? 6 : 8), tint: 0, film: 0 }, cyc = (k, arr) => () => this.setO(k, arr[(arr.indexOf(O[k]) + 1) % arr.length]); return [
        { label: 'Showing: ' + O.per + ' at a time ▸', pick: cyc('per', [6, 8, 3]) }, { label: 'Lens: ' + ['flat', 'wide', 'fisheye'][O.b] + ' ▸', pick: cyc('b', [1, 2, 0]) },
        { label: 'Light: ' + ['pink', 'blue', 'white', 'gold'][O.tint] + ' ▸', pick: cyc('tint', [0, 1, 2, 3]) }, { label: 'Film look: ' + ['full', 'light', 'off'][O.film] + ' ▸', pick: cyc('film', [0, 1, 2]) }]; })(),
      thumbs: Array.from({ length: this.order ? this.pagesN() : 1 }, (_, k) => k).map((k) => ({ label: ((per) => String(k * per + 1).padStart(2, '0') + '–' + String(Math.min(this.order.length, k * per + per)).padStart(2, '0'))((this.O && this.O.per) || 6), bg: k === pg ? '#E8578F' : 'transparent', fg: k === pg ? '#0B0B0C' : '#E8578F', on: k === pg ? 'true' : 'false', pick: () => { const d = k - this.cur; if (d) this.step(d); } })),
      onKey: (e) => { if (e.key === 'Escape') this.close(); else if (e.key === 'Enter' && this.oT < 1) this.enter(); if (e.key === 'Escape' && this.oT < 1 && this.o < 0.02) this.host.leaveFilm(); else if (e.key === 'ArrowRight') this.step(1); else if (e.key === 'ArrowLeft') this.step(-1); },
      onDown: (e) => { this.tap = { x: e.clientX, y: e.clientY }; try { e.currentTarget.setPointerCapture(e.pointerId); } catch (err) {} },
      onMove: (e) => { const r = this.cv.getBoundingClientRect(); this.ptr = [(e.clientX - r.left) / r.width * PPV.w, (e.clientY - r.top) / r.height * PPV.h]; },
      onUp: (e) => { const tp = this.tap; this.tap = null; if (!tp || !e) return; const dx = e.clientX - tp.x, r = this.cv.getBoundingClientRect(), sx = dx / r.width * PPV.w;
        if (this.oT < 1) { if (Math.abs(dx) < 6) this.enter(); return; }
        if (Math.abs(sx) <= 60 && this.barHit) { const px = (e.clientX - r.left) / r.width * PPV.w, py = (e.clientY - r.top) / r.height * PPV.h, k = this.barHit.findIndex((q) => px >= q.x0 && px <= q.x1 && py >= q.y0 && py <= q.y1); if (k >= 0) { const q = this.barItems()[k]; this.setFS(q.kind, q.val); return; } }
        if (Math.abs(sx) <= 60 && this.REAL && !this.hovExit) { this.ptr = [(e.clientX - r.left) / r.width * PPV.w, (e.clientY - r.top) / r.height * PPV.h]; this.pick(); const it = this.hov >= 0 ? this.items()[this.hov] : null; if (it && it[3]) { location.href = it[3]; return; } }
        if (Math.abs(sx) > 60) this.step(sx < 0 ? 1 : -1); else if (this.hovExit || (() => { const xh = this.exitHit, px = (e.clientX - r.left) / r.width * PPV.w, py = (e.clientY - r.top) / r.height * PPV.h; return xh && this.o > 0.95 && px >= xh.x0 && px <= xh.x1 && py >= xh.y0 && py <= xh.y1; })()) this.close(); }   // a drag slides to the next six
    }; }
}; }
  // ---- going in through a window: the cloud turns that window to face us, we close in on one pane, and arrive in the room behind it ----
  winPoint(w, u, v, out) { const K = w.k; return [w.o[0] + w.t[0] * u * K + w.d[0] * out, w.o[1] + v * K, w.o[2] + w.t[2] * u * K + w.d[2] * out]; }
  toScreen(pt) { const m = this.cam; if (!m) return null; const x = pt[0] - m.cen[0], y = pt[1] - m.cen[1], z = pt[2] - m.cen[2], r = m.rot;
    return [(PPV.w / 2) + ((r[0] * x + r[3] * y + r[6] * z) * m.sc[0] + m.off[0]) * (PPV.w / 2), (PPV.h / 2) - ((r[1] * x + r[4] * y + r[7] * z) * m.sc[1] + m.off[1]) * (PPV.h / 2), r[2] * x + r[5] * y + r[8] * z]; }
  // ---- signposts: small weathered boards on posts, stuck into the top of the cloud, one for each menu entry ----
  signNames() { return ['shop', 'about', 'faq', 'contact']; }
  signArt() { const W = 1024, H = 256, names = this.signNames(), cv = document.createElement('canvas'); cv.width = W; cv.height = H * names.length; const c = cv.getContext('2d');
    const rn = (a, b2, c2) => this.hash(a | 0, b2 | 0, c2 | 0);
    names.forEach((nm, i) => { const y0 = i * H; c.save(); c.beginPath(); c.rect(0, y0, W, H); c.clip();
      // a board of two planks, each its own shade, with a dark seam between them
      const seam = H * (0.5 + (rn(i, 2, 7) - 0.5) * 0.12), planks = [[0, seam], [seam, H]], knots = [];
      planks.forEach(([p0, p1], pi) => { const t = rn(i, pi, 11), g = c.createLinearGradient(0, y0 + p0, 0, y0 + p1), sh = (v, k) => 'rgb(' + Math.round(v[0] * k) + ',' + Math.round(v[1] * k) + ',' + Math.round(v[2] * k) + ')', base = [112 - t * 18, 68 - t * 12, 42 - t * 8];
        g.addColorStop(0, sh(base, 1.1)); g.addColorStop(0.5, sh(base, 0.98)); g.addColorStop(1, sh(base, 0.84)); c.fillStyle = g; c.fillRect(0, y0 + p0, W, p1 - p0);
        if (rn(i, pi, 21) < 0.75) knots.push([W * (0.08 + rn(i, pi, 23) * 0.84), y0 + p0 + (p1 - p0) * (0.3 + rn(i, pi, 25) * 0.4), 9 + rn(i, pi, 27) * 11]); });
      const bend = (x, y) => { let d = 0; for (const k of knots) { const dx = (x - k[0]) / (k[2] * 5.5), dy = (y - k[1]) / (k[2] * 2.4), e = Math.exp(-(dx * dx + dy * dy)); d += (y >= k[1] ? 1 : -1) * e * k[2] * 1.25; } return d; };
      for (let k = 0; k < 150; k++) { const yy = y0 + rn(k, i, 31) * H, dark = rn(k, i, 33) < 0.72, a = dark ? 0.06 + rn(k, i, 35) * 0.2 : 0.05 + rn(k, i, 35) * 0.13, amp = 2 + rn(k, i, 37) * 5, fr = 0.004 + rn(k, i, 39) * 0.008, ph = rn(k, i, 41) * 6.3, xs = rn(k, i, 43) * W * 0.5 - W * 0.2, xe = xs + W * (0.45 + rn(k, i, 45) * 0.9);
        c.strokeStyle = dark ? 'rgba(40,20,10,' + a + ')' : 'rgba(206,150,108,' + a + ')'; c.lineWidth = 0.7 + rn(k, i, 47) * 2.2; c.beginPath(); for (let x = Math.max(0, xs); x <= Math.min(W, xe); x += 8) { const y = yy + Math.sin(x * fr + ph) * amp + Math.sin(x * fr * 3.1 + ph * 2) * amp * 0.3, yb = y + bend(x, y); x <= Math.max(0, xs) ? c.moveTo(x, yb) : c.lineTo(x, yb); } c.stroke(); }
      for (let k = 0; k < 900; k++) { const x = rn(k, i, 51) * W, y = y0 + rn(k, i, 53) * H, l = 4 + rn(k, i, 55) * 16; c.strokeStyle = 'rgba(34,16,8,' + (0.05 + rn(k, i, 57) * 0.12) + ')'; c.lineWidth = 0.8; c.beginPath(); c.moveTo(x, y); c.lineTo(x + l, y + (rn(k, i, 59) - 0.5) * 1.5); c.stroke(); }
      knots.forEach((k, q) => { for (let r = 4; r >= 0; r--) { c.beginPath(); c.ellipse(k[0], k[1], k[2] * (0.35 + r * 0.3), k[2] * (0.22 + r * 0.17), (rn(i, q, 61) - 0.5) * 0.5, 0, 6.2832); r === 0 ? (c.fillStyle = 'rgba(30,14,7,0.85)', c.fill()) : (c.strokeStyle = 'rgba(44,22,11,' + (0.42 - r * 0.07) + ')', c.lineWidth = 1.6, c.stroke()); } });
      c.fillStyle = 'rgba(20,9,4,0.8)'; c.fillRect(0, y0 + seam - 1.5, W, 3); c.fillStyle = 'rgba(216,164,120,0.25)'; c.fillRect(0, y0 + seam + 1.5, W, 1.5);
      for (let k = 0; k < 4; k++) { const left = k % 2 === 0, yy = y0 + H * (0.14 + rn(i, k, 71) * 0.72), len = W * (0.08 + rn(i, k, 73) * 0.2); c.strokeStyle = 'rgba(20,9,5,0.7)'; c.lineWidth = 1.2 + rn(i, k, 75) * 1.4; c.beginPath(); c.moveTo(left ? 0 : W, yy); c.quadraticCurveTo(left ? len * 0.5 : W - len * 0.5, yy + (rn(i, k, 77) - 0.5) * 8, left ? len : W - len, yy + (rn(i, k, 79) - 0.5) * 5); c.stroke(); }
      const eg = c.createLinearGradient(0, 0, W, 0); eg.addColorStop(0, 'rgba(24,11,5,0.6)'); eg.addColorStop(0.05, 'rgba(24,11,5,0)'); eg.addColorStop(0.95, 'rgba(24,11,5,0)'); eg.addColorStop(1, 'rgba(24,11,5,0.6)'); c.fillStyle = eg; c.fillRect(0, y0, W, H);
      const lg = c.createLinearGradient(0, y0, 0, y0 + H); lg.addColorStop(0, 'rgba(255,226,190,0.26)'); lg.addColorStop(0.06, 'rgba(255,226,190,0.05)'); lg.addColorStop(0.9, 'rgba(20,8,4,0.1)'); lg.addColorStop(1, 'rgba(20,8,4,0.5)'); c.fillStyle = lg; c.fillRect(0, y0, W, H);
      // neon fixed to the board, as before: a rounded outline tube and the word, with their light pooling on the wood
      const rr = (x, y, w, h, r) => { c.beginPath(); c.moveTo(x + r, y); c.lineTo(x + w - r, y); c.arcTo(x + w, y, x + w, y + r, r); c.lineTo(x + w, y + h - r); c.arcTo(x + w, y + h, x + w - r, y + h, r); c.lineTo(x + r, y + h); c.arcTo(x, y + h, x, y + h - r, r); c.lineTo(x, y + r); c.arcTo(x, y, x + r, y, r); c.closePath(); };
      c.lineJoin = 'round'; c.lineCap = 'round'; c.font = "700 132px 'Space Mono', ui-monospace, monospace"; c.textAlign = 'center'; c.textBaseline = 'middle'; const tx = W / 2, ty = y0 + H / 2 + 4;
      { c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = 'rgba(255,70,155,0.07)'; c.lineWidth = 16; for (const [bl, al] of [[95, 0.5], [48, 0.45], [22, 0.4]]) { c.shadowColor = 'rgba(255,70,155,' + al + ')'; c.shadowBlur = bl; rr(40, y0 + 40, W - 80, H - 80, 62); c.stroke(); c.strokeText(nm, tx, ty); } c.restore(); }   // the light follows the glass: wide and faint, then tighter and brighter
      c.strokeStyle = 'rgba(16,6,3,0.5)'; c.lineWidth = 9; rr(44, y0 + 47, W - 80, H - 80, 62); c.stroke(); c.fillStyle = 'rgba(16,6,3,0.5)'; c.fillText(nm, tx + 4, ty + 8);
      c.save(); c.shadowColor = '#FF4FA0'; c.shadowBlur = 46; c.strokeStyle = '#FF6FB4'; c.lineWidth = 11; rr(40, y0 + 40, W - 80, H - 80, 62); c.stroke(); c.shadowBlur = 18; c.stroke(); c.restore(); c.strokeStyle = '#FFE4F0'; c.lineWidth = 4; rr(40, y0 + 40, W - 80, H - 80, 62); c.stroke();
      c.save(); c.shadowColor = '#FF4FA0'; c.shadowBlur = 60; c.strokeStyle = '#FF6FB4'; c.lineWidth = 9; c.strokeText(nm, tx, ty); c.shadowBlur = 26; c.strokeText(nm, tx, ty); c.fillStyle = '#FF86C0'; c.fillText(nm, tx, ty); c.restore();
      c.fillStyle = '#FFF1F7'; c.fillText(nm, tx, ty);
      c.restore(); });
    return cv; }
  signSpots(C) { const S = C.S, cx = C.N[0] / 2, cz = C.N[2] / 2, cand = [];
    S.forEach((q, i) => { const ox = q[0] - cx, oz = q[2] - cz, ol = Math.hypot(ox, oz) || 1, d = [ox / ol * 0.42, 0.9, oz / ol * 0.42], dl = Math.hypot(d[0], d[1], d[2]), p = [q[0] + d[0] / dl * q[3] * 0.96, q[1] + d[1] / dl * q[3] * 0.96, q[2] + d[2] / dl * q[3] * 0.96];
      if (S.some((o, j) => j !== i && Math.hypot(p[0] - o[0], p[1] - o[1], p[2] - o[2]) < o[3] * 0.99)) return; cand.push({ p: p, out: [ox / ol, 0, oz / ol] }); });
    cand.sort((a, b) => b.p[1] - a.p[1]); const pool = cand.slice(0, Math.max(4, Math.ceil(cand.length * 0.7))), pick = pool.length ? [pool[0]] : [];
    while (pick.length < 4 && pick.length < pool.length) { let best = null, bd = -1; for (const c2 of pool) { if (pick.includes(c2)) continue; const d = Math.min(...pick.map((o) => Math.hypot(c2.p[0] - o.p[0], c2.p[2] - o.p[2]))); if (d > bd) { bd = d; best = c2; } } pick.push(best); }
    pick.sort((a, b) => Math.atan2(a.p[2] - cz, a.p[0] - cx) - Math.atan2(b.p[2] - cz, b.p[0] - cx)); return pick; }
  signVerts(C, Vd, K0, grow) { if (!this.spots || this.spotsC !== C) { this.spots = this.signSpots(C); this.spotsC = C; }
    const v = this.sv, nrmz = (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], add = (p, a, s) => [p[0] + a[0] * s, p[1] + a[1] * s, p[2] + a[2] * s];
    let o = 0; const put = (p, u, w, col, tex) => { v[o++] = p[0]; v[o++] = p[1]; v[o++] = p[2]; v[o++] = u; v[o++] = w; v[o++] = col[0]; v[o++] = col[1]; v[o++] = col[2]; v[o++] = tex; };
    const quad = (a, b, c2, d, col, uv) => { const q = [a, b, c2, d]; for (const k of [0, 1, 2, 0, 2, 3]) put(q[k], uv ? uv[k][0] : 0, uv ? uv[k][1] : 0, col, uv ? 1 : 0); };
    this.signRects = []; const n = this.signNames().length, done = !grow || grow.every((g) => g > 0.97);
    for (const pass of [0, 1]) { if (pass === 1) this.snP = o / 9;
    this.spots.forEach((sp, i) => { const K = K0 * Math.max(0.0001, grow ? grow[i] : 1); const tl = (i % 2 ? -1 : 1) * 0.07, ax0 = nrmz([sp.out[0] * 0.3, 1, sp.out[2] * 0.3]), rt0 = nrmz(cross(ax0, Vd)), ax = nrmz(add(ax0, rt0, tl)), rt = nrmz(cross(ax, Vd)), nr = cross(rt, ax);
      const L = 7.4 * K, pw = 0.22 * K, at = (t) => add(sp.p, ax, -1.3 * K + L * t);
      if (pass === 0) { for (let j = 0; j < 6; j++) { const a0 = at(j / 6), a1 = at((j + 1) / 6), m0 = add(a0, nr, 0.02 * K), m1 = add(a1, nr, 0.02 * K); quad(add(a0, rt, -pw), m0, m1, add(a1, rt, -pw), [0.46, 0.29, 0.19]); quad(m0, add(a0, rt, pw), add(a1, rt, pw), m1, [0.3, 0.18, 0.11]); } return; }
      const bc = add(at(0.86), nr, 0.28 * K), bw = 4.2 * K, bh = 1.35 * K, c00 = add(add(bc, rt, -bw), ax, -bh), c10 = add(add(bc, rt, bw), ax, -bh), c11 = add(add(bc, rt, bw), ax, bh), c01 = add(add(bc, rt, -bw), ax, bh), v0 = i / n + 0.004, v1 = (i + 1) / n - 0.004;
      { const rc = 0.62 * K, ol = []; for (const [cs2, ct2, a0] of [[bw - rc, bh - rc, 0], [-(bw - rc), bh - rc, Math.PI / 2], [-(bw - rc), -(bh - rc), Math.PI], [bw - rc, -(bh - rc), Math.PI * 1.5]]) for (let q = 0; q <= 6; q++) { const an = a0 + Math.PI / 2 * q / 6; ol.push([cs2 + Math.cos(an) * rc, ct2 + Math.sin(an) * rc, Math.cos(an), Math.sin(an)]); }   // the board's outline, its corners rounded off
        const P3 = (s, t, b) => add(add(add(bc, rt, s), ax, t), nr, b || 0), UV = (s, t) => [(s + bw) / (2 * bw), v1 - (t + bh) / (2 * bh) * (v1 - v0)], th = 0.34 * K, cu = UV(0, 0);
        for (let k = 0; k < ol.length; k++) { const A = ol[k], Bq = ol[(k + 1) % ol.length], ua = UV(A[0], A[1]), ub = UV(Bq[0], Bq[1]); put(bc, cu[0], cu[1], [0, 0, 0], 1); put(P3(A[0], A[1]), ua[0], ua[1], [0, 0, 0], 1); put(P3(Bq[0], Bq[1]), ub[0], ub[1], [0, 0, 0], 1);
          const ny = (A[3] + Bq[3]) / 2, nx = (A[2] + Bq[2]) / 2, sh = 0.36 + 0.16 * ny - 0.06 * nx, col = [sh * 1.45, sh * 0.94, sh * 0.6]; quad(P3(A[0], A[1]), P3(Bq[0], Bq[1]), P3(Bq[0], Bq[1], -th), P3(A[0], A[1], -th), col); } }   // face, then the edge wrapped right round it
      const sc = [c00, c10, c11, c01].map((q) => this.toScreen(q)); this.signRects.push([Math.min(...sc.map((q) => q[0])) - 6, Math.min(...sc.map((q) => q[1])) - 6, Math.max(...sc.map((q) => q[0])) + 6, Math.max(...sc.map((q) => q[1])) + 6, sc[0][2]]); });
    }
    this.sn = o / 9; if (!done) this.signRects = null; }
  signAt(px, py) { const r = this.signRects; if (!r || this.fly) return -1; let best = -1, bd = -1e9; r.forEach((q, i) => { if (px >= q[0] && px <= q[2] && py >= q[1] && py <= q[3] && q[4] > bd) { bd = q[4]; best = i; } }); return best; }
  signGo(i) { const nm = this.signNames()[i]; if (nm === 'shop') { this.enter(this.bestWindow(), 1); return; } const P = (window.PP_DATA && window.PP_DATA.pages) || {}; location.href = P[nm] || ('/pages/' + nm); }
  windowAt(px, py) { const C = this.C, m = this.cam; if (!C || !m) return -1; let best = -1, bd = -1e9;
    C.wins.forEach((w, i) => { if (w.d[0] * m.vd[0] + w.d[2] * m.vd[2] < 0.08) return; const q = [[0.22, 0.36], [1.78, 0.36], [1.78, 2.68], [0.22, 2.68]].map(([u, v]) => this.toScreen(this.winPoint(w, u, v, w.E || 0.05)));
      const x0 = Math.min(...q.map((a) => a[0])) - 9, x1 = Math.max(...q.map((a) => a[0])) + 9, y0 = Math.min(...q.map((a) => a[1])) - 9, y1 = Math.max(...q.map((a) => a[1])) + 9;
      if (px >= x0 && px <= x1 && py >= y0 && py <= y1 && q[0][2] > bd) { bd = q[0][2]; best = i; } });
    return best; }
  bestWindow() { const C = this.C; if (!C || !C.wins.length) return -1; if (C.shopWin === undefined) { let k = C.wins.findIndex((w) => !w.lit); C.shopWin = k < 0 ? 0 : k; } return C.shopWin; }   // the shop has one window of its own, a dark one: we always go in by it and come back out of it
  enter(i, to) { if (i < 0 || !this.C) return; if (!this.fly) { i = this.bestWindow(); const w = this.C.wins[i], st = Math.atan2(w.d[0], w.d[2]) - Math.PI / 4; let d = (st - this.spin) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2;
      this.fly = { i: i, p: 0, to: 0, spin0: this.spin, spinT: this.spin + d, pitch0: this.pitch }; this.drag = null; this.hover = false; }
    this.fly.to = Math.max(0, Math.min(1, to)); }
  onWheel(e) { if (this.state.busy || this.state.nogl || this.state.filmOn) return; e.stopPropagation(); const f = this.fly, dn = e.deltaY < 0; if (!f && !dn) return;   // scrolling up at rest is left to the page
    e.preventDefault(); if (!f) this.enter(this.bestWindow(), 1); else f.to = dn ? 1 : 0; }   // a single scroll down carries you all the way in; a scroll up on the way turns you back

  // block size: the cloud keeps its size and shape and is rebuilt from bigger or smaller blocks, once the slider has rested a moment
  setBs(v) { v = Math.max(1, Math.min(24, Math.round(v))); if (v === this.state.bs) return; this.setState({ bs: v }); clearTimeout(this.bsT);
    this.bsT = setTimeout(() => { if (this.dead || !this.gl) return; this.setState({ busy: true }); setTimeout(() => { if (this.dead) return; this.bs = this.state.bs; this.C = this.buildCloud(); const ok = this.initGL(); this.setState({ busy: false, nogl: !ok }); if (ok && this.manual) this.frame(this.lastT || 0); }, 30); }, 260); }
  // background fuzz: the sky behind the cloud is blurred by this many pixels
  setFz(v) { v = Math.max(0, Math.min(10, Math.round(v * 2) / 2)); if (v !== this.state.fz) this.setState({ fz: v }); }
  fzFromPointer(e) { if (!this.fzTrack) return; const r = this.fzTrack.getBoundingClientRect(); this.setFz((e.clientX - r.left - 6) / (r.width - 12) * 10); }
  // overlay: a flat wash of colour over the background, under the cloud
  setOv(v) { v = Math.max(0, Math.min(100, Math.round(v / 5) * 5)); if (v !== this.state.ovA) this.setState({ ovA: v }); }
  ovFromPointer(e) { if (!this.ovTrack) return; const r = this.ovTrack.getBoundingClientRect(); this.setOv((e.clientX - r.left - 6) / (r.width - 12) * 100); }
  bsFromPointer(e) { if (!this.track) return; const r = this.track.getBoundingClientRect(); this.setBs(1 + (e.clientX - r.left - 6) / (r.width - 12) * 23); }

  // ---- the cloud: the same 21 overlapping spheres, filled with blocks, and the same windows as the 2D boards ----
  buildCloud() {
    if (this.bs < 6) return this.buildFine();
    const SPH = [[-21, 17.5, 0, 12.8], [-16, 31.5, -5, 11], [-1, 31.5, -9, 8.5], [10, 32, -6, 9], [21.5, 18.5, 0, 12.8], [4, 10.5, 6, 10.5], [6.5, 26, 5, 9.5], [-11.5, 11, 1, 9.5], [16.5, 10, 2, 9], [-5, 20, -3, 13], [9, 19, -3, 13], [-13, 19, -13, 11.5], [14, 20, -14, 12], [0, 30, -15, 9.5], [-8, 9.5, -10, 9.5], [10, 9.5, -12, 10], [2, 20, -19, 10.5], [-22, 23, -9, 9], [23, 22.5, -10, 8.5], [-4, 13, 9, 8.5], [-14, 24, 6, 8.5]];
    const kk = 12 / this.bs;   // how many blocks now span what one 12px block did
    const yaw0 = Math.PI / 4, cs = Math.cos(yaw0), sn = Math.sin(yaw0), M = Math.max(3, Math.ceil(3 * kk));
    const S = SPH.map((q) => [(q[0] * cs + q[2] * sn) * kk, q[1] * kk, (-q[0] * sn + q[2] * cs) * kk, q[3] * kk]);
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, z0 = 1e9, z1 = -1e9;
    S.forEach((q) => { x0 = Math.min(x0, q[0] - q[3]); x1 = Math.max(x1, q[0] + q[3]); y0 = Math.min(y0, q[1] - q[3]); y1 = Math.max(y1, q[1] + q[3]); z0 = Math.min(z0, q[2] - q[3]); z1 = Math.max(z1, q[2] + q[3]); });
    S.forEach((q) => { q[0] += M - x0; q[1] += M - y0; q[2] += M - z0; });
    const NX = Math.ceil(x1 - x0 + 2 * M), NY = Math.ceil(y1 - y0 + 2 * M), NZ = Math.ceil(z1 - z0 + 2 * M), NN = NX * NY * NZ;
    const occ = new Uint8Array(NN), id = (x, y, z) => x + NX * (y + NY * z);
    for (let z = 0; z < NZ; z++) for (let y = 0; y < NY; y++) for (let x = 0; x < NX; x++) { for (const q of S) { const dx = x + .5 - q[0], dy = y + .5 - q[1], dz = z + .5 - q[2]; if (dx * dx + dy * dy + dz * dz < q[3] * q[3]) { occ[id(x, y, z)] = 1; break; } } }
    const at = (x, y, z) => (x < 0 || y < 0 || z < 0 || x >= NX || y >= NY || z >= NZ) ? 0 : occ[id(x, y, z)];
    const xs = [], ys = [], zs = [];
    for (let z = 0; z < NZ; z++) for (let y = 0; y < NY; y++) for (let x = 0; x < NX; x++) {
      if (!occ[id(x, y, z)]) continue;
      if (at(x, y + 1, z) && at(x + 1, y, z) && at(x - 1, y, z) && at(x, y, z + 1) && at(x, y, z - 1) && at(x, y - 1, z)) continue;   // buried blocks are never seen
      xs.push(x); ys.push(y); zs.push(z);
    }
    const n = xs.length, inst = new Float32Array(n * 4);
    for (let i = 0; i < n; i++) { inst[i * 4] = xs[i]; inst[i * 4 + 1] = ys[i]; inst[i * 4 + 2] = zs[i]; inst[i * 4 + 3] = this.hash(xs[i] + 11, ys[i], zs[i]); }
    // windows: flat patches of wall three blocks wide and five tall that look outward with nothing in front; a scattering of them, well apart
    const wins = [], cand = [], wN = Math.max(2, Math.round(3 * kk)), K = wN / 2, hN = Math.ceil(2.68 * K + 0.9), cl = Math.max(2, Math.round(2 * kk));   // the windows keep their real size: more blocks wide and tall when blocks are small; with small blocks a curved wall may sit one block back
    for (let i = 0; i < n; i++) for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const x = xs[i], y = ys[i], z = zs[i], t = [-d[1], d[0]]; let ok = true;
      for (let a = 0; a < wN && ok; a++) for (let b = 0; b < hN && ok; b++) { const X = x + t[0] * a, Z = z + t[1] * a; if (!at(X, y + b, Z) && !(kk > 1.3 && at(X - d[0], y + b, Z - d[1]))) { ok = false; break; } for (let f = 1; f <= cl; f++) if (at(X + f * d[0], y + b, Z + f * d[1])) { ok = false; break; } }
      if (ok) cand.push([this.hash(x * 3 + d[0], y * 5 + d[1], z * 7), x, y, z, d, t]); }
    cand.sort((a, b) => a[0] - b[0]);
    for (const q of cand) { if (wins.length >= 9) break; const [h, x, y, z, d, t] = q, cx = x + 0.5 + t[0] * (wN - 1) / 2 + d[0] * 0.5, cy = y + hN / 2, cz = z + 0.5 + t[1] * (wN - 1) / 2 + d[1] * 0.5;
      if (wins.some((w) => Math.hypot(w.c[0] - cx, w.c[1] - cy, w.c[2] - cz) < 13 * kk)) continue;
      const fx = d[0] > 0 ? x + 1 : d[0] < 0 ? x : (t[0] > 0 ? x : x + 1), fz = d[1] > 0 ? z + 1 : d[1] < 0 ? z : (t[1] > 0 ? z : z + 1);
      wins.push({ k: K, lit: this.hash(x + 5, y, z + 9) < 0.74, c: [cx, cy, cz], o: [fx, y, fz], t: [t[0], 0, t[1]], d: [d[0], 0, d[1]] }); }
    // how full the space is around every point, at two softnesses. The graphics card reads this to work out, for every corner of every block,
    // how tucked-in it is (soft shade in the creases) and how much cloud stands between it and the light (soft shadows)
    const blur = (src, r) => { let a = Float32Array.from(src), b = new Float32Array(NN); const st = [1, NX, NX * NY], ln = [NX, NY, NZ];
      for (let ax = 0; ax < 3; ax++) { const s = st[ax], L = ln[ax];
        for (let i = 0; i < NN; i++) { const c = ax === 0 ? i % NX : ax === 1 ? ((i / NX) | 0) % NY : (i / (NX * NY)) | 0; let v = 0; for (let k = -r; k <= r; k++) if (c + k >= 0 && c + k < L) v += a[i + k * s]; b[i] = v / (2 * r + 1); }
        const q = a; a = b; b = q; }
      return a; };
    const b1 = blur(occ, Math.max(1, Math.round(kk))), b3 = blur(occ, Math.max(2, Math.round(3 * kk))), vol = new Uint8Array(NN * 2);
    for (let i = 0; i < NN; i++) { vol[i * 2] = Math.round(b1[i] * 255); vol[i * 2 + 1] = Math.round(b3[i] * 255); }
    return { n: n, N: [NX, NY, NZ], S: S, inst: inst, wins: wins, vol: vol, kk: kk };
  }

  // Small blocks (under 6px): there are far too many to test one by one, so the cloud's skin is worked out column by column straight from the spheres.
  // The soft-shadow picture and the windows are taken from the 12px cloud, so they stay where they were.
  buildFine() {
    const bs = this.bs; this.bs = 12; const B = this.buildCloud(); this.bs = bs;
    const kk = 12 / bs, S = B.S.map((q) => q.map((v) => v * kk)), NX = Math.ceil(B.N[0] * kk), NY = Math.ceil(B.N[1] * kk), NZ = Math.ceil(B.N[2] * kk), W = 13;
    // for every column of blocks, the runs of filled blocks from bottom to top
    const col = new Int16Array(NX * NZ * W), tmp = [];
    for (let z = 0; z < NZ; z++) for (let x = 0; x < NX; x++) { tmp.length = 0;
      for (const q of S) { const dx = x + 0.5 - q[0], dz = z + 0.5 - q[2], h2 = q[3] * q[3] - dx * dx - dz * dz; if (h2 <= 0) continue; const h = Math.sqrt(h2), a = Math.ceil(q[1] - h - 0.5), b = Math.floor(q[1] + h - 0.5); if (b >= a) tmp.push([a, b]); }
      if (!tmp.length) continue; tmp.sort((p, q) => p[0] - q[0]); const o = (x + NX * z) * W; let m = 0, ca = tmp[0][0], cb = tmp[0][1];
      for (let i = 1; i < tmp.length; i++) { if (tmp[i][0] <= cb + 1) { if (tmp[i][1] > cb) cb = tmp[i][1]; } else { if (m < 6) { col[o + 1 + m * 2] = ca; col[o + 2 + m * 2] = cb; m++; } ca = tmp[i][0]; cb = tmp[i][1]; } }
      if (m < 6) { col[o + 1 + m * 2] = ca; col[o + 2 + m * 2] = cb; m++; } col[o] = m; }
    // a block is on the skin if it ends a run, or a neighbouring column is empty beside it
    let cap = 1 << 16, inst = new Float32Array(cap * 4), n = 0; const ex = [];
    const put = (x, y, z) => { if (n === cap) { cap *= 2; const g = new Float32Array(cap * 4); g.set(inst); inst = g; } inst[n * 4] = x; inst[n * 4 + 1] = y; inst[n * 4 + 2] = z; inst[n * 4 + 3] = this.hash(x + 11, y, z); n++; };
    for (let z = 0; z < NZ; z++) for (let x = 0; x < NX; x++) { const o = (x + NX * z) * W, m = col[o];
      for (let i = 0; i < m; i++) { const a = col[o + 1 + i * 2], b = col[o + 2 + i * 2]; ex.length = 0; ex.push([a, a], [b, b]);
        for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + dx, Z = z + dz; if (X < 0 || Z < 0 || X >= NX || Z >= NZ) { ex.push([a, b]); continue; } const p = (X + NX * Z) * W, pm = col[p]; let c = a;
          for (let j = 0; j < pm && c <= b; j++) { const pa = col[p + 1 + j * 2], pb = col[p + 2 + j * 2]; if (pb < c) continue; if (pa > b) break; if (pa > c) ex.push([c, pa - 1]); c = pb + 1; }
          if (c <= b) ex.push([c, b]); }
        ex.sort((p, q) => p[0] - q[0]); let last = a - 1;
        for (const [ea, eb] of ex) for (let y = Math.max(ea, last + 1); y <= eb; y++) { put(x, y, z); last = y; } } }
    // the windows of the 12px cloud, scaled; each sits just proud of the roundest part of its wall
    const wins = B.wins.map((w) => { let prot = 0; const K = w.k;
      for (let iu = 0; iu <= 4; iu++) for (let iv = 0; iv <= 6; iv++) { const u = 0.22 + 1.56 * iu / 4, v = 0.36 + 2.32 * iv / 6, p = [w.o[0] + w.t[0] * u * K, w.o[1] + v * K, w.o[2] + w.t[2] * u * K];
        for (const q of B.S) { const rx = p[0] - q[0], ry = p[1] - q[1], rz = p[2] - q[2], bb = rx * w.d[0] + rz * w.d[2], disc = bb * bb - (rx * rx + ry * ry + rz * rz - q[3] * q[3]); if (disc > 0) prot = Math.max(prot, Math.min(1.5, -bb + Math.sqrt(disc))); } }
      return { k: K * kk, lit: w.lit, c: w.c.map((v) => v * kk), o: w.o.map((v) => v * kk), t: w.t, d: w.d, E: prot * kk + 0.7 }; });
    return { n: n, N: B.N.map((v) => v * kk), vN: B.N, S: S, inst: inst.subarray(0, n * 4), wins: wins, vol: B.vol, kk: kk, pts: bs <= 2 };
  }

  // ---- window glass and frame, painted once and wrapped onto each window: lit on the left half, dark on the right ----
  windowArt() {
    const W = 160, H = 238, cv = document.createElement('canvas'); cv.width = W * 2; cv.height = H; const c = cv.getContext('2d');
    const u0 = 0.22, u1 = 1.78, v0 = 0.36, v1 = 2.68, f = 0.2;
    for (const lit of [true, false]) {
      const X0 = lit ? 0 : W, px = (u) => X0 + (u - u0) / (u1 - u0) * W, py = (v) => H - (v - v0) / (v1 - v0) * H, U = W / (u1 - u0);
      const rect = (a, b, p, q, fill) => { c.fillStyle = fill; c.fillRect(px(a), py(q), px(b) - px(a), py(p) - py(q)); };
      const poly = (pts, fill) => { c.fillStyle = fill; c.beginPath(); pts.forEach((q, i) => i ? c.lineTo(px(q[0]), py(q[1])) : c.moveTo(px(q[0]), py(q[1]))); c.closePath(); c.fill(); };
      c.save(); c.beginPath(); c.rect(X0, 0, W, H); c.clip();
      rect(u0, u1, v0, v1, '#5C3724'); rect(u0, u1 - 0.04, v0 + 0.04, v1, '#8A5638');   // wooden frame, lighter on top and one side
      const gu0 = u0 + f, gu1 = u1 - f, gv0 = v0 + f, gv1 = v1 - f, g = c.createLinearGradient(0, py(gv0), 0, py(gv1));
      if (lit) { g.addColorStop(0, '#FFE9A6'); g.addColorStop(0.5, '#FFF3CC'); g.addColorStop(1, '#FFFBEC'); } else { g.addColorStop(0, '#0C0A16'); g.addColorStop(0.55, '#15112A'); g.addColorStop(1, '#221B3C'); }   // lit: a pale, creamy sunlight. Unlit: the dark of a room with its light off, a little paler toward the top where the sky shows in the glass
      rect(gu0 - 0.02, gu1 + 0.02, gv0 - 0.02, gv1 + 0.02, 'rgba(110,60,70,0.45)'); rect(gu0, gu1, gv0, gv1, g);
      if (!lit) {   // a dark room: the faint shape of a curtain, and the evening sky caught as a soft streak across the glass
        poly([[gu0, gv0], [gu0 + 0.3, gv0], [gu0 + 0.18, gv0 + (gv1 - gv0) * 0.55], [gu0 + 0.27, gv1], [gu0, gv1]], 'rgba(70,58,110,0.35)');
        poly([[gu0 + (gu1 - gu0) * 0.52, gv1], [gu0 + (gu1 - gu0) * 0.86, gv1], [gu0 + (gu1 - gu0) * 0.42, gv0], [gu0 + (gu1 - gu0) * 0.08, gv0]], 'rgba(200,180,255,0.10)'); poly([[gu0 + (gu1 - gu0) * 0.9, gv1], [gu1, gv1], [gu1, gv0 + (gv1 - gv0) * 0.7], [gu0 + (gu1 - gu0) * 0.62, gv0], [gu0 + (gu1 - gu0) * 0.52, gv0]], 'rgba(200,180,255,0.06)'); }
      if (lit) {   // a room behind the glass: a curtain to one side, a lamp's bright patch, a shadowed sill line
        poly([[gu0, gv0], [gu0 + 0.34, gv0], [gu0 + 0.2, gv0 + (gv1 - gv0) * 0.55], [gu0 + 0.3, gv1], [gu0, gv1]], 'rgba(235,190,130,0.34)');
        const lx = px(gu0 + (gu1 - gu0) * 0.66), ly = py(gv0 + (gv1 - gv0) * 0.42), lg = c.createRadialGradient(lx, ly, 0, lx, ly, U * 0.9); lg.addColorStop(0, 'rgba(255,255,244,1)'); lg.addColorStop(1, 'rgba(255,248,214,0)');
        c.save(); c.beginPath(); c.rect(px(gu0), py(gv1), px(gu1) - px(gu0), py(gv0) - py(gv1)); c.clip(); c.fillStyle = lg; c.fillRect(X0, 0, W, H); c.restore();
        rect(gu0, gu1, gv0, gv0 + 0.16, 'rgba(190,150,90,0.26)');
      } else poly([[gu0, gv1], [gu0 + 0.5, gv1], [gu0, gv1 - 0.9]], 'rgba(255,190,210,0.28)');   // dark glass catching the pink sky
      poly([[gu1 - 0.5, gv1], [gu1 - 0.26, gv1], [gu0 + 0.36, gv0], [gu0 + 0.12, gv0]], 'rgba(255,255,255,0.1)');   // a streak of reflection
      rect(1 - 0.05 + 0.03, 1 + 0.05 + 0.03, gv0, gv1, 'rgba(60,30,30,0.3)'); rect(1 - 0.05, 1 + 0.05, gv0, gv1, '#7A4A30');   // glazing bars, each with a thin shadow
      for (const k of [1, 2]) { const vv = gv0 + (gv1 - gv0) * k / 3; rect(gu0, gu1, vv - 0.065, vv - 0.035, 'rgba(90,50,60,0.3)'); rect(gu0, gu1, vv - 0.045, vv + 0.045, '#7A4A30'); }
      { const vs = v1 - (u1 - u0) / 2, cx = px((u0 + u1) / 2), sy = py(vs), Ri = W / 2 - f * U; c.fillStyle = '#5C3724'; c.beginPath(); c.rect(X0, 0, W, sy); c.moveTo(cx - Ri, sy); c.arc(cx, sy, Ri, Math.PI, Math.PI * 2, false); c.closePath(); c.fill('evenodd'); c.strokeStyle = '#8A5638'; c.lineWidth = 3; c.beginPath(); c.arc(cx, sy, Ri + 5, Math.PI * 1.02, Math.PI * 1.98, false); c.stroke(); c.strokeStyle = 'rgba(110,60,70,0.45)'; c.lineWidth = 2; c.beginPath(); c.arc(cx, sy, Ri - 1, Math.PI, Math.PI * 2, false); c.stroke(); }
      c.restore();
    }
    return cv;
  }

  // ---- WebGL: the blocks are real 3D cubes, lit per pixel on the graphics card ----
  initGL() {
    const gl = this.cv.getContext('webgl2', { antialias: true, stencil: true, alpha: true, premultipliedAlpha: true });
    if (!gl) return false;
    this.gl = gl; const C = this.C;
    if (this.res) this.res.forEach((f) => f()); const res = this.res = [], nb = () => { const b = gl.createBuffer(); res.push(() => gl.deleteBuffer(b)); return b; }, nt = () => { const t = gl.createTexture(); res.push(() => gl.deleteTexture(t)); return t; }, nv = () => { const v = gl.createVertexArray(); res.push(() => gl.deleteVertexArray(v)); return v; };
    const prog = (vs, fs) => { const mk = (t, src) => { const s = gl.createShader(t); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { console.error('shader: ' + gl.getShaderInfoLog(s)); return null; } return s; };
      const a = mk(gl.VERTEX_SHADER, vs), b = mk(gl.FRAGMENT_SHADER, fs); if (!a || !b) return null; const p = gl.createProgram(); gl.attachShader(p, a); gl.attachShader(p, b); gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { console.error('link: ' + gl.getProgramInfoLog(p)); return null; }
      const U = {}, nu = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); for (let i = 0; i < nu; i++) { const nm = gl.getActiveUniform(p, i).name.replace('[0]', ''); U[nm] = gl.getUniformLocation(p, nm); } return { p: p, U: U }; };
    const NS = C.S.length;
    const VS = `#version 300 es
precision highp float; precision highp sampler3D;
layout(location=0) in vec3 aPos; layout(location=1) in vec3 aNor; layout(location=2) in vec3 aTan; layout(location=3) in vec2 aUV; layout(location=4) in vec4 aInst;
uniform mat3 uRot; uniform vec3 uCen; uniform vec2 uScale; uniform vec2 uOff; uniform vec4 uSph[${NS}]; uniform vec3 uLw; uniform sampler3D uVol; uniform vec3 uVolN;
uniform vec4 uWinP[9]; uniform vec3 uWinD[9]; uniform float uShadow; uniform float uCotScale; uniform float uK; uniform vec3 uAsm;
out vec3 vNs; flat out vec3 vNf; flat out vec3 vT; flat out vec3 vB; out vec2 vUV; out vec3 vWp; out float vSh; out float vAo; out float vGlow; flat out float vSeed; out vec2 vCuv;
void main(){
  vec3 wp = aInst.xyz + aPos;
  // the cloud's own round surface at this corner: blend of the puffs it lies on
  vec3 ns = vec3(0.); for (int i = 0; i < ${NS}; i++) { vec3 d = wp - uSph[i].xyz; float l = length(d); ns += exp(-1.4 * clamp((l - uSph[i].w) / uK, -1.0, 12.0)) * d / max(l, 0.001); }
  ns = normalize(ns);
  // soft shadow: walk from the corner toward the light through the cloud and add up what stands in the way
  vec3 sp = wp + ns * 1.7 * uK; float oc = 0.;
  for (int k = 0; k < 11; k++) { float t = 1.4 + float(k) * 2.3; vec2 d = texture(uVol, (sp + uLw * t * uK) / uVolN).rg; oc += mix(d.r, d.g, clamp(t / 12., 0., 1.)) * (1. - t / 34.); }
  vSh = 1. - uShadow * smoothstep(0.12, 1.5, oc);
  // creases between puffs are tucked in and shaded
  vAo = smoothstep(0., 1., clamp((1. - texture(uVol, (wp + ns * 0.5 * uK) / uVolN).g - 0.2) / 0.3, 0., 1.));
  // light spilling from the lit windows onto the blocks around them
  float gl = 0.; for (int i = 0; i < 9; i++) { if (uWinP[i].w < 0.01) continue; vec3 v = (wp - (uWinP[i].xyz - uWinD[i] * 2.2 * uK)) / uK; float l = length(v); gl += uWinP[i].w * max(0., dot(v / l, uWinD[i])) * exp(-l * l / 64.); }
  vGlow = gl;
  vNs = uRot * ns; vNf = uRot * aNor; vT = uRot * aTan; vB = uRot * cross(aNor, aTan); vUV = aUV; vWp = wp / uK; vSeed = aInst.w;
  // the cotton photo is laid across the cloud's faces at a scale of several blocks, so tufts run from block to block
  vec3 bt = cross(aNor, aTan); vCuv = vec2(dot(wp, aTan), dot(wp, bt)) / (uCotScale * uK) + dot(aNor, vec3(0.37, 0.61, 0.83));
  vec3 v = uRot * (wp - uCen);
  { v.y = uAsm.z + (v.y - uAsm.z) * uAsm.y + uAsm.x; float sx = inversesqrt(max(uAsm.y, 0.2)); v.x *= sx; v.z *= sx; }
  gl_Position = vec4(v.x * uScale.x + uOff.x, v.y * uScale.y + uOff.y, -v.z * 0.008 / uK, 1.);
}`;
    const FS = `#version 300 es
precision highp float;
in vec3 vNs; flat in vec3 vNf; flat in vec3 vT; flat in vec3 vB; in vec2 vUV; in vec3 vWp; in float vSh; in float vAo; in float vGlow; flat in float vSeed; in vec2 vCuv;
uniform sampler2D uCot; uniform float uCotAmt; uniform int uMat;
uniform vec3 uLv; uniform vec3 uLo; uniform vec3 uMid; uniform vec3 uHi; uniform float uContrast; uniform float uBright; uniform float uBevel; uniform float uFacet; uniform float uGrain; uniform float uGlow;
out vec4 o;
float h3(vec3 p){ p = fract(p * vec3(0.1031, 0.1030, 0.0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }
float vn(vec3 p){ vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(mix(h3(i), h3(i + vec3(1,0,0)), f.x), mix(h3(i + vec3(0,1,0)), h3(i + vec3(1,1,0)), f.x), f.y), mix(mix(h3(i + vec3(0,0,1)), h3(i + vec3(1,0,1)), f.x), mix(h3(i + vec3(0,1,1)), h3(i + vec3(1,1,1)), f.x), f.y), f.z); }
void main(){
  vec2 b = vUV * 2. - 1.; float e = max(abs(b.x), abs(b.y));
  // every texture is the same cloud and light with a different surface: how cushioned, how grainy, how shiny, and its own pattern
  float bev = uBevel, grain = uGrain, cot = uCotAmt, spec = 0., spow = 40., seam = 1., rimK = 0.10, add = 0., facet = uFacet, lift = 0.;
  vec2 dn = vec2(0.); vec3 q = vWp;
  if (uMat == 1) { grain = 0.; cot = 0.; bev *= 1.9; seam = 0.5; facet *= 0.7; }                                   // marshmallow: smooth, very rounded
  else if (uMat == 2) { grain = 0.; cot = 0.; bev *= 1.4; spec = 0.85; spow = 70.; }                                // glossy candy
  else if (uMat == 3) { grain = 0.; cot = 0.; spec = 0.6; spow = 110.; rimK = 0.38; lift = 0.4; add = (vn(q * 14.) - 0.5) * 0.05; }   // jelly: light passes through
  else if (uMat == 4) { cot = 0.; grain = 0.9; add = (vn(q * 21.) - 0.5) * 0.16 + (vn(q * 37.) - 0.5) * 0.1; seam = 0.7; }          // felt
  else if (uMat == 5) { cot = 0.; grain = 0.15; vec2 u = vUV * 3.; float sx = abs(fract(u.x) - 0.5), v = fract(u.y + sx * 1.1), st = smoothstep(0., 0.3, v) * smoothstep(1., 0.55, v);
    add = (st - 0.55) * 0.26; dn = vec2((fract(u.x) < 0.5 ? 1. : -1.) * 0.35, (0.5 - v) * 0.5) * st; seam = 0.4; }                // knit: rows of stitches
  else if (uMat == 6) { grain = 0.; cot = 0.; bev *= 1.3; spec = 0.55; spow = 50.; }                                // pearl
  else if (uMat == 7) { cot = 0.; grain = 0.7; add = (vn(q * 17.) - 0.5) * 0.12; }                                  // sugar
  else if (uMat == 8) { cot = 0.; grain = 0.12; bev *= 0.8; add = (vn(q * 1.3 + 5.) - 0.5) * 0.16; dn = vec2(vn(q * 2.1) - 0.5, vn(q * 2.1 + 9.) - 0.5) * 0.5; spec = 0.12; spow = 10.; }   // clay
  else if (uMat == 9) { cot = 0.; grain = 0.; bev = 0.; vec2 px = floor(vUV * 4.); add = (h3(vec3(px, vSeed * 97.) + floor(q)) - 0.5) * 0.13; seam = 0.; }   // pixel art
  else if (uMat == 10) { cot = 0.; grain = 0.3; float f1 = vn(vec3(q.x * 11., q.y * 1.3, q.z * 11.)), f2 = vn(vec3(q.x * 23., q.y * 2.2 + 4., q.z * 23.)); add = (f1 - 0.5) * 0.24 + (f2 - 0.5) * 0.14; dn = vec2(f1 - 0.5, 0.) * 0.9; rimK = 0.3; seam = 0.35; }   // plush fur
  else if (uMat == 11) { grain = 0.; cot = 0.; bev *= 1.2; spec = 1.0; spow = 90.; }
  else if (uMat >= 12) { grain = 0.; cot = 0.; bev *= 1.5; spec = 0.5; spow = 36.; seam = 0.6; rimK = 0.16; }                     // pearly white                                // rose gold
  // each face is a soft cushion: its surface rolls off toward the edges
  vec3 nf = normalize(vNf + (vT * b.x * abs(b.x) + vB * b.y * abs(b.y)) * bev);
  // fuzz: a fine woolly grain that also nudges the surface about
  float g1 = vn(vWp * 2.6 + vSeed * 7.), g2 = vn(vWp * 6.7 + 3.), g = g1 * 0.62 + g2 * 0.38 - 0.5;
  // cotton: the photo's relief both shades the surface and tilts it, so the tufts catch the light
  float ch = mix(texture(uCot, vCuv, 0.6).r, texture(uCot, vCuv, 2.5).r, 0.45), cb = texture(uCot, vCuv, 2.0).r, cx = texture(uCot, vCuv + vec2(0.03, 0.), 2.0).r - cb, cy = texture(uCot, vCuv + vec2(0., 0.03), 2.0).r - cb;
  vec3 n = normalize(mix(normalize(vNs), nf, facet) + (vT * (g1 - 0.5) + vB * (g2 - 0.5)) * grain * 0.5 - (vT * cx + vB * cy) * cot * 1.1 + vT * dn.x + vB * dn.y);
  float dif = clamp(0.22 + 0.95 * dot(n, uLv), 0., 1.);
  float I = pow((0.1 + 0.9 * dif) * (0.25 + 0.75 * vAo) * vSh, 0.85);
  I = (I - 0.5) * uContrast + 0.5 + uBright + g * grain * 0.22 + (vSeed - 0.5) * 0.035 + (ch - 0.5) * cot * 0.3 + add;
  I = mix(I, 0.66, lift);
  I -= 0.10 * smoothstep(0.62, 1.0, e) * (0.4 + 0.6 * bev) * seam;   // the seam between blocks
  I = clamp(I, 0., 1.);
  if (uMat == 9) I = floor(I * 7. + 0.5) / 7.;
  vec3 lo = uLo, mid = uMid, hi = uHi; if (uMat == 12) { lo = vec3(0.70, 0.66, 0.80); mid = vec3(0.93, 0.90, 0.94); hi = vec3(1.0, 0.995, 0.98); }
  if (uMat == 13) { lo = vec3(0.86, 0.57, 0.71); mid = vec3(0.985, 0.83, 0.90); hi = vec3(1.0, 0.965, 0.975); }   // light pink pearl
  vec3 c = I < 0.5 ? mix(lo, mid, I * 2.) : mix(mid, hi, I * 2. - 1.);
  // velvet sheen where the surface turns away, and a little warmth from the sunset below
  float nz = clamp(n.z, 0., 1.), rim = pow(1. - nz, 3.);
  c += rim * rimK * uHi * vSh * (0.4 + 0.6 * vAo);
  c += max(0., -n.y) * 0.10 * vec3(1.0, 0.52, 0.36) * vAo;
  float sp = pow(max(dot(n, normalize(uLv + vec3(0., 0., 1.))), 0.), spow) * spec * vSh;
  if (uMat == 6) c += (0.5 + 0.5 * cos(6.2832 * (nz * 1.6 + dot(n, uLv) * 0.7 + vec3(0., 0.33, 0.67))) - 0.5) * 0.22;   // pearl: colours shift as it turns
  if (uMat >= 12) c += (0.5 + 0.5 * cos(6.2832 * (nz * 1.1 + dot(n, uLv) * 0.5 + vec3(0.05, 0.38, 0.7))) - 0.5) * 0.085 * (0.5 + 0.5 * I);   // pearly white: a faint play of pink, green and blue in the sheen
  if (uMat == 7) { vec3 cell = floor(q * 7.); float hs = h3(cell); sp += step(0.86, hs) * pow(max(0., sin(hs * 311. + dot(n, uLv) * 26. + n.x * 19.)), 14.) * 0.9 * vSh; }   // sugar: grains that flash
  if (uMat == 11) { vec3 r = reflect(vec3(0., 0., -1.), n); vec3 env = mix(vec3(1.0, 0.62, 0.5), vec3(0.42, 0.33, 0.62), smoothstep(-0.5, 0.7, r.y)) + vec3(1.0, 0.9, 0.8) * pow(max(dot(r, uLv), 0.), 12.) * 0.8;
    c = mix(c * vec3(1.0, 0.86, 0.8), env * (0.55 + 0.6 * I), 0.62); }   // rose gold: it mirrors the sunset
  c += sp * vec3(1.0, 0.97, 0.95);
  c += vGlow * uGlow * vec3(1.0, 0.92, 0.62);
  o = vec4(min(c, 1.), 1.);
}`;
    const VS2 = `#version 300 es
precision highp float;
layout(location=0) in vec3 aP; layout(location=1) in vec2 aUV; layout(location=2) in vec4 aCol;
uniform mat3 uRot; uniform vec3 uCen; uniform vec2 uScale; uniform vec2 uOff; uniform float uHalo; uniform float uK; uniform vec4 uPop; uniform vec3 uAsm;
out vec2 vUV; out vec4 vCol;
void main(){ vec3 v = uRot * (uPop.xyz + (aP - uPop.xyz) * uPop.w - uCen); { v.y = uAsm.z + (v.y - uAsm.z) * uAsm.y + uAsm.x; float sx = inversesqrt(max(uAsm.y, 0.2)); v.x *= sx; v.z *= sx; } if (uHalo > 0.) { v.xy += aUV * uHalo; v.z += 2.6 * uK; } vUV = aUV; vCol = aCol;
  gl_Position = vec4(v.x * uScale.x + uOff.x, v.y * uScale.y + uOff.y, -v.z * 0.008 / uK, 1.); }`;
    const FS2 = `#version 300 es
precision highp float;
in vec2 vUV; in vec4 vCol; uniform sampler2D uTex; uniform float uHalo; uniform float uAmt; uniform float uDk; uniform float uMono; out vec4 o;
void main(){ if (uHalo > 0.) { float r = length(vUV), a = (r < 0.45 ? mix(0.42, 0.14, r / 0.45) : mix(0.14, 0., clamp((r - 0.45) / 0.55, 0., 1.))) * uAmt; o = vec4(vec3(1.0, 0.94, 0.70) * a * 0.85, 0.); return; }
  vec3 c = vCol.a > 0.5 ? texture(uTex, vUV).rgb : vCol.rgb; if (uMono > 0.) { o = vec4(vec3(sqrt(max(c.r, max(c.g, c.b)))) * uMono, 1.); return; } if (uMono < 0.) { vec3 d = mix(c, c * 0.05, uDk); o = vec4(d, max(d.r, max(d.g, d.b))); return; } o = vec4(mix(c, c * 0.05 + vec3(0.012, 0.010, 0.016), uDk), 1.); }`;   // the window we are heading for goes dark as we near it: the room behind it is a dark one
    // at one or two pixels a block is a dot: each is drawn as a single point, lit by the cloud's round surface alone
    const VSP = VS.replace('layout(location=0) in vec3 aPos; layout(location=1) in vec3 aNor; layout(location=2) in vec3 aTan; layout(location=3) in vec2 aUV; layout(location=4) in vec4 aInst;', 'layout(location=4) in vec4 aInst; uniform float uPt;')
      .replace('vec3 wp = aInst.xyz + aPos;', 'vec3 wp = aInst.xyz + 0.5; vec2 aUV = vec2(0.5); gl_PointSize = uPt;')
      .replace('vNf = uRot * aNor; vT = uRot * aTan; vB = uRot * cross(aNor, aTan);', 'vec3 an = abs(ns); vec3 aNor = an.y > an.x && an.y > an.z ? vec3(0., sign(ns.y), 0.) : an.x > an.z ? vec3(sign(ns.x), 0., 0.) : vec3(0., 0., sign(ns.z)); vec3 aTan = aNor.y != 0. ? vec3(1., 0., 0.) : aNor.x != 0. ? vec3(0., 0., -aNor.x) : vec3(aNor.z, 0., 0.); vNf = uRot * ns; vT = uRot * normalize(cross(vec3(0., 1., 0.), ns) + vec3(0.001, 0., 0.)); vB = cross(vNf, vT);');
    // the white room behind the window: an empty box seen from inside, worked out per pixel
    const VSR = `#version 300 es
void main(){ vec2 p = vec2(gl_VertexID == 1 ? 3. : -1., gl_VertexID == 2 ? 3. : -1.); gl_Position = vec4(p, 0., 1.); }`;
    const FSR = `#version 300 es
precision highp float;
uniform vec2 uRes; uniform float uA; uniform float uT; uniform vec2 uLook; uniform vec3 uGlass; out vec4 o;
float hh(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
void main(){
  vec2 uv = gl_FragCoord.xy / uRes * 2. - 1.; uv.x *= uRes.x / uRes.y;
  vec3 ro = vec3(uLook.x * 0.3, 1.45 + uLook.y * 0.14, mix(-1.6, 1.5, uT));
  vec3 rd = normalize(vec3(uv.x + uLook.x * 0.22, uv.y * 1.0 + uLook.y * 0.14, 1.25));
  vec3 lo = vec3(-2.6, 0., -60.), hi = vec3(2.6, 3.0, 7.2);
  vec3 tt = (mix(lo, hi, step(0., rd)) - ro) / rd; float t = min(tt.x, min(tt.y, tt.z)); vec3 p = ro + rd * t;
  float dl = p.x - lo.x, dr = hi.x - p.x, df = p.y, dc = hi.y - p.y, db = hi.z - p.z;
  vec3 c; float ao = 1.;
  // the far wall has a window of its own, looking out on the same evening sky
  vec2 wc = vec2(0., 1.62), wh = vec2(0.72, 0.98); float glow = 0.;
  if (t == tt.z) { c = vec3(0.925, 0.92, 0.925); ao *= (1. - 0.2 * exp(-dl * 2.2)) * (1. - 0.2 * exp(-dr * 2.2)) * (1. - 0.24 * exp(-df * 2.6)) * (1. - 0.2 * exp(-dc * 2.4));
    vec2 q = abs(p.xy - wc) - wh; float d = max(q.x, q.y);
    if (d < 0.) { vec3 sky = mix(vec3(1.0, 0.63, 0.5), vec3(0.3, 0.24, 0.55), smoothstep(wc.y - wh.y, wc.y + wh.y, p.y)); sky += vec3(1.0, 0.85, 0.6) * 0.35 * exp(-length(p.xy - vec2(0.25, 1.05)) * 2.2);
      float fr = step(-0.07, d) + step(abs(p.x - wc.x), 0.03) + step(abs(p.y - wc.y - 0.3), 0.03) + step(abs(p.y - wc.y + 0.36), 0.03);
      c = fr > 0. ? vec3(0.54, 0.34, 0.22) * (0.8 + 0.2 * step(d, -0.035)) : sky; ao = 1.; }
    else { c += vec3(1.0, 0.86, 0.74) * 0.10 * exp(-d * 2.4); c *= 1. - 0.07 * exp(-max(d, 0.) * 14.); } }
  else if (t == tt.y) { if (rd.y < 0.) { c = vec3(0.90, 0.895, 0.90); ao *= (1. - 0.22 * exp(-dl * 2.4)) * (1. - 0.22 * exp(-dr * 2.4)) * (1. - 0.24 * exp(-db * 2.4));
      // evening light through that window lies across the floor
      float along = db, w = wh.x + along * 0.2, sx = smoothstep(w + 0.16, w - 0.16, abs(p.x - wc.x + along * 0.07)), sz = smoothstep(0.35, 0.75, along) * smoothstep(4.4, 2.2, along);
      float bars = 1. - 0.55 * smoothstep(0.07 + along * 0.02, 0.0, abs(p.x - wc.x + along * 0.07)) - 0.4 * smoothstep(0.1, 0.0, abs(along - 1.45)) - 0.4 * smoothstep(0.12, 0.0, abs(along - 2.5));
      c += vec3(1.0, 0.80, 0.62) * 0.26 * sx * sz * max(bars, 0.); c += vec3(0.5, 0.45, 0.7) * 0.03 * exp(-db * 0.7); }
    else { c = vec3(0.885, 0.88, 0.89); ao *= (1. - 0.2 * exp(-dl * 2.4)) * (1. - 0.2 * exp(-dr * 2.4)) * (1. - 0.2 * exp(-db * 2.4)); } }
  else { float left = step(rd.x, 0.); c = mix(vec3(0.87, 0.865, 0.88), vec3(0.945, 0.94, 0.945), left); ao *= (1. - 0.24 * exp(-df * 2.6)) * (1. - 0.2 * exp(-dc * 2.4)) * (1. - 0.2 * exp(-db * 2.2));
    c += vec3(1.0, 0.84, 0.7) * 0.05 * exp(-db * 0.5) * exp(-abs(p.y - 1.3) * 0.9);
    c *= 1. - 0.05 * smoothstep(0.115, 0.10, df) ; }   // a low skirting line
  c *= ao; c *= 1. - 0.16 * dot(uv * 0.55, uv * 0.55);
  c = mix(uGlass, c, smoothstep(0.0, 0.55, uT));   // we arrive out of the glow of the glass
  c += (hh(gl_FragCoord.xy) - 0.5) / 255.;
  o = vec4(c * uA, uA);
}`;
    const P = prog(VS, FS), P2 = prog(VS2, FS2), PP = prog(VSP, FS), PR = prog(VSR, FSR); if (!P || !P2 || !PP || !PR) return false; this.PR = PR; res.push(() => gl.deleteProgram(PR.p));
    this.P = P; this.P2 = P2; this.PP = PP; res.push(() => { gl.deleteProgram(P.p); gl.deleteProgram(P2.p); gl.deleteProgram(PP.p); });
    // one cube, drawn once per block
    const F = [[[1, 0, 0], [0, 0, -1]], [[-1, 0, 0], [0, 0, 1]], [[0, 0, 1], [1, 0, 0]], [[0, 0, -1], [-1, 0, 0]], [[0, 1, 0], [1, 0, 0]], [[0, -1, 0], [1, 0, 0]]], vd = [], ix = [];
    F.forEach(([nn, t], fi) => { const b = [nn[1] * t[2] - nn[2] * t[1], nn[2] * t[0] - nn[0] * t[2], nn[0] * t[1] - nn[1] * t[0]];
      [[0, 0], [1, 0], [1, 1], [0, 1]].forEach(([u, v]) => { for (let k = 0; k < 3; k++) vd.push(0.5 + 0.5 * nn[k] + (u - 0.5) * t[k] + (v - 0.5) * b[k]); vd.push(nn[0], nn[1], nn[2], t[0], t[1], t[2], u, v); });
      ix.push(fi * 4, fi * 4 + 1, fi * 4 + 2, fi * 4, fi * 4 + 2, fi * 4 + 3); });
    this.vao = nv(); gl.bindVertexArray(this.vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, nb()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(vd), gl.STATIC_DRAW);
    [[0, 3, 0], [1, 3, 12], [2, 3, 24], [3, 2, 36]].forEach(([l, s, o]) => { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, s, gl.FLOAT, false, 44, o); });
    const ib = nb(); gl.bindBuffer(gl.ARRAY_BUFFER, ib); gl.bufferData(gl.ARRAY_BUFFER, C.inst, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(4); gl.vertexAttribPointer(4, 4, gl.FLOAT, false, 16, 0); gl.vertexAttribDivisor(4, 1);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, nb()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(ix), gl.STATIC_DRAW);
    gl.bindVertexArray(null);
    this.pvao = nv(); gl.bindVertexArray(this.pvao); gl.bindBuffer(gl.ARRAY_BUFFER, ib); gl.enableVertexAttribArray(4); gl.vertexAttribPointer(4, 4, gl.FLOAT, false, 16, 0); gl.bindVertexArray(null);
    // the cloud's fullness, as a small 3D picture
    this.volT = nt(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_3D, this.volT); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    const vN = C.vN || C.N; gl.texImage3D(gl.TEXTURE_3D, 0, gl.RG8, vN[0], vN[1], vN[2], 0, gl.RG, gl.UNSIGNED_BYTE, C.vol);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_R, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_3D, k, v);
    // windows: for each, the opening (a mask), then the cut sides of the recess and the pane set back inside it
    const wd = [], halo = [], u0 = 0.22, u1 = 1.78, v0 = 0.36, v1 = 2.68, hx = (s) => this.hex(s).map((x) => x / 255);
    C.wins.forEach((w) => { const K = w.k, D = -0.28 * K, pt = (u, v, out) => [w.o[0] + w.t[0] * u * K + w.d[0] * out, w.o[1] + v * K, w.o[2] + w.t[2] * u * K + w.d[2] * out];
      const quad = (a, b, c2, d, col, uv) => { const q = [a, b, c2, d], t = uv || [[0, 0], [0, 0], [0, 0], [0, 0]]; for (const k of [0, 1, 2, 0, 2, 3]) wd.push(q[k][0], q[k][1], q[k][2], t[k][0], t[k][1], col[0], col[1], col[2], uv ? 1 : 0); };
      const E = w.E || 0.05, x0 = w.lit ? 0 : 0.5;
      const uc = (u0 + u1) / 2, ar = (u1 - u0) / 2, vs = v1 - ar, NS = 12, arc = []; for (let q = 0; q <= NS; q++) { const a = Math.PI * (1 - q / NS); arc.push([uc + Math.cos(a) * ar, vs + Math.sin(a) * ar]); }
      const outl = [[u0, v0], [u1, v0]].concat(arc.slice().reverse()), cen = [uc, (v0 + vs) / 2], tx = (p) => [x0 + 0.5 * (p[0] - u0) / (u1 - u0), 1 - (p[1] - v0) / (v1 - v0)];
      const tri = (a, b, c2, col, t) => { const q = [a, b, c2]; for (let k = 0; k < 3; k++) wd.push(q[k][0], q[k][1], q[k][2], t ? t[k][0] : 0, t ? t[k][1] : 0, col[0], col[1], col[2], t ? 1 : 0); };
      const face = (out, col, tex) => { for (let k = 0; k < outl.length; k++) { const a = outl[k], b = outl[(k + 1) % outl.length]; tri(pt(cen[0], cen[1], out), pt(a[0], a[1], out), pt(b[0], b[1], out), col, tex ? [tx(cen), tx(a), tx(b)] : null); } };
      face(E, [0, 0, 0]); face(E, hx('#9C3F6C'));
      quad(pt(u0, v0, E), pt(u1, v0, E), pt(u1, v0, D), pt(u0, v0, D), hx('#C0608C'));
      quad(pt(u0, v0, E), pt(u0, vs, E), pt(u0, vs, D), pt(u0, v0, D), hx('#D97098')); quad(pt(u1, v0, E), pt(u1, vs, E), pt(u1, vs, D), pt(u1, v0, D), hx('#C25D8A'));
      { const cA = hx('#D97098'), cB = hx('#A8487A'), cC = hx('#C25D8A'); for (let q = 0; q < NS; q++) { const a = arc[q], b = arc[q + 1], t = (q + 0.5) / NS, f0 = t < 0.5 ? cA : cB, f1 = t < 0.5 ? cB : cC, k = t < 0.5 ? t * 2 : t * 2 - 1, col = [0, 1, 2].map((j) => f0[j] + (f1[j] - f0[j]) * k);
        quad(pt(a[0], a[1], E), pt(b[0], b[1], E), pt(b[0], b[1], D), pt(a[0], a[1], D), col); } }
      face(D, [0, 0, 0], true);
      const m = pt(1, 1.5, E); for (const q of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) halo.push(m[0], m[1], m[2], q[0], q[1], 0, 0, 0, 0); });
    const mkv = (arr) => { const v = nv(), bf = nb(), fa = new Float32Array(arr); this.lastBuf = bf; this.lastArr = fa; gl.bindVertexArray(v); gl.bindBuffer(gl.ARRAY_BUFFER, bf); gl.bufferData(gl.ARRAY_BUFFER, fa, gl.DYNAMIC_DRAW);
      [[0, 3, 0], [1, 2, 12], [2, 4, 20]].forEach(([l, s, o]) => { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, s, gl.FLOAT, false, 36, o); }); gl.bindVertexArray(null); return v; };
    this.wvao = mkv(wd); this.wbuf = this.lastBuf; this.wd = this.lastArr; this.hvao = mkv(halo);
    { this.sv = new Float32Array(4 * 420 * 9); this.svao = nv(); gl.bindVertexArray(this.svao); this.sbuf = nb(); gl.bindBuffer(gl.ARRAY_BUFFER, this.sbuf); gl.bufferData(gl.ARRAY_BUFFER, this.sv, gl.DYNAMIC_DRAW);
      [[0, 3, 0], [1, 2, 12], [2, 4, 20]].forEach(([l, sz, of]) => { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, sz, gl.FLOAT, false, 36, of); }); gl.bindVertexArray(null);
      this.signT = nt(); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, this.signT); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, this.signArt()); gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); this.spots = null; }
    this.winT = nt(); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, this.winT); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, this.windowArt()); gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    // the cotton photo, as a relief the blocks wear; it mirrors at its edges so no seam shows
    this.cotT = nt(); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, this.cotT); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([128, 128, 128, 255])); this.cotOK = false;
    const im = new Image(); im.onload = () => { if (this.dead || this.gl !== gl) return; gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, this.cotT); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.MIRRORED_REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.MIRRORED_REPEAT); this.cotOK = true; };
    im.src = this.cottonArt();
    return true;
  }
  cottonArt() { return 'data:image/jpeg;base64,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'; }

  drawSky() {
    const cv = this.skyCv, dpr = Math.min(2, window.devicePixelRatio || 1), S = this.sky;
    if (cv.width !== PPV.w * dpr) { cv.width = PPV.w * dpr; cv.height = PPV.h * dpr; }
    const c = cv.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0);
    const g = c.createLinearGradient(0, 0, 0, PPV.h); g.addColorStop(0, this.css(S.top)); g.addColorStop(1, this.css(S.bot)); c.fillStyle = g; c.fillRect(0, 0, PPV.w, PPV.h);
    const pk = this.paintSky ? this.paintSky() : null;   // the painted-sky board draws the painting; the other one the character sky
    if (pk) { c.save(); c.setTransform(1, 0, 0, 1, 0, 0); const k2 = cv.height / pk.height, w2 = pk.width * k2; c.drawImage(pk, (cv.width - w2) / 2, 0, w2, cv.height); c.restore(); }   // the painting covers the frame, cropped at the sides on a tall phone
    else if (!this.paintSky && this.opt('asciiSky', true)) { c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(this.asciiSky(), 0, 0); c.restore(); }
    const vg = c.createRadialGradient((PPV.w / 2), (PPV.h / 2), 380, (PPV.w / 2), (PPV.h / 2), PPV.h); vg.addColorStop(0, 'rgba(10,10,50,0)'); vg.addColorStop(1, 'rgba(10,10,50,0.22)'); c.fillStyle = vg; c.fillRect(0, 0, PPV.w, PPV.h);
  }
  asciiSky() {
    const dpr = Math.min(2, window.devicePixelRatio || 1), now = performance.now() / 1000, S = this.sky;
    if (!this.asc) {
      const P = new Uint8Array(512); let sd = 1234567; const p = Array.from({ length: 256 }, (_, i) => i);
      for (let i = 255; i > 0; i--) { sd ^= sd << 13; sd ^= sd >>> 17; sd ^= sd << 5; const k = (sd >>> 0) % (i + 1); const q = p[i]; p[i] = p[k]; p[k] = q; }
      for (let i = 0; i < 512; i++) P[i] = p[i & 255];
      const fs = 7.5, cw = fs * 0.62, ch = fs * 0.98, cols = Math.ceil(1280 / cw), rows = Math.ceil(860 / ch), hs = new Float32Array(cols * rows);
      for (let i = 0; i < hs.length; i++) { sd ^= sd << 13; sd ^= sd >>> 17; sd ^= sd << 5; hs[i] = (sd >>> 0) / 4294967296; }
      this.asc = { P, fs, cw, ch, cols, rows, hs, cv: document.createElement('canvas'), at: document.createElement('canvas'), t: -9, dpr: 0 };
    }
    const A = this.asc; if (now - A.t < 0.33 && A.dpr === dpr) return A.cv; A.t = now;
    const P = A.P, n3 = (X, Y, Z) => { const xi = Math.floor(X), yi = Math.floor(Y), zi = Math.floor(Z), xf = X - xi, yf = Y - yi, zf = Z - zi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf), w = zf * zf * (3 - 2 * zf), a = xi & 255, b = yi & 255, d = zi & 255, h = (i, j, k) => P[P[P[a + i] + b + j] + d + k] / 255,
      x00 = h(0, 0, 0) + (h(1, 0, 0) - h(0, 0, 0)) * u, x10 = h(0, 1, 0) + (h(1, 1, 0) - h(0, 1, 0)) * u, x01 = h(0, 0, 1) + (h(1, 0, 1) - h(0, 0, 1)) * u, x11 = h(0, 1, 1) + (h(1, 1, 1) - h(0, 1, 1)) * u, y0 = x00 + (x10 - x00) * v, y1 = x01 + (x11 - x01) * v; return y0 + (y1 - y0) * w; };
    const fbm = (X, Y, Z) => n3(X, Y, Z) * 0.57 + n3(X * 2.1 + 7, Y * 2.1, Z * 1.3) * 0.29 + n3(X * 4.3, Y * 4.3 + 3, Z * 1.7) * 0.14;
    const RAMP = ' .:~+ox008@', DUST = ".:'+*", ALL = RAMP + DUST, gw = Math.ceil(A.cw * dpr), gh = Math.ceil(A.ch * dpr);
    // glyphs in the colour of the hour: near white by day, warm at dusk, pale at night
    const ink = S.bot.map((v, j) => Math.round(Math.min(255, (v + (255 - v) * 0.8) * (0.55 + 0.45 * S.tint[j] / Math.max(S.tint[0], S.tint[1], S.tint[2])))));
    A.at.width = gw * ALL.length; A.at.height = gh; const g = A.at.getContext('2d');
    g.font = '700 ' + (A.fs * dpr) + "px 'Space Mono', ui-monospace, monospace"; g.textBaseline = 'top'; g.fillStyle = this.css(ink);
    for (let k = 0; k < ALL.length; k++) g.fillText(ALL[k], k * gw, dpr);
    if (A.dpr !== dpr) { A.cv.width = 1280 * dpr; A.cv.height = 860 * dpr; A.dpr = dpr; }
    const x = A.cv.getContext('2d'); x.clearRect(0, 0, A.cv.width, A.cv.height);
    const GX = A.cw * dpr, GY = A.ch * dpr, SC = 258, tick = (now * 4) | 0, N = A.hs.length, dim = 1 - 0.5 * S.night, t = now;
    for (let j = 0; j < A.rows; j++) { const Y = j * A.ch + A.ch / 2;
      for (let i = 0; i < A.cols; i++) { const pi = j * A.cols + i, X = i * A.cw + A.cw / 2, h0 = A.hs[pi], hs = A.hs[(pi + tick * 7919) % N];
        let dr = fbm(X / SC - t * 0.022, Y / (SC * 0.5), t * 0.012) - 0.6; dr = Math.max(0, Math.min(1, dr / 0.13));
        let far = fbm(X / (SC * 0.55) - t * 0.011 + 9, Y / (SC * 0.28) + 5, t * 0.01) - 0.66; far = Math.max(0, Math.min(1, far / 0.12)) * 0.45;
        const v = Math.max(dr * 0.8, far);
        if (v < 0.04) {   // open sky: a few specks; at night more of them light up as stars
          if (h0 < 0.03 + 0.05 * S.night) { const tw = Math.sin(t * 1.5 + h0 * 900) > 0.6 ? 1 : 0; x.globalAlpha = Math.min(1, (0.3 + 0.35 * tw) * (1 + 1.6 * S.night)); x.drawImage(A.at, (RAMP.length + ((h0 * 997) | 0) % 3 + (tw && S.night > 0.3 ? 2 : 0)) * gw, 0, gw, gh, (i * GX) | 0, (j * GY) | 0, gw, gh); }
          continue; }
        const k = Math.max(1, Math.min(RAMP.length - 1, (Math.pow(v, 0.8) * (RAMP.length - 1) + hs * 1.5 - 0.6) | 0));
        x.globalAlpha = Math.min(1, (0.3 + 0.7 * v) * dim); x.drawImage(A.at, k * gw, 0, gw, gh, (i * GX) | 0, (j * GY) | 0, gw, gh); } }
    x.globalAlpha = 1; return A.cv;
  }

  loop() {
    cancelAnimationFrame(this.raf);
    const tick = () => { if (this.dead) return; this.raf = requestAnimationFrame(tick);
      if (!this.io && window.IntersectionObserver) { this.io = new IntersectionObserver((es) => { this.off = !es[es.length - 1].isIntersecting; }); this.io.observe(this.cv); }
      if (document.hidden || this.off || this.lost || (this.state.filmOn && performance.now() - (this.filmT || 0) > 900)) { this.lastT = undefined; return; }   // while we are inside, the cloud rests
      const n = performance.now() / 1000; if (n - (this.skyT || -9) > (this.paintSky ? 0.21 : 0.34)) { this.skyT = n; this.drawSky(); }
      this.frame(n); };
    tick();
  }
  frame(t) { { const fl = !!this.fly; if (fl !== !!this.state.flying) this.setState({ flying: fl }); }
    const gl = this.gl, C = this.C, cv = this.cv, dpr = Math.min(2, window.devicePixelRatio || 1), still = this.mq && this.mq.matches;
    if (cv.width !== PPV.w * dpr) { cv.width = PPV.w * dpr; cv.height = PPV.h * dpr; }
    const dt = this.lastT === undefined ? 0 : Math.max(0, Math.min(0.05, t - this.lastT)); this.lastT = t;
    const F = this.fly, ss = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
    if (F) { const sp = still ? 9 : (F.to < F.p ? 0.62 : 0.38) * dt; F.p += Math.max(-sp, Math.min(sp, F.to - F.p)); const e1 = ss(0, 0.32, F.p);
      this.spin = F.spin0 + (F.spinT - F.spin0) * e1; this.pitch = F.pitch0 + (0.035 - F.pitch0) * e1; this.tYaw = this.spin; this.tPitch = this.pitch;
      const ins = F.p > 0.62; if (ins !== !!this.state.inside) this.setState({ inside: ins });
      // (the room now shows through the window as we approach: see the peek below)
      if (F.p <= 0 && F.to <= 0) { this.fly = null; } }
    else { if (this.hover) this.spin += (this.tYaw - this.spin) * (1 - Math.exp(-dt * 7));
      else if (!still) { this.spin += dt * 0.18; this.tYaw = this.spin; }
      this.pitch += ((this.hover ? this.tPitch : 0.14) - this.pitch) * (1 - Math.exp(-dt * (this.hover ? 7 : 1.4))); }
    const yaw = Math.PI / 4 + this.spin, cs = Math.cos(yaw), sn = Math.sin(yaw), cp = Math.cos(this.pitch), sp = Math.sin(this.pitch);
    const rot = [cs, -sn * sp, sn * cp, 0, cp, sp, -sn, -cs * sp, cs * cp];   // the cloud's frame to the screen's: right, up, toward the viewer
    const lth = this.opt('lightDirection', 150) * Math.PI / 180, Lr = [Math.cos(lth) * 0.8, this.opt('lightHeight', 0.65), Math.sin(lth) * 0.8], ll = Math.hypot(Lr[0], Lr[1], Lr[2]), Lv = Lr.map((v) => v / ll);
    const Lw = [rot[0] * Lv[0] + rot[1] * Lv[1] + rot[2] * Lv[2], rot[3] * Lv[0] + rot[4] * Lv[1] + rot[5] * Lv[2], rot[6] * Lv[0] + rot[7] * Lv[1] + rot[8] * Lv[2]];   // the light stays put on screen; this is where that is, seen from the turning cloud
    const fp = F ? F.p : 0, Z = Math.exp(ss(0.1, 0.8, fp) * Math.log(230)), fa = ss(0.02, 0.4, fp);
    const s = this.bs * PPV.kf, kk = C.kk, bob = still ? 0 : Math.sin(t * 0.7) * 5 * (1 - fa), cen = [C.N[0] / 2, C.N[1] / 2, C.N[2] / 2], sc = [s / (PPV.w / 2) * Z, s / (PPV.h / 2) * Z], off = [0, -(8 + bob) / (PPV.h / 2)];
    if (F) { const w = C.wins[Math.min(F.i, C.wins.length - 1)], T = this.winPoint(w, 0.69, 1.52, -0.28 * w.k), x = T[0] - cen[0], y = T[1] - cen[1], z = T[2] - cen[2];   // the pane we are heading for
      off[0] = -(rot[0] * x + rot[3] * y + rot[6] * z) * sc[0] * fa; off[1] = off[1] * (1 - fa) - (rot[1] * x + rot[4] * y + rot[7] * z) * sc[1] * fa; }
    this.cam = { rot: rot, sc: sc, off: off, cen: cen, vd: [sn * cp, sp, cs * cp] };
    gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(0, 0, 0, 0); gl.clearStencil(0); gl.colorMask(true, true, true, true); gl.depthMask(true); gl.stencilMask(255);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT | gl.STENCIL_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LESS); gl.enable(gl.CULL_FACE); gl.disable(gl.BLEND); gl.disable(gl.STENCIL_TEST);
    const P = C.pts ? this.PP : this.P, U = P.U; gl.useProgram(P.p); if (C.pts) gl.uniform1f(U.uPt, s * dpr * 1.9);
    if (this.asmT0 === undefined && !this.asmHold) this.asmT0 = t; const asm = this.manual || still ? 3 : this.asmT0 === undefined ? 0 : Math.min(3, (t - this.asmT0) / 1.25); const asmV = [0, 1, -C.N[1] / 2]; { const p = asm, H = C.N[1]; if (p < 0.44) { const f = p / 0.44; asmV[0] = H * 2.6 * (1 - f * f); asmV[1] = 1 + 0.07 * f; } else if (p < 1) { const u = (p - 0.44) / 0.56; asmV[1] = 1 - 0.27 * Math.exp(-5 * u) * Math.cos(u * 11); } gl.uniform3f(U.uAsm, asmV[0], asmV[1], asmV[2]); } if (asm >= 1.05 && !this.landed) { this.landed = true; this.setState({ ft: (this.state.ft || 0) + 1 }); } const backOut = (x) => { const q = Math.max(0, Math.min(1, x)) - 1; return 1 + 2.2 * q * q * q + 1.2 * q * q; };
    gl.uniformMatrix3fv(U.uRot, false, rot); gl.uniform3fv(U.uCen, cen); gl.uniform2fv(U.uScale, sc); gl.uniform2fv(U.uOff, off);
    gl.uniform1f(U.uK, kk); gl.uniform4fv(U.uSph, C.S.flat()); gl.uniform3fv(U.uLw, Lw); gl.uniform3fv(U.uLv, Lv); gl.uniform3fv(U.uVolN, C.N);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_3D, this.volT); gl.uniform1i(U.uVol, 0);
    if (this.film && this.filmCv) { const fc = this.filmCv;   // flying in: the dark room is already there behind the glass, seen through the window's own arched opening, which grows until it is the whole view
      if (F && fp > 0.06 && !this.state.filmOn) { if (!this.state.filmPeek && F.to >= 1) { this.darkWin(F.i); this.peekFilm(); }
        if (this.state.filmPeek) { const w = C.wins[F.i], D = -0.28 * w.k, pts = [[0.42, 0.56], [1.58, 0.56]]; for (let q = 0; q <= 8; q++) { const a = Math.PI * q / 8; pts.push([1 + Math.cos(a) * 0.58, 1.9 + Math.sin(a) * 0.58]); }
          const sq = pts.map(([u, v]) => this.toScreen(this.winPoint(w, u, v, D))); let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; sq.forEach((q) => { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); });
          fc.style.clipPath = 'polygon(' + sq.map((q) => (q[0] / PPV.w * 100).toFixed(2) + '% ' + (q[1] / PPV.h * 100).toFixed(2) + '%').join(',') + ')';
          if (F.to >= 1 && ((x0 <= 0 && x1 >= PPV.w && y0 <= 0 && y1 - (x1 - x0) / 2 >= PPV.h) || fp > 0.95)) this.showFilm(); } }
      else if (this.state.filmPeek && !this.state.filmOn) { this.film.paused = true; fc.style.clipPath = 'inset(50%)'; this.setState({ filmPeek: false }); } }   // the room stays shut inside the window while its layer fades, so it never flashes up full size
    const wp = new Float32Array(36), wdr = new Float32Array(27); const dk = 0; C.wins.forEach((w, i) => { wp.set([w.c[0], w.c[1], w.c[2], w.lit ? (F && i === F.i ? 1 - dk : 1) : 0], i * 4); wdr.set(w.d, i * 3); });
    gl.uniform4fv(U.uWinP, wp); gl.uniform3fv(U.uWinD, wdr);
    gl.uniform3fv(U.uLo, this.col('cloudShadow', '#CF5585')); gl.uniform3fv(U.uMid, this.col('cloudMid', '#F2A2C0')); gl.uniform3fv(U.uHi, this.col('cloudLight', '#FFEAF1'));
    gl.uniform1f(U.uContrast, this.opt('shadeContrast', 1.35)); gl.uniform1f(U.uBright, this.opt('brightness', -0.08)); gl.uniform1f(U.uBevel, this.opt('softness', 0.55)); gl.uniform1f(U.uFacet, this.opt('blockiness', 0.24));
    gl.uniform1f(U.uGrain, this.opt('fuzz', 0.25)); gl.uniform1f(U.uCotAmt, this.cotOK ? this.opt('cotton', 1) : 0); gl.uniform1i(U.uMat, this.state.mat || 0); gl.uniform1f(U.uCotScale, this.opt('cottonSize', 7));
    gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, this.cotT); gl.uniform1i(U.uCot, 2); gl.uniform1f(U.uShadow, this.opt('shadowDepth', 0.65)); gl.uniform1f(U.uGlow, this.opt('windowGlow', 0.3));
    if (C.pts) { gl.bindVertexArray(this.pvao); gl.drawArrays(gl.POINTS, 0, C.n); } else { gl.bindVertexArray(this.vao); gl.drawElementsInstanced(gl.TRIANGLES, 36, gl.UNSIGNED_SHORT, 0, C.n); }
    // windows
    const P2 = this.P2, U2 = P2.U, Vd = [sn * cp, sp, cs * cp]; gl.useProgram(P2.p);
    gl.uniformMatrix3fv(U2.uRot, false, rot); gl.uniform3fv(U2.uCen, cen); gl.uniform2fv(U2.uScale, sc); gl.uniform2fv(U2.uOff, off); gl.uniform1f(U2.uHalo, 0); gl.uniform1f(U2.uK, kk);
    gl.activeTexture(gl.TEXTURE1); gl.uniform1i(U2.uTex, 1);
    gl.uniform4f(U2.uPop, 0, 0, 0, 1); gl.uniform3f(U2.uAsm, asmV[0], asmV[1], asmV[2]);
    if (asm >= 1.02 && this.svao && !C.pts) { this.signVerts(C, Vd, kk * PPV.sk, [0, 1, 2, 3].map((i) => backOut((asm - 1.05 - 0.13 * i) / 0.34))); gl.disable(gl.CULL_FACE); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LESS); gl.depthMask(true); gl.bindTexture(gl.TEXTURE_2D, this.signT);
      gl.bindVertexArray(this.svao); gl.bindBuffer(gl.ARRAY_BUFFER, this.sbuf); gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.sv);
      const dkv = still ? 0 : Math.max(0, 0.05 + 0.04 * Math.sin(t * 9.0) + (Math.sin(t * 37.0) > 0.985 ? 0.3 : 0)); gl.uniform1f(U2.uDk, 0); gl.uniform1f(U2.uMono, 0); gl.drawArrays(gl.TRIANGLES, 0, this.snP);   // poles
      gl.uniform1f(U2.uDk, dkv * 0.35); gl.drawArrays(gl.TRIANGLES, this.snP, this.sn - this.snP); gl.uniform1f(U2.uDk, 0); } else this.signRects = null;
    gl.bindTexture(gl.TEXTURE_2D, this.winT);
    gl.disable(gl.CULL_FACE); gl.enable(gl.STENCIL_TEST); gl.depthFunc(gl.LEQUAL); gl.depthMask(false); gl.bindVertexArray(this.wvao);
    C.wins.forEach((w, i) => { const gw = 1; if ( w.d[0] * Vd[0] + w.d[2] * Vd[2] < 0.08) return; gl.uniform4f(U2.uPop, w.c[0], w.c[1], w.c[2], gw); gl.uniform1f(U2.uDk, F && i === F.i ? dk : 0);
      gl.enable(gl.DEPTH_TEST); gl.colorMask(false, false, false, false); gl.stencilFunc(gl.ALWAYS, i + 1, 255); gl.stencilOp(gl.KEEP, gl.KEEP, gl.REPLACE); gl.drawArrays(gl.TRIANGLES, i * 225, 45);
      gl.disable(gl.DEPTH_TEST); gl.colorMask(true, true, true, true); gl.stencilFunc(gl.EQUAL, i + 1, 255); gl.stencilOp(gl.KEEP, gl.KEEP, gl.KEEP); gl.drawArrays(gl.TRIANGLES, i * 225 + 45, 180); });
    // a soft halo in front of each lit window that faces us
    gl.uniform4f(U2.uPop, 0, 0, 0, 1); gl.disable(gl.STENCIL_TEST); gl.enable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.uniform1f(U2.uHalo, 6.3 * kk); gl.bindVertexArray(this.hvao);
    C.wins.forEach((w, i) => { const f = Math.max(0, Math.min(1, (w.d[0] * Vd[0] + w.d[2] * Vd[2] - 0.25) / 0.5)) * 0.8 * this.opt('windowGlow', 0.3) * (F && i === F.i ? 1 - dk : 1); if (asm < 1.0 || !w.lit || f <= 0) return; gl.uniform1f(U2.uAmt, f * Math.min(1, (asm - 1.0) / 0.4)); gl.drawArrays(gl.TRIANGLES, i * 6, 6); });
    gl.disable(gl.BLEND); gl.depthMask(true); gl.bindVertexArray(null);
  }

  renderVals() {
    return {
      hint: this.state.nogl ? 'This board needs WebGL, which this browser has turned off' : this.state.busy ? 'building the cloud…' : this.state.inside ? '' : 'drag to turn the cloud · click a window, or scroll down once, to go inside',
      ctl: this.state.inside ? 'none' : 'block', hintCol: this.state.inside ? '#8A7F92' : '#FFFFFF', hintSh: this.state.inside ? 'none' : '1px 1px 0 #12365A',
      setCanvas: (el) => { if (el) this.cv = el; }, setSky: (el) => { if (el) this.skyCv = el; },
      onDown: (e) => { if (!this.cv) return; const r = this.cv.getBoundingClientRect(); this.tap = { x: e.clientX, y: e.clientY, r: r }; if (this.fly) return; this.drag = { x: e.clientX, y: e.clientY, w: r.width, h: r.height, spin: this.spin || 0, pitch: this.pitch || 0.14 }; this.hover = true; this.tYaw = this.drag.spin; this.tPitch = this.drag.pitch; try { e.currentTarget.setPointerCapture(e.pointerId); } catch (err) {} this.setState({ grab: true }); },
      onMove: (e) => { if (this.fly && this.cv) { const r = this.cv.getBoundingClientRect(); this.look = [((e.clientX - r.left) / r.width - 0.5) * 2, -((e.clientY - r.top) / r.height - 0.5) * 2]; } const d = this.drag; if (!d) return; this.tYaw = d.spin - (e.clientX - d.x) / d.w * Math.PI * 1.1; this.tPitch = Math.max(0.02, Math.min(0.47, d.pitch + (e.clientY - d.y) / d.h * 0.8)); },
      onUp: (e) => { const tp = this.tap; this.tap = null; this.drag = null; this.hover = false; this.setState({ grab: false });
        if (tp && e && Math.hypot(e.clientX - tp.x, e.clientY - tp.y) < 6) {   // a click, not a drag
          if (this.fly) this.fly.to = this.fly.to > 0.5 ? 0 : 1; else { const qx = (e.clientX - tp.r.left) / tp.r.width * PPV.w, qy = (e.clientY - tp.r.top) / tp.r.height * PPV.h, sg = this.signAt(qx, qy); if (sg >= 0) this.signGo(sg); else this.enter(this.windowAt(qx, qy), 1); } } },
      matLabel: 'Texture ' + ((this.state.mat || 0) + 1) + ' of 14: ' + ['Cotton', 'Marshmallow', 'Glossy candy', 'Jelly', 'Felt', 'Knit', 'Pearl', 'Sugar', 'Clay', 'Pixel art', 'Plush fur', 'Rose gold', 'Pearly white', 'Light pink pearl'][this.state.mat || 0] + ' ▸',
      cycleMat: () => this.setState({ mat: ((this.state.mat || 0) + 1) % 14 }),
      menuLabel: (this.state.menu ? '▾ ' : '▸ ') + 'Controls', menuOpen: this.state.menu ? 'true' : 'false', menuDisp: this.state.menu ? 'block' : 'none', toggleMenu: () => this.setState({ menu: !this.state.menu }),
      matName: ((this.state.mat || 0) + 1) + ' of 14 · ' + ['Cotton', 'Marshmallow', 'Glossy candy', 'Jelly', 'Felt', 'Knit', 'Pearl', 'Sugar', 'Clay', 'Pixel art', 'Plush fur', 'Rose gold', 'Pearly white', 'Light pink pearl'][this.state.mat || 0],
      matPrev: () => this.setState({ mat: ((this.state.mat || 0) + 13) % 14 }),
      fz: this.state.fz, fzLabel: 'Background fuzz: ' + this.state.fz, fzKnob: Math.round(this.state.fz / 10 * 188) + 'px', fzPx: this.state.fz + 'px', fzScale: (1 + this.state.fz * 0.006).toFixed(3),
      setFzTrack: (el) => { if (el) this.fzTrack = el; }, fzDown: () => this.setFz(this.state.fz - 0.5), fzUp: () => this.setFz(this.state.fz + 0.5),
      fzStart: (e) => { this.fzDrag = true; try { e.currentTarget.setPointerCapture(e.pointerId); } catch (err) {} this.fzFromPointer(e); }, fzMove: (e) => { if (this.fzDrag) this.fzFromPointer(e); }, fzEnd: () => { this.fzDrag = false; },
      fzKey: (e) => { if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') { e.preventDefault(); this.setFz(this.state.fz - 0.5); } else if (e.key === 'ArrowRight' || e.key === 'ArrowUp') { e.preventDefault(); this.setFz(this.state.fz + 0.5); } },
      ov: this.state.ovA, ovLabel: 'Overlay opacity: ' + this.state.ovA + '%', ovKnob: Math.round(this.state.ovA / 100 * 188) + 'px', ovCol: this.state.ovC, ovOp: (this.state.ovA / 100).toFixed(2),
      setOvTrack: (el) => { if (el) this.ovTrack = el; }, ovDown: () => this.setOv(this.state.ovA - 5), ovUp: () => this.setOv(this.state.ovA + 5),
      ovStart: (e) => { this.ovDrag = true; try { e.currentTarget.setPointerCapture(e.pointerId); } catch (err) {} this.ovFromPointer(e); }, ovMove: (e) => { if (this.ovDrag) this.ovFromPointer(e); }, ovEnd: () => { this.ovDrag = false; },
      ovKey: (e) => { if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') { e.preventDefault(); this.setOv(this.state.ovA - 5); } else if (e.key === 'ArrowRight' || e.key === 'ArrowUp') { e.preventDefault(); this.setOv(this.state.ovA + 5); } },
      ovName: 'Overlay colour: ' + ({ '#FFFFFF': 'White', '#FFF1DC': 'Cream', '#FFC9DD': 'Light pink', '#F0689E': 'Pink', '#FF9A7B': 'Peach', '#C9B6F2': 'Lilac', '#6A4FB0': 'Violet', '#1E2A5E': 'Navy', '#6FB8F5': 'Sky blue', '#000000': 'Black' })[this.state.ovC],
      swatches: [['#FFFFFF', 'White'], ['#FFF1DC', 'Cream'], ['#FFC9DD', 'Light pink'], ['#F0689E', 'Pink'], ['#FF9A7B', 'Peach'], ['#C9B6F2', 'Lilac'], ['#6A4FB0', 'Violet'], ['#1E2A5E', 'Navy'], ['#6FB8F5', 'Sky blue'], ['#000000', 'Black']].map(([c, nm]) => ({ bg: c, name: nm + ' overlay', on: this.state.ovC === c ? 'true' : 'false', bd: this.state.ovC === c ? '4px solid #FFD23F' : '2px solid #FFFFFF', pick: () => this.setState({ ovC: c, ovA: this.state.ovA || 30 }) })),
      bs: this.state.bs, bsLabel: 'Block size: ' + this.state.bs + ' px', bsKnob: Math.round((this.state.bs - 1) / 23 * 188) + 'px',
      setBsTrack: (el) => { if (el) this.track = el; }, bsDown: () => this.setBs(this.state.bs - 1), bsUp: () => this.setBs(this.state.bs + 1),
      bsStart: (e) => { this.bsDrag = true; try { e.currentTarget.setPointerCapture(e.pointerId); } catch (err) {} this.bsFromPointer(e); }, bsMove: (e) => { if (this.bsDrag) this.bsFromPointer(e); }, bsEnd: () => { this.bsDrag = false; },
      bsKey: (e) => { if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') { e.preventDefault(); this.setBs(this.state.bs - 1); } else if (e.key === 'ArrowRight' || e.key === 'ArrowUp') { e.preventDefault(); this.setBs(this.state.bs + 1); } },
      ppZ: this.state.filmOn || this.state.flying || this.state.inside || this.fly ? '70' : '1',
      clip: !this.landed || this.state.flying || this.state.inside || this.fly || this.state.filmOn ? 'none' : (PPV.mob ? 'inset(72px 0 104px 0)' : 'inset(64px 150px 84px 150px)'),
      cursor: this.state.grab ? 'grabbing' : 'grab',
      // the old-school pointer: the real one is hidden over the board and this arrow follows it
      setRoot: (el) => { if (el) this.root = el; }, setCur: (el) => { if (el) this.curEl = el; },
      rootMove: (e) => { if (!this.root || !this.curEl) return; const r = this.root.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * PPV.w, y = (e.clientY - r.top) / r.height * PPV.h; this.curEl.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px)'; this.curEl.style.opacity = '1'; },
      rootLeave: () => { if (this.curEl) this.curEl.style.opacity = '0'; },
      // the dock: the site's menu, and the board's controls
      ctlFlex: this.state.inside || this.state.filmOn ? 'none' : 'flex', menuLbl: this.state.menu ? 'Controls ▾' : 'Controls ▸',
      // the world behind the windows
      setFilm: (el) => { if (el) this.filmCv = el; }, filmOp: this.state.filmOn || this.state.filmPeek ? '1' : '0', filmPE: this.state.filmOn ? 'auto' : 'none', hintDisp: this.state.filmOn ? 'none' : 'block',
      ...(() => { const f = this.film, v = f ? f.renderVals() : null, no = () => {}; return { fDown: v ? v.onDown : no, fMove: v ? v.onMove : no, fUp: v ? v.onUp : no, fKey: v ? v.onKey : no, fCursor: v ? v.cursor : 'default', fNote: v ? v.note : '', fRoomDisp: v ? v.roomDisp : 'none', fPageDisp: v ? v.pageDisp : 'none', fRoomFlex: v ? v.roomFlex : 'none', fThumbs: v ? v.thumbs : [], fOpts: v ? v.opts : [], fClose: v ? v.close : no, fPrev: v ? v.prev : no, fNext: v ? v.next : no, fFilters: v ? v.filters : [], fSorts: v ? v.sorts : [], fFltLbl: v ? v.fltLbl : '', fSrtLbl: v ? v.srtLbl : '', fFltDisp: v ? v.fltDisp : 'none', fSrtDisp: v ? v.srtDisp : 'none', fFltOpen: v ? v.fltOpen : 'false', fSrtOpen: v ? v.srtOpen : 'false', fFltTog: v ? v.fltTog : no, fSrtTog: v ? v.srtTog : no, fCount: v ? v.count : '', fBack: () => this.leaveFilm() }; })()
    };
  }
}

  var PROPS = {"cloudLight": "#FFEAF1", "cloudMid": "#F2A2C0", "cloudShadow": "#CF5585", "softness": 0.55, "cotton": 1, "cottonSize": 7, "fuzz": 0.25, "blockiness": 0.24, "shadowDepth": 0.65, "shadeContrast": 1.35, "brightness": -0.08, "lightDirection": 150, "lightHeight": 0.65, "windowGlow": 0.3, "asciiSky": false, "$preview": null};
  var CSS = "\n@media (min-width:701px){.ppMenuM{display:none!important}}\n\n\n\n.dk{position:relative;width:54px;height:54px;padding:0;border:0;border-radius:14px;background:transparent;transition:transform .16s ease-out;transform-origin:50% 100%}\n.dk:hover,.dk:focus-visible{transform:scale(1.36) translateY(-3px);outline:none}\n.dk:hover + .dk,.dk:has(+ .dk:hover){transform:scale(1.14)}\n.dk .ic{display:flex;align-items:center;justify-content:center;width:54px;height:54px;border-radius:14px;box-shadow:inset 0 1px 0 rgba(255,255,255,0.55),0 3px 8px rgba(40,20,60,0.35)}\n.dk .tip{position:absolute;left:50%;bottom:66px;transform:translateX(-50%);padding:4px 9px;border-radius:7px;background:rgba(30,22,40,0.86);color:#FFFFFF;font:700 11px 'Space Mono',monospace;white-space:nowrap;opacity:0;transition:opacity .12s;pointer-events:none}\n.dk:hover .tip,.dk:focus-visible .tip{opacity:1}\n.dk .dot{position:absolute;left:50%;bottom:-7px;width:5px;height:5px;margin-left:-2.5px;border-radius:50%;background:#FFFFFF}\n@media (prefers-reduced-motion: reduce){.dk{transition:none}}\n";
  var TEMPLATE = "\n<div class=\"pp\" ref=\"{{setRoot}}\" onPointerMove=\"{{rootMove}}\" onPointerLeave=\"{{rootLeave}}\" style=\"position:fixed;inset:0;z-index:{{ppZ}};overflow:hidden;pointer-events:none;font-family:'Space Mono',monospace;color:#FFFFFF\">\n<canvas ref=\"{{setSky}}\" aria-hidden=\"true\" style=\"display:none\"><\/canvas>\n<canvas ref=\"{{setCanvas}}\" onPointerDown=\"{{onDown}}\" onPointerMove=\"{{onMove}}\" onPointerUp=\"{{onUp}}\" onPointerCancel=\"{{onUp}}\" role=\"img\" aria-label=\"A pink cloud built from soft 3D blocks, with lit windows, slowly turning\" style=\"position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none;pointer-events:auto;clip-path:{{clip}};cursor:{{cursor}}\"><\/canvas>\n<div style=\"display:none;position:absolute;left:16px;bottom:16px;flex-direction:column-reverse;align-items:flex-start;gap:8px;font-size:12px;font-weight:700;color:#FFFFFF\">\n<button onClick=\"{{toggleMenu}}\" aria-expanded=\"{{menuOpen}}\" style=\"padding:8px 12px;border:1px solid rgba(255,255,255,0.7);border-radius:9px;background:rgba(30,22,40,0.6);color:#FFFFFF;font:700 12px 'Space Mono',monospace\">{{menuLbl}}<\/button>\n<div style=\"display:{{menuDisp}};padding:14px;background:rgba(47,110,158,0.94);border:2px solid #FFFFFF;width:306px\">\n<div>Texture: {{matName}}<\/div>\n<div style=\"display:flex;gap:6px;margin-top:6px\">\n<button onClick=\"{{matPrev}}\" aria-label=\"Previous texture\" style=\"font-family:'Space Mono',monospace;font-size:16px;font-weight:700;width:44px;height:44px;border:2px solid #FFFFFF;border-radius:0;cursor:pointer;background:#2F6E9E;color:#FFFFFF;flex:none\">&#9666;<\/button>\n<button onClick=\"{{cycleMat}}\" aria-label=\"Next texture\" style=\"font-family:'Space Mono',monospace;font-size:16px;font-weight:700;width:44px;height:44px;border:2px solid #FFFFFF;border-radius:0;cursor:pointer;background:#2F6E9E;color:#FFFFFF;flex:none\">&#9656;<\/button>\n<\/div>\n<div style=\"margin-top:14px\">{{bsLabel}}<\/div>\n<div style=\"display:flex;align-items:center;gap:6px;margin-top:6px\">\n<button onClick=\"{{bsDown}}\" aria-label=\"Smaller blocks\" style=\"font-family:'Space Mono',monospace;font-size:16px;font-weight:700;width:44px;height:44px;border:2px solid #FFFFFF;border-radius:0;cursor:pointer;background:#2F6E9E;color:#FFFFFF;flex:none\">&minus;<\/button>\n<div ref=\"{{setBsTrack}}\" onPointerDown=\"{{bsStart}}\" onPointerMove=\"{{bsMove}}\" onPointerUp=\"{{bsEnd}}\" onPointerCancel=\"{{bsEnd}}\" onKeyDown=\"{{bsKey}}\" tabindex=\"0\" role=\"slider\" aria-label=\"Block size in pixels\" aria-valuemin=\"1\" aria-valuemax=\"24\" aria-valuenow=\"{{bs}}\" style=\"position:relative;width:200px;height:44px;touch-action:none;cursor:pointer;flex:none\">\n<div style=\"position:absolute;left:6px;right:6px;top:20px;height:4px;background:rgba(255,255,255,0.45)\"><\/div>\n<div style=\"position:absolute;top:10px;width:12px;height:24px;background:#FFFFFF;left:{{bsKnob}}\"><\/div>\n<\/div>\n<button onClick=\"{{bsUp}}\" aria-label=\"Bigger blocks\" style=\"font-family:'Space Mono',monospace;font-size:16px;font-weight:700;width:44px;height:44px;border:2px solid #FFFFFF;border-radius:0;cursor:pointer;background:#2F6E9E;color:#FFFFFF;flex:none\">+<\/button>\n<\/div>\n<div style=\"margin-top:14px\">{{fzLabel}}<\/div>\n<div style=\"display:flex;align-items:center;gap:6px;margin-top:6px\">\n<button onClick=\"{{fzDown}}\" aria-label=\"Less fuzz\" style=\"font-family:'Space Mono',monospace;font-size:16px;font-weight:700;width:44px;height:44px;border:2px solid #FFFFFF;border-radius:0;cursor:pointer;background:#2F6E9E;color:#FFFFFF;flex:none\">&minus;<\/button>\n<div ref=\"{{setFzTrack}}\" onPointerDown=\"{{fzStart}}\" onPointerMove=\"{{fzMove}}\" onPointerUp=\"{{fzEnd}}\" onPointerCancel=\"{{fzEnd}}\" onKeyDown=\"{{fzKey}}\" tabindex=\"0\" role=\"slider\" aria-label=\"Background fuzz\" aria-valuemin=\"0\" aria-valuemax=\"10\" aria-valuenow=\"{{fz}}\" style=\"position:relative;width:200px;height:44px;touch-action:none;cursor:pointer;flex:none\">\n<div style=\"position:absolute;left:6px;right:6px;top:20px;height:4px;background:rgba(255,255,255,0.45)\"><\/div>\n<div style=\"position:absolute;top:10px;width:12px;height:24px;background:#FFFFFF;left:{{fzKnob}}\"><\/div>\n<\/div>\n<button onClick=\"{{fzUp}}\" aria-label=\"More fuzz\" style=\"font-family:'Space Mono',monospace;font-size:16px;font-weight:700;width:44px;height:44px;border:2px solid #FFFFFF;border-radius:0;cursor:pointer;background:#2F6E9E;color:#FFFFFF;flex:none\">+<\/button>\n<\/div>\n<div style=\"margin-top:14px\">{{ovLabel}}<\/div>\n<div style=\"display:flex;align-items:center;gap:6px;margin-top:6px\">\n<button onClick=\"{{ovDown}}\" aria-label=\"Less overlay\" style=\"font-family:'Space Mono',monospace;font-size:16px;font-weight:700;width:44px;height:44px;border:2px solid #FFFFFF;border-radius:0;cursor:pointer;background:#2F6E9E;color:#FFFFFF;flex:none\">&minus;<\/button>\n<div ref=\"{{setOvTrack}}\" onPointerDown=\"{{ovStart}}\" onPointerMove=\"{{ovMove}}\" onPointerUp=\"{{ovEnd}}\" onPointerCancel=\"{{ovEnd}}\" onKeyDown=\"{{ovKey}}\" tabindex=\"0\" role=\"slider\" aria-label=\"Overlay opacity in percent\" aria-valuemin=\"0\" aria-valuemax=\"100\" aria-valuenow=\"{{ov}}\" style=\"position:relative;width:200px;height:44px;touch-action:none;cursor:pointer;flex:none\">\n<div style=\"position:absolute;left:6px;right:6px;top:20px;height:4px;background:rgba(255,255,255,0.45)\"><\/div>\n<div style=\"position:absolute;top:10px;width:12px;height:24px;background:#FFFFFF;left:{{ovKnob}}\"><\/div>\n<\/div>\n<button onClick=\"{{ovUp}}\" aria-label=\"More overlay\" style=\"font-family:'Space Mono',monospace;font-size:16px;font-weight:700;width:44px;height:44px;border:2px solid #FFFFFF;border-radius:0;cursor:pointer;background:#2F6E9E;color:#FFFFFF;flex:none\">+<\/button>\n<\/div>\n<div style=\"margin-top:14px\">{{ovName}}<\/div>\n<div style=\"display:flex;gap:6px;flex-wrap:wrap;margin-top:6px\">\n<sc-for list=\"{{swatches}}\" as=\"w\" hint-placeholder-count=\"10\">\n<button onClick=\"{{w.pick}}\" aria-label=\"{{w.name}}\" aria-pressed=\"{{w.on}}\" style=\"width:44px;height:44px;border:{{w.bd}};border-radius:0;cursor:pointer;background:{{w.bg}};flex:none\"><\/button>\n<\/sc-for>\n<\/div>\n<\/div>\n<\/div>\n<div style=\"position:absolute;inset:0;opacity:{{filmOp}};pointer-events:{{filmPE}};transition:opacity 0.45s\">\n<canvas ref=\"{{setFilm}}\" tabindex=\"0\" onKeyDown=\"{{fKey}}\" onPointerDown=\"{{fDown}}\" onPointerMove=\"{{fMove}}\" onPointerUp=\"{{fUp}}\" onPointerCancel=\"{{fUp}}\" role=\"img\" aria-label=\"Behind the window: a long dark room. Near its far wall, eight pieces at a time hang in the air as holograms.\" style=\"position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none;outline:none;cursor:{{fCursor}}\"><\/canvas>\n<div class=\"ppMenuM\" style=\"display:{{fRoomFlex}};position:absolute;right:16px;top:16px;gap:8px;align-items:flex-start\">\n<div style=\"align-self:center;font-size:11px;font-weight:700;letter-spacing:0.06em;color:#E8578F;margin-right:6px\">{{fCount}}<\/div>\n<div style=\"position:relative\"><button onClick=\"{{fFltTog}}\" aria-expanded=\"{{fFltOpen}}\" style=\"font-family:'Space Mono',monospace;font-size:11px;font-weight:700;letter-spacing:0.06em;min-height:44px;padding:0 12px;border-radius:0;cursor:pointer;background:rgba(12,12,14,0.6);color:#E8578F;border:1px solid rgba(232,87,143,0.75)\">{{fFltLbl}}<\/button>\n<div style=\"display:{{fFltDisp}};position:absolute;right:0;top:50px;flex-direction:column;min-width:190px;border:1px solid rgba(232,87,143,0.75)\"><sc-for list=\"{{fFilters}}\" as=\"q\" hint-placeholder-count=\"6\"><button onClick=\"{{q.pick}}\" aria-pressed=\"{{q.on}}\" style=\"font-family:'Space Mono',monospace;font-size:11px;font-weight:700;letter-spacing:0.06em;min-height:44px;padding:0 12px;border-radius:0;cursor:pointer;text-align:left;border:0;background:{{q.bg}};color:{{q.fg}}\">{{q.label}}<\/button><\/sc-for><\/div><\/div>\n<div style=\"position:relative\"><button onClick=\"{{fSrtTog}}\" aria-expanded=\"{{fSrtOpen}}\" style=\"font-family:'Space Mono',monospace;font-size:11px;font-weight:700;letter-spacing:0.06em;min-height:44px;padding:0 12px;border-radius:0;cursor:pointer;background:rgba(12,12,14,0.6);color:#E8578F;border:1px solid rgba(232,87,143,0.75)\">{{fSrtLbl}}<\/button>\n<div style=\"display:{{fSrtDisp}};position:absolute;right:0;top:50px;flex-direction:column;min-width:210px;border:1px solid rgba(232,87,143,0.75)\"><sc-for list=\"{{fSorts}}\" as=\"q\" hint-placeholder-count=\"4\"><button onClick=\"{{q.pick}}\" aria-pressed=\"{{q.on}}\" style=\"font-family:'Space Mono',monospace;font-size:11px;font-weight:700;letter-spacing:0.06em;min-height:44px;padding:0 12px;border-radius:0;cursor:pointer;text-align:left;border:0;background:{{q.bg}};color:{{q.fg}}\">{{q.label}}<\/button><\/sc-for><\/div><\/div>\n<\/div>\n<button onClick=\"{{fClose}}\" style=\"display:{{fRoomDisp}};position:absolute;right:8px;bottom:8px;width:1px;height:1px;padding:0;border:0;overflow:hidden;clip-path:inset(50%);background:transparent;color:transparent\">Exit the shop<\/button>\n<div style=\"display:{{fRoomFlex}};position:absolute;left:0;right:0;bottom:20px;justify-content:center;gap:6px\">\n<button onClick=\"{{fPrev}}\" aria-label=\"Previous eight\" style=\"font-family:'Space Mono',monospace;font-size:11px;font-weight:700;letter-spacing:0.12em;min-height:44px;min-width:44px;padding:0 12px;border-radius:0;cursor:pointer;background:transparent;color:#E8578F;border:1px solid rgba(232,87,143,0.75)\">&larr;<\/button>\n<sc-for list=\"{{fThumbs}}\" as=\"t\" hint-placeholder-count=\"4\">\n<button onClick=\"{{t.pick}}\" aria-pressed=\"{{t.on}}\" style=\"font-family:'Space Mono',monospace;font-size:11px;font-weight:700;letter-spacing:0.12em;min-height:44px;min-width:44px;padding:0 12px;border-radius:0;cursor:pointer;background:transparent;color:#E8578F;border:1px solid rgba(232,87,143,0.75);background:{{t.bg}};color:{{t.fg}}\">{{t.label}}<\/button>\n<\/sc-for>\n<button onClick=\"{{fNext}}\" aria-label=\"Next eight\" style=\"font-family:'Space Mono',monospace;font-size:11px;font-weight:700;letter-spacing:0.12em;min-height:44px;min-width:44px;padding:0 12px;border-radius:0;cursor:pointer;background:transparent;color:#E8578F;border:1px solid rgba(232,87,143,0.75)\">&rarr;<\/button>\n<\/div>\n<\/div>\n<\/div>\n";

  // the engine's own cloud steps aside: the block cloud takes its place, and its windows and "scroll up" lead into the room
  var comp = new Component(PROPS), host = document.createElement('div'); host.id = 'ppBlock';
  function start() {
    if (start.done) return; start.done = true;
    var st = document.createElement('style'); st.textContent = CSS + '#ppLoad{display:none!important}#menuBtn{display:none!important}'; document.head.appendChild(st);
    document.body.appendChild(host); PPRT.mount(comp, TEMPLATE, host); comp.componentDidMount();
    window.__ppBlock = comp;
    window.ppShowDark = function () { if (!comp.fly && !comp.state.busy && !comp.state.filmOn && comp.C) comp.enter(comp.bestWindow(), 1); };
    window.ppEnterWindow = function () { window.ppShowDark(); };
    (function keep() { requestAnimationFrame(keep); var sf = window.__ppSoft; if (sf && sf.__ppN !== sf.children.length) { sf.__ppN = sf.children.length; sf.traverse(function (o) { o.layers.set(1); }); } })();
    addEventListener('resize', function () { PPV.size(); PPRT.schedule(); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
