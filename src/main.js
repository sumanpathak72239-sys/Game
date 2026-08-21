import './style.css';
import { createIcons, Sparkles, LayoutTemplate, Type, Shapes, Image, Upload, Search, Undo2, Redo2, Download, Share2, MousePointer2, Layers3, Palette, Plus, Minus, Maximize2, Trash2, Copy, Lock, Eye, AlignLeft, AlignCenter, AlignRight, ChevronDown, WandSparkles, Square, Circle, Triangle, SlidersHorizontal, Grip, Cloud, Save, FolderOpen, MoreHorizontal } from 'lucide';

const icons={Sparkles,LayoutTemplate,Type,Shapes,Image,Upload,Search,Undo2,Redo2,Download,Share2,MousePointer2,Layers3,Palette,Plus,Minus,Maximize2,Trash2,Copy,Lock,Eye,AlignLeft,AlignCenter,AlignRight,ChevronDown,WandSparkles,Square,Circle,Triangle,SlidersHorizontal,Grip,Cloud,Save,FolderOpen,MoreHorizontal};
const $=(s,p=document)=>p.querySelector(s); const $$=(s,p=document)=>[...p.querySelectorAll(s)];
let uid=10, selected='title', zoom=0.84, history=[], future=[];
let elements=[
 {id:'orb1',type:'shape',shape:'circle',x:424,y:-72,w:275,h:275,color:'#c7b8ff',rotation:0,opacity:1,name:'Purple glow'},
 {id:'orb2',type:'shape',shape:'circle',x:-78,y:438,w:235,h:235,color:'#f9b89e',rotation:0,opacity:1,name:'Coral glow'},
 {id:'tag',type:'text',x:74,y:100,w:190,h:24,text:'DESIGN WITHOUT LIMITS',fontSize:13,fontWeight:700,color:'#7657f6',align:'left',rotation:0,opacity:1,name:'Eyebrow'},
 {id:'title',type:'text',x:71,y:142,w:470,h:145,text:'Ideas deserve\nto look amazing.',fontSize:57,fontWeight:800,color:'#17161b',align:'left',rotation:0,opacity:1,name:'Main heading'},
 {id:'body',type:'text',x:75,y:318,w:385,h:60,text:'Bring your imagination to life with simple,\npowerful creative tools.',fontSize:18,fontWeight:500,color:'#6e6a75',align:'left',rotation:0,opacity:1,name:'Description'},
 {id:'button',type:'shape',shape:'rect',x:74,y:414,w:150,h:49,color:'#17161b',radius:25,rotation:0,opacity:1,name:'Button'},
 {id:'buttonText',type:'text',x:95,y:430,w:108,h:18,text:'Start creating  →',fontSize:13,fontWeight:700,color:'#ffffff',align:'center',rotation:0,opacity:1,name:'Button label'}
];

const app=$('#app');
app.innerHTML=`<div class="app">
<header class="topbar"><div class="brand"><span class="brandmark"><i data-lucide="sparkles"></i></span>Editly</div><div class="file-name">Untitled design <span class="saved"><i data-lucide="cloud" style="width:13px;vertical-align:-2px"></i> Saved</span></div><div class="top-actions"><button class="icon-btn" id="undo" title="Undo"><i data-lucide="undo-2"></i></button><button class="icon-btn" id="redo" title="Redo"><i data-lucide="redo-2"></i></button><span class="top-divider"></span><button class="share-btn"><i data-lucide="share-2" style="width:14px;vertical-align:-2px;margin-right:5px"></i>Share</button><button class="export-btn" id="export"><i data-lucide="download"></i> Export</button><div class="avatar">AP</div></div></header>
<nav class="nav"><button class="nav-item active"><i data-lucide="mouse-pointer-2"></i>Design</button><button class="nav-item"><i data-lucide="layout-template"></i>Templates</button><button class="nav-item"><i data-lucide="image"></i>Media</button><button class="nav-item"><i data-lucide="type"></i>Text</button><button class="nav-item"><i data-lucide="shapes"></i>Elements</button><button class="nav-item"><i data-lucide="palette"></i>Brand</button><div class="nav-bottom"><button class="nav-item"><span class="add-badge"><i data-lucide="plus"></i></span>More</button></div></nav>
<aside class="library"><h2 class="panel-title">Create anything</h2><label class="search"><i data-lucide="search"></i><input placeholder="Search elements" /></label>
<div class="section-head">Add text <span>3 styles</span></div><button class="text-preset heading" data-add-text="heading">Add a heading</button><button class="text-preset subheading" data-add-text="subheading">Add a subheading</button><button class="text-preset body" data-add-text="body">Add a little bit of body text</button>
<div class="section-head">Basic shapes <span>See all</span></div><div class="shape-grid"><button class="shape-card" data-shape="rect"><span class="sq"></span></button><button class="shape-card" data-shape="circle"><span class="ci"></span></button><button class="shape-card" data-shape="triangle"><span class="tr"></span></button></div>
<div class="section-head">Upload media</div><button class="upload" id="uploadBtn"><i data-lucide="upload"></i><b>Upload an image</b><small>PNG, JPG, WEBP</small></button><input type="file" id="fileInput" accept="image/*" hidden>
<div class="section-head">Quick colors</div><div class="color-row">${['#17161b','#7657f6','#ff9b79','#58c6b4','#f3d764','#ffffff'].map(c=>`<button class="swatch" data-quick-color="${c}" style="background:${c}"></button>`).join('')}</div></aside>
<main class="workspace" id="workspace"><div class="canvas-wrap" id="canvasWrap"><span class="canvas-label">INSTAGRAM POST · 620 × 620</span><div class="artboard" id="artboard"></div></div><div class="zoom-control"><button id="zoomOut"><i data-lucide="minus"></i></button><span class="zoom-text" id="zoomText">84%</span><button id="zoomIn"><i data-lucide="plus"></i></button><button id="fit"><i data-lucide="maximize-2"></i></button></div></main>
<aside class="properties"><div class="props-header"><h2>Properties</h2><i data-lucide="sliders-horizontal" style="width:16px;color:#8d8994"></i></div><div class="props-body" id="props"></div></aside>
</div><div class="toast" id="toast"></div>`;
createIcons({icons});

function saveHistory(){history.push(JSON.stringify(elements));if(history.length>50)history.shift();future=[];updateUndo()}
function updateUndo(){$('#undo').disabled=!history.length;$('#redo').disabled=!future.length}
function toast(msg){const t=$('#toast');t.textContent=msg;t.classList.add('show');clearTimeout(t._x);t._x=setTimeout(()=>t.classList.remove('show'),1800)}
function esc(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[c]))}
function getSelected(){return elements.find(e=>e.id===selected)}

function render(){
 const board=$('#artboard');board.innerHTML=elements.map(el=>{
  let style=`left:${el.x}px;top:${el.y}px;width:${el.w}px;height:${el.h}px;opacity:${el.opacity};transform:rotate(${el.rotation||0}deg);`;
  let inside=''; let classes=`canvas-element ${el.type} ${el.id===selected?'selected':''}`;
  if(el.type==='text'){style+=`font-size:${el.fontSize}px;font-weight:${el.fontWeight};color:${el.color};text-align:${el.align};`;inside=esc(el.text).replace(/\n/g,'<br>')}
  if(el.type==='shape'){style+=`background:${el.color};border-radius:${el.shape==='circle'?'50%':(el.radius||0)+'px'};`;if(el.shape==='triangle')style+=`clip-path:polygon(50% 0,100% 100%,0 100%);`}
  if(el.type==='image')inside=`<img src="${el.src}" alt="Uploaded artwork">`;
  return `<div class="${classes}" data-id="${el.id}" style="${style}">${inside}<span class="handle tl"></span><span class="handle br"></span><span class="size-label">${Math.round(el.w)} × ${Math.round(el.h)}</span></div>`
 }).join('');
 board.style.transform=`scale(${zoom})`;$('#canvasWrap').style.width=`${620*zoom}px`;$('#canvasWrap').style.height=`${620*zoom}px`;$('#zoomText').textContent=Math.round(zoom*100)+'%';
 renderProps(); updateUndo();
}
function renderProps(){
 const p=$('#props'),el=getSelected();
 if(!el){p.innerHTML=`<div class="empty-props"><div class="empty-icon"><i data-lucide="mouse-pointer-2"></i></div><b>Select something</b><p>Click any element on your canvas<br>to start editing it.</p></div><div class="prop-section"><div class="prop-title">Layers</div>${layersHTML()}</div>`;createIcons({icons});return}
 let custom='';
 if(el.type==='text') custom=`<div class="prop-section"><div class="prop-title">Typography</div><div class="field"><div class="input-label">TEXT</div><div class="control" style="height:auto;padding:8px"><input id="textValue" value="${esc(el.text).replace(/\n/g,' ')}"></div></div><div class="row" style="margin-top:10px"><div class="field"><div class="input-label">FONT</div><div class="control"><select id="fontWeight"><option value="400">Regular</option><option value="500">Medium</option><option value="600">Semibold</option><option value="700">Bold</option><option value="800">Extra bold</option></select></div></div><div class="field"><div class="input-label">SIZE</div><div class="control"><input id="fontSize" type="number" value="${el.fontSize}"><span>px</span></div></div></div><div class="input-label" style="margin-top:10px">ALIGNMENT</div><div class="align-grid">${['left','center','right'].map(a=>`<button data-align="${a}" class="${el.align===a?'active':''}"><i data-lucide="align-${a}"></i></button>`).join('')}</div></div>`;
 p.innerHTML=`${custom}<div class="prop-section"><div class="prop-title">Appearance</div><div class="row"><div class="field"><div class="input-label">COLOR</div><label class="control color-control"><input id="color" type="color" value="${el.color||'#ffffff'}"><span>${(el.color||'').toUpperCase()}</span></label></div><div class="field"><div class="input-label">OPACITY</div><div class="control"><input id="opacity" type="number" min="0" max="100" value="${Math.round(el.opacity*100)}"><span>%</span></div></div></div></div>
 <div class="prop-section"><div class="prop-title">Position & size</div><div class="row">${['x','y','w','h'].map(k=>`<div class="field"><div class="input-label">${k.toUpperCase()}</div><div class="control"><input class="geom" data-key="${k}" type="number" value="${Math.round(el[k])}"></div></div>`).join('')}</div><div class="field" style="margin-top:10px"><div class="input-label">ROTATION</div><div class="control"><input id="rotation" type="number" value="${el.rotation||0}"><span>°</span></div></div></div>
 <div class="prop-section"><div class="prop-title">Layers</div>${layersHTML()}</div><div class="row"><button class="delete-btn" id="duplicate"><i data-lucide="copy" style="width:13px;vertical-align:-2px"></i> Duplicate</button><button class="delete-btn" id="delete"><i data-lucide="trash-2" style="width:13px;vertical-align:-2px"></i> Delete</button></div>`;
 createIcons({icons}); if(el.type==='text')$('#fontWeight').value=el.fontWeight;
 bindProps(el);
}
function layersHTML(){return [...elements].reverse().map(e=>`<div class="layer ${e.id===selected?'active':''}" data-layer="${e.id}"><span class="layer-thumb" style="background:${e.type==='shape'?e.color:'#f3f1f7'}"><i data-lucide="${e.type==='text'?'type':e.type==='image'?'image':e.shape==='circle'?'circle':'square'}"></i></span><span class="layer-name">${esc(e.name)}</span><i data-lucide="eye"></i></div>`).join('')}
function bindProps(el){
 const on=(sel,event,fn)=>{const n=$(sel);if(n)n.addEventListener(event,fn)};
 on('#textValue','change',e=>{saveHistory();el.text=e.target.value;render()});on('#fontWeight','change',e=>{saveHistory();el.fontWeight=+e.target.value;render()});on('#fontSize','change',e=>{saveHistory();el.fontSize=Math.max(6,+e.target.value);render()});
 on('#color','input',e=>{el.color=e.target.value;render()});on('#color','change',()=>saveHistory());on('#opacity','change',e=>{saveHistory();el.opacity=Math.max(0,Math.min(1,+e.target.value/100));render()});on('#rotation','change',e=>{saveHistory();el.rotation=+e.target.value;render()});
 $$('.geom').forEach(n=>n.addEventListener('change',e=>{saveHistory();el[e.target.dataset.key]=+e.target.value;render()}));$$('[data-align]').forEach(n=>n.onclick=()=>{saveHistory();el.align=n.dataset.align;render()});
 on('#delete','click',()=>removeSelected());on('#duplicate','click',()=>duplicateSelected());
}

function addText(kind){saveHistory();const presets={heading:['Add a heading',38,800,300,52],subheading:['Add a subheading',24,600,270,35],body:['Write something wonderful…',16,400,260,45]};const p=presets[kind];const el={id:'el'+uid++,type:'text',x:180,y:260,w:p[3],h:p[4],text:p[0],fontSize:p[1],fontWeight:p[2],color:'#17161b',align:'left',rotation:0,opacity:1,name:p[0]};elements.push(el);selected=el.id;render();toast('Text added')}
function addShape(shape){saveHistory();const el={id:'el'+uid++,type:'shape',shape,x:245,y:245,w:130,h:130,color:shape==='rect'?'#7657f6':shape==='circle'?'#ff9b79':'#58c6b4',radius:shape==='rect'?14:0,rotation:0,opacity:1,name:shape[0].toUpperCase()+shape.slice(1)};elements.push(el);selected=el.id;render();toast('Shape added')}
function removeSelected(){if(!selected)return;saveHistory();elements=elements.filter(e=>e.id!==selected);selected=null;render();toast('Element deleted')}
function duplicateSelected(){const el=getSelected();if(!el)return;saveHistory();const copy={...el,id:'el'+uid++,x:el.x+18,y:el.y+18,name:el.name+' copy'};elements.push(copy);selected=copy.id;render();toast('Duplicated')}

$('#artboard').addEventListener('pointerdown',e=>{
 const node=e.target.closest('.canvas-element');if(!node){selected=null;render();return}const id=node.dataset.id,el=elements.find(x=>x.id===id);selected=id;render();
 const startX=e.clientX,startY=e.clientY,orig={x:el.x,y:el.y,w:el.w,h:el.h};const resize=e.target.classList.contains('handle');saveHistory();
 function move(ev){const dx=(ev.clientX-startX)/zoom,dy=(ev.clientY-startY)/zoom;if(resize){el.w=Math.max(28,orig.w+dx);el.h=Math.max(20,orig.h+dy)}else{el.x=orig.x+dx;el.y=orig.y+dy}renderCanvasOnly()}
 function up(){window.removeEventListener('pointermove',move);window.removeEventListener('pointerup',up);render()}
 window.addEventListener('pointermove',move);window.addEventListener('pointerup',up)
});
function renderCanvasOnly(){const el=getSelected(),node=$(`[data-id="${selected}"]`,$('#artboard'));if(!node)return;node.style.left=el.x+'px';node.style.top=el.y+'px';node.style.width=el.w+'px';node.style.height=el.h+'px';$('.size-label',node).textContent=`${Math.round(el.w)} × ${Math.round(el.h)}`}

$$('[data-add-text]').forEach(b=>b.onclick=()=>addText(b.dataset.addText));$$('[data-shape]').forEach(b=>b.onclick=()=>addShape(b.dataset.shape));
$$('[data-quick-color]').forEach(b=>b.onclick=()=>{const e=getSelected();if(!e)return toast('Select an element first');saveHistory();e.color=b.dataset.quickColor;render()});
$('#uploadBtn').onclick=()=>$('#fileInput').click();$('#fileInput').onchange=e=>{const file=e.target.files[0];if(!file)return;const reader=new FileReader();reader.onload=()=>{saveHistory();const el={id:'el'+uid++,type:'image',src:reader.result,x:160,y:160,w:300,h:220,rotation:0,opacity:1,name:file.name};elements.push(el);selected=el.id;render();toast('Image uploaded')};reader.readAsDataURL(file)};
$('#zoomIn').onclick=()=>{zoom=Math.min(1.25,zoom+.1);render()};$('#zoomOut').onclick=()=>{zoom=Math.max(.4,zoom-.1);render()};$('#fit').onclick=()=>{zoom=.84;render()};
$('#undo').onclick=()=>{if(!history.length)return;future.push(JSON.stringify(elements));elements=JSON.parse(history.pop());selected=null;render()};$('#redo').onclick=()=>{if(!future.length)return;history.push(JSON.stringify(elements));elements=JSON.parse(future.pop());selected=null;render()};
$('#props').addEventListener('click',e=>{const l=e.target.closest('[data-layer]');if(l){selected=l.dataset.layer;render()}});
window.addEventListener('keydown',e=>{if(['INPUT','SELECT','TEXTAREA'].includes(document.activeElement.tagName))return;if((e.key==='Delete'||e.key==='Backspace')&&selected)removeSelected();if((e.ctrlKey||e.metaKey)&&e.key==='d'){e.preventDefault();duplicateSelected()}if((e.ctrlKey||e.metaKey)&&e.key==='z'){e.preventDefault();e.shiftKey?$('#redo').click():$('#undo').click()}});

$('#export').onclick=async()=>{
 const canvas=document.createElement('canvas');canvas.width=1240;canvas.height=1240;const ctx=canvas.getContext('2d');ctx.scale(2,2);ctx.fillStyle='#fff';ctx.fillRect(0,0,620,620);
 for(const el of elements){ctx.save();ctx.globalAlpha=el.opacity;ctx.translate(el.x+el.w/2,el.y+el.h/2);ctx.rotate((el.rotation||0)*Math.PI/180);ctx.translate(-el.w/2,-el.h/2);
  if(el.type==='shape'){ctx.fillStyle=el.color;if(el.shape==='circle'){ctx.beginPath();ctx.ellipse(el.w/2,el.h/2,el.w/2,el.h/2,0,0,Math.PI*2);ctx.fill()}else if(el.shape==='triangle'){ctx.beginPath();ctx.moveTo(el.w/2,0);ctx.lineTo(el.w,el.h);ctx.lineTo(0,el.h);ctx.closePath();ctx.fill()}else{roundRect(ctx,0,0,el.w,el.h,el.radius||0);ctx.fill()}}
  if(el.type==='text'){ctx.fillStyle=el.color;ctx.font=`${el.fontWeight} ${el.fontSize}px Manrope, sans-serif`;ctx.textBaseline='top';ctx.textAlign=el.align;const x=el.align==='center'?el.w/2:el.align==='right'?el.w:0;el.text.split('\n').forEach((line,i)=>ctx.fillText(line,x,i*el.fontSize*1.05))}
  if(el.type==='image'){await new Promise(ok=>{const im=new window.Image();im.onload=()=>{ctx.drawImage(im,0,0,el.w,el.h);ok()};im.onerror=ok;im.src=el.src})}ctx.restore()}
 const a=document.createElement('a');a.download='editly-design.png';a.href=canvas.toDataURL('image/png');a.click();toast('Design exported as PNG')
};
function roundRect(ctx,x,y,w,h,r){r=Math.min(r,w/2,h/2);ctx.beginPath();ctx.roundRect(x,y,w,h,r)}
$('.share-btn').onclick=async()=>{try{await navigator.clipboard.writeText(location.href);toast('Share link copied!')}catch{toast('Your design is ready to share')}};
$$('.nav-item').forEach(n=>n.addEventListener('click',()=>{$$('.nav-item').forEach(x=>x.classList.remove('active'));n.classList.add('active');if(!n.textContent.includes('Design'))toast(`${n.textContent.trim()} panel coming up`)}));
render();
