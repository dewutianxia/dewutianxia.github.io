import {display,noteText} from './core.mjs?v=8'
import {template} from './clinical.mjs?v=8'
export const kinds=['口述与查房','呼吸机','监护仪','检验单','影像报告','中医四诊','病历资料','其他资料']
export const records=c=>c.materials||[]
export const media=c=>[...records(c),...c.labs.flatMap(l=>l.images||[])]
export const owner=c=>c.person||c.id
export const visits=(cases,c)=>cases.filter(v=>owner(v)===owner(c)).sort((a,b)=>b.start.localeCompare(a.start))
export function prior(c,time,exclude){
 return c.notes.filter(n=>n.id!==exclude&&n.time<=time&&n.done&&noteText(n).trim()).sort((a,b)=>b.time.localeCompare(a.time))
}
export function eligible(c,time,excluded=[]){
 return records(c).filter(x=>x.time<=time&&x.checked&&x.text.trim()&&!excluded.includes(x.id)).sort((a,b)=>b.time.localeCompare(a.time))
}
export function evidence(x){return display(x.time)+' '+x.kind+'　'+x.text.trim()}
export function groups(type,d,x){
 const names=template(type,d.profile).map(f=>f.k)
 const choose=(...keys)=>keys.find(k=>names.includes(k))
 const device=['监护仪','呼吸机'].includes(x.kind)
 const lab=['检验单','影像报告'].includes(x.kind)
 const four=x.kind==='中医四诊'
 let k=lab?choose('辅助检查'):four?choose('中医四诊'):null
 k=k||(device&&choose('体格检查'))||choose('病情变化','病例特点','补充病史及体征','现病史','目前情况','诊疗经过','操作经过','入院情况')
 if(!k)return []
 const dated=display(x.time)+' '+x.kind+'　'
 if(x.kind!=='口述与查房')return [{k,v:dated+x.text.trim()}]
 const pieces=[]
 let name=k
 for(let line of x.text.trim().split(/\n+|(?<=[。！？；])/u)){
   const m=line.trim().match(/^(主诉|现病史|既往史|体格检查|查体|辅助检查|检验结果|中医四诊|四诊|病情变化|分析与处理|查房意见|病情分析|病例特点|诊疗经过|目前情况|诊疗计划|交班注意事项)\s*[：:,，]\s*(.*)$/)
   const target=m&&({查体:'体格检查',检验结果:'辅助检查',四诊:'中医四诊'}[m[1]]||m[1])
   if(target&&names.includes(target)){name=target;line=m[2]}
   if(!line.trim())continue
   const last=pieces.at(-1)
   if(last?.k===name)last.v+='\n'+line.trim()
   else pieces.push({k:name,v:dated+line.trim()})
 }
 return pieces
}
export function addSource(type,d,x){
 if(!x.checked||!x.text.trim()||d.links.some(y=>y.id===x.id))return false
 const parts=groups(type,d,x)
 const fields=[...new Set(parts.map(p=>p.k))]
 if(!fields.length)return false
 for(const k of fields){
   const text=parts.filter(p=>p.k===k).map(p=>p.v).join('\n')
   d.values[k]=[d.values[k],text].filter(Boolean).join('\n')
   d.links.push({kind:'material',id:x.id,time:x.time,k,text,original:x.text,title:x.kind})
   d.undo=d.undo.filter(u=>u.k!==k)
 }
 return true
}
export function conflicts(c,d,time){
 return d.links.filter(x=>x.kind==='material').flatMap(x=>{
   const live=records(c).find(r=>r.id===x.id)
   return !live||!live.checked||live.time!==x.time||live.time>time||x.original!==live.text||live.kind!==x.title?[display(x.time)+' 的'+x.title+'已变更或超时，请从引用区撤回旧内容。']:[]
 })
}
export function checkArchive(c,ids,dt){
 if(c.person!==undefined&&!/^[a-f0-9-]{36}$/i.test(c.person))return false
 if(!Array.isArray(c.labs)||!c.labs.every(l=>l&&(l.images===undefined||Array.isArray(l.images)&&l.images.every(x=>{
   if(!x||typeof x.id!=='string'||!/^[a-f0-9-]{36}$/i.test(x.id)||ids.has(x.id)||x.photo!==true||typeof x.jpeg!=='string'||x.jpeg.length>=4500000||!/^data:image\/jpeg;base64,\/9j\/[a-z0-9+/=]+$/i.test(x.jpeg))return false
   ids.add(x.id);return true
 }))))return false
 if(c.materials===undefined)return true
 return Array.isArray(c.materials)&&c.materials.every(x=>{
   if(!x||typeof x.id!=='string'||!/^[a-f0-9-]{36}$/i.test(x.id)||ids.has(x.id))return false
   ids.add(x.id)
   return dt(x.time)&&x.time.slice(0,10)>=c.start&&(!c.end||x.time.slice(0,10)<=c.end)&&kinds.includes(x.kind)&&typeof x.text==='string'&&x.text.length<=30000&&typeof x.checked==='boolean'&&typeof x.photo==='boolean'&&(!x.photo?x.jpeg===undefined:typeof x.jpeg==='string'&&x.jpeg.length<4500000&&/^data:image\/jpeg;base64,\/9j\/[a-z0-9+/=]+$/i.test(x.jpeg))
 })
}
export const csvValue=x=>'"'+(/^\s*[=+\-@\t\r]/.test(x)?"'":'')+x.replaceAll('"','""')+'"'
export function table(items){
 return [['资料序号','时间','类别','核对内容'],...items.map((x,i)=>[String(i+1),display(x.time),x.kind,x.text])].map(row=>row.map(csvValue).join(',')).join('\r\n')
}
export const cleanOCR=t=>t.split(/\r?\n/).map(line=>line.trim().replace(/([\u3400-\u9fff])\s+(?=[\u3400-\u9fff])/g,'$1')).filter(Boolean).join('\n')
export function speechResults(event){
 let final='',pending=''
 for(let i=event.resultIndex;i<event.results.length;i++){
   const result=event.results[i]
   if(result.isFinal)final+=result[0].transcript
   else pending+=result[0].transcript
 }
 return {final,pending}
}

export function comparePasses(text,other,cropped){
 const nums=s=>(s.match(/[<>≤≥]?[+-]?\d+(?:[.,]\d+)?/g)||[])
 const a=text.split(/\n/).filter(x=>x.trim()),b=other.split(/\n/).filter(x=>x.trim())
 const rows=[]
 for(let i=0;i<Math.max(a.length,b.length);i++){
   const left=nums(a[i]||''),right=nums(b[i]||'')
   const one=cropped?left[0]||'':left.join(' '),two=right.join(' ')
   if(one!==two)rows.push({i,one,two,canReplace:!!(cropped&&a.length===b.length&&one&&right.length===1&&/^\d+(?:\.\d+)?$/.test(two))})
 }
 return rows
}
export function deviceTags(text){
 const keys=/\b(FiO2|SpO2|PEEP|IPAP|EPAP|PIP|Ppeak|Pplat|Pmean|PS|VT|Vte|Vti|MV|VE|RR|HR|PR|MAP|NIBP|ABP|EtCO2|CVP|Temp|ECG)\b|心率|血压|呼吸频率|氧饱和度|潮气量|呼气末正压|吸入氧浓度|分钟通气量|温度/gi
 const s=text.replace(/₂/g,'2').replace(/(?<=[A-Za-z])(?=\d{2,})/g,' ')
 return [...new Set(s.match(keys)||[])].slice(0,18)
}
