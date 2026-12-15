/* card V5.0 —— 导出：PNG（高清 / 标准 / 长图）/ PDF / 打印 / Markdown / 复制图片。照片层画成图片垫在第一页里 */
'use strict';
(function () {
  const L = window.Letter;
  const $ = s => document.querySelector(s);

  /* 字体文件（导出图片时要把字体嵌进去，否则会退回系统字体） */
  const FACE_FILES = {
    'LT NotoSerifSC': [{ u: 'fonts/NotoSerifSC.woff2' }],
    'LT NotoSansSC': [{ u: 'fonts/NotoSansSC.woff2' }],
    'LT LXGWWenKai': [{ u: 'fonts/LXGWWenKai.woff2' }],
    'LT ChironGoRound': [{ u: 'fonts/ChironGoRound.woff' }],
    'LT ZCOOLKuaiLe': [{ u: 'fonts/ZCOOLKuaiLe.woff2' }],
    'LT LongCang': [{ u: 'fonts/LongCang.woff2' }],
    'LT Yozai': [{ u: 'fonts/Yozai.woff2' }],
    'LT Xiaolai': [{ u: 'fonts/Xiaolai.woff2' }],
    'LT Caveat': [{ u: 'fonts/Caveat.woff2', w: '400 700' }],
    'LT Lora': [{ u: 'fonts/Lora.woff', w: '400 700' }, { u: 'fonts/Lora-Italic.woff', w: '400 700', st: 'italic' }],
    'LT Crimson': [{ u: 'fonts/CrimsonText.woff' }, { u: 'fonts/CrimsonText-Bold.woff', w: '700' }, { u: 'fonts/CrimsonText-Italic.woff', st: 'italic' }],
    'LT Anonymous': [{ u: 'fonts/AnonymousPro.woff' }, { u: 'fonts/AnonymousPro-Bold.woff', w: '700' }, { u: 'fonts/AnonymousPro-Italic.woff', st: 'italic' }],
    'LT LXGWMarker': [{ u: 'fonts/LXGWMarkerGothic.woff' }],
    'LT MaShanZheng': [{ u: 'fonts/MaShanZheng.woff' }],
    'LT ZhiMangXing': [{ u: 'fonts/ZhiMangXing.woff' }],
    'LT EBGaramond': [{ u: 'fonts/EBGaramond.woff', w: '400 800' }, { u: 'fonts/EBGaramond-Italic.woff', w: '400 800', st: 'italic' }],
    'LT Playfair': [{ u: 'fonts/Playfair.woff', w: '400 900' }, { u: 'fonts/Playfair-Italic.woff', w: '400 900', st: 'italic' }],
    'LT SpecialElite': [{ u: 'fonts/SpecialElite.woff' }],
  };
  const dataCache = {};
  function toDataURL(url) {
    if (!dataCache[url]) {
      dataCache[url] = fetch(url).then(r => { if (!r.ok) throw new Error(r.status); return r.blob(); })
        .then(b => new Promise((res, rej) => { const fr = new FileReader(); fr.onload = () => res(fr.result); fr.onerror = rej; fr.readAsDataURL(b); }))
        .catch(e => { delete dataCache[url]; throw e; });
    }
    return dataCache[url];
  }
  async function fontFaceCSS(s, md) {
    const f = L.fontById(s.font);
    const fams = new Set(f.fam);
    if (/`/.test(md)) fams.add('LT Anonymous');
    const out = [];
    for (const fam of fams) {
      for (const face of FACE_FILES[fam] || []) {
        try {
          const data = await toDataURL(face.u);
          const fmt = face.u.endsWith('woff2') ? 'woff2' : 'woff';
          out.push(`@font-face{font-family:"${fam}";src:url(${data}) format("${fmt}");font-weight:${face.w || '400'};font-style:${face.st || 'normal'}}`);
        } catch (e) { console.warn('字体嵌入失败', face.u, e); }
      }
    }
    return out.join('\n');
  }

  /* 一页 → canvas（SVG foreignObject，所见即所得） */
  async function rasterize(page, w, h, k, faceCSS) {
    const css = $('#paper-css').textContent;
    const clone = page.cloneNode(true);
    const xhtml = new XMLSerializer().serializeToString(clone);
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w * k}" height="${h * k}" viewBox="0 0 ${w} ${h}">` +
      `<foreignObject x="0" y="0" width="${w}" height="${h}">` +
      `<div xmlns="http://www.w3.org/1999/xhtml" style="width:${w}px;height:${h}px;margin:0;padding:0"><style>${escXml(faceCSS + '\n' + css)}</style>${xhtml}</div>` +
      `</foreignObject></svg>`;
    const img = new Image();
    img.decoding = 'sync';
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    await img.decode().catch(() => new Promise((res, rej) => { img.onload = res; img.onerror = rej; }));
    const c = document.createElement('canvas');
    c.width = Math.round(w * k); c.height = Math.round(h * k);
    const x = c.getContext('2d');
    x.drawImage(img, 0, 0, c.width, c.height);
    // Safari 偶尔第一次画不出字体，等一下再画一遍
    if (/^((?!chrome|android).)*safari/i.test(navigator.userAgent)) { await new Promise(r => setTimeout(r, 250)); x.clearRect(0, 0, c.width, c.height); x.drawImage(img, 0, 0, c.width, c.height); }
    return c;
  }
  function escXml(t) { return t.replace(/&/g, '&amp;').replace(/</g, '&lt;'); }

  /** 照片层：文字后面的垫在第一页最下面，文字前面的盖在最上面 */
  async function addLayer(page, F, k) {
    const ly = L.layer, back = await ly.snapshot('back', k), front = await ly.snapshot('front', k);
    const mk = (src, cls) => { const im = document.createElement('img'); im.src = src; im.className = 'cd-ly ' + cls; im.setAttribute('style', `width:${F.w}px;height:${F.h}px`); return im; };
    if (back) page.insertBefore(mk(back, 'back'), page.firstChild);
    if (front) page.appendChild(mk(front, 'front'));
  }
  async function buildCanvases(k, onlyFirst) {
    L.fit();
    const doc = L.cur, s = doc.s;
    const { pages, L: lay } = L.paginate(doc.md, s);
    const face = await fontFaceCSS(s, doc.md);
    await addLayer(pages[0], lay.F, k);
    const out = [], n = onlyFirst ? 1 : pages.length;
    for (let i = 0; i < n; i++) {
      L.busy(true, n > 1 ? `正在生成第 ${i + 1} / ${n} 页…` : '正在生成…');
      out.push(await rasterize(pages[i], lay.F.w, lay.F.h, k, face));
    }
    return { canvases: out, lay };
  }

  function fileBase() {
    const d = new Date(), p = n => String(n).padStart(2, '0');
    const t = (L.docTitle(L.cur) || '卡片').replace(/[\\/:*?"<>|#&'\u0000-\u001f]/g, '').trim().slice(0, 40) || '卡片';
    return `${t} ${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
  }
  function download(blob, name) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  }
  const toBlob = (c, type, q) => new Promise((res, rej) => {
    try { c.toBlob(b => b ? res(b) : rej(new Error('toBlob 失败')), type, q); } catch (e) { rej(e); }
  });

  /* ---------- 各种导出 ---------- */
  async function exportMd() {
    const doc = L.cur;
    let md = window.LetterPhotos ? LetterPhotos.embed(doc.md) : doc.md;
    if (doc.title && !md.trimStart().startsWith('#')) md = `# ${doc.title}\n\n` + md;
    md = md.replace(/\s+$/, '\n') + await L.cardBlock(doc, (id, r) => r.src);
    download(new Blob([md], { type: 'text/markdown;charset=utf-8' }), fileBase() + '.md');
    L.toast('已导出 Markdown（末尾附着照片和版式，导入就能接着改）', 3600);
  }
  async function exportPng(long, hd) {
    const F = L.FORMATS[L.cur.s.format];
    const k = L.exportK(F, hd && !long);
    const { canvases } = await buildCanvases(k);
    if (canvases.length === 1 || !long) {
      for (let i = 0; i < canvases.length; i++) {
        const b = await toBlob(canvases[i], 'image/png');
        download(b, fileBase() + (canvases.length > 1 ? `-${i + 1}` : '') + '.png');
        if (canvases.length > 1) await new Promise(r => setTimeout(r, 350));
      }
      L.toast((canvases.length > 1 ? `已导出 ${canvases.length} 张 PNG（每页一张）` : '已导出 PNG') + `，${canvases[0].width} × ${canvases[0].height}`);
      return;
    }
    // 长图：竖着拼起来，超过浏览器画布上限就缩小
    const W = canvases[0].width, H = canvases.reduce((n, c) => n + c.height, 0);
    const f = Math.min(1, 30000 / H);
    const big = document.createElement('canvas'); big.width = Math.round(W * f); big.height = Math.round(H * f);
    const x = big.getContext('2d'); let y = 0;
    for (const c of canvases) { x.drawImage(c, 0, y, c.width * f, c.height * f); y += c.height * f; }
    download(await toBlob(big, 'image/png'), fileBase() + '-长图.png');
    L.toast(`已导出长图（${canvases.length} 页拼成一张）`);
  }
  async function exportPdf() {
    const F = L.FORMATS[L.cur.s.format];
    const { canvases } = await buildCanvases(L.exportK(F, false) + (F.social ? 0 : .5));
    const pages = [];
    for (const c0 of canvases) {
      // JPEG 没有透明：毛边纸被咬掉的边缘垫成白色
      const c = document.createElement('canvas'); c.width = c0.width; c.height = c0.height;
      const x = c.getContext('2d'); x.fillStyle = '#ffffff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(c0, 0, 0);
      pages.push({ jpg: new Uint8Array(await (await toBlob(c, 'image/jpeg', .92)).arrayBuffer()), pw: c.width, ph: c.height, w: F.w * .75, h: F.h * .75 });
    }
    download(new Blob([makePdf(pages)], { type: 'application/pdf' }), fileBase() + '.pdf');
    L.toast(`已导出 PDF（${pages.length} 页）`);
  }
  /** 极简 PDF：每页一张 JPEG */
  function makePdf(pages) {
    const enc = new TextEncoder(), parts = [], offs = [];
    let len = 0;
    const put = x => { const b = typeof x === 'string' ? enc.encode(x) : x; parts.push(b); len += b.length; };
    const obj = (n, body) => { offs[n] = len; put(`${n} 0 obj\n`); body(); put('\nendobj\n'); };
    put('%PDF-1.4\n'); put(new Uint8Array([37, 226, 227, 207, 211, 10]));
    const N = pages.length, kids = pages.map((_, i) => `${3 + i * 3} 0 R`).join(' ');
    obj(1, () => put('<< /Type /Catalog /Pages 2 0 R >>'));
    obj(2, () => put(`<< /Type /Pages /Kids [${kids}] /Count ${N} >>`));
    pages.forEach((p, i) => {
      const po = 3 + i * 3, co = po + 1, io = po + 2;
      const w = p.w.toFixed(2), h = p.h.toFixed(2);
      obj(po, () => put(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${w} ${h}] /Resources << /XObject << /Im${i} ${io} 0 R >> >> /Contents ${co} 0 R >>`));
      const cs = `q ${w} 0 0 ${h} 0 0 cm /Im${i} Do Q`;
      obj(co, () => { put(`<< /Length ${cs.length} >>\nstream\n${cs}\nendstream`); });
      obj(io, () => { put(`<< /Type /XObject /Subtype /Image /Width ${p.pw} /Height ${p.ph} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${p.jpg.length} >>\nstream\n`); put(p.jpg); put('\nendstream'); });
    });
    const total = 3 + N * 3, xref = len;
    let x = `xref\n0 ${total}\n0000000000 65535 f \n`;
    for (let n = 1; n < total; n++) x += String(offs[n]).padStart(10, '0') + ' 00000 n \n';
    put(x + `trailer\n<< /Size ${total} /Root 1 0 R /Info << /Producer (card ${L.VERSION} card.zenmind.club) >> >>\nstartxref\n${xref}\n%%EOF\n`);
    const out = new Uint8Array(len); let o = 0; for (const b of parts) { out.set(b, o); o += b.length; }
    return out;
  }

  /** 复制第一页（标准尺寸）到剪贴板：ClipboardItem 要在点击的那一刻建好（Safari） */
  function copyImage() {
    if (!(navigator.clipboard && window.ClipboardItem)) { L.toast('这个浏览器不能复制图片，请用「导出 → PNG」', 4000); return; }
    const F = L.FORMATS[L.cur.s.format];
    const blob = (async () => { await document.fonts.ready; const { canvases } = await buildCanvases(L.exportK(F, false), true); return toBlob(canvases[0], 'image/png'); })();
    L.busy(true, '正在复制…');
    return navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })])
      .then(() => L.toast('已复制成图片，可以直接粘贴'), e => { console.error(e); L.toast('复制失败，请改用「导出 → PNG」', 4000); })
      .finally(() => L.busy(false));
  }

  /* 打印：浏览器自带「存为 PDF」得到可选中文字的 PDF */
  async function preparePrint() {
    L.fit();
    const s = L.cur.s, F = L.FORMATS[s.format];
    const { pages } = L.paginate(L.cur.md, s);
    await addLayer(pages[0], F, 2);
    const root = $('#printRoot'); root.innerHTML = '';
    pages.forEach(p => root.appendChild(p));
    $('#pageRule').textContent =
      `@page{size:${F.w}px ${F.h}px;margin:0}
@media print{
  html,body{height:auto!important;overflow:visible!important;background:none!important}
  body>*:not(#printRoot){display:none!important}
  #printRoot{display:block!important}
  #printRoot .lt-page{break-after:page;page-break-after:always;-webkit-print-color-adjust:exact;print-color-adjust:exact;height:${F.h - 1}px!important}
  #printRoot .lt-page:last-child{break-after:auto;page-break-after:auto}
}`;
  }
  async function doPrint() {
    const f = L.fontById(L.cur.s.font);
    await Promise.all(f.fam.map(fam => document.fonts.load(`16px "${fam}"`, '见字如面Aa').catch(() => {})));
    await preparePrint();
    setTimeout(() => window.print(), 60);
  }
  addEventListener('beforeprint', () => { if (!$('#printRoot').children.length) preparePrint(); });
  addEventListener('afterprint', () => { $('#printRoot').innerHTML = ''; });

  async function run(kind) {
    $('#exportMenu').classList.remove('open');
    if (kind === 'copy') return copyImage();
    try {
      if (kind === 'md') return await exportMd();
      if (kind === 'print') return doPrint();
      if (location.protocol === 'file:') L.toast('本地直接打开时，图片里的字体可能无法嵌入；部署到网站上就正常。', 4000);
      L.busy(true, '正在排版…');
      await document.fonts.ready;
      if (kind === 'png') await exportPng(false, false);
      else if (kind === 'png-hd') await exportPng(false, true);
      else if (kind === 'png-long') await exportPng(true, false);
      else if (kind === 'pdf') await exportPdf();
    } catch (e) {
      console.error(e);
      L.toast(e && e.name === 'SecurityError' ? '这个浏览器不允许导出图片。请换 Chrome / Edge，或用「打印 / 存为 PDF」。' : '导出失败：' + (e && e.message || e), 5000);
    } finally { L.busy(false); }
  }
  $('#exportMenu .pop').addEventListener('click', e => { const b = e.target.closest('button[data-ex]'); if (b) run(b.dataset.ex); });
  $('#btnCopy').addEventListener('click', () => run('copy'));
  // 菜单里写上导出的像素大小
  $('#btnExport').addEventListener('click', () => {
    const F = L.FORMATS[L.cur.s.format], sz = hd => { const k = L.exportK(F, hd); return `${Math.round(F.w * k)} × ${Math.round(F.h * k)}`; };
    $('#exHd').textContent = sz(true); $('#exStd').textContent = sz(false);
  });
  window.LetterExport = { run, makePdf };
})();
