/* card V5.0 —— 照片层：自由拼贴 / 晾照片
   照片和「文字贴」画在纸面上的两块画布里：文字后面（#lyBack）和文字前面（#lyFront）。
   坐标都是纸面像素（FORMATS 的 w × h），与正文排版无关；照片层只放在第一页。
   边框画法与 V4 照片拼贴相同（photo-frames.js），晾照片的绳子和木夹也照搬 V4。
   这个文件在 app.js 之前载入，只定义函数；用到 app.js 里的 cur / layout / toast 等都在运行时。 */
'use strict';
const CardLayer = (function () {
  const PF = window.PhotoFrames;
  const FRAME_KEYS = PF.KEYS;
  const LINE_MAX = 10, MAX_ITEMS = 120, MAX_PHOTOS = 60;
  const LS_PAT = [1, .86, 1.12, .92, 1.06, .88, 1.15, .95, 1.02, .9];
  const FR_PAT = ['polaroid', 'white', 'torn', 'film', 'polaroid', 'white', 'none', 'torn', 'polaroid', 'white'];
  const ROPES = [['silver', '银色金属绳'], ['jute', '麻绳'], ['dark', '深色细绳']];
  const imgs = new Map();
  let sel = null, hist = [], hi = -1, histDoc = null, drag = null, nudgeT = 0, raf = 0, SC = 1;

  /* ---------- 状态 ---------- */
  const ly = () => cur.layer;
  const dims = () => { const F = FORMATS[cur.s.format] || FORMATS.a4; return { w: F.w, h: F.h }; };
  const W = () => dims().w, H = () => dims().h;
  const B = () => Math.min(W(), H());
  const num = (v, a, b) => typeof v === 'number' && isFinite(v) && v >= a && v <= b;
  const nid = p => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  function blank() { return { mode: 'free', sag: 12, rope: 'silver', items: [], bg: null, W: 0, H: 0 }; }
  function norm(l) {
    const o = Object.assign(blank(), l && typeof l === 'object' ? l : {});
    if (!['free', 'line'].includes(o.mode)) o.mode = 'free';
    if (!num(o.sag, 4, 60)) o.sag = 12;
    if (!ROPES.some(r => r[0] === o.rope)) o.rope = 'silver';
    o.items = (Array.isArray(o.items) ? o.items : []).filter(i => i && (i.type === 'photo' || i.type === 'text') && num(i.x, -1e5, 1e5) && num(i.y, -1e5, 1e5)).map(i => {
      if (!num(i.rot, -360, 360)) i.rot = 0;
      if (i.front === undefined) i.front = true;
      if (!i.id) i.id = nid(i.type === 'photo' ? 'p' : 't');
      if (i.type === 'photo') {
        if (!FRAME_KEYS.includes(i.frame)) i.frame = 'none';
        if (!num(i.seed, 0, 4294967295)) i.seed = Math.floor(Math.random() * 1e9);
        if (!num(i.lsize, .5, 1.6)) i.lsize = 1; if (!num(i.rotOff, -30, 30)) i.rotOff = 0; if (!num(i.clipPos, -.4, .4)) i.clipPos = 0;
        if (!num(i.slot, 0, 1e7)) i.slot = 0;
      } else {
        if (typeof i.text !== 'string') i.text = '';
        if (!num(i.size, 4, 1000)) i.size = 40;
        if (!/^#[0-9a-f]{6}$/i.test(i.color || '')) i.color = '#2d2a26';
        if (!['left', 'center', 'right'].includes(i.align)) i.align = 'center';
        if (!fontById(i.font) || fontById(i.font).id !== i.font) i.font = 'serif';
      }
      return i;
    });
    if (o.bg && !(o.bg.img && num(o.bg.scale, 1, 3) && num(o.bg.ox, -1, 1) && num(o.bg.oy, -1, 1))) o.bg = null;
    return o;
  }
  /** 换了尺寸：位置按比例挪，大小按较小的那个比例缩放 */
  function fitDims() {
    const l = ly(), { w, h } = dims();
    if (!l.W || !l.H) { l.W = w; l.H = h; return; }
    if (l.W === w && l.H === h) return;
    const kx = w / l.W, ky = h / l.H, k = Math.min(kx, ky);
    for (const it of l.items) { it.x *= kx; it.y *= ky; if (it.type === 'photo') { it.w *= k; it.h *= k; } else it.size = Math.max(6, Math.round(it.size * k)); }
    l.W = w; l.H = h;
  }
  const photos = () => ly().items.filter(i => i.type === 'photo');
  const isLine = () => ly().mode === 'line';
  const fixed = it => isLine() && it.type === 'photo';
  const cur1 = () => ly().items.find(i => i.id === sel);

  /* ---------- 图片 ---------- */
  function img(id) {
    let im = imgs.get(id);
    const rec = PH.get(id);
    if (!im || (rec && im.dataset.src !== String(rec.src.length))) {
      im = new Image();
      if (rec) { im.dataset.src = String(rec.src.length); im.onload = () => redraw(); im.src = rec.src; }
      imgs.set(id, im);
    }
    return im;
  }
  function ready() {
    const ids = photos().map(i => i.img); if (ly().bg) ids.push(ly().bg.img);
    return Promise.all(ids.map(id => { const im = img(id); return im.complete ? null : new Promise(r => { im.addEventListener('load', r, { once: true }); im.addEventListener('error', r, { once: true }); setTimeout(r, 4000); }); }));
  }
  function fontsReady() {
    const fams = new Set();
    ly().items.forEach(i => { if (i.type === 'text') fontById(i.font).fam.forEach(f => fams.add(f)); });
    return Promise.all([...fams].map(f => document.fonts.load(`40px "${f}"`, '今天Aa').catch(() => {})));
  }

  /* ---------- 文字贴 ---------- */
  const textFont = it => fontById(it.font).stack;
  const textMaxW = it => Math.max(it.size * 6, Math.round(W() * .6));
  function textLines(c, it) { return CardMd.layout(c, CardMd.parse(it.text), textMaxW(it), it.size, 1.3, '400', textFont(it)); }
  let mctx = null;
  function box(it) {
    if (it.type === 'photo') { const b = PF.box(it.frame, it.w, it.h, it.frame === 'round' ? (it.bw === undefined ? 4 : it.bw) : undefined), oh = PF.overhang(it.frame, it.w, it.h, !isLine()); return [b[0], b[1] - oh, b[2], b[3]]; }
    mctx = mctx || document.createElement('canvas').getContext('2d');
    const ls = textLines(mctx, it), w = Math.max(CardMd.width(ls), it.size * .5), h = Math.max(CardMd.height(ls), it.size * .5);
    return [-w / 2 - 6, -h / 2 - 6, w / 2 + 6, h / 2 + 6];
  }

  /* ---------- 晾照片：绳子的位置只跟画面有关 ---------- */
  function rope() { const w = W(), h = H(), ax = w * .035, bx = w * .965, ay = h * .13, sag = h * (ly().sag || 12) / 100; return { ax, bx, ay, sag, cx: (ax + bx) / 2, cy: ay + 2 * sag }; }
  function ropeY(r, x) { const t = (x - r.ax) / (r.bx - r.ax); return (1 - t) * (1 - t) * r.ay + 2 * t * (1 - t) * r.cy + t * t * r.ay; }
  function ropeSlope(r, x) { const t = (x - r.ax) / (r.bx - r.ax); return (2 * (1 - t) * (r.cy - r.ay) + 2 * t * (r.ay - r.cy)) / (r.bx - r.ax); }
  const linePhotos = () => photos().sort((a, b) => (a.slot || 0) - (b.slot || 0));
  const clipH = () => H() * .056;
  function corners(it) { const b = box(it), a = it.rot * Math.PI / 180, co = Math.cos(a), si = Math.sin(a); return [[b[0], b[1]], [b[2], b[1]], [b[0], b[3]], [b[2], b[3]]].map(([x, y]) => [it.x + x * co - y * si, it.y + x * si + y * co]); }
  function placeOnRope(it, cx, cy, grip) { const b = box(it), a = it.rot * Math.PI / 180, u = (it.clipPos || 0) * (b[2] - b[0]), v = b[1] - grip; it.clip = [cx, cy]; it.x = cx - (u * Math.cos(a) - v * Math.sin(a)); it.y = cy - (u * Math.sin(a) + v * Math.cos(a)); }
  function layoutLine() {
    if (!isLine()) return;
    const r = rope(), ps = linePhotos(), n = ps.length; if (!n) return;
    const span = (r.bx - r.ax) * .94, x0 = r.ax + (r.bx - r.ax) * .03, slotW = span / Math.max(n, 5);
    const start = x0 + (span - slotW * n) / 2, grip = clipH() * .2, M = W() / 90;
    ps.forEach((it, i) => {
      const ls = it.lsize || 1, asp = it.w / it.h, cx = start + slotW * (i + .5), cy = ropeY(r, cx);
      it.rot = Math.round((((it.seed || 0) % 7 - 3) * .6 + Math.atan(ropeSlope(r, cx)) * 180 / Math.PI * .5 + (it.rotOff || 0)) * 10) / 10;
      const fw = slotW * .84 * ls; it.w = fw; it.h = fw / asp; const b = box(it); it.w = fw / ((b[2] - b[0]) / fw); it.h = it.w / asp;
      for (let k = 0; k < 40; k++) { placeOnRope(it, cx, cy, grip); if (corners(it).every(([x, y]) => x >= M && x <= W() - M && y >= 0 && y <= H() - M)) break; it.w *= .93; it.h = it.w / asp; }
    });
  }
  const shOn = (c, blur, dy, a) => PF.shadowOn(c, blur, dy, a), shOff = c => PF.shadowOff(c);
  function drawRope(c) {
    const r = rope(), st = ly().rope || 'silver', k = B() / 1080; c.save(); c.lineCap = 'round';
    const path = () => { c.beginPath(); c.moveTo(r.ax, r.ay); c.quadraticCurveTo(r.cx, r.cy, r.bx, r.ay); };
    if (st === 'silver') {
      shOn(c, 5 * k * SC, 5 * k * SC, .25); path(); c.strokeStyle = '#868c93'; c.lineWidth = 3 * k; c.stroke(); shOff(c);
      c.save(); c.translate(0, -.7 * k); path(); c.strokeStyle = 'rgba(250,252,255,.85)'; c.lineWidth = 1 * k; c.stroke(); c.restore();
      c.save(); c.translate(0, 1 * k); path(); c.strokeStyle = 'rgba(60,64,70,.5)'; c.lineWidth = .8 * k; c.stroke(); c.restore();
    } else if (st === 'dark') {
      shOn(c, 5 * k * SC, 4 * k * SC, .28); path(); c.strokeStyle = '#2e2925'; c.lineWidth = 2.6 * k; c.stroke(); shOff(c);
      path(); c.setLineDash([3 * k, 5 * k]); c.strokeStyle = 'rgba(120,110,100,.5)'; c.lineWidth = 1 * k; c.stroke(); c.setLineDash([]);
    } else {
      shOn(c, 6 * k * SC, 5 * k * SC, .28); path(); c.strokeStyle = '#9c8160'; c.lineWidth = 4.2 * k; c.stroke(); shOff(c);
      path(); c.setLineDash([5 * k, 4 * k]); c.strokeStyle = 'rgba(222,200,160,.75)'; c.lineWidth = 2 * k; c.stroke();
      path(); c.setLineDash([2 * k, 7 * k]); c.lineDashOffset = 3 * k; c.strokeStyle = 'rgba(90,66,40,.55)'; c.lineWidth = 1.6 * k; c.stroke(); c.setLineDash([]);
    }
    for (const x of [r.ax, r.bx]) { shOn(c, 6 * k * SC, 3 * k * SC, .35); c.beginPath(); c.arc(x, r.ay, 8 * k, 0, 7); const g = c.createRadialGradient(x - 3 * k, r.ay - 3 * k, 1 * k, x, r.ay, 8 * k); g.addColorStop(0, '#eceef0'); g.addColorStop(1, '#70757b'); c.fillStyle = g; c.fill(); shOff(c); }
    c.restore();
  }
  function drawClip(c, it) {
    if (!it.clip) return; const ch = clipH(), cw = ch * .24; c.save(); c.translate(it.clip[0], it.clip[1]); c.rotate(it.rot * Math.PI / 180);
    const top = -ch * .6, bot = ch * .4; shOn(c, ch * .1 * SC, ch * .04 * SC, .26);
    for (const s of [-1, 1]) {
      const x = s < 0 ? -cw / 2 : 0, w = cw / 2; c.beginPath(); c.moveTo(x + w * .15, top); c.lineTo(x + w * .85, top); c.quadraticCurveTo(x + w, top, x + w, top + w * .3); c.lineTo(x + w, bot); c.lineTo(x, bot); c.lineTo(x, top + w * .3); c.quadraticCurveTo(x, top, x + w * .15, top); c.closePath();
      const g = c.createLinearGradient(x, 0, x + w, 0); g.addColorStop(0, s < 0 ? '#c89f6c' : '#d9b27e'); g.addColorStop(.5, '#e8c899'); g.addColorStop(1, s < 0 ? '#c59a66' : '#b98b58'); c.fillStyle = g; c.fill(); if (s < 0) shOff(c);
    }
    shOff(c); c.strokeStyle = 'rgba(110,75,40,.22)'; c.lineWidth = ch * .01; const R = PF.rng((it.seed || 3) + 11);
    for (let i = 0; i < 3; i++) { const x = (R() - .5) * cw * .8; c.beginPath(); c.moveTo(x, top + ch * .08); c.quadraticCurveTo(x + (R() - .5) * ch * .05, (top + bot) / 2, x + (R() - .5) * ch * .03, bot - ch * .04); c.stroke(); }
    c.strokeStyle = 'rgba(90,60,30,.45)'; c.lineWidth = ch * .016; c.beginPath(); c.moveTo(0, top + ch * .03); c.lineTo(0, bot); c.stroke();
    const sy = top + ch * .36; c.strokeStyle = '#9aa0a6'; c.lineWidth = ch * .022; for (let i = -1; i <= 1; i++) { c.beginPath(); c.ellipse(i * cw * .12, sy, cw * .07, ch * .06, 0, 0, 7); c.stroke(); }
    c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = ch * .012; c.beginPath(); c.moveTo(-cw * .25, sy - ch * .05); c.lineTo(cw * .25, sy - ch * .05); c.stroke();
    c.fillStyle = 'rgba(60,40,20,.18)'; c.fillRect(-cw / 2, bot - ch * .22, cw, ch * .05); c.restore();
  }
  function drawBg(c) {
    const bp = ly().bg, bi = bp && img(bp.img); if (!(bi && bi.complete && bi.naturalWidth)) return;
    const k = Math.max(W() / bi.naturalWidth, H() / bi.naturalHeight) * bp.scale, dw = bi.naturalWidth * k, dh = bi.naturalHeight * k;
    c.drawImage(bi, (W() - dw) / 2 + bp.ox * (dw - W()) / 2, (H() - dh) / 2 + bp.oy * (dh - H()) / 2, dw, dh);
  }
  function drawItem(c, it) {
    c.save(); c.translate(it.x, it.y); c.rotate(it.rot * Math.PI / 180);
    if (it.type === 'photo') {
      PF.drawFramed(c, { w: it.w, h: it.h, frame: it.frame, seed: it.seed, bw: it.frame === 'round' ? (it.bw === undefined ? 4 : it.bw) : undefined, img: img(it.img), SC, blur: B() * .017, dy: B() * .0056, tape: !isLine(), under: '#fff' });
      const im = img(it.img); if (!(im.complete && im.naturalWidth)) { c.fillStyle = 'rgba(127,127,127,.18)'; c.fillRect(-it.w / 2, -it.h / 2, it.w, it.h); }
      c.restore(); if (isLine()) drawClip(c, it); return;
    }
    const font = textFont(it), ls = CardMd.layout(c, CardMd.parse(it.text), textMaxW(it), it.size, 1.3, '400', font);
    const tw = Math.max(CardMd.width(ls), it.size * .5), th = CardMd.height(ls); let y = -th / 2;
    const ax = it.align === 'left' ? -tw / 2 : it.align === 'right' ? tw / 2 : 0;
    ls.forEach(row => { CardMd.drawRow(c, row, ax, y, it.align, it.color, it.color, font); y += row.lh; });
    c.restore();
  }
  /** which：'back'（背景照片、绳子、文字后面的内容）/ 'front'（文字前面的内容） */
  function paint(c, k, which, preview) {
    SC = k; layoutLine();
    c.save(); c.setTransform(k, 0, 0, k, 0, 0); c.clearRect(0, 0, W(), H());
    if (which === 'back') { drawBg(c); if (isLine()) drawRope(c); }
    for (const it of ly().items) if (!!it.front === (which === 'front')) drawItem(c, it);
    if (preview && which === 'front') {
      const it = cur1();
      if (it) {
        const b = box(it), u = 1 / (scale || 1), A = '#d9472b'; c.save(); c.translate(it.x, it.y); c.rotate(it.rot * Math.PI / 180);
        const rect = () => c.strokeRect(b[0] - 3 * u, b[1] - 3 * u, b[2] - b[0] + 6 * u, b[3] - b[1] + 6 * u);
        c.lineWidth = 4 * u; c.strokeStyle = 'rgba(255,255,255,.9)'; rect(); c.lineWidth = 1.6 * u; c.strokeStyle = A; if (fixed(it) || !it.front) c.setLineDash([7 * u, 5 * u]); rect(); c.setLineDash([]);
        if (!fixed(it)) {
          const ry = b[1] - 3 * u - 34 * u; c.beginPath(); c.moveTo(0, b[1] - 3 * u); c.lineTo(0, ry); c.stroke();
          const dot = (x, y, r) => { c.beginPath(); c.arc(x, y, r, 0, 7); shOn(c, 6 * u * k, 1.5 * u * k, .3); c.fillStyle = '#fff'; c.fill(); shOff(c); c.lineWidth = 2 * u; c.strokeStyle = A; c.stroke(); };
          dot(b[2] + 3 * u, b[3] + 3 * u, 8 * u); dot(0, ry, 8 * u);
          c.beginPath(); c.arc(0, ry, 3.5 * u, -2.4, 1.2); c.lineWidth = 1.5 * u; c.stroke();
        }
        c.restore();
      }
    }
    c.restore();
  }
  /** 导出：按倍数 k 画成一张图（PNG dataURL）；没有内容时返回 '' */
  async function snapshot(which, k) {
    fitDims(); await ready(); await fontsReady();
    const has = which === 'back' ? (ly().bg || isLine() || ly().items.some(i => !i.front)) : ly().items.some(i => i.front);
    if (!has) return '';
    const c = document.createElement('canvas'); c.width = Math.round(W() * k); c.height = Math.round(H() * k);
    paint(c.getContext('2d'), k, which, false); const url = c.toDataURL('image/png'); redraw(); return url;
  }

  /* ---------- 纸面上的两块画布 ---------- */
  function canvases() {
    const wp = $('#writePaper'); let b = $('#lyBack'), f = $('#lyFront');
    if (!b) { b = document.createElement('canvas'); b.id = 'lyBack'; b.className = 'ly-cv'; wp.insertBefore(b, wp.firstChild); }
    if (!f) { f = document.createElement('canvas'); f.id = 'lyFront'; f.className = 'ly-cv'; wp.appendChild(f); bindPointer(f); }
    else if (f.parentNode !== wp || f.nextSibling) wp.appendChild(f);
    return [b, f];
  }
  function redraw() { cancelAnimationFrame(raf); raf = requestAnimationFrame(redrawNow); }
  function redrawNow() {
    if (!cur || !cur.layer) return;
    fitDims();
    const [b, f] = canvases(), k = Math.min(4, (scale || 1) * (devicePixelRatio || 1)), w = W(), h = H();
    for (const c of [b, f]) {
      const pw = Math.round(w * k), ph = Math.round(h * k);
      if (c.width !== pw || c.height !== ph) { c.width = pw; c.height = ph; }
      c.style.width = w + 'px'; c.style.height = h + 'px';
    }
    paint(b.getContext('2d'), k, 'back', true);
    paint(f.getContext('2d'), k, 'front', true);
    tools();
  }

  /* ---------- 撤销 ---------- */
  const snap = () => JSON.stringify(ly());
  function resetHist() { hist = [snap()]; hi = 0; histDoc = cur.id; }
  function commit() {
    if (histDoc !== cur.id) resetHist();
    hist = hist.slice(0, hi + 1); hist.push(snap()); if (hist.length > 80) hist.shift(); hi = hist.length - 1;
    touch(); redraw(); panel();
  }
  function restore(s) { cur.layer = norm(JSON.parse(s)); if (!ly().items.some(i => i.id === sel)) sel = null; touch(); redraw(); panel(); syncSide(); }
  function undo() { if (histDoc !== cur.id) resetHist(); if (hi > 0) { hi--; restore(hist[hi]); } else toast('没有可以撤销的照片操作了'); }
  function redo() { if (histDoc === cur.id && hi < hist.length - 1) { hi++; restore(hist[hi]); } }

  /* ---------- 指针：拖动、右下角圆点缩放、上方圆点旋转 ---------- */
  function pt(e, el) { const r = el.getBoundingClientRect(); return [(e.clientX - r.left) * W() / r.width, (e.clientY - r.top) * H() / r.height]; }
  function local(it, p) { const a = -it.rot * Math.PI / 180, dx = p[0] - it.x, dy = p[1] - it.y; return [dx * Math.cos(a) - dy * Math.sin(a), dx * Math.sin(a) + dy * Math.cos(a)]; }
  /** 点到了哪一个：先找文字前面的（从上往下），再找文字后面的 */
  function hit(p, frontOnly) {
    const its = ly().items, order = its.filter(i => i.front).reverse().concat(frontOnly ? [] : its.filter(i => !i.front).reverse());
    for (const c of order) { const b = box(c), l = local(c, p); if (l[0] >= b[0] && l[0] <= b[2] && l[1] >= b[1] && l[1] <= b[3]) return c; }
    return null;
  }
  function handle(it, p) {
    if (!it || fixed(it)) return '';
    const u = 1 / (scale || 1), b = box(it), l = local(it, p);
    if (Math.hypot(l[0] - b[2] - 3 * u, l[1] - b[3] - 3 * u) < 16 * u) return 's';
    if (Math.hypot(l[0], l[1] - (b[1] - 37 * u)) < 16 * u) return 'r';
    return '';
  }
  function bindPointer(cv) {
    cv.addEventListener('pointerdown', e => {
      if (e.button) return;
      const p = pt(e, cv); let it = cur1(), h = handle(it, p);
      if (h) drag = h === 's' ? { m: 's', it, d0: Math.hypot(p[0] - it.x, p[1] - it.y) || 1, w: it.w, h: it.h, size: it.size } : { m: 'r', it };
      else {
        it = hit(p);
        // 白板：点到空白或文字，就回去改文字，光标放在点的地方
        if (!it) { e.preventDefault(); select(null); textAt(e); return; }
        select(it.id); if (!fixed(it)) drag = { m: 'm', it, ox: p[0] - it.x, oy: p[1] - it.y };
      }
      if (drag) { drag.moved = false; cv.setPointerCapture(e.pointerId); }
      e.preventDefault();
    });
    cv.addEventListener('pointermove', e => {
      const p = pt(e, cv);
      if (!drag) { const h = handle(cur1(), p); const it = h ? null : hit(p); cv.style.cursor = h === 's' ? 'nwse-resize' : h === 'r' ? 'grab' : it ? (fixed(it) ? 'pointer' : 'move') : 'default'; return; }
      const it = drag.it; drag.moved = true;
      if (drag.m === 'm') { it.x = p[0] - drag.ox; it.y = p[1] - drag.oy; }
      else if (drag.m === 's') { const f = Math.max(.05, Math.hypot(p[0] - it.x, p[1] - it.y) / drag.d0); if (it.type === 'photo') { it.w = Math.max(12, drag.w * f); it.h = it.w * drag.h / drag.w; } else it.size = Math.round(Math.min(600, Math.max(6, drag.size * f))); }
      else { let a = Math.atan2(p[0] - it.x, -(p[1] - it.y)) * 180 / Math.PI; if (e.shiftKey) a = Math.round(a / 15) * 15; else for (const t of [-180, -90, 0, 90, 180]) if (Math.abs(a - t) < 3) a = t; it.rot = Math.round(a); }
      redraw(); propVals();
    });
    cv.addEventListener('pointerup', () => { if (drag && drag.moved) commit(); drag = null; });

  }
  function select(id) { sel = id; redraw(); panel(); }

  /* ---------- 添加 ---------- */
  function nextSlot() { return photos().reduce((m, i) => Math.max(m, i.slot || 0), 0) + 1; }
  async function addFiles(files) {
    files = [...files].filter(f => /^image\//.test(f.type) || /\.(jpe?g|png|webp|gif|heic|heif|avif|bmp)$/i.test(f.name));
    if (!files.length) return;
    fitDims();
    let added = 0; const bad = [];
    busy(true, files.length > 1 ? `正在放进 ${files.length} 张照片…` : '正在放进照片…');
    for (const f of files) {
      if (isLine() && photos().length >= LINE_MAX) { bad.push(`${f.name}（绳子上最多 ${LINE_MAX} 张）`); continue; }
      if (photos().length >= MAX_PHOTOS) { bad.push(`${f.name}（最多 ${MAX_PHOTOS} 张）`); continue; }
      if (/heic|heif/i.test(f.type) || /\.(heic|heif)$/i.test(f.name)) { bad.push(`${f.name}（HEIC 浏览器打不开，请先转成 JPG）`); continue; }
      try {
        const r = await PH.fromFile(f), ar = r.ar || 1.5, s = Math.min(W() * .5, H() * .5 * ar);
        const it = { id: nid('p'), type: 'photo', img: r.id, x: W() / 2 + added * W() * .03, y: H() / 2 + added * W() * .03, w: s, h: s / ar, rot: 0, frame: ui.lyFrame && FRAME_KEYS.includes(ui.lyFrame) ? ui.lyFrame : 'white', seed: Math.floor(Math.random() * 1e9), slot: nextSlot(), lsize: 1, rotOff: 0, clipPos: 0, front: true };
        if (isLine()) { const q = (it.slot - 1) % 10; it.lsize = LS_PAT[q]; it.frame = FR_PAT[q]; }
        ly().items.push(it); sel = it.id; added++;
      } catch { bad.push(`${f.name}（读不出来）`); }
    }
    busy(false);
    if (added) { if (edit !== 'photo') setEdit('photo'); commit(); }
    toast((added ? `已放进 ${added} 张照片（只在本机处理）。` : '') + (bad.length ? ' 没放进：' + bad.join('；') : ''), bad.length ? 6000 : 2600);
  }
  function addText() {
    if (ly().items.length >= MAX_ITEMS) return toast('内容太多了');
    fitDims();
    const it = { id: nid('t'), type: 'text', text: '在左栏改这段文字', size: Math.round(B() * .06), color: isDark(cur.s.paperColor) ? '#f1ece0' : '#2d2a26', align: 'center', font: cur.s.font, x: W() / 2, y: H() * .2, rot: 0, front: true };
    ly().items.push(it); sel = it.id; if (edit !== 'photo') setEdit('photo'); commit();
    setTimeout(() => { const ta = $('#lyText'); if (ta) { ta.focus(); ta.select(); } }, 30);
  }
  function del() { const a = ly().items, i = a.findIndex(x => x.id === sel); if (i < 0) return; a.splice(i, 1); sel = null; commit(); }
  function dup() {
    const it = cur1(); if (!it) return;
    if (ly().items.length >= MAX_ITEMS) return toast('内容太多了');
    if (fixed(it) && photos().length >= LINE_MAX) return toast(`绳子上最多挂 ${LINE_MAX} 张`);
    const c = JSON.parse(JSON.stringify(it)); c.id = nid(it.type === 'photo' ? 'p' : 't'); c.x += W() * .03; c.y += W() * .03; if (c.type === 'photo') { c.seed = Math.floor(Math.random() * 1e9); c.slot = nextSlot(); }
    ly().items.push(c); sel = c.id; commit();
  }
  function order(d) {
    const a = ly().items, i = a.findIndex(x => x.id === sel); if (i < 0) return;
    const j = Math.max(0, Math.min(a.length - 1, i + d)); if (j === i) return;
    const [it] = a.splice(i, 1); a.splice(j, 0, it); commit();
  }
  function shift(d) { const ps = linePhotos(), i = ps.findIndex(x => x.id === sel), j = i + d; if (i < 0 || j < 0 || j >= ps.length) return; ps.forEach((p, k) => { p.slot = k + 1; }); const t = ps[i].slot; ps[i].slot = ps[j].slot; ps[j].slot = t; commit(); }
  function setMode(m) {
    if (m === ly().mode) return;
    const ps = photos();
    if (m === 'line') {
      if (ps.length > LINE_MAX) return toast(`现在有 ${ps.length} 张照片，晾照片最多 ${LINE_MAX} 张。请先删掉一些。`, 6000);
      ps.sort((a, b) => a.x - b.x).forEach((p, k) => { p.slot = k + 1; p.lsize = LS_PAT[k % 10]; if (p.frame === 'none' || p.frame === 'curl') p.frame = FR_PAT[k % 10]; p.rotOff = 0; p.clipPos = 0; p._fx = p.x; p._fy = p.y; p._fw = p.w; p._fr = p.rot; });
    } else {
      ps.forEach(p => { if (p._fx != null) { const asp = p.w / p.h; p.x = p._fx; p.y = p._fy; p.w = p._fw; p.h = p._fw / asp; p.rot = p._fr; } delete p.clip; delete p._fx; delete p._fy; delete p._fw; delete p._fr; });
    }
    ly().mode = m; commit(); syncSide();
  }

  /* ---------- 左栏「照片」：模式、添加、列表、选中的属性、背景照片 ---------- */
  const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  function side() {
    const box = $('#lyPane'); if (!box || box.dataset.built) return;
    box.dataset.built = 1;
    box.innerHTML = `
      <div class="sub">版式</div>
      <div class="seg" id="lyMode"><button data-v="free">自由拼贴</button><button data-v="line">晾照片</button></div>
      <div id="lyLine">
        <div class="sub">绳子下垂 <b id="lySagV"></b></div><input type="range" id="lySag" min="4" max="60" step="1">
        <div class="sub">绳子</div><div class="seg" id="lyRope">${ROPES.map(([k, n]) => `<button data-v="${k}">${n}</button>`).join('')}</div>
      </div>
      <div class="sub">添加</div>
      <div class="lyadd"><button class="btn dark" id="lyUp">＋ 照片</button><button class="btn" id="lyTx">＋ 文字贴</button></div>
      <p class="note" style="margin-top:8px">在纸上点照片或文字贴就能选中、拖动；也可以直接把照片拖到纸上，或 <kbd>Ctrl</kbd>+<kbd>V</kbd> 粘贴。大照片自动缩到长边 1600 像素，只在本机处理。</p>
      <div class="sub">纸上的照片与文字贴 <b id="lyCount"></b></div>
      <div class="lylist" id="lyList"></div>
      <div id="lyProps"></div>
      <details class="lymore" id="lyBgBox"><summary>背景照片（铺满整张卡片）</summary>
        <div class="lyadd" style="margin-top:10px"><button class="btn" id="lyBgUp">上传背景照片</button><button class="btn" id="lyBgDel">移除</button></div>
        <div id="lyBgCtl"><div class="sub">缩放 <b id="lyBgSV"></b></div><input type="range" id="lyBgS" min="100" max="300" step="1">
        <div class="sub">左右</div><input type="range" id="lyBgX" min="-100" max="100" step="1">
        <div class="sub">上下</div><input type="range" id="lyBgY" min="-100" max="100" step="1"></div>
      </details>
      <div class="lyfoot"><button class="btn" id="lyUndo" title="撤销照片操作（Ctrl+Z）">↶ 撤销</button><button class="btn" id="lyRedo" title="重做（Ctrl+Shift+Z）">↷ 重做</button><button class="btn" id="lyClear" style="color:var(--acc)">清空</button></div>
      <input type="file" id="lyFile" accept="image/*" multiple hidden><input type="file" id="lyBgFile" accept="image/*" hidden>`;
    $('#lyMode').addEventListener('click', e => { const b = e.target.closest('button[data-v]'); if (b) setMode(b.dataset.v); });
    $('#lyRope').addEventListener('click', e => { const b = e.target.closest('button[data-v]'); if (!b) return; ly().rope = b.dataset.v; commit(); syncSide(); });
    $('#lySag').addEventListener('input', e => { ly().sag = +e.target.value; $('#lySagV').textContent = ly().sag + '%'; redraw(); });
    $('#lySag').addEventListener('change', commit);
    $('#lyUp').addEventListener('click', () => $('#lyFile').click());
    $('#lyTx').addEventListener('click', addText);
    $('#lyFile').addEventListener('change', e => { const fs = [...e.target.files]; e.target.value = ''; addFiles(fs); });
    $('#lyList').addEventListener('click', e => { const b = e.target.closest('[data-id]'); if (!b) return; if (edit !== 'photo') setEdit('photo'); select(b.dataset.id); });
    $('#lyUndo').addEventListener('click', undo); $('#lyRedo').addEventListener('click', redo);
    $('#lyProps').addEventListener('click', propsClick);
    $('#lyClear').addEventListener('click', () => { if (!ly().items.length && !ly().bg) return; if (!confirm('清空纸上的所有照片、文字贴和背景照片？之后仍可点「撤销」找回。')) return; ly().items = []; ly().bg = null; sel = null; commit(); syncSide(); });
    $('#lyBgUp').addEventListener('click', () => $('#lyBgFile').click());
    $('#lyBgFile').addEventListener('change', async e => {
      const f = e.target.files[0]; e.target.value = ''; if (!f) return;
      try { busy(true, '正在放进背景照片…'); const r = await PH.fromFile(f); ly().bg = { img: r.id, scale: 1, ox: 0, oy: 0 }; commit(); syncSide(); toast('背景照片已铺好（只在本机处理）'); }
      catch { toast('背景照片读不出来，换一张 JPG 或 PNG 试试'); } finally { busy(false); }
    });
    $('#lyBgDel').addEventListener('click', () => { if (!ly().bg) return; ly().bg = null; commit(); syncSide(); });
    for (const [id, key] of [['#lyBgS', 'scale'], ['#lyBgX', 'ox'], ['#lyBgY', 'oy']]) {
      $(id).addEventListener('input', e => { if (!ly().bg) return; ly().bg[key] = +e.target.value / 100; $('#lyBgSV').textContent = Math.round(ly().bg.scale * 100) + '%'; redraw(); });
      $(id).addEventListener('change', () => { if (ly().bg) commit(); });
    }
  }
  function syncSide() {
    side(); if (!cur || !cur.layer) return;
    const l = ly();
    $$('#lyMode button').forEach(b => b.classList.toggle('on', b.dataset.v === l.mode));
    $$('#lyRope button').forEach(b => b.classList.toggle('on', b.dataset.v === l.rope));
    $('#lyLine').style.display = l.mode === 'line' ? '' : 'none';
    $('#lySag').value = l.sag; $('#lySagV').textContent = l.sag + '%';
    $('#lyBgCtl').style.display = l.bg ? '' : 'none'; $('#lyBgDel').disabled = !l.bg;
    if (l.bg) { $('#lyBgBox').open = true; $('#lyBgS').value = Math.round(l.bg.scale * 100); $('#lyBgSV').textContent = Math.round(l.bg.scale * 100) + '%'; $('#lyBgX').value = Math.round(l.bg.ox * 100); $('#lyBgY').value = Math.round(l.bg.oy * 100); }
    panel();
  }
  function thumb(it) {
    if (it.type === 'text') return `<span class="lt">${esc((it.text.replace(/<\/?u>/gi, '').replace(/[#*_~>`]/g, '').trim() || '文字').slice(0, 4))}</span>`;
    const r = PH.get(it.img); return r ? `<img src="${r.src}" alt="">` : '<span class="lt">?</span>';
  }
  function panel() {
    const P = $('#lyProps'); if (!P || !cur || !cur.layer) return;
    const l = ly();
    $('#lyCount').textContent = l.items.length ? l.items.length + ' 个' : '';
    $('#lyList').innerHTML = l.items.length ? l.items.slice().reverse().map(it => `<button data-id="${it.id}" class="${it.id === sel ? 'on' : ''}${it.front ? '' : ' back'}" title="${it.type === 'photo' ? '照片' : '文字贴'}${it.front ? '' : '（在文字后面）'}">${thumb(it)}</button>`).join('') : '<div class="lyempty">还没有照片。点「＋ 照片」，或把照片拖到纸上。</div>';
    const it = cur1();
    if (!it) {
      P.innerHTML = `<div class="lykeys"><kbd>拖动</kbd><span>移动</span><kbd>右下圆点</kbd><span>缩放</span><kbd>上方圆点</kbd><span>旋转（Shift 每次 15°）</span><kbd>← ↑ → ↓</kbd><span>微调，Shift 走得多</span><kbd>Ctrl D</kbd><span>复制</span><kbd>Delete</kbd><span>删除</span><kbd>Ctrl Z</kbd><span>撤销</span><kbd>点文字或空白</kbd><span>回去改文字</span></div>`;
      return;
    }
    const isP = it.type === 'photo';
    let h = `<div class="lysel"><b>${isP ? '选中的照片' : '选中的文字贴'}</b><button class="x" data-a="close" title="取消选中（Esc）">×</button></div>`;
    if (!isP) {
      h += `<textarea id="lyText" rows="3" placeholder="支持 # 标题、**粗体**、*斜体*、<u>下划线</u>">${esc(it.text)}</textarea>
        <div class="sub">字体</div><select id="lyFont">${FONTS.map(f => `<option value="${f.id}"${f.id === it.font ? ' selected' : ''}>${f.g === '中文' || f.g === '手写' ? f.n : f.n}</option>`).join('')}</select>
        <div class="sub">字号 <b id="lySizeV">${it.size}</b></div><input type="range" id="lySize" min="8" max="240" step="1" value="${Math.min(240, it.size)}">
        <div class="sub">颜色</div><div class="lyrow"><input type="color" id="lyColor" value="${it.color}"><div class="seg" id="lyAlign" style="flex:1"><button data-v="left">靠左</button><button data-v="center">居中</button><button data-v="right">靠右</button></div></div>`;
    } else {
      h += `<div class="sub">边框</div><div class="lyframes" id="lyFrames">${PF.FRAMES.map(([k, n]) => `<button data-v="${k}" class="${it.frame === k ? 'on' : ''}">${n}</button>`).join('')}</div>`;
      if (it.frame === 'round') h += `<div class="sub">边框宽度 <b id="lyBwV">${it.bw === undefined ? 4 : it.bw}</b></div><input type="range" id="lyBw" min="0" max="12" step=".5" value="${it.bw === undefined ? 4 : it.bw}">`;
      if (fixed(it)) {
        h += `<div class="sub">大小 <b id="lyLsV">${Math.round(it.lsize * 100)}%</b></div><input type="range" id="lyLs" min="60" max="150" value="${Math.round(it.lsize * 100)}">
          <div class="sub">在绳子上的顺序</div><div class="lyrow"><button class="btn" data-a="left">← 往左挪</button><button class="btn" data-a="right">往右挪 →</button></div>
          <div class="sub">微调角度 <b id="lyRoV">${Math.round(it.rotOff)}°</b></div><input type="range" id="lyRo" min="-30" max="30" value="${Math.round(it.rotOff)}">
          <div class="sub">夹子位置</div><input type="range" id="lyCp" min="-40" max="40" value="${Math.round(it.clipPos * 100)}">
          <p class="note" style="margin-top:8px">晾照片时照片挂在绳子上，不能拖动；用上面的滑条调大小、角度和夹子位置。</p>`;
      } else h += `<div class="sub">大小 <b id="lyWV">${Math.round(it.w / W() * 100)}%</b></div><input type="range" id="lyW" min="5" max="150" step="1" value="${Math.round(it.w / W() * 100)}">`;
    }
    if (!fixed(it)) h += `<div class="sub">旋转 <b id="lyRotV">${Math.round(it.rot)}°</b></div><input type="range" id="lyRot" min="-180" max="180" step="1" value="${Math.round(it.rot)}">
      <div class="lyrow"><button class="btn" data-a="r-90">↺ 90°</button><button class="btn" data-a="r0">摆正</button><button class="btn" data-a="r90">↻ 90°</button></div>`;
    h += `<div class="sub">和正文的关系</div><div class="seg" id="lyFB"><button data-v="1">压在文字上面</button><button data-v="0">垫在文字下面</button></div>
      <div class="sub">层级</div><div class="lyrow"><button class="btn" data-a="top">置顶</button><button class="btn" data-a="up">上移</button><button class="btn" data-a="down">下移</button><button class="btn" data-a="bottom">置底</button></div>
      <div class="lyrow" style="margin-top:8px">${isP ? '<button class="btn" data-a="replace">换一张</button>' : ''}<button class="btn" data-a="dup">复制</button><button class="btn" data-a="del" style="color:var(--acc)">删除</button></div>`;
    P.innerHTML = h;
    $$('#lyFB button').forEach(b => b.classList.toggle('on', (b.dataset.v === '1') === !!it.front));
    $$('#lyAlign button').forEach(b => b.classList.toggle('on', b.dataset.v === it.align));
    const on = (id, ev, fn) => { const e = P.querySelector(id); if (e) e.addEventListener(ev, fn); };
    on('#lyText', 'input', e => { it.text = e.target.value; redraw(); }); on('#lyText', 'change', () => { commit(); fontsReady().then(redraw); });
    on('#lyFont', 'change', e => { it.font = e.target.value; loadFont(it.font).then(redraw); commit(); });
    on('#lySize', 'input', e => { it.size = +e.target.value; $('#lySizeV').textContent = it.size; redraw(); }); on('#lySize', 'change', commit);
    on('#lyColor', 'input', e => { it.color = e.target.value; redraw(); }); on('#lyColor', 'change', commit);
    on('#lyAlign', 'click', e => { const b = e.target.closest('button[data-v]'); if (b) { it.align = b.dataset.v; commit(); } });
    on('#lyFrames', 'click', e => { const b = e.target.closest('button[data-v]'); if (!b) return; it.frame = b.dataset.v; ui.lyFrame = it.frame; store.set(KEY_UI, ui); if (it.frame === 'round' && it.bw === undefined) it.bw = 4; commit(); });
    on('#lyBw', 'input', e => { it.bw = +e.target.value; $('#lyBwV').textContent = it.bw; redraw(); }); on('#lyBw', 'change', commit);
    on('#lyLs', 'input', e => { it.lsize = +e.target.value / 100; $('#lyLsV').textContent = e.target.value + '%'; redraw(); }); on('#lyLs', 'change', commit);
    on('#lyRo', 'input', e => { it.rotOff = +e.target.value; $('#lyRoV').textContent = it.rotOff + '°'; redraw(); }); on('#lyRo', 'change', commit);
    on('#lyCp', 'input', e => { it.clipPos = +e.target.value / 100; redraw(); }); on('#lyCp', 'change', commit);
    on('#lyW', 'input', e => { const nw = W() * +e.target.value / 100; it.h = it.h * nw / it.w; it.w = nw; $('#lyWV').textContent = e.target.value + '%'; redraw(); }); on('#lyW', 'change', commit);
    on('#lyRot', 'input', e => { it.rot = +e.target.value; $('#lyRotV').textContent = it.rot + '°'; redraw(); }); on('#lyRot', 'change', commit);
    on('#lyFB', 'click', e => { const b = e.target.closest('button[data-v]'); if (b) { it.front = b.dataset.v === '1'; commit(); } });
  }
  function propsClick(e) {
      const it = cur1(); if (!it) return;
      const b = e.target.closest('[data-a]'); if (!b) return; const a = b.dataset.a;
      if (a === 'close') select(null);
      else if (a === 'del') del(); else if (a === 'dup') dup();
      else if (a === 'top') order(1e9); else if (a === 'up') order(1); else if (a === 'down') order(-1); else if (a === 'bottom') order(-1e9);
      else if (a === 'left') shift(-1); else if (a === 'right') shift(1);
      else if (a === 'r0') { it.rot = 0; commit(); }
      else if (a === 'r90' || a === 'r-90') { let r = Math.round(it.rot / 90) * 90 + (a === 'r90' ? 90 : -90); r = ((r % 360) + 540) % 360 - 180; it.rot = r === -180 ? 180 : r; commit(); }
      else if (a === 'replace') {
        const inp = $('#lyFile'), once = async ev => {
          inp.removeEventListener('change', once, true); ev.stopImmediatePropagation();
          const f = inp.files[0]; inp.value = ''; if (!f) return;
          try { const r = await PH.fromFile(f); const ar = r.ar || 1.5; it.img = r.id; it.h = it.w / ar; commit(); } catch { toast('这张照片读不出来'); }
        };
        inp.addEventListener('change', once, true); inp.addEventListener('cancel', () => inp.removeEventListener('change', once, true), { once: true }); inp.click();
      }
    }
  function propVals() {
    const it = cur1(); if (!it) return;
    const set = (id, v, t) => { const e = $(id); if (e && document.activeElement !== e) e.value = v; if (t != null) { const tv = $(id + 'V'); if (tv) tv.textContent = t; } };
    set('#lyRot', Math.round(it.rot), Math.round(it.rot) + '°');
    if (it.type === 'photo') set('#lyW', Math.round(it.w / W() * 100), Math.round(it.w / W() * 100) + '%');
    else set('#lySize', Math.min(240, it.size), it.size);
  }
  /** 顶部工具条（摆照片时）：按钮可不可用 */
  function tools() {
    const it = cur1();
    $$('#lyTools [data-need]').forEach(b => { b.disabled = !it || (b.dataset.need === 'free' && fixed(it)); });
    const fb = $('#lyTools [data-ly="front"]'); if (fb) fb.innerHTML = it && !it.front ? '压到文字上面' : '垫到文字下面';
  }
  function toolbar(a) {
    if (a === 'add') return $('#lyFile').click();
    if (a === 'text') return addText();
    if (a === 'undo') return undo(); if (a === 'redo') return redo();
    const it = cur1(); if (!it) return;
    if (a === 'front') { it.front = !it.front; commit(); }
    else if (a === 'top') order(1e9); else if (a === 'up') order(1); else if (a === 'down') order(-1); else if (a === 'bottom') order(-1e9);
    else if (a === 'dup') dup(); else if (a === 'del') del();
  }

  /* ---------- 键盘（摆照片时） ---------- */
  function key(e) {
    if (edit !== 'photo' || mode !== 'write') return false;
    const t = e.target; if (t && t.closest && t.closest('input,textarea,select,[contenteditable="true"]')) return false;
    const mod = e.ctrlKey || e.metaKey, k = e.key.toLowerCase();
    if (mod && k === 'z') { e.preventDefault(); e.shiftKey ? redo() : undo(); return true; }
    if (mod && k === 'y') { e.preventDefault(); redo(); return true; }
    if (!sel) return false;
    if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); del(); return true; }
    if (e.key === 'Escape') { e.preventDefault(); select(null); return true; }
    if (mod && k === 'd') { e.preventDefault(); dup(); return true; }
    const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (d) { const it = cur1(); if (!it || fixed(it)) return true; e.preventDefault(); const st = e.shiftKey ? 10 : 1; it.x += d[0] * st; it.y += d[1] * st; redraw(); clearTimeout(nudgeT); nudgeT = setTimeout(commit, 350); return true; }
    return false;
  }
  /** 写字时点到了压在文字上面的照片：切到摆照片并选中它 */
  /** 文字上有没有点到字（垫在文字下面的照片，点到字时让给文字） */
  function onText(e) {
    for (const el of $('#wy').children) {
      const t = el.textContent.replace(/\u200b/g, '').trim(); if (!t && el.tagName !== 'HR') continue;
      for (const r of el.getClientRects()) if (e.clientX >= r.left - 4 && e.clientX <= r.right + 4 && e.clientY >= r.top && e.clientY <= r.bottom) return true;
    }
    return false;
  }
  /** 写字时点到照片或文字贴：选中它，按住就能直接拖 */
  function grab(e) {
    if (!cur || !cur.layer || !ly().items.length) return false;
    const f = $('#lyFront'); if (!f) return false;
    const r = f.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) return false;
    const p = pt(e, f);
    let it = hit(p, true);
    if (!it && !onText(e)) it = hit(p);
    if (!it) return false;
    setEdit('photo'); select(it.id);
    if (!fixed(it)) { drag = { m: 'm', it, ox: p[0] - it.x, oy: p[1] - it.y, moved: false }; try { f.setPointerCapture(e.pointerId); } catch {} }
    return true;
  }
  /** 回到改文字，光标放在点的位置 */
  function textAt(e) {
    setEdit('text');
    const r = document.caretRangeFromPoint ? document.caretRangeFromPoint(e.clientX, e.clientY) : null;
    const wy = $('#wy');
    if (r && wy.contains(r.startContainer)) { const s = getSelection(); s.removeAllRanges(); s.addRange(r); }
  }
  /** 打开另一张卡片 */
  function open() { cur.layer = norm(cur.layer); sel = null; resetHist(); fitDims(); syncSide(); redraw(); }
  /** 照片库清理时要留下的照片编号 */
  function usedIds(l) { const out = []; if (!l) return out; (l.items || []).forEach(i => { if (i.type === 'photo') out.push(i.img); }); if (l.bg) out.push(l.bg.img); return out; }

  return { norm, blank, open, redraw, redrawNow, snapshot, ready, addFiles, addText, syncSide, panel, key, grab, toolbar, usedIds, select, fitDims, get sel() { return sel; }, FRAMES: PF.FRAMES, LINE_MAX };
})();
window.CardLayer = CardLayer;
