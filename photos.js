/* card V5.0（底子是写信 Letter）—— 照片：存在浏览器的 IndexedDB 里，正文里只记 ![说明](img:编号 "f=边框 w=宽度% r=角度 a=位置 ar=宽高比") */
'use strict';
(function () {
  const cache = new Map();   // id → { src, ar }
  let db = null;

  /* ---------- 存储 ---------- */
  function openDB() {
    return new Promise(res => {
      try {
        const rq = indexedDB.open('card-photos', 1);
        rq.onupgradeneeded = () => rq.result.createObjectStore('p');
        rq.onsuccess = () => res(rq.result);
        rq.onerror = () => res(null);
      } catch { res(null); }
    });
  }
  const tx = (mode, fn) => new Promise(res => {
    if (!db) return res(null);
    try { const t = db.transaction('p', mode), st = t.objectStore('p'); const r = fn(st); t.oncomplete = () => res(r && r.result); t.onerror = () => res(null); } catch { res(null); }
  });
  const ready = (async () => {
    db = await openDB();
    if (!db) return;
    await new Promise(res => {
      try {
        const cur = db.transaction('p').objectStore('p').openCursor();
        cur.onsuccess = () => { const c = cur.result; if (!c) return res(); cache.set(c.key, c.value); c.continue(); };
        cur.onerror = () => res();
      } catch { res(); }
    });
  })();
  function put(id, rec) { cache.set(id, rec); tx('readwrite', st => st.put(rec, id)); }
  function get(id) { return cache.get(id); }
  /** 启动时清理：哪封信都不再用的照片 */
  function gc(allMd) {
    const used = new Set((allMd.match(/img:[\w-]+/g) || []).map(x => x.slice(4)));
    for (const id of [...cache.keys()]) if (!used.has(id)) { cache.delete(id); tx('readwrite', st => st.delete(id)); }
  }

  /* ---------- 读进来：缩到长边 1600px ---------- */
  function newId() { return 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
  function loadImg(src) { return new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = rej; im.src = src; }); }
  async function fromFile(file) {
    const url = URL.createObjectURL(file);
    try { return await fromSrc(url, /png|webp|gif/.test(file.type)); } finally { URL.revokeObjectURL(url); }
  }
  async function fromSrc(src, maybeAlpha) {
    const im = await loadImg(src);
    const MAX = 1600, k = Math.min(1, MAX / Math.max(im.naturalWidth, im.naturalHeight));
    const w = Math.max(1, Math.round(im.naturalWidth * k)), h = Math.max(1, Math.round(im.naturalHeight * k));
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const x = c.getContext('2d');
    x.drawImage(im, 0, 0, w, h);
    let alpha = false;
    if (maybeAlpha) { const d = x.getImageData(0, 0, w, h).data; for (let i = 3; i < d.length; i += 4 * 7) if (d[i] < 250) { alpha = true; break; } }
    let out = alpha ? c.toDataURL('image/webp', .9) : '';
    if (alpha && !out.startsWith('data:image/webp')) out = c.toDataURL('image/png');
    if (!alpha) { x.globalCompositeOperation = 'destination-over'; x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); out = c.toDataURL('image/jpeg', .86); }
    const id = newId(), rec = { src: out, ar: Math.round(w / h * 10000) / 10000 };
    put(id, rec);
    return { id, ar: rec.ar };
  }
  /** 导入 .md 时：把内嵌的 data: 图片收进照片库，换成 img: 编号 */
  async function absorb(md) {
    const re = /!\[([^\]\n]*)\]\((data:image\/[a-z+.-]+;base64,[A-Za-z0-9+/=]+)(?:\s+"([^"]*)")?\)/g;
    const jobs = [];
    md.replace(re, (m, cap, src, t) => { jobs.push({ m, cap, src, t }); return m; });
    for (const j of jobs) {
      try {
        const { id, ar } = await fromSrc(j.src, true);
        const o = parse(j.t || ''); o.ar = ar;
        md = md.replace(j.m, `![${j.cap}](img:${id} "${attrs(o)}")`);
      } catch {}
    }
    return md;
  }
  /** 导出 .md 时：把 img: 编号换回内嵌图片，别处也能打开 */
  function embed(md) {
    return md.replace(/\]\(img:([\w-]+)/g, (m, id) => { const r = get(id); return r ? '](' + r.src : m; });
  }

  /* ---------- 参数 ---------- */
  const DEF = { f: 'white', w: 60, r: 0, a: 'c', ar: 1.5 };
  function parse(t) {
    const o = Object.assign({}, DEF);
    for (const kv of String(t || '').split(/\s+/)) {
      const [k, v] = kv.split('=');
      if (k === 'f' && FRAMES[v]) o.f = v;
      else if (k === 'w') o.w = Math.max(10, Math.min(100, +v || DEF.w));
      else if (k === 'r') o.r = Math.max(-180, Math.min(180, +v || 0));
      else if (k === 'a' && /^[lcr]$/.test(v)) o.a = v;
      else if (k === 'ar' && +v > 0) o.ar = +v;
    }
    return o;
  }
  function attrs(o) { return `f=${o.f} w=${Math.round(o.w)} r=${Math.round(o.r)} a=${o.a} ar=${o.ar}`; }

  /* ---------- 边框：和 Poster 一样的八种 ---------- */
  // pad：上右下左，按照片宽度的比例；cap：说明写在哪（in = 拍立得的下边框里；below = 照片下面）
  const FRAMES = {
    none: { n: '无边框', pad: [0, 0, 0, 0], cap: 'below' },
    white: { n: '白边', pad: [.035, .035, .035, .035], cap: 'below' },
    polaroid: { n: '拍立得', pad: [.055, .055, .2, .055], cap: 'in' },
    shadow: { n: '只加阴影', pad: [0, 0, 0, 0], cap: 'below' },
    round: { n: '圆角细边', pad: [0, 0, 0, 0], cap: 'below' },
    tape: { n: '卷角+胶带', pad: [.04, .04, .04, .04], cap: 'below' },
    torn: { n: '撕边相纸', pad: [.055, .05, .06, .05], cap: 'below' },
    film: { n: '复古齿孔', pad: [.11, .03, .11, .03], cap: 'below' },
  };
  function hash(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; }
  function tornPath(seed) {
    let a = seed || 1; const R = () => ((a = Math.imul(a ^ (a >>> 15), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909), (a >>>= 0) / 4294967296));
    const p = [], n = 30, j = (k) => (R() * k * 1.6).toFixed(2);
    for (let i = 0; i <= n; i++) p.push(`${(i / n * 100).toFixed(2)}% ${j(1.6)}%`);
    for (let i = 1; i <= n; i++) p.push(`${(100 - +j(1.3)).toFixed(2)}% ${(i / n * 100).toFixed(2)}%`);
    for (let i = n - 1; i >= 0; i--) p.push(`${(i / n * 100).toFixed(2)}% ${(100 - +j(1.8)).toFixed(2)}%`);
    for (let i = n - 1; i > 0; i--) p.push(`${j(1.3)}% ${(i / n * 100).toFixed(2)}%`);
    return `polygon(${p.join(',')})`;
  }
  const escA = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  /**
   * 把 <figure class="lt-photo" data-id data-o data-cap> 填好。
   * L：layout() 的结果（cw 正文宽、H 正文高、lh 行高）
   */
  function fill(fig, L) {
    const id = fig.dataset.id, o = parse(fig.dataset.o), cap = fig.dataset.cap || '';
    const rec = get(id) || {};
    const ar = rec.ar || o.ar || 1.5;
    const F = FRAMES[o.f] || FRAMES.white;
    const capH = cap && F.cap === 'below' ? L.lh : 0;
    const th = o.r * Math.PI / 180, cs = Math.abs(Math.cos(th)), sn = Math.abs(Math.sin(th));
    const geo = W => {
      const [t, r, b, l] = F.pad.map(x => x * W);
      const iw = W - l - r, ih = iw / ar, H = t + ih + b + capH;
      return { W, H, t, r, b, l, iw, ih, bw: W * cs + H * sn, bh: W * sn + H * cs };
    };
    let g = geo(L.cw * o.w / 100);
    // 转过之后也不能超出正文宽度，也不能高过一页
    const maxH = Math.max(L.lh * 3, L.H - L.lh * 2);
    for (let i = 0; i < 4 && (g.bw > L.cw + .5 || g.bh > maxH + .5); i++) g = geo(g.W * Math.min(L.cw / g.bw, maxH / g.bh));
    // 占的高度凑成整行，下面的字还对得上横线
    const total = Math.ceil((g.bh + 4) / L.lh) * L.lh, vpad = (total - g.H) / 2;
    const al = o.a === 'l' ? 'left' : o.a === 'r' ? 'right' : 'center';
    const side = (g.bw - g.W) / 2;
    fig.className = 'lt-photo';
    fig.setAttribute('style', `margin:0 0 var(--lh);height:${total.toFixed(1)}px;padding:${vpad.toFixed(1)}px ${side.toFixed(1)}px;text-align:${al}`);
    const px = v => v.toFixed(1) + 'px';
    const u = Math.max(4, g.W * .02);
    let phb = `padding:${px(g.t)} ${px(g.r)} ${px(g.b)} ${px(g.l)}`;
    let extra = '';
    if (o.f === 'torn') phb += `;clip-path:${tornPath(hash(id))}`;
    if (o.f === 'tape') { const c = Math.round(g.W * .09); phb += `;clip-path:polygon(0 0,100% 0,100% calc(100% - ${c}px),calc(100% - ${c}px) 100%,0 100%)`; extra = `<i class="ph-tp" style="width:${px(g.W * .34)};height:${px(g.W * .085)};top:${px(-g.W * .035)}"></i><i class="ph-fold" style="width:${c}px;height:${c}px"></i>`; }
    if (o.f === 'film') {
      const hw = u * 1.6, hh = u * 1.25, gap = u * 1.4, y = (g.t - hh) / 2;
      phb += `;background-image:repeating-linear-gradient(90deg,transparent 0 ${px(gap)},#ece6d6 ${px(gap)} ${px(gap + hw)},transparent ${px(gap + hw)} ${px(gap * 2 + hw)}),repeating-linear-gradient(90deg,transparent 0 ${px(gap)},#ece6d6 ${px(gap)} ${px(gap + hw)},transparent ${px(gap + hw)} ${px(gap * 2 + hw)});background-size:100% ${px(hh)},100% ${px(hh)};background-position:0 ${px(y)},0 calc(100% - ${px(y)});background-repeat:no-repeat`;
    }
    const capIn = cap && F.cap === 'in' ? `<div class="ph-cap in" style="height:${px(g.b)};font-size:${px(Math.max(11, Math.min(L.fs * 1.05, g.b * .34)))}">${escA(cap)}</div>` : '';
    const capBelow = cap && F.cap === 'below' ? `<div class="ph-cap" style="height:${px(capH)};line-height:${px(capH)}">${escA(cap)}</div>` : '';
    const img = rec.src ? `<img src="${rec.src}" alt="${escA(cap)}" draggable="false" style="width:${px(g.iw)};height:${px(g.ih)}">` : `<span class="ph-miss" style="width:${px(g.iw)};height:${px(g.ih)}">照片不在这台设备上</span>`;
    fig.innerHTML = `<div class="ph ph-${o.f}" style="width:${px(g.W)};transform:rotate(${o.r}deg)"><div class="phb" style="${phb}">${img}${capIn}</div>${capBelow}${extra}</div>`;
    return g;
  }

  window.LetterPhotos = { ready, get, put, gc, fromFile, fromSrc, absorb, embed, parse, attrs, fill, FRAMES, DEF };
})();
