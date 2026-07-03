(function(global){
'use strict';
const CONFIG=global.BLACKWOLF_CONFIG||{dbName:'blackwolf-v354'};
const DB_NAME=CONFIG.dbName;
const DB_VERSION=1;
const STORE='runs';
let dbPromise;

function open(){
  if(dbPromise)return dbPromise;
  dbPromise=new Promise((resolve,reject)=>{
    if(!('indexedDB' in global)){reject(new Error('IndexedDB ไม่พร้อมใช้งาน'));return;}
    const request=indexedDB.open(DB_NAME,DB_VERSION);
    request.onupgradeneeded=()=>{
      const db=request.result;
      if(!db.objectStoreNames.contains(STORE)){
        const store=db.createObjectStore(STORE,{keyPath:'id'});
        store.createIndex('createdAt','createdAt');
        store.createIndex('expiresAt','expiresAt');
      }
    };
    request.onsuccess=()=>resolve(request.result);
    request.onerror=()=>reject(request.error||new Error('เปิด Local Archive ไม่สำเร็จ'));
  });
  return dbPromise;
}
function transact(mode,operation){
  return open().then(db=>new Promise((resolve,reject)=>{
    const transaction=db.transaction(STORE,mode);
    const store=transaction.objectStore(STORE);
    let value;
    try{value=operation(store,transaction);}catch(error){reject(error);return;}
    transaction.oncomplete=()=>resolve(value);
    transaction.onerror=()=>reject(transaction.error||new Error('IndexedDB transaction failed'));
    transaction.onabort=()=>reject(transaction.error||new Error('IndexedDB transaction aborted'));
  }));
}
async function put(record){return transact('readwrite',store=>store.put(record));}
async function get(id){const db=await open();return new Promise((resolve,reject)=>{const request=db.transaction(STORE,'readonly').objectStore(STORE).get(id);request.onsuccess=()=>resolve(request.result||null);request.onerror=()=>reject(request.error);});}
async function list(){const db=await open();return new Promise((resolve,reject)=>{const request=db.transaction(STORE,'readonly').objectStore(STORE).getAll();request.onsuccess=()=>resolve((request.result||[]).sort((left,right)=>new Date(right.createdAt)-new Date(left.createdAt)));request.onerror=()=>reject(request.error);});}
async function remove(id){return transact('readwrite',store=>store.delete(id));}
async function clear(){return transact('readwrite',store=>store.clear());}
async function pruneExpired(now=Date.now()){const records=await list();const expired=records.filter(record=>new Date(record.expiresAt).getTime()<=now);for(const record of expired)await remove(record.id);return expired.length;}
async function count(){const db=await open();return new Promise((resolve,reject)=>{const request=db.transaction(STORE,'readonly').objectStore(STORE).count();request.onsuccess=()=>resolve(request.result||0);request.onerror=()=>reject(request.error);});}
async function storageInfo(){let estimate={usage:0,quota:0},persisted=false;if(navigator.storage?.estimate)estimate=await navigator.storage.estimate();if(navigator.storage?.persisted)persisted=await navigator.storage.persisted();return{usage:estimate.usage||0,quota:estimate.quota||0,persisted};}
async function requestPersistent(){if(!navigator.storage?.persist)return false;return navigator.storage.persist();}

global.BlackwolfDB={open,put,get,list,remove,clear,pruneExpired,count,storageInfo,requestPersistent};
})(window);
