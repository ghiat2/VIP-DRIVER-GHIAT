/* extras.js — جدول اليوم، السيارة، الأجرة، الرسائل السريعة، النسخ الاحتياطي، الرادار، الصوت، القفل، اللغات */
(function(){
const D=s=>document.querySelector(s),fm=n=>Math.round(n).toLocaleString('en-US');
const mkey=ts=>{const d=new Date(ts);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')};
const X=()=>{const s=S.set;s.jobs=s.jobs||[];s.car=s.car||{};s.radars=s.radars||[];s.exps=s.exps||[];return s};
const exM=k=>S.places.filter(p=>mkey(p.created)===k).reduce((a,p)=>a+p.park+p.toll+p.fuel,0)+X().exps.filter(x=>mkey(x.ts)===k).reduce((a,x)=>a+x.amount,0);
const LG=()=>S.set.lang||'ar';
const st=document.createElement('style');st.textContent='nav button{font-size:12px!important;padding:12px 2px!important}.bar{display:flex;gap:3px;align-items:flex-end;height:90px;justify-content:center}.xr{display:flex;gap:6px;align-items:center;margin:4px 0}';document.head.append(st);
/* ---- nav + page ---- */
const nb=document.createElement('button');nb.type='button';nb.dataset.a='tab';nb.dataset.t='more';nb.textContent='⚙️ المزيد';D('nav').append(nb);
const sec=document.createElement('section');sec.id='p-more';D('main').append(sec);
const rd=D('#p-road');if(rd){const w=document.createElement('div');w.className='row';w.style.margin='8px 0';w.innerHTML='<button type="button" class="b s" data-a="radar-add">📸 حفظ نقطة رادار هنا</button><span class="mut" id="rdc"></span>';rd.append(w)}
/* ---- helpers ---- */
const odo=()=>{const c=X().car;return c.odo0==null?null:c.odo0+S.trips.filter(t=>t.start>(c.t||0)).reduce((a,t)=>a+t.dist,0)/1000};
function carAlerts(){const c=X().car,a=[],o=odo();
 if(o!=null&&c.oilAt!=null){const r=c.oilAt+(c.oilEvery||10000)-o;if(r<=500)a.push(r<=0?'موعد تغيير الزيت فات':'تغيير الزيت بعد '+fm(r)+' كم')}
 [['ins','التأمين'],['tech','الفحص التقني'],['tax','الضريبة']].forEach(([k,n])=>{if(c[k]){const d=Math.ceil((new Date(c[k])-Date.now())/864e5);if(d<=14)a.push(d<0?n+' منتهي':n+' ينتهي بعد '+d+' يوم')}});return a}
function chart(){const ms=[],n=new Date();for(let i=5;i>=0;i--){const d=new Date(n.getFullYear(),n.getMonth()-i,1);ms.push(d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0'))}
 const inc=ms.map(k=>X().jobs.filter(j=>mkey(j.ts)===k).reduce((a,j)=>a+j.amount,0)),ex=ms.map(exM),mx=Math.max(1,...inc,...ex);
 return '<div style="display:flex;gap:6px">'+ms.map((k,i)=>`<div style="flex:1;text-align:center;font-size:10px"><div class="bar"><div style="width:38%;background:#4ade80;height:${inc[i]/mx*100}%"></div><div style="width:38%;background:#f87171;height:${ex[i]/mx*100}%"></div></div>${k.slice(5)}</div>`).join('')+'</div><div class="mut" style="font-size:11px">🟩 دخل  🟥 مصاريف</div>'}
const MSG=[['وصلت','Je suis arrivé','I have arrived'],['أنا في الطريق','Je suis en route','I\'m on my way'],['أحتاج 5 دقائق','Besoin de 5 minutes','Need 5 minutes'],['أنا أمام الباب','Je suis devant la porte','I\'m at the door']];
const li=()=>({ar:0,fr:1,en:2}[LG()]);
/* ---- render more ---- */
function renderMore(){const s=X(),c=s.car,o=odo(),mk=mkey(Date.now()),inc=s.jobs.filter(j=>mkey(j.ts)===mk).reduce((a,j)=>a+j.amount,0),ex=exM(mk),km=S.trips.filter(t=>mkey(t.start)===mk).reduce((a,t)=>a+t.dist,0)/1000,al=carAlerts();
 D('#p-more').innerHTML=`<div class="card"><label>اللغة</label><select id="lang"><option value="ar">العربية</option><option value="fr">Français</option><option value="en">English</option></select></div>
<div class="card"><b style="color:var(--gold)">💰 الأجرة</b><div class="stats" style="margin:8px 0"><div class="card"><b>${fm(inc)}</b>دخل</div><div class="card"><b>${fm(ex)}</b>مصاريف</div><div class="card"><b>${fm(inc-ex)}</b>صافي</div><div class="card"><b>${km>1?(ex/km).toFixed(2):'—'}</b>تكلفة الكم</div></div>${chart()}
<div class="row" style="margin-top:8px"><button type="button" class="b" data-a="job-add">➕ تسجيل أجرة</button><button type="button" class="b s" data-a="inv">🧾 فاتورة عميل</button></div>
${s.jobs.slice(-5).reverse().map(j=>`<div class="xr"><span class="mut">${new Date(j.ts).toLocaleDateString('ar')}</span><b class="sens" style="flex:1">${esc(j.client||'—')}</b><span>${fm(j.amount)}</span><button type="button" class="ib" data-a="job-rm" data-id="${j.id}">🗑️</button></div>`).join('')}</div>
<div class="card"><b style="color:var(--gold)">🔧 السيارة</b>${al.map(a=>`<div class="bad">⚠️ ${esc(a)}</div>`).join('')}<div class="mut" style="margin:6px 0">${o!=null?'العداد التقديري: '+fm(o)+' كم':'أدخل عداد السيارة لتفعيل التنبيهات'}${c.oilAt!=null?' · الزيت القادم عند '+fm(c.oilAt+(c.oilEvery||10000))+' كم':''}</div><button type="button" class="b s" data-a="car-ed">✏️ تعديل بيانات السيارة</button></div>
<div class="card"><b style="color:var(--gold)">💬 رسائل سريعة</b><select id="qm-to" style="margin-top:6px"><option value="">— اختر جهة الاتصال (اختياري) —</option>${S.places.filter(p=>p.phone).map(p=>`<option value="${esc(p.phone)}">${esc(p.name)}</option>`).join('')}</select><label><input type="checkbox" id="qm-loc" style="width:auto"> إرفاق موقعي الحالي</label><div class="row">${MSG.map((m,i)=>`<button type="button" class="b s" data-a="qm" data-i="${i}">${m[0]}</button>`).join('')}</div></div>
<div class="card"><b style="color:var(--gold)">💾 نسخة احتياطية</b><div class="mut" style="margin:6px 0">${s.lastBackup?'آخر نسخة: '+new Date(s.lastBackup).toLocaleDateString('ar'):'لم تُحفظ نسخة بعد'}</div><button type="button" class="b" data-a="bk">📤 مشاركة نسخة</button></div><div id="more2"></div>`;
 D('#lang').value=LG();if(window.more2)more2()}
/* ---- schedule ---- */
function today(){const t0=new Date();t0.setHours(0,0,0,0);return S.places.filter(p=>p.dt&&new Date(p.dt)>=t0&&new Date(p.dt)<t0.getTime()+864e5).sort((a,b)=>new Date(a.dt)-new Date(b.dt))}
function schedule(){let c=D('#sched');if(!c){c=document.createElement('div');c.id='sched';D('#list').before(c)}const L=today();
 c.innerHTML=L.length?`<div class="card"><b style="color:var(--gold)">📅 جدول اليوم (${L.length})</b>${L.map(p=>`<div class="xr"><span class="tag">${new Date(p.dt).toLocaleTimeString('ar',{hour:'2-digit',minute:'2-digit'})}</span><span class="sens" style="flex:1">${esc(p.name)}</span><button type="button" class="b s ic" data-a="go" data-id="${p.id}">🧭</button></div>`).join('')}<button type="button" class="b" style="width:100%;margin-top:8px" data-a="route-all">🗺️ فتح كل المحطات في خرائط Google</button></div>`:''}
/* ---- backup ---- */
async function backup(){const name='vip-backup-'+new Date().toISOString().slice(0,10)+'.json',f=new File([JSON.stringify(S)],name,{type:'application/json'});
 try{if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f],title:'نسخة سائق VIP'});X().lastBackup=Date.now();save();return}}catch(e){if(e&&e.name==='AbortError')return}
 const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=name;a.click();X().lastBackup=Date.now();save();toast('✅ حُفظت النسخة في هاتفك')}
/* ---- voice / radar ---- */
let vl=0,warned={};const say=t=>{try{if(!window.speechSynthesis)return;const u=new SpeechSynthesisUtterance(t);u.lang=LG()==='ar'?'ar-SA':LG()==='fr'?'fr-FR':'en-US';speechSynthesis.cancel();speechSynthesis.speak(u)}catch(e){}};
const _rs=rSpeed;rSpeed=function(v){_rs(v);try{const on=D('#r-snd').checked;if(Math.round(v)>lim&&on&&Date.now()-vl>10000){vl=Date.now();say('تجاوزت السرعة المسموحة. الحد '+lim+' كيلومتر في الساعة')}
 if(rP&&on)X().radars.forEach(r=>{if(hav(r,rP)<300&&Date.now()-(warned[r.id]||0)>90000){warned[r.id]=Date.now();say('رادار بعد ثلاثمئة متر');toast('📸 رادار قريب')}})}catch(e){}};
const _r=render;render=function(){_r();try{schedule()}catch(e){}};
const _t=tab;tab=function(t){_t(t);if(t==='more')renderMore()};
function pos(cb){if(rP&&Date.now()-rP.t<15000)return cb(rP);if(!navigator.geolocation)return toast('GPS غير مدعوم');navigator.geolocation.getCurrentPosition(p=>cb({lat:p.coords.latitude,lng:p.coords.longitude}),()=>toast('تعذّر GPS'),{enableHighAccuracy:true,timeout:7000})}
const intl=n=>{n=String(n).replace(/\D/g,'');return n.startsWith('0')?'212'+n.slice(1):n};
/* ---- clicks ---- */
document.addEventListener('click',e=>{const el=e.target.closest('[data-a]');if(!el)return;const a=el.dataset.a;
 if(a==='exp'){X().lastBackup=Date.now();save()}
 if(a==='route-all'){const L=today().map(p=>p.lat+','+p.lng);if(!L.length)return;const dst=L.pop();window.open('https://www.google.com/maps/dir/?api=1&travelmode=driving&destination='+dst+(L.length?'&waypoints='+L.slice(0,9).join('%7C'):''),'_blank');if(L.length>9)toast('خرائط Google تقبل 9 محطات وسيطة فقط')}
 if(a==='bk')backup();
 if(a==='radar-add')pos(p=>{X().radars.push({id:String(Date.now()),lat:p.lat,lng:p.lng});save();D('#rdc').textContent='📸 '+X().radars.length;toast('✅ حُفظت نقطة الرادار')});
 if(a==='qm'){const m=MSG[+el.dataset.i][li()],to=D('#qm-to').value,send=t=>window.open('https://wa.me/'+(to?intl(to):'')+'?text='+encodeURIComponent(t),'_blank');
  if(D('#qm-loc').checked)pos(p=>send(m+'\n'+'https://www.google.com/maps/search/?api=1&query='+p.lat+','+p.lng));else send(m)}
 if(a==='job-add'){const cl=[...new Set(X().jobs.map(j=>j.client).filter(Boolean))],n=new Date(Date.now()-new Date().getTimezoneOffset()*6e4).toISOString().slice(0,16);
  modal(`<h3 style="color:var(--gold)">تسجيل أجرة</h3><label>العميل</label><input id="x-cl" list="x-cls" placeholder="اسم العميل"><datalist id="x-cls">${cl.map(c=>`<option value="${esc(c)}">`).join('')}</datalist><label>المبلغ</label><input id="x-am" type="number" inputmode="decimal"><label>ملاحظة</label><input id="x-nt"><label>التاريخ والساعة</label><input id="x-dt" type="datetime-local" value="${n}"><div class="row"><button type="button" class="b" data-a="job-sv">حفظ</button><button type="button" class="b s" data-a="cm">إلغاء</button></div>`)}
 if(a==='job-sv'){const am=parseFloat(D('#x-am').value);if(!(am>0))return toast('⚠️ أدخل مبلغاً صحيحاً');X().jobs.push({id:String(Date.now()),ts:new Date(D('#x-dt').value).getTime()||Date.now(),client:D('#x-cl').value.trim(),amount:am,note:D('#x-nt').value.trim()});save();closeM();renderMore();toast('✅ تم الحفظ')}
 if(a==='job-rm'){S.set.jobs=X().jobs.filter(j=>j.id!==el.dataset.id);save();renderMore()}
 if(a==='inv'){const cl=[...new Set(X().jobs.map(j=>j.client||'—'))];if(!cl.length)return toast('لا أجور مسجّلة بعد');
  modal(`<h3 style="color:var(--gold)">فاتورة عميل</h3><label>العميل</label><select id="x-ic">${cl.map(c=>`<option>${esc(c)}</option>`).join('')}</select><label>الشهر</label><input id="x-im" type="month" value="${mkey(Date.now())}"><div class="row"><button type="button" class="b" data-a="inv-go">🖨️ طباعة / PDF</button><button type="button" class="b s" data-a="cm">إلغاء</button></div>`)}
 if(a==='inv-go'){const c=D('#x-ic').value,m=D('#x-im').value,J=X().jobs.filter(j=>(j.client||'—')===c&&mkey(j.ts)===m),t=J.reduce((x,j)=>x+j.amount,0);
  D('#prt').innerHTML=`${window.hdr?hdr():''}<h2 dir="rtl">فاتورة — ${esc(c)} — ${esc(m)}</h2><p dir="rtl">السائق: ABDELLATIFghiat</p><table dir="rtl" style="width:100%;border-collapse:collapse"><tr><th>التاريخ</th><th>البيان</th><th>المبلغ</th></tr>${J.map(j=>`<tr><td>${new Date(j.ts).toLocaleDateString('ar')}</td><td>${esc(j.note)}</td><td>${fm(j.amount)}</td></tr>`).join('')}<tr><th colspan="2">الإجمالي</th><th>${fm(t)}</th></tr></table>${window.stamp?stamp():''}`;closeM();setTimeout(()=>window.print(),100)}
 if(a==='car-ed'){const c=X().car,o=odo();modal(`<h3 style="color:var(--gold)">بيانات السيارة</h3><label>عداد السيارة الحالي (كم)</label><input id="x-o" type="number" value="${o!=null?Math.round(o):''}"><label>آخر تغيير زيت عند (كم)</label><input id="x-oa" type="number" value="${c.oilAt??''}"><label>تغيير الزيت كل (كم)</label><input id="x-oe" type="number" value="${c.oilEvery||10000}"><label>انتهاء التأمين</label><input id="x-i" type="date" value="${c.ins||''}"><label>انتهاء الفحص التقني</label><input id="x-t" type="date" value="${c.tech||''}"><label>انتهاء الضريبة</label><input id="x-x" type="date" value="${c.tax||''}"><div class="row"><button type="button" class="b" data-a="car-sv">حفظ</button><button type="button" class="b s" data-a="cm">إلغاء</button></div>`)}
 if(a==='car-sv'){const c=X().car,o=parseFloat(D('#x-o').value);if(isFinite(o)){c.odo0=o;c.t=Date.now()}const oa=parseFloat(D('#x-oa').value);c.oilAt=isFinite(oa)?oa:c.oilAt;c.oilEvery=+D('#x-oe').value||10000;c.ins=D('#x-i').value;c.tech=D('#x-t').value;c.tax=D('#x-x').value;save();closeM();renderMore()}
 if(a==='bk-now'){closeM();backup()}if(a==='bk-later'){X().bkSnooze=Date.now()+864e5;save();closeM()}
});
document.addEventListener('change',e=>{if(e.target.id==='lang'){S.set.lang=e.target.value;save();setTimeout(()=>location.reload(),150)}});
/* ---- auto lock after 60s idle ---- */
let last=Date.now();['pointerdown','keydown','touchstart'].forEach(ev=>addEventListener(ev,()=>last=Date.now(),{passive:true}));
setInterval(()=>{if(S.set&&S.set.pin&&D('#lock').hidden&&Date.now()-last>60000&&!T&&!rw&&!rsim){D('#pin').value='';D('#lock').hidden=false}},5000);
/* ---- languages ---- */
const TB=`المواقع|Lieux|Places
الخريطة|Carte|Map
الرحلة|Trajet|Trip
الطريق|Route|Road
المزيد|Plus|More
تسجيل الموقع الحالي|Enregistrer ma position|Save my location
إدخال إحداثيات|Saisir coordonnées|Enter coordinates
كل التصنيفات|Toutes catégories|All categories
مصاريف الشهر|Dépenses du mois|Month expenses
انتظار VIP|Attente VIP|VIP waiting
كم الشهر|Km du mois|Km this month
بدء الرحلة|Démarrer le trajet|Start trip
إيقاف مؤقت|Pause|Pause
إنهاء الرحلة|Terminer le trajet|End trip
إنهاء|Terminer|End
تسجيل الوصول|Enregistrer l'arrivée|Check in
مشاركة حيّة|Partage en direct|Live share
محاكاة رحلة|Simuler un trajet|Simulate trip
سجل الرحلات|Historique|Trip history
لا رحلات|Aucun trajet|No trips
عرض|Voir|View
حذف|Supprimer|Delete
تعديل|Modifier|Edit
إلغاء|Annuler|Cancel
حفظ|Enregistrer|Save
جلب الإحداثيات تلقائياً|Position automatique|Auto-fill coordinates
اختيار من الخريطة|Choisir sur la carte|Pick on map
الاسم (اختياري)|Nom (facultatif)|Name (optional)
العنوان|Adresse|Address
التصنيف|Catégorie|Category
الهاتف|Téléphone|Phone
ملاحظات|Notes|Notes
صورة|Photo|Photo
موقف|Parking|Parking
طريق سيار|Péage|Toll
وقود|Carburant|Fuel
موعد الزيارة (اليوم والشهر والساعة)|Date et heure de visite|Visit date and time
الآن|Maintenant|Now
حد السرعة (كم/س)|Limite de vitesse (km/h)|Speed limit (km/h)
تلقائي|Auto|Auto
يدوي|Manuel|Manual
بدء|Démarrer|Start
إيقاف|Arrêter|Stop
محاكاة|Simuler|Simulate
كم/س|km/h|km/h
الأقصى|Max|Max
الحد|Limite|Limit
جاهز|Prêt|Ready
ضمن الحد|Dans la limite|Within limit
تجاوز السرعة|Excès de vitesse|Speeding
الإعدادات|Paramètres|Settings
إغلاق|Fermer|Close
حسناً|OK|OK
لاحقاً|Plus tard|Later
لا توجد مواقع بعد|Aucun lieu|No places yet
موقع تجريبي|Lieu de test|Demo place
منازل وفلل VIP|Villas VIP|VIP homes
شركات العمال|Entreprises|Companies
خدمات المواقف|Services/Parkings|Services/Parking
موقع خاص|Lieu spécial|Special place
جدول اليوم|Programme du jour|Today's schedule
انطلق الآن|Y aller|Go now
مشاركة نسخة|Partager la sauvegarde|Share backup
مشاركة|Partager|Share
واتساب|WhatsApp|WhatsApp
الاتصال الآن|Appeler|Call now
اتصال|Appeler|Call
تطوير|Développé par|Developed by
المطوّر|Développeur|Developer
تثبيت التطبيق|Installer l'app|Install app
تم الحفظ|Enregistré|Saved
السيارة|Voiture|Car
الأجرة|Revenus|Earnings
رسائل سريعة|Messages rapides|Quick messages
نسخة احتياطية|Sauvegarde|Backup
اللغة|Langue|Language
دخل|Revenu|Income
مصاريف|Dépenses|Expenses
صافي|Net|Net
تسجيل أجرة|Ajouter un revenu|Add fare
فاتورة عميل|Facture client|Client invoice
وصلت|Je suis arrivé|I have arrived
أنا في الطريق|Je suis en route|I'm on my way
أحتاج 5 دقائق|Besoin de 5 minutes|Need 5 minutes
أنا أمام الباب|Je suis devant la porte|I'm at the door
فتح كل المحطات في خرائط Google|Ouvrir tous les arrêts dans Google Maps|Open all stops in Google Maps
حفظ نقطة رادار هنا|Enregistrer un radar ici|Save radar point here
تعديل بيانات السيارة|Modifier la voiture|Edit car data
إرفاق موقعي الحالي|Joindre ma position|Attach my location
العميل|Client|Client
المبلغ|Montant|Amount
ملاحظة|Note|Note
التاريخ والساعة|Date et heure|Date and time
الشهر|Mois|Month
تكلفة الكم|Coût/km|Cost/km
إضافة موقع|Ajouter un lieu|Add place
لصق|Coller|Paste
إملاء|Dictée|Dictate
غير صالحة|Invalide|Invalid
صالحة|Valide|Valid
جلب|Obtenir|Get
جارٍ القياس|Mesure en cours|Measuring
متوقف|Arrêté|Stopped`.split('\n').map(l=>l.split('|')).sort((a,b)=>b[0].length-a[0].length);
let RX=null;
function build(i){RX=TB.map(r=>[new RegExp('(?<![\\u0600-\\u06FF])'+r[0].replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'(?![\\u0600-\\u06FF])','g'),r[i]])}
const tr=s=>{if(!/[\u0600-\u06FF]/.test(s))return s;RX.forEach(([r,v])=>{s=s.replace(r,v)});return s};
function walk(n){if(n.nodeType===3){const v=tr(n.nodeValue);if(v!==n.nodeValue)n.nodeValue=v}else if(n.nodeType===1){if(n.tagName==='SCRIPT'||n.tagName==='STYLE')return;['placeholder','title','aria-label'].forEach(k=>{const v=n.getAttribute&&n.getAttribute(k);if(v){const t=tr(v);if(t!==v)n.setAttribute(k,t)}});n.childNodes.forEach(walk)}}
function lang(){const l=LG();if(l==='ar')return;document.documentElement.lang=l;document.documentElement.dir='ltr';build(l==='fr'?1:2);walk(document.body);
 new MutationObserver(ms=>ms.forEach(m=>{if(m.type==='characterData')walk(m.target);else m.addedNodes.forEach(walk)})).observe(document.body,{childList:true,subtree:true,characterData:true})}
/* ---- init ---- */
function init(){const s=X();lang();render();window.extras2Init&&extras2Init();D('#rdc')&&(D('#rdc').textContent=s.radars.length?'📸 '+s.radars.length:'');
 setTimeout(()=>{const al=carAlerts();if(al.length&&D('#modal').hidden)toast('🔧 '+al[0])},2500);
 setTimeout(()=>{if((S.places.length||S.trips.length||s.jobs.length)&&Date.now()-(s.lastBackup||0)>7*864e5&&Date.now()>(s.bkSnooze||0)&&D('#modal').hidden)
  modal('<h3 style="color:var(--gold)">⏰ نسخة احتياطية</h3><p>مرّ أكثر من أسبوع على آخر نسخة. احفظ نسخة الآن حتى لا تضيع بياناتك.</p><div class="row"><button type="button" class="b" data-a="bk-now">📤 مشاركة نسخة</button><button type="button" class="b s" data-a="bk-later">لاحقاً</button></div>')},4500)}
window.extrasInit=init;if(window.__ready)init();
})();
