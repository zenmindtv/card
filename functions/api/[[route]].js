// card 的后台（Cloudflare Pages Functions + KV）：网页上粘贴的卡片图片存在 KV「card-images」（绑定名 CARDS）。
//   GET    /api/cards          所有人可看：上传过的卡片清单（GitHub cards/ 文件夹里的卡片仍由 cards.json 提供）
//   GET    /api/cards/:id      所有人可看：卡片图片
//   POST   /api/cards          要口令：上传一张 {image: data:URL, title, w, h}
//   PATCH  /api/cards/:id      要口令：改标题 {title}
//   DELETE /api/cards/:id      要口令：删除
//   POST   /api/auth           要口令：只检查口令对不对
// 口令在 Cloudflare 项目 card 的环境变量 CARD_KEY（加密）。

const MAX = 8 * 1024 * 1024; // 一张最大 8MB

function json(data, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });
}
async function same(a, b) {
  const enc = new TextEncoder();
  const [x, y] = await Promise.all([a, b].map(s => crypto.subtle.digest('SHA-256', enc.encode(String(s || '')))));
  const u = new Uint8Array(x), v = new Uint8Array(y);
  let d = 0; for (let i = 0; i < u.length; i++) d |= u[i] ^ v[i];
  return d === 0;
}
async function authed(request, env) {
  const key = (request.headers.get('authorization') || '').replace(/^Bearer\s+/i, '');
  return !!env.CARD_KEY && !!key && await same(key, env.CARD_KEY);
}
const cleanTitle = t => String(t || '').replace(/[\u0000-\u001f]/g, '').trim().slice(0, 60);

export async function onRequest({ request, env, params }) {
  const [what, id] = [].concat(params.route || []);
  const m = request.method;
  if (!env.CARDS) return json({ error: 'KV 没有绑定' }, 500);

  if (what === 'cards' && !id && m === 'GET') {
    const out = []; let cursor;
    do {
      const r = await env.CARDS.list({ prefix: 'c:', cursor });
      r.keys.forEach(k => out.push({ id: k.name.slice(2), ...(k.metadata || {}) }));
      cursor = r.list_complete ? null : r.cursor;
    } while (cursor);
    out.sort((a, b) => (b.t || 0) - (a.t || 0));
    return json({ cards: out });
  }
  if (what === 'cards' && id && m === 'GET') {
    const r = await env.CARDS.getWithMetadata('c:' + id, { type: 'arrayBuffer' });
    if (!r.value) return new Response('not found', { status: 404 });
    return new Response(r.value, { headers: { 'content-type': (r.metadata && r.metadata.type) || 'image/webp', 'cache-control': 'public, max-age=31536000, immutable' } });
  }

  if (m === 'GET') return json({ error: 'not found' }, 404);
  if (!(await authed(request, env))) return json({ error: '口令不对' }, 401);
  if (what === 'auth' && m === 'POST') return json({ ok: true });

  if (what === 'cards' && !id && m === 'POST') {
    let d; try { d = await request.json(); } catch { return json({ error: '格式不对' }, 400); }
    const mm = /^data:(image\/(?:png|jpeg|webp|gif));base64,(.+)$/.exec(String(d.image || ''));
    if (!mm) return json({ error: '不是图片' }, 400);
    const bin = Uint8Array.from(atob(mm[2]), c => c.charCodeAt(0));
    if (bin.length > MAX) return json({ error: '图片太大（超过 8MB）' }, 400);
    const now = Date.now(), cid = now.toString(36) + Math.random().toString(36).slice(2, 6);
    const meta = { t: now, title: cleanTitle(d.title), w: Math.round(+d.w || 0), h: Math.round(+d.h || 0), type: mm[1], size: bin.length };
    await env.CARDS.put('c:' + cid, bin, { metadata: meta });
    return json({ card: { id: cid, ...meta } });
  }
  if (what === 'cards' && id && m === 'PATCH') {
    const r = await env.CARDS.getWithMetadata('c:' + id, { type: 'arrayBuffer' });
    if (!r.value) return json({ error: '找不到这张' }, 404);
    let d; try { d = await request.json(); } catch { d = {}; }
    const meta = { ...(r.metadata || {}), title: cleanTitle(d.title) };
    await env.CARDS.put('c:' + id, r.value, { metadata: meta });
    return json({ card: { id, ...meta } });
  }
  if (what === 'cards' && id && m === 'DELETE') {
    await env.CARDS.delete('c:' + id);
    return json({ ok: true });
  }
  return json({ error: 'not found' }, 404);
}
