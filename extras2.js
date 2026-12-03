/* extras2.js — مفضلة، مسافات المحطات، ساعات العمل، مصاريف، ملف السائق والفاتورة، نقل البيانات، وضع القيادة، الطوارئ، البصمة */
(function(){
const D=s=>document.querySelector(s),fm=n=>Math.round(n).toLocaleString('en-US');
const Y=()=>{const s=S.set;s.exps=s.exps||[];s.shifts=s.shifts||[];s.fav=s.fav||{};s.prof=s.prof||{};return s};
const mkey=ts=>{const d=new Date(ts);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')};
const intl=n=>{n=String(n).replace(/\D/g,'');return n.startsWith('0')?'212'+n.slice(1):n};
const CATS=['وقود','غسيل','صيانة','مخالفات','أخرى'];
function comp(f,max,cb){try{const im=new Image();im.onload=()=>{const k=Math.min(1,max/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=im.width*k;c.height=im.height*k;c.getContext('2d').drawImage(im,0,0,c.width,c.height);cb(c.toDataURL('image/jpeg',.72))};im.src=URL.createObjectURL(f)}catch(e){toast('تعذّر قراءة الصورة')}}
function pos(cb){if(rP&&Date.now()-rP.t<15000)return cb(rP);if(!navigator.geolocation)return toast('GPS غير مدعوم');navigator.geolocation.getCurrentPosition(p=>cb({lat:p.coords.latitude,lng:p.coords.longitude}),()=>toast('تعذّر GPS'),{enableHighAccuracy:true,timeout:7000})}
/* ---- فاتورة: ترويسة وختم ---- */
window.hdr=function(){const p=Y().prof;return `<div dir="rtl" style="display:flex;align-items:center;gap:12px;border-bottom:2px solid #000;padding-bottom:8px;margin-bottom:10px">${p.logo?`<img src="${p.logo}" style="height:64px">`:''}<div><b style="font-size:18px">${esc(p.name||'ABDELLATIFghiat')}</b><br>${esc(p.phone||'')}</div></div>`};
window.stamp=function(){const p=Y().prof;return p.stamp?`<div dir="rtl" style="margin-top:24px;display:inline-block;border:3px double #1a3a8a;color:#1a3a8a;border-radius:50%;padding:18px;transform:rotate(-8deg);font-weight:700;text-align:center">${esc(p.stamp)}<br>${esc(p.phone||'')}</div>`:''};
const _inv=invoice;invoice=function(){_inv();D('#prt').insertAdjacentHTML('afterbegin',hdr());D('#prt').insertAdjacentHTML('beforeend',stamp())};
/* ---- مفضلة + مسافات جدول اليوم ---- */
function favRow(){let r=D('#fav');if(!r){r=document.createElement('div');r.id='fav';r.className='row';r.style.marginBottom='10px';D('#stats').after(r)}
 r.innerHTML=[['home','🏠'],['office','🏢'],['air','✈️']].map(([k,i])=>`<button type="button" class="b s" data-a="fv-go" data-k="${k}">${i}</button>`).join('')}
function legs(){const rows=[...document.querySelectorAll('#sched .xr')];if(rows.length<2)return;const t0=new Date();t0.setHours(0,0,0,0);
 const L=S.places.filter(p=>p.dt&&new Date(p.dt)>=t0&&new Date(p.dt)<t0.getTime()+864e5).sort((a,b)=>new Date(a.dt)-new Date(b.dt));let tk=0,tm=0;
 for(let i=0;i<rows.length-1&&i<L.length-1;i++){const km=hav(L[i],L[i+1])*1.3/1000,mn=Math.max(1,Math.round(km/40*60));tk+=km;tm+=mn;rows[i].insertAdjacentHTML('afterend',`<div class="mut" style="font-size:11px;margin-inline-start:24px">↓ ≈ ${km.toFixed(1)} كم · ≈ ${mn} د</div>`)}
 const b=D('#sched [data-a=route-all]');if(b)b.insertAdjacentHTML('beforebegin',`<div class="mut" style="margin-top:6px">الإجمالي التقديري: ${tk.toFixed(1)} كم · ${Math.floor(tm/60)}س ${tm%60}د (بدون وقوف)</div>`)}
const _r=render;render=function(){_r();try{favRow();legs()}catch(e){}};
/* ---- صفحة المزيد (القسم الثاني) ---- */
const wk=()=>{const t=Date.now()-7*864e5;return Y().shifts.filter(s=>s.s>t).reduce((a,s)=>a+((s.e||Date.now())-s.s),0)};
window.more2=function(){const s=Y(),sh=s.shifts,on=sh.length&&!sh[sh.length-1].e,mk=mkey(Date.now()),cm={};s.exps.filter(x=>mkey(x.ts)===mk).forEach(x=>cm[x.cat]=(cm[x.cat]||0)+x.amount);
 const sel=k=>`<select id="fv-${k}"><option value="">—</option>${S.places.map(p=>`<option value="${p.id}" ${s.fav[k]===p.id?'selected':''}>${esc(p.name)}</option>`).join('')}</select>`,p=s.prof;
 D('#more2').innerHTML=`<div class="card"><b style="color:var(--gold)">⭐ المفضلة السريعة</b><label>🏠 المنزل</label>${sel('home')}<label>🏢 المكتب</label>${sel('office')}<label>✈️ المطار</label>${sel('air')}</div>
<div class="card"><b style="color:var(--gold)">⏱️ ساعات العمل</b><div class="mut" style="margin:6px 0">${on?'🟢 الدوام جارٍ منذ '+new Date(sh[sh.length-1].s).toLocaleTimeString('ar',{hour:'2-digit',minute:'2-digit'}):'⚪ خارج الدوام'} · آخر 7 أيام: ${(wk()/36e5).toFixed(1)} ساعة</div><div class="row"><button type="button" class="b${on?' s':''}" data-a="wk-in">▶ بدء الدوام</button><button type="button" class="b d" data-a="wk-out">⏹ إنهاء الدوام</button></div></div>
<div class="card"><b style="color:var(--gold)">🧾 المصاريف</b><div class="mut" style="margin:6px 0">${Object.keys(cm).map(k=>k+': '+fm(cm[k])).join(' · ')||'لا مصاريف هذا الشهر'}</div><button type="button" class="b" data-a="xp-add">➕ إضافة مصروف</button>${s.exps.slice(-5).reverse().map(x=>`<div class="xr">${x.photo?`<img src="${x.photo}" style="width:34px;height:34px;object-fit:cover;border-radius:6px">`:''}<span class="mut">${esc(x.cat)}</span><b style="flex:1" class="sens">${esc(x.note||'')}</b><span>${fm(x.amount)}</span><button type="button" class="ib" data-a="xp-rm" data-id="${x.id}">🗑️</button></div>`).join('')}</div>
<div class="card"><b style="color:var(--gold)">👤 ملف السائق (للفواتير والطوارئ)</b><label>الاسم</label><input id="pf-name" value="${esc(p.name||'ABDELLATIFghiat')}"><label>الهاتف</label><input id="pf-phone" type="tel" value="${esc(p.phone||'')}"><label>نص الختم</label><input id="pf-stamp" value="${esc(p.stamp||'')}"><label>الشعار</label><input id="pf-logo" type="file" accept="image/*"><label>🆘 هاتف جهة الطوارئ</label><input id="pf-sos" type="tel" value="${esc(p.sos||'')}"><button type="button" class="b" data-a="pf-sv" style="margin-top:8px">💾 حفظ</button></div>
<div class="card"><b style="color:var(--gold)">🔄 نقل البيانات لهاتف آخر</b><div class="row" style="margin-top:8px"><button type="button" class="b" data-a="sy-link">🔗 إنشاء رابط نقل</button><button type="button" class="b s" data-a="sy-paste">📥 استيراد من رابط</button></div><div class="mut" style="margin-top:6px">الرابط يحمل المواقع والرحلات والإعدادات بدون الصور.</div></div>
<div class="card"><b style="color:var(--gold)">🛡️ الأمان والطوارئ</b><div class="row" style="margin-top:8px"><button type="button" class="b" data-a="${s.bio?'bio-off':'bio-on'}">🖐️ ${s.bio?'إيقاف البصمة':'تفعيل البصمة'}</button><button type="button" class="b d" data-a="sos">🆘 طوارئ</button><button type="button" class="b s" data-a="drv">🚘 وضع القيادة</button></div></div>`}
/* ---- وضع القيادة ---- */
const dv=document.createElement('div');dv.id='drv';dv.hidden=true;dv.style.cssText='position:fixed;inset:0;z-index:40;background:#000;flex-direction:column;align-items:center;justify-content:center;gap:18px;color:#fff';
dv.innerHTML='<div id="dv-s" style="font-size:150px;font-weight:800;color:#D4AF37;line-height:1">0</div><div class="mut">كم/س</div><div id="dv-l" style="width:110px;height:110px;border-radius:50%;border:11px solid #d22;background:#fff;color:#000;display:flex;align-items:center;justify-content:center;font-size:40px;font-weight:800">60</div><div class="row" style="width:92%"><button type="button" class="b" data-a="drv-share" style="font-size:22px;padding:20px 8px">📍 موقعي</button><button type="button" class="b d" data-a="sos" style="font-size:22px;padding:20px 8px">🆘</button><button type="button" class="b s" data-a="drv-x" style="font-size:22px;padding:20px 8px">✖</button></div>';
document.body.append(dv);{const t=document.createElement('style');t.textContent='#drv[hidden]{display:none!important}#drv:not([hidden]){display:flex}';document.head.append(t)}
const _rs=rSpeed;rSpeed=function(v){_rs(v);if(!dv.hidden){const s=Math.round(v);D('#dv-s').textContent=s;D('#dv-l').textContent=lim;dv.style.background=s>lim?'#6b0000':'#000'}};
const rd=D('#p-road');if(rd){const w=document.createElement('div');w.className='row';w.style.margin='8px 0';w.innerHTML='<button type="button" class="b s" data-a="drv">🚘 وضع القيادة</button><button type="button" class="b d" data-a="sos">🆘 طوارئ</button>';rd.append(w)}
/* ---- نقل البيانات ---- */
const b64=u=>{let s='';u.forEach(c=>s+=String.fromCharCode(c));return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')};
async function pack(){const d={places:S.places.map(p=>({...p,photo:''})),trips:S.trips.map(t=>({...t,pts:t.pts.filter((_,i)=>i%5===0)})),set:{...S.set,pin:undefined,bio:undefined}};
 const st=new Blob([JSON.stringify(d)]).stream().pipeThrough(new CompressionStream('gzip'));return b64(new Uint8Array(await new Response(st).arrayBuffer()))}
async function unpack(t){t=t.replace(/-/g,'+').replace(/_/g,'/');const bin=atob(t),u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);return JSON.parse(await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).text())}
let sy=null;
async function offer(raw){try{const t=raw.includes('#sync=')?raw.split('#sync=')[1].trim():raw.replace(/^#?sync=/,'').trim();sy=await unpack(t);
 modal(`<h3 style="color:var(--gold)">📥 بيانات من جهاز آخر</h3><p>${(sy.places||[]).length} موقع · ${(sy.trips||[]).length} رحلة</p><div class="row"><button type="button" class="b" data-a="sy-merge">دمج مع بياناتي</button><button type="button" class="b d" data-a="sy-rep">استبدال</button><button type="button" class="b s" data-a="cm">تجاهل</button></div>`)}catch(e){toast('⚠️ الرابط غير صالح')}}
/* ---- الطوارئ ---- */
function sos(){const n=Y().prof.sos;if(!n){toast('أدخل هاتف الطوارئ في ⚙️ المزيد');tab('more');return}
 modal('<h3 style="color:#f87171">🆘 إرسال موقعك؟</h3><p>سيُرسَل موقعك الحالي عبر واتساب إلى جهة الطوارئ.</p><div class="row"><button type="button" class="b d" data-a="sos-go">إرسال الآن</button><button type="button" class="b s" data-a="cm">إلغاء</button></div>')}
/* ---- البصمة ---- */
async function bioOn(){if(!S.set.pin)return toast('فعّل رمز PIN أولاً من ⚙️ الإعدادات');if(!window.PublicKeyCredential)return toast('البصمة غير مدعومة هنا');
 try{const c=await navigator.credentials.create({publicKey:{challenge:crypto.getRandomValues(new Uint8Array(32)),rp:{name:'سائق VIP'},user:{id:crypto.getRandomValues(new Uint8Array(16)),name:'driver',displayName:'driver'},pubKeyCredParams:[{type:'public-key',alg:-7},{type:'public-key',alg:-257}],authenticatorSelection:{authenticatorAttachment:'platform',userVerification:'required'},timeout:60000}});
  S.set.bio=b64(new Uint8Array(c.rawId));save();toast('✅ تم تفعيل البصمة');bioBtn();more2()}catch(e){toast('تعذّر تفعيل البصمة على هذا الجهاز')}}
async function bioGo(){try{const id=Uint8Array.from(atob(S.set.bio.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
 await navigator.credentials.get({publicKey:{challenge:crypto.getRandomValues(new Uint8Array(32)),allowCredentials:[{type:'public-key',id}],userVerification:'required',timeout:60000}});D('#lock').hidden=true}catch(e){toast('لم تنجح البصمة — استخدم PIN')}}
const lk=D('#lock'),bb=document.createElement('button');bb.type='button';bb.className='b s';bb.id='bioBtn';bb.dataset.a='bio-go';bb.textContent='🖐️ بصمة';bb.hidden=true;lk.append(bb);
const bioBtn=()=>{bb.hidden=!S.set.bio};
/* ---- النقرات ---- */
document.addEventListener('click',async e=>{const el=e.target.closest('[data-a]');if(!el)return;const a=el.dataset.a,s=Y();
 if(a==='fv-go'){const p=S.places.find(x=>x.id===s.fav[el.dataset.k]);if(p)window.open(gmaps(p),'_blank');else{toast('حدّد المفضلة من ⚙️ المزيد');tab('more')}}
 if(a==='wk-in'){const L=s.shifts[s.shifts.length-1];if(L&&!L.e)return toast('الدوام جارٍ بالفعل');s.shifts.push({s:Date.now()});save();more2()}
 if(a==='wk-out'){const L=s.shifts[s.shifts.length-1];if(!L||L.e)return toast('لا يوجد دوام جارٍ');L.e=Date.now();save();more2();toast('⏹ '+((L.e-L.s)/36e5).toFixed(1)+' ساعة')}
 if(a==='xp-add')modal(`<h3 style="color:var(--gold)">مصروف جديد</h3><label>النوع</label><select id="xp-c">${CATS.map(c=>`<option>${c}</option>`).join('')}</select><label>المبلغ</label><input id="xp-a" type="number" inputmode="decimal"><label>ملاحظة</label><input id="xp-n"><label>صورة الفاتورة</label><input id="xp-ph" type="file" accept="image/*"><div class="row" style="margin-top:8px"><button type="button" class="b" data-a="xp-sv">حفظ</button><button type="button" class="b s" data-a="cm">إلغاء</button></div>`);
 if(a==='xp-sv'){const am=parseFloat(D('#xp-a').value);if(!(am>0))return toast('⚠️ أدخل مبلغاً صحيحاً');s.exps.push({id:String(Date.now()),ts:Date.now(),cat:D('#xp-c').value,amount:am,note:D('#xp-n').value.trim(),photo:window.__xph||''});window.__xph='';save();closeM();tab('more');toast('✅ تم الحفظ')}
 if(a==='xp-rm'){s.exps=s.exps.filter(x=>x.id!==el.dataset.id);save();tab('more')}
 if(a==='pf-sv'){Object.assign(s.prof,{name:D('#pf-name').value.trim(),phone:D('#pf-phone').value.trim(),stamp:D('#pf-stamp').value.trim(),sos:D('#pf-sos').value.trim()});save();toast('✅ تم الحفظ')}
 if(a==='sy-link'){try{const u=location.href.split('#')[0]+'#sync='+await pack();if(u.length>30000)return toast('البيانات كبيرة — استخدم النسخة الاحتياطية (ملف)');
  try{if(navigator.share){await navigator.share({title:'بيانات سائق VIP',url:u});return}}catch(x){if(x&&x.name==='AbortError')return}
  try{await navigator.clipboard.writeText(u);toast('📋 نُسخ الرابط — أرسله للهاتف الآخر')}catch(x){window.open('https://wa.me/?text='+encodeURIComponent(u),'_blank')}}catch(x){toast('تعذّر إنشاء الرابط')}}
 if(a==='sy-paste')modal('<h3 style="color:var(--gold)">استيراد من رابط</h3><textarea id="sy-t" rows="4" placeholder="الصق رابط النقل هنا"></textarea><div class="row"><button type="button" class="b" data-a="sy-ok">متابعة</button><button type="button" class="b s" data-a="cm">إلغاء</button></div>');
 if(a==='sy-ok')offer(D('#sy-t').value);
 if(a==='sy-merge'&&sy){const ids=new Set(S.places.map(p=>p.id)),tid=new Set(S.trips.map(t=>t.id));S.places.push(...(sy.places||[]).filter(p=>!ids.has(p.id)));S.trips.push(...(sy.trips||[]).filter(t=>!tid.has(t.id)));const o=sy.set||{};['jobs','exps','shifts','radars'].forEach(k=>{const cur=s[k]||[],have=new Set(cur.map(x=>x.id||x.s));s[k]=cur.concat((o[k]||[]).filter(x=>!have.has(x.id||x.s)))});save();closeM();render();toast('✅ تم الدمج');sy=null}
 if(a==='sy-rep'&&sy){const pin=S.set.pin,bio=S.set.bio;S.places=sy.places||[];S.trips=sy.trips||[];S.set=Object.assign({},sy.set||{},{pin,bio});save();closeM();render();toast('✅ تم الاستبدال');sy=null}
 if(a==='sos')sos();
 if(a==='sos-go')pos(p=>{window.open('https://wa.me/'+intl(s.prof.sos)+'?text='+encodeURIComponent('🆘 أحتاج مساعدة! موقعي الحالي:\nhttps://www.google.com/maps/search/?api=1&query='+p.lat+','+p.lng),'_blank');closeM()});
 if(a==='drv'){if(!rw&&!rsim)roadStart(false);dv.hidden=false;D('#dv-l').textContent=lim}
 if(a==='drv-x')dv.hidden=true;
 if(a==='drv-share')pos(p=>shareLoc({lat:p.lat,lng:p.lng,name:'موقعي الحالي'}));
 if(a==='bio-on')bioOn();if(a==='bio-off'){delete S.set.bio;save();bioBtn();more2()}
 if(a==='bio-go')bioGo();
});
document.addEventListener('change',e=>{const id=e.target.id;
 if(id.startsWith('fv-')){Y().fav[id.slice(3)]=e.target.value;save()}
 if(id==='xp-ph'&&e.target.files[0])comp(e.target.files[0],800,d=>window.__xph=d);
 if(id==='pf-logo'&&e.target.files[0])comp(e.target.files[0],300,d=>{Y().prof.logo=d;save();toast('✅ تم رفع الشعار')})});
/* ---- تشغيل ---- */
function init2(){render();bioBtn();if(location.hash.startsWith('#sync=')){const h=location.hash;history.replaceState(null,'',location.pathname);setTimeout(()=>offer(h),600)}}
if(window.__ready)init2();else window.extras2Init=init2;
})();
