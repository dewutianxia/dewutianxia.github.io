import {stamp,display,uid,sections} from './core.mjs?v=8'
export const groups=[
 ['重点问题',[['issues','当前主要问题与背景','memo'],['allergy','过敏与重要限制','memo']]],
 ['本班变化',[['events','时间、事件、处理及复评','memo']]],
 ['生命体征',[['temp','T','℃'],['hr','HR','次/min'],['sys','收缩压','mmHg'],['dia','舒张压','mmHg'],['map','MAP','mmHg'],['rr','RR','次/min'],['spo','SpO₂','%'],['exam','查体、意识及瞳孔','memo']]],
 ['呼吸支持',[['airway','气道与支持方式',['自主呼吸','鼻导管','面罩','高流量','无创通气','气管插管','气管切开','其他']],['mode','通气模式','text'],['fio','FiO₂','%'],['peep','PEEP','cmH₂O'],['vt','潮气量','mL'],['flow','氧流量','L/min'],['pressure','峰压 / 平台压、PS、其他参数及时间','memo']]],
 ['循环与灌注',[['pressors','血管活性药、泵速、单位与调整时间','memo'],['perfusion','心律、末梢灌注及其他支持','memo']]],
 ['血气与电解质',[['gasTime','采样时间','datetime-local'],['source','标本',['动脉','静脉','其他']],['ph','pH','数值'],['po','PO₂','mmHg'],['pco','PCO₂','mmHg'],['hco','HCO₃⁻','mmol/L'],['lac','乳酸','mmol/L'],['k','K⁺','mmol/L'],['na','Na⁺','mmol/L'],['otherGas','其他结果与单位、采样时吸氧条件','memo']]],
 ['肾脏与出入量',[['from','统计起点（截至本条记录时间）','datetime-local'],['inVol','总入量','mL'],['outVol','总出量','mL'],['urine','其中尿量','mL'],['drain','其中引流量','mL'],['renal','肾功能、CRRT 模式与超滤记录','memo']]],
 ['神经与镇痛镇静',[['gcs','GCS 及分项','text'],['rass','RASS','text'],['pain','疼痛、谵妄评估、镇痛镇静用药','memo']]],
 ['感染与抗菌药',[['infection','感染灶、标本、培养与药敏','memo'],['abx','抗菌药、剂量、起止时间与调整依据','memo']]],
 ['营养与代谢',[['nutrition','喂养方式、耐受、血糖与代谢','memo']]],
 ['管路与皮肤',[['devices','导管部位、置入时间、在位情况','memo'],['skin','皮肤、活动与其他护理记录','memo']]],
 ['中医四诊',[['tcm','舌脉、证候与已记录的中医处理','memo']]],
 ['评估与计划',[['plan','已记录的评估、查房意见与计划','memo']]],
 ['风险与预案',[['risk','重点观察事项、已有预案与交接确认','memo']]]
]
const definitions=new Map(groups.flatMap(([,list])=>list.map(x=>[x[0],x])))
const keyRx=/^[a-f0-9-]{36}$/i
export const order=c=>[...(c.icu||[])].sort((a,b)=>b.time.localeCompare(a.time))
export const current=c=>order(c)[0]
export function openItems(c,cutoff){
 return order(c).filter(r=>!cutoff||r.time<=cutoff).flatMap(r=>r.tasks.filter(t=>!t.doneAt||cutoff&&t.doneAt>cutoff).map(t=>({...t,time:r.time,rid:r.id})))
}
function validTime(x){
 if(typeof x!=='string'||!/^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(x))return false
 const d=new Date(x+'Z')
 return !isNaN(+d)&&d.toISOString().slice(0,16)===x
}
export function problem(r,c){
 if(!validTime(r.time)||r.time.slice(0,10)<(c.icuStart||c.start)||r.time>stamp()||c.end&&r.time.slice(0,10)>c.end)return '记录时间需在入科后，不能晚于现在或出院日期'
 if(!['白班','夜班','交班','随记'].includes(r.shift))return '请选择班次'
 if(!r.v||typeof r.v!=='object'||Array.isArray(r.v)||!Array.isArray(r.tasks))return '记录格式有误'
 const v=r.v
 if(!Object.keys(v).length&&!r.tasks.length)return '请至少填写一项记录或交班任务'
 for(const [k,val] of Object.entries(v)){
   if(!definitions.has(k)||typeof val!=='string'||!val.trim()||val.length>1500)return '请检查记录字段'
   const [,label,unit]=definitions.get(k)
   if(Array.isArray(unit)){if(!unit.includes(val))return '请核对'+label;continue}
   if(unit==='memo'||unit==='text')continue
   if(unit==='datetime-local'){
     if(!validTime(val)||val>r.time||val.slice(0,10)<c.start)return '请核对'+label+'，须在本次住院内且不晚于记录时间'
   }else if(!/^\d{1,7}(?:\.\d{1,4})?$/.test(val)||unit==='%'&&Number(val)>100)return '请核对'+label+'的数值和单位'
 }
 if((v.inVol||v.outVol||v.urine||v.drain)&&(!v.from||v.from>=r.time))return '请填出入量统计起点，须早于记录时间'
 if(v.outVol&&Math.round((Number(v.urine||0)+Number(v.drain||0))*10000)>Math.round(Number(v.outVol)*10000))return '尿量和引流量之和超过总出量，请核对同一时段数据'
 if(['ph','po','pco','hco','lac','k','na'].some(k=>v[k])&&(!v.gasTime||!v.source))return '请补充血气采样时间和标本类型'
 if(r.tasks.length>40||r.tasks.some(t=>typeof t?.text!=='string'||!t.text.trim()||t.text.length>360||typeof t.doneAt!=='string'||t.doneAt&&(!validTime(t.doneAt)||t.doneAt<r.time)))return '请核对交班任务，最多 40 项，每项 360 字。完成时间不能早于记录'
 return ''
}
export function compatible(c,ids){
 if(c.icuStart&&(!/^\d{4}-\d\d-\d\d$/.test(c.icuStart)||!validTime(c.icuStart+'T00:00')||c.icuStart<c.start||c.end&&c.icuStart>c.end))return false
 if(c.icu===undefined)return true
 const unique=id=>typeof id==='string'&&keyRx.test(id)&&!ids.has(id)&&!!ids.add(id)
 return Array.isArray(c.icu)&&new Set(c.icu.map(r=>r?.time)).size===c.icu.length&&c.icu.every(r=>r&&unique(r.id)&&!problem(r,c)&&r.tasks.every(t=>unique(t.id)))
}
export function balance(v){
 if(!v.inVol||!v.outVol||!v.from)return ''
 const net=(Math.round(+v.inVol*10000)-Math.round(+v.outVol*10000))/10000
 return (net>0?'+':'')+net+' mL'
}
export function block(r,name){
 const fields=groups.find(g=>g[0]===name)?.[1]||[]
 const entries=[]
 for(const [k,label,unit] of fields){
   const val=r.v[k]
   if(!val)continue
   const u=Array.isArray(unit)||['memo','text','datetime-local','数值'].includes(unit)?'':unit==='%'?'%':' '+unit
   const brief={from:'统计时段',issues:'主要问题',allergy:'过敏与限制',pressure:'通气参数',pressors:'血管活性药',perfusion:'灌注与支持',exam:'查体',otherGas:'补充结果',renal:'肾功能与支持',devices:'管路',skin:'皮肤与活动',pain:'疼痛及镇静',infection:'感染',abx:'抗菌药',airway:'气道'}
   entries.push((unit==='memo'&&fields.length===1?'':(brief[k]||label)+' ')+(k==='from'?display(val)+' 至 '+display(r.time):unit==='datetime-local'?display(val):val)+u)
 }
 if(name==='肾脏与出入量'&&balance(r.v))entries.push('净平衡 '+balance(r.v))
 return entries.join('；')
}
export function during(c,r,hours){
 if(!hours)return [r]
 const end=Date.parse(r.time+'Z'),start=end-hours*3600000
 return order(c).filter(x=>x.time<=r.time&&Date.parse(x.time+'Z')>start).reverse()
}
export function draft(c,r,type,hours=0){
 const rows=during(c,r,hours)
 const parts=[]
 const todo=openItems(c).map(t=>display(t.time)+'　'+t.text)
 for(const k of sections[type]){
   let v
   if(k==='交班事项')v=todo.join('\n')
   else if(rows.length===1){
     v=block(r,k)
     if(k==='本班变化')v=[display(r.time)+' '+r.shift+'记录',v].filter(Boolean).join('\n')
   }else{
     v=rows.map(x=>{
       const line=block(x,k)
       if(!line&&k!=='本班变化')return ''
       return display(x.time)+' '+x.shift+'　'+(line||'见分项记录')
     }).filter(Boolean).join('\n')
   }
   if(v)parts.push({k,v})
 }
 return {id:uid(),time:stamp(),type,parts,pending:[],input:'',done:false,refs:[],icuRef:r.id,shiftRefs:[...new Set([...rows.map(x=>x.id),...openItems(c).map(t=>t.rid)])]}
}
export function taskList(raw,previous=[]){
 const used=new Set()
 return raw.split(/\r?\n/).map(s=>s.trim()).filter(Boolean).map(text=>{
   const old=previous.find(t=>t.text===text&&!used.has(t.id))
   if(old){used.add(old.id);return {...old}}
   return {id:uid(),text,doneAt:''}
 })
}
export function icuExample(){
 const ago=h=>stamp(new Date(Date.now()-h*3600000))
 const base=(h,shift,v,tasks)=>({id:uid(),time:ago(h),shift,v,tasks:taskList(tasks)})
 const a=base(9,'白班',{issues:'模拟术后观察 · 呼吸支持',events:'本班完成床旁评估。',airway:'气管插管',mode:'PSV',fio:'45',peep:'6',hr:'96',rr:'20',map:'76',spo:'96',temp:'37.5',gasTime:ago(10),source:'动脉',ph:'7.38',po:'88',pco:'39',lac:'2.1',from:ago(17),inVol:'1120',outVol:'890',urine:'810',drain:'80',devices:'中心静脉导管、引流管在位。'},'核对标本送检时间')
 const b=base(1,'交班',{issues:'模拟术后观察 · 呼吸支持',events:'本班已记录呼吸支持参数变化。',airway:'气管插管',mode:'PSV',fio:'40',peep:'6',vt:'420',hr:'88',rr:'18',map:'79',spo:'97',temp:'37.2',gasTime:ago(2),source:'动脉',ph:'7.40',po:'94',pco:'38',lac:'1.7',from:ago(9),inVol:'1040',outVol:'980',urine:'910',drain:'70',rass:'−1',devices:'引流管在位，已复核固定情况。',infection:'培养结果待回报。',skin:'本班皮肤观察已记录。'},'交接待回报的培养结果\n复核出入量统计时段')
 a.tasks[0].doneAt=ago(3)
 return {id:uid(),name:'重症演练',tag:'术后观察 · 呼吸支持',bed:'01',start:ago(72).slice(0,10),icuStart:ago(48).slice(0,10),end:'',notes:[],labs:[],demo:true,icu:[a,b]}
}
