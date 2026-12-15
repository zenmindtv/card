# card V5.0

文字卡片 + 照片拼贴的静态网站，发布在 https://card.zenmind.club 。

把文字和照片摆在一张纸上：左栏「文字排布 / 照片排布」，右栏「纸张 / 打字机」。纸张、字体、打字机、界面都来自「写信 Letter」（letter.zenmind.club），V4 的 12 款卡片主题、5 款纹理纸、8 种照片边框、晾照片、背景照片、字号自动、署名都保留。V4 的小红书版已独立为 xhs.zenmind.club。

没有构建步骤：整个文件夹原样上传到 Cloudflare Pages 就能用。本地用 file:// 打开也能做，但导出图片时字体可能嵌不进去，部署到网站上就正常。

- 使用说明：`guide.html`（顶栏「使用说明」按钮，新窗口打开）
- 规矩：`DESIGN.md`
- 卡片存在浏览器 localStorage（`card.v5.docs`），照片存在 IndexedDB（`card-photos`），不上传。

## 文件

| 文件 | 作用 |
| --- | --- |
| `index.html` | 界面和样式；`#paper-css` 是纸面排版样式，导出图片时整段带走 |
| `app.js` | 纸张、尺寸、字体、Markdown、分页、字号自动、卡片夹、保存文件夹、V4 搬家 |
| `layer.js` | 照片层：自由拼贴 / 晾照片、文字贴、背景照片、拖动旋转缩放、撤销 |
| `export.js` | PNG（高清 / 标准 / 长图）、PDF、打印、Markdown、复制图片 |
| `photos.js` | 照片库（IndexedDB），读入时缩到长边 1600px |
| `card-themes.js` | V4 的 12 款卡片主题（整幅画在纸上） |
| `card-tex.js` | V4 照片拼贴的 5 款纹理纸 |
| `photo-frames.js` | 8 种照片边框的画法 |
| `card-md.js` | 文字贴里的 Markdown（画在画布上） |
| `textures.js` `decor.js` `heads.js` `sound.js` | 纸张材质、装饰、打字机字头、打字声（同 Letter） |
| `vendor/marked.min.js` | Markdown 解析（marked，MIT） |
| `fonts/` | 字体（同 Letter），授权见 `fonts/OFL-*.txt` |
| `_headers` | Cloudflare Pages 缓存设置 |

## 字体授权

思源宋体 / 思源黑体、霞鹜文楷、霞鹜漫黑、昭源甜圆、站酷快乐体、龙藏体、马善政毛笔楷书、志莽行书、Caveat、Lora、Crimson Text、Anonymous Pro、EB Garamond、Playfair Display 为 SIL Open Font License；Special Elite 为 Apache License 2.0；悠哉字体、小赖字体同为 OFL。Kami / Mole / Kaku / Pake / MiaoYan 配色来自 tw93/kami（MIT）。
