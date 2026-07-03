(function(){
'use strict';
const $=(selector,root=document)=>root.querySelector(selector);
const $$=(selector,root=document)=>Array.from(root.querySelectorAll(selector));

function closeDrawer(){
  const drawer=$('#mobileDrawer');
  const backdrop=$('#mobileDrawerBackdrop');
  const button=$('#mobileMenuBtn');
  drawer?.classList.remove('is-open');
  backdrop?.classList.remove('is-open');
  if(backdrop)backdrop.hidden=true;
  drawer?.setAttribute('aria-hidden','true');
  button?.setAttribute('aria-expanded','false');
  document.body.classList.remove('mobile-drawer-open');
}

function openDrawer(){
  const drawer=$('#mobileDrawer');
  const backdrop=$('#mobileDrawerBackdrop');
  const button=$('#mobileMenuBtn');
  if(!drawer||!backdrop)return;
  backdrop.hidden=false;
  requestAnimationFrame(()=>{
    drawer.classList.add('is-open');
    backdrop.classList.add('is-open');
  });
  drawer.setAttribute('aria-hidden','false');
  button?.setAttribute('aria-expanded','true');
  document.body.classList.add('mobile-drawer-open');
}

function activatePage(page){
  const desktopButton=$(`.nav[data-page="${page}"]`);
  if(desktopButton)desktopButton.click();
  closeDrawer();
  syncNavigation();
}

function syncNavigation(){
  const activePage=$('.page.active')?.id?.replace('page-','')||'prepare';
  $$('.mobile-nav-btn').forEach(button=>button.classList.toggle('active',button.dataset.mobilePage===activePage));
  $$('.mobile-drawer-nav').forEach(button=>button.classList.toggle('active',button.dataset.mobilePage===activePage));
}

function syncStatus(){
  const source=$('#globalStatus');
  const target=$('#mobileStatusText');
  if(!source||!target)return;
  target.textContent=source.textContent||'WAITING';
  const card=target.closest('.mobile-status-card');
  if(!card)return;
  card.classList.remove('running','success','error');
  if(source.classList.contains('running'))card.classList.add('running');
  if(source.classList.contains('success'))card.classList.add('success');
  if(source.classList.contains('error'))card.classList.add('error');
}

function syncClock(){
  const source=$('#liveDateTime');
  const target=$('#mobileLiveDateTime');
  if(source&&target)target.textContent=source.textContent||'-';
}

function syncLanguage(){
  const english=Boolean(document.querySelector('[data-language="en"].active'));
  document.querySelectorAll('[data-mobile-label-th]').forEach(element=>{
    element.textContent=english?(element.dataset.mobileLabelEn||element.textContent):(element.dataset.mobileLabelTh||element.textContent);
  });
}

function bind(){
  $('#mobileMenuBtn')?.addEventListener('click',()=>$('#mobileDrawer')?.classList.contains('is-open')?closeDrawer():openDrawer());
  $('#mobileDrawerClose')?.addEventListener('click',closeDrawer);
  $('#mobileDrawerBackdrop')?.addEventListener('click',closeDrawer);
  $$('[data-mobile-page]').forEach(button=>button.addEventListener('click',()=>activatePage(button.dataset.mobilePage)));
  $('#mobileUploadAction')?.addEventListener('click',()=>{
    activatePage('prepare');
    setTimeout(()=>$('#bulkInput')?.click(),120);
  });
  $('#mobileGuideBtn')?.addEventListener('click',()=>{closeDrawer();$('#guideBtn')?.click();});
  $('#mobileThemeBtn')?.addEventListener('click',()=>{closeDrawer();$('#themeBtn')?.click();});
  $('#mobileLogoutBtn')?.addEventListener('click',()=>{closeDrawer();$('#logoutBtn')?.click();});
  document.addEventListener('keydown',event=>{if(event.key==='Escape')closeDrawer();});

  const status=$('#globalStatus');
  if(status)new MutationObserver(syncStatus).observe(status,{attributes:true,childList:true,subtree:true,characterData:true});
  const languageButtons=$$('[data-language]');
  languageButtons.forEach(button=>new MutationObserver(syncLanguage).observe(button,{attributes:true,attributeFilter:['class']}));
  const pages=$$('.page');
  pages.forEach(page=>new MutationObserver(syncNavigation).observe(page,{attributes:true,attributeFilter:['class']}));
  syncStatus();syncClock();syncNavigation();syncLanguage();
  setInterval(syncClock,500);
}

if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',bind,{once:true});
else bind();
})();
