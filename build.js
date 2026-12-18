// 发布时由 Cloudflare 自动运行：扫描 cards/ 文件夹，生成卡片清单，并把网站放进 dist/。
// 不需要手动运行，也不需要修改。
const fs = require('fs');
const path = require('path');

const SRC = 'cards';
const OUT = 'dist';
const EXT = /\.(png|jpe?g|webp|gif)$/i;

// 读取图片宽高（PNG / JPG / WebP / GIF），用来提前排版，避免页面跳动
function size(buf) {
  try {
    if (buf.length > 24 && buf.readUInt32BE(0) === 0x89504e47) {
      return { w: buf.readUInt32BE(16), h: buf.readUInt32BE(20) };
    }
    if (buf[0] === 0xff && buf[1] === 0xd8) {
      let i = 2;
      while (i < buf.length - 9) {
        if (buf[i] !== 0xff) { i++; continue; }
        const m = buf[i + 1];
        const len = buf.readUInt16BE(i + 2);
        if (m >= 0xc0 && m <= 0xcf && m !== 0xc4 && m !== 0xc8 && m !== 0xcc) {
          return { h: buf.readUInt16BE(i + 5), w: buf.readUInt16BE(i + 7) };
        }
        i += 2 + len;
      }
    }
    if (buf.toString('ascii', 0, 4) === 'RIFF' && buf.toString('ascii', 8, 12) === 'WEBP') {
      const t = buf.toString('ascii', 12, 16);
      if (t === 'VP8X') return { w: 1 + buf.readUIntLE(24, 3), h: 1 + buf.readUIntLE(27, 3) };
      if (t === 'VP8 ') return { w: buf.readUInt16LE(26) & 0x3fff, h: buf.readUInt16LE(28) & 0x3fff };
      if (t === 'VP8L') {
        const b = buf.readUInt32LE(21);
        return { w: (b & 0x3fff) + 1, h: ((b >> 14) & 0x3fff) + 1 };
      }
    }
    if (buf.toString('ascii', 0, 3) === 'GIF') {
      return { w: buf.readUInt16LE(6), h: buf.readUInt16LE(8) };
    }
  } catch (e) { /* 读不出尺寸就交给网页自己判断 */ }
  return { w: 0, h: 0 };
}

const files = fs.existsSync(SRC)
  ? fs.readdirSync(SRC).filter(f => EXT.test(f) && !f.startsWith('.'))
  : [];

const cards = files.map(file => {
  const name = file.replace(EXT, '');
  // 文件名格式：2026-12-16-标题.png
  const m = name.match(/^(\d{4}-\d{2}-\d{2})[-_ ]*(.*)$/);
  return {
    file,
    title: (m ? m[2] : name).trim(),
    date: m ? m[1] : '',
    ...size(fs.readFileSync(path.join(SRC, file))),
  };
});

// 新的在前，没有日期的放最后
cards.sort((a, b) => (b.date || '').localeCompare(a.date || '') || a.file.localeCompare(b.file));

fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });
fs.copyFileSync('index.html', path.join(OUT, 'index.html'));
for (const f of ['favicon-32.png', 'apple-touch-icon.png', 'icon.svg']) if (fs.existsSync(f)) fs.copyFileSync(f, path.join(OUT, f));
if (fs.existsSync(SRC)) fs.cpSync(SRC, path.join(OUT, SRC), { recursive: true });
if (fs.existsSync('fonts')) fs.cpSync('fonts', path.join(OUT, 'fonts'), { recursive: true });
fs.writeFileSync(path.join(OUT, 'cards.json'), JSON.stringify(cards, null, 1));

console.log(`完成：${cards.length} 张卡片 → ${OUT}/`);
