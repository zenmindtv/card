/* card V4.6 共用 Markdown 排版：index / xhs / photo-collage。
   支持：# ## ### 标题；**粗体** *斜体* <u>下划线</u> ~~删除线~~；- 无序列表；1. 有序列表；> 或 | 引用。
   快捷键（选中文字）：Ctrl/Cmd+B 粗体、I 斜体、U 下划线、Ctrl/Cmd+Shift+S 删除线。
   普通 <script src>，file:// 可用。 */
(function(root){
'use strict';
var MD_NS='，。、；：？！）》」』】”’,.;:?!)]}%…—·～';
var MD_NE='（《「『【“‘([{';
var MD_SCALE={h1:1.6,h2:1.35,h3:1.15,p:1,q:1,ul:1,ol:1};
var MD_TOK=/[\u2E80-\u9FFF\uF900-\uFAFF\uFF00-\uFFEF\u3000-\u303F\u2010-\u2027]|[^\s\u2E80-\u9FFF\uF900-\uFAFF\uFF00-\uFFEF\u3000-\u303F\u2010-\u2027]+|\s+/g;

function mdInline(s){
  var runs=[],b=false,it=false,u=false,st=false,buf='',j=0;
  function push(){if(buf){runs.push({t:buf,b:b,i:it,u:u,s:st});buf='';}}
  while(j<s.length){
    if(s.substr(j,2)==='~~'&&(st||s.indexOf('~~',j+2)>=0)){push();st=!st;j+=2;continue;}
    if(s.substr(j,2)==='**'&&(b||s.indexOf('**',j+2)>=0)){push();b=!b;j+=2;continue;}
    if(s.charAt(j)==='*'&&(it||s.indexOf('*',j+1)>=0)){push();it=!it;j+=1;continue;}
    if(!u&&/^<u>/i.test(s.substr(j,3))&&/<\/u>/i.test(s.slice(j+3))){push();u=true;j+=3;continue;}
    if(u&&/^<\/u>/i.test(s.substr(j,4))){push();u=false;j+=4;continue;}
    buf+=s.charAt(j);j++;
  }
  push();return runs;
}
function mdParse(text){
  return String(text||'').replace(/\r/g,'').split('\n').map(function(line){
    var m;
    if((m=/^\s*(#{1,3})[ \u3000]+(.*\S.*)$/.exec(line)))return {k:'h'+m[1].length,runs:mdInline(m[2].trim())};
    if((m=/^\s*[|\uFF5C>\uFF1E][ \u3000]?(.*)$/.exec(line)))return {k:'q',runs:mdInline(m[1].replace(/\s+$/,''))};
    if((m=/^\s*[-*+][ \u3000]+(.*)$/.exec(line)))return {k:'ul',runs:mdInline(m[1].replace(/\s+$/,''))};
    if((m=/^\s*(\d+)[.)．][ \u3000]+(.*)$/.exec(line)))return {k:'ol',n:+m[1],runs:mdInline(m[2].replace(/\s+$/,''))};
    if(line.trim()==='')return {k:'blank',runs:[]};
    return {k:'p',runs:mdInline(line.replace(/\s+$/,''))};
  });
}
function mdPlain(runs){return runs.map(function(r){return r.t;}).join('');}
function mdWrap(ctx,runs,maxW,size,weight,font){
  var units=[],m;
  runs.forEach(function(r){MD_TOK.lastIndex=0;while((m=MD_TOK.exec(r.t)))units.push({t:m[0],r:r});});
  ctx.font=weight+' '+size+'px '+font;
  var rows=[],cur=[],cw=0,isSp=function(t){return /^\s+$/.test(t);};
  function flush(){while(cur.length&&isSp(cur[cur.length-1].t)){cw-=cur[cur.length-1].w;cur.pop();}rows.push(cur);cur=[];cw=0;}
  for(var i=0;i<units.length;i++){
    var u=units[i],sp=isSp(u.t);u.w=ctx.measureText(u.t).width;
    if(sp&&!cur.length)continue;
    if(!sp&&u.w>maxW&&Array.from(u.t).length>1){units.splice.apply(units,[i,1].concat(Array.from(u.t).map(function(c){return {t:c,r:u.r};})));i--;continue;}
    if(cw+u.w<=maxW||!cur.length){cur.push(u);cw+=u.w;continue;}
    if(u.t.length===1&&MD_NS.indexOf(u.t)>=0&&cw+u.w<=maxW+size*0.5){cur.push(u);cw+=u.w;continue;}
    var last=cur[cur.length-1];
    if(cur.length>1&&last.t.length===1&&MD_NE.indexOf(last.t)>=0){cur.pop();cw-=last.w;flush();cur=[last];cw=last.w;}
    else flush();
    if(!sp)i--;
  }
  if(cur.length||!rows.length)flush();
  return rows.map(function(us){var segs=[],w=0;us.forEach(function(u){var l=segs[segs.length-1];if(l&&l.r===u.r){l.t+=u.t;l.w+=u.w;}else segs.push({t:u.t,r:u.r,w:u.w});w+=u.w;});return {segs:segs,w:w};});
}
function mdLayout(ctx,blocks,maxW,size,ratio,weight,font){
  var out=[],olAuto=0;
  blocks.forEach(function(b,bi){
    if(b.k==='blank'){olAuto=0;out.push({blank:true,k:'blank',size:size,lh:Math.round(size*ratio),segs:[],w:0,bi:bi,indent:0});return;}
    var sz=Math.round(size*(MD_SCALE[b.k]||1)),head=b.k.charAt(0)==='h';
    var list=b.k==='ul'||b.k==='ol';
    if(b.k==='ol')olAuto=b.n||olAuto+1;else if(b.k!=='ul')olAuto=0;
    var mark=b.k==='ul'?'• ':(b.k==='ol'?olAuto+'. ':'');
    var markW=0;if(mark){ctx.font=weight+' '+sz+'px '+font;markW=ctx.measureText(mark).width;}
    var indent=(b.k==='q'?Math.round(sz*0.9):0)+(list?Math.round(sz*0.15)+markW:0);
    var lh=head?Math.round(sz*Math.max(1.2,Math.min(ratio,1.45))):Math.round(sz*ratio);
    mdWrap(ctx,b.runs,Math.max(20,maxW-indent),sz,weight,font).forEach(function(r,ri){
      out.push({k:b.k,size:sz,lh:lh,indent:indent,mark:ri===0?mark:'',markW:markW,segs:r.segs,w:r.w+markW,weight:weight,bi:bi,first:ri===0,text:r.segs.map(function(s){return s.t;}).join('')});
    });
  });
  return out;
}
function mdText(ctx,t,x,y,bold,size){
  ctx.fillText(t,x,y);
  if(bold){ctx.lineWidth=Math.max(1,size*0.04);ctx.strokeStyle=ctx.fillStyle;ctx.lineJoin='round';ctx.strokeText(t,x,y);}
}
function mdDrawRow(ctx,row,ax,yTop,align,color,sub,font){
  if(row.blank)return;
  // layout: indent 已含列表标记宽度 markW；w = 正文宽 + markW。可视宽 = indent + 正文宽
  var size=row.size,y=yTop+(row.lh-size)/2,mw=row.markW||0,visW=row.indent+(row.w-mw);
  var x=align==='center'?ax-visW/2:(align==='right'?ax-visW:ax);
  ctx.save();ctx.textAlign='left';ctx.textBaseline='top';
  if(row.k==='q'){ctx.fillStyle=sub||color;ctx.globalAlpha=.6;ctx.fillRect(x+size*0.12,yTop+row.lh*0.04,Math.max(3,size*0.09),row.lh*0.92);}
  var cx=x+row.indent-mw;
  if(row.mark){ctx.font=(row.weight||'400')+' '+size+'px '+font;ctx.fillStyle=color;ctx.globalAlpha=1;ctx.fillText(row.mark,cx,y);cx+=mw;}
  var head=row.k.charAt(0)==='h';
  row.segs.forEach(function(s){
    var r=s.r,bold=r.b||head;
    ctx.font=(row.weight||'400')+' '+size+'px '+font;
    ctx.fillStyle=color;ctx.globalAlpha=row.k==='q'?0.72:1;
    if(r.i){ctx.save();ctx.translate(cx,y+size*0.85);ctx.transform(1,0,-0.21,1,0,0);mdText(ctx,s.t,0,-size*0.85,bold,size);ctx.restore();}
    else mdText(ctx,s.t,cx,y,bold,size);
    if(r.u&&s.t.trim())ctx.fillRect(cx,y+size*1.02,s.w,Math.max(2,size*0.055));
    if(r.s&&s.t.trim()){ctx.globalAlpha=0.85;ctx.fillRect(cx,y+size*0.55,s.w,Math.max(2,size*0.06));ctx.globalAlpha=row.k==='q'?0.72:1;}
    cx+=s.w;
  });
  ctx.restore();
}
function mdBindKeys(ta){
  var MK={b:['**','**'],i:['*','*'],u:['<u>','</u>'],s:['~~','~~']};
  ta.addEventListener('keydown',function(e){
    if(!(e.ctrlKey||e.metaKey)||e.altKey)return;
    var key=(e.key||'').toLowerCase(),mk;
    if(key==='s'){if(e.shiftKey)mk=MK.s;} else if(!e.shiftKey)mk=MK[key];
    if(!mk)return;
    e.preventDefault();
    var v=ta.value,s=ta.selectionStart,en=ta.selectionEnd,o=mk[0],c=mk[1],sel=v.slice(s,en);
    var before=v.slice(0,s),after=v.slice(en);
    function isOpen(str){if(!str.endsWith(o))return false;if(key==='i'&&!e.shiftKey){var n=str.length-str.replace(/\*+$/,'').length;return n===1||n===3;}return true;}
    function isClose(str){if(!str.startsWith(c))return false;if(key==='i'&&!e.shiftKey){var n=str.length-str.replace(/^\*+/,'').length;return n===1||n===3;}return true;}
    var a,bEnd,rep,ns,ne;
    if(isOpen(before)&&isClose(after)){a=s-o.length;bEnd=en+c.length;rep=sel;ns=a;ne=a+sel.length;}
    else if(sel.length>=o.length+c.length&&sel.startsWith(o)&&sel.endsWith(c)&&(key!=='i'||e.shiftKey||!/^\*\*/.test(sel)||/^\*\*\*/.test(sel))){a=s;bEnd=en;rep=sel.slice(o.length,sel.length-c.length);ns=s;ne=s+rep.length;}
    else{a=s;bEnd=en;rep=o+sel+c;ns=s+o.length;ne=ns+sel.length;}
    ta.focus();ta.setSelectionRange(a,bEnd);
    var ok=false;try{ok=document.execCommand('insertText',false,rep);}catch(x){}
    if(!ok||ta.value.slice(a,a+rep.length)!==rep){ta.value=v.slice(0,a)+rep+v.slice(bEnd);ta.dispatchEvent(new Event('input',{bubbles:true}));}
    ta.setSelectionRange(ns,ne);
  });
}
function mdHeight(lines){var h=0;lines.forEach(function(l){h+=l.lh;});return h;}
function mdWidth(lines){var w=0;lines.forEach(function(l){if(l.blank)return;var vis=l.indent+(l.w-(l.markW||0));if(vis>w)w=vis;});return w;}

var API={parse:mdParse,inline:mdInline,plain:mdPlain,wrap:mdWrap,layout:mdLayout,drawRow:mdDrawRow,bindKeys:mdBindKeys,height:mdHeight,width:mdWidth,SCALE:MD_SCALE};
if(typeof module!=='undefined'&&module.exports)module.exports=API;else root.CardMd=API;
})(this);
