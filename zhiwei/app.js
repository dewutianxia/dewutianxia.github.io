import * as collect from './capture.mjs?v=8'
import * as exchange from './exchange.mjs?v=8'
import * as clinical from './clinical.mjs?v=8'
import * as ward from './ward.mjs?v=8'
import * as icu from './icu.mjs?v=8'
import * as account from './account.mjs?v=8'
import {numericView} from './verify.mjs'

import {uid,stamp,dayNum,display,types,sections,compose,formatLab,missing,noteText,full,labText,available,labKey,examples} from './core.mjs?v=8'
import * as vault from './storage.mjs?v=8'
const $=id=>document.getElementById(id)
const esc=x=>String(x??'').replace(/[<>&'"]/g,ch=>({'<':'&lt;','>':'&gt;','&':'&amp;',"'":'&#39;','"':'&quot;'}[ch]))
const icons={
 moon:'M21 13A9 9 0 1 1 11 3a7 7 0 0 0 10 10Z',sun:'M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0',
 eye:'M3 3l18 18M9 5.5c5-1.5 10 1.5 13 6.5a15 15 0 0 1-3 4M6 6.5A15 15 0 0 0 2 12c3 5 9 9 15 6M10 10a3 3 0 0 0 4 4',
 folder:'M2.5 6a2 2 0 0 1 2-2h5l2.5 3h7.5a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-15a2 2 0 0 1-2-2Z M3 10h18',
 check:'M7 3h10a2 2 0 0 1 2 2v15H5V5a2 2 0 0 1 2-2Z M9 3v3h6V3 M8.5 13l2.5 2.5 4.5-5',
 archive:'M3 4h18v5H3zM5 9v11h14V9m-9 4h4',settings:'M4 7h7m5 0h4M4 17h3m5 0h8M16 7a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0M12 17a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0',
 plus:'M12 4v16M4 12h16', search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0Zm-2 5 6 6',
 doc:'M5 3h10l4 4v14H5zM14 3v5h5M9 12h6m-6 4h5',pen:'M15 5l4 4m-16 12 4-1L21 6l-3-3L4 17zM13 21h8',
 lab:'M8 3h8M10 3v7l-6 9a1.5 1.5 0 0 0 1.4 2h13.2a1.5 1.5 0 0 0 1.4-2l-6-9V3M8 14h8',
 close:'M6 6l12 12M6 18 18 6',back:'M15 5l-7 7 7 7',camera:'M3 7h4l2-3h6l2 3h4v13H3zM16 13a4 4 0 1 1-8 0 4 4 0 0 1 8 0',
 mic:'M9 6a3 3 0 0 1 6 0v6a3 3 0 0 1-6 0ZM5 11v1a7 7 0 0 0 14 0v-1m-7 8v3',
 copy:'M8 8h12v13H8z M4 16V3h11',down:'M12 3v13m-5-5 5 5 5-5M4 17v4h16v-4',
 lock:'M5 10h14v11H5zM8 10V7a4 4 0 1 1 8 0v3M12 14v3',more:'M5 12h.1m6.9 0h.1m6.9 0h.1'
}
function icon(k){return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="'+(k==='more'?3.6:1.8)+'" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[k]+'"/></svg>'}
const btn=(a,t,i='',cls='',id='')=>'<button type="button" data-a="'+a+'" class="'+cls+'" '+(id?'id="'+id+'"':'')+'>'+(i?icon(i):'')+t+'</button>'
const tag=(s,cls='')=>'<span class="badge '+cls+'">'+esc(s)+'</span>'
const field=(l,id,v='',t='text',attr='')=>'<label>'+l+'<input autocomplete="off" type="'+t+'" id="'+id+'" value="'+esc(v)+'" '+attr+'></label>'
const area=(id,v,ph,rows=4)=>'<textarea id="'+id+'" aria-label="'+esc(ph)+'" autocomplete="off" spellcheck="false" rows="'+rows+'" placeholder="'+esc(ph)+'">'+esc(v)+'</textarea>'
const empty=(s,act='')=>'<div class="empty">'+icon('folder')+'<p>'+s+'</p>'+act+'</div>'
let closing=false,todoOnly=false
let cases=[],page='home',selected='',filter='all',query='',detail=false,volatile=false,ready=false,tm,cleanup,dirty=false,saved=Promise.resolve()
const sheet=$('sheet'),app=$('app'),dialog=$('question'),small=matchMedia('(max-width:830px)')
function toast(text){
 const el=$('toast')
 clearTimeout(tm)
 el.textContent=text
 if(el.showPopover){el.setAttribute('popover','manual');if(!el.matches(':popover-open'))el.showPopover()}
 tm=setTimeout(()=>{if(el.hidePopover&&el.matches(':popover-open'))el.hidePopover();el.textContent=''},2900)
}
function ask(title,desc,yes='确定',no='取消'){
 return new Promise(ok=>{
  dialog.innerHTML='<h2 id="prompt">'+esc(title)+'</h2><p>'+esc(desc)+'</p><div class="tools">'+btn('no',no,'','','no')+btn('yes',yes,'','primary','yes')+'</div>'
  dialog.returnValue=''
  dialog.onclose=()=>ok(dialog.returnValue==='yes')
  $('yes').onclick=()=>dialog.close('yes');$('no').onclick=()=>dialog.close('no');dialog.showModal()
 })
}
async function copy(text,button){
 if(!text.trim())return toast('暂无可复制的正文')
 try{
   await navigator.clipboard.writeText(text)
   if(button?.isConnected){button.dataset.previous??=button.innerHTML;button.textContent='已复制'}
   toast('已复制，请核对粘贴结果')
 }catch{
   dialog.innerHTML='<h2 id="prompt">请手动复制</h2>'+area('manual',text,'待复制文字',7)+btn('return','返回','','primary','return')
   $('return').onclick=()=>dialog.close();dialog.showModal();$('manual').readOnly=true;$('manual').select()
 }
}
function clearCopy(b){if(b?.dataset.previous){b.innerHTML=b.dataset.previous;delete b.dataset.previous}}
function remember(){
 if(volatile)return Promise.resolve(false)
 const snapshot=structuredClone(cases)
 saved=saved.then(()=>vault.save(snapshot)).then(()=>true).catch(e=>{
   $('warning').textContent='保存未成功。'+(e.message.includes('另一个页面')?e.message:'请保留此页并立即导出备份。')
   return false
 })
 return saved
}
async function changed(msg){
 const ok=await remember()
 if(ok)for(const c of cases)for(const x of collect.media(c))delete x.jpeg
 render()
 toast(ok?msg:volatile?'仅本次打开有效':'未写入本机，请导出备份')
}
function open(title,inner,foot='',subtitle=''){
 cleanup?.();cleanup=null;dirty=false
 sheet.innerHTML='<div class="top row"><div class="fill"><h2 id="heading">'+esc(title)+'</h2>'+(subtitle?'<div class="meta">'+esc(subtitle)+'</div>':'')+'</div><button class="plain square" id="exit" aria-label="关闭">'+icon('close')+'</button></div><div class="content" id="bodyBox"><div class="stack">'+inner+'</div></div>'+(foot?'<div class="bottom tools">'+foot+'</div>':'')
 if(!sheet.open){history.pushState({dialog:true,fromList:!detail},'');sheet.showModal()}
 $('exit').onclick=()=>cancel()
 sheet.oninput=()=>{dirty=true}
 $('bodyBox').scrollTop=0
}
function close(pop=true){
 cleanup?.();cleanup=null;dirty=false;sheet.close();sheet.replaceChildren()
 if(pop&&history.state?.dialog){
   if(detail&&history.state?.fromList){history.replaceState({detail:true},'');return}
   closing=true;history.back()
 }
}
async function cancel(pop=true){
 if(dirty&&!await ask('放弃这次修改？','尚未保存的编辑将丢失。','放弃修改','继续编辑')){
   if(!pop)history.pushState({dialog:true},'')
   return
 }
 close(pop)
}
sheet.oncancel=e=>{e.preventDefault();cancel()}
window.addEventListener('beforeunload',e=>{if(dirty&&(sheet.open||dialog.open)){e.preventDefault();e.returnValue=''}})
window.onpopstate=()=>{if(closing){closing=false;return}if(dialog.open){dialog.close();if(sheet.open)history.pushState({dialog:true},'');return}if(sheet.open)cancel(false);else if(detail){detail=false;render()}}
function setTheme(on){document.documentElement.classList.toggle('dark',on);$('theme').innerHTML=icon(on?'sun':'moon');$('theme').title=on?'日间模式':'夜间模式';$('theme').setAttribute('aria-label',$('theme').title)}
setTheme(matchMedia('(prefers-color-scheme: dark)').matches)
try{const mode=localStorage.getItem('zw-theme');if(mode)setTheme(mode==='dark')}catch{}
$('theme').onclick=()=>{setTheme(!document.documentElement.classList.contains('dark'));try{localStorage.setItem('zw-theme',document.documentElement.classList.contains('dark')?'dark':'light')}catch{}}
$('hide').innerHTML=icon('eye')
function shield(){if(!$('shield').open)$('shield').showModal()}
$('hide').onclick=shield;$('show').onclick=()=>$('shield').close()
$('shield').oncancel=e=>e.preventDefault()
let hiddenAt=0
document.addEventListener('visibilitychange',()=>{if(document.hidden)hiddenAt=Date.now();else if(hiddenAt&&Date.now()-hiddenAt>120000)shield()})
function titleOf(c){return (c.bed?c.bed+' 床 · ':'')+c.name}
function day(c){const n=dayNum(c.end||stamp(),c.start);return c.end?'住院 '+n+' 天':'住院第 '+n+' 天'}
const pendingCount=c=>c.notes.filter(n=>!n.done).length
const byTime=(a,b)=>b.time.localeCompare(a.time)
const icuRows=icu.order
const icuDate=s=>display(s).slice(5)
const icuStats=[['map','MAP','mmHg'],['spo','SpO₂','%'],['fio','FiO₂','%'],['lac','乳酸','mmol/L']]
function icuMini(c){
 const r=icu.current(c),num=icu.openItems(c).length
 if(!r)return ''
 const v=r.v
 return '<button class="icuMini" data-a="select"><span class="row"><small>'+esc(icuDate(r.time))+' · '+esc(r.shift)+'</small>'+(num?tag(num+' 待交接','amber'):'')+'</span>'+
 '<span class="icuChips">'+[v.airway,v.mode,v.fio?'FiO₂ '+v.fio+'%':'',v.peep?'PEEP '+v.peep:'',v.pressors?'有泵速记录':'',v.renal?'肾脏记录':''].filter(Boolean).map(s=>'<span>'+esc(s)+'</span>').join('')+'</span>'+
 '<span class="icuVitals">'+[['HR',v.hr],['MAP',v.map],['SpO₂',v.spo?v.spo+'%':''],['净平衡',icu.balance(v)]].map(([k,v])=>'<span><small>'+k+'</small><strong>'+esc(v||'—')+'</strong></span>').join('')+'</span></button>'
}
const icuAction=(action,caption,id,cls='')=>'<button class="'+cls+'" data-a="'+action+'" data-id="'+esc(id)+'">'+caption+'</button>'
function icuSummary(c){
 const r=icu.current(c),tasks=icu.openItems(c),rows=icuRows(c),v=r?.v||{}
 if(!r)return c.end?'':'<div class="icuStart">点“记一班”录入首次 ICU 观察，逐班查看变化和交接事项。</div>'
 const keypoints=[['重点问题',v.issues],['过敏与限制',v.allergy],['本班变化',v.events],['循环支持',v.pressors],['风险与预案',v.risk]].filter(x=>x[1])
 return '<section class="icuSummary"><div class="row"><h3>最近一班</h3>'+icuAction('viewShift',esc(icuDate(r.time))+' · '+esc(r.shift)+' ›',r.id,'text')+'</div>'+
 (keypoints.length?'<dl>'+keypoints.map(([k,val])=>'<div><dt>'+k+'</dt><dd>'+esc(val)+'</dd></div>').join('')+'</dl>':'')+
 '<div class="icuChips">'+[v.airway,v.mode,v.fio?'FiO₂ '+v.fio+'%':'',v.peep?'PEEP '+v.peep+' cmH₂O':'',v.vt?'VT '+v.vt+' mL':''].filter(Boolean).map(s=>'<span>'+esc(s)+'</span>').join('')+'</div>'+
 '<div class="icuTrend"><div class="row"><h3>观察对照</h3><small>最近 '+Math.min(rows.length,5)+' 条 · 新到旧</small></div><div class="icuScroll"><table><thead><tr><th>记录时间</th>'+icuStats.map(([,k,u])=>'<th>'+k+'<small>'+u+'</small></th>').join('')+'<th>HR<small>次/min</small></th></tr></thead><tbody>'+
 rows.slice(0,5).map(x=>'<tr><td>'+icuAction('viewShift',esc(icuDate(x.time)),x.id,'text')+'</td>'+[...icuStats,['hr']].map(([k])=>'<td>'+esc(x.v[k]||'—')+(k==='lac'&&x.v.lac?'<small>'+esc(x.v.source)+' '+esc(icuDate(x.v.gasTime))+'</small>':'')+'</td>').join('')+'</tr>').join('')+'</tbody></table></div><small>— 表示本条未录入 · 乳酸下方为标本与采样时间</small></div>'+
 (v.from?'<div class="icuBalance"><div class="row"><b>出入量</b><small>'+esc(icuDate(v.from))+' 至 '+esc(icuDate(r.time))+'</small></div><div class="icuVitals">'+[['入量',v.inVol],['出量',v.outVol],['其中尿量',v.urine],['净平衡',icu.balance(v).replace(' mL','')]].map(([k,val])=>'<span><small>'+k+' mL</small><strong>'+esc(val||'—')+'</strong></span>').join('')+'</div></div>':'')+
 '<div class="icuTasks"><div class="row"><h3>未完成交接</h3>'+tag(tasks.length+' 项',tasks.length?'amber':'neutral')+'</div>'+
 (tasks.map(t=>'<div class="icuTask"><div class="fill">'+esc(t.text)+'<small>'+esc(icuDate(t.time))+' 录入</small></div>'+(c.end?'':icuAction('completeTask','完成',t.id,'subtle'))+'</div>').join('')||'<small>暂无未完成事项</small>')+
 '</div>'+(c.end?'':'<label class="icuRange">文书取材范围<select id="icuRange"><option value="0">最近一条记录</option>'+[8,12,24].map(h=>'<option value="'+h+'">前 '+h+' 小时 · '+icu.during(c,r,h).length+' 条</option>').join('')+'</select></label><div class="tools">'+icuAction('daily','生成 ICU 病程',r.id,'subtle')+icuAction('handoff','生成交班草稿',r.id,'primary')+'</div><small>截至最近记录时间，分时列出各条内容。另附当前所有未完成交接，不累计出入量。</small>')+'</section>'
}
function icuTimelineItem(x){
 const s=[x.v.events||x.v.issues,x.v.airway,icu.balance(x.v)?'净平衡 '+icu.balance(x.v):'',x.tasks.length?x.tasks.filter(t=>!t.doneAt).length+' / '+x.tasks.length+' 项待交接':''].filter(Boolean).join(' · ')
 return '<div class="entry"><div class="glyph">'+icon('check')+'</div><div class="fill"><button class="hit" data-a="viewShift" data-id="'+x.id+'"><span class="row"><b>ICU · '+esc(x.shift)+'记录</b><time>'+esc(x.time.slice(11))+'</time></span><span class="summary">'+esc(s||'查看观察数据')+'</span></button></div></div>'
}
function showShift(c,r){
 if(!r)return
 const readonly=!!c.end
 let html='<div class="icuRead"><h3>'+esc(display(r.time))+' · '+esc(r.shift)+'</h3>'
 for(const [k] of icu.groups){
   const text=icu.block(r,k)
   if(text)html+='<div><b>'+esc(k)+'</b><pre>'+esc(text)+'</pre></div>'
 }
 html+='</div>'
 if(r.tasks.length)html+='<div><h3>本条交接事项</h3>'+r.tasks.map(t=>'<div class="icuTask"><div class="fill">'+esc(t.text)+'<small>'+esc(t.doneAt?display(t.doneAt)+' 完成':'待交接')+'</small></div>'+(readonly?'':btn('toggle',t.doneAt?'重开':'完成','','subtle','task'+t.id))+'</div>').join('')+'</div>'
 open('ICU 观察记录',html,readonly?'':btn('edit','编辑本条','pen','','editShift')+btn('add','记一班','plus','primary','newShift'),titleOf(c))
 if(!readonly){
   $('editShift').onclick=()=>editShift(c,r)
   $('newShift').onclick=()=>editShift(c)
   r.tasks.forEach(t=>$('task'+t.id).onclick=()=>toggleTask(c,t.id,true))
 }
}
async function toggleTask(c,id,reopen=false){
 if(c.end)return
 const r=c.icu.find(x=>x.tasks.some(t=>t.id===id)),t=r?.tasks.find(x=>x.id===id)
 if(!t||!await ask(t.doneAt?'重新交接这件事？':'确认已完成？',t.text,t.doneAt?'重新打开':'完成'))return
 t.doneAt=t.doneAt?'':stamp()
 await changed(t.doneAt?'已完成，可在原记录中重开':'已回到未完成交接')
 if(reopen)showShift(c,r)
}
function editShift(c,old){
 if(c.end)return
 const shift=old?.shift||'随记',time=old?.time||stamp()
 const v=old?.v||{}
 function control([k,label,u]){
   const id='icu_'+k,val=v[k]||''
   if(u==='memo')return '<label class="icuWide">'+esc(label)+area(id,val,'填写已有记录，空项可略过',2)+'</label>'
   if(Array.isArray(u))return '<label>'+esc(label)+'<select id="'+id+'"><option value="">未录入</option>'+u.map(x=>'<option '+(x===val?'selected':'')+'>'+esc(x)+'</option>').join('')+'</select></label>'
   if(u==='datetime-local')return '<div class="icuWide">'+field(label,id,val,u)+'</div>'
   return field(label+(['text','数值'].includes(u)?'':' · '+u),id,val,'text',u==='text'?'maxlength="100"':'inputmode="decimal" maxlength="13"')
 }
 const both='<div class="icuWhen">'+field('记录时间','icu_time',time,'datetime-local')+'<label>班次<select id="icu_shift">'+['随记','白班','夜班','交班'].map(s=>'<option '+(s===shift?'selected':'')+'>'+s+'</option>').join('')+'</select></label></div>'
 const panels=icu.groups.map(([name,fs],i)=>'<details class="icuGroup" id="ig'+i+'" '+(i===0?'open':'')+'><summary>'+name+' <small id="cnt'+i+'"></small></summary><div class="two">'+(name==='肾脏与出入量'?'<div class="icuWide msg">使用同一时段。尿量、引流量已计入总出量，不会再次扣减。</div>':'')+fs.map(control).join('')+(name==='肾脏与出入量'?'<b class="icuWide" id="calcIO"></b>':'')+'</div></details>').join('')
 const prev=old?.tasks||[]
 const taskArea='<label>本条交班事项 · 一行一项'+area('icu_tasks',prev.map(t=>t.text).join('\n'),'如 核对送检时间和培养回报',3)+'</label><small>其他班次的未完成事项会保留。改写已完成事项后会视为新任务。</small>'
 open(old?'编辑 ICU 观察':'记一班',both+'<small>只填本次观察，不自动沿用上次数据。仅限虚构演练。</small>'+
 '<div class="icuJump">'+[['生命体征',2],['呼吸',3],['循环',4],['血气',5],['出入量',6],['交接',-1]].map(([k,i])=>'<button data-jump="'+i+'" class="subtle">'+k+'</button>').join('')+'</div>'+panels+taskArea+'<div class="msg hideEmpty" role="alert" id="shiftErr"></div>',
 (old?btn('remove','删除本条','','text red','dropShift'):'')+btn('save','保存本班记录','check','primary','saveShift'),titleOf(c))
 const getValues=()=>Object.fromEntries(icu.groups.flatMap(([,fs])=>fs.map(([k])=>[k,$('icu_'+k).value.trim()])).filter(([,val])=>val))
 const counts=()=>{
   const values=getValues()
   icu.groups.forEach(([,fs],i)=>{
     const n=fs.filter(([k])=>values[k]).length
     $('cnt'+i).textContent=n?'已填 '+n+' 项':''
   })
   $('calcIO').textContent='净平衡　'+(icu.balance(values)||'待补齐起点和出入量')
 }
 counts()
 $('bodyBox').oninput=()=>{counts();$('shiftErr').textContent=''}
 sheet.querySelectorAll('[data-jump]').forEach(b=>b.onclick=()=>{
   const n=b.dataset.jump,el=n==='-1'?$('icu_tasks'):$('ig'+n)
   if(n!=='-1')el.open=true
   el.scrollIntoView({block:n==='-1'?'center':'start'})
 })
 const error=msg=>{$('shiftErr').textContent=msg;$('shiftErr').scrollIntoView({block:'center'});toast(msg)}
 if(old)$('dropShift').onclick=async()=>{
   if(!await ask('删除该班次记录？','这条记录和其中的任务会删除。已生成文书保留原文，并标为待核对。','删除记录'))return
   c.icu=c.icu.filter(x=>x.id!==old.id)
   invalidateShift(c,old.id)
   close();await changed('已删除记录')
 }
 $('saveShift').onclick=async()=>{
   const r={id:old?.id||uid(),time:$('icu_time').value,shift:$('icu_shift').value,v:getValues(),tasks:icu.taskList($('icu_tasks').value,prev)}
   const problem=icu.problem(r,c)
   if(problem)return error(problem)
   if(c.icu?.some(x=>x.id!==r.id&&r.time===x.time))return error('本分钟已有记录，请编辑原记录或检查时间')
   if(new Set(r.tasks.map(t=>t.text)).size!==r.tasks.length)return error('交班事项有重复，请核对')
   if(old){
     if(prev.some(t=>!r.tasks.some(x=>x.id===t.id))&&!await ask('有交班事项被改写或移除','被改写的事项会重新列为未完成，移除的事项不再保留。','继续保存'))return
     Object.assign(old,r);invalidateShift(c,old.id)
   }else (c.icu??=[]).push(r)
   filter='all';selected=c.id;page='home';query='';todoOnly=false
   close();await changed('本班记录已保存')
 }
}
function invalidateShift(c,id){
 for(const n of c.notes.filter(n=>n.icuRef===id||n.shiftRefs?.includes(id))){
   n.done=false
   const warning='引用的 ICU 观察已更改或移除，请对照原记录重新核对'
   if(!n.pending.includes(warning))n.pending.push(warning)
 }
}
function icuBanner(){
 const active=cases.filter(c=>!c.end),todos=active.reduce((n,c)=>n+icu.openItems(c).length,0)
 const sample=active.some(c=>c.demo&&c.icu?.length)
 return '<section class="icuBanner"><div class="row"><div><small>ICU · 床旁交接</small><div class="icuTotals"><strong>'+active.filter(c=>c.icu?.length).length+'</strong> 床有记录　<strong>'+todos+'</strong> 项待交接</div></div>'+
 (sample?btn('work',todoOnly?'全部床位':'只看待交接','','subtle'):btn('icuDemo','体验 ICU 示例','','subtle'))+'</div>'+
 (!sample&&todos?btn('work',todoOnly?'全部床位':'只看待交接','','text'):'')+'</section>'
}

function getList(){
 const term=query.trim().toLowerCase()
 return cases.filter(c=>(page==='archive'?c.end:!c.end)&&(page!=='review'||pendingCount(c))&&(page!=='home'||!todoOnly||icu.openItems(c).length)&&(!term||[c.bed,c.name,c.tag,c.start,...icuRows(c).map(r=>[...Object.values(r.v),...r.tasks.map(t=>t.text)].join(' ')),...c.notes.map(n=>types[n.type]+noteText(n)),...c.labs.map(l=>l.title+l.text)].join(' ').toLowerCase().includes(term)))
 .sort((a,b)=>page==='archive'?b.end.localeCompare(a.end):a.bed.localeCompare(b.bed,'zh',{numeric:true})||b.start.localeCompare(a.start))
}
function card(c){
 const count=pendingCount(c),review=count&&!c.end
 return '<div class="person '+(selected===c.id?'chosen':'')+'" data-case="'+c.id+'"><button data-a="select" class="mainhit"><span class="bed">'+esc(c.bed||'—')+'<small>床位</small></span><span class="fill"><span class="name">'+esc(c.name)+(c.demo?tag('示例','neutral'):'')+'</span><span class="preview" style="display:block">'+esc(c.tag||(c.end?'出院 '+c.end:'入院 '+c.start))+'</span></span>'+(review?tag(count+' 待核对','amber'):tag(c.end?'已归档':c.notes.length?'已核对':c.icu?.length?'已记录':'待记录',c.end?'neutral':''))+'</button>'+icuMini(c)+'<div class="row subrow"><small>'+day(c)+' · '+c.notes.length+' 篇</small>'+(c.end?btn('select','查看归档','','text'):('<div class="actions mobile">'+btn('capture','拍照 / 口述','camera','text')+btn('cn','写病历','pen','text')+'</div><small class="desktop">'+c.labs.length+' 份检验</small>'))+'</div></div>'
}
function feed(c){
 const items=[...c.notes,...c.labs,...icuRows(c),...(filter==='all'?collect.records(c):[])].filter(x=>filter==='all'||(filter==='icu'?!!x.tasks:filter==='lab'?!x.parts&&!x.tasks:filter==='notes'?x.parts:x.parts&&!x.done)).sort(byTime)
 let last='',html=''
 for(const x of items){
   const date=x.time.slice(0,10),isNote=!!x.parts
   if(last!==date){html+='<h3>'+esc(date)+'　·　第 '+dayNum(date,c.start)+' 天</h3>';last=date}
   if(x.tasks){html+=icuTimelineItem(x);continue}
    if(x.photo!==undefined){html+='<button class="fileHit sourceCard" data-a="fileView" data-id="'+x.id+'"><div class="row"><b>'+esc(x.kind)+(x.photo?' · 有图':'')+'</b><time>'+esc(x.time.slice(11))+'</time></div><span class="summary">'+esc(x.text||'只保留图片')+'</span><small>'+(x.checked?'已核对':'待核对')+'</small></button>';continue}
   html+='<div class="entry"><div class="glyph '+(isNote?'':'lab')+'">'+icon(isNote?'doc':'lab')+'</div><div class="fill"><button class="hit" data-a="'+(isNote?'editNote':'editLab')+'" data-id="'+x.id+'"><span class="row"><span><b>'+esc(isNote?types[x.type]:x.title)+'</b> '+(isNote?(x.done?tag('已核对'):tag('待核对','amber')):'')+'</span><time>'+esc(x.time.slice(11))+'</time></span><span class="summary">'+esc(isNote?noteText(x)||x.input:x.text)+'</span></button></div></div>'
 }
 return html||empty(filter==='all'?'暂无记录，可先写入院记录。':'这项筛选下没有记录')
}
function timeline(c){
 if(!c)return '<div class="card desktop">'+empty('选一个病例查看住院时间线')+'</div>'
 const actions=c.end?btn('unarchive','恢复在院','folder','primary'):btn('cn','写病历','pen','primary')+btn('shift','记一班','plus','subtle')+btn('capture','拍照 / 口述','camera','subtle')+btn('lab','检验','lab')
 return '<article class="card '+(detail?'':'desktop')+'" data-case="'+c.id+'"><div class="tilehead"><div class="row"><div><div class="name"><h2>'+esc(titleOf(c))+'</h2>'+(c.demo?tag('示例'):'')+'</div><div class="tags">'+esc(c.start)+' 入院　'+(c.end?esc(c.end)+' 出院':day(c))+(c.icuStart?' · ICU 第 '+dayNum(c.end||stamp(),c.icuStart)+' 天':'')+'</div></div><button class="square" data-a="manage" aria-label="管理病例">'+icon('more')+'</button></div>'+(c.tag?'<p class="meta">'+esc(c.tag)+'</p>':'')+'<div class="tools '+(c.end?'':'wardTools')+'">'+actions+'</div><div class="row fileRow">'+btn('library','个人档案 · '+(collect.records(c).length+c.labs.length)+' 份资料','folder','text')+(c.end?'':btn('ward','分条查房','doc','text'))+'</div></div>'+icuSummary(c)+'<div class="tabs">'+[['all','时间线'],['icu','观察 '+icuRows(c).length],['notes','病历 '+c.notes.length],['lab','检验 '+c.labs.length],['pending','待核对']].map(([a,b])=>btn('tab-'+a,b,'',filter===a?'on':'')).join('')+'</div><div class="feed">'+feed(c)+'</div></article>'
}
function updateList(){
 const list=getList()
 if(!list.some(c=>c.id===selected))selected=list[0]?.id||''
 const c=list.find(x=>x.id===selected)
 if(!c)detail=false
 $('list').innerHTML=list.map(card).join('')||empty(query?'没有找到匹配病例':page==='home'&&todoOnly?'暂无未完成交接':page==='home'?'还没有在院病例':page==='review'?'在院文书已全部核对':'还没有归档病例')
 $('right').innerHTML=timeline(c)
}
function render(){
 const count=cases.filter(c=>!c.end).reduce((a,c)=>a+pendingCount(c),0)
 const nav=[['home','病例','folder'],['review','待核对','check'],['archive','归档','archive'],['settings','设置','settings']]
 $('nav').innerHTML=nav.map(([a,t,i])=>btn(a,t+(a==='review'&&count?'<sup>'+count+'</sup>':''),i,page===a?'on':'')).join('')
 if(page==='settings'){settings();return}
 const list=getList()
 if(!list.some(c=>c.id===selected)){selected=list[0]?.id||'';detail=false}
 const isDetail=detail&&small.matches
 const title={home:'ICU 在院病例',archive:'出院归档',review:'待核对文书'}[page]
 const sub=page==='review'?count+' 篇文书等待复核':page==='archive'?cases.filter(c=>c.end).length+' 次住院已归档':new Date().toLocaleDateString('zh-CN',{month:'long',day:'numeric',weekday:'short'})+'　·　'+cases.filter(c=>!c.end).length+' 例在院'
 app.innerHTML=(isDetail?'<div class="row headline">'+btn('back',title,'back','plain')+tag('本机试用')+'</div>':'<div class="row headline"><div><h1>'+title+'</h1><small>'+sub+'</small></div>'+(page==='home'?btn('add','新建病例','plus','primary'):'')+'</div>')+
 (page==='home'&&!isDetail?icuBanner():'')+'<div class="split"><aside class="side" '+(isDetail?'hidden':'')+'><div class="find">'+icon('search')+'<input type="search" aria-label="搜索病例" placeholder="搜索床号、代号、病历或检验" id="q" autocomplete="off" value="'+esc(query)+'"></div><div id="list" class="side"></div></aside><div id="right" style="min-width:0"></div></div><footer>仅用虚构资料试用 · '+(volatile?'当前浏览器无法保存':'记录保存在此浏览器')+'</footer>'
 updateList()
 $('q').oninput=e=>{query=e.target.value;filter=page==='review'?'pending':'all';updateList()}
}
small.onchange=()=>{if(ready)render()}
function navigate(a){
 page=a;detail=false;todoOnly=false;filter=a==='review'?'pending':'all';query='';selected='';render();window.scrollTo(0,0)
}
$('nav').onclick=e=>{const b=e.target.closest('[data-a]');if(b)navigate(b.dataset.a)}
app.onclick=e=>{
 const b=e.target.closest('[data-a]');if(!b)return
 const a=b.dataset.a,c=cases.find(c=>c.id===b.closest('[data-case]')?.dataset.case)
 if(a==='add')editCase()
 else if(a==='work'){todoOnly=!todoOnly;detail=false;render()}
 else if(a==='icuDemo'){
   const d=icu.icuExample()
   while(cases.some(x=>x.name===d.name))d.name+='例'
   if(cases.some(x=>!x.end&&x.bed===d.bed))d.bed='演练'
   cases.push(d);selected=d.id;filter='all';todoOnly=false;query='';detail=small.matches
   if(detail)history.pushState({detail:true},'')
   changed('已添加虚构 ICU 示例')
 }
 else if(a==='capture'&&!c.end)intake(c)
 else if(a==='library')library(c)
 else if(a==='fileView')fileView(c,collect.records(c).find(x=>x.id===b.dataset.id))
 else if(a==='shift')editShift(c)
 else if(a==='viewShift')showShift(c,c.icu.find(x=>x.id===b.dataset.id))
 else if(a==='completeTask')toggleTask(c,b.dataset.id)
 else if(a==='daily'||a==='handoff'){
   const r=icu.current(c)
   if(!c.end&&r)note(c,null,null,icu.draft(c,r,a==='daily'?7:8,Number($('icuRange').value)))
 }
 else if(a==='back'){if(history.state?.detail)history.back();else{detail=false;render()}}
 else if(a==='select'){
   selected=c.id;filter=page==='review'?'pending':'all';detail=small.matches
   if(detail){history.pushState({detail:true},'');window.scrollTo(0,0)}
   render()
 }else if(a.startsWith('tab-')){filter=a.slice(4);render()}
 else if(a==='manage')manage(c)
 else if(a==='unarchive')unarchive(c)
 else if(a==='cn'&&!c.end)openClinical(c)
 else if(a==='ward'&&!c.end)writeWard(c)
 else if(a==='note'||a==='editNote'){
   const n=c.notes.find(x=>x.id===b.dataset.id)
   if(n?.cn)openClinical(c,n)
   else if(n?.ward)writeWard(c,n)
   else note(c,n)
 }
 else if(a==='lab'||a==='editLab')lab(c,c.labs.find(x=>x.id===b.dataset.id))
 else if(page==='settings')option(a)
}

function editCase(c,earlier){
 open(c?'编辑病例':earlier?'同一人再次入院':'新建病例',
 '<div class="msg good">模拟试用，请用代号，不要填写真实身份资料。</div><div class="two">'+field('病例代号','name',c?.name||earlier?.name,'text','maxlength="30" placeholder="如 甲一"')+field('床号（选填）','bed',c?.bed,'text','maxlength="8" placeholder="如 05"')+'</div>'+field('入院日期','start',c?.start||stamp().slice(0,10),'date')+
 field('入 ICU 日期（选填）','icuStart',c?.icuStart||'','date')+field('病例摘要（选填）','tag',c?.tag,'text','maxlength="120" placeholder="主诉或便于查找的关键词"')+'<small>换床不改变归属。再次入院请从原“个人档案”进入，以便延续同一人。</small>',btn('save',c?'保存修改':'建立病例','check','primary','save'))
 $('start').max=stamp().slice(0,10)
 $('save').onclick=async()=>{
   const data=Object.fromEntries(['name','bed','start','icuStart','tag'].map(k=>[k,$(k).value.trim()]))
   if(!data.name)return toast('请填一个模拟病例代号')
   if(!data.start||!$('start').checkValidity())return toast('请核对入院日期')
   if(data.icuStart&&(data.icuStart<data.start||data.icuStart>stamp().slice(0,10)))return toast('入 ICU 日期须在入院后或同日，不能晚于今天')
   if(c&&icuRows(c).some(x=>x.time.slice(0,10)<(data.icuStart||data.start)||[x.v.from,x.v.gasTime].some(t=>t&&t.slice(0,10)<data.start)))return toast('已有更早的 ICU 记录，请检查日期')
   if(earlier&&data.start<earlier.end)return toast('本次入院时间不能早于上次出院')
   if(c&&[...c.notes,...c.labs,...collect.records(c)].some(n=>n.time.slice(0,10)<data.start))return toast('入院时间不能晚于已有记录')
   if(cases.some(v=>!v.end&&v.id!==c?.id&&v.name===data.name))return toast('在院已有这个代号，请换一个')
   if(data.bed&&cases.some(v=>!v.end&&v.bed===data.bed&&v.id!==c?.id)&&!await ask('这个床位已有病例','请先核对床号，仍要使用这个床号吗？','已核对'))return
   if(!c){c={id:uid(),labs:[],notes:[],end:''};if(earlier)c.person=collect.owner(earlier);cases.push(c)}
   Object.assign(c,data)
   selected=c.id;query='';todoOnly=false;page='home';filter='all';detail=small.matches
   close();await changed('病例已保存');window.scrollTo(0,0)
 }
}
function manage(c){
 open('管理病例',
 '<div><h3>'+esc(titleOf(c))+'</h3><p class="meta">'+c.notes.length+' 篇病历 · '+c.labs.length+' 份检验</p></div>'+
 (c.end?btn('restore','恢复在院','folder','','restore'):btn('modify','编辑代号、床位和入院信息','pen','','modify')+btn('archive','出院归档','archive','','archive'))+btn('del','删除此病例','','red','del'))
 if(c.end)$('restore').onclick=()=>unarchive(c)
 else{
   $('modify').onclick=()=>editCase(c)
   $('archive').onclick=()=>{
     open('出院归档',field('出院日期','end',stamp().slice(0,10),'date')+'<p class="muted">归档保留全部文书及检验，恢复在院后可继续编辑。'+(pendingCount(c)?'仍有 '+pendingCount(c)+' 篇待核对。':'')+'</p>',btn('archive','确认归档','archive','primary','done'),titleOf(c))
     $('end').min=[c.start,c.icuStart||'',...icuRows(c).flatMap(x=>[x.time.slice(0,10),...x.tasks.map(t=>t.doneAt.slice(0,10))]),...collect.records(c).map(x=>x.time.slice(0,10)),...c.notes.map(x=>x.time.slice(0,10)),...c.labs.map(x=>x.time.slice(0,10))].sort().at(-1)
     $('end').max=stamp().slice(0,10)
     $('done').onclick=async()=>{
       if(!$('end').value||!$('end').checkValidity())return toast('日期须在最后一条记录之后或当天，最晚今天')
       if(icu.openItems(c).length&&!await ask('还有未完成的交接事项','归档后交接事项只能查看，不再出现在床位列表。','继续归档'))return
       c.end=$('end').value;close();detail=false;await changed('已移至出院归档')
     }
   }
 }
 $('del').onclick=async()=>{
   if(!await ask('删除“'+titleOf(c)+'”？','该次住院的全部病历、图文资料、检验和 ICU 记录将从此设备删除。建议先在设置中导出备份。','确认删除'))return
   cases=cases.filter(x=>x.id!==c.id);close();detail=false;await changed('已删除此病例')
 }
}
async function unarchive(c){
 if(collect.visits(cases,c).some(v=>v.id!==c.id&&(!v.end||v.start>c.start)))return toast('已有后续住院，请查阅个人档案。')
 if(cases.some(v=>!v.end&&v.name===c.name))return toast('在院已有相同代号，请先修改在院病例代号')
 if(!await ask('恢复这次住院？',titleOf(c)+' 将重新进入在院列表。再次入院请从个人档案单独建立。','恢复在院'))return
 c.end='';if(sheet.open)close();navigate('home');selected=c.id;await changed('已恢复在院')
}
function settings(){
 app.innerHTML='<section class="panel stack"><h1>设置与数据</h1>'+
 '<div class="card stack pad"><div class="row"><h3>DeepSeek 整理</h3>'+tag(account.configured()?'已配置':'待配置')+'</div><p>“写病历”可自行编辑，也能选择一栏或单段，也可以在日常病程成稿中点“AI 写病程”，写明要求让 DeepSeek 修改。确认后通过腾讯云发送所选文字、栏目、文书类型、类别及修改要求。调用可能产生费用，草稿需人工核实。</p><p>在首次部署的电脑上打开“知微登录与配置”，可查看访问码、配置或更新 API Key。</p><div class="tools">'+btn('refreshAi','检查配置')+btn('logout','退出登录','','red')+'</div></div>'+
 '<div class="card stack pad"><h3>'+icon('lock')+'本机病例</h3><p>共 '+cases.length+' 例 · '+cases.reduce((n,c)=>n+c.notes.length,0)+' 篇病历 · '+cases.reduce((n,c)=>n+c.labs.length,0)+' 份检验</p><div class="msg">仅用于虚构资料试用。请勿输入、拍摄或导入真实患者资料。</div><p>网站需要联网登录。病例只保存在当前浏览器，不自动同步。更换浏览器、清除网站数据或使用无痕模式可能导致资料丢失。</p><p>成功登录后才能解锁当前浏览器的记录。离开时请锁定手机。退出登录会保留本机加密记录。</p><div class="tools">'+btn('backup','加密备份','down','primary')+btn('restore','从备份恢复','folder')+'</div></div>'+
 '<div class="card stack pad"><h3>'+icon('doc')+'使用说明</h3><p>在床位点“写病历”，切换西医、中医或中西医结合，选文书类型。点“看虚构示例”试写。可直接编辑，或点“让 AI 改”核对建议后采用。在“分条查房”中可保留前文，选择主任、主治、日常病程或会诊病情简介。诊断由你填写，病情分析每个问题写一行。点“看成稿”后可单独复制查房指示。点“记一班”，填写虚构观察和交班事项。进入详情，选择生成 ICU 病程或交班草稿，再按需录入检验。原口述整理在“写病历 → 更多写法”。按时间选用检验。病历按原话和栏目整理，核对后再复制。请自行清理剪贴板。</p><p>照片在本机识别，首次使用会联网加载识别文件。保存后图片的压缩副本写入当前浏览器的加密档案。浏览器听写或键盘语音可能联网，请核对服务设置。</p><p>在手机常用浏览器里打开本站，输入知微访问码。可从浏览器菜单添加到主屏幕。旧版的虚构记录可用加密备份迁移。</p><div class="tools">'+btn('demo','补回缺少的示例')+btn('clear','移除示例病例','','red')+'</div></div>'+
  '<div class="card stack pad"><h3>拍照、口述和电脑取件</h3><p>从床位点“拍照 / 口述”。本机识别后对照核实，存档并写病历。浏览器听写可能调用外部语音服务，知微不保存录音。仅使用虚构资料。</p><p>核对成稿后点“发到电脑”。只有所选文字经加密临时中转。电脑在 5 分钟内凭码取件，无需登录。服务重启时需重新发送。取件后请清空页面和系统剪贴板。</p><a href="./receive.html?v=8">打开电脑取件页 ↗</a></div>'+
   cnGuide()+'<footer>知微 · ICU 病历助手 0.8　｜　试用版<br>OCR 使用 Tesseract.js · <a href="./reader/credits.txt" target="_blank" rel="noopener">开源许可</a></footer></section>'
}
async function option(a,subset=cases){
 if(a==='logout'){
   if(!await ask('退出本机登录？','加密记录会保留在这个浏览器中。再次打开时需要知微访问码。','退出登录'))return
   await saved;account.logout();return
 }
 if(a==='refreshAi'){
   try{
     const enabled=await account.refresh()
     if(page==='settings')settings()
     toast(enabled?'已配置密钥，可在写病历时试用':'尚未配置，仍可使用本机整理')
   }catch(e){toast(e.message)}
   return
 }
 if(a==='demo'){
   const add=[icu.icuExample(),...examples()].filter(x=>!cases.some(c=>c.name===x.name))
   if(!add.length)return toast('示例代号已存在')
   cases.push(...add);await changed('已补回示例');return
 }
 if(a==='clear'){
   if(!cases.some(c=>c.demo))return toast('没有示例病例')
   if(!await ask('移除所有示例病例？','示例中的手动修改和新增内容也会一起移除。自己新建的病例会保留。','移除示例'))return
   cases=cases.filter(c=>!c.demo);await changed('示例已移除');return
 }
 const importing=a==='restore'
 if(!importing&&!cases.length)return toast('暂时没有病例')
 open(importing?'恢复备份':'加密备份',
 (importing?'<label>选择知微备份<input type="file" id="file" accept=".zw,application/octet-stream"></label>':'')+
 field('备份密码','pass','','password','minlength="8" maxlength="160"')+(importing?'':field('再次输入','pass2','','password','maxlength="160"'))+
 '<p class="muted">'+(importing?'仅补入本机没有的病例。相同记录编号会跳过，不覆盖本机编辑。':'至少 8 个字符。密码不上传、无法找回，请妥善保存。请确认浏览器已下载 .zw 文件后再换机。')+'</p>',
 btn('go',importing?'解密并检查':'下载加密文件','lock','primary','go'))
 const button=$('go')
 button.onclick=async()=>{
   const pass=$('pass').value
   if(pass.length<8)return toast('备份密码至少 8 个字符')
   button.disabled=true
   try{
     if(importing){
       const data=await vault.restore($('file').files[0],pass)
       if(!button.isConnected)return
       const fresh=data.filter(c=>!cases.some(v=>v.id===c.id))
       if(!fresh.length)return toast('没有可新增的病例，相同编号已跳过')
       if(!await ask('恢复 '+fresh.length+' 个病例？','另有 '+(data.length-fresh.length)+' 个相同编号已跳过。','确认恢复'))return
       cases.push(...fresh);close();await changed('已恢复 '+fresh.length+' 个病例')
     }else{
       if(pass!==$('pass2').value)return toast('两次密码不一致')
       const file=await vault.backup(subset,pass)
       if(!button.isConnected)return
       const a=document.createElement('a');a.href=URL.createObjectURL(file)
       a.download='知微备份-'+stamp().replace(':','')+'.zw'
       document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000)
       close();toast('已请求下载，请检查下载列表')
     }
   }catch(e){toast(importing?e.message:'备份失败，请检查浏览器权限')}
   finally{button.disabled=false}
 }
}

function reportDemo(){
 const canvas=document.createElement('canvas')
 canvas.width=1360;canvas.height=245
 const g=canvas.getContext('2d')
 g.fillStyle='white';g.fillRect(0,0,1360,245);g.font='48px "Microsoft YaHei", sans-serif';g.fillStyle='#111'
 g.fillText('白细胞     12.30    ↑      3.5–9.5       10^9/L',42,87)
 g.fillText('血红蛋白    98     ↓      130–175     g/L',42,183)
 return canvas
}
let engineLoading
function loadEngine(){
 if(!engineLoading)engineLoading=new Promise((ok,bad)=>{
   const src=document.createElement('script');src.src='./reader/tesseract.min.js'
   src.onload=ok;src.onerror=()=>{engineLoading=null;bad(Error())};document.head.append(src)
 })
 return engineLoading
}
function lab(c,old){
 const readonly=!!c.end
 const pages=[...(old?.images||[])]
 const refCount=old?c.notes.filter(n=>n.refs.includes(old.id)).length:0
 open(old?'检验详情':'录入检验',
 '<div class="two when">'+field('报告名称','labName',old?.title||'血常规','text','maxlength="40"')+field('回报时间','labWhen',old?.time||stamp(),'datetime-local')+'</div>'+
 (readonly?'':'<div class="tools">'+btn('photo','拍照识别','camera','subtle','snap')+btn('file','从相册选图','folder','','album')+'</div><input hidden type="file" id="camera" accept="image/*" capture="environment"><input hidden id="albumFile" type="file" accept="image/*"><small>只拍模拟检验单。保存检验时一并保存图片副本。建议裁去边缘、正对报告拍摄。识别可能漏掉小数点、单位和箭头，务必对照原图。</small><div id="image"></div><div role="status" class="msg good hideEmpty" id="progress"></div>')+
 '<div id="labPages" class="stack"></div><div><div class="row"><label for="raw">检验原文</label>'+(readonly?'':btn('ex','试识别示例图','','text','tryImage'))+'</div>'+area('raw',old?.raw,'粘贴整张模拟检验单，或拍照后在这里校正',4)+'</div>'+
 (readonly?'':'<div class="tools" id="symbols">'+['↑','↓','<','>','10^9/L','g/L'].map(s=>btn('symbol',esc(s),'','subtle')).join('')+'</div><small>在原文中点按或选中文字，再点符号进行插入或替换。</small><label>排版方式<select id="format"><option>完整 · 保留换行和全部列</option><option>精简 · 去除可识别的参考区间</option></select></label><div class="msg hideEmpty" id="uncertain"></div>')+
 '<div><div class="row"><label for="result">回报正文</label>'+btn('copy','复制回报','copy','text','copyLab')+'</div>'+area('result',old?.text,'核对或修改排版结果',4)+'</div>'+
 (refCount?'<div class="msg">已被 '+refCount+' 篇病历引用。修改检验不会改写旧文书，请另行核对。</div>':'')+
 (readonly?'':'<label class="labcheck"><input type="checkbox" id="confirmed">我已核对回报时间、数值、标记和单位</label>'+(old?btn('remove','删除检验','','text red','remove'):''))
 ,readonly?'':btn('save','保存检验','','','save')+btn('into','保存并写病历','pen','primary','into'),titleOf(c))
 $('copyLab').onclick=()=>{
   if(!readonly&&(pages.length||$('image').childElementCount)&&!$('confirmed').checked)return toast('请先对照原图，勾选已核对')
   copy($('result').value,$('copyLab'))
 }
 function pictureList(){
   const region=$('labPages')
   region.replaceChildren()
   for(const item of pages){
     const el=document.createElement('div')
     el.className='picture'
     region.append(el)
     const img=new Image()
     img.className='photo';img.alt='检验图';img.onclick=()=>img.classList.toggle('large')
     vault.picture(item).then(data=>{img.src=data;el.prepend(img)}).catch(()=>{el.append('图片无法读取')})
     if(!readonly){
       const b=document.createElement('button');b.className='text red';b.textContent='不保存这张图'
       b.onclick=()=>{pages.splice(pages.indexOf(item),1);pictureList();$('confirmed').checked=false;dirty=true}
       el.append(b)
     }
   }
 }
 pictureList()
 if(readonly){sheet.querySelectorAll('input,textarea').forEach(x=>x.readOnly=true);return}
 const recalc=()=>{
   const out=formatLab($('raw').value,$('format').selectedIndex)
   $('result').value=out.text
   $('uncertain').textContent=out.untouched.length?'第 '+out.untouched.join('、')+' 行格式不明，已保留原文。':''
   clearCopy($('copyLab'));$('confirmed').checked=false;dirty=true
 }
 $('raw').oninput=recalc;$('format').onchange=recalc
 $('bodyBox').oninput=e=>{if(e.target.id!=='confirmed')$('confirmed').checked=false;if(e.target.id==='result')clearCopy($('copyLab'))}
 $('symbols').onclick=e=>{
   const b=e.target.closest('button');if(!b)return
   const a=$('raw');a.setRangeText(b.textContent,a.selectionStart,a.selectionEnd,'end');recalc();a.focus()
 }
 $('snap').onclick=()=>$('camera').click();$('album').onclick=()=>$('albumFile').click()
 for(const id of ['camera','albumFile'])$(id).onchange=e=>{const f=e.target.files[0];e.target.value='';if(f)scan(f)}
 $('tryImage').onclick=()=>scan()
 let active=true,worker,run=0
 cleanup=()=>{active=false;worker?.terminate()}
 async function scan(file){
   if(file&&file.size>25*1024*1024)return toast('图片超过 25 MB，请先裁剪')
   const job=++run
   const log=$('progress'),buttons=['save','into','snap','album','tryImage','copyLab','confirmed']
   $('confirmed').checked=false
   buttons.forEach(k=>$(k).disabled=true)
   function show(s){if(active&&job===run)log.textContent=s}
   let timer
   try{
     show('正在准备图片…')
     let canvas
     if(file){
       const image=await createImageBitmap(file)
       const ratio=Math.min(1,2350/Math.max(image.width,image.height))
       canvas=document.createElement('canvas');canvas.width=image.width*ratio;canvas.height=image.height*ratio
       const g=canvas.getContext('2d');g.fillStyle='white';g.fillRect(0,0,canvas.width,canvas.height);g.drawImage(image,0,0,canvas.width,canvas.height);image.close()
     }else canvas=reportDemo()
     if(!active)return
     canvas.className='photo';canvas.title='点图放大核对'
     canvas.onclick=()=>{canvas.classList.toggle('large')}
     $('image').replaceChildren(canvas)
     show('正在加载本机识别组件，首次约需 9 MB 流量…')
     let stage='整页识别'
     const task=async()=>{
       await loadEngine()
       if(!active||job!==run)return
       const dir=new URL('./reader/',location.href).href
       const w=await window.Tesseract.createWorker(['chi_sim','eng'],1,{
         workerPath:dir+'worker.min.js',corePath:dir,langPath:dir,workerBlobURL:false,
         logger:m=>{if(m.status==='recognizing text')show(stage+' '+Math.round(m.progress*100)+'%')},
         errorHandler:()=>show('未识别成功，请改用粘贴或手动输入。')
       })
       if(!active||job!==run){w.terminate();return}
       worker=w
       await w.setParameters({tessedit_pageseg_mode:'6',preserve_interword_spaces:'1'})
       const first=(await w.recognize(canvas)).data.text.trim()
       if(!active||job!==run)return
       stage='再次读取数字'
       await w.reinitialize('eng',1)
       await w.setParameters({tessedit_pageseg_mode:'6',preserve_interword_spaces:'1'})
       const crop=numericView(canvas,first.split(/\n/).filter(x=>x.trim()).length)
       if(crop)await w.setParameters({tessedit_char_whitelist:'0123456789.,<>+-',preserve_interword_spaces:'0'})
       const second=(await w.recognize(crop||canvas)).data.text.trim()
       return {first,second,cropped:!!crop}
     }
     const result=await Promise.race([task(),new Promise((_,bad)=>{timer=setTimeout(()=>bad(Error()),90000)})])
     if(!active)return
     if(!result?.first)throw Error()
     const lines=x=>x.split(/\n/).map(l=>l.trim()).filter(Boolean)
     const digits=x=>(x.match(/[<>≤≥]?\d+(?:\.\d+)?/g)||[]).join(' ')
     const one=lines(result.first),two=lines(result.second)
     let jpeg=canvas.toDataURL('image/jpeg',.87)
     if(jpeg.length>=4400000)jpeg=canvas.toDataURL('image/jpeg',.55)
     if(jpeg.length<4400000&&jpeg.startsWith('data:image/jpeg;base64,/9j/')){
       pages.push({id:uid(),jpeg,photo:true});pictureList();$('image').replaceChildren()
     }else toast('图片过大，仅保留识别文字，请裁剪后重拍')
     const previous=$('raw').value.trim(),offset=previous?previous.split(/\n/).length:0
     const conflicts=Array.from({length:Math.max(one.length,two.length)},(_,i)=>i).filter(i=>(result.cropped?digits(one[i]||'').split(' ')[0]:digits(one[i]||''))!==digits(two[i]||''))
     $('raw').value=[$('raw').value.trim(),result.first].filter(Boolean).join('\n');recalc()
     log.className='msg'
     log.innerHTML='<div><b>'+(conflicts.length?'两次读数不一致，请核对第 '+conflicts.map(x=>x+1+offset).join('、')+' 行':'仍需核对小数点、单位及上下箭头')+'</b><p>点击原图可放大。仅保留核对后的文字。</p><div>'+(result.cropped?'第二列':'整页')+'数字复读参考（不写入病历）</div><pre>'+esc(two.map((l,i)=>(i+1+offset)+'　'+digits(l)).join('\n'))+'</pre></div>'
     if(result.cropped&&two.length===one.length)for(const i of conflicts){
       const val=two[i].trim(),match=one[i].match(/(?:^|\s)([<>≤≥]?\d+(?:\.\d+)?)(?=\s|$)/)
       if(!match||!(/^[<>]?\d+(\.\d+)?$/).test(val)||!val.includes('.')||val.replace('.','')!==match[1])continue
       const correction=document.createElement('button')
       correction.textContent='第 '+(i+1+offset)+' 行，把 '+match[1]+' 改成 '+val
       correction.onclick=()=>{
         const rows=$('raw').value.split('\n')
         const k=i+offset
         if(rows[k]?.trim()!==one[i])return toast('该行已改动，请直接在原文中核对')
         rows[k]=rows[k].replace(match[0],()=>match[0].replace(match[1],val))
         $('raw').value=rows.join('\n');recalc();correction.disabled=true;correction.textContent='已改为 '+val+'，请继续核对符号和单位'
       }
       log.firstChild.append(correction)
     }
   }catch{show('未能完成识别，请换清晰的正面照片，或直接粘贴原文。')}
   finally{
     clearTimeout(timer);run++;worker?.terminate();worker=null
     if(active)buttons.forEach(k=>$(k).disabled=false)
   }
 }
 if(old)$('remove').onclick=async()=>{
   if(!await ask('删除这份检验？','已经写入病历的文字会保留。','删除检验'))return
   for(const linked of c.notes.filter(n=>n.refs.includes(old.id))){
     linked.done=false;linked.pending=[...new Set([...linked.pending,'引用的检验已删除，请核对正文。'])]
   }
   c.labs=c.labs.filter(l=>l.id!==old.id);close();await changed('已删除检验')
 }
 async function saveLab(into){
   const data={id:old?.id||uid(),images:pages,time:$('labWhen').value,title:$('labName').value.trim(),raw:$('raw').value.trim(),text:$('result').value.trim()}
   if(!data.time||data.time.slice(0,10)<c.start||data.time>stamp())return toast('请核对回报时间，不能早于入院或晚于当前时间')
   if(exchange.flags(data.raw+'\n'+data.text))return toast('疑似包含身份信息，请先检查原稿')
   if(!data.title||!data.text||!data.raw)return toast('请填写报告名称、原文和回报正文')
   if(!$('confirmed').checked)return toast('请先勾选已核对检验信息')
   const others=c.labs.filter(l=>l.id!==data.id)
   if(others.some(l=>labKey(l)===labKey(data)))return toast('这个时间已有相同检验，已阻止重复导入')
   if(others.some(l=>l.time===data.time&&l.title===data.title)&&!await ask('同一时间有另一份同名检验','两份内容不同。保留两份后，写病历时请明确选择使用哪一份。','保留两份'))return
   if(old){
     const modified=old.time!==data.time||old.title!==data.title||old.text!==data.text
     if(modified)for(const linked of c.notes.filter(n=>n.refs.includes(old.id))){
       linked.done=false
       linked.pending=[...new Set([...linked.pending,'引用的检验有变动，请重新选择或核对原文。'])]
     }
     Object.assign(old,data)
   }else c.labs.push(data)
   selected=c.id;filter='all'
   if(!into)close()
   await changed('检验已保存')
   if(into)openClinical(c,null,[],data)
 }
 $('save').onclick=()=>saveLab(false);$('into').onclick=()=>saveLab(true)
}




function askRevision(type,profile,fieldName,original,preset=''){
 const chunks=original.split(/\r?\n/).filter(s=>s.trim())
 if(!chunks.length){toast('先填写准备修改的文字');return Promise.resolve(null)}
 return new Promise(resolve=>{
   let chosen,answer=null,next='',timer,ctrl,request='',base='',ended=false
   dialog.classList.add('aiDialog','revise')
   const prompts=['精简重复表述','按病程语气润色','保留原意，分段更清楚','突出较前变化']
   const cancel=()=>dialog.close()
   function form(again=false){
     dialog.innerHTML='<div class="aiBody"><h2 id="prompt">'+(preset?'DeepSeek 写病程':'让 DeepSeek 修改')+'</h2><small>'+esc(clinical.disciplines[profile])+' · '+esc(types[type])+' · '+esc(fieldName)+'</small>'+
       (again?'<b>在上一版建议上继续改</b>':'<label>修改范围<select id="revScope"><option value="all">本栏全部</option>'+chunks.map((s,i)=>'<option value="'+i+'">仅第 '+(i+1)+' 段 · '+esc(s.slice(0,15))+'</option>').join('')+'</select></label>')+
       '<label>希望怎么改？'+area('revPrompt',again?'':preset,'例如 精简为两句，保留数值和待回报的结果',2)+'</label>'+
       '<div class="revChips">'+prompts.map((p,i)=>'<button class="subtle" data-pick="'+i+'">'+p+'</button>').join('')+'</div>'+
       '<div class="aiBox"><b>将发送的文字</b><pre id="revSource"></pre></div>'+
       '<small>腾讯云将上方文字、修改要求和文书类别、类型及栏目发给 DeepSeek。每次确认发送均可能计费。</small>'+
       '<label class="labcheck"><input type="checkbox" id="revFiction">我确认仅含虚构资料，无患者身份信息</label>'+
       '<div class="msg" id="revError" role="alert"></div></div><div class="tools"><button id="revCancel">取消</button><button class="primary" disabled id="revGo">确认发送</button></div>'
     const cmd=$('revPrompt'),box=$('revFiction'),send=$('revGo')
     cmd.maxLength=250
     const valid=()=>{send.disabled=!box.checked||!cmd.value.trim()||!base.trim()||base.length>3600}
     function update(){
       if(!again){chosen=clinical.selectText(original,$('revScope').value);base=chosen.source}
       $('revSource').textContent=base
       $('revError').textContent=base.length>3600?'本次超过 3600 字，请改选单段。':''
       box.checked=false;valid()
     }
     update()
     if(!again)$('revScope').onchange=update
     $('revCancel').onclick=cancel
     box.onchange=valid;cmd.oninput=valid
     dialog.querySelectorAll('[data-pick]').forEach(b=>b.onclick=()=>{cmd.value=prompts[+b.dataset.pick];valid()})
     send.onclick=async()=>{
       if(send.disabled)return
       const text=base,command=cmd.value.trim()
       send.disabled=true;send.textContent='修改中…'
       dialog.querySelectorAll('select,input,textarea,[data-pick]').forEach(b=>b.disabled=true)
       $('revCancel').textContent='停止等待'
       $('revError').textContent='已提交。停止等待无法撤回已发出的请求。'
       ctrl=new AbortController();timer=setTimeout(()=>ctrl.abort(),35000)
       try{
         const result=await account.revise(type,text,{profile,field:fieldName,command},ctrl.signal)
         if(ended||!dialog.open||!send.isConnected||ctrl.signal.aborted)return
         const proposed=result.parts.map(p=>p.v).join('\n')
         if(result.pending?.length||!proposed.trim())throw Error('有原句未核对，保留原稿。')
         next=proposed;request=command;show()
       }catch(e){
         if(!ended&&send.isConnected){
           $('revError').textContent=ctrl.signal.aborted?'超时，原文未变。':e.message
           $('revCancel').textContent='返回原稿'
           dialog.querySelectorAll('select,input,textarea,[data-pick]').forEach(b=>b.disabled=false)
           box.checked=false;send.textContent='确认发送';valid()
         }
       }finally{clearTimeout(timer)}
     }
     dialog.scrollTop=0
   }
   function show(){
     const a=Array.from(chosen.source),b=Array.from(next)
     let i=0,j=0
     while(i<Math.min(a.length,b.length)&&a[i]===b[i])i++
     while(j<Math.min(a.length,b.length)-i&&a.at(-1-j)===b.at(-1-j))j++
     const mark=t=>esc(t.slice(0,i).join(''))+'<mark>'+esc(t.slice(i,t.length-j).join(''))+'</mark>'+esc(t.slice(t.length-j).join(''))
     dialog.innerHTML='<div class="aiBody"><h2 id="prompt">核对修改</h2><small>'+esc(request)+'</small><div class="aiBox"><b>原稿</b><pre>'+mark(a)+'</pre><b>建议稿</b><pre>'+mark(b)+'</pre></div><p>'+(chosen.source===next?'文字没有变化。':'标色为变动所在范围，请逐句核对。')+'其他段落保持原样。</p></div>'+
       '<div class="tools"><button id="revCancel">保留原稿</button><button id="revAgain">再改一版</button><button id="revAdopt" class="primary">采用修改</button></div>'
     $('revCancel').onclick=cancel
     $('revAgain').onclick=()=>{base=next;form(true)}
     $('revAdopt').onclick=()=>{answer=clinical.apply(original,chosen,next);dialog.close()}
     dialog.scrollTop=0
   }
   dialog.onclose=()=>{ended=true;clearTimeout(timer);ctrl?.abort();dialog.classList.remove('aiDialog','revise');dialog.replaceChildren();resolve(answer)}
   form();dialog.showModal()
 })
}
function cnGuide(){
 return '<details class="cnGuide"><summary>国家规范与湖南质控依据</summary><div class="stack"><p>按可查的国家住院病历规范提供栏目提示。中西医结合病历参照中医规范。湖南省《医疗纠纷预防与处理办法》第十六条要求依照国家卫生健康行政部门规定书写并保管病历。未核实到更新的全省统一文书模板。</p><p>湖南质控提示　核对本次记录的时点、病情变化与处理依据，尤其留意首次病程、上级查房、阶段小结和出院记录。引用旧资料时核实时间及当前状态。</p><p>排版、空栏提示和 AI 修改是辅助功能。正式病历需依本院现行规程，在授权系统内落实身份、时间、记录者和签名等要求。这里只用虚构资料。</p>'+
   clinical.references.map(([name,href,desc])=>'<div><a target="_blank" rel="noopener noreferrer" href="'+href+'">'+esc(name)+' ↗</a><small>'+esc(desc)+'</small></div>').join('')+'</div></details>'
}

function openClinical(c,old,incoming=[],report=null){
 const locked=!!c.end
 let type=old?.type??2,d=old?structuredClone(old.cn):clinical.create(2,c.notes.filter(n=>n.cn).sort(byTime)[0]?.cn.profile||'mix'),time=old?.time||stamp()
 let preview=locked||!!old||incoming.length>0,reviewed=!!old?.done,touched=incoming.length>0
 for(const x of incoming)collect.addSource(type,d,x)
 if(report){
   const x=ward.choices(c,time).find(x=>x.kind==='lab'&&x.id===report.id)
   if(x){d.values.辅助检查=x.text;d.links.push({...x,k:'辅助检查'});preview=true;touched=true}
 }
 const click=(id,label,cls='',i='')=>btn('cnAction',label,i,cls,id)
 const editing=()=>{
   dirty=touched=true;reviewed=false
   if($('cnChecked'))$('cnChecked').checked=false
   clearCopy($('cnCopy'))
 }
 const warnings=()=>[...ward.warnings(c,{links:d.links.filter(x=>x.kind!=='material')},time),...collect.conflicts(c,d,time)]
 function ready(){
   if(!time||time.slice(0,10)<c.start||time>stamp()||c.end&&time.slice(0,10)>c.end){toast('请核对记录时间，不能早于入院或晚于当前时间');return false}
   if(warnings().length){toast('引用已变更，请返回编辑，撤回旧资料后重新选取');return false}
   if(!clinical.freeText(type,d).trim()){toast('请先写入正文');return false}
   return true
 }
 function draw(anchor){
   const fields=clinical.template(type,d.profile),parts=clinical.output(type,d)
   const disciplines=Object.entries(clinical.disciplines)
   const previous=collect.prior(c,time,old?.id).slice(0,6)
   const recent=collect.eligible(c,time,d.links.map(x=>x.id))
   const historyBox=previous.length?'<details class="cnGuide"><summary>对照前次病程 · '+esc(display(previous[0].time))+'</summary><small>同次住院的已核对历史，按当时时间展示。不会自动作为本次病情或发送给 AI。</small>'+previous.map(n=>'<details><summary>'+esc(display(n.time)+' · '+types[n.type])+'</summary><pre class="inText">'+esc(noteText(n))+'</pre></details>').join('')+'</details>':''
   const materialBox=locked?'':'<div class="stack"><div class="tools">'+click('extraMedia','拍照或口述','primary','camera')+(recent.length?click('cnLatest','带入最新资料','subtle'):'')+'</div>'+
     (recent.length?'<details class="cnGuide"><summary>本次住院已核对的图文 · '+recent.length+' 份可选</summary>'+recent.map((x,i)=>'<div class="row"><small class="fill">'+esc(collect.evidence(x))+'</small>'+click('cnMaterial'+i,'带入','text')+'</div>').join('')+'</details>':'')+'</div>'
   const head='<div class="cnHead stack">'+(locked||d.manuscript?'<b>'+clinical.disciplines[d.profile]+' · '+types[type]+'</b>':
     '<div class="cnModes" role="group" aria-label="病历类别">'+disciplines.map(([key,label])=>'<button data-mode="'+key+'" aria-pressed="'+(key===d.profile)+'">'+label+'</button>').join('')+'</div>'+
     '<div class="cnWhen"><label>文书类型<select id="cnType">'+clinical.order.map(t=>'<option value="'+t+'" '+(t===type?'selected':'')+'>'+types[t]+'</option>').join('')+'</select></label>'+field('记录时间','cnTime',time,'datetime-local','min="'+c.start+'T00:00" max="'+stamp()+'"')+'</div>')+
     '<div class="cnAdvice">'+clinical.tips(type,d.profile).map(t=>'<div>'+esc(t)+'</div>').join('')+'</div></div>'
   const options=locked||d.manuscript?'':'<div class="row cnOptions"><div class="cnModes"><button id="cnFlow" aria-pressed="'+(d.layout==='flow')+'">连续病程</button><button id="cnTitles" aria-pressed="'+(d.layout==='titles')+'">分栏标题</button></div>'+
     (!preview?click('cnDemo','看虚构示例','text'):'')+'</div>'+
     (d.undo.length?click('cnUndo','撤销上次 AI 修改 · '+d.undo[0].k,'text'):'')
   const edit=fields.map(({k,hint},i)=>{
     const tools=clinical.canEdit(k)?click('cnAI'+i,'让 AI 改','cnAI'):''
     return '<section class="cnPart" id="cnPart'+i+'"><div class="row"><label for="cnText'+i+'">'+esc(k)+'</label>'+tools+'</div><small>'+esc(hint)+'</small>'+
       area('cnText'+i,d.values[k]||'',k,['病情变化','现病史','病例特点','诊疗经过','分析与处理'].includes(k)?4:2)+'</section>'
   }).join('')
   const view='<div class="wPaper cnPaper"><small id="cnStamp">'+esc(display(time))+'　'+types[type]+'</small>'+
     (d.manuscript&&!locked?area('cnManuscript',d.manuscript,'可直接修改的病程成稿',11):parts.map(p=>'<pre>'+esc(p.v)+'</pre>').join(''))+'</div>'+
     '<div class="tools">'+(!locked&&type===2?click('draftAI',d.manuscript?'再让 AI 改':'AI 写病程','primary'):'')+click('toComputer','发到电脑','subtle','doc')+(locked||d.manuscript?'':click('extraMedia','再拍或口述','','camera'))+'</div>'+
     (locked?'':d.manuscript?click('cnOriginal','返回原始分栏','text'):'<div class="cnJump"><small>逐栏修改</small>'+fields.map(({k},i)=>click('cnJump'+i,k,'subtle')).join('')+'</div>')
   const shortcuts=old||preview?'':'<details class="cnGuide"><summary>更多写法</summary><div class="tools">'+click('cnWard','原分条查房格式')+click('cnLegacy','口述分栏整理')+'</div></details>'
   open(locked?'查看病历':preview?'核对成稿':old?'修改病历':'写病历',
     (preview?'<details class="cnGuide"><summary>'+clinical.disciplines[d.profile]+' · '+types[type]+'　'+(locked?'书写提示':'时间与格式')+'</summary>'+head+options+'</details>':head+options)+(preview?view+historyBox:materialBox+historyBox+'<div id="cnSources"></div><div class="cnFields">'+edit+'</div>')+
     '<div id="cnGaps" class="msg hideEmpty"></div>'+
     (locked?'':'<label class="labcheck"><input type="checkbox" id="cnChecked" '+(reviewed?'checked':'')+'>我已逐项核对内容、时间及来源</label>')+
     shortcuts+cnGuide()+(old&&!locked?click('cnDelete','删除这篇病历','text red'):''),
     (preview?click('cnCopy','复制全文','','copy'):'')+(locked?'':click('cnView',preview?'自己改':'看成稿',preview?'':'subtle')+click('cnSave',reviewed?'保存病历':'保存草稿','primary')),
     titleOf(c)+' · 仅限虚构资料')
   dirty=touched
   function check(){
     $('cnGaps').textContent=[...warnings(),...clinical.gaps(type,d)].join('　')
     if(!locked)$('cnSave').textContent=reviewed?'保存病历':'保存草稿'
   }
   check()
   if($('cnCopy'))$('cnCopy').onclick=()=>{if(ready())copy(full({time,type,cn:d,parts:clinical.output(type,d)}),$('cnCopy'))}
   function bring(items){
     let count=0
     for(const x of items)if(x.time<=time&&collect.addSource(type,d,x))count++
     if(!count)return toast('没有可带入的资料，请核对时间、栏目和已选内容')
     preview=true;editing();draw()
   }
   if($('extraMedia'))$('extraMedia').onclick=()=>{if(!time||time>stamp()||time.slice(0,10)<c.start)return toast('请先核实记录时间');intake(c,bring,time)}
   if($('cnLatest'))$('cnLatest').onclick=()=>bring([recent[0]])
   if(!preview)recent.forEach((x,i)=>$('cnMaterial'+i).onclick=()=>bring([x]))
   if($('toComputer'))$('toComputer').onclick=()=>{
     if(!ready())return
     if(!reviewed)return toast('请先在下方勾选已核对内容、时间及来源')
     sendPaper(full({time,type,cn:d,parts:clinical.output(type,d)}))
   }
   if(locked)return
   $('cnChecked').onchange=e=>{reviewed=e.target.checked;dirty=touched=true;check()}
   $('cnSave').onclick=async()=>{
     if(!ready())return
     const n={id:old?.id||uid(),type,time,cn:structuredClone(d),input:'',parts:clinical.output(type,d),done:reviewed,pending:[],
       refs:d.links.filter(x=>x.kind==='lab').map(x=>x.id),shiftRefs:d.links.filter(x=>x.kind==='shift').map(x=>x.id)}
     if(!clinical.valid(n))return toast('内容过长，请拆分后保存')
     if(old)Object.assign(old,n);else c.notes.push(n)
     selected=c.id;filter=page==='review'?'pending':'notes'
     close();await changed(reviewed?'病历已保存':'草稿已保存到待核对')
   }
   if(old)$('cnDelete').onclick=async()=>{
     if(!await ask('删除这篇病历？','将同时移除本篇的修改历史，原始观察和检验仍保留。','删除'))return
     c.notes=c.notes.filter(n=>n.id!==old.id);close();await changed('已删除病历')
   }

   if($('draftAI'))$('draftAI').onclick=async()=>{
     if(!ready())return
     const raw=clinical.freeText(type,d)
     if(exchange.flags(raw))return toast('请检查是否有个人身份信息')
     const revised=await askRevision(type,d.profile,'病程正文',raw,'将这份已核对的虚构资料写成简洁连贯的 ICU 日常病程。按原顺序写清病情变化、检查与器官支持、已有分析和处理反应。保留每个时间、数值和单位，不补诊断或计划。')
     if(!revised||revised===raw||!sheet.open)return
     d.manuscript=revised;editing();draw()
   }
   if(d.manuscript!==undefined){
     const area=$('cnManuscript')
     area.oninput=()=>{d.manuscript=area.value;editing();check()}
     $('cnView').onclick=()=>{area.focus();area.scrollIntoView({block:'center'})}
     $('cnOriginal').onclick=async()=>{
       if(!await ask('回到原始分栏？','将保留采集资料与原始栏目，当前整篇改写和之后的手工改动会被放弃。','返回原始分栏'))return
       delete d.manuscript;preview=false;editing();draw()
     }
     return
   }

   async function switchTo(next,mode){
     if(next===type&&mode===d.profile)return
     const {removed,fresh}=clinical.change(d,next,mode)
     if(removed.length&&!await ask('部分栏目无法保留','切换后会移除“'+removed.join('、')+'”的内容和相关历史。同名栏目保留，请重新核对。','切换并移除','保留原稿')){
       $('cnType').value=type;dirty=touched;return
     }
     if(next!==type)fresh.layout=clinical.create(next,mode).layout
     type=next;d=fresh;preview=false;editing();draw()
   }
   sheet.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>switchTo(type,b.dataset.mode))
   $('cnType').onchange=e=>switchTo(+e.target.value,d.profile)
   $('cnTime').onchange=e=>{time=e.target.value;editing();draw()}
   $('cnFlow').onclick=()=>{d.layout='flow';editing();draw()}
   $('cnTitles').onclick=()=>{d.layout='titles';editing();draw()}
   $('cnView').onclick=()=>{if(!preview&&!ready())return;preview=!preview;draw()}

   if($('cnUndo'))$('cnUndo').onclick=async()=>{
     if(!await ask('撤销上次采用的 AI 修改？','该栏恢复到采用修改之前。之后对该栏的手工改动也会被替换。','撤销'))return
     const last=d.undo.shift();d.values[last.k]=last.v;editing();draw(last.k)
   }
   if(preview){
     fields.forEach(({k},i)=>$('cnJump'+i).onclick=()=>{preview=false;draw(k)})
     return
   }
   if(!old){
     const leave=async fn=>{if(!clinical.freeText(type,d)||await ask('切换写法？','当前未保存内容不会转入其他编辑器。','放弃并切换'))fn(c)}
     $('cnWard').onclick=()=>leave(writeWard)
     $('cnLegacy').onclick=()=>leave(note)
   }
   $('cnDemo').onclick=async()=>{
     if((old||clinical.freeText(type,d))&&!await ask('换成虚构片段？','会替换当前内容、引用与修改历史。保存前不改变已存病历。','使用示例'))return
     d=clinical.example(type,d.profile);editing();draw();toast('已载入虚构片段，仅演示写法')
   }
   fields.forEach(({k},i)=>{
     const input=$('cnText'+i),ai=$('cnAI'+i)
     input.maxLength=60000
     input.oninput=()=>{d.values[k]=input.value;editing();check()}
     if(ai)ai.onclick=async()=>{
       const before=input.value
       if(!before.trim())return toast('请先填写“'+k+'”')
       if(!ready())return
       const next=await askRevision(type,d.profile,k,before)
       if(!next||next===before||!input.isConnected||input.value!==before)return
       if(next.length>60000)return toast('文字过长，请拆分修改')
       clinical.saveUndo(d,k);d.values[k]=next;editing();draw(k)
     }
   })

   function sources(){
     const box=$('cnSources')
     const names=fields.map(x=>x.k)
     const pool=ward.choices(c,time).filter(s=>!d.links.some(x=>x.id===s.id))
     const targets=names.filter(k=>['病情变化','辅助检查','补充病史及体征','目前情况','诊疗经过','入院情况','病例特点','现病史'].includes(k))
     if(!d.links.length&&(!targets.length||!pool.length)){box.innerHTML='';return}
     const was=box.querySelector('details')?.open
     box.innerHTML='<details class="cnGuide" '+(was||warnings().length?'open':'')+'><summary>引用观察或检验 · 已选 '+d.links.length+'</summary><small>只列出记录时间前已有的资料，核对后再写入。</small>'+
       d.links.map((x,i)=>'<div class="row"><small class="fill">'+esc(x.k+' · '+x.text)+'</small>'+click('cnUnlink'+i,'撤回','text red')+'</div>').join('')+
       (targets.length&&pool.length?'<label>写入栏目<select id="cnTarget">'+targets.map(k=>'<option>'+k+'</option>').join('')+'</select></label>'+
        pool.map((x,i)=>'<div class="row"><small class="fill">'+esc(x.text)+'</small>'+click('cnLink'+i,'引用','text')+'</div>').join(''):'')+'</details>'
     d.links.forEach((x,i)=>$('cnUnlink'+i).onclick=async()=>{
       const value=d.values[x.k]||'',changed=value.split(x.text).length!==2||d.undo.some(u=>u.k===x.k)
       if(!await ask('撤回引用？',changed?'该栏曾被改写或无法定位原文。撤回将清空“'+x.k+'”及该栏全部引用和改写历史。其他栏目保留。':'将从“'+x.k+'”中去掉这条原文，其他手工改动请再核对。',changed?'清空该栏':'撤回'))return
       if(changed){d.values[x.k]='';d.links=d.links.filter(l=>l.k!==x.k);d.undo=d.undo.filter(u=>u.k!==x.k)}
       else{d.values[x.k]=value.replace(x.text,'').replace(/\n{3,}/g,'\n\n').trim();d.links.splice(i,1)}
       editing();draw(x.k)
     })
     if(!targets.length)return
     pool.forEach((x,i)=>$('cnLink'+i).onclick=()=>{
       const k=$('cnTarget').value
       if(x.kind==='lab'&&d.links.some(l=>l.kind==='lab'&&l.title===x.title&&l.time===x.time))return toast('同一时间的同名检验只能引用一份')
       d.links.push({...x,k});d.values[k]=[d.values[k],x.text].filter(Boolean).join('\n')
       d.undo=d.undo.filter(u=>u.k!==k)
       editing();draw(k)
     })
   }
   sources()
   const idx=fields.findIndex(x=>x.k===anchor)
   if(idx>=0)$('cnPart'+idx).scrollIntoView({block:'center'})
 }
 draw()
}

function writeWard(c,old,initial=4){
 const locked=!!c.end
 let type=old?.type??initial,f=old?structuredClone(old.ward):ward.blank(),time=old?.time||stamp()
 let reviewed=!!old?.done,notes=[...(old?.pending||[])],keep=!!f.before,preview=locked||!!old
 const editing=()=>{dirty=true;reviewed=false;if($('wReviewed'))$('wReviewed').checked=false}
 const copied=()=>['wCopy','wAll'].forEach(id=>clearCopy($(id)))
 const mayUse=()=>{
   if(!time||time.slice(0,10)<c.start||time>stamp()||c.end&&time.slice(0,10)>c.end){toast('请核对文书时间，不能早于入院或晚于当前时间');return false}
   const warnings=ward.warnings(c,f,time)
   if(warnings.length){toast('有引用已变更或超时，请重新核对资料');return false}
   if(!ward.layout(type,f).suffix.trim()){toast('请先填写正文或诊断');return false}
   return true
 }
 function draw(){
   const isRound=ward.rounding(type)
   const formLabel=isRound?'病情分析及诊疗意见':type===9?'病情简介':'病程正文'
   const hint=isRound?'一个问题写一行。把变化、当时的依据、已明确的判断和意见写在一起。':'用原话写病情变化、已有检查、处理及反应，一段一行。'
   const input=(key,label,ph,rows=2)=>'<label class="wLabel">'+label+area('w_'+key,f[key],ph,rows)+'</label>'
   const option=(key,label)=>'<label class="labcheck"><input type="checkbox" id="w_'+key+'" '+(f[key]?'checked':'')+'>'+label+'</label>'
   const issues=ward.warnings(c,f,time)
   const head='<div class="wSwitch">'+(locked?'':btn('edit','填资料','','','wEdit'))+btn('view','看成稿','','','wView')+'</div>'
   const context='<div class="wContext"><label>文书类型<select id="wType">'+[4,3,2,9].map(k=>'<option value="'+k+'" '+(type===k?'selected':'')+'>'+ward.modes[k]+'</option>').join('')+'</select></label>'+field('文书时间','wTime',time,'datetime-local')+'</div>'
   const before='<details id="wBefore" '+(f.before?'open':'')+'><summary>保留前文'+(f.before?' · '+(keep?'已锁定':'编辑中'):'（可选）')+'</summary><div class="stack">'+input('before','这段原样保留，不发送给模型','已有的病情、查体或检查可粘贴在这里。只写查房指示时留空。',3)+btn('lock',keep?'编辑前文':'锁住前文','lock','subtle','wLock')+'</div></details>'
   const dx='<details id="wDx" '+(f.current||f.added||f.revised?'open':'')+'><summary>'+(isRound?'目前诊断、补充与修正':'目前考虑诊断')+'</summary><div class="stack"><small>只写已明确的诊断，一行一项。空栏不出现在成稿中。</small>'+input('current','目前考虑诊断','首次查房可填写，后续可留空')+
     (isRound?input('added','补充诊断','本次新增的诊断')+input('revised','修正诊断','说明依据、原诊断和修正结果'):'')+'</div></details>'
   const words=isRound?'<details '+(f.confirm?'open':'')+'><summary>查房引语与结语</summary><div class="stack">'+option('confirm','确认已有该级医师的查房指示')+field('医师代号（可留空）','w_doctor',f.doctor,'text','maxlength="16" placeholder="仅限虚构代号"')+option('closing','确认加入“遵嘱，继观。”')+'</div></details>':''
   const ai='<div class="aiRow">'+btn('demo','填入虚构示例','','','wDemo')+btn('polish','DeepSeek 润色','','subtle','wAI')+'</div>'+
   '<small>只润色上面的“'+formLabel+'”框。前文和独立诊断栏不会附加。发送前需再次确认。</small>'+
   (f.prior?'<details><summary>查看润色前的原文</summary><pre>'+esc(f.prior)+'</pre>'+btn('undo','恢复原文','','','wUndo')+'</details>':'')
   const materials='<details id="wSources" '+(issues.length?'open':'')+'><summary id="wSourceLabel">当时的检验与观察</summary><div class="stack" id="wEvidence"></div></details>'
   const entry='<div id="wEntry" class="stack">'+context+before+materials+(type===2?'':dx)+
     '<div class="stack wWriting"><div><h3>'+formLabel+'</h3><small>'+hint+'</small></div>'+area('w_body',f.body,'输入虚构口述或粘贴已有意见，可直接查看成稿',6)+ai+'</div>'+
     (type===9?input('purpose','会诊目的','希望会诊解决的问题'):'')+words+
     (old?btn('del','删除这篇文书','','text red','wDelete'):'')+'</div>'
   const article='<div id="wArticle" class="stack"><div class="row"><b>'+ward.modes[type]+'</b><small>'+esc(display(time))+'</small></div><div class="wPaper" id="wPaper"></div><div id="wActions" class="tools"></div></div>'
   open(old?ward.modes[type]:'写查房与病程',head+(locked?'':entry)+article+
     '<div id="wWarnings" class="msg hideEmpty"></div>'+
     btn('send','发到电脑','doc','subtle','wTransfer')+(locked?'':'<label class="labcheck"><input type="checkbox" id="wReviewed" '+(reviewed?'checked':'')+'>我已核对原文、时间、诊断与医师意见</label>'),
     btn('copy',isRound?'复制指示':'复制正文','copy','','wCopy')+(locked?'':btn('next','看成稿','','primary','wNext')),titleOf(c)+' · 仅限虚构病例')
   $('wTransfer').onclick=()=>{if(!reviewed)return toast('请先核对文书');if(mayUse())sendPaper(display(time)+'　'+ward.modes[type]+'\n'+ward.layout(type,f).full)}
   function reflect(){
     const out=ward.layout(type,f)
     copied()
     $('wPaper').innerHTML=out.parts.map(p=>'<pre>'+esc(p.v)+'</pre>').join('')||'<small>尚未填写文书内容</small>'
     $('wActions').innerHTML=(f.before?btn('all','连同前文复制','copy','','wAll'):'')+
       (isRound&&f.body?btn('body','只复制分析意见','','','wOnly'):'')
     if($('wAll'))$('wAll').onclick=()=>{if(mayUse())copy(out.full,$('wAll'))}
     if($('wOnly'))$('wOnly').onclick=()=>{if(mayUse())copy(out.parts.find(p=>p.k==='病情分析及诊疗意见')?.v||'',$('wOnly'))}
     $('wWarnings').textContent=[...new Set([...notes,...ward.warnings(c,f,time)])].join('　')
     if(!locked){
       $('wEntry').hidden=preview
       $('wEdit').classList.toggle('active',!preview)
       $('wNext').textContent=preview?'保存病历':'看成稿'
     }
     $('wView').classList.toggle('active',preview)
     $('wArticle').hidden=!preview
     $('bodyBox').scrollTop=0
   }
   $('wCopy').onclick=()=>{if(mayUse())copy(ward.layout(type,f).suffix,$('wCopy'))}
   function view(){
     if(!locked&&!mayUse())return
     preview=true;reflect()
   }
   $('wView').onclick=view
   reflect()
   if(locked)return
   $('wEdit').onclick=()=>{preview=false;reflect()}
   $('w_before').readOnly=keep
   $('wLock').onclick=()=>{
     keep=!keep;$('w_before').readOnly=keep
     $('wLock').innerHTML=icon('lock')+(keep?'编辑前文':'锁住前文')
     $('wBefore').querySelector('summary').textContent='保留前文 · '+(keep?'已锁定':'编辑中')
   }
   const bind=()=>{
     if($('w_closing')){
       $('w_closing').disabled=!f.confirm
       $('w_doctor').disabled=!f.confirm
       if(!f.confirm){f.closing=false;$('w_closing').checked=false}
     }
   }
   bind()
   for(const key of [...ward.keys,'confirm','closing']){
     const el=$('w_'+key)
     if(el)el.oninput=()=>{f[key]=el.type==='checkbox'?el.checked:el.value;bind();editing();copied()}
   }
   $('wReviewed').oninput=()=>{reviewed=$('wReviewed').checked;dirty=true}
   $('wType').onchange=async()=>{
     const next=+$('wType').value
     if((f.body||f.current||f.added||f.revised||f.purpose||f.confirm)&&!await ask('更换文书类型？','正文和前文会保留。新文书不使用的栏目不会写入成稿，医师指示需重新确认。','切换')){$('wType').value=type;return}
     f.confirm=false;f.closing=false;f.doctor='';type=next;draw();editing()
   }
   $('wTime').min=c.start+'T00:00'
   $('wTime').onchange=()=>{time=$('wTime').value;editing();copied();sources()}

   function sources(){
     const pool=ward.choices(c,time),active=f.links
     const left=pool.filter(x=>!active.some(y=>y.id===x.id))
     $('wSourceLabel').textContent='当时的检验与观察 · '+active.length+' 条已引用'
     const warn=ward.warnings(c,f,time)
     $('wWarnings').textContent=[...new Set([...notes,...warn])].join('　')
     $('wEvidence').innerHTML='<small>仅列出文书时间以前及当时的资料。点“引用”把原文加入下方正文，可在同一行续写依据和意见。后来的结果不会自动带入。</small>'+
       [...active,...left].map((x,i)=>'<div class="wSource"><div class="row"><b>'+esc(display(x.time))+' '+esc(x.title||'')+'</b><button class="text" data-ref="'+i+'">'+(i<active.length?'撤回引用':'引用')+'</button></div><pre>'+esc(x.text)+'</pre></div>').join('')+
       (!active.length&&!left.length?'<small>这个时间点没有可用资料。</small>':'')
     $('wEvidence').querySelectorAll('[data-ref]').forEach(b=>b.onclick=async()=>{
       const i=Number(b.dataset.ref),x=[...active,...left][i]
       if(i<active.length){
         if(f.prior||!f.body.includes(x.text)){
           if(!await ask('引用内容曾经编辑或润色','无法单独定位这条原文。为避免旧结果残留，撤回时会清空本段正文和润色历史。前文及诊断栏目保留。','清空本段并撤回'))return
           f.body='';f.prior='';f.links=[];draw();editing();return
         }
         f.body=f.body.replace(x.text,'').replace(/\n{3,}/g,'\n\n').trim()
         f.links.splice(i,1)
       }else{
         f.links.push({...x})
         f.body=[f.body.trim(),x.text].filter(Boolean).join('\n')
       }
       $('w_body').value=f.body;editing();copied();sources()
     })
     if(warn.length)$('wSources').open=true
   }
   sources()
   $('wDemo').onclick=async()=>{
     if((old||ward.keys.some(k=>f[k])||f.confirm)&&!await ask('替换为虚构示例？','会替换当前编辑区的前文、正文、诊断和引用。未保存前不会更改已存文书。','使用示例'))return
     f=ward.sample(type);notes=[];keep=true;preview=true;draw();editing()
   }
   if($('wUndo'))$('wUndo').onclick=async()=>{
     if(!await ask('恢复润色前的正文？','采用草稿后的文字修改将被替换，其他栏目不变。','恢复原文'))return
     f.body=f.prior;f.prior='';notes=notes.filter(x=>!x.startsWith('润色时未采用'));draw();editing()
   }
   $('wAI').onclick=async e=>{
     const me=e.currentTarget,input=f.body
     if(!mayUse())return
     const res=await askRevision(type,'west',formLabel,input)
     if(!res||!me.isConnected||f.body!==input||res===input)return
     f.prior=f.body;f.body=res;notes=notes.filter(x=>!x.startsWith('润色时未采用'))
     preview=true;draw();editing()
   }
   $('wNext').onclick=async()=>{
     if(!preview)return view()
     if(!mayUse())return
     const fields=structuredClone(f)
     if(!isRound){fields.doctor='';fields.confirm=false;fields.closing=false;fields.added='';fields.revised=''}
     if(type===2)fields.current=''
     if(type!==9)fields.purpose=''
     if(!ward.valid(fields))return toast('文书过长，请先拆分')
     const n={id:old?.id||uid(),type,time,ward:fields,parts:ward.layout(type,fields).parts,input:fields.body,pending:reviewed?[]:notes,done:reviewed,
       refs:fields.links.filter(s=>s.kind==='lab').map(x=>x.id),shiftRefs:fields.links.filter(s=>s.kind==='shift').map(x=>x.id)}
     if(old)Object.assign(old,n);else c.notes.push(n)
     selected=c.id;filter=page==='review'?'pending':'notes'
     close();await changed(reviewed?'文书已核对并保存':'草稿已保存到待核对')
   }
   if(old)$('wDelete').onclick=async()=>{
     if(!await ask('删除这篇文书？','原始的检验和观察记录仍会保留。','删除'))return
     c.notes=c.notes.filter(n=>n.id!==old.id);close();await changed('已删除文书')
   }
 }
 draw()
}

function propose(type,input,writing=false){
 const lines=input.trim().split(/(?<=[。！？；])|[\r\n]+/u).map(s=>s.trim()).filter(Boolean)
 return new Promise(resolve=>{
   const ctrl=new AbortController()
   let accepted=null,timer
   dialog.classList.add('aiDialog')
   dialog.innerHTML='<div class="aiBody"><h2 id="prompt">核对发送内容</h2><p>仅将下方文字和文书类型经腾讯云发给 DeepSeek。已写进文字的检查也会发送。不会附加其他字段或照片。调用可能产生费用。</p>'+
     '<div class="aiBox"><b>'+esc(types[type])+'</b><pre>'+esc(input)+'</pre></div>'+
     '<label class="labcheck"><input type="checkbox" id="fiction">我确认内容全部虚构，不含真实患者信息</label>'+
     '<div class="msg" id="aiError" role="alert"></div></div><div class="tools"><button id="abandon">取消</button><button class="primary" disabled id="sendAI">确认发送</button></div>'
   dialog.onclose=()=>{
     clearTimeout(timer);ctrl.abort()
     dialog.classList.remove('aiDialog');dialog.replaceChildren()
     resolve(accepted)
   }
   $('abandon').onclick=()=>dialog.close()
   $('fiction').onchange=()=>{$('sendAI').disabled=!$('fiction').checked}
   $('sendAI').onclick=async()=>{
     if(!$('fiction').checked)return
     $('fiction').disabled=true;$('sendAI').disabled=true;$('sendAI').textContent='正在整理…'
     $('abandon').textContent='停止等待'
     $('aiError').textContent='已提交。停止等待不会撤回已发出的请求。'
     timer=setTimeout(()=>ctrl.abort(),35000)
     try{
       const result=await account.organize(type,input,ctrl.signal,writing)
       if(ctrl.signal.aborted||!dialog.open)return
       dialog.innerHTML='<div class="aiBody"><h2 id="prompt">核对 DeepSeek 草稿</h2>'+
         '<p>请逐句比对原文，尤其是数字、时间和否定词。'+(writing?'采用后只替换待润色的正文，前文和诊断栏保持原样。未采用的原句会列为提醒。':'采用后将替换非检验正文，保留辅助检查。保存前仍可修改。')+'</p>'+
         '<div class="aiBox">'+result.parts.map(p=>'<b>'+esc(p.k)+'</b><pre>'+esc(p.v)+'</pre><small>原文　'+esc(p.src.map(i=>lines[i-1]).join(' '))+'</small>').join('')+
         (result.pending.length?'<div class="msg">待核对，未写入正文</div><pre>'+esc(result.pending.join('\n'))+'</pre>':'')+'</div></div>'+
         '<div class="tools"><button id="abandon">保留原稿</button><button id="adopt" class="primary">采用草稿</button></div>'
       dialog.scrollTop=0
       $('abandon').onclick=()=>dialog.close()
       $('adopt').onclick=()=>{accepted=result;dialog.close()}
       $('abandon').focus({preventScroll:true})
     }catch(e){
       if(!dialog.open||!$('aiError'))return
       $('aiError').textContent=ctrl.signal.aborted?'等待超时，原稿已保留。':e.message
       $('abandon').textContent='返回原稿';$('sendAI').remove()
     }finally{clearTimeout(timer)}
   }
   dialog.showModal()
 })
}

function note(c,old,appendId,prepared){
 const readOnly=!!c.end
 const n=old?structuredClone(old):prepared||{id:uid(),type:c.icu?.length?7:c.notes.length?2:0,time:stamp(),input:'',parts:[],pending:[],done:false,refs:[]}
 const start=appendId?c.labs.find(l=>l.id===appendId):null
 if(start&&start.time<=n.time){n.refs=[start.id];n.parts=[{k:'辅助检查',v:labText([start])}]}
 const button=(id,txt,cls,i)=>btn(id,txt,i,cls,id)
 const fields='<div class="two when"><label>文书类型<select id="kind">'+types.slice(0,10).map((t,i)=>'<option '+(i===n.type?'selected':'')+'>'+t+'</option>').join('')+'</select></label>'+field('记录时间','noteDate',n.time,'datetime-local')+'</div>'
 const intake='<details id="inputBox" '+(old||prepared?'':'open')+'><summary>病情口述与原文</summary><div class="stack"><small>可直接粘贴或点下面的输入框，用手机输入法语音口述。说出主诉、舌脉、查房意见等，按句号分句。</small>'+area('narrative',n.input,'今天有什么变化？可说“今天气促减轻。舌淡，苔白。主任要求明日复查血常规。”',4)+'<div class="aiRow">'+button('speak','口述输入','plain','mic')+button('sample','填入示例','plain')+'</div><div class="aiRow">'+button('sort','本机整理','subtle','doc')+button('ai','DeepSeek 整理','primary')+'</div><small id="aiState">'+(account.configured()?'DeepSeek 发送前可预览。所有草稿都需人工核对。':'本机整理可直接使用。DeepSeek 待电脑端配置。')+'</small></div></details>'
 open(old||prepared?types[n.type]:'写病历',fields+
 (n.icuRef?'<div class="msg good">本机草稿按生成时的观察与任务整理，后续变更不会自动改写正文。请核对来源时间和未完成事项。重新整理口述会替换正文。</div>':'')+
 (readOnly?(n.input?'<details><summary>口述原文</summary><pre>'+esc(n.input)+'</pre></details>':''):intake+'<details id="labBox"><summary id="labLabel">选择检验</summary><div id="labs"></div></details>')+
 btn('transfer','发到电脑','doc','subtle','noteTransfer')+'<div class="row"><h3>文书正文</h3><small id="count"></small></div><div id="parts"></div>'+
 (readOnly?'':'<details><summary>只改一句，保留其他内容</summary><div class="stack">'+field('更正口述','fix','','text','placeholder="如 苔白改成苔白腻"')+button('fixOne','应用更正','subtle')+'</div></details>')+
 (readOnly?'':'<div class="tools"><select aria-label="可添加栏目" id="section" class="fill"></select>'+button('addPart','添加栏目','','plus')+'</div>')+
 '<div class="msg hideEmpty" id="pending"></div>'+
 (readOnly?'':'<label class="labcheck"><input id="checked" type="checkbox" '+(n.done?'checked':'')+'>我已核对正文和时间</label>'+(old?button('remove','删除这篇病历','text red'):''))
 ,button('copyNote','复制整篇',readOnly?'primary':'','copy')+(readOnly?'':button('save','保存病历','primary','check')),titleOf(c)+' · '+day(c))
 if(prepared)dirty=true
 let unparsed=false
 function invalidate(){
   if(readOnly)return
   dirty=true;$('checked').checked=false;clearCopy($('copyNote'))
   stats()
 }
 function stats(){
   $('count').textContent=n.parts.filter(p=>p.v.trim()).length+' 段 · '+Array.from(noteText(n)).length+' 字符'
   const pending=missing(n)
   $('pending').textContent=pending.length?'核对提示（不复制）　'+pending.join('　'):''
 }
 function paint(){
   const el=$('parts');el.replaceChildren()
   if(!n.parts.length)el.innerHTML='<p class="muted">整理口述或选择检验后，正文会出现在这里。也可单独添加一栏。</p>'
   for(const p of n.parts){
     const box=document.createElement('div')
     box.className='notePiece'
     const id='p'+uid()
     box.innerHTML='<div class="row"><label for="'+id+'">'+esc(p.k)+'</label><button class="text" aria-label="复制'+esc(p.k)+'">'+icon('copy')+'复制本段</button></div>'+area(id,p.v,p.k,1)
     el.append(box)
     const a=$(id),b=box.querySelector('button')
     a.readOnly=readOnly
     const fit=()=>{a.style.height='auto';a.style.height=(a.scrollHeight+3)+'px'}
     fit()
     a.oninput=()=>{p.v=a.value;fit();clearCopy(b);invalidate()}
     if(!readOnly&&clinical.canEdit(p.k)){
       const ai=document.createElement('button')
       ai.textContent='让 AI 改';ai.className='cnAI';b.before(ai)
       ai.onclick=async()=>{
         const before=a.value,res=await askRevision(n.type,[7,8,9].includes(n.type)?'west':'mix',p.k,before)
         if(!res||res===before||a.value!==before||!ai.isConnected)return
         a.value=res;a.oninput()
       }
     }
     b.onclick=()=>{
       if(!readOnly&&p.k==='辅助检查'&&n.refs.some(id=>c.labs.find(l=>l.id===id)?.time>n.time))return toast('请先核对检验时间')
       copy(p.v,b)
     }
   }
   stats()
   if(!readOnly)$('section').innerHTML=[...sections[n.type],'补充记录'].map(k=>'<option>'+k+'</option>').join('')
 }
 function drawReports(){
   const {visible,later}=available(c,n.time)
   $('labLabel').textContent='辅助检查 · 已选 '+n.refs.length+' / '+visible.length+' 份'
   $('labs').innerHTML='<small>以回报时间为准。'+(later.length?'已排除晚于文书的 '+later.length+' 份。':'')+'选择后请核对单位。</small>'+
    visible.slice().reverse().map(l=>'<label class="labcheck"><input type="checkbox" data-id="'+l.id+'" '+(n.refs.includes(l.id)?'checked':'')+'><span class="fill">'+esc(display(l.time)+' '+l.title)+'<br><small>'+esc(l.text)+'</small></span></label>').join('')+
    (!visible.length?'<p class="muted">此时暂无可选回报。</p>':'')
   if(n.refs.some(id=>!visible.some(l=>l.id===id))){
     const reset=document.createElement('button');reset.textContent='清除不可用的引用并重新整理检验'
     reset.onclick=()=>$('labs').onchange()
     $('labs').append(reset)
   }
   $('labs').onchange=async e=>{
     const chosen=[...$('labs').querySelectorAll('input:checked')].map(b=>b.dataset.id)
     const chosenLabs=visible.filter(l=>chosen.includes(l.id))
     const keys=chosenLabs.map(l=>l.time+'|'+l.title)
     if(new Set(keys).size!==keys.length){drawReports();return toast('同一回报时间存在不同版本，请只选一份')}
     const prev=n.parts.find(p=>p.k==='辅助检查')
     if(prev?.v&&prev.v!==labText(visible.filter(l=>n.refs.includes(l.id)))&&!await ask('替换手动修改的辅助检查？','按本次选择更新辅助检查，其他栏目保留。','更新检查')){drawReports();return}
     n.refs=chosen
     n.pending=n.pending.filter(p=>!p.startsWith('引用的检验'))
     n.parts=n.parts.filter(p=>p.k!=='辅助检查')
     if(chosen.length)n.parts.push({k:'辅助检查',v:labText(chosenLabs)})
     sortParts();invalidate();drawReports();paint()
   }
 }
 function sortParts(){
   const idx=k=>sections[n.type].includes(k)?sections[n.type].indexOf(k):99
   n.parts.sort((a,b)=>idx(a.k)-idx(b.k))
 }
 function usable(){
   if(n.icuRef&&icuRows(c).some(x=>(x.id===n.icuRef||n.shiftRefs?.includes(x.id))&&x.time>n.time)){toast('文书时间早于 ICU 记录，请核对');return false}
   if(!n.time||$('noteDate').value!==n.time||n.time.slice(0,10)<c.start){toast('请核对文书时间，不能早于入院日期');return false}
   if(unparsed){toast('请先整理口述，避免漏掉新内容');$('inputBox').open=true;$('sort').scrollIntoView({block:'center'});return false}
   if(n.refs.some(id=>c.labs.find(l=>l.id===id)?.time>n.time)){
     toast('引用的检验时间已改变，请重新选择或清除该检验');return false
   }
   if(!noteText(n)){toast('正文为空，请先整理口述或添加栏目');return false}
   return true
 }
 $('noteTransfer').onclick=()=>{if(!$('checked').checked)return toast('请先核对文书');if(usable())sendPaper(full(n))}
 $('copyNote').onclick=()=>{if(usable())copy(full(n),$('copyNote'))}
 paint()
 if(readOnly){$('kind').disabled=true;$('noteDate').readOnly=true;return}
 drawReports()
 $('kind').onchange=()=>{
   n.type=$('kind').selectedIndex
   sortParts();invalidate();paint()
   if(n.parts.some(p=>!sections[n.type].includes(p.k)))toast('已保留原有栏目，请核对新文书类型')
 }
 $('noteDate').onchange=async()=>{
   const time=$('noteDate').value
   if(!time||time.slice(0,10)<c.start){$('noteDate').value=n.time;return toast('文书时间不能早于入院日期')}
   if(n.refs.length&&time!==n.time){
     const allowed=available(c,time).visible.filter(l=>n.refs.includes(l.id))
     if(allowed.length!==n.refs.length){
       if(!await ask('更新文书时间和检验？','有检验晚于新时间，或原记录已移除。确认后重新整理辅助检查，保留其余栏目。','重新整理')){$('noteDate').value=n.time;return}
       n.refs=allowed.map(l=>l.id);n.parts=n.parts.filter(p=>p.k!=='辅助检查')
       if(allowed.length)n.parts.push({k:'辅助检查',v:labText(allowed)})
       sortParts();paint()
     }
   }
   n.time=time;invalidate();drawReports()
 }
 $('speak').onclick=()=>{$('narrative').focus();toast('请点手机键盘上的麦克风，使用虚构口述')}
 $('narrative').oninput=()=>{unparsed=$('narrative').value.trim()!==n.input;invalidate()}
 $('sample').onclick=async()=>{
   const text=['主诉：气促3天。现病史：三天前出现气促，今日较前减轻。舌淡，苔白。','病例特点：气促3天。查体：双下肢轻度水肿。舌淡，苔白。','今日气促较前减轻。舌淡，苔白。脉象还没记。','今日气促减轻。舌淡，苔白。主治医师要求明日复查血常规。','今天气促较前减轻。舌淡，苔白。主任要求明天复查血常规。脉象还没记。苔白改成苔白腻。','入院情况：气促3天。出院情况：气促较前缓解。','目前情况：气促较前减轻。交班事项：留意血常规回报。','本班变化：本班已记录支持方式。呼吸支持：气管插管，FiO₂ 40%。循环与灌注：MAP 79 mmHg。','重点问题：术后观察。交班事项：核对培养结果。','入院情况：因气促入院。住院诊疗经过：入院后予呼吸支持。会诊目的：请协助评估。'][n.type]
   if($('narrative').value&&!await ask('替换口述原文？','替换为当前文书类型的虚构示例。','使用示例'))return
   $('narrative').value=text;$('narrative').oninput()
 }
 $('ai').onclick=async e=>{
   const trigger=e.currentTarget
   trigger.disabled=true
   try{
     if(!account.configured()&&!await account.refresh()){
       if(!trigger.isConnected||dialog.open)return
       await ask('启用 DeepSeek 整理','请在电脑上打开“知微登录与配置”，填入 DeepSeek API Key 并完成配置。手机上无需输入密钥。也可以直接点“本机整理”。','知道了','返回')
       return
     }
     if(!trigger.isConnected||dialog.open)return
     $('aiState').textContent='DeepSeek 发送前可预览。所有草稿都需人工核对。'
     const input=$('narrative').value.trim()
     if(!input)return toast('请先输入虚构口述或点“填入示例”')
     if(input.length>3600)return toast('原文超过 3600 字，请分段整理')
     const res=await propose(n.type,input)
     if(!res||!trigger.isConnected)return
     const lab=n.parts.find(p=>p.k==='辅助检查')
     n.input=input;n.parts=res.parts.map(({k,v})=>({k,v}));n.pending=res.pending;unparsed=false
     if(lab)n.parts.push(lab)
     sortParts();invalidate();paint();$('inputBox').open=false
     $('bodyBox').scrollTop=0
     toast('已放入草稿，核对后请手动保存')
   }catch(err){toast(err.message)}
   finally{trigger.disabled=false}
 }
 $('sort').onclick=async()=>{
   const input=$('narrative').value.trim()
   if(!input)return toast('请先输入或粘贴一段口述')
   const res=compose(n.type,input)
   if(!res.parts.length)return toast('只识别到疑问或更正，请补充原句')
   const lab=n.parts.find(p=>p.k==='辅助检查')
   if(n.parts.some(p=>p!==lab&&p.v.trim())&&!await ask('重新整理原文？','已有的非检验正文将按口述重新生成。请先把需要保留的手改内容补进口述。','重新整理'))return
   if(lab){
     const more=res.parts.find(p=>p.k==='辅助检查')
     if(more){more.v=lab.v===more.v?lab.v:lab.v+'\n'+more.v}
     else res.parts.push(lab)
   }
   n.input=input;n.parts=res.parts;n.pending=res.pending;unparsed=false
   sortParts();invalidate();paint();$('inputBox').open=false
   $('bodyBox').scrollTop=0
 }
 $('fixOne').onclick=()=>{
   const m=$('fix').value.trim().match(/^(.{1,80}?)(?:改成|改为|更正为)(.+?)[。；]?$/)
   if(!m)return toast('请按“原文改成新内容”输入')
   const hits=n.parts.filter(p=>p.v.includes(m[1]))
   if(hits.length!==1||hits[0].v.split(m[1]).length!==2)return toast('未唯一匹配，请直接修改需要更正的段落')
   hits[0].v=hits[0].v.replace(m[1],()=>m[2]);$('fix').value=''
   invalidate();paint();toast('已仅修改“'+hits[0].k+'”')
 }
 $('addPart').onclick=()=>{
   const k=$('section').value
   if(!n.parts.some(p=>p.k===k)){n.parts.push({k,v:''});sortParts();paint()}
   const a=[...$('parts').querySelectorAll('textarea')].find(a=>a.placeholder===k)
   a.focus();a.scrollIntoView({block:'center'})
 }
 if(old)$('remove').onclick=async()=>{
   if(!await ask('删除该篇病历？','本机将不再保留该篇文书，原检验不受影响。','删除病历'))return
   c.notes=c.notes.filter(x=>x.id!==n.id);close();await changed('已删除病历')
 }
 $('save').onclick=async()=>{
   if(!usable())return
   n.done=$('checked').checked
   if(n.done)n.pending=n.pending.filter(t=>!t.startsWith('引用的 ICU 观察已更改'))
   n.parts=n.parts.filter(p=>p.v.trim())
   if(old)Object.assign(old,n);else c.notes.push(n)
   filter=page==='review'?'pending':'all';selected=c.id;close()
   await changed(n.done?'病历已核对并保存':'草稿已保存到待核对')
 }
}

function speakInto(input,button,hint,consent){
 let rec,ended=false
 const stop=discard=>{
   if(!rec)return
   if(discard){ended=true;rec.abort();rec=null}
   else{button.disabled=true;button.textContent='正在结束…';rec.stop()}
 }
 button.onclick=()=>{
   if(rec){stop(false);return}
   const API=window.SpeechRecognition||window.webkitSpeechRecognition
   if(!API){
     hint.textContent='当前浏览器没有网页听写。已定位输入框，可点手机键盘上的麦克风，听写后自动进入同一份资料。'
     input.focus();return
   }
   try{
     const r=new API()
     if(!consent.checked){hint.textContent='开始前请核对听写服务提示并勾选同意。';consent.focus();return}
     let error=false,heard=false
     r.lang='zh-CN';r.continuous=true;r.interimResults=true
     r.onresult=e=>{
       if(ended||rec!==r)return
       const {final,pending}=collect.speechResults(e)
       if(final){
         input.value=[input.value.trim(),final].filter(Boolean).join('\n')
         input.dispatchEvent(new Event('input',{bubbles:true}));heard=true
       }
       hint.textContent=pending||'正在听写，已收到的文字可以修改。'
     }
     r.onerror=e=>{
       if(ended||rec!==r)return
       error=true
       hint.textContent=({'not-allowed':'请检查麦克风权限。',network:'浏览器语音服务无法连接。','no-speech':'没有听清。','audio-capture':'没有可用的麦克风。'})[e.error]||'听写服务暂不可用。'
       hint.textContent+='可使用手机键盘的麦克风输入。'
     }
     r.onend=()=>{
       if(ended||rec!==r)return
       rec=null;button.textContent='继续听写';button.disabled=false
       if(!error)hint.textContent=heard?'听写结束，请核对原话、数字和否定词。':'未收到完整语句，请重试或用键盘听写。'
     }
     r.start();rec=r;button.textContent='结束听写';hint.textContent='正在听，请讲普通话…'
   }catch{hint.textContent='无法开始听写。可点击输入框，改用键盘上的麦克风。';input.focus()}
 }
 return {busy:()=>!!rec,stop:()=>stop(true)}
}
async function captureBitmap(file){
 if(!file.type.startsWith('image/')||file.size>22*1024*1024)throw Error('请选择 22 MB 内的清晰图片。')
 let source,url
 try{
   try{source=await createImageBitmap(file)}
   catch{source=new Image();url=URL.createObjectURL(file);source.src=url;await source.decode()}
   const scale=Math.min(1,2100/Math.max(source.width,source.height))
   const canvas=document.createElement('canvas')
   canvas.width=Math.max(1,Math.round(source.width*scale));canvas.height=Math.max(1,Math.round(source.height*scale))
   const g=canvas.getContext('2d')
   g.fillStyle='#fff';g.fillRect(0,0,canvas.width,canvas.height)
   g.drawImage(source,0,0,canvas.width,canvas.height)
   return canvas
 }finally{source?.close?.();if(url)URL.revokeObjectURL(url)}
}
async function readPage(canvas,screen,state,progress){
 const job=async()=>{
   await loadEngine()
   if(!state.alive)return ''
   const dir=new URL('./reader/',location.href).href
   const w=await window.Tesseract.createWorker(['chi_sim','eng'],1,{
     workerPath:dir+'worker.min.js',corePath:dir,langPath:dir,workerBlobURL:false,
     logger:m=>{if(state.alive&&m.status==='recognizing text')progress('识别中 '+Math.round(m.progress*100)+'%')},
     errorHandler:()=>{}
   })
   if(!state.alive){w.terminate();return ''}
   state.worker=w
   await w.setParameters({tessedit_pageseg_mode:screen?'11':'6',preserve_interword_spaces:'1'})
   let src=canvas
   if(screen){
     const thumb=document.createElement('canvas')
     thumb.width=thumb.height=16
     const g=thumb.getContext('2d')
     g.drawImage(canvas,0,0,16,16)
     const a=g.getImageData(0,0,16,16).data
     const dark=a.reduce((sum,x,i)=>sum+(i%4!==3?x:0),0)<16*16*3*120
     src=document.createElement('canvas');src.width=canvas.width;src.height=canvas.height
     const ctx=src.getContext('2d');ctx.filter=(dark?'invert(1) ':'')+'grayscale(1) contrast(1.25)';ctx.drawImage(canvas,0,0)
   }
   const data=(await w.recognize(src)).data
   const text=collect.cleanOCR(data.text)
   if(!text||!/\d/.test(text)||!state.alive)return {text,other:''}
   state.first=text
   progress('正在复读数字…')
   try{
     const crop=state.lab?numericView(canvas,text.split('\n').length):null
     await w.reinitialize('eng',1)
     await w.setParameters({tessedit_pageseg_mode:screen?'11':'6',...(crop?{tessedit_char_whitelist:'0123456789.,<>+-',preserve_interword_spaces:'0'}:{})})
     const other=collect.cleanOCR((await w.recognize(crop||src)).data.text)
     return {text,other,cropped:!!crop}
   }catch{return {text,other:''}}
 }
 let alarm
 try{return await Promise.race([job(),new Promise((_,reject)=>{alarm=setTimeout(()=>reject(Error('识别超时')),95000)})])}
 finally{clearTimeout(alarm);state.alive=false;state.worker?.terminate()}
}
function intake(c,after,when=stamp()){
 const entries=[],jobs=new Set()
 let alive=true,busy=false,dirtyBefore=dirty
 dialog.classList.add('intake')
 dialog.innerHTML='<div class="stack"><div class="row"><h2 id="prompt">拍照与口述</h2><button id="inCancel">取消</button></div>'+
  '<b>'+esc(titleOf(c))+' · 本次住院</b><small>仅使用虚构资料。拍照后在手机识别，保存压缩副本。请在拍摄前遮住身份、条码和人脸。请勿拍摄真实患者或医疗屏幕。</small>'+
  '<div class="inWhen">'+field('资料时间','inTime',when,'datetime-local','min="'+c.start+'T00:00" max="'+stamp()+'"')+'<label>新照片类别<select id="inKind">'+collect.kinds.slice(1).map(k=>'<option '+(k==='检验单'?'selected':'')+'>'+k+'</option>').join('')+'</select></label></div>'+
  '<div class="tools"><button id="inSnap" class="primary">'+icon('camera')+'拍照识别</button><button id="inAlbum">相册多选</button></div>'+
  '<input type="file" id="inCamera" accept="image/*" hidden capture="environment"><input id="inFiles" type="file" accept="image/*" multiple hidden>'+
  '<div id="inList" class="stack"></div><div class="row"><b>口述补充</b><button class="subtle" id="inMic">'+icon('mic')+'开始听写</button></div>'+
  area('inTalk','','可以直接说病情变化、查体、化验、已作处理和查房意见，也可在此打字',4)+
  '<label class="labcheck"><input type="checkbox" id="inSpeechOK">使用浏览器普通话听写，允许浏览器语音服务处理虚构音频，可能联网</label>'+
  '<small role="status" id="inSpeech">也可直接点键盘麦克风，留意输入法的联网设置。知微不保存录音。</small>'+
  '<details><summary>试试虚构资料</summary><div class="tools"><button id="inExample">识别演练图</button><button id="inExampleTalk">填入模拟口述</button></div></details>'+
  '<label class="labcheck"><input type="checkbox" id="inCheck">已核对归属、时间和识别文字，资料均为虚构，图文不含身份信息</label>'+
  '<small>设备屏幕请对照设定值与实测值，核实小数点和单位。可先存档，未核对的内容不会自动带入病程。</small><div role="status" id="inStatus" class="msg hideEmpty"></div>'+
  '<div class="tools inFoot"><button id="inSave">只存档案</button><button class="primary" id="inWrite">'+(after?'存档并带入':'存档并写病历')+'</button></div></div>'
 const talk=$('inTalk'),msg=$('inStatus'),verify=$('inCheck')
 const voice=speakInto(talk,$('inMic'),$('inSpeech'),$('inSpeechOK'))
 function mark(){verify.checked=false;msg.textContent='';dirty=true}
 talk.oninput=mark
 $('inTime').oninput=mark
 const pending=()=>jobs.size||busy
 function sync(){for(const id of ['inSave','inWrite','inAlbum','inSnap','inExample'])$(id).disabled=!!pending()}
 function clean(){alive=false;voice.stop();for(const j of jobs){j.alive=false;j.worker?.terminate()}}
 dialog.onclose=()=>{clean();dialog.classList.remove('intake');dialog.replaceChildren();dirty=dirtyBefore;dialog.oncancel=null;dialog.onclose=null}
 dialog.oncancel=e=>{if(busy)e.preventDefault()}
 $('inCancel').onclick=()=>{if(!busy)dialog.close()}
 $('inSnap').onclick=()=>$('inCamera').click()
 $('inAlbum').onclick=()=>$('inFiles').click()
 async function append(files,demo=false){
   if(!alive||pending()||!files.length)return
   if(files.length+entries.length>6){msg.textContent='每批最多 6 张，可分批继续存档。';return}
   mark()
   const kind=demo?'检验单':$('inKind').value,time=$('inTime').value
   for(const file of files){
     if(!alive)return
     const job={alive:true,lab:kind==='检验单'};jobs.add(job);sync()
     const box=document.createElement('section')
     box.className='sourceCard stack'
     $('inList').append(box)
     const id=uid()
     box.innerHTML='<div class="row"><b>'+kind+'</b><button class="text red">移除</button></div><div class="picture"></div><small role="status">读取图片中…</small>'+
       '<label>照片时间<input type="datetime-local" value="'+esc(time)+'" min="'+c.start+'T00:00" max="'+stamp()+'"></label>'+
       '<label>照片类别<select>'+collect.kinds.slice(1).map(k=>'<option '+(k===kind?'selected':'')+'>'+k+'</option>').join('')+'</select></label>'+
       '<label>识别文字'+area('raw'+id,'','自动识别完成后可核对或修正',4)+'</label>'
     const status=box.querySelector('small'),input=$('raw'+id)
     const entry={id,box,input}
     box.querySelector('button').onclick=()=>{
       if(busy)return
       job.alive=false;job.worker?.terminate()
       const idx=entries.indexOf(entry);if(idx>=0)entries.splice(idx,1)
       box.remove();mark()
     }
     box.oninput=mark;input.readOnly=true
     try{
       const canvas=demo?reportDemo():await captureBitmap(file)
       if(!alive||!job.alive)continue
       let jpeg=canvas.toDataURL('image/jpeg',.88)
       if(jpeg.length>=4400000)jpeg=canvas.toDataURL('image/jpeg',.66)
       if(jpeg.length>=4400000||!jpeg.startsWith('data:image/jpeg;base64,/9j/'))throw Error('图片过大或格式不支持')
       entry.jpeg=jpeg;entries.push(entry)
       canvas.className='photo';canvas.onclick=()=>canvas.classList.toggle('large')
       box.querySelector('.picture').append(canvas)
       status.textContent='正在启动本机识别…'
       box.scrollIntoView({block:'nearest'})
       const screen=['呼吸机','监护仪'].includes(kind)
       const result=await readPage(canvas,screen,job,t=>status.textContent=t).catch(()=>({text:job.first||'',other:''}))
       if(!alive||!box.isConnected)continue
       input.value=result?.text||''
       if(input.value&&(/\d/.test(input.value)||screen)){
         const review=document.createElement('div')
         review.className='stack digitsReview'
         const diff=result.other?collect.comparePasses(input.value,result.other,result.cropped):[]
         const labels=screen?collect.deviceTags(input.value):[]
         review.innerHTML=(screen?'<small>核对屏幕标签　'+esc(labels.join(' · ')||'未能定位标签，请人工区分每个数值')+'。文字顺序不代表标签和值的对应关系。</small>':'')+
           '<b>'+(diff.length?'两次读数有差异':result.other?'已复读数字，仍需核对':'数字未能复读')+'</b>'+
           diff.slice(0,8).map(({i,one,two,canReplace},j)=>'<div><small>第 '+(i+1)+' 行　初读 '+esc(one||'未读到')+'　复读 '+esc(two||'未读到')+'</small>'+(canReplace?'<button class="text" data-fix="'+j+'">核实后用 '+esc(two)+'</button>':'')+'</div>').join('')+
           (diff.length>8?'<small>其他差异请对照图片逐行核实。</small>':'')+
           '<label class="labcheck"><input type="checkbox">我已对照图片逐项确认数值、单位、上下箭头及对应项目</label>'
         box.append(review)
         entry.numeric=review.querySelector('input')
         input.addEventListener('input',()=>{entry.numeric.checked=false})
         review.querySelectorAll('[data-fix]').forEach(b=>b.onclick=()=>{
           const row=diff[+b.dataset.fix],lines=input.value.split('\n')
           if(!lines[row.i]||lines[row.i]!==result.text.split('\n')[row.i]){status.textContent='该行已有修改，请手动复核。';return}
           lines[row.i]=lines[row.i].replace(row.one,row.two);input.value=lines.join('\n')
           input.dispatchEvent(new Event('input',{bubbles:true}));b.remove()
         })
       }
       status.textContent=input.value?'已直接填入文字，请对照原图核对。点图放大。':'未识别到文字。可重拍、手改或只保留照片。'
     }catch{status.textContent=entry.jpeg?'识别未完成。可只保存图片，或重拍后再识别。':'图片无法读取，请移除后重拍。'}
     finally{
       input.readOnly=false;jobs.delete(job)
       if(alive){mark();sync()}
     }
   }
 }
 for(const id of ['inFiles','inCamera'])$(id).onchange=e=>{const files=Array.from(e.target.files);e.target.value='';append(files)}
 $('inExample').onclick=()=>append([null],true)
 $('inExampleTalk').onclick=()=>{talk.value=[talk.value,'病情变化：今日查房，患者气促较前减轻，仍咳少量白痰。分析与处理：痰培养结果待回报，按原查房意见继续观察。'].filter(Boolean).join('\n');mark()}

 async function commit(write){
   if(pending())return
   if(voice.busy()){msg.textContent='请先结束听写，核对最后一句。';return}
   if(verify.checked&&entries.some(x=>x.numeric&&!x.numeric.checked&&x.input.value.trim())){msg.textContent='请先在图片下勾选数值核对，或取消下方勾选只存档。';entries.find(x=>x.numeric&&!x.numeric.checked&&x.input.value.trim()).numeric.scrollIntoView({block:'center'});return}
   const list=entries.map(x=>({id:x.id,time:x.box.querySelector('input').value,kind:x.box.querySelector('select').value,text:x.input.value.trim(),photo:true,jpeg:x.jpeg,checked:verify.checked&&!!x.input.value.trim()}))
   if(talk.value.trim())list.push({id:uid(),time:$('inTime').value,kind:collect.kinds[0],text:talk.value.trim(),photo:false,checked:verify.checked})
   if(!list.length){msg.textContent='请先拍照或口述。';return}
   if(list.some(x=>!x.time||x.time.slice(0,10)<c.start||x.time>stamp()||write&&after&&x.time>when)){msg.textContent='请检查资料时间，不能早于入院或晚于本篇记录时间。';return}
   if(list.some(x=>x.text.length>30000||exchange.flags(x.text))){msg.textContent='文字过长或含疑似身份信息，请清理后重新核对。';return}
   if(write&&(!verify.checked||list.some(x=>!x.checked))){msg.textContent='请核对并勾选。无文字的照片可以先只存档案。';return}
   if(volatile){msg.textContent='本机存储不可用，请在正常浏览器中使用。';return}
   busy=true;sync()
   dialog.querySelectorAll('button,textarea,input,select').forEach(e=>e.disabled=true)
   const old=collect.records(c)
   c.materials=[...old,...list]
   const ok=await remember()
   if(!ok){
     c.materials=old;busy=false
     if(alive){dialog.querySelectorAll('button,textarea,input,select').forEach(e=>e.disabled=false);sync();msg.textContent='保存失败。请检查设备空间或是否有其他页面同时编辑。'}
     return
   }
   for(const entry of list)delete entry.jpeg
   if(!alive)return
   dirty=dirtyBefore
   dialog.onclose=()=>{
     clean();dialog.classList.remove('intake');dialog.replaceChildren();dialog.onclose=null;dialog.oncancel=null
     if(!sheet.open){selected=c.id;filter='all'}
     render()
     if(write){
       if(after)after(list)
       else openClinical(c,null,list)
     }
     toast(write?'已存入本机档案并生成草稿':'资料已存入本机档案')
   }
   dialog.close()
 }
 $('inSave').onclick=()=>commit(false)
 $('inWrite').onclick=()=>commit(true)
 dialog.showModal();dialog.scrollTop=0
}
function sendPaper(text){
 if(exchange.flags(text))return toast('疑似含身份资料，请先检查成稿')
 dialog.classList.add('intake')
 let timer,ended=false
 dialog.onclose=()=>{ended=true;clearInterval(timer);dialog.classList.remove('intake');dialog.replaceChildren();dialog.onclose=null}
 dialog.innerHTML='<div class="stack"><h2 id="prompt">发到电脑</h2><small>仅传下方文字。手机先加密，腾讯云临时中转。照片、档案及其他病程不会附加。</small><pre class="inText">'+esc(text)+'</pre>'+
 '<label class="labcheck"><input id="outOK" type="checkbox">已核对，内容虚构且无身份信息，接收设备和网络允许使用</label><div class="msg hideEmpty" id="outHint"></div>'+
 '<div class="tools"><button id="outCancel">取消</button><button class="primary" id="outDo" disabled>生成取件码</button></div></div>'
 $('outCancel').onclick=()=>dialog.close()
 $('outOK').onchange=e=>$('outDo').disabled=!e.target.checked
 $('outDo').onclick=async e=>{
   const me=e.target
   me.disabled=true;$('outOK').disabled=true;$('outHint').textContent='正在加密并发送…'
   try{
     const pin=exchange.code(),payload=await exchange.seal(text,pin)
     const posted=Date.now()
     const result=await account.transfer('put',{...payload,confirm:true,simulated:true})
     if(ended||!me.isConnected){await account.transfer('revoke',{id:payload.id});return}
     dialog.innerHTML='<div class="stack"><h2 id="prompt">电脑取件</h2><p>在允许使用的电脑打开知微首页，点“电脑取件”，输入以下一次性取件码。</p>'+
     '<b class="pin">'+exchange.format(pin)+'</b><small>dewutianxia.github.io/zhiwei/receive.html</small>'+
     '<div id="outHint" class="msg"></div><p>取件后立即失效。若服务重启，请从原稿重新发送。请勿把码交给别人。</p><div class="tools"><button id="outRevoke">撤回未领取稿</button><button id="outDone" class="primary">关闭</button></div></div>'
     const tick=()=>{
       const left=Math.ceil((posted+result.seconds*1000-Date.now())/1000)
       if(left<=0){clearInterval(timer);dialog.querySelector('.pin').textContent='取件码已过期';$('outRevoke').disabled=true}
       $('outHint').textContent=left>0?'最多剩余 '+left+' 秒可取。关闭前请记下取件码。':'如未领取，请重新发送。'
     }
     tick();timer=setInterval(tick,1000)
     $('outDone').onclick=()=>dialog.close()
     $('outRevoke').onclick=async()=>{
       const id=payload.id
       try{
         const r=await account.transfer('revoke',{id})
         if(ended)return
         clearInterval(timer)
         if(r.removed){dialog.close();toast('未领成稿已撤回')}
         else $('outHint').textContent='未找到未领取的成稿，可能已领取或过期。'
       }catch{if(!ended)$('outHint').textContent='未能确认撤回，请留意取件时限。'}
     }
   }catch(err){if(!ended&&me.isConnected){$('outHint').textContent=err.message;me.disabled=false;$('outOK').disabled=false}}
 }
 dialog.showModal()
}

function fileView(c,x){
 const locked=!!c.end
 open(x.kind,(x.photo?'<div id="fileImage" class="picture"><small>正在读取本机照片…</small></div>':'')+
   '<small>'+esc(display(x.time))+' · '+(x.checked?'已核对':'待核对')+'</small>'+
   (locked?'<pre class="inText">'+esc(x.text)+'</pre>':field('资料时间','fileTime',x.time,'datetime-local')+area('fileRaw',x.text,'识别或口述文字',7)+
   '<label class="labcheck"><input type="checkbox" id="fileCheck" '+(x.checked?'checked':'')+'>已对照核实，图文仅含虚构资料</label>'+btn('remove','删除这份资料','','text red','fileDelete'))+
   '<small>修改原资料不会自动改写过去的病程，有引用的文书将标为待核对。</small>',
   btn('library','档案','','','goFiles')+(locked?'':btn('save','保存','','primary','fileSave')),titleOf(c))
 if(x.photo){
   const el=$('fileImage')
   vault.picture(x).then(data=>{
     const img=new Image();img.className='photo';img.src=data;img.alt=x.kind+'原图';img.onclick=()=>img.classList.toggle('large');el.replaceChildren(img)
   }).catch(()=>{el.textContent='未能读取本机照片，请检查备份。'})
 }
 $('goFiles').onclick=async()=>{if(!dirty||await ask('放弃修改？','未保存的内容会丢失。'))library(c)}
 if(locked)return
 for(const key of ['fileTime','fileRaw'])$(key).oninput=()=>$('fileCheck').checked=false
 const stale=()=>{for(const n of c.notes)if(n.cn?.links.some(l=>l.id===x.id))n.done=false}
 $('fileDelete').onclick=async()=>{
   if(!await ask('删除这份资料？','会移除本机存档的图文。既往文书引用的文字仍保留，原始相册与已导出的备份不受影响。','删除'))return
   stale();c.materials=c.materials.filter(m=>m.id!==x.id);close();await changed('已移除资料')
 }
 $('fileSave').onclick=async()=>{
   const time=$('fileTime').value,text=$('fileRaw').value.trim(),checked=$('fileCheck').checked
   if(!time||time>stamp()||time.slice(0,10)<c.start)return toast('请核实时间')
   if((!text&&(!x.photo||checked))||text.length>30000||exchange.flags(text))return toast('请核实内容及身份信息，空图不能标记已核对')
   if(time!==x.time||text!==x.text||!checked)stale()
   Object.assign(x,{time,text,checked});close();await changed('已保存资料')
 }
}
function library(c){
 const visits=collect.visits(cases,c)
 const items=visits.flatMap(v=>[
   ...collect.records(v).map(x=>({...x,rawItem:x,v,source:'material'})),
   ...v.notes.map(x=>({time:x.time,text:noteText(x),kind:types[x.type],checked:x.done,rawItem:x,v,source:'note'})),
   ...v.labs.map(x=>({time:x.time,text:x.text,kind:'检验 · '+x.title,photo:!!x.images?.length,checked:true,rawItem:x,v,source:'lab'}))
 ]).sort(byTime)
 const last=visits[0]
 const again=visits.every(v=>v.end)
 open('个人档案','<div class="row"><b>'+visits.length+' 次住院 · '+items.length+' 份资料</b>'+btn('backup','本次住院备份','down','text','recordBackup')+'</div>'+
  '<small>按独立档案编号关联住院，换床和改代号不影响归属。这里只展示本人的资料、检验与文书。ICU 班次记录在各次住院时间线。</small>'+
  '<div class="tools">'+visits.map((v,i)=>btn('stay',esc(v.start)+(v.end?' 已归档':' 在院'),'','subtle','stay'+i)).join('')+(again?btn('again','再次入院','plus','','again'):'')+'</div>'+
  '<label>筛选资料<select id="findKind"><option value="">全部资料</option>'+[...new Set(items.map(x=>x.kind))].map(x=>'<option>'+esc(x)+'</option>').join('')+'</select></label>'+
  '<small>点标题查看原图或文书。勾选已核对的虚构内容，可按时间演示或导出文字表格。演示默认隐藏照片。</small>'+
  '<div id="filesBody" class="stack">'+(items.map((x,i)=>'<div class="row sourceCard" data-file="'+i+'"><input type="checkbox" aria-label="选择第 '+(i+1)+' 份资料" '+(!x.checked?'disabled':'')+'><button class="fileHit fill" id="file'+i+'"><b>'+esc(x.kind)+(x.photo?' · 有图':'')+'</b><small>'+esc(display(x.time))+' · '+(x.checked?'已核对':'待核对')+'</small><span class="summary">'+esc(x.text||'仅照片')+'</span></button></div>').join('')||empty('暂无资料，回到床位点“拍照 / 口述”'))+'</div>'+
  '<label class="labcheck"><input type="checkbox" id="pictures">已核实所选图片无身份信息，演示中显示图片</label>',
  btn('csv','导出文字 CSV','','','saveTable')+btn('show','演示所选','','primary','slides'),titleOf(c)+' · 仅限虚构练习')
 sheet.oninput=()=>{}
 $('recordBackup').onclick=()=>option('backup',[c])
 if(again)$('again').onclick=()=>editCase(null,last)
 visits.forEach((v,i)=>$('stay'+i).onclick=()=>{close();page=v.end?'archive':'home';selected=v.id;query='';filter='all';todoOnly=false;detail=small.matches;render()})
 items.forEach((x,i)=>$('file'+i).onclick=()=>{
   const n=x.rawItem
   if(x.source==='material')return fileView(x.v,n)
   if(x.source==='lab')return lab(x.v,n)
   if(n.cn)openClinical(x.v,n);else if(n.ward)writeWard(x.v,n);else note(x.v,n)
 })
 $('findKind').onchange=e=>sheet.querySelectorAll('[data-file]').forEach(box=>{
   box.hidden=!!e.target.value&&items[+box.dataset.file].kind!==e.target.value
   if(box.hidden)box.querySelector('input').checked=false
 })
 const chosen=()=>items.filter((x,i)=>x.checked&&$('file'+i).parentElement.querySelector('input').checked).reverse()
 async function confirmUse(exporting){
    const list=chosen()
    if(!list.length){toast('请先勾选已核对的资料');return}
    if(list.some(x=>exchange.flags(x.text))){toast('有疑似身份信息，请检查后再试');return}
    if(await ask('已逐条核对为虚构资料？',exporting?'将下载未加密的文字表格，包含时间和所选正文，不含照片或档案代号列。':'演示会在此屏幕显示所选正文'+($('pictures').checked?'和图片':'')+'，请核实内容及周围环境。','已确认'))return list
 }
 $('saveTable').onclick=async()=>{
   const list=await confirmUse(true);if(!list)return
   const a=document.createElement('a')
   a.href=URL.createObjectURL(new Blob(['\ufeff',collect.table(list)],{type:'text/csv;charset=utf-8'}));a.download='虚构资料-'+stamp().slice(0,10)+'.csv';a.click()
   setTimeout(()=>URL.revokeObjectURL(a.href),60000)
 }
 $('slides').onclick=async()=>{
   const list=await confirmUse(false);if(!list)return
   const photos=$('pictures').checked
   function view(i){
     const x=list[i]
     open('教学演示 · '+(i+1)+' / '+list.length,'<h2>'+esc(x.kind)+'</h2><small>'+esc(display(x.time))+'</small><div class="picture" id="slidePhoto"></div><pre class="inText">'+esc(x.text)+'</pre>',
       btn('back','返回档案','','','slideList')+(i?btn('prev','上一份','','','prevDoc'):'')+(i<list.length-1?btn('next','下一份','','primary','nextDoc'):''),'虚构资料 · 按时间排列')
     if(photos&&x.photo){
       const target=$('slidePhoto')
       Promise.all((x.rawItem.images||[x.rawItem]).map(row=>vault.picture(row))).then(list=>{for(const data of list){const img=new Image();img.src=data;img.className='photo';img.alt='演练资料';target.append(img)}}).catch(()=>{target.textContent='原图无法读取'})
     }
     $('slideList').onclick=()=>library(c)
     if(i)$('prevDoc').onclick=()=>view(i-1)
     if(i<list.length-1)$('nextDoc').onclick=()=>view(i+1)
   }
   view(0)
 }
}

async function start(){
 const material=await account.login(app)
 document.body.classList.remove('signedOut')
 try{cases=await vault.load(material)}
 catch{cases=examples();volatile=true;$('warning').textContent='本机记录不可用，现为临时体验。刷新会清空修改，请检查浏览器存储权限或导出备份。'}
 ready=true;render()
}
start()
