'use strict';
importScripts('config.js','vendor/xlsx-js-style.min.js','vendor/jszip.min.js','engine.js');

let cachedWorkbooks={};
let cachedFiles={};

function reply(id,type,payload,transfer){postMessage({id,type,...payload},transfer||[]);}

self.onmessage=async event=>{
  const message=event.data||{};
  const requestId=message.id;
  try{
    if(message.type==='ping'){
      reply(requestId,'done',{result:{ok:true,version:self.BLACKWOLF_CONFIG.version}});
      return;
    }
    if(message.type==='reset'){
      cachedWorkbooks={};
      cachedFiles={};
      reply(requestId,'done',{result:{ok:true}});
      return;
    }
    if(message.type==='detect-file'){
      const file=message.file;
      if(!file?.name||!file?.buffer)throw new Error('ข้อมูลไฟล์สำหรับตรวจประเภทไม่ครบ');
      const pseudo={name:file.name,arrayBuffer:async()=>file.buffer};
      const workbook=await self.BlackwolfEngine.readWorkbook(pseudo);
      const result=self.BlackwolfEngine.detectWorkbookRole(workbook,file.name);
      if(result.role==='master')workbook.__sourceBuffer=file.buffer;
      if(result.role){
        cachedFiles[result.role]={name:file.name};
        cachedWorkbooks[result.role]=workbook;
      }
      reply(requestId,'done',{result});
      return;
    }
    if(message.type==='load-file'){
      const file=message.file;
      if(!file?.role||!file?.name||!file?.buffer)throw new Error('ข้อมูลไฟล์สำหรับ Worker ไม่ครบ');
      reply(requestId,'progress',{progress:{pct:10,message:`กำลังอ่าน ${file.name} ใน Background Worker`}});
      const pseudo={name:file.name,arrayBuffer:async()=>file.buffer};
      cachedFiles[file.role]={name:file.name};
      cachedWorkbooks[file.role]=await self.BlackwolfEngine.readWorkbook(pseudo,file.role==='master');
      reply(requestId,'progress',{progress:{pct:100,message:`อ่าน ${file.name} สำเร็จ`}});
      reply(requestId,'done',{result:{role:file.role,name:file.name}});
      return;
    }
    if(message.type==='validate'){
      reply(requestId,'progress',{progress:{pct:78,message:'กำลังตรวจโครงสร้าง Sheet, Header และ Date คอลัมน์ T'}});
      const result=await self.BlackwolfEngine.preflight(cachedWorkbooks,cachedFiles,message.etlText||'',message.manualStartDate||'');
      reply(requestId,'done',{result});
      return;
    }
    if(message.type==='run'){
      if(!cachedWorkbooks.master)throw new Error('ยังไม่มี Workbook Cache กรุณากดตรวจสอบไฟล์อีกครั้ง');
      const result=await self.BlackwolfEngine.run({
        workbooks:cachedWorkbooks,
        etlText:message.etlText||'',
        manualStartDate:message.manualStartDate||'',
        today:new Date(message.today||Date.now()),
        onProgress:(pct,text)=>reply(requestId,'progress',{progress:{pct,message:text}})
      });
      const masterBuffer=await result.outputs.master.arrayBuffer();
      const issueBuffer=await result.outputs.issue.arrayBuffer();
      const previewLimit=2000;
      const rows=(result.rows||[]).slice(0,previewLimit);
      const summary={...result.summary,WebPreviewRows:rows.length,WebPreviewTruncated:(result.rows||[]).length>previewLimit};
      const safe={
        runId:result.runId,
        summary,
        rows,
        context:{smIds:(result.context.smIds||[]).slice(0,previewLimit),blIds:(result.context.blIds||[]).slice(0,previewLimit)},
        names:result.outputs.names,
        masterBuffer,
        issueBuffer
      };
      reply(requestId,'done',{result:safe},[masterBuffer,issueBuffer]);
      return;
    }
    throw new Error(`Unknown worker command: ${message.type}`);
  }catch(error){
    reply(requestId,'error',{error:{message:error?.message||String(error),stack:error?.stack||''}});
  }
};
