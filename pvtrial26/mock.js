;(function(){
'use strict'
// 海外静态预览用的浏览器内模拟后台：不联网、不保存到任何服务器。
// 数据放在当前标签页的 sessionStorage 里，刷新仍在、关闭标签页即清空。
const KEY='pvStaticPreviewV1'
function load(){try{return JSON.parse(sessionStorage.getItem(KEY)||'null')}catch{return null}}
let db=load()
if(!db||typeof db!=='object')db={owner:false,receipt:null,records:[],invite:null,seeded:false,guestId:null,guestExpires:0}
function persist(){try{sessionStorage.setItem(KEY,JSON.stringify(db))}catch{}}
const realFetch=window.fetch.bind(window)
const now=()=>Date.now()
const tok=()=>{const a=new Uint8Array(16);crypto.getRandomValues(a);return [...a].map(x=>x.toString(16).padStart(2,'0')).join('')}
const json=(obj,status=200)=>new Response(JSON.stringify(obj),{status,headers:{'Content-Type':'application/json; charset=utf-8'}})
const fail=(status,msg)=>json({error:msg},status)
const today=()=>new Date(Date.now()+8*3600000).toISOString().slice(0,10)
const M=()=>window.modules||{}
const QR_PLACEHOLDER='data:image/svg+xml;charset=utf-8,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="220" height="220"><rect width="220" height="220" fill="#fff"/><rect x="18" y="18" width="184" height="184" rx="14" fill="none" stroke="#164738" stroke-width="5"/><text x="110" y="104" font-size="20" text-anchor="middle" fill="#164738">静态预览</text><text x="110" y="132" font-size="14" text-anchor="middle" fill="#566e66">二维码不可用</text></svg>')
function linesFor(d,original){
  const R=M().record
  const out=R.build(original?d.original:(d.review||d.original))
  if(!original)for(const n of d.notes||[])if(n.text)out.push({label:n.from+'补充（'+new Date(n.at).toLocaleDateString('zh-CN',{timeZone:'Asia/Shanghai'})+'）',parts:[{text:n.text,bold:false}]})
  return out
}
function addRecord(b,seed){
  const F=M().form
  const doctor=b.doctor===true
  const answers=b.answers&&typeof b.answers==='object'?b.answers:{}
  const original=F?F.filter(answers,doctor?'doctor':'patient'):answers
  const id=tok()+tok(),t=now()
  const rec={id,created:t,original,doctor,sample:true,review:null,pictures:[],notes:[],shares:[],history:[{label:doctor?'医生新增':'收到问卷',at:t}],revision:1,updated:t,pending:true}
  db.records.unshift(rec)
  if(!seed)db.receipt=id
  persist();return rec
}
function ensureSeed(){
  if(db.seeded)return
  const {form:F,samples:sample}=M()
  if(!F||!sample)return
  const a=sample(F,'female')
  a.name='示例·虚构女性复诊'
  a.date=today()
  a.other='海外静态预览自动生成的虚构示例，无真实患者资料。'
  addRecord({answers:a,doctor:false},true)
  db.seeded=true;persist()
}
function recSummary(d){
  const a=d.review||d.original
  return {id:d.id,name:a.name||'',age:a.age||'',ageUnit:a.ageUnit||'岁',gender:a.gender||'',chief:(a.chief||'').slice(0,100),date:a.date||'',visit:a.visit||'',pictures:0,notes:(d.notes||[]).length,pending:!!d.pending,sample:true,updated:d.updated}
}
function recFull(d,guest){
  const safe={id:d.id,pictures:[],created:d.created,sample:true,notes:(d.notes||[]).map(({key,...n})=>n),lines:linesFor(d)}
  if(guest)return {...safe,expires:db.guestExpires}
  return {...d,...safe,before:linesFor(d,true),shares:(d.shares||[]).map(s=>({id:s.id,title:s.title,expires:s.expires,used:s.used}))}
}
window.fetch=async function(input,init){
  const url=typeof input==='string'?input:(input&&input.url)||''
  if(!/\/pvtrial26\/api\//.test(String(url)))return realFetch(input,init)
  const u=new URL(String(url),location.origin)
  const route=u.pathname.replace(/^.*\/api\//,'')
  const qs=u.searchParams
  let body={}
  try{body=init&&init.body?JSON.parse(init.body):{}}catch{}
  ensureSeed()
  const needOwner=()=>{if(!db.owner)throw {s:401,m:'请先登录医生后台。'}}
  try{
    if(route==='state')return json({local:false,owner:db.owner,remote:true,ready:true,fill:true,receipt:db.receipt,guest:db.guestId&&db.guestExpires>now()?db.guestId:null,serverTime:now()})
    if(route==='login'){
      if(typeof body.password!=='string'||body.password.trim().length<10)return fail(400,'密码需 10 位以上。静态预览可输入任意 10 位以上，如 demo123456。')
      db.owner=true;persist();return json({ok:true})
    }
    if(route==='logout'){db.owner=false;db.guestId=null;persist();return json({ok:true})}
    if(route==='lan'){
      if(body&&typeof body.on==='boolean'){db.invite=body.on?{code:tok(),end:now()+86400000}:null;persist()}
      if(!db.invite||db.invite.end<now()){db.invite={code:tok(),end:now()+86400000};persist()}
      return json({lan:{url:location.origin+'/pvtrial26/?fill='+db.invite.code,end:db.invite.end,qr:QR_PLACEHOLDER}})
    }
    if(route==='enter')return json({ok:true})
    if(route==='list'){
      needOwner()
      const list=db.records.slice().sort((a,b)=>b.updated-a.updated).map(recSummary)
      return json({list,epoch:list.length+'-'+(list[0]?list[0].updated:0)+'-'+(list[0]?list[0].pending:0)})
    }
    if(route==='record'){
      const id=qs.get('id'),d=db.records.find(r=>r.id===id)
      if(!d)return fail(404,'记录不存在或已删除。')
      if(qs.has('guest')){
        if(!(db.guestId===id&&db.guestExpires>now()))return fail(403,'查看已结束。')
        return json(recFull(d,true))
      }
      needOwner();return json(recFull(d,false))
    }
    if(route==='photo')return fail(404,'静态预览不支持图片查看。')
    if(route==='word')return fail(404,'静态预览不支持导出 Word。')
    if(route==='check')return json({ok:true})
    if(route==='submit'){const r=addRecord({answers:body.answers||{},doctor:body.doctor===true});return json({id:r.id})}
    if(route==='append'){
      const d=db.records.find(r=>r.id===body.id)
      if(!d)return fail(404,'记录不存在或已删除。')
      const text=typeof body.text==='string'?body.text.trim():''
      if(!text)return fail(400,'静态预览暂不保存图片，请写一段文字补充。')
      d.notes.push({from:body.doctor===true?'医生':'填写人',key:tok(),at:now(),text,count:0})
      d.revision++;d.updated=now();d.pending=true
      d.history.unshift({label:(body.doctor===true?'医生':'填写人')+'补充',at:now()})
      persist();return json({ok:true})
    }
    if(route==='review'){
      needOwner()
      const d=db.records.find(r=>r.id===body.id)
      if(!d)return fail(404,'记录不存在。')
      d.review=body.answers;d.updated=now();d.revision++;d.pending=false
      d.history.unshift({label:'保存核对稿',at:now()});persist();return json({id:d.id})
    }
    if(route==='grant'){
      needOwner()
      const d=db.records.find(r=>r.id===body.id)
      if(!d)return fail(404,'记录不存在。')
      const pass=tok()
      d.shares=[{id:tok(),secret:pass,title:String(body.title||'').slice(0,40),expires:now()+1800000,used:0}]
      persist()
      return json({url:location.origin+'/pvtrial26/read#access='+d.id+'.'+pass,qr:QR_PLACEHOLDER,expires:now()+1800000,mobile:true})
    }
    if(route==='accept'){
      const [cid,pass]=String(body.ticket||'').split('.')
      const d=db.records.find(r=>r.id===cid)
      const g=d&&d.shares&&d.shares[0]
      if(!g||g.secret!==pass||g.used)return fail(403,'查看链接已领取、撤销或过期。')
      g.used=now();db.guestId=cid;db.guestExpires=now()+1800000;persist();return json({id:cid})
    }
    if(route==='revoke'){
      needOwner()
      const d=db.records.find(r=>r.id===body.id)
      if(d)d.shares=[];persist();return json({ok:true})
    }
    if(route==='delete'){
      needOwner()
      db.records=db.records.filter(r=>r.id!==body.id);persist();return json({ok:true})
    }
    return fail(404,'地址无效。')
  }catch(e){
    if(e&&e.s)return fail(e.s,e.m)
    return fail(500,'静态预览处理失败：'+((e&&e.message)||e))
  }
}
function banner(){
  if(document.getElementById('pvStaticBanner'))return
  const b=document.createElement('div');b.id='pvStaticBanner'
  b.style.cssText='background:#fff7e5;color:#845a25;font-size:13px;line-height:1.5;padding:8px 14px;text-align:center'
  b.textContent='海外静态预览：数据只存在本标签页，关闭即清空；图片不会上传，导出 Word 不可用。仅供体验界面。'
  document.body.prepend(b)
  document.addEventListener('click',e=>{
    const a=e.target&&e.target.closest&&e.target.closest('a[href*="/api/word"]')
    if(a){e.preventDefault();alert('海外静态预览版不支持导出 Word。\n正式系统（腾讯云）里可以正常导出。')}
  },true)
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',banner);else banner()
})()
