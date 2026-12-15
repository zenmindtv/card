/* card V4.5 共用照片边框绘制：照片拼贴(photo-collage) 与 文字卡片插图(img-layer.js) 用同一份代码。
   卷角+胶带 / 撕边相纸 / 复古齿孔 原样取自 V4.4 拼贴 drawPhoto；圆角细边原样取自 V4.4 img-layer。
   撕边和胶带都用元素自带的固定 seed，同一张图每次重绘形状一致（不抖动）。普通 <script src>，file:// 可用。 */
(function(root){
var FRAMES=[['none','无边框'],['white','白边'],['polaroid','拍立得'],['shadow','只加阴影'],['round','圆角细边'],['curl','卷角＋胶带'],['torn','撕边相纸'],['film','复古齿孔']];
var KEYS=FRAMES.map(function(f){return f[0];});
var BW_FRAMES=['round']; // 拼贴里可调边框宽度的样式（白边/拍立得保持原固定比例，不改旧作品外观）
function rng(seed){var a=seed>>>0;return function(){a=a+0x6D2B79F5>>>0;var t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296;};}
// 边框留白。bw=边框宽度百分比（相对照片短边）；未给 bw 时 white/polaroid 用拼贴原固定比例
function pad(frame,w,h,bw){var m=Math.min(w,h),hasBw=typeof bw==='number'&&isFinite(bw);
  switch(frame){
  case 'white':{var p=hasBw?m*bw/100:m*.04;return{l:p,r:p,t:p,b:p};}
  case 'polaroid':{if(hasBw){var q=m*bw/100;return{l:q,r:q,t:q,b:Math.max(q*3.5,m*.12)};}return{l:m*.05,r:m*.05,t:m*.05,b:m*.2};}
  case 'round':{var r=m*(hasBw?bw:4)/100;return{l:r,r:r,t:r,b:r};}
  case 'curl':{var c=m*.035;return{l:c,r:c,t:c,b:c};}
  case 'torn':{var t=m*.055;return{l:t,r:t,t:t,b:t};}
  case 'film':return w>=h?{l:m*.03,r:m*.03,t:m*.13,b:m*.13}:{l:m*.13,r:m*.13,t:m*.03,b:m*.03};
  default:return{l:0,r:0,t:0,b:0};}}
function box(frame,w,h,bw){var f=pad(frame,w,h,bw);return[-w/2-f.l,-h/2-f.t,w/2+f.r,h/2+f.b];}
// 卷角+胶带的胶带会伸出相框上沿一点：给布局/点选用的额外外扩
function overhang(frame,w,h,tape){if(frame==='curl'&&tape!==false){var m=Math.min(w,h);return m*.11*0.6;}return 0;}
function shadowOn(c,blur,dy,a){c.shadowColor='rgba(35,22,10,'+a+')';c.shadowBlur=blur;c.shadowOffsetX=0;c.shadowOffsetY=dy;}
function shadowOff(c){c.shadowColor='transparent';c.shadowBlur=0;c.shadowOffsetY=0;}
function rr(c,x,y,w,h,r){c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath();}
function tornPath(c,b,w,h,seed){var R=rng(seed||1),m=Math.min(w,h),amp=m*.014,n=36,x0=b[0],y0=b[1],x1=b[2],y1=b[3];c.beginPath();
  var side=function(ax,ay,bx,by,nx,ny,first){for(var i=0;i<n;i++){var t=i/n,j=(R()-.5)*2*amp+(R()<.18?(R()-.3)*amp*1.6:0);var x=ax+(bx-ax)*t+nx*j,y=ay+(by-ay)*t+ny*j;(first&&i===0)?c.moveTo(x,y):c.lineTo(x,y);}};
  side(x0,y0,x1,y0,0,1,true);side(x1,y0,x1,y1,-1,0);side(x1,y1,x0,y1,0,-1);side(x0,y1,x0,y0,1,0);c.closePath();}
function drawTape(c,cx,cy,len,th,ang,seed,SC){var R=rng(seed);c.save();c.translate(cx,cy);c.rotate(ang);
  c.beginPath();var z=th*.12,steps=7,i;c.moveTo(-len/2,-th/2);c.lineTo(len/2,-th/2);
  for(i=1;i<=steps;i++)c.lineTo(len/2+(i%2?z:0)*(R()*.8+.4),-th/2+th*i/steps);
  c.lineTo(-len/2,th/2);for(i=steps-1;i>=0;i--)c.lineTo(-len/2-(i%2?z:0)*(R()*.8+.4),-th/2+th*i/steps);c.closePath();
  shadowOn(c,th*.12*SC,th*.04*SC,.12);c.fillStyle='rgba(242,234,212,.62)';c.fill();shadowOff(c);
  c.clip();c.globalAlpha=.22;c.strokeStyle='#fffaf0';c.lineWidth=th*.01;for(i=0;i<70;i++){var x=(R()-.5)*len,y=(R()-.5)*th;c.beginPath();c.moveTo(x,y);c.lineTo(x+(R()-.5)*th*.6,y+(R()-.5)*th*.15);c.stroke();}
  c.globalAlpha=.08;c.fillStyle='#8a7a5a';for(i=0;i<30;i++)c.fillRect((R()-.5)*len,(R()-.5)*th,th*.03,th*.03);
  var g=c.createLinearGradient(0,-th/2,0,th/2);g.addColorStop(0,'rgba(255,255,255,.35)');g.addColorStop(.5,'rgba(255,255,255,0)');c.globalAlpha=1;c.fillStyle=g;c.fillRect(-len,-th/2,len*2,th);c.restore();}
/* 在已平移/旋转到照片中心的坐标系里画一张带边框的照片。
   o={w,h,frame,seed,bw,img,SC(画布缩放，用于阴影模糊),blur,dy(简单边框阴影，像素，默认 18/6),tape(卷角是否带胶带，默认 true),under(只加阴影的底色)} */
function drawFramed(c,o){var w=o.w,h=o.h,frame=o.frame||'none',SC=o.SC||1,im=o.img,b=box(frame,w,h,o.bw),f=pad(frame,w,h,o.bw),m=Math.min(w,h),x0=b[0],y0=b[1],x1=b[2],y1=b[3],bw=x1-x0,bh=y1-y0;
  var blur=o.blur!=null?o.blur:18,dy=o.dy!=null?o.dy:6;
  var pic=function(){if(im&&im.complete&&im.naturalWidth)c.drawImage(im,-w/2,-h/2,w,h);};
  switch(frame){
  case 'white':case 'polaroid':shadowOn(c,blur*SC,dy*SC,.25);c.fillStyle='#fffdf8';c.fillRect(x0,y0,bw,bh);shadowOff(c);pic();break;
  case 'shadow':shadowOn(c,blur*SC,dy*SC,.25);c.fillStyle=o.under||'#000';c.fillRect(-w/2,-h/2,w,h);shadowOff(c);pic();break;
  case 'round':{var r=Math.min(bw,bh)*.06;shadowOn(c,blur*SC,dy*SC,.25);rr(c,x0,y0,bw,bh,r);c.fillStyle='#fffdf8';c.fill();shadowOff(c);
    c.save();rr(c,-w/2,-h/2,w,h,Math.max(0,r-f.l));c.clip();pic();c.restore();break;}
  case 'curl':{var k=m*.17;
    c.save();c.beginPath();c.moveTo(x0+m*.01,y0+m*.01);c.lineTo(x1,y0+m*.01);c.lineTo(x1+k*.18,y1-k*.2);c.lineTo(x1-k*.15,y1+k*.22);c.lineTo(x0+m*.01,y1);c.closePath();
    shadowOn(c,m*.05*SC,m*.018*SC,.34);c.fillStyle='rgba(0,0,0,.18)';c.fill();c.restore();
    var outline=function(){c.beginPath();c.moveTo(x0,y0);c.lineTo(x1,y0);c.lineTo(x1,y1-k);c.quadraticCurveTo(x1-k*.38,y1-k*.38,x1-k,y1);c.lineTo(x0,y1);c.closePath();};
    outline();shadowOn(c,m*.008*SC,m*.003*SC,.4);c.fillStyle='#fbf8f1';c.fill();shadowOff(c);
    c.save();outline();c.clip();pic();
    var g=c.createRadialGradient(x1-k*.45,y1-k*.45,0,x1-k*.45,y1-k*.45,k*1.5);g.addColorStop(0,'rgba(40,25,10,.18)');g.addColorStop(1,'rgba(40,25,10,0)');c.fillStyle=g;c.fillRect(x0,y0,bw,bh);
    c.strokeStyle='rgba(255,255,255,.10)';c.lineWidth=m*.004;c.beginPath();c.moveTo(x0+bw*.18,y0);c.quadraticCurveTo(x0+bw*.3,y0+bh*.5,x0+bw*.24,y1);c.stroke();
    c.strokeStyle='rgba(0,0,0,.05)';c.lineWidth=m*.003;c.beginPath();c.moveTo(x0+bw*.18+m*.004,y0);c.quadraticCurveTo(x0+bw*.3+m*.004,y0+bh*.5,x0+bw*.24+m*.004,y1);c.stroke();
    c.restore();
    c.save();c.beginPath();c.moveTo(x1,y1-k);c.quadraticCurveTo(x1-k*.38,y1-k*.38,x1-k,y1);c.quadraticCurveTo(x1-k*.78,y1-k*.62,x1-k*.62,y1-k*.62);c.quadraticCurveTo(x1-k*.62,y1-k*.78,x1,y1-k);c.closePath();
    shadowOn(c,m*.02*SC,m*.008*SC,.3);var g2=c.createLinearGradient(x1-k*.3,y1-k*.3,x1-k*.75,y1-k*.75);g2.addColorStop(0,'#d9d2c4');g2.addColorStop(.55,'#f4efe4');g2.addColorStop(1,'#fffdf7');c.fillStyle=g2;c.fill();shadowOff(c);
    c.strokeStyle='rgba(120,100,70,.25)';c.lineWidth=m*.002;c.stroke();c.restore();
    if(o.tape!==false)drawTape(c,x0+bw*.5,y0+m*.01,Math.max(m*.42,70),m*.11,(((o.seed||0)%9)-4)*Math.PI/180,o.seed||7,SC);break;}
  case 'torn':{c.save();tornPath(c,b,w,h,o.seed);shadowOn(c,m*.03*SC,m*.012*SC,.28);c.fillStyle='#fbf8f0';c.fill();shadowOff(c);
    c.strokeStyle='rgba(150,135,110,.35)';c.lineWidth=m*.003;c.stroke();c.restore();pic();
    c.strokeStyle='rgba(0,0,0,.06)';c.lineWidth=m*.003;c.strokeRect(-w/2,-h/2,w,h);break;}
  case 'film':{var hor=w>=h,bt=hor?f.t:f.l;c.save();c.beginPath();c.rect(x0,y0,bw,bh);
    var hw=bt*.34,hh=bt*.24,gap=bt*.6,ln=hor?bw:bh,cnt=Math.floor(ln/gap),off=(ln-cnt*gap)/2+gap/2;
    for(var i=0;i<cnt;i++){var p=off+i*gap-hw/2;for(var s=0;s<2;s++){var x,y,ww,hh2;if(hor){x=x0+p;y=s?y1-bt*.5-hh/2:y0+bt*.5-hh/2;ww=hw;hh2=hh;}else{y=y0+p;x=s?x1-bt*.5-hh/2:x0+bt*.5-hh/2;ww=hh;hh2=hw;}
      var rad=Math.min(ww,hh2)*.22;c.moveTo(x+rad,y);c.arcTo(x+ww,y,x+ww,y+hh2,rad);c.arcTo(x+ww,y+hh2,x,y+hh2,rad);c.arcTo(x,y+hh2,x,y,rad);c.arcTo(x,y,x+ww,y,rad);c.closePath();}}
    shadowOn(c,m*.025*SC,m*.01*SC,.3);c.fillStyle='#24201c';c.fill('evenodd');shadowOff(c);c.restore();pic();
    c.save();c.fillStyle='rgba(222,160,80,.75)';c.font=(bt*.16)+'px monospace';c.textBaseline='middle';
    if(hor){c.textAlign='left';c.fillText('24   ▸ 24A',x0+bw*.06,y1-bt*.13);}else{c.translate(x1-bt*.13,y0+bh*.06);c.rotate(Math.PI/2);c.fillText('24   ▸ 24A',0,0);}c.restore();break;}
  default:pic();}}
var API={FRAMES:FRAMES,KEYS:KEYS,BW_FRAMES:BW_FRAMES,rng:rng,pad:pad,box:box,overhang:overhang,drawFramed:drawFramed,drawTape:drawTape,tornPath:tornPath,shadowOn:shadowOn,shadowOff:shadowOff};
if(typeof module!=='undefined'&&module.exports)module.exports=API;else root.PhotoFrames=API;
})(this);
