(function(global){
'use strict';
const config={
  version:'3.5.4',
  displayVersion:'V3.5.4',
  edition:'Professional Browser Edition',
  storageNamespace:'blackwolf.v354',
  dbName:'blackwolf-v354',
  retentionDays:4,
  masterBaseName:'เช็คกรมธรรม์ต่างด้าวที่ยังไม่ออก_WEB',
  issueBaseName:'เช็คสถานะ ISSUE_WEB',
  reportBaseName:'Report'
};
global.BLACKWOLF_CONFIG=Object.freeze(config);
})(typeof self!=='undefined'?self:globalThis);
