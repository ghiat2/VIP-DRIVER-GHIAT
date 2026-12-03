/* minimap.js — خريطة بلاطات خفيفة مدمجة (بدون أي مكتبة خارجية) بواجهة شبيهة بـ Leaflet */
(function(){
const NS='http://www.w3.org/2000/svg',PI=Math.PI;
const P=(lat,lng,z)=>{const W=256*2**z,s=Math.sin(lat*PI/180);return{x:(lng+180)/360*W,y:(.5-Math.log((1+s)/(1-s))/(4*PI))*W}};
const U=(x,y,z)=>{const W=256*2**z;y=Math.max(0,Math.min(W,y));const n=PI-2*PI*y/W;return{lat:180/PI*Math.atan(.5*(Math.exp(n)-Math.exp(-n))),lng:x/W*360-180}};
const st=document.createElement('style');st.textContent=`.mm{position:relative;overflow:hidden;touch-action:none;background:#0d1220;direction:ltr;user-select:none}
.mm-t,.mm-m{position:absolute;left:0;top:0}.mm-t img{position:absolute;width:256px;height:256px;max-width:none}
.mm-s{position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none}
.mm-mk{position:absolute;transform:translate(-50%,-50%);cursor:pointer}
.mm-z{position:absolute;top:10px;left:10px;display:flex;flex-direction:column;gap:4px;z-index:5}.mm-z button{width:36px;height:36px;border:0;border-radius:8px;background:#fff;color:#000;font:bold 20px sans-serif}
.mm-a{position:absolute;bottom:0;right:0;background:rgba(255,255,255,.7);font-size:11px;color:#333;padding:0 5px;z-index:5}
.mm-pop{position:absolute;transform:translate(-50%,-100%);background:#121824;color:#fff;border-radius:12px;padding:10px 14px;margin-top:-16px;z-index:6;min-width:150px;text-align:center;direction:rtl;border:1px solid #D4AF37}
.mm-pop button{margin:2px;border:0;border-radius:8px;padding:6px 9px;background:#D4AF37;color:#111;font:inherit;font-weight:700}`;
document.head.append(st);
class Layer{addTo(m){m.add(this);return this}}
class Tile extends Layer{constructor(u,o){super();this.u=u;this.o=o||{}}}
class Group extends Layer{constructor(){super();this.c=[]}
 addLayer(l){this.c.push(l);this.m&&this.m.dirty();return this}
 clearLayers(){this.c.forEach(x=>this.m&&this.m.clr(x));this.c=[];this.m&&this.m.dirty()}}
class Marker extends Layer{constructor(q,o){super();this.ll={lat:q[0],lng:q[1]};this.o=o||{}}bindPopup(h){this.pop=h;return this}}
class Poly extends Layer{constructor(p,o){super();this.p=p.map(q=>({lat:q[0],lng:q[1]}));this.o=o||{}}
 addLatLng(q){this.p.push({lat:q[0],lng:q[1]});this.m&&this.m.dirty();return this}getBounds(){return this.p.map(q=>[q.lat,q.lng])}}
class Circ extends Layer{constructor(q,o,meters){super();this.ll={lat:q[0],lng:q[1]};this.o=o||{};this.meters=meters}
 setLatLng(q){this.ll={lat:q[0],lng:q[1]};this.m&&this.m.dirty();return this}}
class Map{
 constructor(id){const el=typeof id==='string'?document.getElementById(id):id;this.el=el;el.classList.add('mm');
  this.c={lat:33.59,lng:-7.6};this.z=10;this.L=[];this.h={};this.tc={};
  el.innerHTML='<div class="mm-t"></div><svg class="mm-s"></svg><div class="mm-m"></div><div class="mm-z"><button type="button" data-z="1">+</button><button type="button" data-z="-1">−</button></div><div class="mm-a"></div>';
  this.tEl=el.querySelector('.mm-t');this.sEl=el.querySelector('.mm-s');this.mEl=el.querySelector('.mm-m');this.aEl=el.querySelector('.mm-a');
  const ps={};let moved=0,d0=0;
  el.addEventListener('pointerdown',e=>{if(e.target.closest('.mm-z,.mm-pop'))return;ps[e.pointerId]=[e.clientX,e.clientY];if(Object.keys(ps).length===1)moved=0;d0=0});
  window.addEventListener('pointermove',e=>{const p=ps[e.pointerId];if(!p)return;const ids=Object.keys(ps);
   if(ids.length===1){const dx=e.clientX-p[0],dy=e.clientY-p[1];moved+=Math.abs(dx)+Math.abs(dy);if(moved>6){if(!this.drag){this.drag=1;this.emit('dragstart')}this.pan(-dx,-dy)}}
   ps[e.pointerId]=[e.clientX,e.clientY];
   if(ids.length===2){const a=ps[ids[0]],b=ps[ids[1]],d=Math.hypot(a[0]-b[0],a[1]-b[1]);moved=99;if(!d0)d0=d;else if(d/d0>1.5){this.zoom(1);d0=d}else if(d/d0<.67){this.zoom(-1);d0=d}}});
  const up=e=>{if(!ps[e.pointerId])return;const one=Object.keys(ps).length===1;delete ps[e.pointerId];d0=0;
   if(one){this.drag=0;if(moved<7){const mk=e.target.closest&&e.target.closest('.mm-mk');if(mk&&mk.__m)this.openPop(mk.__m);else{this.closePopup();const r=el.getBoundingClientRect(),[w,h]=this.size(),p=P(this.c.lat,this.c.lng,this.z);this.emit('click',{latlng:U(p.x+e.clientX-r.left-w/2,p.y+e.clientY-r.top-h/2,this.z)})}}}};
  window.addEventListener('pointerup',up);window.addEventListener('pointercancel',up);
  el.addEventListener('wheel',e=>{e.preventDefault();this.zoom(e.deltaY<0?1:-1)},{passive:false});
  el.addEventListener('click',e=>{const b=e.target.closest('[data-z]');if(b)this.zoom(+b.dataset.z)});
  window.addEventListener('resize',()=>this.dirty())}
 size(){return[this.el.clientWidth||300,this.el.clientHeight||300]}
 pan(dx,dy){const p=P(this.c.lat,this.c.lng,this.z);this.c=U(p.x+dx,p.y+dy,this.z);this.dirty()}
 zoom(d){this.z=Math.max(2,Math.min(19,this.z+d));this.dirty()}
 setView(q,z){this.c={lat:q[0],lng:q[1]};if(z!=null)this.z=z;this.dirty();return this}
 panTo(q){this.c={lat:q[0],lng:q[1]};this.dirty()}
 fitBounds(b,o){if(!b||!b.length)return;const la=b.map(q=>q[0]),ln=b.map(q=>q[1]),[w,h]=this.size(),pad=(o&&o.padding?o.padding[0]:0)*2;
  let z=18;for(;z>2;z--){const a=P(Math.max(...la),Math.min(...ln),z),c=P(Math.min(...la),Math.max(...ln),z);if(Math.abs(c.x-a.x)<=w-pad&&Math.abs(c.y-a.y)<=h-pad)break}
  this.c={lat:(Math.min(...la)+Math.max(...la))/2,lng:(Math.min(...ln)+Math.max(...ln))/2};this.z=z;this.dirty()}
 add(l){if(l instanceof Tile)this.clrT();if(!this.L.includes(l)){this.L.push(l);l.m=this}this.dirty()}
 removeLayer(l){if(l instanceof Tile)this.clrT();this.L=this.L.filter(x=>x!==l);this.clr(l);this.dirty()}
 clrT(){for(const k in this.tc)this.tc[k].remove();this.tc={}}
 clr(l){(l.c||[]).forEach(x=>this.clr(x));if(l.el){l.el.remove();l.el=null}if(l===this.popL)this.closePopup()}
 invalidateSize(){this.dirty()}
 on(t,f){(this.h[t]=this.h[t]||[]).push(f);return this}
 emit(t,e){(this.h[t]||[]).forEach(f=>f(e||{}))}
 dirty(){if(this.q)return;this.q=requestAnimationFrame(()=>{this.q=0;this.render()})}
 openPop(m){this.closePopup();if(!m.pop)return;const d=document.createElement('div');d.className='mm-pop';d.innerHTML=m.pop;this.el.append(d);this.pEl=d;this.popL=m;this.dirty()}
 closePopup(){if(this.pEl){this.pEl.remove();this.pEl=null;this.popL=null}}
 render(){const [w,h]=this.size(),z=this.z,c=P(this.c.lat,this.c.lng,z),ox=c.x-w/2,oy=c.y-h/2,n=2**z,need={};
  const xy=q=>{const p=P(q.lat,q.lng,z);return{x:p.x-ox,y:p.y-oy}};
  const T=this.L.find(l=>l instanceof Tile);
  if(T){const x0=Math.floor(ox/256),x1=Math.floor((ox+w)/256),y0=Math.max(0,Math.floor(oy/256)),y1=Math.min(n-1,Math.floor((oy+h)/256));
   for(let x=x0;x<=x1;x++)for(let y=y0;y<=y1;y++){const k=z+'/'+x+'/'+y;need[k]=1;let im=this.tc[k];
    if(!im){im=this.tc[k]=new Image();im.onload=()=>{T.ok=1;this.aEl.style.color='#333'};im.onerror=()=>{im.style.display='none';T.err=(T.err||0)+1;if(T.err>=4&&!T.ok){if(T.o.fallback&&!T.fb){T.fb=1;T.u=T.o.fallback;T.o={...T.o,attribution:T.o.fbAttr||T.o.attribution};T.err=0;this.clrT();this.dirty()}else this.aEl.textContent='تعذّر تحميل الخريطة — تحقق من الإنترنت'}};im.src=T.u.replace('{s}','a').replace('{z}',z).replace('{x}',((x%n)+n)%n).replace('{y}',y);this.tEl.append(im)}
    im.style.left=Math.round(x*256-ox)+'px';im.style.top=Math.round(y*256-oy)+'px'}
   this.aEl.textContent=T.o.attribution||''}
  for(const k in this.tc)if(!need[k]){this.tc[k].remove();delete this.tc[k]}
  const all=[],walk=l=>{all.push(l);(l.c||[]).forEach(walk)};this.L.forEach(walk);
  all.forEach(l=>{
   if(l instanceof Marker){if(!l.el){const d=document.createElement('div');d.className='mm-mk';d.innerHTML=l.o.icon?l.o.icon.html:'📍';d.__m=l;this.mEl.append(d);l.el=d}const p=xy(l.ll);l.el.style.left=p.x+'px';l.el.style.top=p.y+'px'}
   else if(l instanceof Poly){if(!l.el){l.el=document.createElementNS(NS,'path');l.el.setAttribute('fill','none');l.el.setAttribute('stroke-linejoin','round');this.sEl.append(l.el)}
    l.el.setAttribute('stroke',l.o.color||'#D4AF37');l.el.setAttribute('stroke-width',l.o.weight||4);
    l.el.setAttribute('d',l.p.length?'M'+l.p.map(q=>{const p=xy(q);return p.x.toFixed(1)+' '+p.y.toFixed(1)}).join('L'):'')}
   else if(l instanceof Circ){if(!l.el){l.el=document.createElementNS(NS,'circle');this.sEl.append(l.el)}const p=xy(l.ll),o=l.o;
    const r=l.meters?(o.radius||0)/(156543.03392*Math.cos(l.ll.lat*PI/180)/2**z):(o.radius||6);
    l.el.setAttribute('cx',p.x);l.el.setAttribute('cy',p.y);l.el.setAttribute('r',Math.max(2,r));l.el.setAttribute('stroke',o.color||'#3388ff');l.el.setAttribute('stroke-width',2);
    l.el.setAttribute('fill',o.fillColor||o.color||'#3388ff');l.el.setAttribute('fill-opacity',o.fillOpacity!=null?o.fillOpacity:(l.meters?.2:1))}});
  if(this.pEl&&this.popL){const p=xy(this.popL.ll);this.pEl.style.left=p.x+'px';this.pEl.style.top=p.y+'px'}}
}
window.L={map:id=>new Map(id),tileLayer:(u,o)=>new Tile(u,o),layerGroup:()=>new Group(),marker:(q,o)=>new Marker(q,o),divIcon:o=>o,polyline:(p,o)=>new Poly(p,o),circleMarker:(q,o)=>new Circ(q,o,0),circle:(q,o)=>new Circ(q,o,1)};
})();
