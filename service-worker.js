const CACHE_NAME='blackwolf-v354-mobile-app-report-r4';
const CORE_ASSETS=[
  './','./index.html','./mobile-app.html','./styles.css','./manifest.webmanifest','./config.js','./auth.js','./app.js','./mobile-install.js','./mobile-app.js','./db.js','./engine.js','./worker.js',
  './css/base.css','./css/mobile-app-ui.css','./css/components.css','./css/cyan-refresh.css','./css/history.css','./css/mobile-install.css','./css/mti-navy-theme.css','./css/overlays.css','./css/pivot-preview.css','./css/print.css','./css/professional.css','./css/report.css','./css/responsive.css','./css/settings.css',
  './vendor/xlsx-js-style.min.js','./vendor/jszip.min.js','./vendor/html2canvas.min.js',
  './assets/blackwolf-logo.png','./assets/blackwolf-icon-180.png','./assets/blackwolf-icon-192.png','./assets/blackwolf-icon-512.png','./assets/BLACKWOLF_Master_Pivot_Template_V2.5.3.xlsx','./assets/BLACKWOLF_User_Manual_V3.5.4.pdf'
];
self.addEventListener('install',event=>{
  event.waitUntil(caches.open(CACHE_NAME).then(cache=>cache.addAll(CORE_ASSETS)).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',event=>{
  event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith('blackwolf-')&&key!==CACHE_NAME).map(key=>caches.delete(key)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',event=>{
  if(event.request.method!=='GET')return;
  const url=new URL(event.request.url);
  if(url.origin!==self.location.origin)return;
  if(event.request.mode==='navigate'){
    const isMobileApp=url.pathname.endsWith('/mobile-app.html');
    const fallback=isMobileApp?'./mobile-app.html':'./index.html';
    event.respondWith(
      fetch(event.request)
        .then(response=>{
          const copy=response.clone();
          caches.open(CACHE_NAME).then(cache=>cache.put(fallback,copy));
          return response;
        })
        .catch(()=>caches.match(fallback))
    );
    return;
  }
  event.respondWith(caches.match(event.request).then(cached=>cached||fetch(event.request).then(response=>{
    if(response&&response.status===200){
      const copy=response.clone();
      caches.open(CACHE_NAME).then(cache=>cache.put(event.request,copy));
    }
    return response;
  })));
});
