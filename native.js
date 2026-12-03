/* native.js — يعمل فقط داخل تطبيق أندرويد (Capacitor): يجعل watchPosition يعمل في الخلفية عبر خدمة أمامية */
(function(){
const C=window.Capacitor;if(!C||!C.isNativePlatform||!C.isNativePlatform())return;
try{Object.defineProperty(navigator,'standalone',{value:true})}catch(e){}
const st=document.createElement('style');st.textContent='#inst{display:none!important}';document.addEventListener('DOMContentLoaded',()=>document.head.append(st));
const BG=C.registerPlugin('BackgroundGeolocation'),W={},g=navigator.geolocation;let n=0;
g.watchPosition=function(ok,err){const id=++n;W[id]=null;
 BG.addWatcher({backgroundTitle:'سائق VIP',backgroundMessage:'التتبع يعمل في الخلفية',requestPermissions:true,stale:false,distanceFilter:5},(l,e)=>{
  if(e){err&&err({code:e.code==='NOT_AUTHORIZED'?1:2,message:e.message||''});return}
  ok({coords:{latitude:l.latitude,longitude:l.longitude,accuracy:l.accuracy,speed:(l.speed==null?null:l.speed),heading:l.bearing},timestamp:l.time||Date.now()})
 }).then(wid=>{if(id in W)W[id]=wid;else BG.removeWatcher({id:wid})}).catch(x=>err&&err({code:2,message:String(x)}));
 return id};
g.clearWatch=function(id){const wid=W[id];delete W[id];if(wid)BG.removeWatcher({id:wid})};
})();
