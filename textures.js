/* 写信 · Letter —— 纸张材质（程序生成的可平铺纹理，叠在任意底色上） */
'use strict';
(function () {
  function rng(seed) { let s = (seed * 9973 + 12345) % 2147483647; if (s <= 0) s += 2147483646; const f = () => (s = s * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 12; i++) f(); return f; }
  /** 可平铺的值噪声，返回 [-1,1] */
  function valueNoise(size, cell, R) {
    const n = Math.max(1, Math.round(size / cell)), g = new Float32Array(n * n);
    for (let i = 0; i < g.length; i++) g[i] = R() * 2 - 1;
    const out = new Float32Array(size * size), sc = n / size;
    for (let y = 0; y < size; y++) {
      const fy = y * sc, y0 = Math.floor(fy), ty = fy - y0, sy = ty * ty * (3 - 2 * ty), ya = (y0 % n) * n, yb = ((y0 + 1) % n) * n;
      for (let x = 0; x < size; x++) {
        const fx = x * sc, x0 = Math.floor(fx), tx = fx - x0, sx = tx * tx * (3 - 2 * tx), xa = x0 % n, xb = (x0 + 1) % n;
        const a = g[ya + xa] + (g[ya + xb] - g[ya + xa]) * sx, b = g[yb + xa] + (g[yb + xb] - g[yb + xa]) * sx;
        out[y * size + x] = a + (b - a) * sy;
      }
    }
    return out;
  }
  function fbm(size, cells, R, weights) {
    const out = new Float32Array(size * size);
    cells.forEach((c, i) => { const v = valueNoise(size, c, R), w = weights ? weights[i] : 1 / (i + 1); for (let k = 0; k < out.length; k++) out[k] += v[k] * w; });
    return out;
  }
  /** 把 [-1,1] 的场写成「亮处白、暗处深色」的半透明像素 */
  function paint(ctx, size, field, kLight, kDark, dark = [40, 30, 20]) {
    const img = ctx.createImageData(size, size), d = img.data;
    for (let i = 0; i < field.length; i++) {
      const v = field[i], p = i * 4;
      if (v >= 0) { d[p] = d[p + 1] = d[p + 2] = 255; d[p + 3] = Math.min(255, v * kLight * 255); }
      else { d[p] = dark[0]; d[p + 1] = dark[1]; d[p + 2] = dark[2]; d[p + 3] = Math.min(255, -v * kDark * 255); }
    }
    ctx.putImageData(img, 0, 0);
  }
  function grain(size, R, amt = 1) { const f = new Float32Array(size * size); for (let i = 0; i < f.length; i++) f[i] = (R() * 2 - 1) * amt; return f; }
  const add = (a, b, k = 1) => { for (let i = 0; i < a.length; i++) a[i] += b[i] * k; return a; };
  /** 在平铺边界上重复画，保证无缝 */
  function wrapDraw(ctx, size, fn) { for (const ox of [-size, 0, size]) for (const oy of [-size, 0, size]) { ctx.save(); ctx.translate(ox, oy); fn(); ctx.restore(); } }
  function fibers(ctx, size, R, n, len, alpha, colors, curl = 1, width = .6) {
    ctx.lineCap = 'round';
    const list = [];
    for (let i = 0; i < n; i++) list.push([R() * size, R() * size, R() * Math.PI * 2, len[0] + R() * (len[1] - len[0]), colors[Math.floor(R() * colors.length)], alpha * (.4 + R() * .6), (R() - .5) * curl]);
    wrapDraw(ctx, size, () => {
      for (const [x, y, a, l, c, al, cu] of list) {
        ctx.strokeStyle = c; ctx.globalAlpha = al; ctx.lineWidth = width;
        ctx.beginPath(); ctx.moveTo(x, y);
        const mx = x + Math.cos(a) * l / 2 + Math.cos(a + 1.57) * l * cu * .3, my = y + Math.sin(a) * l / 2 + Math.sin(a + 1.57) * l * cu * .3;
        ctx.quadraticCurveTo(mx, my, x + Math.cos(a + cu * .5) * l, y + Math.sin(a + cu * .5) * l); ctx.stroke();
      }
    });
    ctx.globalAlpha = 1;
  }
  function specks(ctx, size, R, n, rmax, alpha, colors) {
    const list = []; for (let i = 0; i < n; i++) list.push([R() * size, R() * size, .4 + R() * rmax, colors[Math.floor(R() * colors.length)], alpha * (.4 + R() * .6)]);
    wrapDraw(ctx, size, () => { for (const [x, y, r, c, a] of list) { ctx.fillStyle = c; ctx.globalAlpha = a; ctx.beginPath(); ctx.ellipse(x, y, r, r * (.5 + R() * .5), R() * 3, 0, 7); ctx.fill(); } });
    ctx.globalAlpha = 1;
  }
  function softSpots(ctx, size, R, n, rmin, rmax, color, amax) {
    const list = []; for (let i = 0; i < n; i++) list.push([R() * size, R() * size, rmin + R() * (rmax - rmin), amax * (.3 + R() * .7)]);
    wrapDraw(ctx, size, () => {
      for (const [x, y, r, a] of list) {
        const g = ctx.createRadialGradient(x, y, 0, x, y, r);
        g.addColorStop(0, `rgba(${color},${a})`); g.addColorStop(.6, `rgba(${color},${a * .45})`); g.addColorStop(1, `rgba(${color},0)`);
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
      }
    });
  }

  const MATERIALS = {
    smooth: { n: '素纸', size: 180, make(ctx, s, R) { paint(ctx, s, grain(s, R), .07, .09); } },
    cotton: { n: '棉浆纸', size: 256, make(ctx, s, R) {
      const f = add(fbm(s, [32, 16, 8], R, [.022, .016, .012]), grain(s, R), .045); paint(ctx, s, f, 1.1, 1.1);
      fibers(ctx, s, R, 360, [4, 14], .07, ['#ffffff', '#5a4a36'], 1.4, .5);
    } },
    xuan: { n: '宣纸', size: 320, make(ctx, s, R) {
      const f = add(fbm(s, [160, 80, 40], R, [.05, .035, .02]), grain(s, R), .035); paint(ctx, s, f, 1.4, 1.2, [60, 50, 40]);
      fibers(ctx, s, R, 160, [24, 80], .09, ['#4a3e30', '#ffffff'], 2.2, .45);
      specks(ctx, s, R, 12, .8, .1, ['#6d6152']);
    } },
    kraft: { n: '牛皮纸', size: 256, vign: 1.05, mask: 'torn', make(ctx, s, R) {
      const f = add(fbm(s, [48, 24, 12], R, [.06, .04, .03]), grain(s, R), .08); paint(ctx, s, f, .9, 1, [80, 52, 24]);
      fibers(ctx, s, R, 1100, [3, 12], .1, ['#6a4622', '#f3e2c4', '#8a5e30'], 1.6, .55);
      specks(ctx, s, R, 40, .8, .14, ['#6a4622']);
    } },
    parchment: { n: '羊皮纸', size: 512, vign: 1.5, mask: 'torn', make(ctx, s, R) {
      const f = add(fbm(s, [256, 128, 64, 32], R, [.09, .06, .035, .02]), grain(s, R), .045); paint(ctx, s, f, .7, 1, [110, 75, 35]);
      softSpots(ctx, s, R, 6, 50, 120, '140,100,50', .04);
      fibers(ctx, s, R, 120, [10, 40], .05, ['#6b4a22'], 1.2, .5);
    } },
    linen: { n: '亚麻布纹', size: 256, make(ctx, s, R) {
      const row = Array.from({ length: s }, () => R() * 2 - 1), col = Array.from({ length: s }, () => R() * 2 - 1);
      const sm = (a, i) => (a[(i + s - 1) % s] + a[i] * 2 + a[(i + 1) % s]) / 4;
      const rr = row.map((_, i) => sm(row, i)), cc = col.map((_, i) => sm(col, i));
      const g = grain(s, R), f = new Float32Array(s * s);
      for (let y = 0; y < s; y++) for (let x = 0; x < s; x++) f[y * s + x] = ((x + y) % 2 ? rr[y] : cc[x]) * .9 + g[y * s + x] * .25;
      paint(ctx, s, f, .1, .13);
    } },
    recycled: { n: '再生纸', size: 256, make(ctx, s, R) {
      const f = add(fbm(s, [64, 32], R, [.05, .03]), grain(s, R), .07); paint(ctx, s, f, 1, 1.2);
      specks(ctx, s, R, 110, 1, .2, ['#8a8a8a', '#5f7fa8', '#a07a5a', '#b86a6a']);
      fibers(ctx, s, R, 200, [4, 10], .12, ['#7a7a7a', '#ffffff'], 1.5, .5);
    } },
    aged: { n: '做旧', size: 512, vign: 1.7, folds: .38, make(ctx, s, R) {
      // 只有一点点旧：淡淡的黄、很柔的明暗，不要斑点和花纹；折痕在 paperStyle 里画
      const f = add(fbm(s, [256, 128, 64], R, [.06, .04, .02]), grain(s, R), .05); paint(ctx, s, f, .6, .8, [110, 75, 35]);
      softSpots(ctx, s, R, 5, 60, 140, '150,105,50', .035);
    } },
    laid: { n: '直纹纸', size: 240, make(ctx, s, R) {
      // 迎光可见的直纹：密的横向帘纹 + 每 24px 一道竖向链纹
      const f = new Float32Array(s * s), g = grain(s, R);
      for (let y = 0; y < s; y++) for (let x = 0; x < s; x++) {
        const laidLine = (y % 3 === 0) ? .55 : (y % 3 === 1 ? -.2 : -.35);
        const chain = (x % 24 < 1) ? -.45 : 0;
        f[y * s + x] = laidLine * .45 + chain + g[y * s + x] * .35;
      }
      paint(ctx, s, f, .05, .06);
    } },
    deckle: { n: '毛边手工纸', size: 256, vign: 1.4, mask: true, make(ctx, s, R) {
      const f = add(fbm(s, [64, 32, 16], R, [.02, .015, .01]), grain(s, R), .06); paint(ctx, s, f, 1.1, 1.1);
      fibers(ctx, s, R, 520, [5, 18], .09, ['#ffffff', '#6a5a44'], 1.6, .55);
      specks(ctx, s, R, 25, .8, .1, ['#8a7a62']);
    } },
    gold: { n: '洒金', size: 300, make(ctx, s, R) {
      const f = add(fbm(s, [75, 37], R, [.02, .015]), grain(s, R), .05); paint(ctx, s, f, .9, 1.1);
      const flakes = []; for (let i = 0; i < 70; i++) flakes.push([R() * s, R() * s, 1 + R() * (R() < .15 ? 5 : 2.2), R() * 6, R()]);
      wrapDraw(ctx, s, () => {
        for (const [x, y, r, a, k] of flakes) {
          ctx.save(); ctx.translate(x, y); ctx.rotate(a);
          ctx.fillStyle = k < .3 ? 'rgba(246,216,120,.95)' : k < .75 ? 'rgba(214,170,64,.9)' : 'rgba(180,135,40,.85)';
          ctx.beginPath(); const n = 5 + Math.floor(k * 3);
          for (let j = 0; j < n; j++) { const aa = j / n * Math.PI * 2, rr = r * (.55 + ((j * 7919 + i0(x)) % 10) / 22); j ? ctx.lineTo(Math.cos(aa) * rr, Math.sin(aa) * rr * .8) : ctx.moveTo(Math.cos(aa) * rr, Math.sin(aa) * rr * .8); }
          ctx.closePath(); ctx.fill(); ctx.restore();
        }
      });
      function i0(v) { return Math.floor(v * 13) % 97; }
    } },
    snow: { n: '雪点', size: 300, make(ctx, s, R) {
      paint(ctx, s, grain(s, R), .05, .05);
      specks(ctx, s, R, 70, 1.6, .55, ['#ffffff']);
      specks(ctx, s, R, 14, 3.2, .35, ['#ffffff']);
    } },
    stars: { n: '星点', size: 320, make(ctx, s, R) {
      paint(ctx, s, grain(s, R), .04, .05);
      specks(ctx, s, R, 60, .8, .6, ['#ffffff', '#f3dc9a']);
      const st = []; for (let i = 0; i < 6; i++) st.push([R() * s, R() * s, 2.5 + R() * 3]);
      wrapDraw(ctx, s, () => { ctx.fillStyle = 'rgba(250,232,170,.75)'; for (const [x, y, r] of st) { ctx.beginPath(); ctx.moveTo(x, y - r); ctx.quadraticCurveTo(x, y, x + r, y); ctx.quadraticCurveTo(x, y, x, y + r); ctx.quadraticCurveTo(x, y, x - r, y); ctx.quadraticCurveTo(x, y, x, y - r); ctx.fill(); } });
    } },
    confetti: { n: '彩纸屑', size: 340, make(ctx, s, R) {
      paint(ctx, s, grain(s, R), .05, .05);
      const cols = ['#f07a8a', '#f5b83d', '#5cb8c9', '#8fc46e', '#a98be0', '#f59a5a'], list = [];
      for (let i = 0; i < 46; i++) list.push([R() * s, R() * s, R() * 6.3, cols[Math.floor(R() * cols.length)], R()]);
      wrapDraw(ctx, s, () => { for (const [x, y, a, c, k] of list) { ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.fillStyle = c; ctx.globalAlpha = .38; if (k < .45) { ctx.fillRect(-3.2, -1.2, 6.4, 2.4); } else if (k < .8) { ctx.beginPath(); ctx.arc(0, 0, 1.9, 0, 7); ctx.fill(); } else { ctx.beginPath(); ctx.moveTo(0, -2.6); ctx.lineTo(2.3, 1.6); ctx.lineTo(-2.3, 1.6); ctx.fill(); } ctx.restore(); } });
      ctx.globalAlpha = 1;
    } },
    washi: { n: '和纸', size: 360, make(ctx, s, R) {
      const f = add(fbm(s, [180, 90, 45], R, [.04, .03, .02]), grain(s, R), .035); paint(ctx, s, f, 1.3, 1.1, [70, 60, 45]);
      fibers(ctx, s, R, 110, [40, 130], .16, ['#ffffff', '#ffffff', '#8a7a60'], 3, .7);
      fibers(ctx, s, R, 260, [10, 40], .1, ['#5d5140', '#ffffff'], 2.4, .45);
    } },
  };
  const cache = {};
  function textureURL(id) {
    const M = MATERIALS[id] || MATERIALS.smooth;
    if (!cache[id]) {
      const c = document.createElement('canvas'); c.width = c.height = M.size;
      M.make(c.getContext('2d'), M.size, rng(id.length * 131 + 7));
      cache[id] = c.toDataURL('image/png');
    }
    return cache[id];
  }
  window.LetterTextures = { MATERIALS, textureURL };
})();
