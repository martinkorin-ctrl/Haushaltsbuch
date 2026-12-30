// Bei jeder neuen App-Version die Nummer erhöhen.
const CACHE='hb-v3.2';
const FILES=[
 "./",
 "index.html",
 "manifest.webmanifest",
 "vendor/chart.umd.js",
 "vendor/xlsx.full.min.js",
 "icons/icon-192.png",
 "icons/apple-touch-icon.png",
 "vendor/fonts/dm-mono-latin-400-normal.woff2",
 "vendor/fonts/dm-mono-latin-500-normal.woff2",
 "vendor/fonts/dm-mono-latin-ext-400-normal.woff2",
 "vendor/fonts/dm-mono-latin-ext-500-normal.woff2",
 "vendor/fonts/dm-sans-latin-300-normal.woff2",
 "vendor/fonts/dm-sans-latin-400-normal.woff2",
 "vendor/fonts/dm-sans-latin-500-normal.woff2",
 "vendor/fonts/dm-sans-latin-600-normal.woff2",
 "vendor/fonts/dm-sans-latin-700-normal.woff2",
 "vendor/fonts/dm-sans-latin-ext-300-normal.woff2",
 "vendor/fonts/dm-sans-latin-ext-400-normal.woff2",
 "vendor/fonts/dm-sans-latin-ext-500-normal.woff2",
 "vendor/fonts/dm-sans-latin-ext-600-normal.woff2",
 "vendor/fonts/dm-sans-latin-ext-700-normal.woff2"
];

self.addEventListener('install',e=>{
  e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting()));
});
// Nur eigene alte Caches löschen: andere Apps teilen sich denselben Ursprung.
self.addEventListener('activate',e=>{
  e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('hb-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET') return;
  e.respondWith(caches.open(CACHE).then(c=>c.match(e.request,{ignoreSearch:true})).then(r=>r||fetch(e.request)));
});
