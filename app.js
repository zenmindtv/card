/* card V5.0 —— 文字卡片 + 照片拼贴（编辑器、纸张、分页、卡片夹）。底子是「写信 Letter V3.2」，照片层在 layer.js */
'use strict';
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const VERSION = 'V5.1';
const KEY_DOCS = 'card.v5.docs', KEY_CUR = 'card.v5.current', KEY_UI = 'card.v5.ui';

/* ---------- 尺寸（CSS 像素，96dpi：A4 = 210×297mm） ---------- */
const FORMATS = {
  sq:    { n: '方形 1:1', w: 720, h: 720, social: true },
  p34:   { n: '竖版 3:4', w: 720, h: 960, social: true },
  l43:   { n: '横版 4:3', w: 960, h: 720, social: true },
  story: { n: '竖屏 9:16', w: 540, h: 960, social: true },
  wide:  { n: '横屏 16:9', w: 960, h: 540, social: true },
  a4:    { n: 'A4',     w: 794, h: 1123 },
  a5:    { n: 'A5',     w: 559, h: 794 },
  letter:{ n: 'Letter', w: 816, h: 1056 },
  a4l:   { n: 'A4 横版', w: 1123, h: 794 },
  a5l:   { n: 'A5 横版', w: 794, h: 559 },
};
/** 导出倍数：社交尺寸「标准」短边 1080 像素、「高清」2160；A4 等纸张标准 2 倍、高清 3 倍 */
function exportK(F, hd) { if (F.social) return (hd ? 2160 : 1080) / Math.min(F.w, F.h); return hd ? 3 : 2; }
const MARGINS = { s: .075, m: .105, l: .14 };   // × 短边

/* ---------- 纸张：底色 × 材质 × 线格 ---------- */
const PRESETS = [
  { id: 'sage',     n: '青瓷',   c: '#e0e9de', mat: 'cotton',     rule: 'none' },
  { id: 'plain',    n: '素白',   c: '#fbfaf6', mat: 'smooth',     rule: 'none' },
  { id: 'cream',    n: '米色信笺', c: '#f6f0e1', mat: 'cotton',     rule: 'lines' },
  { id: 'red',      n: '红线信笺', c: '#f8f3e8', mat: 'xuan',       rule: 'red' },
  { id: 'xuan',     n: '宣纸',   c: '#f3eee0', mat: 'xuan',       rule: 'none' },
  { id: 'kblue',    n: '素蓝',   c: '#e6ebf0', mat: 'smooth',     rule: 'none' },
  { id: 'kgreen',   n: '素绿',   c: '#e7ece3', mat: 'smooth',     rule: 'none' },
  { id: 'kgray',    n: '暖灰',   c: '#eeebe5', mat: 'smooth',     rule: 'none' },
  { id: 'kivory',   n: '米白',   c: '#f6f2ea', mat: 'smooth',     rule: 'none' },
  { id: 'rose',     n: '胭脂',   c: '#f4e3dc', mat: 'cotton',     rule: 'lines' },
  { id: 'linen',    n: '亚麻',   c: '#ece6d8', mat: 'linen',      rule: 'none' },
  { id: 'recycled', n: '再生纸',  c: '#e9e6dd', mat: 'recycled',   rule: 'lines' },
  { id: 'kraft',    n: '牛皮纸',  c: '#d6bd96', mat: 'kraft',      rule: 'none' },
  { id: 'parch',    n: '羊皮纸',  c: '#ead9b5', mat: 'parchment',  rule: 'none' },
  { id: 'night',    n: '夜色',   c: '#1c1e22', mat: 'smooth',     rule: 'lines' },
  { id: 'airmail',  n: '航空信纸', c: '#f3f0e7', mat: 'laid',       rule: 'none', orn: 'airmail' },
  { id: 'postcard', n: '明信片',  c: '#f1e8d6', mat: 'cotton',     rule: 'none', orn: 'postcard', landscape: true },
  { id: 'notebook', n: '笔记本',  c: '#fbfaf6', mat: 'smooth',     rule: 'lines', orn: 'notebook' },
  { id: 'onion',    n: '葱皮打字纸', c: '#eeebe2', mat: 'laid',     rule: 'none' },
  { id: 'laid',     n: '直纹信纸', c: '#f5f0e4', mat: 'laid',       rule: 'none' },
  { id: 'deckle',   n: '毛边手工纸', c: '#f2ecdf', mat: 'deckle',   rule: 'none' },
  { id: 'goldred',  n: '洒金红笺', c: '#a8322a', mat: 'gold',       rule: 'none' },
  { id: 'washi',    n: '和纸',   c: '#f0ebe0', mat: 'washi',      rule: 'none' },
  { id: 'mpink',    n: '灰粉',   c: '#e8d7d1', mat: 'cotton',     rule: 'none' },
  { id: 'mblue',    n: '雾蓝',   c: '#d6dee4', mat: 'cotton',     rule: 'none' },
  // 节日与派对：纸自带图案，选的时候把装饰清掉，免得两层撞在一起
  { id: 'cny',      n: '新春红笺', c: '#b3271f', mat: 'gold',      rule: 'none', orn: 'cny', decor: 'none' },
  { id: 'xmas',     n: '圣诞夜',  c: '#1f4a3a', mat: 'snow',       rule: 'none', orn: 'xmas', decor: 'none' },
  { id: 'moonfest', n: '中秋月夜', c: '#1f2a44', mat: 'stars',     rule: 'none', orn: 'moonfest', decor: 'none' },
  { id: 'birthday', n: '生日派对', c: '#fdf1ec', mat: 'confetti',  rule: 'none', orn: 'birthday', decor: 'none' },
  { id: 'love',     n: '情人节',  c: '#f8e4e6', mat: 'cotton',     rule: 'none', orn: 'love', decor: 'none' },
  { id: 'newyear',  n: '新年烟花', c: '#151a2e', mat: 'stars',     rule: 'none', orn: 'fireworks', decor: 'none' },
];
PRESETS.forEach(p => { p.g = p.orn && !['airmail', 'postcard', 'notebook'].includes(p.orn) ? '节日与派对' : '信纸'; });
/* V4 文字卡片的 12 款样式，整幅画在纸上（card-themes.js）；选中时字色、对齐、行距跟着换 */
const THEME_RULE = { gaozhi: 'gaozhi', ruled: 'lines', letter: 'red' };
const THEME_PAD = { letter: [.12, .07], gaozhi: [.12, 0], sticky: [.15, 0], memo: [.12, .035], kami: [.12, 0] };   // [边距, 额外上边距] × 短边
if (window.CardThemes) CardThemes.ORDER.forEach(k => { const st = CardThemes.STYLES[k]; PRESETS.push({ id: 'th-' + k, n: st.name, theme: k, c: st.dark ? st.bg[0] : (st.bg.length > 1 ? st.bg[1] : st.bg[0]), mat: 'smooth', rule: THEME_RULE[st.deco] || 'none', decor: 'none', g: '卡片主题' }); });
/* V4 照片拼贴的 5 款图片纹理纸（card-tex.js） */
const TEX_COLOR = { paper: '#ece5d8', cement: '#c5beb4', kami: '#f4f4ec', ink: '#19355c', chalk: '#343f39' };
if (window.CardTex) Object.keys(CardTex).forEach(k => PRESETS.push({ id: 'tx-' + k, n: CardTex[k].name, tex: k, c: TEX_COLOR[k] || '#ece5d8', mat: 'smooth', rule: 'none', decor: 'none', g: '纹理纸' }));
const PAPER_COLORS = ['#fbfaf6', '#f6f2ea', '#eeebe5', '#f6f0e1', '#ead9b5', '#d6bd96', '#e0e9de', '#e7ece3', '#e6ebf0', '#e4e2f0', '#f4e3dc', '#e8d7d1', '#d6dee4', '#e3dccf', '#d9dfd3', '#a8322a', '#2b3a4a', '#1c1e22'];
const RULES = [['none', '无'], ['lines', '横线'], ['red', '红线'], ['grid', '方格'], ['dots', '点阵'], ['gaozhi', '稿纸']];
const INKS = [
  { n: '海军蓝', c: '#2b4c8c' }, { n: '墨黑', c: '#1d1b18' }, { n: '褐', c: '#4b3324' }, { n: '绛红', c: '#7b2430' },
  { n: '松绿', c: '#23453a' }, { n: '黛紫', c: '#3d2f55' }, { n: '月白', c: '#f1ece0' },
];
function lum(hex) { const n = parseInt(hex.slice(1), 16); const f = v => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }; return .2126 * f(n >> 16 & 255) + .7152 * f(n >> 8 & 255) + .0722 * f(n & 255); }
const isDark = hex => lum(hex) < .18;
function paperOf(s) {
  const th = s.theme && window.CardThemes && CardThemes.STYLES[s.theme];
  const dark = th ? !!th.dark || (s.tint > 25 && isDark(s.paperColor)) : isDark(s.paperColor);
  const ink = s.ink;
  const rule = s.rule === 'gaozhi' ? 'rgba(196,72,50,.45)' : s.rule === 'red' ? 'rgba(196,66,44,.4)' : s.rule === 'grid' ? hexA(ink, .13) : s.rule === 'dots' ? hexA(ink, .28) : hexA(ink, dark ? .16 : .2);
  return { bg: s.paperColor, mat: s.material, pat: s.rule === 'red' ? 'lines' : s.rule, rule, dark, orn: s.orn || '', theme: th ? s.theme : '', tex: !th && s.tex && window.CardTex && CardTex[s.tex] ? s.tex : '' };
}

/* ---------- 字体（与 Poster 一致，外加 3 款英文） ---------- */
const CJK_SERIF = '"LT NotoSerifSC"', CJK_SANS = '"LT NotoSansSC"';
const FONTS = [
  { id: 'serif',   g: '中文', n: '思源宋体',  fam: ['LT NotoSerifSC'], stack: `${CJK_SERIF},serif`, ls: '.02em' },
  { id: 'sans',    g: '中文', n: '思源黑体',  fam: ['LT NotoSansSC'], stack: `${CJK_SANS},sans-serif`, ls: '.02em' },
  { id: 'wenkai',  g: '中文', n: '霞鹜文楷',  fam: ['LT LXGWWenKai'], stack: `"LT LXGWWenKai",${CJK_SERIF},serif`, ls: '.03em' },
  { id: 'goround', g: '中文', n: '昭源甜圆',  fam: ['LT ChironGoRound'], stack: `"LT ChironGoRound",${CJK_SANS},sans-serif`, ls: '.04em' },
  { id: 'kuaile',  g: '中文', n: '站酷快乐',  fam: ['LT ZCOOLKuaiLe'], stack: `"LT ZCOOLKuaiLe",${CJK_SANS},sans-serif`, ls: '.03em' },
  { id: 'marker',  g: '中文', n: '霞鹜漫黑',  fam: ['LT LXGWMarker'], stack: `"LT LXGWMarker",${CJK_SANS},sans-serif`, ls: '.03em' },
  { id: 'yozai',   g: '手写', n: '悠哉钢笔',  fam: ['LT Yozai'], stack: `"LT Yozai",${CJK_SERIF},serif`, ls: '.02em' },
  { id: 'xiaolai', g: '手写', n: '小赖手写',  fam: ['LT Xiaolai'], stack: `"LT Xiaolai",${CJK_SANS},sans-serif`, ls: '.02em' },
  { id: 'longcang',g: '手写', n: '龙藏行书',  fam: ['LT LongCang'], stack: `"LT LongCang",${CJK_SERIF},serif`, ls: '.04em', scale: 1.12 },
  { id: 'mashan',  g: '手写', n: '马善政毛笔', fam: ['LT MaShanZheng'], stack: `"LT MaShanZheng",${CJK_SERIF},serif`, ls: '.04em', scale: 1.08 },
  { id: 'zhimang', g: '手写', n: '志莽行书',  fam: ['LT ZhiMangXing'], stack: `"LT ZhiMangXing",${CJK_SERIF},serif`, ls: '.04em', scale: 1.12 },
  { id: 'caveat',  g: '手写', n: 'Caveat 手写', fam: ['LT Caveat', 'LT Xiaolai'], stack: `"LT Caveat","LT Xiaolai",sans-serif`, ls: '0', scale: 1.12, sample: 'Dear friend' },
  { id: 'lora',    g: '英文（中文配思源宋体）', n: 'Lora 衬线', fam: ['LT Lora', 'LT NotoSerifSC'], stack: `"LT Lora",${CJK_SERIF},serif`, ls: '0', sample: 'Dear friend' },
  { id: 'crimson', g: '英文（中文配思源宋体）', n: 'Crimson 书卷', fam: ['LT Crimson', 'LT NotoSerifSC'], stack: `"LT Crimson",${CJK_SERIF},serif`, ls: '0', scale: 1.08, sample: 'Dear friend' },
  { id: 'typewriter', g: '英文（中文配思源宋体）', n: 'Anonymous 等宽', fam: ['LT Anonymous', 'LT NotoSerifSC'], stack: `"LT Anonymous",${CJK_SERIF},monospace`, ls: '0', sample: 'Dear friend' },
  { id: 'garamond', g: '英文（中文配思源宋体）', n: 'EB Garamond 古典', fam: ['LT EBGaramond', 'LT NotoSerifSC'], stack: `"LT EBGaramond",${CJK_SERIF},serif`, ls: '0', scale: 1.08, sample: 'Dear friend' },
  { id: 'playfair', g: '英文（中文配思源宋体）', n: 'Playfair 优雅', fam: ['LT Playfair', 'LT NotoSerifSC'], stack: `"LT Playfair",${CJK_SERIF},serif`, ls: '0', sample: 'Dear friend' },
  { id: 'elite',    g: '英文（中文配思源宋体）', n: 'Special Elite 打字机', fam: ['LT SpecialElite', 'LT NotoSerifSC'], stack: `"LT SpecialElite",${CJK_SERIF},monospace`, ls: '0', sample: 'Dear friend' },
];
const fontById = id => FONTS.find(f => f.id === id) || FONTS[0];

const DEFAULTS = { paper: 'kivory', paperColor: '#f6f2ea', material: 'smooth', rule: 'none', format: 'sq', font: 'xiaolai', size: 28, lh: 1.6, margin: 'm', align: 'left', para: 'gap', ink: '#2b4c8c', pno: false, decor: 'none', orn: '', v: 2,
  // card：卡片主题 / 纹理纸 / 叠色、字号自动、上下位置、文字位置微调、署名
  theme: '', tex: '', tint: 0, memo: '#ffe08a', auto: true, valign: 'middle', dx: 0, dy: 0, vo: 0, author: '' };
/** 旧版设置升级：V1 的纸张 id / 墨色 id 换成颜色 + 材质 */
const OLD_PAPER = { plain: 'plain', cream: 'cream', red: 'red', grid: 'grid', dots: 'dots', kraft: 'kraft', rose: 'rose', sage: 'sage', night: 'night' };
const OLD_INK = { black: '#1d1b18', blue: '#1e2c4c', brown: '#4b3324', red: '#7b2430', green: '#23453a', white: '#f1ece0' };
function normalizeS(s) {
  s = Object.assign({}, s);
  if (!s.v) {
    const pr = PRESETS.find(p => p.id === OLD_PAPER[s.paper]) || PRESETS[0];
    s.paper = pr.id; s.paperColor = pr.c; s.material = pr.mat; s.rule = pr.rule;
    s.ink = OLD_INK[s.ink] || (isDark(pr.c) ? '#f1ece0' : '#2b4c8c');
    s.v = 2;
  }
  if (s.material === 'watercolor' || s.material === 'folded') s.material = s.material === 'folded' ? 'smooth' : 'cotton';
  if (['folded', 'grid', 'dots', 'aged', 'gaozhi'].includes(s.paper)) s.paper = '';   // V3.2：这几款和线格 / 材质重复，去掉
  if (s.font === 'xiaowei') s.font = 'goround';   // V2.6：站酷小薇、庆科黄油换成昭源甜圆、霞鹜漫黑
  if (s.font === 'qingke') s.font = 'marker';
  if (s.paper === 'water' || s.paper === 'sky') s.paper = '';
  s = Object.assign({}, DEFAULTS, s);
  if (!FORMATS[s.format]) s.format = 'sq';
  if (!['left', 'justify', 'center', 'right'].includes(s.align)) s.align = 'left';
  if (!['top', 'middle', 'bottom'].includes(s.valign)) s.valign = 'middle';
  if (s.theme && !(window.CardThemes && CardThemes.STYLES[s.theme])) s.theme = '';
  if (s.tex && !(window.CardTex && CardTex[s.tex])) s.tex = '';
  for (const k of ['dx', 'dy', 'vo', 'tint', 'size']) if (typeof s[k] !== 'number' || !isFinite(s[k])) s[k] = DEFAULTS[k];
  if (!/^#[0-9a-f]{6}$/i.test(s.memo)) s.memo = '#ffe08a';
  if (typeof s.author !== 'string') s.author = '';
  return s;
}

const OLD_SAMPLE = `# 见字如面

亲爱的朋友：

好久不见。这是一个**安静写信**的地方——选一张纸，挑一支笔，慢慢写。

你可以用 *Markdown* 的写法来排版：一个空行开始新的段落，\`#\` 写标题，\`**两个星号**\` 让字变粗，\`==两个等号==\` 像荧光笔一样划重点。

> 写信的人，总是把最好的时光留在纸上。

想说的事情也可以列出来：

- 最近读的书
- 窗外的天气
- 下次见面想去的地方

---

右边的「纸与笔」可以换纸张、字体、字号和尺寸；写完点「预览」看看成品，再从「导出」存成 Markdown、PNG 或 PDF。

祝好

-> 你的朋友
-> 二〇二六年十二月
`;
const SAMPLE = `# 见字如面

亲爱的朋友：
好久不见。这是一个**安静写信**的地方——选一张纸，挑一支笔，慢慢写。
在这里写下的字，就是最后寄出去的样子。想加粗就在字的两边各打两个星号，想划重点就用两个等号把字包起来，打完那一刻它就变了样子；也可以用上方的工具条。

> 写信的人，总是把最好的时光留在纸上。

想说的事情也可以列出来：

- 最近读的书
- 窗外的天气
- 下次见面想去的地方

右边的「纸与笔」可以换纸张、材质、颜色、字体和装饰；写完从「导出」存成 PNG、PDF 或 Markdown。需要 Markdown 原文时，点右上角的「Markdown」。

祝好

-> 你的朋友
-> 二〇二六年十二月
`;

const CARD_SAMPLE = `把复杂的事情讲简单，
是一种能力。

把简单的事情做到极致，
是另一种。
`;

/* ---------- 存储 ---------- */
const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } },
};
let docs = store.get(KEY_DOCS, []);
let cur = null;
let mode = 'write';
let edit = 'text';   // card：写字 / 摆照片
const ui = Object.assign({ panel: innerWidth > 860, drawer: innerWidth > 860, tw: true, head: 'stone', sound: 'vintage', vol: .7, v2: false, input: 'typewriter' }, store.get(KEY_UI, {}));

function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
function newDoc(md = '', settings, layer) {
  const s = normalizeS(Object.assign({}, DEFAULTS, settings || {}));
  s.author = s.author || '';
  return { id: uid(), title: '', md, s, layer: CardLayer.norm(layer), created: Date.now(), updated: Date.now() };
}
function saveDocs() {
  const ok = store.set(KEY_DOCS, docs);
  store.set(KEY_CUR, cur && cur.id);
  $('#saveState').textContent = ok ? '已自动保存' : '保存失败（浏览器存储已满？）';
}
let saveT = 0;
function touch() {
  cur.updated = Date.now();
  $('#saveState').textContent = '保存中…';
  clearTimeout(saveT); saveT = setTimeout(() => { saveDocs(); renderDocs(); fsAuto(); }, 400);
}

/* ---------- 工具 ---------- */
function toast(msg, ms = 2600) {
  const t = $('#toast'); t.textContent = msg; t.classList.add('show');
  clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('show'), ms);
}
function busy(on, text) { $('#busy').classList.toggle('show', !!on); if (text) $('#busyText').textContent = text; }
const PH_LINE = /!\[([^\]\n]*)\]\(img:[^)\n]*\)/g;
function plainTitle(md) {
  for (const line of md.replace(PH_LINE, '').split('\n')) {
    const t = line.replace(/^\s*(#{1,6}|>|->|[-*+]|\d+\.)\s*/, '').replace(/\s*<-\s*$/, '').replace(/[*_~=`]/g, '').trim();
    if (t && !/^-{3,}$/.test(t)) return t.slice(0, 30);
  }
  return '';
}
function docTitle(d) { return d.title || plainTitle(d.md) || (d.layer && d.layer.items && d.layer.items.length ? `照片拼贴（${d.layer.items.length}）` : '未命名卡片'); }
function countWords(md) {
  const t = md.replace(PH_LINE, '$1').replace(/```[\s\S]*?```/g, m => m.replace(/`/g, ''))
    .replace(/^\s*(#{1,6}|>|->|[-*+]\s|\d+\.\s)/gm, '').replace(/<-\s*$/gm, '')
    .replace(/[*_~=`#>]/g, '').replace(/^-{3,}$/gm, '');
  const cjk = (t.match(/[㐀-鿿豈-﫿　-〿＀-￯]/g) || []).length;
  const words = (t.replace(/[㐀-鿿豈-﫿　-〿＀-￯]/g, ' ').match(/[A-Za-z0-9À-ɏ'’-]+/g) || []).length;
  return cjk + words;
}
function fmtDate(ts) {
  const d = new Date(ts), now = new Date();
  const p = n => String(n).padStart(2, '0');
  const hm = `${p(d.getHours())}:${p(d.getMinutes())}`;
  if (d.toDateString() === now.toDateString()) return '今天 ' + hm;
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${hm}`;
}

/* ---------- 计算版式 ---------- */
function layout(s) {
  const F = FORMATS[s.format] || FORMATS.a4, f = fontById(s.font), P = paperOf(s);
  const S = Math.min(F.w, F.h);
  const tp = P.theme ? THEME_PAD[CardThemes.STYLES[P.theme].deco] : null;
  const mk = (MARGINS[s.margin] || MARGINS.m) / MARGINS.m;
  const m = Math.round(S * (tp ? tp[0] * mk : (MARGINS[s.margin] || MARGINS.m)));
  const fs = Math.round(s.size * (f.scale || 1) * 10) / 10;
  const lh = Math.round(fs * s.lh * 100) / 100;
  const pnoSpace = s.pno ? Math.round(m * .5) : 0;
  const decor = window.LetterDecor ? LetterDecor.decorFor(s.decor || 'none', F.w, F.h, m, P.dark, P.bg) : { layers: [] };
  const orn = P.orn && window.LetterDecor ? LetterDecor.ornament(P.orn, F.w, F.h, m, P.dark) : { layers: [] };
  const rb = Math.round(decor.reserveBottom || 0);
  const ath = s.author && s.author.trim() ? Math.round(S * .075) : 0;   // 署名占的高度
  const pT0 = m + (orn.padT || 0) + (tp ? Math.round(S * tp[1]) : 0);
  let pL = m + (orn.padL || 0), pR = m + (orn.padR || 0);
  let ls = f.ls, gz = 0;
  if (s.rule === 'gaozhi') {
    // 稿纸：每个字占一个正方形格子
    ls = Math.round((lh - fs) * 100) / 100 + 'px';
    const cw0 = F.w - pL - pR, cells = Math.max(1, Math.floor(cw0 / lh));
    pR += cw0 - cells * lh; gz = (lh - fs) / 2;
  }
  const lines = Math.max(1, Math.floor((F.h - pT0 - m - (rb ? rb + pnoSpace : pnoSpace) - ath) / lh));
  const H0 = lines * lh;
  // card：上下位置（居中 / 靠下）和文字位置微调，整块正文连同线格一起挪
  const shift = Math.round(((s.vo || 0) + (s.dy || 0)) * 10) / 10, dx = Math.round((s.dx || 0) * 10) / 10;
  const pT = Math.max(0, pT0 + shift), H = Math.max(lh, H0 - Math.max(0, shift));
  pL = Math.max(0, pL + dx); pR = Math.max(0, pR - dx);
  const ink = /^#[0-9a-f]{6}$/i.test(s.ink) ? s.ink : '#2b4c8c';
  return { F, f, P, m, fs, lh, H, H0, S, ath, ink, cw: F.w - pL - pR, decor, orn, rb, pT, pT0, pR, pL, ls, gz };
}
function hexA(hex, a) {
  const h = hex.replace('#', ''); const n = parseInt(h.length === 3 ? h.replace(/./g, '$&$&') : h, 16);
  return `rgba(${n >> 16 & 255},${n >> 8 & 255},${n & 255},${a})`;
}
/** 纸的样式（内联，导出时随元素一起带走） */
function paperStyle(s, L, fixedHeight) {
  const { F, P, m, fs, lh, ink, f } = L;
  const dark = P.dark;
  const M = LetterTextures.MATERIALS[P.mat] || LetterTextures.MATERIALS.smooth;
  const img0 = P.theme || P.tex, noTex = img0 && P.mat === 'smooth';   // 卡片主题、纹理纸自带纸纹：素纸材质就不再叠
  const layers = noTex ? ['none'] : [`url("${LetterTextures.textureURL(P.mat)}")`], sizes = [`${M.size}px ${M.size}px`], pos = ['0 0'], origin = ['padding-box'], clip = ['padding-box'];
  // 横线位置：文字基线下方一点
  const y = Math.round((lh / 2 + fs * .66) * 10) / 10;
  if (P.pat === 'lines') {
    layers.push(`linear-gradient(to bottom,transparent ${y - 1}px,${P.rule} ${y - 1}px,${P.rule} ${y}px,transparent ${y}px)`);
    sizes.push(`100% ${lh}px`); pos.push('0 0'); origin.push('content-box'); clip.push('content-box');
  } else if (P.pat === 'grid') {
    layers.push(`linear-gradient(to bottom,${P.rule} 1px,transparent 1px)`, `linear-gradient(to right,${P.rule} 1px,transparent 1px)`);
    sizes.push(`${lh}px ${lh}px`, `${lh}px ${lh}px`); pos.push('0 0', '0 0'); origin.push('content-box', 'content-box'); clip.push('content-box', 'content-box');
  } else if (P.pat === 'gaozhi') {
    const ox = -L.gz;
    layers.push(`linear-gradient(to bottom,${P.rule} 1px,transparent 1px)`, `linear-gradient(to right,${P.rule} 1px,transparent 1px)`);
    sizes.push(`${lh}px ${lh}px`, `${lh}px ${lh}px`); pos.push(`${ox}px 0`, `${ox}px 0`); origin.push('content-box', 'content-box'); clip.push('content-box', 'content-box');
  } else if (P.pat === 'dots') {
    layers.push(`radial-gradient(circle at 1px 1px,${P.rule} 1px,transparent 1.4px)`);
    sizes.push(`${lh}px ${lh}px`); pos.push('0 0'); origin.push('content-box'); clip.push('content-box');
  }
  const rep = layers.map(() => 'repeat');
  // 折痕：信纸折成三折再打开
  if (M.folds) {
    const fk = typeof M.folds === 'number' ? M.folds : 1;
    const fh = F.h, sh = dark ? `rgba(0,0,0,${.35 * fk})` : `rgba(80,60,30,${.1 * fk})`, hi = dark ? `rgba(255,255,255,${.06 * fk})` : `rgba(255,255,255,${.75 * fk})`;
    for (const fy of [fh / 3, fh * 2 / 3]) {
      layers.unshift(`linear-gradient(to bottom,transparent ${r2(fy - 14)}px,${sh} ${r2(fy - .5)}px,${hi} ${r2(fy + .5)}px,${dark ? 'rgba(0,0,0,.12)' : 'rgba(80,60,30,.04)'} ${r2(fy + 6)}px,transparent ${r2(fy + 16)}px)`);
      sizes.unshift(`100% ${fh}px`); pos.unshift('0 0'); origin.unshift('border-box'); clip.unshift('border-box'); rep.unshift('no-repeat');
    }
    layers.unshift(`linear-gradient(to bottom,transparent 0,transparent ${r2(fh / 3)}px,${dark ? 'rgba(255,255,255,.02)' : 'rgba(255,255,255,.18)'} ${r2(fh / 3)}px,${dark ? 'rgba(255,255,255,.02)' : 'rgba(255,255,255,.18)'} ${r2(fh * 2 / 3)}px,transparent ${r2(fh * 2 / 3)}px)`);
    sizes.unshift(`100% ${fh}px`); pos.unshift('0 0'); origin.unshift('border-box'); clip.unshift('border-box'); rep.unshift('no-repeat');
  }
  // 纸张自带的版式（航空信纸边框、明信片、笔记本孔）
  const ol = (L.orn && L.orn.layers) || [];
  for (let i = ol.length - 1; i >= 0; i--) {
    const d = ol[i];
    layers.unshift(d.img); sizes.unshift(`${typeof d.w === 'number' ? d.w + 'px' : d.w} ${typeof d.h === 'number' ? d.h + 'px' : d.h}`);
    pos.unshift(d.pos); origin.unshift('border-box'); clip.unshift('border-box'); rep.unshift(d.rep || 'no-repeat');
  }
  // 装饰放在最上层
  const dl = (L.decor && L.decor.layers) || [];
  for (let i = dl.length - 1; i >= 0; i--) {
    const d = dl[i];
    layers.unshift(d.img); sizes.unshift(`${typeof d.w === 'number' ? d.w + 'px' : d.w} ${typeof d.h === 'number' ? d.h + 'px' : d.h}`);
    pos.unshift(d.pos); origin.unshift('border-box'); clip.unshift('border-box'); rep.unshift('no-repeat');
  }
  const vk = M.vign || 1;
  const vign = dark ? `rgba(0,0,0,${.35 * vk})` : `rgba(110,80,35,${.1 * vk})`;
  if (!P.theme) { layers.push(`radial-gradient(ellipse at 50% 45%,transparent 60%,${vign} 100%)`); sizes.push('100% 100%'); pos.push('0 0'); origin.push('border-box'); clip.push('border-box'); rep.push('no-repeat'); }
  let bgc = P.bg;
  if (img0) {
    // 叠色：用「纸色」在主题 / 纹理上薄薄刷一层
    if (s.tint > 0) { const c = hexA(s.paperColor, Math.min(.6, s.tint / 100)); layers.push(`linear-gradient(${c},${c})`); sizes.push('100% 100%'); pos.push('0 0'); origin.push('border-box'); clip.push('border-box'); rep.push('no-repeat'); }
    if (P.theme) { layers.push(`url("${themeURL(s, F)}")`); sizes.push(`${F.w}px ${F.h}px`); rep.push('no-repeat'); bgc = CardThemes.STYLES[P.theme].bg[0]; }
    else { const t = Math.round(Math.min(F.w, F.h) * 2 / 3); layers.push(`url("${CardTex[P.tex].src}")`); sizes.push(`${t}px auto`); rep.push('repeat'); bgc = TEX_COLOR[P.tex] || P.bg; }
    pos.push('0 0'); origin.push('border-box'); clip.push('border-box');
  }
  return [
    `width:${F.w}px`, fixedHeight ? `height:${F.h}px` : `min-height:${F.h}px`,
    `padding:${L.pT}px ${L.pR}px ${fixedHeight || !L.rb ? m : m + L.rb}px ${L.pL}px`,
    `background-color:${bgc}`,
    `background-image:${layers.join(',')}`,
    `background-size:${sizes.join(',')}`,
    `background-position:${pos.join(',')}`,
    `background-origin:${origin.join(',')}`,
    `background-clip:${clip.join(',')}`,
    `background-repeat:${rep.join(',')}`,
    `--ink-c:${ink}`, `--muted-c:${hexA(ink.length === 7 ? ink : '#1d1b18', .62)}`, `--rule-c:${P.rule}`,
    `--hl:${dark ? 'rgba(230,190,80,.28)' : 'rgba(240,200,60,.38)'}`,
    `--ff:${f.stack}`, `--fs:${fs}px`, `--lh:${lh}px`, `--ls:${L.ls}`,
  ].concat(M.mask ? deckleMask(L, M.mask === 'torn') : []).join(';');
}
/** 卡片主题整幅画成一张图，按主题 + 尺寸 + 便签色缓存 */
const themeCache = {};
function themeURL(s, F) {
  const key = `${s.theme}|${F.w}x${F.h}|${s.memo}`;
  if (!themeCache[key]) {
    const st = CardThemes.STYLES[s.theme], k = 2, c = document.createElement('canvas');
    c.width = F.w * k; c.height = F.h * k;
    CardThemes.painter(c.getContext('2d')).paint(st, c.width, c.height, s.memo, { full: st.deco === 'gaozhi' });
    themeCache[key] = c.toDataURL('image/jpeg', .9);
  }
  return themeCache[key];
}
function pageClasses(s) {
  return 'lt-page' + (s.align === 'justify' && s.rule !== 'gaozhi' ? ' lt-justify' : '') + (s.align === 'center' ? ' lt-center' : s.align === 'right' ? ' lt-right' : '') + (s.para === 'indent' ? ' lt-indent' : '') + (((LetterTextures.MATERIALS[s.material] || {}).mask) ? ' lt-deckle' + (LetterTextures.MATERIALS[s.material].mask === 'torn' ? ' lt-torn' : '') : '');
}
const r2 = v => Math.round(v * 10) / 10;
/** 毛边手工纸：四边不规则的撕边（用遮罩把纸边咬掉一点） */
const deckleCache = {};
function deckleMask(L, torn) {
  // torn：牛皮纸、羊皮纸的手撕边，咬得更深、起伏更大
  const e = torn ? Math.max(10, Math.round(L.m * .2)) : Math.max(6, Math.round(L.m * .12)), k = e + (torn ? 't' : '');
  if (!deckleCache[k]) {
    let seed = torn ? 71 : 13; const R = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    const edge = (len, n) => {
      const pts = []; let w = .5;
      for (let i = 0; i <= n; i++) {
        if (torn) { w = Math.min(1, Math.max(0, w + (R() - .5) * .55)); pts.push([len * i / n, e * (.06 + w * .62 + R() * .3)]); }
        else pts.push([len * i / n, e * (.15 + R() * .7)]);
      }
      pts[n][1] = pts[0][1]; return pts;
    };
    const T = torn ? 260 : 180, pv = edge(T, torn ? 64 : 36), ph = edge(T, torn ? 64 : 36);
    const svg = (w, h, d) => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}' viewBox='0 0 ${w} ${h}'><path d='${d}' fill='#000'/></svg>`)}")`;
    const left = svg(e, T, 'M' + pv.map(([y, x]) => `${r2(x)} ${r2(y)}`).join('L') + `L${e} ${T}L${e} 0Z`);
    const right = svg(e, T, 'M' + pv.map(([y, x]) => `${r2(e - x)} ${r2(y)}`).join('L') + `L0 ${T}L0 0Z`);
    const top = svg(T, e, 'M' + ph.map(([x, y]) => `${r2(x)} ${r2(y)}`).join('L') + `L${T} ${e}L0 ${e}Z`);
    const bottom = svg(T, e, 'M' + ph.map(([x, y]) => `${r2(x)} ${r2(e - y)}`).join('L') + `L${T} 0L0 0Z`);
    // 四个角：补一块圆角，不留缺口
    const cr = r2(e * .62), corner = at => `radial-gradient(circle at ${at},#000 ${cr}px,transparent ${r2(cr + .6)}px)`;
    const imgs = [left, right, top, bottom, 'linear-gradient(#000,#000)', corner('100% 100%'), corner('0 100%'), corner('100% 0'), corner('0 0')].join(',');
    const sizes = [`${e}px ${T}px`, `${e}px ${T}px`, `${T}px ${e}px`, `${T}px ${e}px`, `calc(100% - ${2 * e - 3}px) calc(100% - ${2 * e - 3}px)`, `${e}px ${e}px`, `${e}px ${e}px`, `${e}px ${e}px`, `${e}px ${e}px`].join(',');
    const posn = [`0 ${e}px`, `100% ${e}px`, `${e}px 0`, `${e}px 100%`, 'center', '0 0', '100% 0', '0 100%', '100% 100%'].join(',');
    const repn = ['repeat-y', 'repeat-y', 'repeat-x', 'repeat-x', 'no-repeat', 'no-repeat', 'no-repeat', 'no-repeat', 'no-repeat'].join(',');
    const clipY = `-webkit-mask-image:${imgs}`;
    deckleCache[k] = [clipY, `mask-image:${imgs}`, `-webkit-mask-size:${sizes}`, `mask-size:${sizes}`, `-webkit-mask-position:${posn}`, `mask-position:${posn}`, `-webkit-mask-repeat:${repn}`, `mask-repeat:${repn}`];
  }
  return deckleCache[k];
}

/* ---------- Markdown ---------- */
const mdLib = window.marked && (window.marked.parse ? window.marked : window.marked.marked);
function esc(t) { return t.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }
/** ==高亮==，但不动 `代码` 里的内容 */
function markHL(t) { return t.split(/(`+[^`]*`+)/).map((x, i) => i % 2 ? x : x.replace(/(?<!\\)==([^=\n]+)==/g, '<mark>$1</mark>')).join(''); }
function inline(t) {
  t = markHL(t);
  return mdLib ? mdLib.parseInline(t, { breaks: true, gfm: true }) : esc(t);
}
/** 处理信件专用写法：-> 靠右，-> 居中 <-，==高亮== */
function preprocess(md) {
  const out = []; let fence = false, group = null;
  const flush = () => {
    if (!group) return;
    out.push('', `<p class="lt-${group.k}">${group.lines.map(inline).join('<br>')}</p>`, '');
    group = null;
  };
  for (const line of md.replace(/\r\n?/g, '\n').split('\n')) {
    if (/^\s*(```|~~~)/.test(line)) { flush(); fence = !fence; out.push(line); continue; }
    if (fence) { out.push(line); continue; }
    const ph = line.match(/^\s*!\[([^\]\n]*)\]\(img:([\w-]+)(?:\s+"([^"]*)")?\)\s*$/);
    if (ph) { flush(); out.push('', `<figure class="lt-photo" data-id="${esc(ph[2])}" data-o="${esc(ph[3] || '')}" data-cap="${esc(ph[1])}"></figure>`, ''); continue; }
    const m = line.match(/^\s*->\s?(.*?)\s*$/);
    if (m) {
      let txt = m[1], k = 'r';
      const c = txt.match(/^(.*?)\s*<-$/); if (c) { txt = c[1]; k = 'c'; }
      if (group && group.k !== k) flush();
      if (!group) group = { k, lines: [] };
      group.lines.push(txt);
      continue;
    }
    flush();
    out.push(/^( {4}|\t)/.test(line) ? line : markHL(line));
  }
  flush();
  return out.join('\n');
}
function sanitize(root) {
  root.querySelectorAll('script,style,iframe,object,embed,link,meta,form,input,button,textarea,select,video,audio,svg').forEach(n => n.remove());
  root.querySelectorAll('img').forEach(img => { const s = document.createElement('em'); s.textContent = img.alt ? `［图：${img.alt}］` : ''; img.replaceWith(s); });
  root.querySelectorAll('*').forEach(el => {
    for (const a of [...el.attributes]) {
      const n = a.name.toLowerCase();
      if (n.startsWith('on') || (n === 'href' && /^\s*javascript:/i.test(a.value)) || n === 'style' || n === 'src') el.removeAttribute(a.name);
    }
    if (el.tagName === 'A') { el.removeAttribute('target'); }
  });
  root.querySelectorAll('input[type=checkbox]').forEach(n => n.remove());
}
function renderBlocks(md, s) {
  const src = document.createElement('div');
  src.innerHTML = mdLib ? mdLib.parse(preprocess(md), { breaks: true, gfm: true }) : '<p>' + esc(md).replace(/\n/g, '<br>') + '</p>';
  sanitize(src);
  const figs = src.querySelectorAll('figure.lt-photo');
  if (figs.length && window.LetterPhotos) { const L = layout(s); figs.forEach(f => LetterPhotos.fill(f, L)); }
  let blocks = [...src.childNodes].filter(n => n.nodeType === 1);
  const firstP = blocks.find(b => b.tagName === 'P' && !b.className.includes('lt-r') && !b.className.includes('lt-c'));
  if (firstP && blocks.indexOf(firstP) <= 1) firstP.classList.add('lt-first');
  return blocks;
}

/* ---------- 分页 ---------- */
function textNodes(el) {
  const out = []; const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT, {
    acceptNode: n => (n.nodeType === 3 || n.nodeName === 'BR') ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP,
  });
  while (w.nextNode()) out.push(w.currentNode);
  return out;
}
function textLen(el) { return textNodes(el).reduce((n, t) => n + (t.nodeType === 3 ? t.data.length : 1), 0); }
function sliceEl(el, a, b) {
  const c = el.cloneNode(true); let pos = 0; const rm = [];
  for (const n of textNodes(c)) {
    const len = n.nodeType === 3 ? n.data.length : 1, s = pos, e = pos + len; pos = e;
    if (n.nodeType === 3) {
      const ks = Math.max(a, s) - s, ke = Math.min(b, e) - s;
      if (ke <= ks) rm.push(n); else n.data = n.data.slice(ks, ke);
    } else if (!(s >= a && e <= b)) rm.push(n);
  }
  rm.forEach(n => n.remove());
  [...c.querySelectorAll('*')].reverse().forEach(x => { if (x.nodeName !== 'BR' && !x.textContent && !x.querySelector('br')) x.remove(); });
  while (c.firstChild && (c.firstChild.nodeName === 'BR')) c.firstChild.remove();
  const ft = textNodes(c)[0]; if (ft && ft.nodeType === 3 && a > 0) ft.data = ft.data.replace(/^\s+/, '');
  return c;
}
function paginate(md, s) {
  const L = layout(s);
  const meas = $('#measure'); meas.innerHTML = '';
  const blocks = renderBlocks(md, s);
  blocks.forEach((b, i) => { b.dataset.bi = i; });
  const pages = [];
  let page, content;
  const newPage = () => {
    page = document.createElement('div');
    page.className = pageClasses(s);
    page.setAttribute('style', paperStyle(s, L, true));
    content = document.createElement('div');
    content.className = 'lt-content';
    content.style.height = L.H + 'px';
    page.appendChild(content); meas.appendChild(page); pages.push(page);
  };
  const fits = () => { const last = content.lastElementChild; return !last || last.offsetTop + last.offsetHeight <= L.H + 0.5; };
  const splitFit = b => {
    if (b.tagName === 'P' || b.tagName === 'PRE') {
      const total = textLen(b); if (total < 2) return null;
      let lo = 0, hi = total - 1, best = 0;
      while (lo <= hi) {
        const mid = (lo + hi) >> 1;
        const part = sliceEl(b, 0, mid); content.appendChild(part);
        const ok = mid > 0 && fits(); part.remove();
        if (ok) { best = mid; lo = mid + 1; } else hi = mid - 1;
      }
      if (best < 1) return null;
      // 不要把英文单词从中间切开
      const full = b.textContent;
      if (/[A-Za-z0-9]/.test(full[best - 1] || '') && /[A-Za-z0-9]/.test(full[best] || '')) {
        let k = best; while (k > best - 25 && k > 0 && /[A-Za-z0-9'’-]/.test(full[k - 1])) k--;
        if (k > 0 && k > best - 25) best = k;
      }
      const head = sliceEl(b, 0, best), tail = sliceEl(b, best, total);
      tail.dataset.sc = (+(b.dataset.sc || 0)) + best;
      head.classList.add('lt-cut'); head.classList.remove('lt-pe');
      tail.classList.add('lt-cont'); tail.classList.remove('lt-first');
      if (!tail.textContent.trim()) return null;
      return [head, tail];
    }
    if (b.tagName === 'UL' || b.tagName === 'OL' || b.tagName === 'BLOCKQUOTE') {
      const head = b.cloneNode(false), tail = b.cloneNode(true);
      content.appendChild(head); let moved = 0;
      while (tail.firstElementChild) {
        const li = tail.firstElementChild; head.appendChild(li);
        if (!fits()) { tail.insertBefore(li, tail.firstChild); break; }
        moved++;
      }
      head.remove();
      if (!moved || !tail.firstElementChild) return null;
      tail.dataset.li = (+(b.dataset.li || 0)) + moved;
      if (b.tagName === 'OL') tail.setAttribute('start', (parseInt(b.getAttribute('start') || '1', 10) + moved));
      head.style.marginBottom = '0';
      return [head, tail];
    }
    return null;
  };
  newPage();
  const q = blocks.slice();
  let guard = 0;
  while (q.length && guard++ < 5000) {
    const b = q.shift();
    content.appendChild(b);
    if (fits()) continue;
    b.remove();
    const r = splitFit(b);
    if (r) { content.appendChild(r[0]); q.unshift(r[1]); newPage(); continue; }
    if (!content.lastElementChild) { content.appendChild(b); newPage(); continue; } // 单块超过一页：照放
    // 标题不要孤零零留在页底
    const last = content.lastElementChild;
    if (/^H[1-4]$/.test(last.tagName) && content.children.length > 1) { last.remove(); q.unshift(b); q.unshift(last); }
    else q.unshift(b);
    newPage();
  }
  // 去掉末尾空页
  while (pages.length > 1 && !pages[pages.length - 1].querySelector('.lt-content').children.length) pages.pop().remove();
  if (L.ath && pages.length) pages[pages.length - 1].appendChild(authorEl(s, L));
  if (s.pno && pages.length) {
    pages.forEach((p, i) => {
      const n = document.createElement('div'); n.className = 'lt-pno';
      n.style.bottom = Math.round(L.rb ? L.rb + L.m * .55 + 4 : L.m * .5) + 'px';
      n.textContent = pages.length > 1 ? `— ${i + 1} / ${pages.length} —` : '— 1 —';
      p.appendChild(n);
    });
  }
  return { pages, L };
}

/** 署名：钉在卡片底部（V4 文字卡片的「署名」） */
function authorEl(s, L) {
  const d = document.createElement('div'); d.className = 'cd-author';
  const al = s.align === 'center' ? 'center' : s.align === 'right' ? 'right' : 'left';
  const t = s.author.trim(), dash = al === 'center' || s.theme === 'letter' || s.theme === 'memo';
  d.textContent = dash && !/^[—\-@]/.test(t) ? '— ' + t : t;
  d.setAttribute('style', `left:${L.m}px;right:${L.m}px;top:${L.F.h - L.m - L.ath}px;height:${L.ath}px;font-size:${Math.max(11, Math.round(L.S * .03))}px;text-align:${al}`);
  return d;
}

/* ---------- card：字号自动铺满一张卡片，正文上下居中 ---------- */
function measureText(md, s) {
  const s2 = Object.assign({}, s, { vo: 0, dy: 0 }), L = layout(s2);
  const page = document.createElement('div');
  page.className = pageClasses(s2);
  page.setAttribute('style', `width:${L.F.w}px;padding:0 ${L.pR}px 0 ${L.pL}px;--ff:${L.f.stack};--fs:${L.fs}px;--lh:${L.lh}px;--ls:${L.ls};--ink-c:#000;--muted-c:#555`);
  const content = document.createElement('div'); content.className = 'lt-content';
  renderBlocks(md, s2).forEach(b => content.appendChild(b));
  page.appendChild(content); $('#measure').appendChild(page);
  const last = content.lastElementChild, h = last ? last.offsetTop + last.offsetHeight : 0;
  page.remove();
  return { h, L };
}
let fitT = 0;
// 打字时不跟着变字号：停笔 1.2 秒后再算，免得字一直跳
function scheduleFit() { clearTimeout(fitT); fitT = setTimeout(() => fontsReady.then(fitText), document.activeElement === wy ? 1200 : 260); }
function fitText() {
  if (!cur) return false;
  const s = cur.s, md = cur.md, before = s.size + '|' + s.vo, F = FORMATS[s.format] || FORMATS.sq;
  const room = L0 => L0.H0 - Math.max(0, s.dy || 0) + .5;
  if (s.auto) {
    const f = fontById(s.font), S = Math.min(F.w, F.h);
    let lo = 6, hi = Math.max(8, Math.round(S * .09 / (f.scale || 1))), best = Math.round(S * .045 / (f.scale || 1));
    if (md.trim()) {
      best = lo;
      while (lo <= hi) { const mid = (lo + hi) >> 1, r = measureText(md, Object.assign({}, s, { size: mid })); if (r.h <= room(r.L)) { best = mid; lo = mid + 1; } else hi = mid - 1; }
    }
    s.size = best;
  }
  if (s.valign === 'top' || !md.trim()) s.vo = 0;
  else { const r = measureText(md, s), free = room(r.L) - .5 - r.h; s.vo = free > 0 ? Math.round((s.valign === 'middle' ? free / 2 : free) * 10) / 10 : 0; }
  const changed = before !== s.size + '|' + s.vo;
  if (changed) { touch(); applyWritePaper(); syncPanel(); }
  return changed;
}

/* ====================================================================
   界面：写作（所见即所得）/ Markdown（源文本）
   ==================================================================== */
const wy = $('#wy');          // 所见即所得的编辑区（contenteditable）
const ed = $('#ed');          // Markdown 源文本
let scale = 1;
try { document.execCommand('defaultParagraphSeparator', false, 'p'); document.execCommand('styleWithCSS', false, false); } catch {}

function applyWritePaper() {
  const s = cur.s, L = layout(s);
  const wp = $('#writePaper');
  wp.className = pageClasses(s);
  wp.setAttribute('style', paperStyle(s, L, false));
  wy.style.minHeight = Math.max(40, L.F.h - L.pT - L.m - L.rb - L.ath) + 'px';
  phRefill(L);
  const oa = wp.querySelector(':scope > .cd-author'); if (oa) oa.remove();
  if (L.ath) wp.appendChild(authorEl(s, L));
  if (window.CardLayer) CardLayer.redraw();
  fitStage();
  scheduleMarkers();
}
function fitStage() {
  const s = cur.s, F = FORMATS[s.format] || FORMATS.a4;
  const avail = $('#desk').clientWidth - 40;
  // V5.1：写字时纸的大小和 Letter 一样，字看得清（只是放大显示，排版和导出不变）；
  // 摆照片时整张放进窗口，一眼看到成品
  if (edit === 'text') { scale = Math.min(1.15, avail / F.w); if (F.w * scale > 900 && F.w > 760) scale = Math.min(scale, 1); }   // 写字：和 Letter 一样
  else scale = Math.max(.3, Math.min(1.15, avail / F.w, F.social ? ($('#desk').clientHeight - 150) / F.h : 9));
  const wrap = $('#sheetWrap'), box = $('#sheetBox');
  if (mode === 'md') { wrap.style.transform = 'none'; wrap.style.width = ''; box.style.width = ''; box.style.height = ''; return; }
  wrap.style.transform = `scale(${scale})`;
  wrap.style.width = F.w + 'px';
  box.style.width = F.w * scale + 'px';
  box.style.height = wrap.offsetHeight * scale + 'px';
  if (window.LetterHeads) requestAnimationFrame(updateRail);
  if (typeof placeNav === 'function') requestAnimationFrame(placeNav);
  if (window.CardLayer && cur && cur.layer) CardLayer.redraw();
}
let fontsReady = Promise.resolve();
function loadFont(id) {
  const f = fontById(id), sample = '见字如面Aa', jobs = [];
  for (const fam of f.fam) for (const w of ['400', '700']) jobs.push(document.fonts.load(`${w} 16px "${fam}"`, sample).catch(() => {}));
  jobs.push(document.fonts.load(`italic 16px "${f.fam[0]}"`, 'Aa').catch(() => {}));
  return Promise.all(jobs);
}

/* ---------- Markdown → 编辑区 ---------- */
function renderEditor() {
  const s = cur.s;
  const blocks = renderBlocks(cur.md, s);
  const frag = document.createDocumentFragment();
  blocks.forEach((b, i) => {
    b.classList.remove('lt-pe', 'lt-first'); if (!b.className) b.removeAttribute('class');
    if (b.tagName === 'FIGURE') b.contentEditable = 'false';
    // 编辑区是 pre-wrap：引用、列表标签之间的换行会变成空行，去掉
    if (/^(BLOCKQUOTE|UL|OL)$/.test(b.tagName)) [...b.querySelectorAll('*')].concat(b).forEach(el => { if (/^(BLOCKQUOTE|UL|OL|LI)$/.test(el.tagName)) [...el.childNodes].forEach(n => { if (n.nodeType === 3 && !n.data.trim() && (n.previousSibling || n.nextSibling) && [n.previousSibling, n.nextSibling].every(x => !x || x.nodeType === 1 && /^(P|LI|UL|OL|BLOCKQUOTE|PRE)$/.test(x.tagName))) n.remove(); }); });
    frag.appendChild(b);
  });
  phSelect(null);
  wy.innerHTML = '';
  wy.appendChild(frag);
  if (!wy.firstElementChild) wy.innerHTML = '<p><br></p>';
  fitStage(); scheduleMarkers();
}

/* ---------- 编辑区 → Markdown ---------- */
const ZW = /\u200b/g;
function escMd(t) { return t.replace(ZW, '').replace(/\u00a0/g, ' ').replace(/([\\*`~])/g, '\\$1').replace(/==/g, '\\=='); }
function inlineMd(node) {
  let out = '';
  for (const n of node.childNodes) {
    if (n.nodeType === 3) { out += escMd(n.data); continue; }
    if (n.nodeType !== 1) continue;
    const t = n.tagName, inner = () => inlineMd(n);
    const wrapIn = (a, b = a) => { const x = inner(); if (!x.trim()) return x; const m = x.match(/^(\s*)([\s\S]*?)(\s*)$/); return m[1] + a + m[2] + b + m[3]; };
    if (t === 'BR') out += '\n';
    else if (t === 'B' || t === 'STRONG') out += wrapIn('**');
    else if (t === 'I' || t === 'EM') out += wrapIn('*');
    else if (t === 'S' || t === 'STRIKE' || t === 'DEL') out += wrapIn('~~');
    else if (t === 'MARK') { const c = (n.className.match(/hl-(green|blue|pink|orange)/) || [])[1]; if (c) { const x = inner(); out += x.trim() ? `<mark class="hl-${c}">${x}</mark>` : x; } else out += wrapIn('=='); }
    else if (t === 'U' || t === 'INS') { const x = inner(); out += x.trim() ? `<u>${x}</u>` : x; }
    else if (t === 'CODE') out += '`' + n.textContent.replace(ZW, '') + '`';
    else if (t === 'A') out += `[${inner()}](${n.getAttribute('href') || ''})`;
    else if (/^(P|DIV|LI|H\d)$/.test(t)) out += (out && !out.endsWith('\n') ? '\n' : '') + inner();
    else {
      const st = n.style || {};
      let x = inner();
      if (/bold|[6-9]00/.test(st.fontWeight || '')) x = x.trim() ? `**${x}**` : x;
      if (st.fontStyle === 'italic') x = x.trim() ? `*${x}*` : x;
      out += x;
    }
  }
  return out;
}
function alignOf(el) {
  if (el.classList && el.classList.contains('lt-c')) return 'c';
  if (el.classList && el.classList.contains('lt-r')) return 'r';
  const a = el.style && el.style.textAlign;
  return a === 'center' ? 'c' : a === 'right' ? 'r' : '';
}
function blockMd(el) {
  const t = el.tagName;
  if (/^H[1-6]$/.test(t)) return { type: 'o', text: '#'.repeat(Math.min(3, +t[1])) + ' ' + inlineMd(el).replace(/\n/g, ' ').trim() };
  if (t === 'HR') return { type: 'o', text: '---' };
  if (t === 'FIGURE' && el.dataset.id) return { type: 'o', text: `![${(el.dataset.cap || '').replace(/[\]\n]/g, ' ').trim()}](img:${el.dataset.id} "${el.dataset.o || ''}")` };
  if (t === 'BLOCKQUOTE') {
    const inner = [...el.children].length ? [...el.childNodes].map(c => c.nodeType === 1 ? (blockMd(c) || { text: '' }).text : escMd(c.data || '')).filter(x => x.trim()).join('\n>\n') : inlineMd(el);
    return { type: 'o', text: inner.split('\n').map(l => l.startsWith('>') ? l : '> ' + l).join('\n') };
  }
  if (t === 'UL' || t === 'OL') {
    let i = parseInt(el.getAttribute('start') || '1', 10);
    return { type: 'o', text: [...el.children].filter(li => li.tagName === 'LI').map(li => (t === 'OL' ? (i++) + '. ' : '- ') + inlineMd(li).replace(/\n/g, ' ').trim()).join('\n') };
  }
  if (t === 'PRE') return { type: 'o', text: '```\n' + el.textContent.replace(ZW, '').replace(/\n+$/, '') + '\n```' };
  const text = inlineMd(el).replace(/\n+$/, '');
  if (!text.trim()) return { type: 'e', text: '' };
  const al = alignOf(el);
  if (al) return { type: 'o', text: text.split('\n').map(l => '-> ' + l.trim() + (al === 'c' ? ' <-' : '')).join('\n') };
  return { type: 'p', text };
}
function serialize() {
  const indent = cur.s.para === 'indent';
  const items = [];
  for (const n of wy.childNodes) {
    if (n.nodeType === 3) { if (n.data.replace(ZW, '').trim()) items.push({ type: 'p', text: escMd(n.data) }); continue; }
    if (n.nodeType !== 1) continue;
    if (n.tagName === 'BR') { items.push({ type: 'e', text: '' }); continue; }
    const b = blockMd(n); if (b) items.push(b);
  }
  let out = '', prev = null, gap = false;
  for (const it of items) {
    if (it.type === 'e') { gap = true; continue; }
    if (prev) out += '\n\n';
    out += it.text; prev = it; gap = false;
  }
  return out ? out + '\n' : '';
}
let syncT = 0;
function syncFromEditor(now) {
  clearTimeout(syncT);
  const run = () => {
    const md = serialize();
    if (md !== cur.md) {
      cur.md = md; touch(); scheduleFit();
      $('#wc').textContent = countWords(md);
      $('#title').placeholder = plainTitle(md) || '未命名卡片';
    }
    fitStage(); scheduleMarkers();
  };
  if (now) run(); else syncT = setTimeout(run, 160);
}

/* ---------- 分页标记：告诉你哪里会换页 ---------- */
let markT = 0;
function scheduleMarkers() { clearTimeout(markT); markT = setTimeout(drawMarkers, 450); }
function drawMarkers() {
  const box = $('#pbreaks'); if (!box || mode !== 'write') return;
  fontsReady.then(() => {
    const { pages, L } = paginate(cur.md, cur.s);
    $('#measure').innerHTML = '';
    box.innerHTML = '';
    pageStarts = [];
    if (pages.length < 2) { buildOutline(); return; }
    const blocks = [...wy.children].filter(el => !(el.tagName === 'P' && !el.textContent.replace(ZW, '').trim()));
    const pr = $('#writePaper').getBoundingClientRect();
    pages.slice(1).forEach((pg, i) => {
      const first = pg.querySelector('.lt-content').firstElementChild; if (!first) return;
      let el = blocks[+first.dataset.bi]; if (!el) return;
      let y;
      if (first.dataset.li && el.children[+first.dataset.li]) el = el.children[+first.dataset.li];
      if (first.dataset.sc) {
        const r = rangeAt(el, +first.dataset.sc);
        const rr = r && r.getClientRects()[0];
        if (rr) y = (rr.top + rr.height / 2 - pr.top) / scale - L.lh / 2;
      }
      if (y == null) y = (el.getBoundingClientRect().top - pr.top) / scale;
      pageStarts.push({ el: blocks[+first.dataset.bi], page: i + 2, mid: !!(first.dataset.sc || first.dataset.li) });
      const m = document.createElement('div'); m.className = 'pbreak';
      m.style.top = Math.round(y - 1) + 'px';
      m.innerHTML = `<span>第 ${i + 2} 页</span>`;
      box.appendChild(m);
    });
    buildOutline();
  });
}
/* ---------- 大纲：左侧列出这封信的标题和段落，点一下跳过去 ---------- */
let pageStarts = [];
function outlineText(el) { if (el.tagName === 'FIGURE') return '照片' + (el.dataset.cap ? '：' + el.dataset.cap : ''); return el.textContent.replace(ZW, '').replace(/\s+/g, ' ').trim(); }
function buildOutline() {
  const box = $('#outline'); if (!box) return;
  if (mode !== 'write') return;
  const items = []; let n = 0;
  [...wy.children].forEach((el, idx) => {
    const t = outlineText(el);
    const ps = pageStarts.find(p => p.el === el);
    if (ps) items.push(`<div class="pb">第 ${ps.page} 页${ps.mid ? '（从这一段中间开始）' : ''}</div>`);
    if (!t && el.tagName !== 'HR') return;
    let cls = '', mark = '¶';
    if (/^H[1-3]$/.test(el.tagName)) { cls = el.tagName.toLowerCase(); mark = el.tagName; }
    else if (el.tagName === 'BLOCKQUOTE') mark = '❝';
    else if (el.tagName === 'FIGURE') mark = '▣';
    else if (el.tagName === 'UL' || el.tagName === 'OL') mark = '•';
    else if (el.tagName === 'HR') { items.push(`<button data-i="${idx}"><i>—</i><span>分隔线</span></button>`); return; }
    else if (el.classList.contains('lt-r')) mark = '→';
    else if (el.classList.contains('lt-c')) mark = '⇔';
    n++;
    items.push(`<button data-i="${idx}" class="${cls}"><i>${mark}</i><span>${esc(t.slice(0, 40))}</span></button>`);
  });
  box.innerHTML = items.length ? items.join('') : '<div class="empty">写下第一行字，大纲就会出现在这里。</div>';
  // 纸边细线：每段一条，标题更长更粗
  const strip = []; 
  [...wy.children].forEach((el, idx) => {
    const ps = pageStarts.find(p => p.el === el); if (ps) strip.push('<b></b>');
    const t = outlineText(el); if (!t && el.tagName !== 'HR') return;
    const tg = el.tagName, w = tg === 'H1' ? 26 : tg === 'H2' ? 21 : tg === 'H3' ? 17 : tg === 'HR' ? 8 : Math.max(7, Math.min(15, 5 + t.length / 12));
    strip.push(`<i data-i="${idx}" class="${/^H[1-3]$/.test(tg) ? tg.toLowerCase() : ''}" style="width:${Math.round(w)}px"></i>`);
  });
  $('#olStrip').innerHTML = strip.join('');
  placeNav();
  $('#olCount').textContent = n ? n + ' 段' : '';
  markOutline();
}
function markOutline() {
  const sel = getSelection(); const t = sel.rangeCount && wy.contains(sel.anchorNode) ? topOf(sel.anchorNode) : null;
  const idx = t ? [...wy.children].indexOf(t) : -1;
  $$('#outline button').forEach(b => b.classList.toggle('on', +b.dataset.i === idx));
  $$('#olStrip i').forEach(b => b.classList.toggle('on', +b.dataset.i === idx));
}
/** 细线导航贴在纸的左边，跟着窗口位置走 */
function placeNav() {
  const nav = $('#olnav'); if (!nav) return;
  const n = $$('#olStrip i').length;
  if (mode !== 'write' || n < 2) { nav.classList.remove('show'); return; }
  const pr = $('#writePaper').getBoundingClientRect(), dr = $('#desk').getBoundingClientRect();
  const maxH = dr.height - 160;
  const gap = Math.max(2, Math.min(7, Math.floor((maxH - 20) / n) - 3));
  nav.style.setProperty('--olgap', gap + 'px');
  nav.style.left = Math.max(dr.left + 4, pr.left - 40) + 'px';
  nav.style.top = (dr.top + 70) + 'px';
  nav.style.maxHeight = maxH + 'px';
  nav.classList.add('show');
}
$('#olStrip').addEventListener('click', e => {
  const b = e.target.closest('i[data-i]'); if (b) { const ob = $(`#outline button[data-i="${b.dataset.i}"]`); ob && ob.click(); }
});
$('#outline').addEventListener('click', e => {
  const b = e.target.closest('button[data-i]'); if (!b) return;
  const el = wy.children[+b.dataset.i]; if (!el) return;
  if (mode !== 'write') setMode('write');
  wy.focus({ preventScroll: true });
  const tn = textNodes(el).find(n => n.nodeType === 3);
  if (tn) setCaret(tn, 0); else setCaret(el, 0);
  const desk = $('#desk'), dr = desk.getBoundingClientRect(), er = el.getBoundingClientRect();
  desk.scrollTop += (er.top - dr.top) - desk.clientHeight * .4;
  typewriter(); markOutline();
});
document.addEventListener('selectionchange', () => { if (mode === 'write') markOutline(); });

function rangeAt(el, off) {
  let pos = 0;
  for (const n of textNodes(el)) {
    const len = n.nodeType === 3 ? n.data.length : 1;
    if (pos + len >= off && n.nodeType === 3) { const r = document.createRange(); r.setStart(n, Math.min(n.data.length, off - pos)); r.collapse(true); return r; }
    pos += len;
  }
  return null;
}

/* ---------- 编辑区里的 Markdown 快捷写法 ---------- */
function blockOf(node) {
  while (node && node !== wy) {
    if (node.nodeType === 1 && /^(P|DIV|H[1-6]|LI|PRE)$/.test(node.tagName)) return node;
    node = node.parentNode;
  }
  return null;
}
function topOf(node) { while (node && node.parentNode !== wy) node = node.parentNode; return node; }
function setCaret(node, off) { const r = document.createRange(); r.setStart(node, off); r.collapse(true); const s = getSelection(); s.removeAllRanges(); s.addRange(r); }
function stripPrefix(block, k) {
  const tn = textNodes(block)[0];
  if (tn && tn.nodeType === 3) { tn.data = tn.data.slice(k); if (!tn.data) { tn.data = '\u200b'; } setCaret(tn, tn.data === '\u200b' ? 1 : 0); }
}
function retag(el, tag) {
  const n = document.createElement(tag);
  while (el.firstChild) n.appendChild(el.firstChild);
  if (el.className) n.className = el.className;
  el.replaceWith(n); return n;
}
function blockShortcuts() {
  const sel = getSelection(); if (!sel.rangeCount) return false;
  const b = blockOf(sel.anchorNode); if (!b || b.parentNode !== wy || b.tagName !== 'P') return false;
  const t = b.textContent.replace(ZW, '');
  let m;
  if ((m = t.match(/^(#{1,3})[\s\u00a0]/))) { const h = retag(b, 'h' + m[1].length); h.removeAttribute('class'); stripPrefix(h, m[0].length); return true; }
  if ((m = t.match(/^>[\s\u00a0]/))) { const q = document.createElement('blockquote'); b.replaceWith(q); q.appendChild(b); stripPrefix(b, m[0].length); return true; }
  if ((m = t.match(/^([-*+]|1[.)])[\s\u00a0]/))) {
    const list = document.createElement(m[1].length > 1 ? 'ol' : 'ul'); const li = document.createElement('li');
    while (b.firstChild) li.appendChild(b.firstChild);
    list.appendChild(li); b.replaceWith(list); stripPrefix(li, m[0].length); return true;
  }
  if ((m = t.match(/^->[\s\u00a0]/))) { b.classList.add('lt-r'); stripPrefix(b, m[0].length); return true; }
  if (b.classList.contains('lt-r') && /\s<-$/.test(t)) {
    b.classList.remove('lt-r'); b.classList.add('lt-c');
    const tns = textNodes(b).filter(n => n.nodeType === 3), last = tns[tns.length - 1];
    if (last) { last.data = last.data.replace(/\s*<-$/, ''); setCaret(last, last.data.length); }
    return true;
  }
  return false;
}
const INLINE_RULES = [
  [/\*\*([^*]+)\*\*$/, 'strong'], [/~~([^~]+)~~$/, 'del'], [/==([^=]+)==$/, 'mark'],
  [/`([^`]+)`$/, 'code'], [/(?:^|[^*\\])\*([^*\s][^*]*)\*$/, 'em'],
];
function inlineShortcuts() {
  const sel = getSelection(); if (!sel.rangeCount || !sel.isCollapsed) return false;
  const node = sel.anchorNode; if (!node || node.nodeType !== 3) return false;
  if (node.parentNode.closest && node.parentNode.closest('code')) return false;
  const off = sel.anchorOffset, before = node.data.slice(0, off);
  for (const [re, tag] of INLINE_RULES) {
    const m = before.match(re); if (!m) continue;
    const whole = m[0].startsWith('*') || tag !== 'em' ? m[0] : m[0].slice(1);
    const start = off - whole.length;
    const after = node.data.slice(off);
    node.data = node.data.slice(0, start);
    const el = document.createElement(tag); el.textContent = m[1];
    const rest = document.createTextNode(after || '\u200b');
    node.parentNode.insertBefore(el, node.nextSibling);
    el.parentNode.insertBefore(rest, el.nextSibling);
    setCaret(rest, after ? 0 : 1);
    return true;
  }
  return false;
}
let composing = false;
wy.addEventListener('compositionstart', () => { composing = true; LetterHeads.ime(true); });
wy.addEventListener('compositionend', () => { composing = false; LetterHeads.ime(false); inlineShortcuts(); syncFromEditor(); typewriter(); });
wy.addEventListener('input', e => {
  document.body.classList.add('typing');
  if (!composing && !e.isComposing) { if (!blockShortcuts()) inlineShortcuts(); }
  normalizeEditor();
  syncFromEditor(); typewriter();
});
function normalizeEditor() {
  // 顶层的裸文字、div 一律包成段落；浏览器偶尔会插入带样式的 span
  for (const n of [...wy.childNodes]) {
    if (n.nodeType === 3 && n.data.trim()) { const p = document.createElement('p'); n.replaceWith(p); p.appendChild(n); }
    else if (n.nodeType === 1 && n.tagName === 'DIV') retag(n, 'p');
    // 浏览器有时把列表、代码框塞进段落里：把它们提出来
    if (n.nodeType === 1 && n.tagName === 'P' && n.querySelector(':scope > ul, :scope > ol, :scope > pre, :scope > blockquote')) {
      const kids = [...n.childNodes].filter(c => !(c.nodeType === 3 && !c.data.trim()) && c.nodeName !== 'BR');
      const sel = getSelection(), keep = sel.rangeCount ? sel.getRangeAt(0).cloneRange() : null;
      n.replaceWith(...kids);
      if (keep) { sel.removeAllRanges(); sel.addRange(keep); }
    }
  }
  wy.querySelectorAll('li > span[style], p > span[style]').forEach(sp => { if (!sp.className) unwrapEl(sp); });
  if (!wy.firstElementChild) { wy.innerHTML = '<p><br></p>'; setCaret(wy.firstChild, 0); }
}
/* 回车：一次换行，连按两次才另起一段 */
let lastEnter = false;
wy.addEventListener('keydown', e => { if (e.key !== 'Enter') lastEnter = false; });
wy.addEventListener('mousedown', () => { lastEnter = false; });
wy.addEventListener('beforeinput', e => { if (e.inputType !== 'insertLineBreak' && e.inputType !== 'insertParagraph' && e.inputType !== 'deleteContentBackward') lastEnter = false; });
wy.addEventListener('keydown', e => {
  if (e.key !== 'Enter' || e.isComposing || composing) return;
  const sel0 = getSelection(); if (!sel0.rangeCount) return;
  const b0 = blockOf(sel0.anchorNode);
  if (b0 && b0.tagName === 'PRE' && !e.shiftKey) {
    e.preventDefault();
    const txt = b0.textContent.replace(ZW, '');
    const r = sel0.getRangeAt(0), tail = document.createRange(); tail.setStart(r.endContainer, r.endOffset); tail.setEnd(b0, b0.childNodes.length);
    const atEnd = !tail.toString().replace(ZW, '').replace(/\n/g, '').length;
    if (atEnd && /\n\n$/.test(txt)) {
      // 代码框末尾连按回车：跳出代码框
      const code = b0.querySelector('code') || b0; code.textContent = txt.replace(/\n+$/, '');
      let p = b0.nextElementSibling; if (!p || p.tagName !== 'P' || p.textContent.trim()) { p = document.createElement('p'); p.innerHTML = '<br>'; b0.after(p); }
      setCaret(p, 0);
    } else {
      // 代码框里回车只换行
      r.deleteContents();
      const nl = document.createTextNode('\n'); r.insertNode(nl);
      let after = nl.nextSibling;
      if (atEnd) { after = document.createTextNode('\u200b'); nl.after(after); setCaret(after, 0); }
      else if (after && after.nodeType === 3) setCaret(after, 0);
      else { const z = document.createTextNode('\u200b'); nl.after(z); setCaret(z, 0); }
      (b0.querySelector('code') || b0).normalize && 0;
    }
    lastEnter = false; syncFromEditor(); typewriter(); return;
  }
  const plain = b0 && (b0.tagName === 'P' || b0.tagName === 'DIV');
  if (e.shiftKey && plain) { e.preventDefault(); document.execCommand('insertLineBreak'); lastEnter = false; syncFromEditor(); typewriter(); return; }
  if (e.shiftKey) return;
  if (plain && !/^(-{3,}|\*{3,})$/.test(b0.textContent.replace(ZW, '').trim())) {
    e.preventDefault();
    const emptyBlock = !b0.textContent.replace(ZW, '').trim();
    if (lastEnter || emptyBlock) {
      // 第二次回车：去掉刚才的换行，另起一段
      if (lastEnter && !emptyBlock) document.execCommand('delete');
      const wasAligned = b0.classList.contains('lt-r') || b0.classList.contains('lt-c');
      const top = topOf(b0);
      if (emptyBlock && wasAligned) { b0.classList.remove('lt-r', 'lt-c'); }
      else if (emptyBlock && top && top.tagName === 'BLOCKQUOTE' && b0 !== top) { const np = document.createElement('p'); np.innerHTML = '<br>'; b0.remove(); top.after(np); if (!top.textContent.trim()) top.remove(); setCaret(np, 0); }
      else if (top && top.tagName === 'BLOCKQUOTE' && b0 !== top && lastEnter) { const np = document.createElement('p'); np.innerHTML = '<br>'; top.after(np); setCaret(np, 0); }
      else {
        document.execCommand('insertParagraph');
        const nb = blockOf(getSelection().anchorNode);
        if (nb && nb !== b0) { nb.classList.remove('lt-r', 'lt-c'); if (!nb.className) nb.removeAttribute('class'); }
      }
      lastEnter = false;
    } else {
      document.execCommand('insertLineBreak');
      lastEnter = true;
    }
    normalizeEditor(); syncFromEditor(); typewriter();
    return;
  }
  lastEnter = false;
  if (e.shiftKey) return;
  const sel = getSelection(); if (!sel.rangeCount) return;
  const b = blockOf(sel.anchorNode); if (!b) return;
  const empty = !b.textContent.replace(ZW, '').trim();
  const top = topOf(b);
  // --- 回车变分隔线
  if (b.tagName === 'P' && b.parentNode === wy && /^(-{3,}|\*{3,})$/.test(b.textContent.replace(ZW, '').trim())) {
    e.preventDefault();
    const hr = document.createElement('hr'), p = document.createElement('p'); p.innerHTML = '<br>';
    b.replaceWith(hr); hr.after(p); setCaret(p, 0); syncFromEditor(); return;
  }
  // 空的靠右/居中行：回车取消对齐
  if (empty && b.tagName === 'P' && (b.classList.contains('lt-r') || b.classList.contains('lt-c'))) { e.preventDefault(); b.classList.remove('lt-r', 'lt-c'); syncFromEditor(); return; }
  // 引用里的空行：回车跳出引用
  if (empty && top && top.tagName === 'BLOCKQUOTE' && b !== top) {
    e.preventDefault(); const p = document.createElement('p'); p.innerHTML = '<br>';
    b.remove(); top.after(p); if (!top.textContent.trim()) top.remove(); setCaret(p, 0); syncFromEditor(); return;
  }
  // 标题末尾回车：下一行是普通段落
  if (/^H[1-6]$/.test(b.tagName)) {
    const r = sel.getRangeAt(0), tail = document.createRange(); tail.setStart(r.endContainer, r.endOffset); tail.setEnd(b, b.childNodes.length);
    if (!tail.toString().replace(ZW, '').length) { e.preventDefault(); const p = document.createElement('p'); p.innerHTML = '<br>'; b.after(p); setCaret(p, 0); syncFromEditor(); typewriter(); }
  }
});
wy.addEventListener('paste', e => {
  e.preventDefault();
  const pf = [...((e.clipboardData && e.clipboardData.files) || [])].filter(f => /^image\//.test(f.type));
  if (pf.length) { CardLayer.addFiles(pf); return; }
  const text = (e.clipboardData || window.clipboardData).getData('text/plain');
  if (!text) return;
  if (/\n/.test(text) || /^(#|>|- |\d+\. |->)/.test(text)) {
    const blocks = renderBlocks(text, cur.s);
    const html = blocks.map(b => { b.classList.remove('lt-pe', 'lt-first'); return b.outerHTML; }).join('');
    document.execCommand('insertHTML', false, html);
  } else document.execCommand('insertText', false, text);
  normalizeEditor(); syncFromEditor();
});

/* ---------- 工具条 ---------- */
function curBlocks() {
  const sel = getSelection(); if (!sel.rangeCount) return [];
  const r = sel.getRangeAt(0);
  const a = topOf(r.startContainer), b = topOf(r.endContainer);
  if (!a) return [];
  const out = []; let n = a;
  while (n) { if (n.nodeType === 1) out.push(n); if (n === b) break; n = n.nextSibling; }
  return out;
}
function toggleBlock(tag) {
  const bl = curBlocks(); if (!bl.length) return;
  const all = bl.every(b => b.tagName === tag.toUpperCase());
  document.execCommand('formatBlock', false, all ? 'p' : tag);
}
function toggleAlign(cls) {
  const bl = curBlocks().filter(b => b.tagName === 'P'); if (!bl.length) return;
  const on = bl.every(b => b.classList.contains(cls));
  bl.forEach(b => { b.classList.remove('lt-r', 'lt-c'); if (!on) b.classList.add(cls); });
}
const HL_COLORS = { yellow: '#f6e27a', green: '#b9e6a8', blue: '#b5d8f7', pink: '#f7c0d4', orange: '#f8c99a' };
function selAncestor(sel, tag) {
  if (!sel.rangeCount) return null;
  const n = sel.getRangeAt(0).commonAncestorContainer;
  const el = n.nodeType === 1 ? n : n.parentNode;
  return el && el.closest ? (el.closest(tag) && wy.contains(el.closest(tag)) ? el.closest(tag) : null) : null;
}
function unwrapEl(m) { const p = m.parentNode; while (m.firstChild) p.insertBefore(m.firstChild, m); m.remove(); }
function wrapSelection(tag, cls) {
  const sel = getSelection(); if (!sel.rangeCount) return null;
  const r = sel.getRangeAt(0);
  if (r.collapsed) { toast('先选中文字'); return null; }
  const el = document.createElement(tag); if (cls) el.className = cls;
  el.appendChild(r.extractContents()); r.insertNode(el);
  el.querySelectorAll(tag).forEach(unwrapEl);
  sel.removeAllRanges(); const nr = document.createRange(); nr.selectNodeContents(el); sel.addRange(nr);
  return el;
}
function toggleMark(color) {
  color = color || ui.hl || 'yellow';
  const sel = getSelection(), m = selAncestor(sel, 'mark');
  const cls = color === 'yellow' ? '' : 'hl-' + color;
  if (m) {
    if (color === 'none' || (m.className || '') === cls) { unwrapEl(m); return; }
    m.className = cls; if (!cls) m.removeAttribute('class'); return;
  }
  if (color === 'none') return;
  const el = wrapSelection('mark', cls); if (el && !cls) el.removeAttribute('class');
}
function toggleCode() {
  const sel = getSelection(), c = selAncestor(sel, 'code');
  if (c && !c.closest('pre')) { unwrapEl(c); return; }
  const r = sel.rangeCount && sel.getRangeAt(0);
  if (r && !r.collapsed) { const t = r.toString(); r.deleteContents(); const el = document.createElement('code'); el.textContent = t; r.insertNode(el); const after = document.createTextNode('​'); el.after(after); setCaret(after, 1); return; }
  const el = document.createElement('code'); el.textContent = '​'; r.insertNode(el); setCaret(el.firstChild, 1);
}
function toggleCodeBlock() {
  const bl = curBlocks(); if (!bl.length) return;
  if (bl.length === 1 && bl[0].tagName === 'PRE') {
    const pre = bl[0], lines = pre.textContent.replace(ZW, '').replace(/\n+$/, '').split('\n');
    const ps = lines.map(l => { const p = document.createElement('p'); p.textContent = l; if (!l) p.innerHTML = '<br>'; return p; });
    pre.replaceWith(...ps); setCaret(ps[0].firstChild || ps[0], 0); return;
  }
  const text = bl.map(b => b.textContent.replace(ZW, '')).join('\n');
  const pre = document.createElement('pre'), code = document.createElement('code');
  code.textContent = text || '​'; pre.appendChild(code);
  bl[0].before(pre); bl.forEach(b => b.remove());
  if (!pre.nextElementSibling) { const p = document.createElement('p'); p.innerHTML = '<br>'; pre.after(p); }
  setCaret(code.firstChild, code.firstChild.data.length);
}
function clearFormat() {
  document.execCommand('removeFormat');
  const sel = getSelection(); if (!sel.rangeCount) return;
  const r = sel.getRangeAt(0);
  wy.querySelectorAll('mark,code,a,u,s,strike,del,b,strong,i,em').forEach(el => { if (!el.closest('pre') && r.intersectsNode(el)) unwrapEl(el); });
  curBlocks().forEach(b => { if (b.classList) { b.classList.remove('lt-r', 'lt-c'); if (!b.className) b.removeAttribute('class'); } });
}
/** 字号：格式栏和左栏共用一份设置。改了就变成固定字号；点中间的数字切换「自动」 */
function stepSize(d) {
  const v = cur.s.size, st = v >= 40 ? 4 : v >= 24 ? 2 : 1;
  cur.s.size = Math.max(6, Math.min(120, v + d * st)); cur.s.auto = false; touch(); applySettings('size');
}
const TOOLS = {
  fsdown: () => stepSize(-1), fsup: () => stepSize(1),
  fsauto: () => { cur.s.auto = !cur.s.auto; touch(); applySettings('size'); toast(cur.s.auto ? '字号自动：刚好铺满一张卡片' : `固定字号 ${cur.s.size} px`); },
  bold: () => document.execCommand('bold'), italic: () => document.execCommand('italic'),
  underline: () => document.execCommand('underline'),
  strike: () => document.execCommand('strikeThrough'), mark: () => toggleMark(),
  hlmenu: () => { $('.hlwrap').classList.toggle('open'); },
  undo: () => document.execCommand('undo'), redo: () => document.execCommand('redo'),
  h1: () => toggleBlock('h1'), h2: () => toggleBlock('h2'), h3: () => toggleBlock('h3'), quote: () => toggleBlock('blockquote'),
  list: () => document.execCommand('insertUnorderedList'), olist: () => document.execCommand('insertOrderedList'),
  code: toggleCode, codeblock: toggleCodeBlock, clear: clearFormat,
  link: () => {
    const sel = getSelection(), a = selAncestor(sel, 'a');
    if (a) { if (confirm('去掉这个链接？')) unwrapEl(a); return; }
    if (!sel.rangeCount || sel.isCollapsed) return toast('先选中要加链接的文字');
    const r = sel.getRangeAt(0).cloneRange();
    const url = prompt('链接地址', 'https://'); if (!url || url === 'https://') return;
    sel.removeAllRanges(); sel.addRange(r);
    document.execCommand('createLink', false, url.trim());
  },
  hr: () => { document.execCommand('insertHorizontalRule'); },
  photo: () => { const f = $('#lyFile'); if (f) f.click(); },
  center: () => toggleAlign('lt-c'), right: () => toggleAlign('lt-r'),
  date: () => {
    const d = new Date(), en = /^(lora|crimson|typewriter|caveat|garamond|playfair|elite)$/.test(cur.s.font);
    document.execCommand('insertText', false, en ? d.toLocaleDateString('en-AU', { day: 'numeric', month: 'long', year: 'numeric' }) : `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日`);
  },
};
$('#tools').addEventListener('mousedown', e => e.preventDefault());
function setHL(c) {
  ui.hl = c === 'none' ? (ui.hl || 'yellow') : c; store.set(KEY_UI, ui);
  $('#hlNow').style.background = HL_COLORS[ui.hl] || HL_COLORS.yellow;
}
$('#hlPop').addEventListener('click', e => {
  const b = e.target.closest('button[data-hl]'); if (!b) return;
  e.stopPropagation();
  if (!wy.contains(getSelection().anchorNode)) wy.focus();
  toggleMark(b.dataset.hl); setHL(b.dataset.hl);
  $('.hlwrap').classList.remove('open');
  normalizeEditor(); syncFromEditor();
});
document.addEventListener('mousedown', e => { if (!e.target.closest('.hlwrap')) { const w = $('.hlwrap'); w && w.classList.remove('open'); } });
$('#tools').addEventListener('click', e => {
  const b = e.target.closest('button[data-t]'); if (!b) return;
  if (!wy.contains(getSelection().anchorNode)) { wy.focus(); }
  TOOLS[b.dataset.t](); normalizeEditor(); syncFromEditor(); typewriter();
});


/* ====================================================================
   照片：插入、选中、拖手柄旋转和缩放、边框面板
   ==================================================================== */
const PH = window.LetterPhotos;
let phSel = null, phRange = null, phReplace = false;
// card：摆照片时的键盘（Delete、方向键、Ctrl+D / Z），比下面写字用的先处理
document.addEventListener('keydown', e => { if (CardLayer.key(e)) e.stopImmediatePropagation(); }, true);
// 写字时点到压在文字上面的照片：切到摆照片并选中
$('#writePaper').addEventListener('pointerdown', e => { if (edit === 'text' && mode === 'write' && !e.target.closest('figure.lt-photo') && CardLayer.grab(e)) { e.preventDefault(); e.stopPropagation(); } }, true);
const phOpts = fig => PH.parse(fig.dataset.o);
function phHandles(fig) { const ph = fig.querySelector('.ph'); if (ph && !ph.querySelector('.phh')) ph.insertAdjacentHTML('beforeend', '<b class="phh ro" title="拖动旋转"></b><b class="phh rz" title="拖动改大小"></b>'); }
function phRender(fig, L) {
  PH.fill(fig, L || layout(cur.s)); fig.contentEditable = 'false';
  if (fig === phSel) { fig.classList.add('sel'); phHandles(fig); }
}
function phRefill(L) { wy.querySelectorAll('figure.lt-photo').forEach(f => phRender(f, L)); }
function phSelect(fig) {
  if (phSel && phSel !== fig) { phSel.classList.remove('sel'); phSel.querySelectorAll('.phh').forEach(h => h.remove()); }
  phSel = fig || null;
  if (!phSel) { $('#phPop').classList.remove('show'); return; }
  phSel.classList.add('sel'); phHandles(phSel); phSync();
  $('#phPop').classList.add('show'); phPlace();
}
function phSync() {
  if (!phSel) return;
  const o = phOpts(phSel);
  $$('#ppFrames button').forEach(b => b.classList.toggle('on', b.dataset.f === o.f));
  $('#ppW').value = o.w; $('#ppWv').textContent = Math.round(o.w) + '%';
  $('#ppR').value = o.r; $('#ppRv').textContent = Math.round(o.r) + '°';
  $$('#ppA button').forEach(b => b.classList.toggle('on', b.dataset.a === o.a));
  if (document.activeElement !== $('#ppCap')) $('#ppCap').value = phSel.dataset.cap || '';
}
function phPlace() {
  if (!phSel) return;
  const pop = $('#phPop'), ph = phSel.querySelector('.ph'); if (!ph) return;
  const r = ph.getBoundingClientRect(), pw = 268, phh = pop.offsetHeight || 400;
  let left = r.right + 30;
  if (left + pw > innerWidth - 10) left = r.left - pw - 30;
  if (left < 10) left = innerWidth - pw - 10;
  pop.style.left = Math.round(left) + 'px';
  pop.style.top = Math.round(Math.min(Math.max(66, r.top), innerHeight - phh - 12)) + 'px';
}
function phChange(fn) {
  if (!phSel) return;
  const o = phOpts(phSel); fn(o); phSel.dataset.o = PH.attrs(o);
  phRender(phSel); phSync(); syncFromEditor(); phPlace();
}
const normDeg = a => { a = ((a % 360) + 540) % 360 - 180; return a === -180 ? 180 : a; };
function phDelete() {
  if (!phSel) return;
  const fig = phSel; phSelect(null);
  const nb = fig.nextElementSibling || fig.previousElementSibling;
  fig.remove();
  if (!wy.firstElementChild) wy.innerHTML = '<p><br></p>';
  wy.focus({ preventScroll: true });
  const tgt = nb && nb.tagName !== 'FIGURE' ? nb : wy.firstElementChild;
  if (tgt && tgt.tagName !== 'FIGURE') setCaret(tgt, 0);
  syncFromEditor(true); typewriter();
}
async function phAddFiles(files) {
  files = [...files].filter(f => /^image\//.test(f.type) || /\.(jpe?g|png|webp|gif|heic|avif|bmp)$/i.test(f.name));
  if (!files.length) return;
  if (mode !== 'write') setMode('write');
  busy(true, files.length > 1 ? `正在放进 ${files.length} 张照片…` : '正在放进照片…');
  const out = [];
  for (const f of files) { try { out.push(await PH.fromFile(f)); } catch { toast('有一张照片读不出来（可能是 HEIC 格式），换成 JPG 再试'); } }
  busy(false);
  if (!out.length) return;
  if (phReplace && phSel) { phReplace = false; phSel.dataset.id = out[0].id; phChange(o => { o.ar = out[0].ar; }); return; }
  phReplace = false;
  // 放在光标所在的那一段后面；光标在空行上就直接换成照片
  let blk = null;
  if (phRange && wy.contains(phRange.startContainer)) {
    const c = phRange.startContainer;
    blk = c === wy ? (wy.childNodes[phRange.startOffset - 1] || null) : topOf(c);
  }
  let last = null;
  for (const p of out) {
    const fig = document.createElement('figure');
    fig.className = 'lt-photo'; fig.dataset.id = p.id; fig.dataset.cap = '';
    fig.dataset.o = PH.attrs(Object.assign({}, PH.DEF, { f: PH.FRAMES[ui.phf] ? ui.phf : PH.DEF.f, ar: p.ar }));
    if (blk && blk.nodeType === 1 && blk.tagName === 'P' && !blk.textContent.replace(ZW, '').trim()) blk.replaceWith(fig);
    else if (blk && blk.parentNode === wy) blk.after(fig);
    else wy.appendChild(fig);
    phRender(fig); blk = last = fig;
  }
  let np = last.nextElementSibling;
  if (!np || np.tagName !== 'P') { np = document.createElement('p'); np.innerHTML = '<br>'; last.after(np); }
  wy.focus({ preventScroll: true }); setCaret(np, 0);
  phRange = null;
  syncFromEditor(true); typewriter();
  phSelect(last);
  last.scrollIntoView({ block: 'center', behavior: 'smooth' });
  setTimeout(phPlace, 420);
}
$('#ppFrames').innerHTML = Object.entries(PH.FRAMES).map(([k, f]) => `<button data-f="${k}">${f.n}</button>`).join('');
$('#ppFrames').addEventListener('click', e => { const b = e.target.closest('button[data-f]'); if (!b) return; ui.phf = b.dataset.f; store.set(KEY_UI, ui); phChange(o => { o.f = b.dataset.f; }); });
$('#ppW').addEventListener('input', e => phChange(o => { o.w = +e.target.value; }));
$('#ppR').addEventListener('input', e => { let v = +e.target.value; if (Math.abs(v) < 3) v = 0; phChange(o => { o.r = v; }); });
$('#ppR').addEventListener('dblclick', () => phChange(o => { o.r = 0; }));
$('#ppA').addEventListener('click', e => { const b = e.target.closest('button[data-a]'); if (b) phChange(o => { o.a = b.dataset.a; }); });
$('#ppCap').addEventListener('input', e => { if (!phSel) return; phSel.dataset.cap = e.target.value.replace(/[\]\n]/g, ' '); phRender(phSel); syncFromEditor(); });
$('#phPop').addEventListener('click', e => {
  const b = e.target.closest('button[data-pa]'); if (!b) return;
  const a = b.dataset.pa;
  if (a === 'close') phSelect(null);
  else if (a === 'del') phDelete();
  else if (a === 'replace') { phReplace = true; $('#phFile').click(); }
  else if (a === 'r0') phChange(o => { o.r = 0; });
  else if (a === 'r90' || a === 'r-90') phChange(o => { o.r = normDeg(Math.round(o.r / 90) * 90 + (a === 'r90' ? 90 : -90)); });
});
$('#phFile').addEventListener('change', e => { const fs = [...e.target.files]; e.target.value = ''; if (fs.length) phAddFiles(fs); else phReplace = false; });

// 点照片选中；拖上方圆点旋转，拖右下角圆点改大小
function phDrag(e, fig, kind) {
  e.preventDefault(); e.stopPropagation();
  const o0 = phOpts(fig), r = fig.querySelector('.ph').getBoundingClientRect();
  const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
  const d0 = Math.hypot(e.clientX - cx, e.clientY - cy) || 1, L = layout(cur.s);
  document.body.style.cursor = kind === 'rz' ? 'nwse-resize' : 'grabbing';
  const move = ev => {
    const o = Object.assign({}, o0);
    if (kind === 'rz') o.w = Math.max(15, Math.min(100, Math.round(o0.w * Math.hypot(ev.clientX - cx, ev.clientY - cy) / d0)));
    else {
      let a = normDeg(Math.round(Math.atan2(ev.clientY - cy, ev.clientX - cx) * 180 / Math.PI + 90));
      for (const t of [-180, -90, 0, 90, 180]) if (Math.abs(a - t) < 4) a = t;
      o.r = a;
    }
    fig.dataset.o = PH.attrs(o); phRender(fig, L); phSync();
  };
  const up = () => { removeEventListener('pointermove', move); removeEventListener('pointerup', up); document.body.style.cursor = ''; syncFromEditor(); phPlace(); };
  addEventListener('pointermove', move); addEventListener('pointerup', up);
}
wy.addEventListener('pointerdown', e => {
  const fig = e.target.closest('figure.lt-photo');
  if (!fig) { if (phSel) phSelect(null); return; }
  const h = e.target.closest('.phh');
  if (h) { phSelect(fig); phDrag(e, fig, h.classList.contains('rz') ? 'rz' : 'ro'); return; }
  e.preventDefault(); phSelect(fig);
});
document.addEventListener('pointerdown', e => { if (phSel && !e.target.closest('#phPop') && !e.target.closest('#wy')) phSelect(null); });
document.addEventListener('keydown', e => {
  if (e.target.closest && e.target.closest('input,textarea')) return;
  if (phSel) {
    if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); e.stopPropagation(); phDelete(); return; }
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); phSelect(null); return; }
    if (!e.metaKey && !e.ctrlKey) phSelect(null);
    return;
  }
  // 照片下面那一段的行首按退格：先选中照片，不要一下删掉
  if (e.key === 'Backspace' && mode === 'write' && wy.contains(e.target)) {
    const sel = getSelection(); if (!sel.rangeCount || !sel.isCollapsed) return;
    const top = topOf(sel.anchorNode); if (!top || !top.previousElementSibling || top.previousElementSibling.tagName !== 'FIGURE') return;
    const r = document.createRange(); r.setStart(top, 0); r.setEnd(sel.anchorNode, sel.anchorOffset);
    if (!r.toString().replace(ZW, '')) { e.preventDefault(); e.stopPropagation(); phSelect(top.previousElementSibling); }
  }
}, true);
// 拖进照片
const deskEl = $('#desk');
deskEl.addEventListener('dragover', e => { if (mode !== 'write' || ![...(e.dataTransfer.types || [])].includes('Files')) return; e.preventDefault(); $('#writePaper').classList.add('phdrop'); });
deskEl.addEventListener('dragleave', e => { if (!deskEl.contains(e.relatedTarget)) $('#writePaper').classList.remove('phdrop'); });
deskEl.addEventListener('drop', e => {
  $('#writePaper').classList.remove('phdrop');
  if (mode !== 'write' || !e.dataTransfer.files.length) return;
  e.preventDefault();
  CardLayer.addFiles(e.dataTransfer.files);
});
addEventListener('dragover', e => { if ([...(e.dataTransfer.types || [])].includes('Files')) e.preventDefault(); });
addEventListener('drop', e => { if ([...(e.dataTransfer.types || [])].includes('Files')) e.preventDefault(); });
// 不在输入框里时，Ctrl+V 粘贴截图：放到纸上
document.addEventListener('paste', e => {
  if (e.target.closest && e.target.closest('input,textarea,#wy')) return;
  const fs = [...((e.clipboardData && e.clipboardData.items) || [])].filter(i => i.kind === 'file' && /^image\//.test(i.type)).map(i => i.getAsFile()).filter(Boolean);
  if (fs.length) { e.preventDefault(); CardLayer.addFiles(fs); }
});
deskEl.addEventListener('scroll', () => { if (phSel) phPlace(); }, { passive: true });
addEventListener('resize', () => { if (phSel) phPlace(); });

/* ---------- Markdown 模式 ---------- */
ed.addEventListener('input', () => {
  cur.md = ed.value; touch(); scheduleFit();
  $('#wc').textContent = countWords(cur.md);
  $('#title').placeholder = plainTitle(cur.md) || '未命名卡片';
});
ed.addEventListener('keydown', e => {
  if (e.key !== 'Enter' || e.shiftKey || e.isComposing) return;
  const v = ed.value, p = ed.selectionStart; if (p !== ed.selectionEnd) return;
  const ls = v.lastIndexOf('\n', p - 1) + 1, line = v.slice(ls, p);
  const m = line.match(/^(\s*)([-*+]\s|(\d+)\.\s|>\s?)(.*)$/); if (!m) return;
  e.preventDefault();
  const ins = t => { if (!document.execCommand('insertText', false, t)) { ed.setRangeText(t, ed.selectionStart, ed.selectionEnd, 'end'); ed.dispatchEvent(new Event('input')); } };
  if (!m[4].trim()) { ed.setSelectionRange(ls, p); ins('\n'); return; }
  ins('\n' + m[1] + (m[3] ? (parseInt(m[3], 10) + 1) + '. ' : m[2]));
});
$('#btnCopyMd').addEventListener('click', async () => {
  try { await navigator.clipboard.writeText(cur.md); toast('已复制全部 Markdown'); }
  catch { ed.focus(); ed.select(); document.execCommand('copy'); toast('已复制全部 Markdown'); }
});
function setMode(m) {
  if (m === mode) return;
  phSelect(null);
  if (mode === 'write') syncFromEditor(true);
  mode = m;
  document.body.classList.toggle('mdmode', m === 'md');
  document.body.classList.toggle('photomode', m === 'write' && edit === 'photo');
  syncModeSeg();
  if (m === 'md') { ed.value = cur.md; $('#desk').scrollTop = 0; fitStage(); updateRail(); ed.focus({ preventScroll: true }); autoGrowMd(); }
  else { renderEditor(); applyWritePaper(); if (edit === 'text') { wy.focus({ preventScroll: true }); typewriter(); } }
}
function syncModeSeg() { $$('#modeSeg button').forEach(b => b.classList.toggle('on', mode === 'md' ? b.dataset.mode === 'md' : b.dataset.mode === 'write' && b.dataset.edit === edit)); }
/** card：写字 / 摆照片。摆照片时正文不能编辑，照片和文字贴可以拖、转、缩放 */
function setEdit(e) {
  edit = e === 'photo' ? 'photo' : 'text';
  if (mode !== 'write') setMode('write');
  document.body.classList.toggle('photomode', edit === 'photo');
  wy.contentEditable = edit === 'photo' ? 'false' : 'true';
  syncModeSeg(); showTab(edit);
  if (edit === 'photo') { phSelect(null); syncFromEditor(true); getSelection().removeAllRanges(); }
  else { CardLayer.select(null); wy.focus({ preventScroll: true }); typewriter(); }
  fitStage(); updateRail(); CardLayer.redraw();
}
function showTab(t) {
  $$('#ltabs button').forEach(b => b.classList.toggle('on', b.dataset.tab === t));
  $('#txPane').classList.toggle('on', t !== 'photo'); $('#lyPane').classList.toggle('on', t === 'photo');
}
$('#ltabs').addEventListener('click', e => { const b = e.target.closest('button[data-tab]'); if (b) setEdit(b.dataset.tab === 'photo' ? 'photo' : 'text'); });
$('#lyTools').addEventListener('click', e => { const b = e.target.closest('button[data-ly]'); if (b && !b.disabled) CardLayer.toolbar(b.dataset.ly); });
function autoGrowMd() { ed.style.height = 'auto'; ed.style.height = Math.max(ed.scrollHeight, 500) + 'px'; }
ed.addEventListener('input', autoGrowMd);

function applySettings(changed) {
  const s = cur.s;
  if (!changed || changed === 'font') fontsReady = loadFont(s.font);
  applyWritePaper();
  if (changed === 'para') { renderEditor(); }
  fontsReady.then(() => { fitText(); applyWritePaper(); });
  syncPanel();
}

/* ---------- 设置面板 ---------- */
function textureSwatch(color, mat, extra = '') {
  const M = LetterTextures.MATERIALS[mat] || LetterTextures.MATERIALS.smooth;
  return `background-color:${color};background-image:url(&quot;${LetterTextures.textureURL(mat)}&quot;);background-size:${Math.round(M.size * .6)}px;${extra}`;
}
function buildPanel() {
  let pg = '';
  $('#papers').innerHTML = PRESETS.map(p => {
    const head = p.g !== pg ? `<div class="grp">${(pg = p.g)}</div>` : '';
    if (p.theme) {
      const st = CardThemes.STYLES[p.theme], bg = st.chipBg || (st.bg.length > 1 ? `linear-gradient(135deg,${st.bg.join(',')})` : st.bg[0]);
      return `${head}<button data-v="${p.id}"><div class="sw th" style="background:${bg};color:${st.chipText}">${st.dark ? 'Aa' : '文'}</div>${p.n}</button>`;
    }
    if (p.tex) return `${head}<button data-v="${p.id}"><div class="sw" style="background:${TEX_COLOR[p.tex]} url(&quot;${CardTex[p.tex].src}&quot;) 0 0/120px auto"></div>${p.n}</button>`;
    const rl = p.rule === 'none' ? '' : p.rule === 'grid' ? `,linear-gradient(${hexA('#2b4c8c', .12)} 1px,transparent 1px),linear-gradient(90deg,${hexA('#2b4c8c', .12)} 1px,transparent 1px)` : p.rule === 'dots' ? `,radial-gradient(circle at 1px 1px,${hexA('#2b4c8c', .3)} 1px,transparent 1.4px)` : `,linear-gradient(transparent 9px,${p.rule === 'red' ? 'rgba(196,66,44,.45)' : hexA(isDark(p.c) ? '#ffffff' : '#2b4c8c', .2)} 9px,transparent 10px)`;
    const st = `background-color:${p.c};background-image:url(&quot;${LetterTextures.textureURL(p.mat)}&quot;)${rl};background-size:${Math.round((LetterTextures.MATERIALS[p.mat].size) * .6)}px${p.rule !== 'none' ? ',10px 10px' + (p.rule === 'grid' ? ',10px 10px' : '') : ''}`;
    return `${head}<button data-v="${p.id}"><div class="sw" style="${st}"></div>${p.n}</button>`;
  }).join('');
  $('#paperColors').innerHTML = PAPER_COLORS.map(c => `<button data-c="${c}" style="background:${c}" title="${c}"></button>`).join('') + `<label class="pick" title="自选颜色"><input type="color" id="paperPick"><span>自选</span></label>`;
  $('#rules').innerHTML = RULES.map(([k, n]) => `<button data-v="${k}">${n}</button>`).join('');
  // 装饰
  $('#decors').innerHTML = Object.entries(LetterDecor.DECORS).map(([k, D]) => {
    const d = LetterDecor.decorFor(k, 420, 560, 44, false, '#f6f0e1');
    const bg = d.layers.map(l => l.img).join(',');
    const sz = d.layers.map(l => `${typeof l.w === 'number' ? (l.w / 420 * 100).toFixed(1) + '%' : l.w} ${typeof l.h === 'number' ? (l.h / 560 * 100).toFixed(1) + '%' : l.h}`).join(',');
    const ps = d.layers.map(l => /px/.test(l.pos) ? l.pos.replace(/([\d.]+)px/g, (_, n) => (n / 420 * 100).toFixed(1) + '%') : l.pos).join(',');
    return `<button data-v="${k}"><div class="sw" style="${bg ? `background-image:${bg};background-size:${sz};background-position:${ps}`.replace(/"/g, '&quot;') : ''}"></div>${D.n}</button>`;
  }).join('');
  // 字头
  $('#heads').innerHTML = Object.entries(LetterHeads.HEADS).map(([k, H]) => `<button data-v="${k}" title="${H.artist || ''}">${LetterHeads.preview(k)}${H.n}${H.artist ? `<em>${H.artist}</em>` : ''}</button>`).join('');
  $('#heads').addEventListener('click', e => { const b = e.target.closest('button[data-v]'); if (!b) return; ui.head = b.dataset.v; if (ui.input === 'plain' && ui.head !== 'none') ui.input = 'typewriter'; setUI(); if (edit === 'text') wy.focus(); updateRail(); });
  $('#segInput').addEventListener('click', e => { const b = e.target.closest('button[data-v]'); if (!b) return; ui.input = b.dataset.v; setUI(); if (edit === 'text' && mode === 'write') { wy.focus({ preventScroll: true }); typewriter(); } });
  $('#segSound').innerHTML = `<button data-v="off">关</button>` + Object.entries(LetterSound.PROFILES).map(([k, P]) => `<button data-v="${k}">${P.n}</button>`).join('');
  $('#segSound').addEventListener('click', e => { const b = e.target.closest('button[data-v]'); if (!b) return; ui.sound = b.dataset.v; setUI(); LetterSound.play('key'); });
  $('#vol').addEventListener('input', e => { ui.vol = +e.target.value; setUI(); });
  $('#vol').addEventListener('change', () => LetterSound.play('key'));
  let g = '';
  $('#fonts').innerHTML = FONTS.map(f => {
    const head = f.g !== g ? `<div class="grp">${(g = f.g)}</div>` : '';
    return `${head}<button data-v="${f.id}"><span style="font-family:${f.stack.replace(/"/g, '&quot;')}">${f.sample || '见字如面'}</span><em>${f.n}</em></button>`;
  }).join('');
  $('#formats').innerHTML = Object.entries(FORMATS).map(([k, F]) => {
    const r = F.w / F.h, h = 30, w = Math.round(h * r);
    return `<button data-v="${k}"><i style="width:${Math.min(w, 34)}px;height:${w > 34 ? Math.round(34 / r) : h}px"></i>${F.n}</button>`;
  }).join('');
  $('#inks').innerHTML = INKS.map(i => `<button data-c="${i.c}" title="${i.n}" style="background:${i.c}"></button>`).join('') + `<label class="pick" title="自选墨色"><input type="color" id="inkPick"><span>自选</span></label>`;

  const bind = (sel, key) => $(sel).addEventListener('click', e => {
    const b = e.target.closest('button[data-v]'); if (!b) return;
    cur.s[key] = b.dataset.v; touch(); applySettings(key);
  });
  bind('#decors', 'decor'); bind('#formats', 'format'); bind('#fonts', 'font');
  bind('#segMargin', 'margin'); bind('#segAlign', 'align'); bind('#segPara', 'para'); bind('#rules', 'rule'); bind('#segValign', 'valign');
  $('#papers').addEventListener('click', e => {
    const b = e.target.closest('button[data-v]'); if (!b) return;
    const p = PRESETS.find(x => x.id === b.dataset.v);
    Object.assign(cur.s, { paper: p.id, paperColor: p.c, material: p.mat, rule: p.rule, orn: p.orn || '', theme: p.theme || '', tex: p.tex || '', tint: 0 });
    if (p.decor) cur.s.decor = p.decor;
    if (p.landscape) { const F = FORMATS[cur.s.format]; if (F && F.h > F.w) cur.s.format = 'a5l'; }
    if (p.rule === 'gaozhi') cur.s.align = 'left';
    if (p.theme) { const st = CardThemes.STYLES[p.theme]; Object.assign(cur.s, { ink: st.color, align: st.align, valign: st.valign, lh: st.lh }); }
    else fixInk();
    touch(); applySettings('paper');
  });
  $('#materials').addEventListener('click', e => {
    const b = e.target.closest('button[data-v]'); if (!b) return;
    cur.s.material = b.dataset.v; cur.s.paper = ''; touch(); applySettings('paper');
  });
  // 卡片主题、纹理纸上点纸色：保留主题，改成叠一层颜色
  const setPaperColor = c => { cur.s.paperColor = c; if (cur.s.theme || cur.s.tex) { if (!cur.s.tint) cur.s.tint = 25; } else { cur.s.paper = ''; fixInk(); } touch(); applySettings('paper'); };
  $('#tint').addEventListener('input', e => { cur.s.tint = +e.target.value; touch(); applySettings('tint'); });
  $('#memoPick').addEventListener('input', e => { cur.s.memo = e.target.value; touch(); applySettings('paper'); });
  $('#auto').addEventListener('change', e => { cur.s.auto = e.target.checked; touch(); applySettings('size'); });
  for (const k of ['dx', 'dy']) $('#' + k).addEventListener('input', e => { cur.s[k] = +e.target.value; touch(); applySettings('pos'); });
  $('#posReset').addEventListener('click', () => { cur.s.dx = 0; cur.s.dy = 0; touch(); applySettings('pos'); });
  $('#author').addEventListener('input', e => { cur.s.author = e.target.value; touch(); applySettings('author'); });
  $('#paperColors').addEventListener('click', e => { const b = e.target.closest('button[data-c]'); if (b) setPaperColor(b.dataset.c); });
  $('#paperPick').addEventListener('input', e => setPaperColor(e.target.value));
  const setInk = c => { cur.s.ink = c; touch(); applySettings('ink'); };
  $('#inks').addEventListener('click', e => { const b = e.target.closest('button[data-c]'); if (b) setInk(b.dataset.c); });
  $('#inkPick').addEventListener('input', e => setInk(e.target.value));
  $('#size').addEventListener('input', e => { cur.s.size = +e.target.value; cur.s.auto = false; touch(); applySettings('size'); });
  $('#lh').addEventListener('input', e => { cur.s.lh = +e.target.value; touch(); applySettings('lh'); });
  $('#pno').addEventListener('change', e => { cur.s.pno = e.target.checked; touch(); applySettings('pno'); });
}
/** 深色纸配浅色墨、浅色纸配深色墨 */
function fixInk() {
  const s = cur.s;
  if (isDark(s.paperColor) && isDark(s.ink)) s.ink = '#f1ece0';
  else if (!isDark(s.paperColor) && lum(s.ink) > .6) s.ink = '#2b4c8c';
}
function syncPanel() {
  const s = cur.s;
  const on = (sel, v) => $$(sel + ' button[data-v]').forEach(b => b.classList.toggle('on', b.dataset.v === String(v)));
  on('#papers', s.paper); on('#formats', s.format); on('#fonts', s.font); on('#decors', s.decor || 'none'); on('#rules', s.rule);
  on('#segMargin', s.margin); on('#segAlign', s.align); on('#segPara', s.para); on('#segValign', s.valign);
  $('#auto').checked = !!s.auto;
  $('#dx').value = s.dx; $('#dy').value = s.dy; $('#vDx').textContent = Math.round(s.dx); $('#vDy').textContent = Math.round(s.dy);
  if (document.activeElement !== $('#author')) $('#author').value = s.author || '';
  $('#tintBox').style.display = s.theme || s.tex ? 'block' : 'none'; $('#tint').value = s.tint; $('#vTint').textContent = s.tint + '%';
  $('#memoBox').style.display = s.theme === 'memo' ? 'block' : 'none'; $('#memoPick').value = s.memo;
  $$('#paperColors button').forEach(b => b.classList.toggle('on', b.dataset.c.toLowerCase() === s.paperColor.toLowerCase()));
  $$('#inks button').forEach(b => b.classList.toggle('on', b.dataset.c.toLowerCase() === s.ink.toLowerCase()));
  $('#paperPick').value = s.paperColor; $('#inkPick').value = s.ink;
  $('#materials').innerHTML = Object.entries(LetterTextures.MATERIALS).map(([k, M]) => `<button data-v="${k}" class="${k === s.material ? 'on' : ''}"><div class="sw" style="${textureSwatch(s.paperColor, k)}"></div>${M.n}</button>`).join('');
  $('#size').value = s.size; $('#vSize').textContent = (s.auto ? '自动 · ' : '') + s.size + ' px';
  const tbs = $('#tbSize'); if (tbs) { tbs.textContent = s.auto ? `自动 ${s.size}` : `${s.size} px`; tbs.classList.toggle('auto', !!s.auto); }
  $('#lh').value = s.lh; $('#vLh').textContent = (+s.lh).toFixed(2);
  $('#pno').checked = !!s.pno;
}

/* ---------- 信件夹 ---------- */
function renderDocs() {
  const list = docs.slice().sort((a, b) => b.updated - a.updated);
  $('#docCount').textContent = list.length + ' 张';
  $('#docs').innerHTML = list.map(d => {
    const snip = d.md.replace(PH_LINE, ' ').replace(/^\s*#.*$/m, '').replace(/[#>*_~=`\\-]/g, '').replace(/\s+/g, ' ').trim().slice(0, 60);
    const np = d.layer && d.layer.items ? d.layer.items.filter(i => i.type === 'photo').length : 0;
    return `<div class="it${d.id === cur.id ? ' on' : ''}" data-id="${d.id}"><b>${esc(docTitle(d))}</b><p>${esc(snip) || (np ? '' : '（空白）')}</p><time>${fmtDate(d.updated)}${np ? ` · ${np} 张照片` : ''}</time><button class="x" data-del="${d.id}" title="删除">×</button></div>`;
  }).join('');
}
function openDoc(d) {
  if (cur && mode === 'write') syncFromEditor(true);
  cur = d; d.s = normalizeS(d.s); d.layer = CardLayer.norm(d.layer); store.set(KEY_CUR, d.id);
  $('#title').value = d.title || '';
  $('#title').placeholder = plainTitle(d.md) || '未命名卡片';
  $('#wc').textContent = countWords(d.md);
  fontsReady = loadFont(d.s.font);
  if (mode === 'md') { ed.value = d.md; autoGrowMd(); } else renderEditor();
  CardLayer.open();
  applySettings('open');
  renderDocs();
  if (typeof fsUI === 'function' && $('#fsBox')) fsUI();
}
$('#docs').addEventListener('click', e => {
  const del = e.target.closest('[data-del]');
  if (del) {
    e.stopPropagation();
    const d = docs.find(x => x.id === del.dataset.del); if (!d) return;
    if (!confirm(`删除「${docTitle(d)}」？卡片上的文字和照片都会删掉，无法恢复。`)) return;
    docs = docs.filter(x => x !== d);
    if (!docs.length) docs.push(newDoc('', cur.s));
    if (d === cur) { cur = null; openDoc(docs.slice().sort((a, b) => b.updated - a.updated)[0]); }
    saveDocs(); renderDocs(); return;
  }
  const it = e.target.closest('.it'); if (!it) return;
  const d = docs.find(x => x.id === it.dataset.id); if (d && d !== cur) openDoc(d);
});

/* ====================================================================
   card：.md 末尾附一段 <!-- card … -->，记着纸张设置和照片层（照片内嵌或放在 images/），
   再导入就能接着改；Typora、Obsidian 里看不到这段
   ==================================================================== */
const CARD_BLOCK = /\n*<!--\s*card\s*\n([\s\S]*?)\n-->\s*$/;
const FONT_V4 = { longcang: 'longcang', yozai: 'yozai', xiaolai: 'xiaolai', serif: 'serif', sans: 'sans', wenkai: 'wenkai', kuaile: 'kuaile', xiaowei: 'goround' };
async function cardBlock(d, ref) {
  const images = {};
  for (const id of new Set(CardLayer.usedIds(d.layer))) { const r = PH.get(id); if (r) images[id] = await ref(id, r); }
  const s = Object.assign({}, d.s); delete s.vo;
  const json = JSON.stringify({ app: 'card', v: 5, s, layer: d.layer, images }).replace(/--/g, '-\\u002d');
  return `\n\n<!-- card\n${json}\n-->\n`;
}
/** 把照片层里的照片收进照片库：data: 直接收；images/xxx.jpg 从保存文件夹里读 */
async function absorbLayer(layer, images) {
  layer = CardLayer.norm(layer); const map = {};
  for (const [id, src] of Object.entries(images || {})) {
    try {
      if (/^data:image\//.test(src)) map[id] = (await PH.fromSrc(src, true)).id;
      else if (/^images\/[\w.-]+$/.test(src) && dirH && await fsPerm(false)) { const f = await (await (await dirH.getDirectoryHandle('images')).getFileHandle(src.slice(7))).getFile(); map[id] = (await PH.fromFile(f)).id; }
      else if (PH.get(id)) map[id] = id;
    } catch {}
  }
  layer.items = layer.items.filter(i => i.type !== 'photo' || map[i.img] || PH.get(i.img)).map(i => { if (i.type === 'photo' && map[i.img]) i.img = map[i.img]; return i; });
  if (layer.bg) { if (map[layer.bg.img]) layer.bg.img = map[layer.bg.img]; else if (!PH.get(layer.bg.img)) layer.bg = null; }
  return layer;
}
/** V4「照片拼贴」保存的工程 .json：换成一张卡片（照片层），坐标按新尺寸换算 */
async function importCollage(text, name) {
  let d; try { d = JSON.parse(text); } catch { return toast('这个 .json 读不出来'); }
  if (!d || d.app !== 'photo-collage' || !d.state || !Array.isArray(d.state.items)) return toast('这不是 card 照片拼贴保存的工程文件', 4000);
  const st = d.state, ims = d.images || {};
  const OLD = { '1:1': [1080, 1080, 'sq'], '3:4': [1080, 1440, 'p34'], '4:3': [1440, 1080, 'l43'], '16:9': [1920, 1080, 'wide'], '9:16': [1080, 1920, 'story'] }[st.ratio] || [1920, 1080, 'wide'];
  const F = FORMATS[OLD[2]], kx = F.w / OLD[0], ky = F.h / OLD[1], k = Math.min(kx, ky);
  busy(true, '正在打开工程…');
  const map = {};
  for (const [id, src] of Object.entries(ims)) { try { if (typeof src === 'string' && /^data:image\//.test(src)) map[id] = (await PH.fromSrc(src, true)).id; } catch {} }
  busy(false);
  const s = { format: OLD[2], paperColor: /^#[0-9a-f]{6}$/i.test(st.bg) ? st.bg : '#f4ede1', tint: +st.tint || 0, memo: st.memo || '#ffe08a', paper: '', material: 'smooth', rule: 'none', decor: 'none' };
  let bm = st.bgMode || 'color'; bm = { kraft: 'kami', linen: 'paper', cork: 'cement', morandi: 'kami', holo: 'ink' }[bm] || bm;
  const th = bm.slice(0, 3) === 'th:' && CardThemes.resolve(bm.slice(3));
  if (th) { const T = CardThemes.STYLES[th]; Object.assign(s, { theme: th, paper: 'th-' + th, rule: THEME_RULE[T.deco] || 'none', ink: T.color, align: T.align, valign: T.valign, lh: T.lh }); }
  else if (CardTex[bm]) { Object.assign(s, { tex: bm, paper: 'tx-' + bm }); if (!s.tint) s.paperColor = TEX_COLOR[bm]; }
  if (!th) s.ink = isDark(s.tex && !s.tint ? TEX_COLOR[bm] : s.paperColor) ? '#f1ece0' : '#2b4c8c';
  const items = [];
  for (const i of st.items) {
    if (i.type === 'photo' && map[i.img]) items.push({ type: 'photo', img: map[i.img], x: i.x * kx, y: i.y * ky, w: i.w * k, h: i.h * k, rot: i.rot || 0, frame: i.frame, seed: i.seed, bw: i.bw, slot: i.slot, lsize: i.lsize, rotOff: i.rotOff, clipPos: i.clipPos, front: true });
    else if (i.type === 'text') items.push({ type: 'text', text: i.bold && !/\*\*/.test(i.text) ? i.text.split('\n').map(l => l.trim() ? `**${l}**` : l).join('\n') : i.text, size: Math.max(6, Math.round(i.size * k)), color: i.color, align: i.align, font: FONT_V4[i.font] || 'serif', x: i.x * kx, y: i.y * ky, rot: i.rot || 0, front: true });
  }
  const bg = st.bgPhoto && map[st.bgPhoto.img] ? { img: map[st.bgPhoto.img], scale: st.bgPhoto.scale, ox: st.bgPhoto.ox, oy: st.bgPhoto.oy } : null;
  const doc = newDoc('', s, { mode: st.mode || 'free', sag: st.sag || 12, rope: st.ropeStyle || 'jute', items, bg, W: F.w, H: F.h });
  doc.title = name.replace(/\.json$/i, '').replace(/^collage-project-/, '照片拼贴 ');
  docs.push(doc); saveDocs(); openDoc(doc); setEdit('photo');
  toast(`已打开照片拼贴工程（${items.length} 个元素）`);
}
/** 第一次打开 V5：把 V4「文字转分享图」存在浏览器里的文字、样式和插图搬过来 */
async function migrateV4() {
  if (ui.v4moved) return null;
  ui.v4moved = true; store.set(KEY_UI, ui);
  let d = null; try { d = JSON.parse(localStorage.getItem('t2c3') || 'null'); } catch {}
  if (!d || typeof d.t !== 'string' || !d.t.trim()) return null;
  const Z = { '1080x1440': 'p34', '1440x1080': 'l43', '1080x1080': 'sq', '1080x1920': 'story', '1920x1080': 'wide' }, fmt = Z[d.z] || 'sq', F = FORMATS[fmt];
  const wh = (d.z || '1080x1080').split('x').map(Number), S1 = d.S || {};
  const th = CardThemes.resolve(S1.style) || 'memo', T = CardThemes.STYLES[th];
  const s = { format: fmt, theme: th, paper: 'th-' + th, paperColor: (PRESETS.find(p => p.id === 'th-' + th) || {}).c || T.bg[0], material: 'smooth', rule: THEME_RULE[T.deco] || 'none', decor: 'none',
    ink: /^#[0-9a-f]{6}$/i.test(S1.color || '') ? S1.color : T.color, align: S1.align || T.align, valign: T.valign, lh: +S1.lh || T.lh, font: FONT_V4[S1.font] || 'longcang',
    auto: !(S1.fs > 0), size: S1.fs > 0 ? Math.round(S1.fs * Math.min(F.w, F.h) / 1080) : 28, dx: (+S1.dx || 0) * F.w / (wh[0] || 1080), dy: (+S1.dy || 0) * F.h / (wh[1] || 1080), memo: S1.memo || '#ffe08a', author: typeof d.a === 'string' ? d.a : '' };
  const md = d.t.replace(/^(\s*)\|\s?/gm, '$1> ');
  const items = [];
  let old = []; try { old = JSON.parse(localStorage.getItem('t2c4img') || '[]'); } catch {}
  for (const it of Array.isArray(old) ? old : []) {
    try {
      if (!it || typeof it.src !== 'string' || !it.iw || !it.ih) continue;
      const r = await PH.fromSrc(it.src, true), w = it.w * F.w;
      items.push({ type: 'photo', img: r.id, x: it.x * F.w, y: it.y * F.h, w, h: w * it.ih / it.iw, rot: it.rot || 0, frame: it.frame, bw: it.bw, front: !!it.front });
    } catch {}
  }
  return newDoc(md, s, { items, W: F.w, H: F.h });
}

/* ====================================================================
   保存文件夹：Ctrl/⌘+S 把卡片存成 .md（照片放在 images/ 里），之后自动同步
   ==================================================================== */
const FS_OK = 'showDirectoryPicker' in window;
const IS_MAC = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
const MOD = IS_MAC ? '⌘' : 'Ctrl+';
let dirH = null, fsChain = Promise.resolve(), fsT = 0, fsNeedPerm = false;
const fsDB = (() => {
  const open = () => new Promise(res => { try { const r = indexedDB.open('card-fs', 1); r.onupgradeneeded = () => r.result.createObjectStore('kv'); r.onsuccess = () => res(r.result); r.onerror = () => res(null); } catch { res(null); } });
  const p = open();
  const run = (mode, fn) => p.then(db => new Promise(res => { if (!db) return res(null); try { const t = db.transaction('kv', mode), q = fn(t.objectStore('kv')); t.oncomplete = () => res(q && q.result); t.onerror = () => res(null); } catch { res(null); } }));
  return { get: k => run('readonly', st => st.get(k)), set: (k, v) => run('readwrite', st => st.put(v, k)), del: k => run('readwrite', st => st.delete(k)) };
})();
function fsUI(state) {
  const box = $('#fsBox'); box.classList.toggle('on', !!dirH);
  $('#fsName').textContent = dirH ? '保存文件夹：' + dirH.name : (FS_OK ? '还没设保存文件夹' : '这个浏览器不能直接存文件夹');
  $('#fsHint').textContent = state || (dirH ? (fsNeedPerm ? `按 ${MOD}S 重新允许写入` : (cur && cur.file ? cur.file : `按 ${MOD}S 存成 .md`)) : (FS_OK ? '设好后，卡片会存成 .md 文件' : `${MOD}S 会下载 .md 文件`));
  $('#btnFolder').textContent = dirH ? '更改' : '选择';
  $('#btnFolder').style.display = FS_OK ? '' : 'none';
}
async function fsPerm(ask) {
  if (!dirH) return false;
  const o = { mode: 'readwrite' };
  try {
    if (await dirH.queryPermission(o) === 'granted') { fsNeedPerm = false; return true; }
    if (!ask) { fsNeedPerm = true; return false; }
    const ok = await dirH.requestPermission(o) === 'granted'; fsNeedPerm = !ok; return ok;
  } catch { return false; }
}
async function fsPick() {
  try {
    const h = await window.showDirectoryPicker({ id: 'card', mode: 'readwrite', startIn: 'documents' });
    dirH = h; fsNeedPerm = false; await fsDB.set('dir', h);
    // 换了文件夹：每封信重新起文件名
    docs.forEach(d => { delete d.file; }); saveDocs();
    fsUI(); toast(`保存文件夹设为「${h.name}」`); return true;
  } catch (e) { if (e && e.name !== 'AbortError') toast('没能打开这个文件夹：' + (e.message || e)); return false; }
}
const safeName = t => (t || '').replace(/[\\/:*?"<>|#^\[\]\u0000-\u001f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 50);
async function fsExists(dir, name) { try { await dir.getFileHandle(name); return true; } catch { return false; } }
async function fsFileName(d) {
  if (d.file) return d.file;
  const dt = new Date(d.created || Date.now()), p = n => String(n).padStart(2, '0');
  const base = (safeName(docTitle(d)) || '卡片') + ` ${dt.getFullYear()}-${p(dt.getMonth() + 1)}-${p(dt.getDate())}`;
  let name = base + '.md', i = 2;
  while (docs.some(x => x !== d && x.file === name) || await fsExists(dirH, name)) name = `${base} (${i++}).md`;
  d.file = name; saveDocs(); return name;
}
async function fsMd(d) {
  let md = d.md;
  if (d.title && !md.trimStart().startsWith('#')) md = `# ${d.title}\n\n` + md;
  const ids = [...new Set((md.match(/\]\(img:([\w-]+)/g) || []).map(x => x.slice(6)))];
  if (ids.length) {
    const imgDir = await dirH.getDirectoryHandle('images', { create: true });
    for (const id of ids) {
      const r = PH.get(id); if (!r) continue;
      const ext = (r.src.match(/^data:image\/(\w+)/) || [, 'jpg'])[1].replace('jpeg', 'jpg');
      const fname = `${id}.${ext}`;
      if (!(await fsExists(imgDir, fname))) { const fh = await imgDir.getFileHandle(fname, { create: true }), w = await fh.createWritable(); await w.write(await (await fetch(r.src)).blob()); await w.close(); }
      md = md.split(`](img:${id}`).join(`](images/${fname}`);
    }
  }
  // 照片层和版式：照片也写进 images/，.md 末尾记一段 <!-- card … -->
  md = md.replace(CARD_BLOCK, '') + await cardBlock(d, async (id, r) => {
    const imgDir = await dirH.getDirectoryHandle('images', { create: true });
    const ext = (r.src.match(/^data:image\/(\w+)/) || [, 'jpg'])[1].replace('jpeg', 'jpg'), fname = `${id}.${ext}`;
    if (!(await fsExists(imgDir, fname))) { const fh = await imgDir.getFileHandle(fname, { create: true }), w = await fh.createWritable(); await w.write(await (await fetch(r.src)).blob()); await w.close(); }
    return `images/${fname}`;
  });
  return md;
}
function fsWrite(d, ask) {
  fsChain = fsChain.then(async () => {
    if (!dirH || !(await fsPerm(ask))) { fsUI(); return false; }
    const name = await fsFileName(d), text = await fsMd(d);
    const fh = await dirH.getFileHandle(name, { create: true }), w = await fh.createWritable();
    await w.write(text); await w.close();
    if (d === cur) { $('#saveState').textContent = '已存到文件夹'; fsUI(name); }
    return true;
  }).catch(e => { console.error(e); toast('存进文件夹失败：' + (e.message || e)); return false; });
  return fsChain;
}
/** 写字时自动同步到文件夹（已经允许写入时） */
function fsAuto() { if (!dirH || !cur || (!cur.md.trim() && !(cur.layer && cur.layer.items.length))) return; clearTimeout(fsT); const d = cur; fsT = setTimeout(() => fsWrite(d, false), 1500); }
async function saveNow() {
  if (mode === 'write') syncFromEditor(true);
  saveDocs();
  if (!FS_OK) { window.LetterExport && LetterExport.run('md'); return; }
  if (!dirH && !(await fsPick())) return;
  if (await fsWrite(cur, true)) toast(`已存到「${dirH.name}」/ ${cur.file}`);
  else if (fsNeedPerm) toast('没有得到写入这个文件夹的许可');
}
/** 导入：把 .md 里的 images/xxx 换回照片库里的照片 */
async function fsResolveImages(md) {
  const re = /\]\(images\/([\w-]+)\.(jpg|jpeg|png|webp|gif)/g, list = [...md.matchAll(re)];
  for (const [m, id, ext] of list) {
    if (PH.get(id)) { md = md.split(m).join('](img:' + id); continue; }
    if (!dirH || !(await fsPerm(false))) continue;
    try { const f = await (await (await dirH.getDirectoryHandle('images')).getFileHandle(`${id}.${ext}`)).getFile(); const r = await PH.fromFile(f); md = md.split(m).join('](img:' + r.id); } catch {}
  }
  return md;
}
async function importText(text, name, file) {
  if (/\.json$/i.test(name) || /^\s*\{\s*"app"\s*:\s*"photo-collage"/.test(text)) return importCollage(text, name);
  text = text.replace(/\r\n?/g, '\n');
  let block = null; const bm = text.match(CARD_BLOCK);
  if (bm) { text = text.slice(0, bm.index) + '\n'; try { block = JSON.parse(bm[1]); } catch {} if (!block || block.app !== 'card') block = null; }
  let bs = null, blayer = null;
  if (block) { busy(true, '正在收进照片…'); bs = normalizeS(block.s || {}); blayer = await absorbLayer(block.layer, block.images); busy(false); }
  if (/!\[[^\]\n]*\]\(data:image\//.test(text)) { busy(true, '正在收进照片…'); text = await LetterPhotos.absorb(text); busy(false); }
  text = await fsResolveImages(text);
  // 第一行是 # 标题：拿来当信的标题
  let title = name.replace(/\.(md|markdown|txt)$/i, '').replace(/\s\d{4}-\d\d-\d\d( \(\d+\))?$/, '');
  if (/^\s*#\s+\S/.test(text)) title = '';   // 正文第一行就是大标题：标题跟着它走，正文原样保留
  const old = file && docs.find(x => x.file === file);
  if (old) { old.md = text; old.title = title; if (bs) old.s = bs; if (blayer) old.layer = blayer; old.updated = Date.now(); saveDocs(); openDoc(old); toast(`已从文件夹重新读入「${title || docTitle(old)}」`); return; }
  const d = newDoc(text, bs || cur.s, blayer); d.title = title; if (file) d.file = file;
  docs.push(d); saveDocs(); openDoc(d); toast(`已导入「${docTitle(d)}」${blayer && blayer.items.length ? `，含 ${blayer.items.length} 个照片 / 文字贴` : ''}`);
}
async function importNow() {
  if (FS_OK && window.showOpenFilePicker) {
    try {
      const [fh] = await window.showOpenFilePicker({ id: 'card-open', startIn: dirH || 'documents', types: [{ description: 'Markdown / 照片拼贴工程', accept: { 'text/markdown': ['.md', '.markdown', '.txt'], 'application/json': ['.json'] } }] });
      const f = await fh.getFile();
      let inDir = null; try { const path = dirH && await dirH.resolve(fh); if (path && path.length === 1) inDir = path[0]; } catch {}
      return importText(await f.text(), f.name, inDir);
    } catch (e) { if (e && e.name === 'AbortError') return; }
  }
  $('#fileIn').click();
}
function newLetter() {
  const d = newDoc('', Object.assign({}, cur.s, { dx: 0, dy: 0 })); docs.push(d); saveDocs(); openDoc(d); setMode('write'); setEdit('text'); wy.focus();
  toast(dirH ? `新的卡片。写了字、放了照片就会自动存进「${dirH.name}」。` : '新的卡片。纸张和字体沿用上一张的设置。');
}
$('#btnFolder').addEventListener('click', async () => { if (await fsPick() && cur.md.trim()) fsWrite(cur, true); });
fsDB.get('dir').then(async h => { if (h && h.kind === 'directory') { dirH = h; await fsPerm(false); } fsUI(); });
$('#btnNew').addEventListener('click', newLetter);
$('#btnImport').addEventListener('click', importNow);
$('#fileIn').addEventListener('change', async e => {
  const f = e.target.files[0]; e.target.value = ''; if (!f) return;
  importText(await f.text(), f.name, null);
});
$('#title').addEventListener('input', e => { cur.title = e.target.value.trim(); touch(); });

/* ---------- 打字机：光标行停在屏幕中间，导轨和字头跟着光标 ---------- */
function caretInfo() {
  const L = layout(cur.s);
  const sel = getSelection();
  if (!sel.rangeCount || !wy.contains(sel.anchorNode)) return null;
  const r0 = sel.getRangeAt(0), node = r0.endContainer, off = r0.endOffset;
  const rectOf = (n, a, b) => { const r = document.createRange(); r.setStart(n, a); r.setEnd(n, b); const rs = [...r.getClientRects()].filter(x => x.width || x.height); return rs; };
  let rect = null;
  if (node.nodeType === 3) {
    const t = node.data;
    // 光标在文字节点开头时，前一个字在前一个文字节点里
    let pn = node, po = off;
    if (off === 0 && node.previousSibling && node.previousSibling.nodeType === 3 && node.previousSibling.data.length) { pn = node.previousSibling; po = pn.data.length; }
    const prev = pn.data[po - 1], next = t[off];
    if (prev === '\n' || off === 0) {
      // 光标在一行的开头（刚按过回车）：用下一个字的位置；新的一行还没有字时，就是上一行往下一行
      if (next && next !== '\n') { const rs = rectOf(node, off, off + 1); if (rs[0]) rect = { left: rs[0].left, top: rs[0].top, height: rs[0].height }; }
      else if (prev === '\n') {
        const rs = rectOf(pn, po - 1, po), b = blockOf(node);
        if (rs.length) {
          const last = rs[rs.length - 1], br = b ? b.getBoundingClientRect() : last;
          rect = { left: br.left, top: last.top + L.lh * scale, height: last.height };
        }
      }
    }
  }
  if (!rect) {
    const r = r0.cloneRange(); r.collapse(false);
    const rs = [...r.getClientRects()];
    if (rs.length && (rs[0].width || rs[0].height)) rect = rs[rs.length - 1];
  }
  if (!rect) {
    const b = blockOf(sel.anchorNode) || (sel.anchorNode.nodeType === 1 ? sel.anchorNode : null);
    if (!b || b === wy) return null;
    const br = b.getBoundingClientRect(), cs = getComputedStyle(b);
    rect = { left: br.left + (parseFloat(cs.textIndent) || 0) * scale + (parseFloat(cs.paddingLeft) || 0) * scale, top: br.top, height: L.lh * scale };
  }
  let mid = rect.top + rect.height / 2;
  // 硬规则（同 Letter V3.4）：字头永远不能跑到光标上面。另外两种算法各算一次，取最靠下的那个
  const lhs = L.lh * scale;
  // ① 浏览器自己的光标位置
  try {
    const rr = r0.cloneRange(); rr.collapse(false);
    const ns = [...rr.getClientRects()].filter(x => x.width || x.height);
    if (ns.length) mid = Math.max(mid, ns[ns.length - 1].top + ns[ns.length - 1].height / 2);
  } catch {}
  // ② 光标在这一段的最后（后面没有字、也没有换行）：一定是这一段的最后一行
  const blk = blockOf(node);
  if (blk && blk !== wy && blk.tagName !== 'FIGURE') {
    try {
      const post = document.createRange(); post.setStart(node, off); post.setEnd(blk, blk.childNodes.length);
      const frag = post.cloneContents(), brs = frag.querySelectorAll('br').length;
      const tailBr = blk.lastChild && blk.lastChild.nodeName === 'BR' ? 1 : 0;
      const txt = post.toString().replace(ZW, '').replace(/\n$/, '');
      if (!txt && brs <= tailBr) {
        const br = blk.getBoundingClientRect(), pb = (parseFloat(getComputedStyle(blk).paddingBottom) || 0) * scale;
        mid = Math.max(mid, br.bottom - pb - lhs / 2);
      }
    } catch {}
  }
  const bottom = mid + lhs / 2;
  // 光标这一行下面还有没有字
  const last = wy.lastElementChild, lb = last ? last.getBoundingClientRect().bottom : 0;
  const below = lb > bottom + L.lh * scale * .5;
  return { x: rect.left, mid, bottom, L, below };
}
let twRaf = 0;
function typewriter() {
  if (mode !== 'write') return;
  cancelAnimationFrame(twRaf);
  twRaf = requestAnimationFrame(() => {
    const c = caretInfo();
    if (c && ui.tw && ui.input !== 'plain' && document.activeElement === wy) {
      const desk = $('#desk'), dr = desk.getBoundingClientRect();
      const delta = (c.mid - dr.top) - desk.clientHeight * .42;
      if (Math.abs(delta) > 2) desk.scrollTop += delta;
    }
    updateRail();
  });
}
let bellLine = -1, soundArmed = false;
/** 格式栏放在导轨下方（同 Letter V3.3）：让开字头，半透明，鼠标移上去恢复 */
function placeToolbar(c, pr, vis) {
  const tb = $('.toolbar');
  if (!c || !vis || mode !== 'write' || edit === 'photo') { tb.classList.remove('float'); tb.style.top = tb.style.left = tb.style.maxWidth = ''; return; }
  const below = 70;
  const h = tb.offsetHeight || 40, d = $('#desk').getBoundingClientRect();
  let top = c.bottom + below;
  if (top + h > d.bottom - 8) top = Math.max(d.top + 8, c.mid - c.L.lh * scale / 2 - h - 14);   // 太靠下就放到当前行上面
  tb.classList.add('float');
  tb.style.top = Math.round(top) + 'px';
  tb.style.left = Math.round(pr.left + pr.width / 2) + 'px';
  tb.style.maxWidth = Math.round(Math.min(d.width - 16, pr.width + 260)) + 'px';
}
function updateRail() {
  if (!window.LetterHeads || !cur) return;
  if (mode !== 'write' || ui.head === 'none' || edit === 'photo' || ui.input === 'plain') { LetterHeads.place(0, 0, 0, 0, false); placeToolbar(null); return; }
  const c = caretInfo(), d = $('#desk').getBoundingClientRect();
  if (!c) { LetterHeads.place(0, 0, 0, 0, false); placeToolbar(null); return; }
  const vis = c.bottom > d.top + 20 && c.bottom < d.bottom - 60;
  LetterHeads.place(c.x, c.bottom, d.left, d.width - 14, vis);
  const pr = $('#writePaper').getBoundingClientRect();
  placeToolbar(c, pr, vis);
  const relX = (c.x - pr.left) / scale - c.L.m, line = Math.round((c.mid - pr.top) / scale / c.L.lh);
  if (relX > c.L.cw * .9 && bellLine !== line) { bellLine = line; if (soundArmed) LetterSound.play('bell'); }
}
function keySound(e) {
  if (e.ctrlKey || e.metaKey || e.altKey || ui.input === 'plain') return;
  const k = e.key; let what = null;
  if (k === 'Enter') what = 'enter';
  else if (k === 'Backspace' || k === 'Delete') what = 'back';
  else if (k === ' ') what = 'space';
  else if (k.length === 1 || k === 'Process' || e.isComposing || e.keyCode === 229) what = 'key';
  if (!what) return;
  soundArmed = true; lastKeySnd = performance.now(); LetterSound.play(what);
  if (what !== 'back' && e.currentTarget === wy) LetterHeads.strike();
  setTimeout(() => { soundArmed = false; }, 300);
}
wy.addEventListener('keydown', keySound); ed.addEventListener('keydown', keySound);
// 备用：有些环境（如 Windows 桌面版的 WebView2 + 中文输入法）打拼音时不发 keydown，
// 就在输入法更新、或文字真的输入进来时补一声；keydown 已经响过就不重复
let lastKeySnd = 0;
function fallbackSound(el) {
  if (ui.input === 'plain' || performance.now() - lastKeySnd < 80) return;
  lastKeySnd = performance.now(); LetterSound.play('key');
  if (el === wy) LetterHeads.strike();
}
[wy, ed].forEach(el => {
  el.addEventListener('compositionupdate', () => fallbackSound(el));
  el.addEventListener('input', e => { if (/^insert(Text|CompositionText|FromComposition)/.test(e.inputType || '')) fallbackSound(el); });
});
// 声音解锁：点一下页面也算，不只靠按键
document.addEventListener('pointerdown', () => LetterSound.init(), { passive: true });
wy.addEventListener('compositionstart', () => LetterSound.init());
['click', 'keyup', 'focus'].forEach(ev => wy.addEventListener(ev, () => typewriter()));
// 保险（同 Letter V3.4）：文字一变就重新对位；光标在纸上时每 0.2 秒核对一次，字头永远跟在光标下面
wy.addEventListener('input', () => typewriter());
let railKey = '';
setInterval(() => {
  if (mode !== 'write' || edit === 'photo' || document.activeElement !== wy || document.hidden) return;
  const sel = getSelection(); if (!sel.rangeCount) return;
  const c = caretInfo(); if (!c) return;
  const k = Math.round(c.x) + ',' + Math.round(c.bottom);
  const rail = document.getElementById('rail');
  const off = rail && rail.classList.contains('show') ? Math.abs(rail.getBoundingClientRect().top - c.bottom) > 2 : false;
  if (k !== railKey || off) { railKey = k; updateRail(); }
}, 200);
wy.addEventListener('blur', () => setTimeout(updateRail, 0));
document.addEventListener('selectionchange', () => { if (mode === 'write' && wy.contains(getSelection().anchorNode)) { cancelAnimationFrame(twRaf); twRaf = requestAnimationFrame(updateRail); } });
$('#desk').addEventListener('scroll', () => { if (mode === 'write') requestAnimationFrame(updateRail); }, { passive: true });

/* ---------- 顶栏与状态栏 ---------- */
$('#modeSeg').addEventListener('click', e => { const b = e.target.closest('button[data-mode]'); if (!b) return; if (b.dataset.mode === 'md') setMode('md'); else setEdit(b.dataset.edit); });
function setUI() {
  document.body.classList.toggle('panel-open', ui.panel);
  document.body.classList.toggle('drawer-open', ui.drawer);
  $('#btnPanel').classList.toggle('on', ui.panel);
  $('#btnDrawer').classList.toggle('on', ui.drawer);
  if (ui.sound !== 'off') ui.lastSound = ui.sound;
  LetterSound.setKind(ui.sound); LetterSound.setVolume(ui.vol);
  LetterHeads.setStyle(ui.head);
  $$('#heads button').forEach(b => b.classList.toggle('on', b.dataset.v === ui.head));
  $$('#segSound button').forEach(b => b.classList.toggle('on', b.dataset.v === ui.sound));
  $('#vol').value = ui.vol; $('#vVol').textContent = Math.round(ui.vol * 100) + '%';
  $('#btnSound').classList.toggle('on', ui.sound !== 'off');
  $('#btnSound').textContent = ui.sound === 'off' ? '静音' : '声音';
  $('#vHead').textContent = (LetterHeads.HEADS[ui.head] || {}).n || '';
  $$('#segInput button').forEach(b => b.classList.toggle('on', b.dataset.v === ui.input));
  $('#twBox').style.opacity = ui.input === 'plain' ? '.45' : '';
  $('#inputTip').textContent = ui.input === 'plain' ? '直接输入：不显示打字机、不响打字声，光标不跟着滚。可以直接把一大段文字粘贴到纸上，或从卡片夹「导入」.md。' : '打字机：字头跟着光标走，每敲一个字有打字声，当前行停在屏幕中间。';
  store.set(KEY_UI, ui);
  updateRail();
  setTimeout(fitStage, 220);
}
$('#btnPanel').addEventListener('click', () => { ui.panel = !ui.panel; if (ui.panel && innerWidth <= 860) ui.drawer = false; setUI(); });
$('#btnDrawer').addEventListener('click', () => { ui.drawer = !ui.drawer; if (ui.drawer && innerWidth <= 860) ui.panel = false; setUI(); });
$('#btnSound').addEventListener('click', () => { ui.sound = ui.sound === 'off' ? (ui.lastSound || 'vintage') : 'off'; setUI(); LetterSound.play('key'); });
$('#btnFocus').addEventListener('click', () => { document.body.classList.toggle('focus'); $('#btnFocus').classList.toggle('on'); if (mode !== 'write') setMode('write'); wy.focus(); });
/* ---------- 禅定模式：全屏暗室，只亮当前这一段，伴一点雨声 ---------- */
let zen = false, zenHudT = 0, zenAmb = ui.zenAmb || (ui.zenRain === false ? 'off' : 'rain');
function zenMark() {
  if (!zen) return;
  const sel = getSelection(); const t = sel.rangeCount && topOf(sel.anchorNode);
  [...wy.children].forEach(el => el.classList.toggle('zen-cur', el === t));
  $('#zenWc').textContent = '字数 ' + countWords(cur.md);
}
function zenHud() { document.body.classList.add('zen-show'); clearTimeout(zenHudT); zenHudT = setTimeout(() => document.body.classList.remove('zen-show'), 2600); }
function setZen(on) {
  if (on === zen) return;
  zen = on;
  if (on) {
    if (mode !== 'write') setMode('write');
    if (edit === 'photo') setEdit('text');
    document.body.classList.remove('focus'); $('#btnFocus').classList.remove('on');
    document.body.classList.add('zen');
    ui._twBefore = ui.tw; ui.tw = true;
    try { document.documentElement.requestFullscreen && document.documentElement.requestFullscreen().catch(() => {}); } catch {}
    LetterSound.ambient(zenAmb === 'off' ? null : zenAmb);
    zenHud(); wy.focus(); setTimeout(() => { fitStage(); typewriter(); zenMark(); }, 250);
  } else {
    document.body.classList.remove('zen', 'zen-show');
    [...wy.children].forEach(el => el.classList.remove('zen-cur'));
    ui.tw = ui._twBefore !== false; delete ui._twBefore;
    LetterSound.ambient(null);
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    setTimeout(() => { fitStage(); typewriter(); }, 250);
  }
}
$('#btnZen').addEventListener('click', () => setZen(true));
$('#zenOut').addEventListener('click', () => setZen(false));
const syncAmb = () => $$('#zenAmb button').forEach(b => b.classList.toggle('on', b.dataset.a === zenAmb));
syncAmb();
$('#zenAmb').addEventListener('click', e => {
  const b = e.target.closest('button[data-a]'); if (!b) return;
  zenAmb = b.dataset.a; ui.zenAmb = zenAmb; store.set(KEY_UI, ui); syncAmb();
  LetterSound.ambient(zenAmb === 'off' ? null : zenAmb); wy.focus();
});
document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement && zen) setZen(false); });
document.addEventListener('selectionchange', () => { if (zen) zenMark(); });
wy.addEventListener('input', () => { if (zen) zenMark(); });
addEventListener('mousemove', () => { if (zen) zenHud(); }, { passive: true });

const exportMenu = $('#exportMenu');
$('#btnExport').addEventListener('click', e => { e.stopPropagation(); if (mode === 'write') syncFromEditor(true); exportMenu.classList.toggle('open'); });
document.addEventListener('click', e => { if (!exportMenu.contains(e.target)) exportMenu.classList.remove('open'); });

/* 计时（自由写作） */
const TIMES = [0, 10, 15, 25];
let timerIdx = 0, timerEnd = 0, timerInt = 0;
$('#btnTimer').addEventListener('click', () => {
  timerIdx = (timerIdx + 1) % TIMES.length;
  clearInterval(timerInt);
  const b = $('#btnTimer');
  if (!TIMES[timerIdx]) { b.textContent = '计时'; b.classList.remove('on'); return; }
  timerEnd = Date.now() + TIMES[timerIdx] * 60000; b.classList.add('on');
  const tick = () => {
    const left = Math.max(0, timerEnd - Date.now()), m = Math.floor(left / 60000), s = Math.floor(left % 60000 / 1000);
    b.textContent = `${m}:${String(s).padStart(2, '0')}`;
    if (!left) { clearInterval(timerInt); timerIdx = 0; b.classList.remove('on'); b.textContent = '计时'; toast('时间到。可以停下笔，读一读刚写的。', 5000); }
  };
  tick(); timerInt = setInterval(tick, 1000);
  wy.focus();
});

document.addEventListener('keydown', e => {
  const mod = e.ctrlKey || e.metaKey, k = e.key.toLowerCase();
  if (mod && k === '.') { e.preventDefault(); setZen(!zen); return; }
  if (mod && k === 'e') { e.preventDefault(); setMode(mode === 'write' ? 'md' : 'write'); }
  else if (mod && (e.key === '[' || e.key === ']') && mode === 'write' && edit === 'text') { e.preventDefault(); stepSize(e.key === ']' ? 1 : -1); }
  else if (mod && k === 'j') { e.preventDefault(); setEdit(mode === 'write' && edit === 'photo' ? 'text' : 'photo'); }
  else if (mod && k === 's') { e.preventDefault(); saveNow(); }
  else if (mod && k === 'd' && !e.shiftKey) { e.preventDefault(); importNow(); }
  else if ((mod && k === 'n') || (e.altKey && e.code === 'KeyN' && !mod)) { e.preventDefault(); newLetter(); }
  else if (mod && k === 'p') { e.preventDefault(); if (mode === 'write') syncFromEditor(true); window.LetterExport && LetterExport.run('print'); }
  else if (e.key === 'Escape') {
    if (zen) { setZen(false); return; }
    if (document.body.classList.contains('focus')) { document.body.classList.remove('focus'); $('#btnFocus').classList.remove('on'); }
    exportMenu.classList.remove('open');
  }
});
addEventListener('resize', () => { fitStage(); updateRail(); scheduleMarkers(); placeNav(); });
// 左右两栏开合的动画结束后，重新量一下纸和打字机导轨的位置
['#drawer', '#panel'].forEach(sel => $(sel).addEventListener('transitionend', e => { if (e.target === $(sel)) { fitStage(); updateRail(); placeNav(); } }));
addEventListener('mousemove', () => document.body.classList.remove('typing'), { passive: true });
addEventListener('beforeunload', () => { if (mode === 'write') syncFromEditor(true); clearTimeout(saveT); saveDocs(); });

/* ---------- 启动 ---------- */
(function init() {
  if (!mdLib) console.warn('marked 没有载入，Markdown 将按纯文本显示');
  // 升级：没改过的示例信换成新示例和新默认设置；声音默认换成老式打字机
  docs.forEach(d => {
    if (!d.s || !d.s.v) { if (d.md === OLD_SAMPLE || !d.md.trim()) { d.md = ''; d.s = Object.assign({}, DEFAULTS); } }
    if (d.md === SAMPLE) d.md = '';   // 没动过的示例信也换成白纸
    if (!d.md.trim() && d.s && d.s.font === 'kuaile' && !ui.v3) d.s.font = 'xiaolai';
    d.s = normalizeS(d.s);
  });
  if (!ui.v2) { ui.sound = 'vintage'; ui.vol = .7; ui.v2 = true; }
  ui.v3 = true;
  if (!ui.v4) { ui.drawer = innerWidth > 1100; ui.v4 = true; }
  // V2.0：默认不再缩进，已有信件也换成「空行分段」（之后仍可在左栏改回缩进）
  // V2.1：新默认（素白、山脉、16px、亮一点的海军蓝）；空白信直接换成新默认，旧的藏青墨换成新海军蓝
  if (!ui.v6) {
    docs.forEach(d => { if (!d.md.trim()) d.s = Object.assign({}, DEFAULTS); else if (d.s && d.s.ink === '#1f2d50') d.s.ink = '#2b4c8c'; });
    if (ui.sound === 'pen') ui.sound = 'vintage';
    ui.v6 = true;
  }
  if (ui.head === 'classic') ui.head = 'stone';
  ui.tw = true; // V2.7：打字机滚动常开，不再有开关
  if (!ui.v5) { docs.forEach(d => { if (d.s && d.s.para === 'indent') d.s.para = 'gap'; }); ui.v5 = true; }
  buildPanel();
  setHL(ui.hl || 'yellow');
  const firstRun = !docs.length;
  if (firstRun) { const d = newDoc(CARD_SAMPLE); docs.push(d); }
  saveDocs();
  const id = store.get(KEY_CUR, null);
  const d = docs.find(x => x.id === id) || docs.slice().sort((a, b) => b.updated - a.updated)[0];
  setUI();
  CardLayer.syncSide();
  openDoc(d);
  showTab('text');
  PH.ready.then(async () => {
    // 第一次打开 V5：搬 V4 文字卡片的内容（同一个网址下浏览器里存着的）
    const moved = await migrateV4();
    if (moved) {
      if (firstRun && docs.length === 1 && docs[0].md === CARD_SAMPLE) docs.length = 0;
      docs.push(moved); saveDocs(); openDoc(moved); toast('已把 V4「文字转分享图」里的文字、样式和插图搬过来了', 4200);
    }
    PH.gc(docs.map(x => x.md + ' ' + CardLayer.usedIds(x.layer).map(i => 'img:' + i).join(' ')).join('\n'));
    if (mode === 'write') { phRefill(); scheduleMarkers(); CardLayer.redraw(); CardLayer.panel(); }
  });
  requestAnimationFrame(() => { fitStage(); if (innerWidth > 860) { wy.focus({ preventScroll: true }); typewriter(); } });
})();

/* 给 export.js 用 */
window.Letter = { get cur() { if (mode === 'write') syncFromEditor(true); return cur; }, paginate, layout, fontById, FORMATS, docTitle, toast, busy, VERSION, get mode() { return mode; }, fit: fitText, cardBlock, exportK, layer: CardLayer };
