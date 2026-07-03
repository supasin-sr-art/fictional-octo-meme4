(function(){
'use strict';
const SESSION_KEY='blackwolf.v354.authenticated';
const REMEMBER_KEY='blackwolf.v354.rememberedCredentials';
const ALLOWED_USERNAME='OUSBU4';
const ALLOWED_PASSWORD='MTI3655';
const $=selector=>document.querySelector(selector);

function readRememberedCredentials(){
  try{
    const raw=localStorage.getItem(REMEMBER_KEY);
    if(!raw)return null;
    const data=JSON.parse(raw);
    if(!data||typeof data.username!=='string'||typeof data.password!=='string')return null;
    return data;
  }catch{return null;}
}

function saveRememberedCredentials(username,password){
  try{localStorage.setItem(REMEMBER_KEY,JSON.stringify({username,password}));}catch{}
}

function clearRememberedCredentials(){
  try{localStorage.removeItem(REMEMBER_KEY);}catch{}
}

function applyRememberedCredentials(){
  const remembered=readRememberedCredentials();
  const username=$('#authUsername');
  const password=$('#authPassword');
  const remember=$('#rememberPassword');
  if(remembered){
    if(username)username.value=remembered.username;
    if(password)password.value=remembered.password;
    if(remember)remember.checked=true;
    return true;
  }
  if(remember)remember.checked=false;
  return false;
}

function setAuthenticated(value){
  document.body.classList.toggle('authenticated',value);
  document.body.classList.toggle('auth-locked',!value);
  const shell=$('#applicationShell');
  if(shell)shell.setAttribute('aria-hidden',value?'false':'true');
  try{
    if(value)sessionStorage.setItem(SESSION_KEY,'1');
    else sessionStorage.removeItem(SESSION_KEY);
  }catch{}
  if(!value){
    setTimeout(()=>$('#authUsername')?.focus(),50);
  }
}

function clearError(){
  const error=$('#authError');
  if(error)error.textContent='';
  document.querySelectorAll('.auth-field').forEach(field=>field.classList.remove('has-error'));
}

function showError(message){
  const error=$('#authError');
  if(error)error.textContent=message;
  document.querySelectorAll('.auth-field').forEach(field=>field.classList.add('has-error'));
  $('#authPassword')?.select();
}

function initAuth(){
  applyRememberedCredentials();
  let alreadyAuthenticated=false;
  try{alreadyAuthenticated=sessionStorage.getItem(SESSION_KEY)==='1';}catch{}
  setAuthenticated(alreadyAuthenticated);

  $('#authForm')?.addEventListener('submit',event=>{
    event.preventDefault();
    clearError();
    const username=$('#authUsername')?.value.trim()||'';
    const password=$('#authPassword')?.value||'';
    if(username===ALLOWED_USERNAME&&password===ALLOWED_PASSWORD){
      const remember=$('#rememberPassword')?.checked===true;
      if(remember)saveRememberedCredentials(username,password);
      else clearRememberedCredentials();
      setAuthenticated(true);
      if(!remember&&$('#authPassword'))$('#authPassword').value='';
      return;
    }
    showError('ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง กรุณาตรวจสอบแล้วลองอีกครั้ง');
  });

  $('#togglePasswordBtn')?.addEventListener('click',()=>{
    const input=$('#authPassword');
    if(!input)return;
    const showing=input.type==='text';
    input.type=showing?'password':'text';
    $('#togglePasswordBtn').textContent=showing?'◉':'◌';
    $('#togglePasswordBtn').setAttribute('aria-label',showing?'แสดงรหัสผ่าน':'ซ่อนรหัสผ่าน');
    input.focus();
  });

  $('#authUsername')?.addEventListener('input',clearError);
  $('#authPassword')?.addEventListener('input',clearError);
  $('#rememberPassword')?.addEventListener('change',event=>{
    if(!event.target.checked)clearRememberedCredentials();
  });
  $('#logoutBtn')?.addEventListener('click',()=>{
    setAuthenticated(false);
    const username=$('#authUsername');
    const password=$('#authPassword');
    if(username)username.value='';
    if(password){password.value='';password.type='password';}
    applyRememberedCredentials();
    clearError();
  });
}

if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',initAuth,{once:true});
else initAuth();
})();
