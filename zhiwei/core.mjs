export const types=['入院记录','首次病程记录','日常病程记录','主治医师查房记录','主任医师查房记录','出院记录','交班记录','ICU 日常病程','ICU 交班记录','病情简介','主治医师首次查房记录','接班记录','转出记录','转入记录','抢救记录','阶段小结','有创诊疗操作记录','死亡记录','申请会诊记录']
const exam=['体格及专科检查','中医四诊','辅助检查']
const dx=['中医病名','证候诊断','西医诊断']
const plans=['治法与方药','西医诊疗计划']
const course=['病情变化',...exam,'重症支持及出入量','病情分析及辨证变化','诊断修正情况']
const rounds=[...course,'查房医师','查房意见',...plans]
const icuFields=['重点问题','本班变化','生命体征','呼吸支持','循环与灌注','血气与电解质','肾脏与出入量','神经与镇痛镇静','感染与抗菌药','营养与代谢','管路与皮肤','中医四诊','辅助检查','评估与计划','交班事项','风险与预案']
export const sections=[
 ['主诉','现病史','既往史及过敏史','个人史、婚育史及家族史',...exam,...dx],
 ['病例特点',...exam,...dx,'中医辨病辨证依据','西医诊断依据','中西医鉴别诊断',...plans],
 [...course,...plans],rounds,rounds,
 ['入院情况','入院诊断','诊疗经过','辅助检查','出院情况','出院诊断','出院医嘱'],
 ['目前情况','诊疗经过',...exam,'重症支持及出入量','交班事项'],icuFields,icuFields,['入院情况','入院查体','主要辅助检查','住院诊疗经过','目前考虑诊断','会诊目的'],
 ['补充病史及体征','病情分析','拟诊讨论','诊疗计划'],['目前情况','接班诊疗计划'],['转科目的及注意事项'],['转入诊疗计划'],['抢救起止时间','抢救经过'],['诊疗经过','目前诊断','诊疗计划'],['操作名称及时间','操作经过','术后事项'],['死亡时间','诊疗经过','死亡原因','死亡诊断'],['目前情况','申请理由及目的']
]
export const uid=()=>crypto.randomUUID()
export function stamp(d=new Date()){return new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,16)}
export function dayNum(date,then){return Math.round((Date.parse(date.slice(0,10))-Date.parse(then))/86400000)+1}
export function display(t){return t.replace('T',' ')}
const unit='(?:[×xX*]?10(?:\\^?\\d+|[⁰¹²³⁴⁵⁶⁷⁸⁹]+)\\/L|[a-zA-Zμµ%％]+(?:/[a-zA-Zμµ]+)?)'
const range='[+-]?\\d+(?:\\.\\d+)?\\s*[-~～—–]\\s*[+-]?\\d+(?:\\.\\d+)?'
const pattern=new RegExp('^(.+?)\\s+([<>≤≥]?[+-]?\\d+(?:\\.\\d+)?)\\s*([↑↓HL]?)\\s+(?:('+unit+')\\s+)?('+range+')(?:\\s+('+unit+'))?\\s*([↑↓HL]?)$')
export function formatLab(raw,brief){
 const untouched=[]
 const rows=raw.split(/\r?\n/).filter(x=>x.trim()).map((line,i)=>{
   if(!brief)return line
   const m=line.trim().replace(/\s+/g,' ').match(pattern)
   if(!m||!!m[4]===!!m[6]||m[3]&&m[7]||/^[HL]$/.test(m[4]||m[6])){untouched.push(i+1);return line}
   return [m[1],m[2],m[3]||m[7],m[4]||m[6]].filter(Boolean).join(' ')
 })
 return {text:brief?rows.join('；'):raw.trim(),untouched}
}
export function labKey(l){return l.time+'|'+l.raw.replace(/\s/g,'')}
export function available(c,time){
 const visible=[],later=[],seen=new Set()
 for(const lab of [...c.labs].sort((a,b)=>a.time.localeCompare(b.time))){
   if(!lab.time||lab.time>time){later.push(lab);continue}
   if(!seen.has(labKey(lab)))visible.push(lab)
   seen.add(labKey(lab))
 }
 return {visible,later}
}
export function labText(labs){return labs.map(l=>display(l.time)+' '+l.title+'　'+l.text).join('\n')}
const aliases={'舌脉':'中医四诊','舌象':'中医四诊','四诊':'中医四诊','体查':'体格及专科检查','查体':'体格及专科检查','主任意见':'查房意见','过敏史':'既往史及过敏史','既往史':'既往史及过敏史','中医诊断':'中医病名','诊疗计划':'西医诊疗计划','病情分析':'病情分析及辨证变化','证型':'证候诊断','交班':'交班事项','医嘱':'出院医嘱'}
export function compose(type,input){
 const labels=sections[type],parts=[],pending=[]
 function add(k,s){
   s=s.trim()
   if(!s)return
   const existing=parts.find(p=>p.k===k)
   if(existing)existing.v+= (/[。！？；]$/.test(existing.v)?'':'。')+s
   else parts.push({k,v:s})
 }
 const allKeys=[...new Set([...labels,...Object.keys(aliases)])].sort((a,b)=>b.length-a.length)
 let current=''
 for(const s0 of input.split(/(?<=[。；！？])|[\n\r]+/u)){
   let s=s0.trim()
   if(!s)continue
   const fix=s.match(/^(.{1,28}?)(?:改成|更正为|改为)(.+?)[。；]?$/)
   if(fix){
     const hits=parts.filter(p=>p.v.includes(fix[1]))
     if(hits.length===1&&hits[0].v.split(fix[1]).length===2)hits[0].v=hits[0].v.replace(fix[1],()=>fix[2])
     else pending.push(s)
     continue
   }
   if(/待核实|待确认|待补充|没记|未记录|尚未询问|没问|记不清|不确定|没查|未提供|[?？]/.test(s)){pending.push(s);current='';continue}
   const heading=allKeys.find(k=>s.startsWith(k+'：')||s.startsWith(k+':'))
   if(heading){
     current=labels.includes(heading)?heading:aliases[heading]
     if(!labels.includes(current))current='补充记录'
     if(labels.includes(heading))s=s.slice(heading.length+1)
   }
   let k=current||labels[0]
   if(!heading){
     if(/^(?:主任|上级医师|主治医师|查房医师|上级医生|主任医师)(?:查房|要求|指示|建议|认为|嘱|意见)/.test(s))k='查房意见'
     else if(/^(?:舌[质苔色体淡红绛暗胖尖边]|苔[白黄薄厚腻灰]|脉[象浮沉弦细滑数弱缓]|舌脉)/.test(s))k='中医四诊'
     else if(/^(?:入院后|患者于|现病史)/.test(s)&&type===0)k='现病史'
     else if(/^(?:今日|今天|今晨|昨夜|目前)/.test(s)&&type>=2&&type<=4)k='病情变化'
   }
   if(type>=7&&!labels.includes(k))k="补充记录"
   add(k,s)
 }
 return {parts,pending:[...new Set(pending)]}
}
export function missing(doc){
 if(doc.type>=7)return [...new Set(doc.pending||[])]
 const has=k=>doc.parts.some(p=>p.k===k&&p.v.trim())
 const s=doc.parts.filter(p=>p.k==='中医四诊').map(p=>p.v).join('')
 return [...new Set([...(doc.pending||[]),...(!/[舌苔]/.test(s)&&doc.type!==5?['舌象未单列']:[]),...(!s.includes('脉')&&doc.type!==5&&!doc.pending.some(p=>p.includes('脉'))?['脉象未单列']:[]), ...([3,4].includes(doc.type)&&!has('查房意见')?['查房意见未提供']:[])])]
}
export function noteText(n){if(n.ward||n.cn)return n.parts.map(p=>p.v).filter(Boolean).join('\n');return n.parts.filter(p=>p.v.trim()).map(p=>p.k+'：'+p.v.trim()).join('\n')}
export function full(n){return display(n.time)+'　'+types[n.type]+'\n'+noteText(n)}
export function examples(){
 const now=new Date(),start=new Date(now)
 start.setDate(start.getDate()-2)
 const day=stamp().slice(0,10)
 const make=(name,bed,tag)=>({id:uid(),demo:true,name,bed,tag,start:stamp(start).slice(0,10),end:'',notes:[],labs:[]})
 const a=make('模拟甲','03','气促 · 查房观察'),b=make('模拟乙','08','睡眠变化')
 const x={id:uid(),title:'血常规',time:day+'T08:00',raw:'白细胞 12.30 ↑ 3.5–9.5 10^9/L',text:'白细胞 12.30 ↑ 10^9/L'}
 a.labs.push(x,{id:uid(),time:day+'T14:00',title:'血常规',raw:'白细胞 9.80 10^9/L',text:'白细胞 9.80 10^9/L'})
 const input='今天气促较前减轻。舌淡，苔白。主任要求明天复查血常规。脉象还没记。苔白改成苔白腻。'
 const d={id:uid(),type:4,time:day+'T10:00',input,...compose(4,input),done:false,refs:[x.id]}
 d.parts.splice(2,0,{k:'辅助检查',v:labText([x])})
 a.notes.push(d)
 b.notes.push({id:uid(),type:2,time:day+'T09:00',input:'昨夜睡眠较前好转。',...compose(2,'昨夜睡眠较前好转。'),refs:[],done:true})
 return [a,b]
}
