/* card V4.5（V4.6.3 选中框样式更新）本地插图模块：index（文字转分享图）使用（V4.5 起小红书版不再插图）。图片只在浏览器本地处理。
   边框绘制与照片拼贴共用 photo-frames.js（需先引入）。 */
(function(root){
'use strict';
var PF=(typeof module!=='undefined'&&module.exports)?require('./photo-frames.js'):root.PhotoFrames;
var FRAMES=PF.FRAMES;
var BW_KEYS=['white','polaroid','round']; // 这三种边框宽度可调；卷角/撕边/齿孔沿用拼贴的固定比例
function seedFor(id){var n=+String(id).slice(1)||1;return (n*7919+101)%1000000007;}
var KEYS=FRAMES.map(function(f){return f[0];});
var MAX_ITEMS=30,MAX_SIDE=1600;
function num(v,a,b){return typeof v==='number'&&isFinite(v)&&v>=a&&v<=b;}
function clamp(v,a,b){return Math.max(a,Math.min(b,v));}
// 几何：x,y 是图片中心在画布上的比例位置；w 是图片宽度占画布宽度的比例；高度按原图比例
function geom(it,W,H){
  var pw=it.w*W,ph=pw*it.ih/it.iw,bw=BW_KEYS.indexOf(it.frame)>=0?it.bw:undefined,bx=PF.box(it.frame,pw,ph,bw),oh=PF.overhang(it.frame,pw,ph);
  return {pw:pw,ph:ph,cx:it.x*W,cy:it.y*H,bw:bw,box:[bx[0],bx[1]-oh,bx[2],bx[3]]};
}
function drawOne(c,it,W,H,img){
  var g=geom(it,W,H),B=Math.min(W,H);
  c.save();c.translate(g.cx,g.cy);c.rotate(it.rot*Math.PI/180);
  PF.drawFramed(c,{w:g.pw,h:g.ph,frame:it.frame,seed:it.seed||seedFor(it.id),bw:g.bw,img:img,SC:1,blur:B*.018,dy:B*.006,under:'#fff',tape:true});
  c.restore();
}
// front=true 画在文字前面，false 画在文字后面；page 为 undefined 时不按页筛选
function draw(c,items,W,H,cache,front,page){
  items.forEach(function(it){if(!!it.front!==!!front)return;if(page!==undefined&&it.page!==page)return;drawOne(c,it,W,H,cache[it.id]);});
}
function drawSel(c,it,W,H){var g=geom(it,W,H),b=g.box,k=Math.max(1,W/700);c.save();c.translate(g.cx,g.cy);c.rotate(it.rot*Math.PI/180);
  var A=(typeof getComputedStyle==='function'&&document.body&&getComputedStyle(document.body).getPropertyValue('--acc').trim())||'#2a6bff';c.lineWidth=4*k;c.strokeStyle='rgba(255,255,255,.9)';c.strokeRect(b[0]-3*k,b[1]-3*k,b[2]-b[0]+6*k,b[3]-b[1]+6*k);c.lineWidth=1.6*k;c.strokeStyle=A;c.strokeRect(b[0]-3*k,b[1]-3*k,b[2]-b[0]+6*k,b[3]-b[1]+6*k);c.restore();}
// 点选：先找文字前面的图（从上到下），再找文字后面的
function hit(items,W,H,x,y,page){
  var order=items.filter(function(i){return i.front&&(page===undefined||i.page===page);}).reverse().concat(items.filter(function(i){return !i.front&&(page===undefined||i.page===page);}).reverse());
  for(var n=0;n<order.length;n++){var it=order[n],g=geom(it,W,H),a=-it.rot*Math.PI/180,dx=x-g.cx,dy=y-g.cy,lx=dx*Math.cos(a)-dy*Math.sin(a),ly=dx*Math.sin(a)+dy*Math.cos(a);
    if(lx>=g.box[0]&&lx<=g.box[2]&&ly>=g.box[1]&&ly<=g.box[3])return it;}
  return null;
}
// 层级：只在同一页、同在文字前（或后）的图片之间调整
function move(items,id,dir){
  var it=items.filter(function(i){return i.id===id;})[0];if(!it)return false;
  var grp=items.filter(function(i){return i.page===it.page&&!!i.front===!!it.front;}),k=grp.indexOf(it),j;
  if(dir==='up')j=k+1;else if(dir==='down')j=k-1;else if(dir==='top')j=grp.length-1;else j=0;
  j=clamp(j,0,grp.length-1);if(j===k)return false;
  grp.splice(k,1);grp.splice(j,0,it);
  var slots=[];items.forEach(function(i,n){if(grp.indexOf(i)>=0)slots.push(n);});
  slots.forEach(function(n,q){items[n]=grp[q];});return true;
}
function sanitize(arr){
  var out=[],bad=0;if(!Array.isArray(arr))return {items:out,bad:0};
  arr.slice(0,MAX_ITEMS).forEach(function(i){
    if(!i||typeof i.id!=='string'||!/^g\d+$/.test(i.id)||typeof i.src!=='string'||!/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(i.src)||!num(i.iw,1,10000)||!num(i.ih,1,10000)||!num(i.x,-.5,1.5)||!num(i.y,-.5,1.5)||!num(i.w,.02,3)||!num(i.rot,-180,180)||KEYS.indexOf(i.frame)<0||!num(i.bw,0,15)||(i.seed!==undefined&&!num(i.seed,0,4294967295))){bad++;return;}
    var page=i.page===undefined?0:i.page;if(!num(page,0,999)||page%1){bad++;return;}
    out.push({id:i.id,src:i.src,iw:i.iw,ih:i.ih,x:i.x,y:i.y,w:i.w,rot:i.rot,frame:i.frame,bw:i.bw,seed:i.seed===undefined?seedFor(i.id):Math.floor(i.seed),front:i.front!==false,page:page});});
  return {items:out,bad:bad+Math.max(0,arr.length-MAX_ITEMS)};
}
function nextId(items){var m=0;items.forEach(function(i){var n=+i.id.slice(1);if(n>m)m=n;});return 'g'+(m+1);}
function create(items,src,iw,ih,page){var w=.45,asp=ih/iw,id=nextId(items);return {id:id,seed:seedFor(id),src:src,iw:iw,ih:ih,x:.5,y:.5,w:w,rot:0,frame:'white',bw:4,front:true,page:page||0};}
function orphans(items,total){return items.filter(function(i){return i.page>=total;});}
function prepare(file){return new Promise(function(ok,no){
  if(/heic|heif/i.test(file.type)||/\.(heic|heif)$/i.test(file.name))return no('HEIC 格式浏览器打不开，请先转成 JPG');
  var r=new FileReader();r.onerror=function(){no('读取失败');};r.onload=function(){var im=new Image();im.onerror=function(){no('这张图片打不开');};im.onload=function(){
    var k=Math.min(1,MAX_SIDE/Math.max(im.naturalWidth,im.naturalHeight)),c=document.createElement('canvas');c.width=Math.max(1,Math.round(im.naturalWidth*k));c.height=Math.max(1,Math.round(im.naturalHeight*k));
    c.getContext('2d').drawImage(im,0,0,c.width,c.height);var png=file.type==='image/png';
    ok({src:c.toDataURL(png?'image/png':'image/jpeg',.86),iw:c.width,ih:c.height,shrunk:k<1});};im.src=r.result;};r.readAsDataURL(file);});}
// 侧栏面板。opt: {el, items(), page(), pageName(p), pages(), sel(), setSel(id), changed(commit), say(msg,err)}
function panel(opt){
  var el=opt.el,input=document.createElement('input');input.type='file';input.accept='image/png,image/jpeg,image/webp,.heic,.heif';input.multiple=true;input.style.display='none';
  function E(t,txt,cls){var e=document.createElement(t);if(txt!=null)e.textContent=txt;if(cls)e.className=cls;return e;}
  input.addEventListener('change',function(){var fs=[].slice.call(input.files);input.value='';var items=opt.items(),p=opt.page(),done=0,bad=[];
    (function next(){if(!fs.length){if(done)opt.changed(true);opt.say((done?'已插入 '+done+' 张图片（只在本机处理）。':'')+(bad.length?' 未插入：'+bad.join('；'):''),!!bad.length);build();return;}
      var f=fs.shift();if(items.length>=MAX_ITEMS){bad.push(f.name+'（最多 '+MAX_ITEMS+' 张）');return next();}
      prepare(f).then(function(r){var it=create(items,r.src,r.iw,r.ih,p);it.x=clamp(.5+done*.04,0,1);it.y=clamp(.5+done*.04,0,1);items.push(it);opt.setSel(it.id);done++;setTimeout(next,0);},function(e){bad.push(f.name+'（'+e+'）');next();});})();});
  function slider(lab,min,max,step,val,fmt,on){var w=E('div'),l=E('div',null,'lab'),b=E('b'),r=document.createElement('input');r.type='range';r.min=min;r.max=max;r.step=step;r.value=val;
    l.textContent=lab+' ';b.textContent=fmt(val);l.appendChild(b);r.addEventListener('input',function(){b.textContent=fmt(+r.value);on(+r.value);opt.changed(false);});r.addEventListener('change',function(){opt.changed(true);});w.appendChild(l);w.appendChild(r);return w;}
  function btn(t,f){var b=E('button',t);b.type='button';b.addEventListener('click',f);return b;}
  function build(){
    el.replaceChildren();var items=opt.items(),p=opt.page(),here=items.filter(function(i){return i.page===p;});
    var top=E('div',null,'imgrow');top.appendChild(btn(opt.uploadLabel?opt.uploadLabel(p):'插入图片（可多选）',function(){input.click();}));el.appendChild(top);el.appendChild(input);
    if(opt.extra)opt.extra(el);
    var lost=opt.pages?orphans(items,opt.pages()):[];
    if(lost.length){var w=E('div','有 '+lost.length+' 张图片所在的页已经没有了（正文变短了），暂时不显示，也不会丢失。请在下面把它们移到现有的页：','imgwarn');el.appendChild(w);
      lost.forEach(function(it){var r=E('div',null,'imgrow');r.appendChild(E('span','原第 '+(it.page+1)+' 张'));r.appendChild(btn('移到当前页',function(){it.page=p;opt.setSel(it.id);opt.changed(true);build();}));r.appendChild(btn('删除',function(){items.splice(items.indexOf(it),1);opt.changed(true);build();}));el.appendChild(r);});}
    if(!here.length){el.appendChild(E('div',opt.pages?'这一页还没有图片。':'还没有图片。','imgtip'));return;}
    var list=E('div',null,'imglist');here.forEach(function(it,n){var t=document.createElement('img');t.src=it.src;t.alt='图片 '+(n+1);t.title=(it.front?'在文字前面':'在文字后面');t.className=it.id===opt.sel()?'on':'';t.addEventListener('click',function(){opt.setSel(it.id);opt.changed(false);build();});list.appendChild(t);});el.appendChild(list);
    var it=here.filter(function(i){return i.id===opt.sel();})[0];if(!it){el.appendChild(E('div','点上面的小图选中，或者直接在画布上点图片。','imgtip'));return;}
    var fs=document.createElement('select');FRAMES.forEach(function(f){var o=E('option',f[1]);o.value=f[0];fs.appendChild(o);});fs.value=it.frame;fs.addEventListener('change',function(){it.frame=fs.value;opt.changed(true);build();});
    var l=E('div','边框样式','lab');el.appendChild(l);el.appendChild(fs);
    if(BW_KEYS.indexOf(it.frame)>=0)el.appendChild(slider('边框宽度',0,12,.5,it.bw,function(v){return v+'%';},function(v){it.bw=v;}));
    else el.appendChild(E('div','这种边框按照片拼贴的固定比例绘制，宽度跟着图片大小变化。','imgtip'));
    el.appendChild(slider('图片宽度',5,120,1,Math.round(it.w*100),function(v){return v+'%';},function(v){it.w=v/100;}));
    el.appendChild(slider('左右位置',-20,120,1,Math.round(it.x*100),function(v){return v+'%';},function(v){it.x=v/100;}));
    el.appendChild(slider('上下位置',-20,120,1,Math.round(it.y*100),function(v){return v+'%';},function(v){it.y=v/100;}));
    el.appendChild(slider('旋转',-180,180,1,it.rot,function(v){return v+'°';},function(v){it.rot=v;}));
    el.appendChild(E('div','层级（只在同一页、同在文字前或后的图片之间调整）','lab'));
    var lr=E('div',null,'imgrow');[['置顶','top'],['上移','up'],['下移','down'],['置底','bottom']].forEach(function(a){lr.appendChild(btn(a[0],function(){if(move(items,it.id,a[1]))opt.changed(true);build();}));});el.appendChild(lr);
    var fr=E('div',null,'imgrow');fr.appendChild(btn(it.front?'现在在文字前面 → 放到文字后面':'现在在文字后面 → 放到文字前面',function(){it.front=!it.front;opt.changed(true);build();}));el.appendChild(fr);
    var ops=E('div',null,'imgrow');ops.appendChild(btn('复制',function(){if(items.length>=MAX_ITEMS)return opt.say('最多 '+MAX_ITEMS+' 张',true);var c=JSON.parse(JSON.stringify(it));c.id=nextId(items);c.seed=seedFor(c.id);c.x=clamp(c.x+.04,-.2,1.2);c.y=clamp(c.y+.04,-.2,1.2);items.push(c);opt.setSel(c.id);opt.changed(true);build();}));
    ops.appendChild(btn('删除',function(){items.splice(items.indexOf(it),1);opt.setSel(null);opt.changed(true);build();}));el.appendChild(ops);
  }
  build();return {build:build};
}
var API={FRAMES:FRAMES,KEYS:KEYS,BW_KEYS:BW_KEYS,seedFor:seedFor,MAX_ITEMS:MAX_ITEMS,geom:geom,draw:draw,drawOne:drawOne,drawSel:drawSel,hit:hit,move:move,sanitize:sanitize,create:create,nextId:nextId,orphans:orphans,prepare:prepare,panel:panel};
if(typeof module!=='undefined'&&module.exports)module.exports=API;else root.ImgLayer=API;
})(this);
