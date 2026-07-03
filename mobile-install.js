(function(){
'use strict';

let deferredInstallPrompt=null;
const $=selector=>document.querySelector(selector);

function isIos(){return /iphone|ipad|ipod/i.test(navigator.userAgent);}
function isAndroid(){return /android/i.test(navigator.userAgent);}
function isStandalone(){return window.matchMedia('(display-mode: standalone)').matches||window.navigator.standalone===true;}
function secureInstallContext(){return location.protocol==='https:'||location.hostname==='localhost'||location.hostname==='127.0.0.1';}

function setInstallStatus(){
  const status=$('#mobileInstallStatus');
  const hint=$('#mobileInstallHint');
  const button=$('#installMobileBtn');
  if(!status||!hint||!button)return;
  if(isStandalone()){
    status.textContent='ติดตั้งบนอุปกรณ์นี้แล้ว';
    hint.textContent='เปิด BLACKWOLF จากไอคอนบนหน้าจอมือถือได้ทันที';
    button.textContent='ติดตั้งแล้ว';
    button.disabled=true;
    return;
  }
  button.disabled=false;
  button.textContent='ดาวน์โหลด / ติดตั้งมือถือ';
  if(location.protocol==='file:'){
    status.textContent='ต้องเปิดผ่าน Web Server';
    hint.textContent='ไฟล์ที่เปิดแบบ file:// ยังติดตั้งเป็นแอปไม่ได้';
  }else if(deferredInstallPrompt){
    status.textContent='พร้อมติดตั้ง';
    hint.textContent='อุปกรณ์และ Browser นี้รองรับการติดตั้งโดยตรง';
  }else if(isIos()){
    status.textContent='ติดตั้งผ่าน Safari';
    hint.textContent='ใช้ Share > Add to Home Screen';
  }else if(isAndroid()){
    status.textContent='ติดตั้งผ่าน Chrome';
    hint.textContent='ใช้เมนู Install app หรือ Add to Home screen';
  }else{
    status.textContent='รองรับ Mobile Web App';
    hint.textContent='เปิดลิงก์นี้บน Android หรือ iPhone เพื่อเพิ่มลงหน้าจอ';
  }
}

function updateRuntimeNote(){
  const note=$('#mobileRuntimeNote');
  const promptButton=$('#mobileInstallPromptBtn');
  if(!note||!promptButton)return;
  note.className='mobile-runtime-note';
  if(isStandalone()){
    note.classList.add('ready');
    note.textContent='BLACKWOLF ถูกติดตั้งบนอุปกรณ์นี้แล้ว สามารถเปิดจากไอคอนบนหน้าจอได้';
    promptButton.disabled=true;
    promptButton.textContent='ติดตั้งแล้ว';
  }else if(location.protocol==='file:'){
    note.classList.add('warn');
    note.textContent='ขณะนี้เปิดจากไฟล์โดยตรง กรุณานำระบบขึ้น HTTPS หรือเปิดผ่าน Local Web Server ก่อน แล้วจึงเปิดลิงก์นั้นบนมือถือ';
    promptButton.disabled=true;
    promptButton.textContent='ยังติดตั้งไม่ได้';
  }else if(deferredInstallPrompt){
    note.classList.add('ready');
    note.textContent='อุปกรณ์นี้พร้อมติดตั้ง BLACKWOLF เป็นแอปแล้ว';
    promptButton.disabled=false;
    promptButton.textContent='ติดตั้งตอนนี้';
  }else if(isIos()){
    note.textContent='iPhone ใช้วิธี Share > Add to Home Screen ตามขั้นตอนด้านล่าง';
    promptButton.disabled=true;
    promptButton.textContent='ติดตั้งผ่าน Safari';
  }else{
    note.textContent=secureInstallContext()?'Browser อาจแสดงเมนู Install app / Add to Home screen กรุณาดูขั้นตอนด้านล่าง':'กรุณาเปิดผ่าน HTTPS เพื่อเปิดใช้การติดตั้งบนมือถือ';
    promptButton.disabled=!deferredInstallPrompt;
    promptButton.textContent=deferredInstallPrompt?'ติดตั้งตอนนี้':'ดูขั้นตอนด้านล่าง';
  }
}

function openHelp(){
  const modal=$('#mobileInstallModal');
  if(!modal)return;
  updateRuntimeNote();
  modal.classList.remove('hidden');
  document.body.style.overflow='hidden';
}
function closeHelp(){
  const modal=$('#mobileInstallModal');
  if(!modal)return;
  modal.classList.add('hidden');
  document.body.style.overflow='';
}

async function requestInstall(){
  if(isStandalone())return;
  if(!deferredInstallPrompt){openHelp();return;}
  try{
    deferredInstallPrompt.prompt();
    await deferredInstallPrompt.userChoice;
  }catch(error){console.warn('PWA install prompt failed',error);}
  deferredInstallPrompt=null;
  setInstallStatus();
  updateRuntimeNote();
}

async function registerServiceWorker(){
  if(!('serviceWorker' in navigator)||!secureInstallContext())return;
  try{await navigator.serviceWorker.register('./service-worker.js',{scope:'./'});}
  catch(error){console.warn('Service worker registration failed',error);}
}

function bind(){
  $('#installMobileBtn')?.addEventListener('click',requestInstall);
  $('#mobileInstallHelpBtn')?.addEventListener('click',openHelp);
  $('#mobileInstallPromptBtn')?.addEventListener('click',requestInstall);
  $('#mobileInstallClose')?.addEventListener('click',closeHelp);
  $('#mobileInstallDone')?.addEventListener('click',closeHelp);
  $('#mobileInstallModal')?.addEventListener('click',event=>{if(event.target.id==='mobileInstallModal')closeHelp();});
  document.addEventListener('keydown',event=>{if(event.key==='Escape')closeHelp();});

  window.addEventListener('beforeinstallprompt',event=>{
    event.preventDefault();
    deferredInstallPrompt=event;
    setInstallStatus();
    updateRuntimeNote();
  });
  window.addEventListener('appinstalled',()=>{
    deferredInstallPrompt=null;
    setInstallStatus();
    updateRuntimeNote();
    closeHelp();
  });
}

bind();
setInstallStatus();
registerServiceWorker();
})();
