/* 写信 · Letter —— 纸面装饰（程序画的线描 SVG，导出时随纸一起带走） */
'use strict';
(function () {
  const r1 = n => Math.round(n * 10) / 10;
  function rng(seed) { let s = (seed * 9973 + 12345) % 2147483647; if (s <= 0) s += 2147483646; const f = () => (s = s * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 12; i++) f(); return f; }
  function mix(a, b, t) {
    const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
    const A = p(a), B = p(b);
    return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join('');
  }
  const svgURL = (w, h, body) => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='${r1(w)}' height='${r1(h)}' viewBox='0 0 ${r1(w)} ${r1(h)}'><g opacity='.72'>${body}</g></svg>`)}")`;

  /* ---------- 小零件 ---------- */
  function leaf(x, y, ang, len, wid) {
    const c = Math.cos(ang), s = Math.sin(ang), tx = x + c * len, ty = y + s * len;
    const nx = -s * wid, ny = c * wid, mx = x + c * len * .5, my = y + s * len * .5;
    return `M${r1(x)} ${r1(y)}Q${r1(mx + nx)} ${r1(my + ny)} ${r1(tx)} ${r1(ty)}Q${r1(mx - nx)} ${r1(my - ny)} ${r1(x)} ${r1(y)}Z`;
  }
  function growBranch(x, y, ang, len, depth, R, out, o) {
    const bend = (R() - .5) * .5;
    const x2 = x + Math.cos(ang) * len, y2 = y + Math.sin(ang) * len;
    const cx = (x + x2) / 2 + Math.cos(ang + Math.PI / 2) * len * bend * .4, cy = (y + y2) / 2 + Math.sin(ang + Math.PI / 2) * len * bend * .4;
    out.stems.push(`<path d='M${r1(x)} ${r1(y)}Q${r1(cx)} ${r1(cy)} ${r1(x2)} ${r1(y2)}' stroke-width='${r1(.6 + depth * .45)}'/>`);
    const n = Math.max(2, Math.round(len / o.leafStep));
    for (let i = 1; i <= n; i++) {
      const t = i / (n + .4), px = (1 - t) * (1 - t) * x + 2 * (1 - t) * t * cx + t * t * x2, py = (1 - t) * (1 - t) * y + 2 * (1 - t) * t * cy + t * t * y2;
      const side = i % 2 ? 1 : -1;
      out.leaves.push(leaf(px, py, ang + side * (.7 + R() * .35), o.leafLen * (.7 + R() * .5), o.leafLen * .26));
    }
    out.leaves.push(leaf(x2, y2, ang + (R() - .5) * .3, o.leafLen * 1.05, o.leafLen * .28));
    if (depth > 0) {
      growBranch(x + (x2 - x) * .45, y + (y2 - y) * .45, ang - .55 - R() * .3, len * .62, depth - 1, R, out, o);
      if (R() > .3) growBranch(x + (x2 - x) * .7, y + (y2 - y) * .7, ang + .5 + R() * .3, len * .5, depth - 1, R, out, o);
    }
  }
  function flower5(cx, cy, r, ang = 0) {
    let d = '';
    for (let i = 0; i < 5; i++) { const a = ang + i * Math.PI * 2 / 5; d += `<circle cx='${r1(cx + Math.cos(a) * r * .62)}' cy='${r1(cy + Math.sin(a) * r * .62)}' r='${r1(r * .5)}'/>`; }
    return d;
  }

  // 地标：页底一条线描（地面、水面）+ 右上角太阳飞鸟
  function landmark(W, H, m, dark, lw, art, acc) {
    const c = dark ? '#b4bfcb' : '#4b5866', o = dark ? '#f0a77a' : '#d0613a';
    const h = Math.round(H * .15), w = W, k = (h * .9) / 100, x0 = w * .62 - lw * k / 2;
    const ground = `<path d='M0 ${r1(h - 6)}H${w}' stroke='${c}' stroke-width='.9' opacity='.5'/>` + [.08, .2, .32, .82, .92].map((fx, i) => `<path d='M${r1(w * fx)} ${r1(h - 2.5)}q6 -3 12 0t12 0' stroke='${c}' stroke-width='.7' fill='none' opacity='.4'/>`).join('');
    const body = `${ground}<g transform='translate(${r1(x0)} ${r1(h - 6 - 96 * k)}) scale(${r1(k * 1000) / 1000})' fill='none' stroke='${c}' stroke-width='${r1(1.1 / k * .9)}' stroke-linecap='round' stroke-linejoin='round'>${art.replace(/fill='C'/g, `fill='${c}'`).replace(/fill='O'/g, `fill='${o}'`)}</g>`;
    const tw = 90, th = 56, pk = dark ? '#f39ac8' : '#d0457f', cy = dark ? '#7fe0f0' : '#2aa0b8';
    const gull = (x, y, k) => `<path d='M${x - 7 * k} ${y}Q${x - 3.5 * k} ${y - 5 * k} ${x} ${y}Q${x + 3.5 * k} ${y - 5 * k} ${x + 7 * k} ${y}' stroke-width='${(.9 + k * .2).toFixed(2)}'/>`;
    const ACC = {
      // 海鸥：几只大小不一、高低错开
      gulls: `<g fill='none' stroke='${c}' stroke-linecap='round'>${gull(62, 18, 1.5)}${gull(40, 30, 1.1)}${gull(76, 36, .8)}${gull(22, 16, .7)}</g>`,
      // 日出：地平线上半个太阳和光芒
      sunrise: `<g fill='none' stroke='${o}' stroke-linecap='round' stroke-opacity='.65'><path d='M36 40a18 18 0 0 1 36 0' fill='${o}' fill-opacity='.13' stroke-width='.9'/>${[-70, -45, -20, 0, 20, 45, 70].map(a => { const r = a * Math.PI / 180, x = 54 + Math.sin(r) * 23, y = 40 - Math.cos(r) * 23, x2 = 54 + Math.sin(r) * 29, y2 = 40 - Math.cos(r) * 29; return `<path d='M${r1(x)} ${r1(y)}L${r1(x2)} ${r1(y2)}' stroke-width='.9'/>`; }).join('')}<path d='M24 40H86M32 45H78' stroke='${c}' stroke-opacity='.5' stroke-width='.8'/></g>`,
      // 飞机：一架小飞机拖着虚线
      plane: `<g fill='none' stroke='${c}' stroke-linecap='round' stroke-linejoin='round'><path d='M4 46C22 44 36 36 52 24' stroke-dasharray='2 3' stroke-width='.8' opacity='.6'/><g transform='translate(64 18) rotate(-35)'><path d='M-12 0H12Q15 0 15 1.4Q15 2.8 12 2.8H-12Z' fill='${c}' fill-opacity='.12' stroke-width='.9'/><path d='M-1 1.4L-7 -8H-3.5L5 1.4M-1 1.4L-7 10.8H-3.5L5 1.4M-11 1.4L-14 -4H-11.5L-8 1.4' fill='${c}' fill-opacity='.12' stroke-width='.8'/></g></g>`,
      // 霓虹灯：一块会发光的小招牌
      neon: `<g fill='none' stroke-linecap='round' stroke-linejoin='round'><rect x='26' y='8' width='54' height='32' rx='7' stroke='${pk}' stroke-width='3.2' stroke-opacity='.18'/><rect x='26' y='8' width='54' height='32' rx='7' stroke='${pk}' stroke-width='1.1' stroke-opacity='.8'/><path d='M44 32C32 25 33 16 39 16C42 16 44 19 44 20C44 19 46 16 49 16C55 16 56 25 44 32ZM66 15L68 20.5L73.5 20.5L69 24L70.7 29.5L66 26.2L61.3 29.5L63 24L58.5 20.5L64 20.5Z' stroke='${cy}' stroke-width='2.8' stroke-opacity='.18'/><path d='M44 32C32 25 33 16 39 16C42 16 44 19 44 20C44 19 46 16 49 16C55 16 56 25 44 32ZM66 15L68 20.5L73.5 20.5L69 24L70.7 29.5L66 26.2L61.3 29.5L63 24L58.5 20.5L64 20.5Z' stroke='${cy}' stroke-width='1' stroke-opacity='.85'/><path d='M53 40v8M48 48h10' stroke='${c}' stroke-width='.8' stroke-opacity='.5'/></g>`,
      // 富士山：雪顶和一轮红日
      fuji: `<g fill='none' stroke='${c}' stroke-linecap='round' stroke-linejoin='round'><circle cx='70' cy='14' r='7' fill='${o}' fill-opacity='.35' stroke='none'/><path d='M8 48L32 22Q36 18 40 18H48Q52 18 56 22L84 48' fill='${c}' fill-opacity='.06' stroke-width='.9'/><path d='M34 24L38 29L42 25L46 30L50 25L54 25' stroke-width='.8'/><path d='M14 52H80' stroke-width='.7' opacity='.5'/></g>`,
    };
    const tr = ACC[acc] || ACC.sunrise;
    return { layers: [{ img: svgURL(w, h, body), w, h, pos: 'left bottom' }, { img: svgURL(tw, th, tr), w: tw, h: th, pos: `right ${Math.round(m * .45)}px top ${Math.round(m * .4)}px` }], reserveBottom: Math.max(0, h - m * .5) };
  }

  /* ---------- 各款装饰 ---------- */
  // 每款返回 { layers:[{img,w,h,pos}], reserveBottom }
  const DECORS = {
    none: { n: '无', draw: () => ({ layers: [] }) },

    branch: {
      n: '草木', draw(W, H, m, dark) {
        const col = dark ? '#b9c7a5' : '#5c6b45';
        const w = Math.min(W * .3, 200), h = Math.min(W * .27, 175);
        const R = rng(11), out = { stems: [], leaves: [] };
        growBranch(w + 6, -6, Math.PI * .78, h * .78, 3, R, out, { leafStep: 15, leafLen: 15 });
        const top = `<g fill='none' stroke='${col}' stroke-linecap='round' opacity='.55'>${out.stems.join('')}</g><path d='${out.leaves.join('')}' fill='${col}' fill-opacity='.16' stroke='${col}' stroke-opacity='.5' stroke-width='.7'/>`;
        const R2 = rng(5), out2 = { stems: [], leaves: [] };
        const w2 = w * .6, h2 = h * .55;
        growBranch(-6, h2 + 6, -Math.PI * .28, h2 * .8, 2, R2, out2, { leafStep: 13, leafLen: 12 });
        const bot = `<g fill='none' stroke='${col}' stroke-linecap='round' opacity='.5'>${out2.stems.join('')}</g><path d='${out2.leaves.join('')}' fill='${col}' fill-opacity='.14' stroke='${col}' stroke-opacity='.45' stroke-width='.7'/>`;
        return { layers: [{ img: svgURL(w, h, top), w, h, pos: 'right top' }, { img: svgURL(w2, h2, bot), w: w2, h: h2, pos: 'left bottom' }] };
      },
    },

    lily: {
      n: '百合', draw(W, H, m, dark) {
        const col = dark ? '#d8cfbd' : '#5a5348';
        const s = Math.min(W * .16, 110), w = s, h = s * 1.25;
        const cx = w * .52, cy = h * .34;
        let d = '';
        const petals = [[-2.2, 1], [-1.45, 1.08], [-.7, 1], [-2.75, .8], [-.15, .82], [1.9, .62]];
        for (const [a, k] of petals) {
          const L = s * .4 * k, c = Math.cos(a), sn = Math.sin(a), tx = cx + c * L, ty = cy + sn * L;
          const nx = -sn * L * .28, ny = c * L * .28;
          const curl = a < -1.4 ? 1 : -1;
          d += `<path d='M${r1(cx)} ${r1(cy)}C${r1(cx + c * L * .35 + nx)} ${r1(cy + sn * L * .35 + ny)} ${r1(tx + nx * .6)} ${r1(ty + ny * .6)} ${r1(tx + curl * nx * .3 + c * 6)} ${r1(ty + curl * ny * .3 + sn * 6)}C${r1(tx - nx * .4)} ${r1(ty - ny * .4)} ${r1(cx + c * L * .4 - nx)} ${r1(cy + sn * L * .4 - ny)} ${r1(cx)} ${r1(cy)}Z'/>`;
          d += `<path d='M${r1(cx)} ${r1(cy)}Q${r1(cx + c * L * .5 + nx * .2)} ${r1(cy + sn * L * .5 + ny * .2)} ${r1(tx)} ${r1(ty)}' stroke-width='.5' opacity='.6'/>`;
        }
        for (let i = 0; i < 5; i++) {
          const a = -1.9 + i * .28, L = s * .3;
          const tx = cx + Math.cos(a) * L, ty = cy + Math.sin(a) * L;
          d += `<path d='M${r1(cx)} ${r1(cy)}Q${r1(cx + Math.cos(a) * L * .6)} ${r1(cy + Math.sin(a) * L * .4)} ${r1(tx)} ${r1(ty)}' stroke-width='.5'/><ellipse cx='${r1(tx)}' cy='${r1(ty)}' rx='2.4' ry='1.1' transform='rotate(${r1(a * 57.3)} ${r1(tx)} ${r1(ty)})' fill='${col}' fill-opacity='.5'/>`;
        }
        d += `<path d='M${r1(cx)} ${r1(cy + 4)}C${r1(cx + 4)} ${r1(h * .6)} ${r1(cx - 10)} ${r1(h * .82)} ${r1(cx - 16)} ${r1(h - 2)}'/>`;
        d += `<path d='${leaf(cx - 2, h * .68, Math.PI * .85, s * .28, s * .05)}${leaf(cx - 6, h * .8, -.4, s * .3, s * .05)}' fill='${col}' fill-opacity='.08'/>`;
        const body = `<g transform='rotate(-14 ${r1(cx)} ${r1(cy)})' fill='none' stroke='${col}' stroke-width='.85' stroke-linecap='round' stroke-linejoin='round' opacity='.55'>${d}</g>`;
        return { layers: [{ img: svgURL(w, h, body), w, h, pos: `right ${Math.round(m * .55)}px top ${Math.round(m * .45)}px` }] };
      },
    },

    plum: {
      n: '梅花', draw(W, H, m, dark) {
        const ink = dark ? '#cfc4b2' : '#3c302a', pet = dark ? '#e7a3ad' : '#c4495d';
        const k = Math.min(W * .3, 200) / 200, w = 200 * k, h = 230 * k;
        const P = (x, y) => `${r1(x * k)} ${r1(y * k)}`;
        const br = (pts, w0, w1) => pts.slice(1).map((p, i) => { const q = pts[i], sw = w0 + (w1 - w0) * i / Math.max(1, pts.length - 2); return `<path d='M${P(q[0], q[1])}L${P(p[0], p[1])}' stroke-width='${r1(sw * k)}'/>`; }).join('');
        const stems = br([[202, 230], [170, 196], [176, 160], [140, 128], [148, 92], [112, 60], [92, 30]], 6, 2)
          + br([[176, 160], [120, 170], [88, 160], [60, 172]], 3, 1.2) + br([[140, 128], [104, 118], [80, 96]], 2.6, 1.1)
          + br([[148, 92], [182, 70], [196, 44]], 2.4, 1.1) + br([[112, 60], [84, 64]], 1.8, 1);
        const blos = [[92, 30, 9], [84, 64, 8], [104, 118, 9], [80, 96, 7], [60, 172, 9], [120, 170, 8], [182, 70, 8], [196, 44, 7], [166, 192, 7], [140, 128, 7]];
        const fl = blos.map(([x, y, r], i) => `<g>${flower5(x * k, y * k, r * k, i * .7)}</g><circle cx='${r1(x * k)}' cy='${r1(y * k)}' r='${r1(1.6 * k)}' fill='${ink}' fill-opacity='.6' stroke='none'/>`).join('');
        const buds = [[100, 22], [70, 88], [50, 166], [190, 36], [90, 152], [128, 52]].map(([x, y]) => `<circle cx='${r1(x * k)}' cy='${r1(y * k)}' r='${r1(3.2 * k)}' fill='${pet}' fill-opacity='.55' stroke='none'/>`).join('');
        const body = `<g fill='none' stroke='${ink}' stroke-linecap='round' opacity='.5'>${stems}</g><g fill='${pet}' fill-opacity='.22' stroke='${pet}' stroke-opacity='.55' stroke-width='.6'>${fl}${buds}</g>`;
        // 右上角一小枝
        const tw = 90, th = 64;
        const acc = `<g fill='none' stroke='${ink}' stroke-linecap='round' opacity='.5'><path d='M92 6L62 20' stroke-width='2.2'/><path d='M62 20L40 16' stroke-width='1.5'/><path d='M62 20L20 32' stroke-width='1.3'/></g><g fill='${pet}' fill-opacity='.22' stroke='${pet}' stroke-opacity='.55' stroke-width='.6'>${flower5(62, 22, 7, .4)}${flower5(22, 33, 6, 1.1)}<circle cx='40' cy='14' r='2.6' fill-opacity='.55' stroke='none'/><circle cx='78' cy='10' r='2.2' fill-opacity='.55' stroke='none'/></g>`;
        return { layers: [{ img: svgURL(w, h, body), w, h, pos: 'right bottom' }, { img: svgURL(tw, th, acc), w: tw, h: th, pos: `right ${Math.round(m * .35)}px top ${Math.round(m * .3)}px` }] };
      },
    },

    bamboo: {
      n: '竹影', draw(W, H, m, dark) {
        const ink = dark ? '#c9d2bf' : '#34402e';
        const w = Math.min(W * .26, 170), h = Math.min(W * .4, 260);
        const R = rng(41);
        let d = '';
        const stalk = (x0, lean, wid, segs) => {
          let y = h + 4, x = x0;
          for (let i = 0; i < segs; i++) {
            const sl = h / segs * (.85 + R() * .3), x2 = x + lean * sl, y2 = y - sl;
            d += `<path d='M${r1(x)} ${r1(y - 2)}L${r1(x2)} ${r1(y2 + 2)}' stroke='${ink}' stroke-width='${wid}' stroke-opacity='.42' stroke-linecap='butt'/>`;
            d += `<path d='M${r1(x2 - wid * .7)} ${r1(y2 + 1)}q${r1(wid * .7)} -2 ${r1(wid * 1.4)} 0' stroke='${ink}' stroke-width='1.3' fill='none' stroke-opacity='.7'/>`;
            if (R() > .45 && i > 0) { // 一簇竹叶
              const side = R() > .5 ? 1 : -1;
              for (let k = 0; k < 3 + Math.floor(R() * 2); k++) {
                const a = (side > 0 ? -.35 : Math.PI + .35) + (R() - .5) * .9 + (k - 1) * .28 * side;
                d += `<path d='${leaf(x2, y2, a, 24 + R() * 14, 4.6)}' fill='${ink}' fill-opacity='.55' stroke='none'/>`;
              }
            }
            x = x2; y = y2;
          }
        };
        stalk(w * .35, .06, 5, 5); stalk(w * .6, -.04, 3.6, 4);
        const aw = 96, ah = 80;
        let acc = `<path d='M98 8Q70 12 46 22' stroke='${ink}' stroke-width='1.6' stroke-opacity='.5' fill='none'/>`;
        [[46, 22, 2.2], [46, 22, 2.6], [60, 17, 2.05], [60, 17, 2.45], [74, 13, 2.3], [46, 22, 1.85]].forEach(([x, y, a], i) => { acc += `<path d='${leaf(x, y, a, 26 + (i % 3) * 6, 4.4)}' fill='${ink}' fill-opacity='.5'/>`; });
        return { layers: [{ img: svgURL(w, h, d), w, h, pos: 'left bottom' }, { img: svgURL(aw, ah, acc), w: aw, h: ah, pos: `right ${Math.round(m * .3)}px top ${Math.round(m * .25)}px` }] };
      },
    },

    ginkgo: {
      n: '银杏', draw(W, H, m, dark) {
        const col = dark ? '#e6c46a' : '#c9962e', st = dark ? '#d9c08a' : '#8a6a2a';
        const w = Math.min(W * .3, 200), h = Math.min(W * .3, 200);
        const R = rng(57);
        const fan = (x, y, sz, ang) => {
          const a = ang, c = Math.cos(a), sn = Math.sin(a);
          const P = (u, v) => `${r1(x + (u * c - v * sn) * sz)} ${r1(y + (u * sn + v * c) * sz)}`;
          let p = `<path d='M${P(0, 0)}L${P(0, -.55)}' stroke='${st}' stroke-width='.8' fill='none'/>`;
          p += `<path d='M${P(0, 0)}C${P(-.25, .2)} ${P(-.7, .45)} ${P(-.62, .95)}Q${P(-.3, 1.1)} ${P(-.04, .95)}L${P(0, .78)}L${P(.04, .95)}Q${P(.3, 1.1)} ${P(.62, .95)}C${P(.7, .45)} ${P(.25, .2)} ${P(0, 0)}Z' fill='${col}' fill-opacity='.38' stroke='${st}' stroke-width='.6'/>`;
          for (let k = -3; k <= 3; k++) p += `<path d='M${P(0, .05)}L${P(k * .15, .95)}' stroke='${st}' stroke-width='.3' opacity='.5'/>`;
          return p;
        };
        let d = '';
        const spots = [[.72, .2, 34, .5], [.45, .32, 26, -.4], [.84, .55, 24, 1.1], [.58, .72, 18, 2.4], [.28, .12, 20, .9], [.9, .86, 15, -.8]];
        for (const [fx, fy, sz, a] of spots) d += fan(w * fx, h * fy, sz * (.85 + R() * .3), a + (R() - .5) * .3);
        let bt = ''; [[22, 34, 22, 2.6], [52, 40, 18, .4], [80, 30, 15, -1.2]].forEach(([x, y, sz, a]) => { bt += fan(x, y, sz, a); });
        return { layers: [{ img: svgURL(w, h, d), w, h, pos: `right ${Math.round(m * .3)}px top ${Math.round(m * .3)}px` }, { img: svgURL(110, 62, bt), w: 110, h: 62, pos: `left ${Math.round(m * .4)}px bottom ${Math.round(m * .3)}px` }] };
      },
    },

    cloud: {
      n: '祥云', draw(W, H, m, dark) {
        const col = dark ? '#e0b48a' : '#b0533c';
        const cloud = (sc, flip) => {
          const g = (x, y, r) => `M${r1(x + r)} ${r1(y)}a${r1(r)} ${r1(r)} 0 1 0 ${r1(-r * .5)} ${r1(r * .87)}a${r1(r * .55)} ${r1(r * .55)} 0 1 1 ${r1(-r * .2)} ${r1(-r * .9)}`;
          let d = `<path d='${g(30, 30, 16)}${g(58, 22, 12)}${g(80, 34, 9)}' />`;
          d += `<path d='M12 44C30 50 60 50 92 40C104 36 112 40 118 46M20 48C40 56 70 56 96 48' />`;
          d += `<path d='M26 46c-6 4-8 10-4 14c4 3 9 0 8-4' />`;
          return `<g transform='translate(${flip ? 130 * sc : 0} 0) scale(${flip ? -sc : sc} ${sc})' fill='none' stroke='${col}' stroke-width='${r1(1.4 / sc)}' stroke-linecap='round' opacity='.75'>${d}</g>`;
        };
        const sc = Math.min(W / 560, 1.2), w = 130 * sc, h = 66 * sc;
        return { layers: [{ img: svgURL(w, h, cloud(sc, false)), w, h, pos: `left ${Math.round(m * .25)}px top ${Math.round(m * .2)}px` }, { img: svgURL(w, h, cloud(sc, true)), w, h, pos: `right ${Math.round(m * .25)}px bottom ${Math.round(m * .15)}px` }] };
      },
    },

    /* ---------- 小动物（主图 + 另一个角的小点缀） ---------- */
    dog: { n: '小狗', draw(W, H, m, dark) {
      const c = dark ? '#d8cdb8' : '#6a5440', red = dark ? '#e39a8a' : '#c0503c';
      const body = `<g fill='none' stroke='${c}' stroke-width='1.3' stroke-linecap='round' stroke-linejoin='round'>
        <path d='M40 104C28 104 26 74 38 62C48 52 72 52 82 62C94 74 92 104 80 104Z' fill='${c}' fill-opacity='.07'/>
        <circle cx='60' cy='42' r='19' fill='${c}' fill-opacity='.07'/>
        <path d='M44 30C34 30 30 46 34 58C38 60 42 56 43 50'/><path d='M76 30C86 30 90 46 86 58C82 60 78 56 77 50'/>
        <circle cx='53' cy='40' r='1.8' fill='${c}' stroke='none'/><circle cx='67' cy='40' r='1.8' fill='${c}' stroke='none'/>
        <ellipse cx='60' cy='47.5' rx='3.6' ry='2.6' fill='${c}' stroke='none'/><path d='M60 50.5V54M55 55q5 4 10 0'/>
        <path d='M52 80V102M68 80V102M47 103q5-3 10 0M63 103q5-3 10 0'/><path d='M82 94C100 92 104 78 98 70'/>
        <path d='M45 60q15 9 30 0' stroke='${red}' stroke-width='2'/><circle cx='60' cy='66' r='2.6' fill='${red}' fill-opacity='.6' stroke='none'/></g>`;
      const paw = (x, y, a) => `<g transform='translate(${x} ${y}) rotate(${a})' fill='${c}' fill-opacity='.3'><ellipse cx='0' cy='4' rx='5' ry='4'/><circle cx='-5.5' cy='-3' r='2'/><circle cx='-2' cy='-6' r='2'/><circle cx='2' cy='-6' r='2'/><circle cx='5.5' cy='-3' r='2'/></g>`;
      const acc = paw(16, 52, -30) + paw(38, 36, -20) + paw(58, 44, -30) + paw(80, 26, -20);
      const k = Math.min(W * .2, 140) / 120;
      return { layers: [{ img: svgURL(120 * k, 110 * k, `<g transform='scale(${r1(k * 100) / 100})'>${body}</g>`), w: 120 * k, h: 110 * k, pos: `right ${Math.round(m * .4)}px bottom ${Math.round(m * .3)}px` }, { img: svgURL(96, 62, acc), w: 96, h: 62, pos: `right ${Math.round(m * .35)}px top ${Math.round(m * .3)}px` }] };
    } },
    cat: { n: '小猫', draw(W, H, m, dark) {
      const c = dark ? '#d8cdb8' : '#5e5048', y = dark ? '#e6b07a' : '#c98a4a';
      const body = `<g fill='none' stroke='${c}' stroke-width='1.3' stroke-linecap='round' stroke-linejoin='round'>
        <path d='M38 104C30 96 32 70 44 62C52 56 68 56 76 62C88 70 90 96 82 104Z' fill='${c}' fill-opacity='.07'/>
        <path d='M42 46C42 30 50 24 60 24C70 24 78 30 78 46C78 56 70 62 60 62C50 62 42 56 42 46Z' fill='${c}' fill-opacity='.07'/>
        <path d='M44 34L44 15L56 25M76 34L76 15L64 25'/><path d='M51 42q3-3 6 0M63 42q3-3 6 0'/>
        <path d='M58.5 47.5h3l-1.5 2z' fill='${c}'/><path d='M60 49.5q-2 3-5 2M60 49.5q2 3 5 2'/>
        <path d='M48 49l-12-2M48 52l-12 2M72 49l12-2M72 52l12 2' stroke-width='.8'/>
        <path d='M56 28l1 5M60 27v6M64 28l-1 5' stroke-width='.9'/><path d='M48 104q4-4 8 0M64 104q4-4 8 0'/>
        <path d='M82 100C102 104 110 86 98 77C94 74 89 78 93 82'/></g>`;
      const acc = `<g fill='none' stroke='${y}' stroke-width='1.1' stroke-linecap='round'><circle cx='62' cy='26' r='16' fill='${y}' fill-opacity='.12'/><path d='M48 20q14 8 28-2M47 30q15 8 30-4M54 12q8 14 4 30M66 11q-6 15 2 31'/><path d='M46 34C30 44 34 56 16 54C8 53 6 58 2 56'/></g>`;
      const k = Math.min(W * .2, 140) / 120;
      return { layers: [{ img: svgURL(120 * k, 110 * k, `<g transform='scale(${r1(k * 100) / 100})'>${body}</g>`), w: 120 * k, h: 110 * k, pos: `right ${Math.round(m * .4)}px bottom ${Math.round(m * .3)}px` }, { img: svgURL(84, 60, acc), w: 84, h: 60, pos: `right ${Math.round(m * .35)}px top ${Math.round(m * .3)}px` }] };
    } },
    elephant: { n: '大象', draw(W, H, m, dark) {
      const c = dark ? '#c9cfd6' : '#56606b', b = dark ? '#a9c8e0' : '#5a8cb8';
      const body = `<g fill='none' stroke='${c}' stroke-width='1.3' stroke-linecap='round' stroke-linejoin='round'>
        <path d='M54 40C70 30 106 30 118 46C126 58 124 78 116 84V102H104V88H76V102H64V84C56 80 52 70 52 60' fill='${c}' fill-opacity='.07'/>
        <path d='M54 40C44 30 28 32 24 44C20 56 24 66 30 72C32 80 30 90 22 96C18 99 20 104 26 102C38 96 42 84 40 74C46 70 52 66 52 60' fill='${c}' fill-opacity='.07'/>
        <path d='M56 42C68 40 76 52 72 64C70 72 60 74 54 68' fill='${c}' fill-opacity='.06'/>
        <circle cx='37' cy='48' r='1.8' fill='${c}' stroke='none'/><path d='M36 66q6 4 12 1' stroke-width='1.6'/>
        <path d='M120 56q9 8 4 18M65 102h-3M105 102h-3'/></g>`;
      const acc = `<g fill='${b}' fill-opacity='.35' stroke='none'><path d='M30 40q-6 8 0 12q6-4 0-12z'/><path d='M46 26q-6 8 0 12q6-4 0-12z'/><path d='M62 34q-6 8 0 12q6-4 0-12z'/><path d='M50 4q-5 7 0 10q5-3 0-10z'/></g>`;
      const k = Math.min(W * .22, 160) / 140;
      return { layers: [{ img: svgURL(140 * k, 110 * k, `<g transform='scale(${r1(k * 100) / 100})'>${body}</g>`), w: 140 * k, h: 110 * k, pos: `right ${Math.round(m * .4)}px bottom ${Math.round(m * .3)}px` }, { img: svgURL(80, 56, acc), w: 80, h: 56, pos: `right ${Math.round(m * .4)}px top ${Math.round(m * .3)}px` }] };
    } },
    dragonfly: { n: '蜻蜓', draw(W, H, m, dark) {
      const c = dark ? '#b7d3cf' : '#3f6c69', g = dark ? '#c9d6a6' : '#5f7a3a';
      const wing = (cx, cy, ry, a) => `<ellipse cx='${cx}' cy='${cy}' rx='6.5' ry='${ry}' transform='rotate(${a} ${cx} ${cy})' fill='${c}' fill-opacity='.09'/><path d='M${cx} ${cy - ry * .85}L${cx} ${cy + ry * .85}' transform='rotate(${a} ${cx} ${cy})' stroke-width='.5'/>`;
      const body = `<g transform='rotate(-22 60 45)' fill='none' stroke='${c}' stroke-width='1.1' stroke-linecap='round'>
        ${wing(30, 22, 22, 18)}${wing(30, 68, 22, -18)}${wing(41, 24, 20, 38)}${wing(41, 66, 20, -38)}
        <circle cx='17' cy='45' r='5' fill='${c}' fill-opacity='.25'/><ellipse cx='30' cy='45' rx='8' ry='4.5' fill='${c}' fill-opacity='.2'/>
        <path d='M38 45H112' stroke-width='2.2'/><path d='M50 42.5v5M60 42.5v5M70 42.5v5M80 42.5v5M90 42.5v5M100 42.5v5' stroke-width='.6'/></g>`;
      const reed = `<g fill='none' stroke='${g}' stroke-width='1.2' stroke-linecap='round'><path d='M20 110C22 80 18 50 26 20'/><path d='M40 110C40 84 44 60 40 36'/><path d='M58 110C56 90 62 74 70 58'/><path d='M8 110C14 96 6 86 0 80'/></g><g fill='${g}' fill-opacity='.35'><ellipse cx='26' cy='24' rx='3' ry='9'/><ellipse cx='40' cy='40' rx='3' ry='8'/></g>`;
      const k = Math.min(W * .2, 140) / 120;
      return { layers: [{ img: svgURL(120 * k, 90 * k, `<g transform='scale(${r1(k * 100) / 100})'>${body}</g>`), w: 120 * k, h: 90 * k, pos: `right ${Math.round(m * .35)}px top ${Math.round(m * .25)}px` }, { img: svgURL(76, 110, reed), w: 76, h: 110, pos: `left ${Math.round(m * .3)}px bottom 0` }] };
    } },
    butterfly: { n: '蝴蝶', draw(W, H, m, dark) {
      const c = dark ? '#e0cfa8' : '#6b5232', o = dark ? '#f0b36a' : '#d98c3f', pk = dark ? '#eaa3b4' : '#c95a78';
      const fly = (col) => `<g fill='none' stroke='${c}' stroke-width='1.1' stroke-linejoin='round' stroke-linecap='round'>
        <path d='M53 40C30 10 8 22 14 40C18 52 40 50 53 46Z' fill='${col}' fill-opacity='.2'/><path d='M57 40C80 10 102 22 96 40C92 52 70 50 57 46Z' fill='${col}' fill-opacity='.2'/>
        <path d='M53 48C36 52 24 70 34 78C44 84 52 66 54 52Z' fill='${col}' fill-opacity='.14'/><path d='M57 48C74 52 86 70 76 78C66 84 58 66 56 52Z' fill='${col}' fill-opacity='.14'/>
        <ellipse cx='55' cy='46' rx='2.6' ry='15' fill='${c}' fill-opacity='.35'/><path d='M54 32C50 20 44 16 40 14M56 32C60 20 66 16 70 14'/>
        <circle cx='40' cy='14' r='1.4' fill='${c}'/><circle cx='70' cy='14' r='1.4' fill='${c}'/>
        <circle cx='28' cy='30' r='3' fill='${c}' fill-opacity='.35'/><circle cx='82' cy='30' r='3' fill='${c}' fill-opacity='.35'/><circle cx='38' cy='68' r='2' fill='${c}' fill-opacity='.35'/><circle cx='72' cy='68' r='2' fill='${c}' fill-opacity='.35'/></g>`;
      const k = Math.min(W * .17, 120) / 110;
      const sm = `<g transform='translate(66 0) scale(.5) rotate(18 55 45)'>${fly(pk)}</g><g fill='${pk}' fill-opacity='.22' stroke='${pk}' stroke-opacity='.5' stroke-width='.6'>${flower5(20, 70, 7, .3)}${flower5(44, 82, 5.5, 1)}</g><path d='M20 76V100M44 86V100' stroke='${c}' stroke-opacity='.4' fill='none'/>`;
      return { layers: [{ img: svgURL(110 * k, 90 * k, `<g transform='scale(${r1(k * 100) / 100}) rotate(-12 55 45)'>${fly(o)}</g>`), w: 110 * k, h: 90 * k, pos: `right ${Math.round(m * .35)}px top ${Math.round(m * .25)}px` }, { img: svgURL(124, 100, sm), w: 124, h: 100, pos: `left ${Math.round(m * .3)}px bottom ${Math.round(m * .1)}px` }] };
    } },

    /* ---------- 城市地标（页底一条线描 + 右上角太阳飞鸟） ---------- */
    opera: { n: '悉尼歌剧院', draw: (W, H, m, dark) => landmark(W, H, m, dark, 160, `
        <path d='M18 86C22 60 38 44 58 40C52 56 50 72 52 86' fill='C' fill-opacity='.08'/><path d='M46 86C50 58 66 40 90 33C84 52 82 70 84 86' fill='C' fill-opacity='.08'/>
        <path d='M78 86C82 60 96 46 116 41C112 58 110 72 112 86' fill='C' fill-opacity='.08'/><path d='M104 86C108 66 120 56 136 53C132 66 131 76 132 86' fill='C' fill-opacity='.08'/>
        <path d='M30 86C34 66 44 54 56 46M62 86C66 64 76 50 88 40M94 86C98 68 106 56 114 48M118 86C120 72 126 64 134 58' stroke-width='.5'/>
        <path d='M4 86H156M10 92H150'/>`, 'gulls') },
    london: { n: '伦敦塔桥', draw: (W, H, m, dark) => landmark(W, H, m, dark, 176, `
        <path d='M36 88V34H54V88M122 88V34H140V88' fill='C' fill-opacity='.08'/><path d='M34 34L45 14L56 34M120 34L131 14L142 34'/><path d='M45 14V8M131 14V8'/>
        <path d='M36 34h-3v-6M54 34h3v-6M122 34h-3v-6M140 34h3v-6'/><path d='M42 50h6v10h-6zM128 50h6v10h-6z' stroke-width='.6'/>
        <path d='M54 38H122M54 44H122' stroke-width='1.2'/><path d='M54 70H122M2 70H36M140 70H174'/>
        <path d='M2 54C16 56 28 62 36 70M174 54C160 56 148 62 140 70M54 38C40 50 22 58 2 60M122 38C136 50 154 58 174 60' stroke-width='.8'/>
        <path d='M54 88Q88 76 122 88'/>`, 'sunrise') },
    liberty: { n: '自由女神', draw: (W, H, m, dark) => landmark(W, H, m, dark, 84, `
        <path d='M22 96H62M26 96V72H58V96M30 72V64H54V72' fill='C' fill-opacity='.06'/>
        <path d='M33 64C32 54 30 44 32 36H50C52 44 52 54 51 64Z' fill='C' fill-opacity='.1'/><circle cx='41' cy='29' r='5'/>
        <path d='M41 23V17M36 24L32 19M46 24L50 19M33 27L28 25M49 27L54 25'/>
        <path d='M48 36L55 12' stroke-width='2'/><path d='M55 12C51 8 54 4 56 1C58 5 59 8 55 12Z' fill='C' fill-opacity='.35'/>
        <path d='M33 40L27 48L31 54' /><path d='M25 46h8v10h-8z' stroke-width='.8'/>`, 'plane') },
    pearl: { n: '东方明珠', draw: (W, H, m, dark) => landmark(W, H, m, dark, 70, `
        <path d='M35 70L18 96M35 70L52 96M35 74V96M24 86L46 86' />
        <circle cx='35' cy='62' r='11' fill='C' fill-opacity='.12'/><path d='M33 51V37M37 51V37'/>
        <circle cx='35' cy='30' r='8' fill='C' fill-opacity='.12'/><path d='M34 22V15M36 22V15'/><circle cx='35' cy='12' r='3.5' fill='C' fill-opacity='.2'/><path d='M35 8V-2'/>
        <path d='M10 96H60'/>`, 'neon') },
    tokyo: { n: '东京塔', draw: (W, H, m, dark) => landmark(W, H, m, dark, 76, `
        <path d='M6 96C20 70 30 40 35 12M70 96C56 70 46 40 41 12' fill='none'/><path d='M38 12V0'/>
        <path d='M20 66H56V58H20Z' fill='O' fill-opacity='.25'/><path d='M30 32H46V27H30Z' fill='O' fill-opacity='.25'/>
        <path d='M12 84L56 66M64 84L20 66M22 58L44 34M54 58L32 34M14 84H62' stroke-width='.6'/>
        <path d='M2 96H74'/>`, 'fuji') },

    sea: {
      n: '大海', draw(W, H, m, dark) {
        const col = dark ? '#9fbdd1' : '#2f6185';
        const h = Math.round(H * .11), w = W;
        const R = rng(3);
        let d = '';
        for (let k = 0; k < 6; k++) {
          const base = h * (.32 + k * .13), A = 4 + k * 1.6, f = (2 * Math.PI) / (60 + k * 22), ph = R() * 6;
          let p = `M0 ${r1(base)}`;
          for (let x = 0; x <= w + 8; x += 8) p += `L${x} ${r1(base + Math.sin(x * f + ph) * A + Math.sin(x * f * 2.3 + ph) * A * .25)}`;
          d += `<path d='${p}' stroke-width='${r1(.7 + k * .12)}' opacity='${r1(.45 + k * .08)}'/>`;
          if (k < 3) {
            p += `L${w} ${h}L0 ${h}Z`;
            d += `<path d='${p}' fill='${col}' fill-opacity='${.035 + k * .015}' stroke='none'/>`;
          }
        }
        // 北斋式浪花卷
        for (let i = 0; i < 5; i++) {
          const x = w * (.1 + i * .2 + (R() - .5) * .06), y = h * (.36 + R() * .12), r = 6 + R() * 5;
          d += `<path d='M${r1(x - r * 2)} ${r1(y + r * 1.3)}Q${r1(x - r)} ${r1(y - r * 1.2)} ${r1(x + r * .6)} ${r1(y - r * .4)}A${r1(r * .55)} ${r1(r * .55)} 0 1 1 ${r1(x + r * .2)} ${r1(y + r * .5)}'/>`;
          for (let j = 0; j < 3; j++) d += `<circle cx='${r1(x + r * (.9 + j * .35))}' cy='${r1(y - r * (.9 - j * .2))}' r='.9' fill='${col}'/>`;
        }
        // 海鸥
        const gulls = `<g opacity='.5'>${[[.72, .1], [.79, .04], [.86, .13]].map(([gx, gy]) => { const x = w * gx, y = h * gy; return `<path d='M${r1(x - 6)} ${r1(y)}Q${r1(x - 3)} ${r1(y - 4)} ${r1(x)} ${r1(y)}Q${r1(x + 3)} ${r1(y - 4)} ${r1(x + 6)} ${r1(y)}'/>`; }).join('')}</g>`;
        const body = `<g fill='none' stroke='${col}' stroke-linecap='round' stroke-linejoin='round'>${d}${gulls}</g>`;
        const tw = 96, th = 56;
        const tr = `<g fill='none' stroke='${col}' stroke-linecap='round'><circle cx='70' cy='22' r='11' fill='${col}' fill-opacity='.08' stroke-width='.8'/><path d='M52 22h-6M94 22h-6M70 4v-3M70 43v3M58 10l-3-3M82 34l3 3M82 10l3-3M58 34l-3 3' stroke-width='.7' opacity='.6'/>${[[20, 30], [33, 22], [12, 42]].map(([x, y]) => `<path d='M${x - 6} ${y}Q${x - 3} ${y - 4} ${x} ${y}Q${x + 3} ${y - 4} ${x + 6} ${y}' stroke-width='.9'/>`).join('')}</g>`;
        return { layers: [{ img: svgURL(w, h, body), w, h, pos: 'left bottom' }, { img: svgURL(tw, th, tr), w: tw, h: th, pos: `right ${Math.round(m * .45)}px top ${Math.round(m * .4)}px` }], reserveBottom: Math.max(0, h - m * .55) };
      },
    },

    mountain: {
      n: '山脉', draw(W, H, m, dark) {
        const col = dark ? '#b4bfcb' : '#45525f';
        const h = Math.round(H * .12), w = W;
        const R = rng(17);
        const ridge = (base, amp, rough) => {
          let pts = [[0, base], [w, base]];
          for (let it = 0; it < 7; it++) {
            const np = [];
            for (let i = 0; i < pts.length - 1; i++) {
              const [x1, y1] = pts[i], [x2, y2] = pts[i + 1];
              np.push(pts[i], [(x1 + x2) / 2, (y1 + y2) / 2 + (R() - .5) * amp * Math.pow(rough, it)]);
            }
            np.push(pts[pts.length - 1]); pts = np;
          }
          return pts;
        };
        let d = '';
        const layers = [[h * .42, h * .9, .58, .35, .05], [h * .6, h * .6, .55, .5, .07], [h * .8, h * .35, .5, .7, .1]];
        // 太阳
        d += `<circle cx='${r1(w * .74)}' cy='${r1(h * .22)}' r='${r1(h * .1)}' fill='${col}' fill-opacity='.06' stroke-width='.8' opacity='.5'/>`;
        for (const [base, amp, rough, op, fo] of layers) {
          const pts = ridge(base, amp, rough).map(([x, y]) => [x, Math.max(h * .12, Math.min(h * .98, y))]);
          const line = 'M' + pts.map(p => r1(p[0]) + ' ' + r1(p[1])).join('L');
          d += `<path d='${line}L${w} ${h}L0 ${h}Z' fill='${col}' fill-opacity='${fo}' stroke='none'/>`;
          d += `<path d='${line}' stroke-width='.9' opacity='${op}'/>`;
          // 山体排线
          for (let i = 2; i < pts.length - 2; i += 3) {
            const [x, y] = pts[i]; if (pts[i - 2][1] < y) continue;
            d += `<path d='M${r1(x)} ${r1(y + 3)}l${r1(-4 - R() * 6)} ${r1(8 + R() * 10)}' stroke-width='.5' opacity='${op * .6}'/>`;
          }
        }
        d += `<g opacity='.45'>${[[.22, .2], [.27, .14], [.3, .23]].map(([gx, gy]) => { const x = w * gx, y = h * gy; return `<path d='M${r1(x - 4)} ${r1(y)}Q${r1(x - 2)} ${r1(y - 3)} ${r1(x)} ${r1(y)}Q${r1(x + 2)} ${r1(y - 3)} ${r1(x + 4)} ${r1(y)}'/>`; }).join('')}</g>`;
        const body = `<g fill='none' stroke='${col}' stroke-linecap='round' stroke-linejoin='round'>${d}</g>`;
        const tw = 90, th = 56;
        const tr = `<g fill='none' stroke='${col}' stroke-linecap='round'><path d='M74 8a14 14 0 1 0 8 24a11 11 0 1 1 -8 -24z' fill='${col}' fill-opacity='.1' stroke-width='.9'/><circle cx='40' cy='12' r='.9' fill='${col}'/><circle cx='52' cy='40' r='.7' fill='${col}'/><circle cx='30' cy='30' r='.6' fill='${col}'/>${[[14, 40], [24, 33]].map(([x, y]) => `<path d='M${x - 5} ${y}Q${x - 2.5} ${y - 3} ${x} ${y}Q${x + 2.5} ${y - 3} ${x + 5} ${y}' stroke-width='.8'/>`).join('')}</g>`;
        return { layers: [{ img: svgURL(w, h, body), w, h, pos: 'left bottom' }, { img: svgURL(tw, th, tr), w: tw, h: th, pos: `right ${Math.round(m * .45)}px top ${Math.round(m * .4)}px` }], reserveBottom: Math.max(0, h - m * .5) };
      },
    },

    mucha: {
      n: '穆夏', draw(W, H, m, dark, bg) {
        const gold = dark ? '#d9b97c' : '#a07a3c', rose = dark ? '#e3b0a6' : '#bf7f72', sage = dark ? '#b7c4a4' : '#7d8f66';
        const i = Math.max(10, Math.round(m * .36)), th = Math.round(m * 1.15), w = W;
        const R = rng(9);
        // 顶部：框线 + 拱 + 光环 + 角上的鞭形曲线
        let t = '';
        const hx = w / 2, hr = Math.min(m * .62, 48), hy = i + 2;
        t += `<path d='M${i} ${th}V${i + 14}Q${i} ${i} ${i + 14} ${i}H${r1(hx - hr * 1.5)}Q${r1(hx - hr * 1.1)} ${i} ${r1(hx - hr)} ${r1(hy)}M${r1(hx + hr)} ${r1(hy)}Q${r1(hx + hr * 1.1)} ${i} ${r1(hx + hr * 1.5)} ${i}H${w - i - 14}Q${w - i} ${i} ${w - i} ${i + 14}V${th}' stroke='${gold}' stroke-width='1.3'/>`;
        t += `<path d='M${i + 5} ${th}V${i + 18}Q${i + 5} ${i + 5} ${i + 18} ${i + 5}H${r1(hx - hr * 1.45)}M${r1(hx + hr * 1.45)} ${i + 5}H${w - i - 18}Q${w - i - 5} ${i + 5} ${w - i - 5} ${i + 18}V${th}' stroke='${gold}' stroke-width='.6'/>`;
        // 光环
        t += `<circle cx='${r1(hx)}' cy='${r1(hy)}' r='${r1(hr)}' fill='${bg}' stroke='${gold}' stroke-width='1.2'/>`;
        t += `<circle cx='${r1(hx)}' cy='${r1(hy)}' r='${r1(hr * .8)}' stroke='${gold}' stroke-width='.6'/>`;
        for (let k = 0; k < 28; k++) { const a = k / 28 * Math.PI * 2; t += `<circle cx='${r1(hx + Math.cos(a) * hr * .9)}' cy='${r1(hy + Math.sin(a) * hr * .9)}' r='1' fill='${gold}' stroke='none'/>`; }
        for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; t += `<path d='M${r1(hx + Math.cos(a) * hr * .3)} ${r1(hy + Math.sin(a) * hr * .3)}L${r1(hx + Math.cos(a) * hr * .72)} ${r1(hy + Math.sin(a) * hr * .72)}' stroke='${gold}' stroke-width='.5'/>`; }
        t += `<g fill='${rose}' fill-opacity='.35' stroke='${rose}' stroke-width='.7'>${flower5(hx, hy, hr * .28, -Math.PI / 2)}</g><circle cx='${r1(hx)}' cy='${r1(hy)}' r='${r1(hr * .09)}' fill='${gold}' stroke='none'/>`;
        // 角：鞭形曲线 + 叶 + 小花
        const corner = (sx) => {
          const x0 = sx > 0 ? i : w - i, y0 = i, s = sx;
          let c = `<path d='M${x0} ${y0 + 30}C${x0 + s * 6} ${y0 + 8} ${x0 + s * 30} ${y0 + 4} ${x0 + s * 44} ${y0 + 18}C${x0 + s * 54} ${y0 + 28} ${x0 + s * 44} ${y0 + 42} ${x0 + s * 34} ${y0 + 36}C${x0 + s * 26} ${y0 + 31} ${x0 + s * 32} ${y0 + 22} ${x0 + s * 38} ${y0 + 26}' stroke='${gold}' stroke-width='.9'/>`;
          c += `<path d='${leaf(x0 + s * 8, y0 + 40, s > 0 ? .9 : Math.PI - .9, 22, 5)}${leaf(x0 + s * 52, y0 + 10, s > 0 ? .2 : Math.PI - .2, 20, 5)}' fill='${sage}' fill-opacity='.25' stroke='${sage}' stroke-width='.6'/>`;
          c += `<g fill='${rose}' fill-opacity='.35' stroke='${rose}' stroke-width='.6'>${flower5(x0 + s * 20, y0 + 20, 7, R())}</g><circle cx='${x0 + s * 20}' cy='${y0 + 20}' r='1.6' fill='${gold}' stroke='none'/>`;
          return c;
        };
        t += corner(1) + corner(-1);
        // 底部：框线 + 一排花叶
        const bh = th;
        let b = `<path d='M${i} 0V${bh - i - 14}Q${i} ${bh - i} ${i + 14} ${bh - i}H${w - i - 14}Q${w - i} ${bh - i} ${w - i} ${bh - i - 14}V0' stroke='${gold}' stroke-width='1.3'/>`;
        b += `<path d='M${i + 5} 0V${bh - i - 18}Q${i + 5} ${bh - i - 5} ${i + 18} ${bh - i - 5}H${w - i - 18}Q${w - i - 5} ${bh - i - 5} ${w - i - 5} ${bh - i - 18}V0' stroke='${gold}' stroke-width='.6'/>`;
        const n = Math.max(5, Math.round((w - 2 * i) / 70)), y = bh - i - 18;
        for (let k = 0; k < n; k++) {
          const x = i + 30 + (w - 2 * i - 60) * k / (n - 1);
          b += `<path d='${leaf(x, y, -Math.PI / 2 - .55, 16, 4)}${leaf(x, y, -Math.PI / 2 + .55, 16, 4)}' fill='${sage}' fill-opacity='.22' stroke='${sage}' stroke-width='.55'/>`;
          b += k % 2 ? `<g fill='${rose}' fill-opacity='.3' stroke='${rose}' stroke-width='.55'>${flower5(x, y - 14, 5.5, R())}</g><circle cx='${r1(x)}' cy='${r1(y - 14)}' r='1.3' fill='${gold}' stroke='none'/>` : `<path d='M${r1(x)} ${r1(y)}V${r1(y - 20)}' stroke='${gold}' stroke-width='.6'/><circle cx='${r1(x)}' cy='${r1(y - 22)}' r='2.2' stroke='${gold}' stroke-width='.6'/>`;
        }
        const g = (body) => `<g fill='none' stroke-linecap='round' stroke-linejoin='round' opacity='.8'>${body}</g>`;
        return {
          layers: [
            { img: svgURL(w, th, g(t)), w, h: th, pos: 'left top' },
            { img: svgURL(w, bh, g(b)), w, h: bh, pos: 'left bottom' },
            ...[[i - .65, 1.3], [w - i - .65, 1.3], [i + 4.7, .6], [w - i - 5.3, .6]].map(([x, lw]) => ({ img: '', color: gold, w: lw, h: `calc(100% - ${2 * th}px)`, pos: `${r1(x)}px ${th}px` })),
          ],
          sideMid: true, reserveTop: 0, reserveBottom: 0,
        };
      },
    },
  };
  // 穆夏边线需要淡一点：用带透明度的颜色代替
  const fade = (hex, a) => { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16 & 255},${n >> 8 & 255},${n & 255},${a})`; };

  const cache = {};
  function decorFor(id, W, H, m, dark, bg) {
    const D = DECORS[id] || DECORS.none;
    const key = [id, W, H, m, dark, bg].join('|');
    if (!cache[key]) {
      const r = D.draw(W, H, m, dark, bg);
      r.layers.forEach(l => { if (l.color) l.img = `linear-gradient(${fade(l.color, .42)},${fade(l.color, .42)})`; });
      // 边线要避开顶部和底部已经画好的部分
      cache[key] = r;
    }
    return cache[key];
  }
  /* ---------- 纸张自带的版式（航空信纸、明信片、笔记本） ---------- */
  const rawSVG = (w, h, body) => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='${r1(w)}' height='${r1(h)}' viewBox='0 0 ${r1(w)} ${r1(h)}'>${body}</svg>`)}")`;
  function ornament(kind, W, H, m, dark) {
    if (kind === 'airmail') {
      const b = Math.max(8, Math.round(m * .2)), t = b * 3.2, red = '#c8353a', blue = '#23498f';
      const hz = `<rect width='${r1(t * 2)}' height='${b}' fill='#fbf8f1'/><path d='M0 ${b}L${r1(t * .35)} 0H${r1(t * .85)}L${r1(t * .5)} ${b}Z' fill='${red}'/><path d='M${r1(t)} ${b}L${r1(t * 1.35)} 0H${r1(t * 1.85)}L${r1(t * 1.5)} ${b}Z' fill='${blue}'/>`;
      const vt = `<rect width='${b}' height='${r1(t * 2)}' fill='#fbf8f1'/><path d='M0 0L${b} ${r1(t * .35)}V${r1(t * .85)}L0 ${r1(t * .5)}Z' fill='${red}'/><path d='M0 ${r1(t)}L${b} ${r1(t * 1.35)}V${r1(t * 1.85)}L0 ${r1(t * 1.5)}Z' fill='${blue}'/>`;
      const H1 = rawSVG(t * 2, b, hz), V1 = rawSVG(b, t * 2, vt);
      const bw = 96, bh = 30;
      const badge = rawSVG(bw, bh, `<rect x='1' y='1' width='${bw - 2}' height='${bh - 2}' rx='4' fill='none' stroke='${blue}' stroke-width='1.4'/><text x='${bw / 2}' y='13' text-anchor='middle' font-family='Georgia,serif' font-size='10' font-weight='700' letter-spacing='1.5' fill='${blue}'>PAR AVION</text><text x='${bw / 2}' y='24' text-anchor='middle' font-family='sans-serif' font-size='8.5' letter-spacing='3' fill='${red}'>航 空 信</text>`);
      return { layers: [
        { img: badge, w: bw, h: bh, pos: `left ${Math.round(b + m * .45)}px top ${Math.round(b + m * .22)}px` },
        { img: H1, w: t * 2, h: b, pos: 'left top', rep: 'repeat-x' },
        { img: H1, w: t * 2, h: b, pos: 'left bottom', rep: 'repeat-x' },
        { img: V1, w: b, h: t * 2, pos: 'left top', rep: 'repeat-y' },
        { img: V1, w: b, h: t * 2, pos: 'right top', rep: 'repeat-y' },
      ], padT: Math.round(b * .6) };
    }
    if (kind === 'postcard') {
      const ink = dark ? '#d9d2c2' : '#6b5e4a', half = W / 2;
      const sw = Math.round(Math.min(W * .13, 110)), sh = Math.round(sw * 1.2);
      const body = `<path d='M${r1(half)} ${r1(m * .9)}V${r1(H - m * .9)}' stroke='${ink}' stroke-width='1' opacity='.55'/>`
        + `<rect x='${r1(W - m * .8 - sw)}' y='${r1(m * .8)}' width='${sw}' height='${sh}' fill='none' stroke='${ink}' stroke-width='1' stroke-dasharray='3 3' opacity='.6'/>`
        + `<text x='${r1(W - m * .8 - sw / 2)}' y='${r1(m * .8 + sh / 2 + 4)}' text-anchor='middle' font-family='sans-serif' font-size='11' letter-spacing='2' fill='${ink}' opacity='.55'>贴邮票处</text>`
        + `<text x='${r1(half + m * .5)}' y='${r1(m * .8 + 14)}' font-family='Georgia,serif' font-size='16' letter-spacing='4' fill='${ink}' opacity='.65'>POST CARD</text>`
        + `<text x='${r1(half + m * .5)}' y='${r1(m * .8 + 34)}' font-family='sans-serif' font-size='11' letter-spacing='6' fill='${ink}' opacity='.5'>明 信 片</text>`
        + Array.from({ length: 4 }, (_, i) => { const y = H * .5 + i * Math.max(30, H * .085); return `<path d='M${r1(half + m * .5)} ${r1(y)}H${r1(W - m * .8)}' stroke='${ink}' stroke-width='1' opacity='.45'/>`; }).join('')
        + `<g transform='translate(${r1(W - m * .8 - sw - 70)} ${r1(m * .8 + 8)})' fill='none' stroke='${ink}' opacity='.35'><circle cx='30' cy='30' r='26' stroke-width='1.2'/><circle cx='30' cy='30' r='20' stroke-width='.8'/><path d='M60 20q12-6 24 0t24 0M60 30q12-6 24 0t24 0M60 40q12-6 24 0t24 0' stroke-width='1'/></g>`;
      return { layers: [{ img: rawSVG(W, H, body), w: W, h: H, pos: 'left top' }], padR: Math.round(half - m + m * .45) };
    }
    if (kind === 'notebook') {
      const step = 26, hw = Math.round(m * .75), cx = Math.round(m * .38);
      const hole = rawSVG(hw, step, `<circle cx='${cx}' cy='${step / 2}' r='5.2' fill='${dark ? '#0c0c0e' : '#5f5a52'}' fill-opacity='.75'/><circle cx='${cx}' cy='${step / 2 + .8}' r='4.4' fill='${dark ? '#000' : '#3d3933'}' fill-opacity='.55'/><path d='M${cx - 4} ${step / 2 - 2.5}a5 5 0 0 1 8 0' stroke='#fff' stroke-opacity='.35' fill='none'/>`);
      const ml = Math.round(m * 1.25);
      const margin = `linear-gradient(to right,transparent ${ml - 10}px,rgba(205,70,70,.55) ${ml - 10}px,rgba(205,70,70,.55) ${ml - 9}px,transparent ${ml - 9}px)`;
      return { layers: [{ img: hole, w: hw, h: step, pos: '0 6px', rep: 'repeat-y' }, { img: margin, w: '100%', h: '100%', pos: '0 0', rep: 'no-repeat' }], padL: Math.round(ml + 2 - m) };
    }
    /* ---------- 节日与派对纸：图案只在页边和四角 ---------- */
    const full = body => ({ img: rawSVG(W, H, body), w: W, h: H, pos: 'left top' });
    const heart = (x, y, k, fill, stroke, sw = 1) => `<path transform='translate(${r1(x)} ${r1(y)}) scale(${r1(k * 100) / 100})' d='M0 .32C-.12 .22 -.55 -.04 -.55 -.34C-.55 -.6 -.24 -.72 0 -.45C.24 -.72 .55 -.6 .55 -.34C.55 -.04 .12 .22 0 .32Z' fill='${fill}' stroke='${stroke}' stroke-width='${r1(sw / k * 100) / 100}'/>`;
    const burst = (x, y, r, c, n = 18) => { let o = ''; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + .2, c1 = Math.cos(a), s1 = Math.sin(a); o += `<path d='M${r1(x + c1 * r * .22)} ${r1(y + s1 * r * .22)}L${r1(x + c1 * r * .86)} ${r1(y + s1 * r * .86)}' stroke='${c}' stroke-width='1.1' stroke-linecap='round' opacity='.7'/><circle cx='${r1(x + c1 * r)}' cy='${r1(y + s1 * r)}' r='${r1(Math.max(1.2, r * .035))}' fill='${c}'/>`; if (i % 2) o += `<circle cx='${r1(x + c1 * r * .6)}' cy='${r1(y + s1 * r * .6)}' r='1.1' fill='${c}' opacity='.8'/>`; } return o + `<circle cx='${r1(x)}' cy='${r1(y)}' r='${r1(r * .06)}' fill='${c}' opacity='.9'/>`; };
    const holly = (x, y, k, rot) => {
      const leaf = a => { const L = 46, w = 13, pts = []; for (let i = 0; i <= 8; i++) { const t = i / 8; pts.push([t * L, -w * Math.sin(Math.PI * t) * (i % 2 ? .72 : 1)]); } for (let i = 8; i >= 0; i--) { const t = i / 8; pts.push([t * L, w * Math.sin(Math.PI * t) * (i % 2 ? .72 : 1)]); } return `<g transform='rotate(${a})'><path d='M${pts.map(p => r1(p[0]) + ' ' + r1(p[1])).join('L')}Z' fill='#3f7a4a' stroke='#c9e0b8' stroke-opacity='.35' stroke-width='.8'/><path d='M2 0H44' stroke='#cfe6c0' stroke-opacity='.45' stroke-width='.8'/></g>`; };
      return `<g transform='translate(${r1(x)} ${r1(y)}) scale(${r1(k * 100) / 100}) rotate(${rot})'>${leaf(-18)}${leaf(52)}${leaf(118)}<circle cx='-2' cy='-4' r='6' fill='#d8342f'/><circle cx='7' cy='3' r='6' fill='#c62a27'/><circle cx='-5' cy='7' r='5.4' fill='#e0433c'/><circle cx='-4' cy='-6' r='1.6' fill='#fff' opacity='.7'/><circle cx='5' cy='1' r='1.5' fill='#fff' opacity='.6'/></g>`;
    };
    if (kind === 'cny') {
      const g = '#e2bd66', b = r1(m * .3), lr = m * .25;
      const lantern = x => { const y0 = b + m * .25, cy = y0 + m * .38; return `<path d='M${r1(x)} 0V${r1(y0)}' stroke='${g}' stroke-width='1.2'/><rect x='${r1(x - lr * .55)}' y='${r1(y0)}' width='${r1(lr * 1.1)}' height='${r1(lr * .25)}' rx='2' fill='${g}'/><ellipse cx='${r1(x)}' cy='${r1(cy)}' rx='${r1(lr)}' ry='${r1(lr * 1.1)}' fill='#e04a2e' stroke='${g}' stroke-width='1.3'/><ellipse cx='${r1(x)}' cy='${r1(cy)}' rx='${r1(lr * .55)}' ry='${r1(lr * 1.1)}' fill='none' stroke='${g}' stroke-width='.8' opacity='.7'/><path d='M${r1(x)} ${r1(cy - lr * 1.1)}V${r1(cy + lr * 1.1)}' stroke='${g}' stroke-width='.8' opacity='.7'/><ellipse cx='${r1(x - lr * .3)}' cy='${r1(cy - lr * .35)}' rx='${r1(lr * .22)}' ry='${r1(lr * .4)}' fill='#fff' opacity='.12'/><rect x='${r1(x - lr * .45)}' y='${r1(cy + lr * 1.05)}' width='${r1(lr * .9)}' height='${r1(lr * .22)}' rx='2' fill='${g}'/><path d='M${r1(x)} ${r1(cy + lr * 1.27)}v${r1(lr * .35)}M${r1(x - lr * .22)} ${r1(cy + lr * 1.45)}l${r1(-lr * .05)} ${r1(lr * .6)}M${r1(x)} ${r1(cy + lr * 1.6)}v${r1(lr * .55)}M${r1(x + lr * .22)} ${r1(cy + lr * 1.45)}l${r1(lr * .05)} ${r1(lr * .6)}' stroke='${g}' stroke-width='1.1' stroke-linecap='round'/>`; };
      const fret = (x, y, sx, sy) => `<path transform='translate(${r1(x)} ${r1(y)}) scale(${sx} ${sy})' d='M0 22V0H22M5 22V5H17V12H10' fill='none' stroke='${g}' stroke-width='1.3' stroke-linecap='square'/>`;
      const cloud = (x, y, k) => `<path transform='translate(${r1(x)} ${r1(y)}) scale(${k})' d='M0 10c0-6 8-8 11-3c2-6 12-6 13 1c5-2 9 3 6 7H2c-2 0-2-3-2-5zM8 10c2-2 5-2 6 0M19 8c2-2 5-1 5 1' fill='none' stroke='${g}' stroke-width='1.1' opacity='.85'/>`;
      const body = `<rect x='${b}' y='${b}' width='${r1(W - b * 2)}' height='${r1(H - b * 2)}' fill='none' stroke='${g}' stroke-width='1.4' opacity='.85'/><rect x='${r1(b + 5)}' y='${r1(b + 5)}' width='${r1(W - b * 2 - 10)}' height='${r1(H - b * 2 - 10)}' fill='none' stroke='${g}' stroke-width='.6' opacity='.6'/>`
        + fret(b + 10, b + 10, 1, 1) + fret(W - b - 10, b + 10, -1, 1) + fret(b + 10, H - b - 10, 1, -1) + fret(W - b - 10, H - b - 10, -1, -1)
        + lantern(m * 1.15) + lantern(W - m * 1.15)
        + cloud(m * .9, H - b - 26, 1.2) + cloud(W - m * .9 - 38, H - b - 26, 1.2);
      return { layers: [full(body)], padT: Math.round(m * .65) };
    }
    if (kind === 'xmas') {
      const g = '#e3c56f', b = r1(m * .3);
      const bauble = (x, len, r, c) => `<path d='M${r1(x)} 0V${r1(len)}' stroke='${g}' stroke-width='.8' opacity='.8'/><rect x='${r1(x - r * .3)}' y='${r1(len - 2)}' width='${r1(r * .6)}' height='${r1(r * .35)}' rx='1' fill='${g}'/><circle cx='${r1(x)}' cy='${r1(len + r)}' r='${r1(r)}' fill='${c}'/><path d='M${r1(x - r * .85)} ${r1(len + r * .9)}q${r1(r * .85)} ${r1(r * .4)} ${r1(r * 1.7)} 0' stroke='${g}' stroke-width='.9' fill='none' opacity='.8'/><circle cx='${r1(x - r * .35)}' cy='${r1(len + r * .6)}' r='${r1(r * .22)}' fill='#fff' opacity='.55'/>`;
      const star = (x, y, r) => `<path transform='translate(${r1(x)} ${r1(y)})' d='M0 ${-r}L${r1(r * .26)} ${r1(-r * .3)}L${r1(r * .95)} ${r1(-r * .3)}L${r1(r * .4)} ${r1(r * .12)}L${r1(r * .6)} ${r1(r * .82)}L0 ${r1(r * .4)}L${r1(-r * .6)} ${r1(r * .82)}L${r1(-r * .4)} ${r1(r * .12)}L${r1(-r * .95)} ${r1(-r * .3)}L${r1(-r * .26)} ${r1(-r * .3)}Z' fill='${g}'/>`;
      const body = `<rect x='${b}' y='${b}' width='${r1(W - b * 2)}' height='${r1(H - b * 2)}' rx='10' fill='none' stroke='${g}' stroke-width='1.2' opacity='.75'/>`
        + holly(b + m * .35, b + m * .35, m / 90, 0) + holly(W - b - m * .35, H - b - m * .35, m / 90, 180)
        + bauble(W - m * 1.3, m * .34, m * .12, '#c8342f') + bauble(W - m * .92, m * .5, m * .14, g) + bauble(W - m * .55, m * .26, m * .11, '#f4efe2')
        + star(W / 2, b, m * .14) + star(m * .9, H - b - m * .2, m * .07) + star(W - m * 2.4, m * .38, m * .06);
      return { layers: [full(body)] };
    }
    if (kind === 'moonfest') {
      const r = m * .58, cx = W - m * 1.05, cy = m * .95;
      const flower = (x, y, k) => `<g transform='translate(${r1(x)} ${r1(y)}) scale(${k})' fill='#f2c14e'><circle cx='0' cy='-2.2' r='2'/><circle cx='2.2' cy='0' r='2'/><circle cx='0' cy='2.2' r='2'/><circle cx='-2.2' cy='0' r='2'/><circle r='1.2' fill='#e09a2a'/></g>`;
      let osm = `<path d='M${r1(m * .15)} ${r1(H - m * .2)}C${r1(m * .6)} ${r1(H - m * .5)} ${r1(m * 1)} ${r1(H - m * .55)} ${r1(m * 1.7)} ${r1(H - m * .45)}M${r1(m * .8)} ${r1(H - m * .5)}C${r1(m * .95)} ${r1(H - m * .8)} ${r1(m * 1.2)} ${r1(H - m * .9)} ${r1(m * 1.45)} ${r1(H - m * .95)}' stroke='#b08a4a' stroke-width='1.6' fill='none' stroke-linecap='round'/>`;
      [[.5, .48, 1], [.62, .4, .8], [1.05, .58, .9], [1.2, .82, .85], [1.4, .9, 1], [1.62, .5, .9], [.95, .72, .7], [1.75, .4, .7]].forEach(([fx, fy, k]) => { osm += flower(m * fx, H - m * fy, k * m / 80); });
      [[.75, .62, -30], [1.3, .62, 25], [1.1, .95, -60]].forEach(([fx, fy, a]) => { osm += `<ellipse cx='${r1(m * fx)}' cy='${r1(H - m * fy)}' rx='${r1(m * .14)}' ry='${r1(m * .05)}' transform='rotate(${a} ${r1(m * fx)} ${r1(H - m * fy)})' fill='#5f7a46' opacity='.9'/>`; });
      const cloud = (x, y, k) => `<path transform='translate(${r1(x)} ${r1(y)}) scale(${k})' d='M0 8c6 0 6-7 13-6c3-5 13-4 14 2c5-2 11 1 10 4H0z' fill='#2c3858' stroke='#e9d9a8' stroke-opacity='.45' stroke-width='.9'/>`;
      const body = `<defs><radialGradient id='mf'><stop offset='0' stop-color='#fff4d2'/><stop offset='.75' stop-color='#f5dc98'/><stop offset='1' stop-color='#e6c272'/></radialGradient></defs>`
        + `<circle cx='${r1(cx)}' cy='${r1(cy)}' r='${r1(r * 1.7)}' fill='#f8e6b0' opacity='.07'/><circle cx='${r1(cx)}' cy='${r1(cy)}' r='${r1(r * 1.25)}' fill='#f8e6b0' opacity='.08'/>`
        + `<circle cx='${r1(cx)}' cy='${r1(cy)}' r='${r1(r)}' fill='url(#mf)'/>`
        + `<g transform='translate(${r1(cx - r * .15)} ${r1(cy + r * .05)}) scale(${r1(r / 60 * 100) / 100})' fill='#c9a35a' opacity='.32'><ellipse cx='0' cy='8' rx='13' ry='10'/><circle cx='12' cy='-2' r='7'/><ellipse cx='12' cy='-16' rx='2.6' ry='9' transform='rotate(-12 12 -16)'/><ellipse cx='17' cy='-15' rx='2.4' ry='8' transform='rotate(14 17 -15)'/></g>`
        + cloud(cx - r * 1.25, cy + r * .45, m / 70) + cloud(cx - r * .1, cy + r * .78, m / 95) + osm;
      return { layers: [full(body)], padT: Math.round(m * .55) };
    }
    if (kind === 'birthday') {
      const cols = ['#f07a8a', '#f5b83d', '#5cb8c9', '#8fc46e', '#a98be0', '#f59a5a'];
      const swag = (x0, x1, y, sag, n, off) => { let o = `<path d='M${r1(x0)} ${r1(y)}Q${r1((x0 + x1) / 2)} ${r1(y + sag * 2)} ${r1(x1)} ${r1(y)}' stroke='#c9a27a' stroke-width='1' fill='none'/>`; for (let i = 0; i < n; i++) { const t = (i + .5) / n, x = x0 + (x1 - x0) * t, yy = y + sag * 2 * 2 * t * (1 - t) * 1, fw = (x1 - x0) / n * .62, fh = m * .3; o += `<path d='M${r1(x - fw / 2)} ${r1(yy)}L${r1(x + fw / 2)} ${r1(yy)}L${r1(x)} ${r1(yy + fh)}Z' fill='${cols[(i + off) % cols.length]}' opacity='.85'/>`; } return o; };
      const balloon = (x, y, r, c, tx, ty) => `<path d='M${r1(x)} ${r1(y + r * 1.15)}C${r1(x - r * .3)} ${r1(y + r * 2)} ${r1(tx + r * .3)} ${r1(ty - r)} ${r1(tx)} ${r1(ty)}' stroke='#b49a86' stroke-width='.8' fill='none'/><ellipse cx='${r1(x)}' cy='${r1(y)}' rx='${r1(r)}' ry='${r1(r * 1.15)}' fill='${c}' opacity='.82'/><path d='M${r1(x - 3)} ${r1(y + r * 1.15 + 4)}L${r1(x)} ${r1(y + r * 1.15 - 1)}L${r1(x + 3)} ${r1(y + r * 1.15 + 4)}Z' fill='${c}'/><ellipse cx='${r1(x - r * .35)}' cy='${r1(y - r * .45)}' rx='${r1(r * .2)}' ry='${r1(r * .32)}' fill='#fff' opacity='.45' transform='rotate(-25 ${r1(x - r * .35)} ${r1(y - r * .45)})'/>`;
      const br = m * .24, bx = W - m * .5, by = H - m * .3;
      const curl = (x, y, c) => `<path d='M${r1(x)} ${r1(y)}c8-10 18 2 10 8s-14-6-2-12s20 4 14 12' stroke='${c}' stroke-width='1.6' fill='none' stroke-linecap='round' opacity='.75'/>`;
      const body = swag(m * .25, W / 2, m * .22, m * .18, 7, 0) + swag(W / 2, W - m * .25, m * .22, m * .18, 7, 3)
        + balloon(bx - br * .2, H - m * 2.5, br, cols[0], bx, by) + balloon(bx + br * .35, H - m * 1.95, br * .9, cols[2], bx, by) + balloon(bx - br * .45, H - m * 1.45, br * .85, cols[1], bx, by)
        + curl(m * .4, H - m * .5, cols[4]) + curl(m * 1.2, H - m * .35, cols[3]) + curl(m * 2.1, H - m * .55, cols[5]);
      return { layers: [full(body)] };
    }
    if (kind === 'love') {
      const p = '#d9456a', b = r1(m * .3);
      const body = `<rect x='${b}' y='${b}' width='${r1(W - b * 2)}' height='${r1(H - b * 2)}' rx='12' fill='none' stroke='${p}' stroke-width='1' opacity='.45'/><rect x='${r1(b + 5)}' y='${r1(b + 5)}' width='${r1(W - b * 2 - 10)}' height='${r1(H - b * 2 - 10)}' rx='9' fill='none' stroke='${p}' stroke-width='.6' opacity='.3' stroke-dasharray='2 4'/>`
        + `<rect x='${r1(W / 2 - 14)}' y='${r1(b - 8)}' width='28' height='16' fill='#f8e4e6'/>` + heart(W / 2, b + 1, 18, p, 'none')
        + heart(W - m * .62, m * .62, m * .42, p, 'none') + heart(W - m * 1.1, m * .42, m * .24, 'none', p, 1.2) + heart(W - m * .45, m * 1.12, m * .2, '#f08aa2', 'none') + heart(W - m * 1.32, m * .78, m * .12, p, 'none')
        + heart(m * .62, H - m * .55, m * .38, '#f08aa2', 'none') + heart(m * 1.08, H - m * .38, m * .2, 'none', p, 1.2) + heart(m * .42, H - m * 1.05, m * .16, p, 'none');
      return { layers: [full(body)] };
    }
    if (kind === 'fireworks') {
      let body = burst(m * 1.25, m * .95, m * .78, '#f2c964', 20) + burst(W - m * 1.55, m * .8, m * .62, '#f39ac0', 18) + burst(W * .56, m * .55, m * .4, '#8fdcef', 14) + burst(W * .32, m * .4, m * .22, '#f4efe2', 10);
      body += `<path d='M${r1(m * 1.25)} ${r1(m * 1.9)}q${r1(-m * .1)} ${r1(m * .5)} ${r1(m * .05)} ${r1(m * 1.1)}' stroke='#f2c964' stroke-width='1' stroke-dasharray='2 4' fill='none' opacity='.5'/>`;
      [[.45, .6], [2.2, 1.3], [W / m - 2.6, .3], [W / m - .5, 1.5]].forEach(([fx, fy]) => { const x = m * fx, y = m * fy; body += `<path d='M${r1(x)} ${r1(y - 4)}V${r1(y + 4)}M${r1(x - 4)} ${r1(y)}H${r1(x + 4)}' stroke='#f4efe2' stroke-width='1' opacity='.6'/>`; });
      return { layers: [full(body)], padT: Math.round(m * .85) };
    }
    return { layers: [] };
  }
  window.LetterDecor = { DECORS, decorFor, mix, ornament };
})();
