/* 写信 · Letter —— 打字机导轨与字头（按艺术家与世界各地风格画） */
'use strict';
(function () {
  // 字头画布 100×50：撞针尖在 (50,0)，导轨中线在 y=30
  const PIN_OLD = (c1 = '#6d6a62', c2 = '#c9c5ba') => `<rect x='48.6' y='2' width='2.8' height='16' rx='1' fill='url(#pin)'/><rect x='45.5' y='0' width='9' height='3' rx='1' fill='${c1}'/><defs><linearGradient id='pin' x1='0' x2='1'><stop offset='0' stop-color='${c1}'/><stop offset='.5' stop-color='${c2}'/><stop offset='1' stop-color='${c1}'/></linearGradient></defs>`;
  const tube = (id, a, b, c) => `<defs><linearGradient id='${id}' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='${a}'/><stop offset='.35' stop-color='${b}'/><stop offset='1' stop-color='${c}'/></linearGradient></defs>`;

  const HEADS = {
    stone: {
      n: '石器时代', artist: '树枝当导轨，绑一块打制石',
      rail: `<defs><linearGradient id='sgr' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='#3b2a1a'/><stop offset='.3' stop-color='#8a6a45'/><stop offset='1' stop-color='#2e2114'/></linearGradient><pattern id='sgp' width='90' height='14' patternUnits='userSpaceOnUse' y='23'><path d='M0 5c10 1 20-1 30 0s22 2 34 0s18 1 26 0M0 10c14-1 26 1 40 0s28-1 50 1' stroke='#2a1d10' stroke-width='.7' fill='none' opacity='.7'/><ellipse cx='22' cy='7' rx='3' ry='2' fill='#2a1d10' opacity='.6'/><ellipse cx='22' cy='7' rx='1.4' ry='.9' fill='#a6845a'/><path d='M62 -1l2 16M65.5 -1l2 16M69 -1l2 16' stroke='#c9b48a' stroke-width='1.8'/><path d='M62 -1l2 16M65.5 -1l2 16M69 -1l2 16' stroke='#6f5a3a' stroke-width='.5'/></pattern></defs><rect y='23' width='100%' height='14' rx='7' fill='url(#sgr)'/><rect y='23' width='100%' height='14' fill='url(#sgp)'/>`,
      pin: ['#4a3420', '#b59a74'], head: `<defs><linearGradient id='stg' x1='0' y1='0' x2='.3' y2='1'><stop offset='0' stop-color='#aaa290'/><stop offset='.5' stop-color='#7d7465'/><stop offset='1' stop-color='#4f483d'/></linearGradient></defs><path d='M15 31L19 21L30 15L47 12.5L63 15L77 18L86 26L84 37L74 44L55 46.5L34 45L21 40Z' fill='url(#stg)' stroke='#3e382f' stroke-width='1.4' stroke-linejoin='round'/><path d='M30 15L34 26L47 12.5Z' fill='#cbc2ad' opacity='.5'/><path d='M55 28L63 15L77 18Z' fill='#c2b9a4' opacity='.4'/><path d='M21 40L34 26L34 45Z' fill='#3e382f' opacity='.25'/><g fill='none' stroke='#3e382f' stroke-width='.6' opacity='.6'><path d='M30 15L34 26L47 12.5M34 26L21 40M34 26L55 28L63 15M55 28L77 18M55 28L74 44M47 12.5L55 28M86 26L74 44'/></g><g stroke='#6e4524' stroke-width='3.2' stroke-linecap='round' fill='none'><path d='M41.5 13.5L39.5 46M58.5 13.5L60.5 46.5'/></g><g stroke='#b07c46' stroke-width='1' fill='none' opacity='.75'><path d='M40 18l3 1.6M39.8 24l3 1.6M39.6 30l3 1.6M39.4 36l3 1.6M39.2 42l3 1.6M57.5 18l3 1.6M57.8 24l3 1.6M58.1 30l3 1.6M58.4 36l3 1.6M58.7 42l3 1.6'/></g><g fill='#a8432a' opacity='.85'><circle cx='26' cy='29' r='1.7'/><circle cx='29.5' cy='34.5' r='1.3'/><circle cx='24' cy='35' r='1'/></g><path d='M70 25l4 7M73.5 24l3.5 7M77 25l2.5 5' stroke='#a8432a' stroke-width='1.4' stroke-linecap='round' opacity='.8'/>`,
    },

    vangogh: {
      n: '梵高', artist: '星夜的漩涡与向日葵黄',
      rail: `<defs><pattern id='vgp' width='64' height='14' patternUnits='userSpaceOnUse' y='23'><rect width='64' height='14' fill='#1c3570'/><g fill='none' stroke-linecap='round' stroke-width='1.6'><path d='M2 9c6-6 14-6 18 0s12 5 16-1' stroke='#5b8fd6'/><path d='M30 4c5 3 10 3 14-1s10-3 14 2' stroke='#f2c84b'/><path d='M4 3c4 1 8 1 11-1' stroke='#9fc3ef'/><path d='M40 11c4-2 9-2 13 1' stroke='#e9a93a'/><path d='M56 8c2-3 5-3 7 0' stroke='#cfe0f7'/></g></pattern></defs><rect y='23' width='100%' height='14' fill='url(#vgp)'/><rect y='23' width='100%' height='14' fill='none' stroke='#0f1f45' stroke-width='1'/>`,
      pin: ['#3a3220', '#f2c84b'], head: `<ellipse cx='50' cy='30' rx='36' ry='15' fill='#162c63' stroke='#f2c84b' stroke-width='1.5'/><g class='spin' style='transform-origin:50px 30px'><path d='M50 30m-2 0a2 2 0 1 1 4 0a5 5 0 1 1-10 0a8 8 0 1 1 16 0a11 11 0 1 1-22 0' fill='none' stroke='#f5d35e' stroke-width='1.8' stroke-linecap='round'/></g><g fill='#f8e27a'><circle cx='24' cy='26' r='1.6'/><circle cx='77' cy='25' r='2'/><circle cx='72' cy='36' r='1.2'/><circle cx='28' cy='36' r='1.1'/></g><g stroke='#9fc3ef' stroke-width='1' fill='none' stroke-linecap='round'><path d='M18 31c3-2 5-2 7 0'/><path d='M75 30c3 2 5 2 7 0'/></g>`,
    },

    monet: {
      n: '莫奈', artist: '睡莲池的柔光笔触',
      rail: `<defs><linearGradient id='mng' x1='0' x2='1'><stop offset='0' stop-color='#b9b3d8'/><stop offset='.35' stop-color='#9cc7c0'/><stop offset='.7' stop-color='#d7c3d9'/><stop offset='1' stop-color='#a9c9b5'/></linearGradient><pattern id='mnp' width='46' height='14' patternUnits='userSpaceOnUse' y='23'><g opacity='.55'><ellipse cx='6' cy='5' rx='5' ry='1.6' fill='#fff'/><ellipse cx='20' cy='10' rx='6' ry='1.8' fill='#e6a7b8'/><ellipse cx='34' cy='4' rx='4' ry='1.5' fill='#6f9e78'/><ellipse cx='40' cy='11' rx='5' ry='1.5' fill='#f4e9c9'/><ellipse cx='13' cy='12' rx='3' ry='1.2' fill='#7d77b5'/></g></pattern></defs><rect y='23' width='100%' height='14' rx='7' fill='url(#mng)'/><rect y='23' width='100%' height='14' fill='url(#mnp)'/>`,
      pin: ['#6f7c6a', '#e8efe2'], head: `<path d='M50 30m-34 0a34 15 0 1 0 68 0a34 15 0 1 0-68 0z' fill='#6f9e78'/><path d='M50 30L84 27a34 15 0 0 0-6-6z' fill='#9cc7c0'/><ellipse cx='50' cy='30' rx='34' ry='15' fill='none' stroke='#4e7a58' stroke-width='1'/><g fill='#f2c6d2' stroke='#d98aa2' stroke-width='.6'><path d='M50 31c-3-6-2-11 0-13c2 2 3 7 0 13z'/><path d='M50 31c-7-3-9-8-9-10c3 0 7 3 9 10z'/><path d='M50 31c7-3 9-8 9-10c-3 0-7 3-9 10z'/><path d='M50 32c-9 0-13-3-14-5c4-1 9 1 14 5z'/><path d='M50 32c9 0 13-3 14-5c-4-1-9 1-14 5z'/></g><circle cx='50' cy='29' r='2' fill='#f4d36a'/>`,
    },

    caravaggio: {
      n: '卡拉瓦乔', artist: '明暗对照，一束雪白的硬光',
      rail: `<defs><linearGradient id='cvg' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='#0b0908'/><stop offset='.22' stop-color='#d8a94e'/><stop offset='.34' stop-color='#5a3d18'/><stop offset='1' stop-color='#050404'/></linearGradient><linearGradient id='cvx' x1='0' x2='1'><stop offset='0' stop-color='#000' stop-opacity='.85'/><stop offset='.45' stop-color='#000' stop-opacity='0'/><stop offset='1' stop-color='#000' stop-opacity='.7'/></linearGradient></defs><rect y='23' width='100%' height='14' fill='url(#cvg)'/><rect y='23' width='100%' height='14' fill='url(#cvx)'/>`,
      pin: ['#3a2a12', '#e8c06a'], head: `<defs><radialGradient id='cvh' cx='.3' cy='.25' r='.9'><stop offset='0' stop-color='#d0533e'/><stop offset='.35' stop-color='#7a1712'/><stop offset='1' stop-color='#1a0403'/></radialGradient></defs><rect x='12' y='15' width='76' height='30' rx='9' fill='url(#cvh)' stroke='#c9993f' stroke-width='1.6'/><rect x='15' y='18' width='70' height='24' rx='7' fill='none' stroke='#8a6524' stroke-width='.6'/><path d='M20 19c10-2 22-2 30 0' stroke='#ffe6b0' stroke-width='1.6' stroke-linecap='round' opacity='.75' fill='none'/><circle cx='50' cy='31' r='4.2' fill='#c9993f'/><circle cx='49' cy='30' r='1.4' fill='#fff2cf'/><rect x='32' y='15.6' width='36' height='3.4' rx='1.7' fill='url(#cvl)'/><defs><radialGradient id='cvl'><stop offset='0' stop-color='#fff7dc'/><stop offset='.6' stop-color='#f2c86a'/><stop offset='1' stop-color='#a8741f'/></radialGradient></defs>`,
      light: { c: '255,244,222', a: .42, s: '12,8,4', sa: .22, e: 2 },
    },

    /* ---------- 用光大师：字头上开一盏灯，约 120° 照着正在写的地方 ---------- */
    rembrandt: {
      n: '伦勃朗', artist: '褐暗里的一盏暖灯',
      rail: `<defs><linearGradient id='rbg' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='#140d07'/><stop offset='.25' stop-color='#9a6a2a'/><stop offset='.4' stop-color='#3d2711'/><stop offset='1' stop-color='#0c0804'/></linearGradient><pattern id='rbp' width='38' height='14' patternUnits='userSpaceOnUse' y='23'><g fill='#e0b25a' opacity='.55'><ellipse cx='6' cy='4.5' rx='2.4' ry='.8'/><ellipse cx='22' cy='5.5' rx='1.6' ry='.6'/><ellipse cx='31' cy='4' rx='1' ry='.5'/></g></pattern></defs><rect y='23' width='100%' height='14' fill='url(#rbg)'/><rect y='23' width='100%' height='14' fill='url(#rbp)'/>`,
      pin: ['#3a2410', '#e0b25a'], head: `<defs><radialGradient id='rbh' cx='.5' cy='.12' r='.95'><stop offset='0' stop-color='#b07a32'/><stop offset='.35' stop-color='#4a2c12'/><stop offset='1' stop-color='#120a04'/></radialGradient><radialGradient id='rbl'><stop offset='0' stop-color='#fff6d6'/><stop offset='.6' stop-color='#f3c766'/><stop offset='1' stop-color='#b07a2a'/></radialGradient></defs><rect x='13' y='16' width='74' height='29' rx='11' fill='url(#rbh)' stroke='#c79a45' stroke-width='1.4'/><rect x='31' y='15.4' width='38' height='3.8' rx='1.9' fill='url(#rbl)'/><ellipse cx='68' cy='33' rx='8' ry='8.6' fill='#1a1008' stroke='#a37a35' stroke-width='.9'/><ellipse cx='69' cy='35' rx='3.7' ry='4.6' fill='#d9a865'/><path d='M66.6 34.4c.8-.5 1.6-.5 2.2 0M70.2 34.2c.7-.4 1.3-.4 1.8 0' stroke='#5a3415' stroke-width='.6' fill='none'/><path d='M61.5 31.8c2-4.6 11-5.6 14-1.2c-4 1.4-9.5 2.2-14 1.2z' fill='#0d0804'/><path d='M19 36.5c2-3 3-3 3 0s1 2 3 0s2-2 3 0s2 1 4-1M34 35.5l1 2' stroke='#c79a45' stroke-width='.8' fill='none' stroke-linecap='round'/>`,
      light: { c: '255,176,88', a: .36, s: '24,12,4', sa: .14, e: 10 },
    },
    davinci: {
      n: '达芬奇', artist: '蒙娜丽莎的微笑与烟雾般的柔光',
      rail: `<defs><linearGradient id='dvg' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='#ecdcb6'/><stop offset='1' stop-color='#c8ad7e'/></linearGradient><pattern id='dvp' width='64' height='14' patternUnits='userSpaceOnUse' y='23'><circle cx='14' cy='7' r='5' fill='none' stroke='#7a5530' stroke-width='.6'/><rect x='9.5' y='2.5' width='9' height='9' fill='none' stroke='#7a5530' stroke-width='.5'/><path d='M9 7h10M14 2v10' stroke='#7a5530' stroke-width='.4'/><path d='M30 5c3 0 4 1 6 0s3-1 5 0M30 9c2 0 5 1 7 0s4-1 6 0' stroke='#6b4a28' stroke-width='.6' fill='none'/><circle cx='54' cy='7' r='3.2' fill='none' stroke='#7a5530' stroke-width='.6'/><path d='M54 3.8v-1.2M54 11.4v-1.2M50.8 7h-1.2M58.4 7h-1.2M51.7 4.7l-.8-.8M56.3 9.3l.8.8M56.3 4.7l.8-.8M51.7 9.3l-.8.8' stroke='#7a5530' stroke-width='.6'/></pattern></defs><rect y='23' width='100%' height='14' fill='url(#dvg)'/><rect y='23' width='100%' height='14' fill='url(#dvp)'/>`,
      pin: ['#5a3c16', '#e2c48a'], head: `<defs><radialGradient id='dvh' cx='.5' cy='.45' r='.65'><stop offset='0' stop-color='#77825a'/><stop offset='.7' stop-color='#3b4129'/><stop offset='1' stop-color='#1f2214'/></radialGradient><linearGradient id='dvf' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='#d9ae60'/><stop offset='1' stop-color='#7d5622'/></linearGradient><radialGradient id='dvs' cx='.45' cy='.35' r='.7'><stop offset='0' stop-color='#f3d39e'/><stop offset='1' stop-color='#b88a4e'/></radialGradient></defs><rect x='14' y='14' width='72' height='32' rx='5' fill='url(#dvf)' stroke='#5a3c16' stroke-width='1'/><rect x='18' y='17' width='64' height='26' rx='3' fill='url(#dvh)'/><path d='M18 29c6-2 10 1 15-1M67 27c5 1 9-1 15 1' stroke='#9fb5ad' stroke-width='1' fill='none' opacity='.8'/><path d='M20 35c4-1 7 1 11 0M70 33c4 2 7 0 10 1' stroke='#a8956a' stroke-width='.8' fill='none'/><path d='M40.5 43C39.5 31 42 21.5 50 19.5C58 21.5 60.5 31 59.5 43Z' fill='#1e150c'/><path d='M37.5 43C39.5 37.5 44.5 35.2 50 35.6C55.5 35.2 60.5 37.5 62.5 43Z' fill='#2b2a1a'/><path d='M45.4 36.2q4.6 3.6 9.2 0q-1.2-1.4-4.6-1.4t-4.6 1.4z' fill='#d9b07a'/><ellipse cx='50' cy='28.4' rx='5.3' ry='6.7' fill='url(#dvs)'/><path d='M47 27.1h1.8M51.2 27.1h1.8' stroke='#4a2e18' stroke-width='.7' stroke-linecap='round'/><path d='M50 27.6l-.4 2.6h.9' stroke='#a8743f' stroke-width='.4' fill='none'/><path d='M47.7 32.1q2.3 1.1 4.6 0' stroke='#7a4a2a' stroke-width='.6' fill='none' stroke-linecap='round'/><path d='M43.5 22q6.5-4 13 0' stroke='#3a3020' stroke-width='.5' fill='none' opacity='.6'/><path d='M43 41.6c3.4-1.4 7.4-1.4 12.4-.4' stroke='#e2bf8a' stroke-width='1.7' stroke-linecap='round'/>`,
      light: { c: '214,228,196', a: .36, s: '36,42,30', sa: .1, e: 24 },
    },
    vermeer: {
      n: '维米尔', artist: '窗边清冷的日光、群青头巾与珍珠',
      rail: `<defs><pattern id='vmp' width='14' height='14' patternUnits='userSpaceOnUse' y='23'><rect width='14' height='14' fill='#ece6d6'/><path d='M7 0L14 7L7 14L0 7Z' fill='#2a2620'/></pattern></defs><rect y='23' width='100%' height='14' fill='url(#vmp)'/><rect y='23' width='100%' height='2' fill='#24408e'/><rect y='35' width='100%' height='2' fill='#e0b53e'/>`,
      pin: ['#24408e', '#e9e3d0'], head: `<defs><radialGradient id='vmh' cx='.25' cy='.25' r='.95'><stop offset='0' stop-color='#45443c'/><stop offset='1' stop-color='#0f0f0d'/></radialGradient><radialGradient id='vmr' cx='.35' cy='.3' r='.7'><stop offset='0' stop-color='#ffffff'/><stop offset='.35' stop-color='#d9dbe0'/><stop offset='1' stop-color='#6e727c'/></radialGradient></defs><rect x='12' y='15' width='76' height='30' rx='13' fill='url(#vmh)' stroke='#c9a54a' stroke-width='1'/><path d='M12 27Q12 15 25 15H75Q88 15 88 27Z' fill='#2b4ea8'/><path d='M28 18q22-5 44 0' stroke='#8fa9ea' stroke-width='1.3' fill='none' opacity='.7'/><path d='M12.5 27H87.5' stroke='#e2b84a' stroke-width='3'/><path d='M72 28q4.5 8 2 16' stroke='#d9a83a' stroke-width='3.2' fill='none' stroke-linecap='round'/><circle cx='42' cy='36' r='4.4' fill='url(#vmr)'/><circle cx='40.6' cy='34.5' r='1.1' fill='#fff'/><path d='M17 21l6-3.5' stroke='#fff' stroke-width='1' opacity='.55' stroke-linecap='round'/>`,
      light: { c: '178,212,255', a: .48, s: '26,38,68', sa: .17, e: 2 },
    },
    latour: {
      n: '拉图尔', artist: '一支蜡烛照亮的静夜',
      rail: `<defs><linearGradient id='ltg' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='#1a0805'/><stop offset='.3' stop-color='#8a2c12'/><stop offset='.45' stop-color='#3a1006'/><stop offset='1' stop-color='#0a0302'/></linearGradient><linearGradient id='ltx' x1='0' x2='1'><stop offset='0' stop-color='#000' stop-opacity='.7'/><stop offset='.5' stop-color='#000' stop-opacity='0'/><stop offset='1' stop-color='#000' stop-opacity='.7'/></linearGradient></defs><rect y='23' width='100%' height='14' fill='url(#ltg)'/><rect y='23' width='100%' height='14' fill='url(#ltx)'/>`,
      pin: ['#3a1006', '#e88a3a'], head: `<defs><radialGradient id='lth' cx='.3' cy='.15' r='.95'><stop offset='0' stop-color='#b84a1c'/><stop offset='.4' stop-color='#4a1709'/><stop offset='1' stop-color='#0c0403'/></radialGradient><radialGradient id='ltf' cx='.5' cy='.7' r='.6'><stop offset='0' stop-color='#fffbe0'/><stop offset='.4' stop-color='#ffd25a'/><stop offset='1' stop-color='#e2561c'/></radialGradient></defs><rect x='13' y='17' width='74' height='28' rx='12' fill='url(#lth)' stroke='#7a2a10' stroke-width='1.2'/><path d='M20 24q8-6 22 0' stroke='#e88a3a' stroke-width='1.2' fill='none' opacity='.55'/><rect x='60' y='22' width='19' height='18' rx='1.5' fill='#1a0a06' stroke='#c08a3a' stroke-width='1'/><ellipse cx='69.5' cy='31' rx='1.5' ry='3' fill='#ffcf6a' opacity='.8'/><ellipse cx='36' cy='18.6' rx='6.5' ry='1.7' fill='#6b4a22'/><rect x='33.5' y='8.5' width='5' height='10' rx='1' fill='#efe3c4' stroke='#b9a67a' stroke-width='.5'/><path d='M36 8.5V6.6' stroke='#222' stroke-width='.6'/><circle cx='36' cy='3' r='6' fill='#ffcf6a' opacity='.2'/><path class='flame' d='M36 7C33.6 4.6 34.6 1 36 -2C37.4 1 38.4 4.6 36 7Z' fill='url(#ltf)'/>`,
      light: { c: '255,146,56', a: .4, s: '24,6,2', sa: .19, e: 2, ox: -14, flick: true },
    },

    duchamp: {
      n: '杜尚', artist: '现成品：凳子上的自行车轮',
      rail: `<defs><pattern id='dcp' width='12' height='12' patternUnits='userSpaceOnUse' y='25'><rect width='6' height='6' fill='#1b1b1b'/><rect x='6' y='6' width='6' height='6' fill='#1b1b1b'/><rect x='6' width='6' height='6' fill='#f4f1ea'/><rect y='6' width='6' height='6' fill='#f4f1ea'/></pattern></defs><rect y='23' width='100%' height='14' fill='#f4f1ea' stroke='#1b1b1b' stroke-width='1'/><rect y='26' width='100%' height='8' fill='url(#dcp)' opacity='.9'/>`,
      pin: null, head: `<rect x='48.8' y='0' width='2.4' height='8' fill='#1b1b1b'/><g class='spin' style='transform-origin:50px 21px'><circle cx='50' cy='21' r='15' fill='none' stroke='#1b1b1b' stroke-width='2.4'/><circle cx='50' cy='21' r='13' fill='none' stroke='#8a8a8a' stroke-width='.8'/>${Array.from({ length: 18 }, (_, i) => { const a = i / 18 * Math.PI * 2; return `<line x1='50' y1='21' x2='${(50 + Math.cos(a) * 13).toFixed(1)}' y2='${(21 + Math.sin(a) * 13).toFixed(1)}' stroke='#3a3a3a' stroke-width='.5'/>`; }).join('')}<circle cx='50' cy='21' r='2.2' fill='#1b1b1b'/></g><path d='M50 23L46 36M50 23L54 36' stroke='#1b1b1b' stroke-width='1.6'/><rect x='30' y='35' width='40' height='5' rx='1.5' fill='#f4f1ea' stroke='#1b1b1b' stroke-width='1.2'/><path d='M34 40L32 49M66 40L68 49M44 40v9M56 40v9' stroke='#1b1b1b' stroke-width='1.3'/>`,
      pinTop: 0,
    },

    huizong: {
      n: '宋徽宗', artist: '瘦金体的笔锋与汝窑天青',
      rail: `<defs><pattern id='hzp' width='70' height='14' patternUnits='userSpaceOnUse' y='23'><path d='M0 7H70' stroke='#2a2723' stroke-width='1.1'/><path d='M8 7c2-3 4-3 5 0M13 7l1.5 2' stroke='#2a2723' stroke-width='1.3' fill='none' stroke-linecap='round'/><path d='M38 7c1.5 2.5 3.5 3 5 1M43 8l2-3' stroke='#2a2723' stroke-width='1' fill='none' stroke-linecap='round'/><circle cx='60' cy='7' r='1.3' fill='#2a2723'/></pattern><linearGradient id='hzg' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='#d7e6e0'/><stop offset='1' stop-color='#a6c2ba'/></linearGradient></defs><rect y='24' width='100%' height='12' rx='6' fill='url(#hzg)' opacity='.65'/><rect y='23' width='100%' height='14' fill='url(#hzp)'/>`,
      pin: ['#4b4a44', '#e6ece8'], head: `<defs><radialGradient id='hzh' cx='.4' cy='.3' r='.8'><stop offset='0' stop-color='#d9e8e3'/><stop offset='.6' stop-color='#a9c5bd'/><stop offset='1' stop-color='#86a69d'/></radialGradient></defs><rect x='16' y='16' width='68' height='28' rx='14' fill='url(#hzh)' stroke='#7f9b93' stroke-width='.8'/><g stroke='#6d8a82' stroke-width='.4' fill='none' opacity='.7'><path d='M22 24l7 3 4-4 6 5M30 37l5-4 6 2 3-3M58 22l4 4 6-2 5 4M62 38l4-5 7 1'/></g><rect x='44' y='24' width='12' height='12' rx='1' fill='#b8342b'/><path d='M46.5 27h7M50 27v7M47 30.5h6M47.5 34h5' stroke='#f6e8dc' stroke-width='1' stroke-linecap='round'/>`,
    },

    picasso: {
      n: '毕加索', artist: '立体主义的碎面',
      rail: `<defs><pattern id='psp' width='90' height='14' patternUnits='userSpaceOnUse' y='23'><path d='M0 0H26L20 14H0Z' fill='#c9873b'/><path d='M26 0H48L52 14H20Z' fill='#2f5d8a'/><path d='M48 0H70L64 14H52Z' fill='#d9a6a0'/><path d='M70 0H90V14H64Z' fill='#e7dcc4'/><path d='M26 0L20 14M48 0L52 14M70 0L64 14M0 7H12M58 4l8 6' stroke='#1b1b1b' stroke-width='1.3' fill='none'/></pattern></defs><rect y='23' width='100%' height='14' fill='url(#psp)' stroke='#1b1b1b' stroke-width='1.2'/>`,
      pin: ['#1b1b1b', '#888'], head: `<path d='M16 18L50 14L84 20L80 42L44 46L20 40Z' fill='#e7dcc4' stroke='#1b1b1b' stroke-width='1.6' stroke-linejoin='round'/><path d='M50 14L56 46L44 46Z' fill='#d9a6a0' stroke='#1b1b1b' stroke-width='1.2'/><path d='M16 18L36 24L20 40Z' fill='#2f5d8a' stroke='#1b1b1b' stroke-width='1.2'/><path d='M84 20L66 26L80 42Z' fill='#c9873b' stroke='#1b1b1b' stroke-width='1.2'/><path d='M27 27c4-3 8-3 11 0c-3 3-7 3-11 0z' fill='#fff' stroke='#1b1b1b'/><circle cx='32.5' cy='27' r='1.6' fill='#1b1b1b'/><path d='M62 30l9-3l-2 6z' fill='#fff' stroke='#1b1b1b'/><circle cx='67' cy='29.5' r='1.3' fill='#1b1b1b'/><path d='M44 40c3 1.5 6 1.5 9 0' stroke='#b8342b' stroke-width='1.6' fill='none'/>`,
    },

    mondrian: {
      n: '蒙德里安', artist: '红黄蓝与黑色网格',
      rail: `<defs><pattern id='mdp' width='120' height='14' patternUnits='userSpaceOnUse' y='23'><rect width='120' height='14' fill='#f4f1e8'/><rect x='8' width='22' height='14' fill='#c8321f'/><rect x='58' width='12' height='14' fill='#f1c632'/><rect x='92' width='16' height='14' fill='#1e4c9c'/><path d='M8 0v14M30 0v14M58 0v14M70 0v14M92 0v14M108 0v14' stroke='#111' stroke-width='2.2'/></pattern></defs><rect y='23' width='100%' height='14' fill='url(#mdp)'/><path d='M0 23H10000M0 37H10000' stroke='#111' stroke-width='2.2'/>`,
      pin: ['#111', '#777'], head: `<rect x='14' y='15' width='72' height='30' fill='#f4f1e8' stroke='#111' stroke-width='2.4'/><rect x='14' y='15' width='26' height='18' fill='#c8321f'/><rect x='66' y='33' width='20' height='12' fill='#1e4c9c'/><rect x='40' y='33' width='12' height='12' fill='#f1c632'/><path d='M40 15v30M14 33h72M66 33v12M52 33v12' stroke='#111' stroke-width='2.4'/><rect x='14' y='15' width='72' height='30' fill='none' stroke='#111' stroke-width='2.4'/>`,
    },
    /* ---------- 世界各地 ---------- */
    ukiyoe: {
      n: '浮世绘·浪', artist: '木版画的大浪、浪爪与白沫',
      rail: `<defs><pattern id='ukp' width='36' height='14' patternUnits='userSpaceOnUse' y='23'><rect width='36' height='14' fill='#1f3f6e'/><path d='M0 11c6-1 9-6 14-7c4-1 7 2 6 4c-1 1-3 1-3-1' fill='none' stroke='#f1ead8' stroke-width='1.3' stroke-linecap='round'/><path d='M18 13c5-1 8-4 12-5c3 0 5 1 6 3' fill='none' stroke='#8fb0cf' stroke-width='1' stroke-linecap='round'/><circle cx='24' cy='4' r='.9' fill='#f1ead8'/><circle cx='28' cy='3' r='.7' fill='#f1ead8'/><circle cx='9' cy='3' r='.6' fill='#f1ead8'/></pattern></defs><rect y='23' width='100%' height='14' fill='url(#ukp)'/><rect y='23' width='100%' height='1.4' fill='#0f2444'/><rect y='35.6' width='100%' height='1.4' fill='#0f2444'/>`,
      pin: ['#2b2a28', '#e7dcc2'], head: `<rect x='12' y='15' width='76' height='30' rx='4' fill='#efe5cc' stroke='#2b2a28' stroke-width='1.4'/><path d='M13 44C20 30 30 22 42 21C56 20 64 28 60 34C57 38 51 36 52 32C53 29 57 29 58 31' fill='#1f3f6e' stroke='#0f2444' stroke-width='1.2'/><path d='M13 44C24 36 36 34 46 38C56 42 70 40 87 30L87 44Z' fill='#2f5f93' stroke='#0f2444' stroke-width='1'/><path d='M40 22c-2-3 0-6 3-6M46 21c-1-3 1-5 4-5M52 22c0-3 2-4 5-3' fill='none' stroke='#f1ead8' stroke-width='1.4' stroke-linecap='round'/><g fill='#f1ead8'><circle cx='38' cy='18' r='1'/><circle cx='44' cy='16' r='.9'/><circle cx='55' cy='18' r='1'/><circle cx='61' cy='22' r='.8'/></g><path d='M72 30l4-8l4 8z' fill='#f1ead8' stroke='#2b2a28' stroke-width='.8'/><rect x='16' y='18' width='5' height='9' fill='#b8342b'/>`,
    },
    vietnam: {
      n: '越南·斗笠', artist: '斗笠、蓑衣与热带雨林',
      rail: `<defs><pattern id='vnp' width='44' height='14' patternUnits='userSpaceOnUse' y='23'><rect width='44' height='14' fill='#7a8f3a'/><rect width='44' height='14' fill='#b9a25a' opacity='.35'/><path d='M0 .5V13.5M22 .5V13.5' stroke='#4c5c22' stroke-width='1.4'/><path d='M22 7c4-6 10-7 16-5M22 7c5 4 11 5 18 2M0 7c4 5 10 6 16 3' fill='none' stroke='#2f4a1c' stroke-width='1.2' stroke-linecap='round'/><path d='M6 3l4 1M30 11l4-1' stroke='#d7c88a' stroke-width='.7'/></pattern></defs><rect y='23' width='100%' height='14' rx='7' fill='url(#vnp)'/>`,
      pin: ['#5c4a2a', '#e8d9a8'], head: `<g stroke='#8a6d36' stroke-width='.7'>${Array.from({ length: 15 }, (_, i) => `<path d='M${22 + i * 4} 32L${20 + i * 4.3} 46' fill='none'/>`).join('')}</g><path d='M18 33h64l-3 12H21z' fill='#a9884a' opacity='.85'/><path d='M50 10L86 33Q50 38 14 33Z' fill='#e2c886' stroke='#8a6d36' stroke-width='1.1' stroke-linejoin='round'/><g stroke='#b89a58' stroke-width='.6' fill='none'><path d='M50 10L22 32.5M50 10L32 33.7M50 10L41 34.3M50 10L59 34.3M50 10L68 33.7M50 10L78 32.5'/><path d='M38 18Q50 20 62 18M30 24Q50 27 70 24M23 29.5Q50 33 77 29.5'/></g><path d='M30 34q20 5 40 0' fill='none' stroke='#b8342b' stroke-width='1.1'/>`,
    },
    aussie: {
      n: '澳洲·袋鼠', artist: '绿与金、点画纹样与袋鼠',
      rail: `<defs><pattern id='aup' width='24' height='14' patternUnits='userSpaceOnUse' y='23'><rect width='24' height='14' fill='#1f5a33'/><g fill='#f2c230'><circle cx='3' cy='4' r='1.1'/><circle cx='9' cy='4' r='1.1'/><circle cx='15' cy='4' r='1.1'/><circle cx='21' cy='4' r='1.1'/></g><g fill='#f6e8b8'><circle cx='6' cy='10' r='1'/><circle cx='12' cy='10' r='1'/><circle cx='18' cy='10' r='1'/></g><g fill='#c9662d'><circle cx='0' cy='10' r='1'/><circle cx='24' cy='10' r='1'/></g></pattern></defs><rect y='23' width='100%' height='14' fill='url(#aup)'/><rect y='23' width='100%' height='1.5' fill='#f2c230'/><rect y='35.5' width='100%' height='1.5' fill='#f2c230'/>`,
      pin: ['#3a2a14', '#f2c230'], head: `<rect x='12' y='15' width='76' height='30' rx='15' fill='#2a1d12' stroke='#f2c230' stroke-width='1.6'/><g fill='#f2c230'>${Array.from({ length: 22 }, (_, i) => { const a = i / 22 * Math.PI * 2; return `<circle cx='${(28 + Math.cos(a) * 11).toFixed(1)}' cy='${(30 + Math.sin(a) * 11).toFixed(1)}' r='1'/>`; }).join('')}</g><g fill='#7cc06a'>${Array.from({ length: 12 }, (_, i) => { const a = i / 12 * Math.PI * 2; return `<circle cx='${(28 + Math.cos(a) * 6.5).toFixed(1)}' cy='${(30 + Math.sin(a) * 6.5).toFixed(1)}' r='.9'/>`; }).join('')}</g><circle cx='28' cy='30' r='2.4' fill='#c9662d'/><path transform='translate(50 19) scale(.95)' d='M2 25C8 22 13 20 15 17C13 13 15 8 19 6C21 5 23 5 24 4L24.6 .5L26 3C27.5 3 29.5 4 29.6 5.2C28.6 6.2 26.6 6.3 25.4 7C24.4 8.8 23.6 10 23.4 11.2L26.4 12.2L25.6 13.4L22.6 13.2C22.4 15.4 22 17.4 21.2 19.2C23.4 21 25.6 22.8 27.6 23.8L27.6 25.2L18 25.2C16.8 23.4 15 22.4 13 22.2C10 23 6 24.2 2 25Z' fill='#f2c230'/><g fill='#f6e8b8'><circle cx='78' cy='22' r='.9'/><circle cx='82' cy='26' r='.9'/><circle cx='80' cy='38' r='.9'/></g>`,
    },
    qinghua: {
      n: '青花瓷', artist: '白釉上的钴蓝缠枝莲',
      rail: `<defs><pattern id='qhp' width='40' height='14' patternUnits='userSpaceOnUse' y='23'><rect width='40' height='14' fill='#f5f6f2'/><path d='M0 7c5-6 10-6 15 0s10 6 15 0s7-4 10-1' fill='none' stroke='#25459a' stroke-width='1.1'/><path d='M9 3.5c1.5-2 4-2 4 .5c-2 1-3 0-4-.5zM24 10.5c1.5 2 4 2 4-.5c-2-1-3 0-4 .5z' fill='#25459a'/><circle cx='15' cy='7' r='1.4' fill='#3a5cb8'/></pattern></defs><rect y='23' width='100%' height='14' rx='7' fill='url(#qhp)'/><rect y='24.2' width='100%' height='.9' fill='#25459a'/><rect y='34.9' width='100%' height='.9' fill='#25459a'/>`,
      pin: ['#25459a', '#e8ecf6'], head: `<rect x='12' y='15' width='76' height='30' rx='15' fill='#f7f8f4' stroke='#25459a' stroke-width='1.5'/><rect x='16' y='18' width='68' height='24' rx='12' fill='none' stroke='#25459a' stroke-width='.6'/><g fill='#2e50a8' stroke='#1c367c' stroke-width='.4'><path d='M50 22c-3 2-4 6-2 9c1 1 3 1 4 0c2-3 1-7-2-9z'/><path d='M49 30c-5-1-9 1-10 4c3 1 7 0 10-4zM51 30c5-1 9 1 10 4c-3 1-7 0-10-4z'/><path d='M48 31c-2 3-1 6 2 7c3-1 4-4 2-7z' opacity='.75'/></g><path d='M22 30c4-4 9-4 12 0M66 30c3-4 8-4 12 0' fill='none' stroke='#25459a' stroke-width='1'/><path d='M26 28.5c1-2 3-2 3 0c-1 1-2 1-3 0zM71 28.5c1-2 3-2 3 0c-1 1-2 1-3 0z' fill='#25459a'/>`,
    },
    mideast: {
      n: '中东·星月', artist: '纯白、金色星月与沃土',
      rail: `<defs><pattern id='mep' width='28' height='14' patternUnits='userSpaceOnUse' y='23'><rect width='28' height='14' fill='#ffffff'/><path d='M14 2l1.5 3.5L19 7l-3.5 1.5L14 12l-1.5-3.5L9 7l3.5-1.5z' fill='none' stroke='#c9a54a' stroke-width='.9'/><rect x='11.5' y='4.5' width='5' height='5' transform='rotate(45 14 7)' fill='none' stroke='#2f9b9b' stroke-width='.6'/><circle cx='0' cy='7' r='1' fill='#b5562f'/><circle cx='28' cy='7' r='1' fill='#b5562f'/></pattern></defs><rect y='23' width='100%' height='14' fill='url(#mep)'/><rect y='23' width='100%' height='1.4' fill='#b5562f'/><rect y='35.6' width='100%' height='1.4' fill='#b5562f'/>`,
      pin: ['#9a7a2e', '#f7e9bf'], head: `<path d='M14 45V30Q14 15 50 14Q86 15 86 30V45Z' fill='#ffffff' stroke='#d8cfbd' stroke-width='1.2'/><rect x='14' y='39' width='72' height='6' fill='#b5562f'/><path d='M14 39h72' stroke='#8c3f20' stroke-width='.6'/><g fill='#c9a54a'><path d='M47 22a7 7 0 1 0 6 11a5.5 5.5 0 1 1-6-11z'/><path d='M56 24l1 2.2 2.4.3-1.8 1.6.5 2.4-2.1-1.2-2.1 1.2.5-2.4-1.8-1.6 2.4-.3z'/></g><path d='M22 39v-6q4-5 8 0v6M70 39v-6q4-5 8 0v6' fill='none' stroke='#2f9b9b' stroke-width='1'/>`,
    },
    viking: {
      n: '北欧·维京', artist: '圆盾、战斧与结纹',
      rail: `<defs><pattern id='vkp' width='30' height='14' patternUnits='userSpaceOnUse' y='23'><rect width='30' height='14' fill='#3a3430'/><path d='M0 7c4-6 11-6 15 0s11 6 15 0M0 7c4 6 11 6 15 0s11-6 15 0' fill='none' stroke='#a8a198' stroke-width='1.1'/><circle cx='15' cy='7' r='1.2' fill='#c9a54a'/></pattern><linearGradient id='vkw' x1='0' x2='1'><stop offset='0' stop-color='#6e4a2c'/><stop offset='.5' stop-color='#93663c'/><stop offset='1' stop-color='#5c3d24'/></linearGradient></defs><rect y='23' width='100%' height='14' fill='url(#vkp)'/><rect y='23' width='100%' height='1.6' fill='#1e1a17'/><rect y='35.4' width='100%' height='1.6' fill='#1e1a17'/>`,
      pin: ['#3a3430', '#c9c2b6'], head: `<circle cx='50' cy='30' r='17' fill='#8f2a22' stroke='#2a2420' stroke-width='2.6'/><path d='M50 13v34M33 30h34' stroke='#e9dfc9' stroke-width='4.5'/><path d='M38 18L62 42M62 18L38 42' stroke='#5a1a14' stroke-width='.6' opacity='.5'/><circle cx='50' cy='30' r='17' fill='none' stroke='#9a948a' stroke-width='1.2' stroke-dasharray='2 3'/><circle cx='50' cy='30' r='5.5' fill='#8a857c' stroke='#2a2420' stroke-width='1.2'/><circle cx='48.5' cy='28.5' r='1.6' fill='#e0dbd0'/><path d='M14 34l12-8 3 3-12 8zM86 34l-12-8-3 3 12 8z' fill='#9a948a' stroke='#2a2420' stroke-width='1'/><path d='M14 34l-2 2 3 1z M86 34l2 2-3 1z' fill='#c9c2b6'/>`,
    },
    latino: {
      n: '南美·狂欢', artist: '狂欢彩旗与金色十字',
      rail: `<defs><pattern id='lap' width='48' height='14' patternUnits='userSpaceOnUse' y='23'><rect width='12' height='14' fill='#f2b705'/><rect x='12' width='12' height='14' fill='#e0413a'/><rect x='24' width='12' height='14' fill='#1aa39a'/><rect x='36' width='12' height='14' fill='#7b3fa0'/><g fill='#fff' opacity='.85'><path d='M6 4l2 3-2 3-2-3z'/><path d='M18 4l2 3-2 3-2-3z'/><path d='M30 4l2 3-2 3-2-3z'/><path d='M42 4l2 3-2 3-2-3z'/></g></pattern></defs><rect y='23' width='100%' height='14' fill='url(#lap)'/><path d='M0 23H8000' stroke='#2a1a10' stroke-width='1.2'/><path d='M0 37H8000' stroke='#2a1a10' stroke-width='1.2'/>`,
      pin: ['#7a5a12', '#f7dc6f'], head: `<rect x='12' y='15' width='76' height='30' rx='15' fill='#fff4dc' stroke='#2a1a10' stroke-width='1.3'/><path d='M14 18l9 6 9-6 9 6 9-6 9 6 9-6 9 6 7-5' fill='none' stroke='#2a1a10' stroke-width='.5'/><path d='M14 18l9 6 9-6z' fill='#e0413a'/><path d='M32 18l9 6 9-6z' fill='#f2b705'/><path d='M50 18l9 6 9-6z' fill='#1aa39a'/><path d='M68 18l9 6 9-4z' fill='#7b3fa0'/><g fill='#d4a017' stroke='#7a5a12' stroke-width='.6'><path d='M48 26h4v5h5v4h-5v8h-4v-8h-5v-4h5z'/></g><g fill='#e0413a'><circle cx='27' cy='36' r='3'/><circle cx='73' cy='36' r='3'/></g><g fill='#1aa39a'><circle cx='23' cy='38' r='2'/><circle cx='77' cy='38' r='2'/></g><path d='M30 36c2-2 4-2 6 0M64 36c2-2 4-2 6 0' fill='none' stroke='#2f7a3a' stroke-width='1'/>`,
    },
    spacex: {
      n: '美国·星舰', artist: '不锈钢星舰，开拓新边疆',
      rail: `<defs><pattern id='sxp' width='60' height='14' patternUnits='userSpaceOnUse' y='23'><rect width='60' height='14' fill='#0b0f1a'/><g fill='#fff'><circle cx='5' cy='3' r='.6'/><circle cx='17' cy='10' r='.5'/><circle cx='29' cy='5' r='.8'/><circle cx='41' cy='11' r='.5'/><circle cx='53' cy='4' r='.6'/></g><circle cx='35' cy='8' r='.4' fill='#9ec5ff'/></pattern><linearGradient id='sxs' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='#f1f3f5'/><stop offset='.35' stop-color='#b9bfc6'/><stop offset='.6' stop-color='#e6e9ec'/><stop offset='1' stop-color='#7c848d'/></linearGradient></defs><rect y='23' width='100%' height='14' fill='url(#sxp)'/><rect y='23' width='100%' height='1.4' fill='#9aa2ab'/><rect y='35.6' width='100%' height='1.4' fill='#9aa2ab'/>`,
      pin: ['#5b6168', '#eef1f4'], head: `<defs><linearGradient id='sxh' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='#f6f8fa'/><stop offset='.3' stop-color='#c3c9cf'/><stop offset='.55' stop-color='#eef1f3'/><stop offset='1' stop-color='#79818a'/></linearGradient></defs><path d='M12 36l-5 4c3 1 6 1 8-1zM12 24l-5-4c3-1 6-1 8 1z' fill='#ff9a2e'/><path d='M8 30c-3 0-5 0-7 0' stroke='#ffcf6b' stroke-width='3' stroke-linecap='round'/><path d='M14 21H70Q88 21 92 30Q88 39 70 39H14Z' fill='url(#sxh)' stroke='#5b6168' stroke-width='1'/><path d='M14 21h-3v18h3' fill='#6f777f'/><path d='M22 21l-6-6h8l5 6zM22 39l-6 6h8l5-6z' fill='#aeb5bc' stroke='#5b6168' stroke-width='.8'/><path d='M74 21l4-5h5l-2 6zM74 39l4 5h5l-2-6z' fill='#aeb5bc' stroke='#5b6168' stroke-width='.8'/><path d='M30 21v18M46 21v18M60 21v18' stroke='#9aa2ab' stroke-width='.5'/><path d='M80 26q6 4 0 8' fill='#1b1f26'/><circle cx='40' cy='27' r='1.2' fill='#1b1f26'/>`,
    },
    none: { n: '不显示' },
  };

  /* ---------- 立体化：给每款字头加厚度、高光、投影；导轨加圆柱明暗和两端的旋钮 ---------- */
  const K = .62 * 1.3; // 导轨大小（V2.7 加粗 30%）
  const KH = .62 * 1.3 * 1.15 * 1.2 * 1.1; // 机头大小（与导轨分开算）
  const GAP = 20;        // 机头离字面的空隙（px），打字杆伸过去打字
  const IME_DROP = 0;
  const AW = 14, REST = 3; // 打字杆盒子宽度；平时缩回去的距离（越小露得越长）
  function pin3d(c) {
    const [c1, c2] = c && c.length ? c : ['#5d5a52', '#e4e0d4'];
    return `<defs><linearGradient id='pn' x1='0' x2='1'><stop offset='0' stop-color='${c1}'/><stop offset='.4' stop-color='${c2}'/><stop offset='.55' stop-color='#fff'/><stop offset='1' stop-color='${c1}'/></linearGradient><linearGradient id='sl' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='${c2}'/><stop offset='1' stop-color='${c1}'/></linearGradient></defs>`
      + `<rect x='48.3' y='3' width='3.4' height='16' rx='1.2' fill='url(#pn)'/><rect x='44.5' y='0' width='11' height='4.2' rx='1.4' fill='url(#sl)' stroke='${c1}' stroke-width='.5'/><rect x='45.5' y='.6' width='9' height='1' rx='.5' fill='#fff' opacity='.55'/>`;
  }
  function head3d(H, uid, noPin) {
    const body = H.head.replace(/id='([a-zA-Z]+)'/g, `id='$1${uid}'`).replace(/url\(#([a-zA-Z]+)\)/g, `url(#$1${uid})`);
    const pin = (H.pin === null || noPin) ? '' : pin3d(H.pin).replace(/id='([a-zA-Z]+)'/g, `id='$1${uid}'`).replace(/url\(#([a-zA-Z]+)\)/g, `url(#$1${uid})`);
    const u = s => s + uid;
    return `<defs>
<filter id='${u('dk')}' x='-10%' y='-10%' width='120%' height='130%'><feComponentTransfer><feFuncR type='linear' slope='.42'/><feFuncG type='linear' slope='.42'/><feFuncB type='linear' slope='.42'/></feComponentTransfer></filter>
<filter id='${u('wh')}'><feColorMatrix type='matrix' values='0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 1 0'/></filter>
<filter id='${u('bl')}' x='-30%' y='-80%' width='160%' height='260%'><feGaussianBlur stdDeviation='2.2'/></filter>
<linearGradient id='${u('gl')}' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='#fff' stop-opacity='.7'/><stop offset='.3' stop-color='#fff' stop-opacity='.18'/><stop offset='.5' stop-color='#fff' stop-opacity='0'/><stop offset='.75' stop-color='#000' stop-opacity='.14'/><stop offset='1' stop-color='#000' stop-opacity='.42'/></linearGradient>
<linearGradient id='${u('gs')}' x1='0' x2='1'><stop offset='0' stop-color='#000' stop-opacity='.28'/><stop offset='.22' stop-color='#000' stop-opacity='0'/><stop offset='.78' stop-color='#000' stop-opacity='0'/><stop offset='1' stop-color='#000' stop-opacity='.3'/></linearGradient>
<mask id='${u('mk')}'><use href='#${u('bd')}' filter='url(#${u('wh')})'/></mask>
</defs>
<ellipse cx='52' cy='50' rx='36' ry='4.5' fill='#000' opacity='.35' filter='url(#${u('bl')})'/>
<use href='#${u('bd')}' transform='translate(0 4.5)' filter='url(#${u('dk')})' opacity='.95'/>
<use href='#${u('bd')}' transform='translate(0 3)' filter='url(#${u('dk')})'/>
<use href='#${u('bd')}' transform='translate(0 1.5)' filter='url(#${u('dk')})'/>
<g id='${u('bd')}'>${body}</g>
<rect x='0' y='6' width='100' height='44' fill='url(#${u('gl')})' mask='url(#${u('mk')})'/>
<rect x='0' y='6' width='100' height='44' fill='url(#${u('gs')})' mask='url(#${u('mk')})'/>
${pin}`;
  }
  const CYL = uid => `<defs><linearGradient id='cy${uid}' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='#000' stop-opacity='.55'/><stop offset='.1' stop-color='#000' stop-opacity='.12'/><stop offset='.24' stop-color='#fff' stop-opacity='.6'/><stop offset='.33' stop-color='#fff' stop-opacity='.12'/><stop offset='.55' stop-color='#000' stop-opacity='0'/><stop offset='.82' stop-color='#000' stop-opacity='.3'/><stop offset='1' stop-color='#000' stop-opacity='.62'/></linearGradient><linearGradient id='cs${uid}' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='#000' stop-opacity='.28'/><stop offset='1' stop-color='#000' stop-opacity='0'/></linearGradient></defs>
<rect y='37' width='100%' height='9' fill='url(#cs${uid})'/><rect y='23' width='100%' height='14' fill='url(#cy${uid})'/><rect y='26.2' width='100%' height='.8' fill='#fff' opacity='.55'/>`;
  function rail3d(H, uid) {
    return H.rail.replace(/width='100%'/g, "width='8000'").replace(/H10000/g, 'H8000').replace(/id='([a-zA-Z]+)'/g, `id='$1${uid}'`).replace(/url\(#([a-zA-Z]+)\)/g, `url(#$1${uid})`) + CYL(uid).replace(/width='100%'/g, "width='8000'");
  }
  // 两端的滚筒旋钮（有滚花）
  const KNOB = side => `<svg class='knob ${side}' width='${34 * K}' height='${54 * K}' viewBox='0 0 34 54'><defs><linearGradient id='kn${side}' x1='0' x2='1'><stop offset='0' stop-color='#1a1916'/><stop offset='.3' stop-color='#55524a'/><stop offset='.45' stop-color='#a9a597'/><stop offset='.6' stop-color='#45423b'/><stop offset='1' stop-color='#121110'/></linearGradient><linearGradient id='kc${side}' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='#6e6a60'/><stop offset='1' stop-color='#2a2824'/></linearGradient></defs><ellipse cx='17' cy='48' rx='15' ry='3' fill='#000' opacity='.25'/><rect x='3' y='8' width='28' height='40' rx='5' fill='url(#kn${side})'/>${Array.from({ length: 11 }, (_, i) => `<rect x='${4.5 + i * 2.5}' y='10' width='.9' height='36' fill='#000' opacity='.35'/>`).join('')}<ellipse cx='17' cy='8' rx='14' ry='3.6' fill='url(#kc${side})'/><ellipse cx='17' cy='7.4' rx='9' ry='2' fill='#fff' opacity='.18'/></svg>`;

  const el = document.createElement('div');
  el.id = 'rail';
  const LR = 360, LOY = Math.round(GAP - 14 * KH + 16 * KH); // 灯光半径；灯在机头顶面的位置
  el.innerHTML = `<div class='lightclip'><div class='shade'></div><div class='beam'></div></div><svg class='rail-bar' height='${60 * K}'><g transform='scale(${K})'></g></svg>${KNOB('l')}${KNOB('r')}<div class='arm'><svg class='arm-in' width='${AW}' height='${GAP + 8}' viewBox='0 0 ${AW} ${GAP + 8}'></svg></div><svg class='rail-head' width='${100 * KH}' height='${54 * KH}' viewBox='0 0 100 54'></svg>`;
  document.body.appendChild(el);
  const beam = el.querySelector('.beam'), shade = el.querySelector('.shade');
  const bar = el.querySelector('.rail-bar'), barG = bar.querySelector('g'), head = el.querySelector('.rail-head'), arm = el.querySelector('.arm'), armIn = el.querySelector('.arm-in');
  const css = document.createElement('style');
  css.textContent = `
#rail{position:fixed;left:0;top:0;height:${GAP + 60 * KH + IME_DROP}px;pointer-events:none;z-index:4;display:none}
#rail.show{display:block}
#rail .rail-bar{position:absolute;left:0;top:${Math.round((GAP - 14 * KH + 30 * KH - 30 * K) * 10) / 10}px;overflow:hidden}
#rail .knob{position:absolute;top:${Math.round((GAP - 14 * KH + 30 * KH - 30 * K + 10 * K) * 10) / 10}px;filter:drop-shadow(0 4px 5px rgba(0,0,0,.3))}
#rail .arm{position:absolute;top:-4px;width:${AW}px;height:${GAP + 8}px;overflow:hidden}
#rail .arm-in{display:block;transform:translateY(${REST}px);filter:drop-shadow(0 1px 1px rgba(0,0,0,.35))}
#rail .arm.hit .arm-in{animation:lt-arm .09s linear}
@keyframes lt-arm{0%{transform:translateY(${REST}px)}40%{transform:translateY(0)}100%{transform:translateY(${REST}px)}}
#rail .knob.l{left:-${8 * K}px}#rail .knob.r{right:-${8 * K}px}
#rail .rail-bar,#rail .knob,#rail .arm,#rail .rail-head{transition:transform .22s cubic-bezier(.3,.7,.3,1),left .09s cubic-bezier(.3,.7,.3,1)}
#rail .rail-head{position:absolute;top:${Math.round((GAP - 14 * KH) * 10) / 10}px;overflow:visible;filter:drop-shadow(0 6px 6px rgba(30,20,10,.28))}
#rail .rail-head.strike{animation:lt-strike .12s ease-out}
#rail .spin{transition:transform .18s ease-out}
@keyframes lt-strike{0%{transform:translateY(0)}35%{transform:translateY(-2.5px)}100%{transform:translateY(0)}}
body.mdmode #rail{display:none!important}
#rail .lightclip{position:absolute;left:0;right:0;top:${-LR}px;height:${LR + LOY}px;overflow:hidden;display:none}
#rail.lit .lightclip{display:block}
#rail .beam,#rail .shade{position:absolute;bottom:0;width:${LR * 4}px;height:${LR + LOY}px;transition:left .09s cubic-bezier(.3,.7,.3,1)}
#rail .beam{opacity:.9;background:radial-gradient(circle ${LR}px at 50% 100%,rgba(var(--lc),var(--la)) 0,rgba(var(--lc),calc(var(--la)*.6)) 35%,rgba(var(--lc),0) 100%);-webkit-mask-image:conic-gradient(from calc(-60deg - var(--le)) at 50% 100%,transparent 0deg,#000 calc(var(--le)*2),#000 120deg,transparent calc(120deg + var(--le)*2));mask-image:conic-gradient(from calc(-60deg - var(--le)) at 50% 100%,transparent 0deg,#000 calc(var(--le)*2),#000 120deg,transparent calc(120deg + var(--le)*2))}
#rail .shade{background:radial-gradient(circle ${LR}px at 50% 100%,rgba(var(--ls),var(--lsa)) 0,rgba(var(--ls),var(--lsa)) 38%,rgba(var(--ls),calc(var(--lsa)*.45)) 70%,rgba(var(--ls),0) 98%);-webkit-mask-image:conic-gradient(from calc(-60deg - var(--le)) at 50% 100%,#000 0deg,transparent calc(var(--le)*2),transparent 120deg,#000 calc(120deg + var(--le)*2));mask-image:conic-gradient(from calc(-60deg - var(--le)) at 50% 100%,#000 0deg,transparent calc(var(--le)*2),transparent 120deg,#000 calc(120deg + var(--le)*2))}
#rail.pulse .beam{animation:lt-pulse .16s ease-out}
@keyframes lt-pulse{0%{opacity:.9}40%{opacity:1}100%{opacity:.9}}
#rail.flick .beam{animation:lt-flick 2.6s ease-in-out infinite}
@keyframes lt-flick{0%,100%{opacity:.9}18%{opacity:.78}31%{opacity:.95}52%{opacity:.82}70%{opacity:1}86%{opacity:.86}}
#rail .flame,#heads .flame{transform-box:fill-box;transform-origin:50% 100%;animation:lt-flame 1.4s ease-in-out infinite}
@keyframes lt-flame{0%,100%{transform:scale(1,1)}30%{transform:scale(.9,1.08) skewX(-3deg)}60%{transform:scale(1.06,.94) skewX(2deg)}}
`;
  document.head.appendChild(css);

  let cur = 'stone', spin = 0;
  function setStyle(id) {
    cur = HEADS[id] ? id : 'stone';
    const H = HEADS[cur], LT = H.light;
    el.classList.toggle('lit', !!LT); el.classList.toggle('flick', !!(LT && LT.flick));
    if (LT) [['--lc', LT.c], ['--la', LT.a], ['--ls', LT.s], ['--lsa', LT.sa], ['--le', LT.e + 'deg']].forEach(([k, v]) => el.style.setProperty(k, v));
    if (!H.rail) { el.classList.remove('show'); barG.innerHTML = ''; head.innerHTML = ''; return; }
    barG.innerHTML = rail3d(H, 'R');
    head.innerHTML = head3d(H, 'H', true);
    // 打字杆：顶上是字锤，杆身是金属
    const [c1, c2] = H.pin && H.pin.length ? H.pin : ['#5d5a52', '#e4e0d4'], L = GAP + 8;
    armIn.innerHTML = `<defs><linearGradient id='armg' x1='0' x2='1'><stop offset='0' stop-color='${c1}'/><stop offset='.45' stop-color='${c2}'/><stop offset='.6' stop-color='#fff'/><stop offset='1' stop-color='${c1}'/></linearGradient><linearGradient id='slug' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='#2a2824'/><stop offset='.5' stop-color='${c1}'/><stop offset='1' stop-color='#1a1916'/></linearGradient></defs>`
      + `<rect x='${AW / 2 - 1.82}' y='3' width='3.64' height='${L - 3}' rx='1.2' fill='url(#armg)'/>`
      + `<rect x='${AW / 2 - 5.85}' y='0' width='11.7' height='5' rx='1.4' fill='url(#slug)'/><rect x='${AW / 2 - 4.6}' y='.7' width='9.2' height='1' rx='.5' fill='#fff' opacity='.45'/>`;
  }
  /** x：光标横坐标；y：当前行底部（视口坐标） */
  function place(x, y, left, width, visible) {
    if (!HEADS[cur].rail || !visible) { el.classList.remove('show'); return; }
    el.classList.add('show');
    el.style.left = left + 'px'; el.style.width = width + 'px';
    el.style.top = Math.round(y) + 'px';
    bar.setAttribute('width', width);
    head.style.left = Math.round(x - left - 50 * KH) + 'px';
    arm.style.left = Math.round(x - left - AW / 2) + 'px';
    if (HEADS[cur].light) { const lx = Math.round(x - left + (HEADS[cur].light.ox || 0) * KH - LR * 2) + 'px'; beam.style.left = lx; shade.style.left = lx; }
  }
  function strike() {
    if (!HEADS[cur].rail) return;
    arm.classList.remove('hit'); void arm.offsetWidth; arm.classList.add('hit');
    if (HEADS[cur].light && !HEADS[cur].light.flick) { el.classList.remove('pulse'); void el.offsetWidth; el.classList.add('pulse'); }
    spin += 24;
    head.querySelectorAll('.spin').forEach(g => { g.style.transform = `rotate(${spin}deg)`; });
  }
  function preview(id) {
    const H = HEADS[id];
    if (!H.rail) return `<svg viewBox='0 0 100 50' width='100' height='50'><path d='M20 30H80' stroke='#bbb' stroke-width='2' stroke-dasharray='4 4'/></svg>`;
    const L = H.light, ox = 50 + ((L && L.ox) || 0);
    const cone = L ? `<defs><radialGradient id='lg${id}' cx='${ox}' cy='16' r='26' gradientUnits='userSpaceOnUse'><stop offset='0' stop-color='rgb(${L.c})' stop-opacity='.95'/><stop offset='1' stop-color='rgb(${L.c})' stop-opacity='0'/></radialGradient></defs><path d='M${ox} 16L${ox - 30} -4H${ox + 30}Z' fill='url(#lg${id})'/>` : '';
    return `<svg viewBox='-10 -4 120 58' width='120' height='58'><svg x='-10' y='0' width='120' height='60' overflow='hidden'>${rail3d(H, 'p' + id)}</svg>${cone}${head3d(H, 'h' + id)}</svg>`;
  }
  function ime() { /* V2.3 起不再在打拼音时移动导轨 */ }
  window.LetterHeads = { HEADS, setStyle, place, strike, preview, el, ime };
})();
