const alphabet='23456789ABCDEFGHJKLMNPQRSTUVWXYZ'
const enc=new TextEncoder()
export function code(){
 const bytes=crypto.getRandomValues(new Uint8Array(20))
 return Array.from(bytes,n=>alphabet[n%32]).join('')
}
export function format(s){return s.match(/.{1,4}/g)?.join(' ')||''}
export async function ticket(s){
 s=s.toUpperCase().replace(/[\s-]/g,'')
 if(s.length!==20||[...s].some(c=>!alphabet.includes(c)))throw Error('请填写手机上显示的 20 位临时取件码。')
 const digest=async context=>new Uint8Array(await crypto.subtle.digest('SHA-256',enc.encode('zhiwei.1/'+context+'/'+s)))
 const id=Array.from(await digest('lookup'),b=>b.toString(16).padStart(2,'0')).join('')
 const key=await crypto.subtle.importKey('raw',await digest('content'),'AES-GCM',false,['encrypt','decrypt'])
 return {id,key}
}
export async function seal(text,s){
 const {id,key}=await ticket(s)
 const data=enc.encode(text.trim())
 if(!text.trim()||data.length>11900)throw Error('请选择非空成稿，单次最多约 3900 个汉字。')
 const iv=crypto.getRandomValues(new Uint8Array(12))
 const ct=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:enc.encode(id)},key,data)
 return {id,box:btoa(String.fromCharCode(...iv,...new Uint8Array(ct)))}
}
export async function reveal(box,{key,id}){
 const bytes=Uint8Array.from(atob(box),x=>x.charCodeAt(0))
 const data=await crypto.subtle.decrypt({name:'AES-GCM',iv:bytes.slice(0,12),additionalData:enc.encode(id)},key,bytes.slice(12))
 return new TextDecoder().decode(data)
}
export function flags(text){
 const flat=text.replace(/[ \t]/g,'')
 return /(?:姓名|患者名|手机号码?|身份证|门诊号|住院号|病案号|床号|号床|出生日期|详细地址|住址|联系电话|检查号|医保号|就诊卡|联系地址|条形码|条码|二维码|患者ID|患者编号|身份证件|微信号|出生地)|(?:^|\D)(?:1[3-9]\d{9}|\d{17}[\dXx])(?:\D|$)|[\w.+-]+@[\w-]+\.|sk-[A-Za-z0-9_-]{12,}/i.test(flat)
}
