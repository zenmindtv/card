/* card V4.5 共用主题：12 款文字卡片样式（index / xhs 同 id 同视觉），照片拼贴用同一套作为整幅背景主题。
   普通 <script src> 引入，file:// 离线可用，无 fetch / ES module。
   Kami / Mole / Kaku / Pake / MiaoYan 配色来源：tw93/kami (MIT, Copyright (c) 2026 Tw93)
   commit e82bb390c9d6f63d3b0a54b7deb11b85ff4979c9  plugins/kami/skills/kami/references/social-palettes.json */
(function(root){
var STYLES = {
    memo:    {name:'便签贴', weight:'400', bg:['#ffe08a'], color:'#2b2620', sub:'#6b5a3a', align:'left', valign:'middle', lh:1.75, deco:'memo', chip:'#ffe08a', chipText:'#2b2620'},
    kami:    {name:'Kami 纸', weight:'400', bg:['#f5f4ed'], color:'#141413', sub:'#1B365D', align:'left', valign:'middle', lh:1.8, deco:'kami', decoColor:'#d1d0ca', chip:'#f5f4ed', chipText:'#1B365D'},
    gaozhi:  {name:'稿纸', weight:'400', bg:['#fbf8ee'], color:'#1d2130', sub:'#a8433a', align:'left', valign:'middle', lh:1.8, deco:'gaozhi', decoColor:'rgba(196,62,50,.42)', chip:'#fbf8ee', chipText:'#b8392e'},
    dawn:    {name:'晨曦', weight:'400', bg:['#ffe3c8','#ffc2d4','#d7c2ff','#bfe0ff'], angle:150, color:'#2c1f3a', sub:'#6d5a80', align:'center', valign:'middle', lh:1.6, deco:'blobs', chip:'#ffc2d4', chipText:'#2c1f3a'},
    letter:  {name:'信笺', weight:'400', bg:['#f9f4e7'], color:'#1f242b', sub:'#a3332b', align:'left', valign:'top', lh:1.9, deco:'letter', decoColor:'rgba(178,52,42,.45)', chip:'#f9f4e7', chipText:'#a3332b'},
    graph:   {name:'方格本', weight:'400', bg:['#f7f6f1'], color:'#1f3566', sub:'#6b7385', align:'left', valign:'middle', lh:1.7, deco:'graph', chip:'#f7f6f1', chipText:'#1f3566'},
    sticky:  {name:'便利贴', weight:'400', bg:['#e7e3db'], color:'#2b2626', sub:'#7a5a5a', align:'center', valign:'middle', lh:1.6, deco:'sticky', chip:'#ffc6cc', chipBg:'#ffc6cc', chipText:'#2b2626'},
    note:    {name:'便签', weight:'400', bg:['#fff4b8'], color:'#3a3320', sub:'#8a7f4f', align:'left', valign:'top', lh:1.9, deco:'ruled', decoColor:'rgba(120,100,20,.22)', chip:'#fff4b8', chipText:'#3a3320'},
    mole:    {name:'Mole 蓝', weight:'400', bg:['#1B365D'], color:'#f3f1e8', sub:'#b9c6d8', muted:'#8e9db3', align:'left', valign:'middle', lh:1.8, deco:'kami', decoColor:'#3e5473', dark:true, chip:'#1B365D', chipText:'#f3f1e8', kami:'ink'},
    kaku:    {name:'Kaku 绿', weight:'400', bg:['#1c3a29'], color:'#eef0e6', sub:'#b5cfa4', muted:'#8fa593', align:'left', valign:'middle', lh:1.8, deco:'kami', decoColor:'#3e5747', dark:true, chip:'#1c3a29', chipText:'#eef0e6', kami:'pine'},
    pake:    {name:'Pake 红', weight:'400', bg:['#5a1f17'], color:'#f4ebe2', sub:'#e6bca6', muted:'#bd968a', align:'left', valign:'middle', lh:1.8, deco:'kami', decoColor:'#734037', dark:true, chip:'#5a1f17', chipText:'#f4ebe2', kami:'crimson'},
    miaoyan: {name:'MiaoYan 黑', weight:'400', bg:['#1e1d1b'], color:'#f2f0ea', sub:'#d4c4a0', muted:'#a8a49a', align:'left', valign:'middle', lh:1.8, deco:'kami', decoColor:'#403f3c', dark:true, chip:'#1e1d1b', chipText:'#f2f0ea', kami:'char'}
};
STYLES.kami.kami='parchment';STYLES.kami.muted='#6b6a64';
var LEGACY_STYLE={legal:'note',kraft:'memo',midnight:'kami',mint:'memo'};
function mulberry(a){return function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
// painter(ctx)：返回 paint(st,W,H,memo,opt)，画整幅背景 + 装饰（文字之下），返回信笺抬头 y
function painter(ctx){
  var MEMO='';
  function fillBg(st,W,H){
    if(st.bg.length>1){
      var a=(st.angle||135)*Math.PI/180,cx=W/2,cy=H/2,r=Math.abs(Math.sin(a))*W/2+Math.abs(Math.cos(a))*H/2;
      var g=ctx.createLinearGradient(cx-Math.sin(a)*r,cy+Math.cos(a)*r,cx+Math.sin(a)*r,cy-Math.cos(a)*r);
      st.bg.forEach(function(c,i){g.addColorStop(i/(st.bg.length-1),c)});
      ctx.fillStyle=g;
    }else ctx.fillStyle=(st.deco==='memo'&&MEMO&&/^#[0-9a-fA-F]{6}$/.test(MEMO))?MEMO:st.bg[0];
    ctx.fillRect(0,0,W,H);
  }
  function glow(x,y,r,color,alpha){
    var g=ctx.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,color);g.addColorStop(1,'rgba(255,255,255,0)');
    ctx.globalAlpha=alpha;ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2);ctx.globalAlpha=1;
  }

  function drawBlobs(W,H,B){
    glow(W*0.15,H*0.15,B*0.6,'#ffe9a8',.8);
    glow(W*0.9,H*0.2,B*0.6,'#ff9ec7',.7);
    glow(W*0.1,H*0.85,B*0.65,'#9ad7ff',.8);
    glow(W*0.85,H*0.9,B*0.6,'#b79bff',.75);
    glow(W*0.5,H*0.5,B*0.5,'#ffd0b0',.5);
  }

  function grain(W,H,rgb,amax,seed,scale){ // 细颗粒纸纹
    var rnd=mulberry(seed),gw=Math.ceil(W/scale),gh=Math.ceil(H/scale),g=document.createElement('canvas');g.width=gw;g.height=gh;
    var gc=g.getContext('2d'),gi=gc.createImageData(gw,gh);
    for(var j=0;j<gi.data.length;j+=4){var dark=rnd()<.5;gi.data[j]=dark?rgb[0]:255;gi.data[j+1]=dark?rgb[1]:255;gi.data[j+2]=dark?rgb[2]:250;gi.data[j+3]=rnd()*amax;}
    gc.putImageData(gi,0,0);ctx.imageSmoothingEnabled=true;ctx.drawImage(g,0,0,W,H);
  }
  function drawMemo(W,H,B){ // 便签贴：纯色（颜色可调）+ 顶部背胶区 + 一小段半透明胶带
    grain(W,H,[110,90,50],12,71,2);
    var g=ctx.createLinearGradient(0,0,0,B*0.11);g.addColorStop(0,'rgba(0,0,0,.06)');g.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=g;ctx.fillRect(0,0,W,B*0.11);
    var bt=ctx.createLinearGradient(0,H-B*0.06,0,H);bt.addColorStop(0,'rgba(0,0,0,0)');bt.addColorStop(1,'rgba(0,0,0,.05)');ctx.fillStyle=bt;ctx.fillRect(0,H-B*0.06,W,B*0.06);
    ctx.save();ctx.translate(W/2,B*0.035);ctx.rotate(-0.03);var tw=B*0.24,th=B*0.062;
    ctx.fillStyle='rgba(255,255,255,.5)';ctx.shadowColor='rgba(0,0,0,.08)';ctx.shadowBlur=B*0.006;ctx.shadowOffsetY=B*0.002;ctx.fillRect(-tw/2,-th/2,tw,th);ctx.restore();
  }
  function drawKami(W,H,B,st){ // Kami 系列：纸底 + 上下细线(line) + 强调色短线(accent)；配色全部取自 tw93/kami
    var dark=st.dark;grain(W,H,dark?[0,0,0]:[120,115,100],dark?10:8,81,2);
    var m=Math.round(B*0.07);ctx.strokeStyle=st.decoColor;ctx.lineWidth=Math.max(1.5,B/720);
    ctx.beginPath();ctx.moveTo(m,m);ctx.lineTo(W-m,m);ctx.moveTo(m,H-m);ctx.lineTo(W-m,H-m);ctx.stroke();
    ctx.fillStyle=st.sub;ctx.fillRect(m,m+B*0.022,B*0.05,Math.max(3,B/300));
  }
  function drawLetter(W,H,B){ // 红格信笺：红色双线边框 + 抬头双线
    grain(W,H,[150,120,70],14,31,2);
    var m=Math.round(B*0.045),red='rgba(176,48,40,';
    ctx.strokeStyle=red+'.75)';ctx.lineWidth=Math.max(3,B/300);ctx.strokeRect(m,m,W-m*2,H-m*2);
    ctx.strokeStyle=red+'.5)';ctx.lineWidth=Math.max(1.5,B/900);var m2=m+B*0.012;ctx.strokeRect(m2,m2,W-m2*2,H-m2*2);
    var hy=Math.round(B*0.15);
    ctx.fillStyle=red+'.8)';ctx.fillRect(m2,hy,W-m2*2,Math.max(3,B/260));
    ctx.fillStyle=red+'.6)';ctx.fillRect(m2,hy+B*0.012,W-m2*2,Math.max(1.5,B/900));
    return hy;
  }
  function drawGraph(W,H,B){ // 方格本：浅蓝方格 + 薄荷色纸胶带
    grain(W,H,[120,120,110],12,41,2);
    var c=B/30;ctx.lineWidth=Math.max(1,B/1100);
    for(var x=(W%c)/2;x<=W;x+=c){ctx.strokeStyle='rgba(90,140,190,.22)';ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,H);ctx.stroke();}
    for(var y=(H%c)/2;y<=H;y+=c){ctx.strokeStyle='rgba(90,140,190,.22)';ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(W,y);ctx.stroke();}
    function tape(cx,cy,rot,col){
      ctx.save();ctx.translate(cx,cy);ctx.rotate(rot);var tw=B*0.26,th=B*0.06;
      ctx.fillStyle=col;ctx.fillRect(-tw/2,-th/2,tw,th);
      ctx.fillStyle='rgba(255,255,255,.35)';for(var i=-tw/2;i<tw/2;i+=B*0.03)ctx.fillRect(i,-th/2,B*0.012,th);
      ctx.restore();
    }
    tape(B*0.06,B*0.05,-0.75,'rgba(140,205,185,.85)');
    tape(W-B*0.06,H-B*0.05,-0.75,'rgba(245,175,160,.85)');
  }
  function drawSticky(W,H,B){ // 便利贴：桌面上的一张粉色便利贴
    grain(W,H,[90,80,70],16,51,2);
    var m=Math.round(B*0.07),x=m,y=m,w=W-m*2,h=H-m*2;
    ctx.save();
    ctx.shadowColor='rgba(60,40,30,.28)';ctx.shadowBlur=B*0.035;ctx.shadowOffsetY=B*0.018;
    ctx.fillStyle='#ffc6cc';ctx.fillRect(x,y,w,h);ctx.restore();
    var g=ctx.createLinearGradient(0,y,0,y+h);g.addColorStop(0,'rgba(255,255,255,.18)');g.addColorStop(.12,'rgba(255,255,255,0)');g.addColorStop(.85,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(120,40,50,.10)');
    ctx.fillStyle=g;ctx.fillRect(x,y,w,h);
    // 顶部背胶区
    ctx.fillStyle='rgba(200,90,110,.07)';ctx.fillRect(x,y,w,B*0.05);
    // 右下角微微翘起
    var c=B*0.07;ctx.fillStyle='#e7e3db';ctx.beginPath();ctx.moveTo(x+w,y+h-c);ctx.lineTo(x+w,y+h);ctx.lineTo(x+w-c,y+h);ctx.closePath();ctx.fill();
    ctx.fillStyle='#f3a9b2';ctx.shadowColor='rgba(60,40,30,.2)';ctx.shadowBlur=B*0.01;
    ctx.beginPath();ctx.moveTo(x+w,y+h-c);ctx.quadraticCurveTo(x+w-c*0.55,y+h-c*0.55,x+w-c,y+h);ctx.closePath();ctx.fill();ctx.shadowBlur=0;
  }

  function paint(st,W,H,memo,opt){
    MEMO=memo||'';opt=opt||{};var B=Math.min(W,H),d=st.deco,headY=0;
    fillBg(st,W,H);
    if(d==='blobs')drawBlobs(W,H,B);
    if(d==='letter')headY=drawLetter(W,H,B);
    if(d==='graph')drawGraph(W,H,B);
    if(d==='sticky')drawSticky(W,H,B);
    if(d==='gaozhi')grain(W,H,[150,120,70],14,61,2);
    if(d==='memo')drawMemo(W,H,B);
    if(d==='kami')drawKami(W,H,B,st);
    if(opt.full){ // 照片拼贴整幅背景：补上文字页里跟随文字行绘制的线
      if(d==='gaozhi'){ctx.strokeStyle=st.decoColor;ctx.lineWidth=Math.max(3,B/360);var gm=Math.round(B*0.06);ctx.strokeRect(gm,gm,W-gm*2,H-gm*2);}
      if(d==='ruled'){grain(W,H,[150,120,20],12,91,2);var step=B*0.07;ctx.strokeStyle=st.decoColor;ctx.lineWidth=Math.max(1.5,B/700);
        for(var y=B*0.12;y<H-B*0.04;y+=step){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(W,y);ctx.stroke();}
        ctx.strokeStyle='rgba(220,80,80,.35)';ctx.beginPath();ctx.moveTo(B*0.065,0);ctx.lineTo(B*0.065,H);ctx.stroke();}
    }
    return headY;
  }
  return {paint:paint,grain:grain};
}
var API={STYLES:STYLES,ORDER:Object.keys(STYLES),LEGACY_STYLE:LEGACY_STYLE,painter:painter,mulberry:mulberry,
  resolve:function(k){if(STYLES[k])return k;if(LEGACY_STYLE[k])return LEGACY_STYLE[k];return null;}};
if(typeof module!=='undefined'&&module.exports)module.exports=API;else root.CardThemes=API;
})(this);
