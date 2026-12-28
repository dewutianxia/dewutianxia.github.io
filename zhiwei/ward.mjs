import {display,stamp,available} from './core.mjs?v=7'
import {order,block,groups} from './icu.mjs?v=7'

export const labels=['一','二','三','四','五','六','七','八']
export const modes={4:'主任医师查房',3:'主治医师查房',2:'日常病程',9:'会诊病情简介'}
export const rounding=t=>t===3||t===4
export const keys=['before','doctor','current','added','revised','body','purpose','prior']
export const blank=()=>({version:1,before:'',doctor:'',current:'',added:'',revised:'',body:'',purpose:'',confirm:false,closing:false,prior:'',links:[]})
export const lines=s=>s.split(/\n+/).map(l=>l.trim().replace(/^(?:[（(]\d+[）)]|\d+[、．)）]|\d+\.(?!\d)|[①②③④⑤⑥⑦⑧⑨⑩]|[-•]\s+)\s*/,'')).filter(Boolean)
const end=s=>/[。；！？][”）)]?$/.test(s)?s:s+'。'
function numbered(v,sentence=false){
 return lines(v).map((s,i)=>(i+1)+'. '+(sentence?end(s):s)).join('\n')
}
export function layout(type,f){
 const parts=[]
 const add=(k,v)=>{if(v&&v.trim())parts.push({k,v})}
 add('原有前文',f.before)
 if(rounding(type)){
   const blocks=[]
   if(f.current.trim())blocks.push(['结合患者病史、症状、体征及辅助检查，目前考虑诊断',numbered(f.current)])
   if(f.added.trim())blocks.push(['补充诊断',numbered(f.added)])
   if(f.revised.trim())blocks.push(['修正诊断',numbered(f.revised,true)])
   if(f.body.trim())blocks.push(['病情分析及诊疗意见',numbered(f.body,true)])
   const intro=f.confirm?(f.doctor.trim()+(type===4?'主任医师':'主治医师')+'查看患者后指示：'):''
   if(intro&&blocks.length)add('查房引语',intro)
   blocks.filter(([,v])=>v).forEach(([label,v],i)=>add(label,labels[i]+'、'+label+'：\n'+v))
   if(f.closing&&f.confirm&&f.body.trim())add('结语','遵嘱，继观。')
 }else{
   const text=lines(f.body).map(end).join('\n')
   if(type===9){
     add('病情简介',text)
     if(f.current.trim())add('目前考虑诊断','目前考虑诊断：\n'+numbered(f.current))
     if(f.purpose.trim())add('会诊目的','会诊目的：'+end(f.purpose.trim()))
   }else add('病程正文',text)
 }
 const suffix=parts.filter(x=>x.k!=='原有前文').map(x=>x.v).join('\n')
 return {parts,suffix,full:parts.map(x=>x.v).join('\n')}
}
export function choices(c,when){
 const labs=available(c,when).visible.filter(x=>x.time<=stamp()).map(l=>({id:l.id,time:l.time,kind:'lab',title:l.title,text:display(l.time)+' '+l.title+' '+l.text}))
 const records=order(c).filter(x=>x.time<=when&&x.time<=stamp()).map(r=>{
   const data=groups.filter(([k])=>!['评估与计划','风险与预案'].includes(k)).map(([k])=>block(r,k)).filter(Boolean)
   return {id:r.id,kind:'shift',time:r.time,title:r.shift+'观察',text:display(r.time)+' '+data.join('；')}
 }).filter(x=>x.text.trim().length>16)
 return [...labs,...records].sort((a,b)=>b.time.localeCompare(a.time))
}
export function warnings(c,f,when){
 const pool=choices(c,when)
 return f.links.flatMap(x=>{
   const live=pool.find(y=>x.id===y.id&&x.kind===y.kind)
   if(!live||x.time>when)return [display(x.time)+' 的资料已移除或超出文书时间']
   if(live.time!==x.time||live.text!==x.text)return [display(x.time)+' 的资料有修改，需重新选取']
   return []
 })
}
export function valid(f){
 return !!f&&f.version===1&&keys.every(k=>typeof f[k]==='string'&&f[k].length<=60000)&&typeof f.confirm==='boolean'&&typeof f.closing==='boolean'&&Array.isArray(f.links)&&f.links.every(x=>x&&['shift','lab'].includes(x.kind)&&typeof x.id==='string'&&/^[a-f0-9-]{36}$/i.test(x.id)&&typeof x.text==='string'&&typeof x.time==='string'&&/^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(x.time))
}
export function sample(t){
 const f=blank()
 if(rounding(t))return {...f,before:'今日查房，患者诉气促较前减轻，仍有咳嗽、咳痰。查体：双肺可闻及少许湿啰音。',added:'低钾血症',revised:'结合已回报的胸部影像，上级医师将“肺部感染待查”修正为“肺炎”',body:'患者气促较前减轻，仍有咳嗽、咳痰。胸部影像示肺部炎性改变，痰培养结果待回报。上级医师意见为继续原有治疗，留意培养结果。\n复查血钾 3.2 mmol/L，较前下降。上级医师要求核对出入量，复查电解质。',confirm:true,closing:true}
 if(t===9)return {...f,body:'患者因“气促伴咳嗽 3 天”入院。入院查体双肺可闻及湿啰音，胸部影像示肺部炎性改变。\n入院后予呼吸支持，气促较前减轻，仍有咳痰。痰培养结果待回报。',current:'肺部感染',purpose:'请协助评估目前呼吸支持方案'}
 return {...f,body:'今日查房，患者气促较前减轻，仍有咳嗽、咳痰。查体双肺可闻及少许湿啰音。\n痰培养结果待回报。按既定计划继续观察呼吸情况。'}
}
