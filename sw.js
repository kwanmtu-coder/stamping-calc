// Stamping Calc service worker
// เปลี่ยน VERSION ทุกครั้งที่ออกเวอร์ชันใหม่
const VERSION='2026.12.21.2';
const CACHE='stampcalc-'+VERSION;
const FILES=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png','icon-maskable-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==CACHE&&x.startsWith('stampcalc-')&&x!=='stampcalc-ocr'&&x!=='stampcalc-fonts').map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;
  const u=new URL(r.url);
  if(u.origin===location.origin){
    // network first: ได้เวอร์ชันล่าสุดเมื่อมีเน็ต, ใช้ของในเครื่องเมื่อออฟไลน์
    e.respondWith(fetch(r).then(res=>{const c=res.clone();caches.open(CACHE).then(x=>x.put(r,c));return res}).catch(()=>caches.match(r).then(m=>m||caches.match('index.html'))));
  }else if(u.hostname==='cdn.jsdelivr.net'){
    // ตัวอ่าน OCR: เก็บไว้ในเครื่องหลังโหลดครั้งแรก
    e.respondWith(caches.open('stampcalc-ocr').then(c=>c.match(r).then(m=>m||fetch(r).then(res=>{if(res.ok)c.put(r,res.clone());return res}))));
  }else if(u.hostname.endsWith('fonts.googleapis.com')||u.hostname.endsWith('fonts.gstatic.com')){
    e.respondWith(caches.open('stampcalc-fonts').then(c=>c.match(r).then(m=>m||fetch(r).then(res=>{c.put(r,res.clone());return res}))).catch(()=>fetch(r)));
  }
});
