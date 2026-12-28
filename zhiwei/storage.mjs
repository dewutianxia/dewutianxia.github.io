import {checkArchive,media} from './capture.mjs?v=8'
import {valid as validClinical} from './clinical.mjs?v=8'
import {valid as validWard} from './ward.mjs?v=8'
import {compatible,icuExample} from './icu.mjs?v=8'
import {examples,types} from './core.mjs?v=8'
const enc=new TextEncoder(),dec=new TextDecoder()
const random=n=>crypto.getRandomValues(new Uint8Array(n))
const read=q=>new Promise((ok,bad)=>{q.onsuccess=()=>ok(q.result);q.onerror=()=>bad(q.error)})
let db,key,revision=0,known=new Set()
const photoIds=cases=>new Set(cases.flatMap(c=>media(c).filter(x=>x.photo).map(x=>x.id)))
export async function picture(x){
 if(!x.photo)return ''
 if(x.jpeg)return x.jpeg
 const row=await read(db.transaction('pictures').objectStore('pictures').get(x.id))
 if(!row)throw Error('找不到图片，请查看原设备上的备份。')
 const bytes=await crypto.subtle.decrypt({name:'AES-GCM',iv:row.iv,additionalData:enc.encode(x.id)},key,row.bytes)
 return dec.decode(bytes)
}
export async function load(material){
 const raw=Uint8Array.from(atob(material.replaceAll('-','+').replaceAll('_','/')),c=>c.charCodeAt(0))
 key=await crypto.subtle.importKey('raw',raw,'AES-GCM',false,['encrypt','decrypt'])
 raw.fill(0)
 const op=indexedDB.open('zw-private-browser-v1',2)
 op.onupgradeneeded=()=>{
   if(!op.result.objectStoreNames.contains('state'))op.result.createObjectStore('state')
   op.result.createObjectStore('pictures')
 }
 op.onblocked=()=>{alert('请关闭其他知微页面以升级本机档案，再回到这里。')}
 db=await read(op)
 db.onversionchange=()=>db.close()
 const row=await read(db.transaction('state').objectStore('state').get('current'))
 if(row){
   const bytes=await crypto.subtle.decrypt({name:'AES-GCM',iv:row.iv},key,row.bytes)
   revision=row.revision
   const items=JSON.parse(dec.decode(bytes));known=photoIds(items);return items
 }
 const cases=[icuExample(),...examples()]
 await save(cases)
 return cases
}
export async function save(cases){
 const iv=random(12)
 const next=photoIds(cases),pictures=[]
 for(const c of cases)for(const x of media(c))if(x.photo&&x.jpeg){
   const nonce=random(12)
   const img=await crypto.subtle.encrypt({name:'AES-GCM',iv:nonce,additionalData:enc.encode(x.id)},key,enc.encode(x.jpeg))
   pictures.push([x.id,{iv:nonce,bytes:img}])
 }
 const bytes=await crypto.subtle.encrypt({name:'AES-GCM',iv},key,enc.encode(JSON.stringify(cases,(k,v)=>k==='jpeg'?undefined:v)))
 const tx=db.transaction(['state','pictures'],'readwrite'),store=tx.objectStore('state')
 const request=store.get('current')
 let conflict=false
 return new Promise((ok,bad)=>{
   request.onsuccess=()=>{
     if((request.result?.revision||0)!==revision){conflict=true;tx.abort();return}
     const media=tx.objectStore('pictures')
     for(const [id,value] of pictures)media.put(value,id)
     for(const id of known)if(!next.has(id))media.delete(id)
     store.put({revision:revision+1,iv,bytes},'current')
   }
   tx.oncomplete=()=>{revision++;known=next;ok()}
   tx.onabort=()=>bad(new Error(conflict?'另一个页面已修改记录。请先保留当前文字，刷新后再试。':'本机保存失败，请检查浏览器空间。'))
 })
}
async function derive(pass,salt){
 const base=await crypto.subtle.importKey('raw',enc.encode(pass),'PBKDF2',false,['deriveKey'])
 return crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',salt,iterations:600000},base,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])
}
const magic=enc.encode('ZWPACK01')
export async function backup(cases,pass){
 cases=structuredClone(cases)
 let size=0
 for(const c of cases)for(const x of media(c))if(x.photo){
   x.jpeg=await picture(x);size+=x.jpeg.length
   if(size>90*1024*1024)throw Error('照片较多，请从各人档案分别备份。')
 }
 if(enc.encode(JSON.stringify(cases)).length>96*1024*1024-64)throw Error('备份超过 96 MB，请分档备份。')
 const iv=random(12),salt=random(16)
 const bytes=await crypto.subtle.encrypt({name:'AES-GCM',iv},await derive(pass,salt),enc.encode(JSON.stringify(cases)))
 return new Blob([magic,salt,iv,bytes],{type:'application/octet-stream'})
}
export async function restore(file,pass){
 if(!file||file.size>96*1024*1024)throw Error('请选择不超过 96 MB 的知微备份。')
 const bytes=new Uint8Array(await file.arrayBuffer())
 if(dec.decode(bytes.slice(0,8))!=='ZWPACK01')throw Error('文件不是知微备份。')
 let list
 try{
   const raw=await crypto.subtle.decrypt({name:'AES-GCM',iv:bytes.slice(24,36)},await derive(pass,bytes.slice(8,24)),bytes.slice(36))
   list=JSON.parse(dec.decode(raw))
 }catch{throw Error('备份密码不正确或文件已损坏。')}
 const strings=(x,...ks)=>ks.every(k=>typeof x?.[k]==='string')
 const ident=x=>typeof x==='string'&&/^[a-f0-9-]{36}$/i.test(x)
 const dt=t=>typeof t==='string'&&/^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(t)&&Number.isFinite(Date.parse(t))
 const ids=new Set()
 function valid(x){if(!ident(x?.id)||ids.has(x.id))return false;ids.add(x.id);return true}
 const note=n=>valid(n)&&dt(n.time)&&(n.cn===undefined?n.type<10:n.ward===undefined&&validClinical(n))&&(n.ward===undefined||validWard(n.ward)&&[2,3,4,9].includes(n.type))&&(n.icuRef===undefined||ident(n.icuRef))&&(n.shiftRefs===undefined||Array.isArray(n.shiftRefs)&&n.shiftRefs.every(ident))&&strings(n,'input')&&Number.isInteger(n.type)&&!!types[n.type]&&
   Array.isArray(n.pending)&&n.pending.every(t=>typeof t==='string')&&Array.isArray(n.refs)&&n.refs.every(ident)&&
   Array.isArray(n.parts)&&n.parts.every(p=>strings(p,'k','v'))
 if(!Array.isArray(list)||!list.every(c=>valid(c)&&compatible(c,ids)&&checkArchive(c,ids,dt)&&strings(c,'name','bed','tag','start','end')&&
   dt(c.start+'T00:00')&&(!c.end||dt(c.end+'T00:00'))&&Array.isArray(c.notes)&&c.notes.every(note)&&
   Array.isArray(c.labs)&&c.labs.every(l=>valid(l)&&dt(l.time)&&strings(l,'title','raw','text'))))
   throw Error('备份格式不兼容，没有导入记录。')
 return list
}
