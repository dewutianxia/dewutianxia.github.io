;(function(){
'use strict'
const {form:F,record:R,samples:sample,template}=window.modules
const PV=window.PV_CONFIG||{},TOKEN=!!PV.tokenMode,API_BASE=PV.apiBase||''
let activeFill=""
const tokenStore={
 get(k){try{return (k==='owner'?localStorage:sessionStorage).getItem('pv_'+k)||''}catch{return ''}},
 set(k,v){try{(k==='owner'?localStorage:sessionStorage).setItem('pv_'+k,v)}catch{}},
 clear(k){try{(k==='owner'?localStorage:sessionStorage).removeItem('pv_'+k)}catch{}}
}
function authHeaders(extra){
 const h=Object.assign({},extra||{})
 if(TOKEN)for(const k of ['owner','fill','add','view']){const v=(k==='fill'&&activeFill)||tokenStore.get(k);if(v)h['X-PV-'+k[0].toUpperCase()+k.slice(1)]=v}
 return h
}
const $=id=>document.getElementById(id),root=$('root'),header=$('actions'),modal=$('modal'),content=$('content')
function el(tag,cls='',...kids){const n=document.createElement(tag);n.className=cls;for(const x of kids)if(x!=null&&x!==false)n.append(x);return n}
const div=(cls,...kids)=>el('div',cls,...kids),stack=(...kids)=>div('stack',...kids),muted=t=>div('muted',t),h2=t=>el('h2','',t),title=t=>el('h1','',t)
function anchor(t,url,cls='btn'){const x=el('a',cls,t);x.href=url;return x}
function msg(s){const x=$('notice');x.textContent=s;x.hidden=false;clearTimeout(msg.t);msg.t=setTimeout(()=>{x.hidden=true},3800)}
function error(e){if(modal.open){content.querySelector('.apierror')?.remove();const p=div('error apierror',e.message);content.append(p);p.scrollIntoView({block:'nearest'})}else msg(e.message)}
function btn(t,fn,cls=''){
 const x=el('button',cls,t);x.type='button'
 x.onclick=async e=>{try{const ret=fn(e);if(ret&&ret.then){x.disabled=true;await ret}}catch(ex){error(ex)}finally{x.disabled=false}}
 return x
}
function show(t,...nodes){
 $('modalTitle').textContent=t;content.replaceChildren(...nodes)
 if(!modal.open)modal.showModal()
 modal.scrollTop=0
}
$('close').onclick=()=>modal.close()
const dt=ms=>new Date(ms).toLocaleString('zh-CN',{hour12:false,month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'})
const today=()=>new Date(Date.now()+8*3600000).toISOString().slice(0,10)
function token(){return [...crypto.getRandomValues(new Uint8Array(20))].map(c=>c.toString(16).padStart(2,'0')).join('')}
async function api(path,body){
 let res
 try{res=await fetch((TOKEN?API_BASE:'')+'/pvtrial26/api/'+path,body?{method:'POST',headers:authHeaders({'Content-Type':'application/json','X-PV':'1'}),body:JSON.stringify(body)}:{cache:'no-store',headers:authHeaders()})}
 catch{throw Error('连接中断，请检查手机网络，稍后重试。')}
 const out=await res.json()
 if(!res.ok){
  if(res.status===401&&state?.owner){state.owner=false;dirty=false;if(TOKEN)tokenStore.clear('owner');location.replace('/pvtrial26/admin')}
  throw Error(out.error||'请稍后重试')
 }
 return out
}
async function authBlob(url){
 const res=await fetch(TOKEN?API_BASE+url:url,{headers:authHeaders()})
 if(!res.ok)throw Error('资料读取失败，请重新登录或刷新后再试。')
 return res.blob()
}
function blobSrc(url){return TOKEN?authBlob(url).then(b=>URL.createObjectURL(b)):url}
function top(...buttons){header.replaceChildren(...buttons.filter(Boolean))}
function pageTop(...nodes){root.replaceChildren(...nodes);scrollTo(0,0)}
function blank(t,desc){pageTop(div('sheet center stack',title(t),muted(desc),anchor('返回首页','/pvtrial26/')))}
function input(placeholder,type='text'){const x=el('input');x.placeholder=placeholder;x.type=type;x.setAttribute('aria-label',placeholder);return x}
function check(text){
 const x=el('input');x.type='checkbox'
 return [el('label','consent',x,el('span','',text)),x]
}
function expander(t,...body){return el('details','',el('summary','',t),...body)}
function status(s){return div('notice',s)}
function demoNotice(){return status('个人健康记录 · 请确认已征得填写人同意，资料保存在你的个人加密空间，仅本人及被授权的查看人可查阅。')}
let dirty=false,busy=false,state={},poller,viewerTimer,visibilityRefresh=null
window.addEventListener('beforeunload',e=>{if(dirty||busy){e.preventDefault();e.returnValue=''}})
function viewImage(src,text){const im=el('img','large');im.alt=text;Promise.resolve(src).then(u=>{im.src=u}).catch(error);show(text,im,muted('可用双指缩放查看细节。'))}
function imageBtn(src,text){
 const im=el('img');im.alt=text;im.loading='lazy';Promise.resolve(src).then(u=>{im.src=u}).catch(error)
 const b=btn('',()=>viewImage(src,text),'imageBtn');b.append(im);return b
}
function gallery(d,guest=false){
 const wrap=div('gallery')
 for(const x of d.pictures){
   const url='/pvtrial26/api/photo?id='+d.id+'&pic='+x.id+(guest?'&guest=1':'')
   wrap.append(stack(imageBtn(blobSrc(url),x.kind),div('',el('b','',x.kind),muted(x.caption),muted(x.from+' · '+dt(x.at)))))
 }
 return d.pictures.length?div('card stack',h2('资料图片（'+d.pictures.length+'）'),wrap):null
}
async function convert(file){
 if(file.size>26000000)throw Error('单张原图请小于 26 MB。')
 const url=URL.createObjectURL(file)
 try{
  const img=new Image();img.src=url
  try{await img.decode()}catch{throw Error('无法读取此图片，请使用 JPG、PNG 或 WebP。')}
  const c=el('canvas'),scale=Math.min(1,2000/Math.max(img.naturalWidth,img.naturalHeight))
  c.width=Math.max(1,Math.round(img.naturalWidth*scale));c.height=Math.max(1,Math.round(img.naturalHeight*scale))
  const ctx=c.getContext('2d');ctx.fillStyle='white';ctx.fillRect(0,0,c.width,c.height);ctx.drawImage(img,0,0,c.width,c.height)
  let src=c.toDataURL('image/jpeg',.91)
  if(src.length>1.65e6)src=c.toDataURL('image/jpeg',.65)
  if(!src.startsWith('data:image/jpeg')||src.length>1.65e6)throw Error('这张图片过大，请缩小后再试。')
  return src
 }finally{URL.revokeObjectURL(url)}
}
async function readReport(file,room,add){
 if(!room)throw Error('本次已满 8 张，剩余报告可以在提交后继续追加。')
 if(file.size>26e6)throw Error('PDF 请小于 26 MB，或分次选择清晰截图。')
 let task
 try{
   const pdf=await import('/pvtrial26/pdf/pdf.min.mjs')
   pdf.GlobalWorkerOptions.workerSrc='/pvtrial26/pdf/pdf.worker.min.mjs'
   task=pdf.getDocument({data:new Uint8Array(await file.arrayBuffer()),isEvalSupported:false,
     cMapUrl:location.origin+'/pvtrial26/pdf/cmaps/',cMapPacked:true,standardFontDataUrl:location.origin+'/pvtrial26/pdf/standard_fonts/',
     wasmUrl:location.origin+'/pvtrial26/pdf/wasm/',iccUrl:location.origin+'/pvtrial26/pdf/iccs/',useSystemFonts:true,
     maxImageSize:3.45e6,stopAtErrors:true})
   const doc=await task.promise
   let pages=Array.from({length:Math.min(doc.numPages,room)},(_,i)=>i+1)
   if(doc.numPages>room){
     const txt=prompt('PDF 共 '+doc.numPages+' 页，这次还可以传 '+room+' 页。请输入页码，用逗号分隔，其余可在提交后补传。',pages.join(','))
     if(txt===null)return
     pages=[...new Set(txt.trim().split(/[，,\s]+/).map(Number))]
     if(!pages.length||pages.length>room||pages.some(i=>!Number.isInteger(i)||i<1||i>doc.numPages))throw Error('页码有误，请重新选择 PDF。')
   }
   for(const n of pages){
     const page=await doc.getPage(n),natural=page.getViewport({scale:1})
     const vp=page.getViewport({scale:Math.min(4,1800/Math.max(natural.width,natural.height))})
     const canvas=el('canvas');canvas.width=Math.ceil(vp.width);canvas.height=Math.ceil(vp.height)
     try{
       await page.render({canvasContext:canvas.getContext('2d'),viewport:vp,background:'white'}).promise
       const src=canvas.toDataURL('image/jpeg',.81)
       if(!src.startsWith('data:image/jpeg,')&&!src.startsWith('data:image/jpeg;'))throw Error()
       add({src,kind:'检查报告',caption:'PDF 第 '+n+' / '+doc.numPages+' 页'})
     }finally{canvas.width=canvas.height=1;page.cleanup()}
   }
 }catch(e){
   if(/页码有误|图片较多/.test(e.message))throw e
   throw Error(e.name==='PasswordException'?'这份 PDF 有密码，请改用报告截图。':'PDF 读取失败，可改用清晰的逐页截图。')
 }finally{if(task)await task.destroy()}
}
let processing=0
function uploader(images,kind='检查报告',change=()=>{}){
 const list=stack(),info=muted(''),pickers=div('buttons')
 function draw(){
   list.replaceChildren()
   images.forEach((x,i)=>{
     const category=el('select');category.setAttribute('aria-label','图片类别')
     for(const name of ['检查报告','出院记录','既往病历','处方用药','舌苔','面部','下眼睑','腹部','小腿','足跟','患处','局部照片','其他'])category.add(new Option(name,name))
     category.value=x.kind;category.onchange=()=>{x.kind=category.value;change()}
     const caption=input('日期、部位或说明（选填，500 字内）')
     caption.value=x.caption;caption.oninput=()=>{x.caption=caption.value;change()}
     list.append(div('imageEdit',imageBtn(x.src,x.kind),div('stack compact',category,caption,div('row',muted('第 '+(i+1)+' 张'),btn('移除',()=>{images.splice(i,1);draw();change()},'text danger')))))
   })
   info.textContent='已选 '+images.length+' / 8 张。大图请分次上传，可提交后继续补充。'
 }
 const add=x=>{
   if(images.length>=8||x.src.length>1.65e6||images.reduce((sum,x)=>sum+x.src.length,x.src.length)>3.45e6)throw Error('图片较多，可先提交已选图片，稍后继续补充。')
   images.push(x);change()
 }
 async function handleFiles(selected){
   if(processing||busy)return msg('资料处理中，请稍候。')
   if(!selected.length)return
   if(selected.length+images.length>8)return error(Error('每次最多 8 张，剩余图片可在提交后追加。'))
   processing++;info.textContent='正在读取，请稍候…'
   try{for(const f of selected){
      if(f.type==='application/pdf'||/\.pdf$/i.test(f.name))await readReport(f,8-images.length,add)
      else add({src:await convert(f),kind,caption:''})
   }}catch(e){error(e)}finally{processing--;draw()}
 }
 for(const camera of [false,true]){
  const file=el('input');file.type='file';file.hidden=true;file.accept=camera?'image/*':'image/*,application/pdf,.pdf';file.multiple=!camera
  if(camera)file.setAttribute('capture','environment')
  file.onchange=async()=>{
   const selected=Array.from(file.files||[]);file.value=''
   await handleFiles(selected)
  }
  pickers.append(file,btn(camera?'拍照':'＋ 图片或 PDF',()=>file.click()))
 }
 pickers.append(btn('用示例图',async()=>{
   if(processing||images.length>=8)return msg('请等待图片处理或移除一张图片。')
   processing++
   try{
     const file=await (await fetch('/pvtrial26/plant.svg')).blob()
     add({src:await convert(file),kind:'其他',caption:'虚构示例 · 植物插图'})
     draw()
   }finally{processing--}
 },'text'))
 draw()
 const zone=div('upload',h2('照片与检查报告'),muted('点选或拖放文件。PDF 在当前设备逐页转成图片，不保存原文件。请逐张核对清晰度。'),pickers,info)
 zone.ondragover=e=>{e.preventDefault();zone.classList.add('drag')}
 zone.ondragleave=()=>zone.classList.remove('drag')
 zone.ondrop=e=>{e.preventDefault();zone.classList.remove('drag');handleFiles(Array.from(e.dataTransfer.files))}
 return stack(zone,expander('可以补哪些资料？',muted('按需选择舌苔、面部、下眼睑、腹部、小腿、足跟、患处照片，或检查报告、处方和出院记录。可为每张图标注日期和部位。请确认已获得填写人同意再上传。')),list)
}
function paper(lines){
 const view=div('card paper')
 view.append(h2('预诊病历草稿'),muted('绿色加粗表示阳性，阴性和待核实内容均保留。'))
 for(const l of lines){
   const p=el('p',l.label==='主诉'?'chief':l.label==='刻下症状'?'symptom':'')
   if(l.label)p.append(el('b','',l.label+'：'))
   for(const part of l.parts)p.append(part.bold?el('strong','',part.text):document.createTextNode(part.text))
   view.append(p)
 }
 return view
}
let a,page,mode,open,flag,edited,example,images,request,editing
// Text stays in this tab. Never put image bytes or existing medical records in browser storage.
let draftKey='',draftWaiting=false
function readDraft(){
 if(!draftKey)return null
 try{
   const d=JSON.parse(sessionStorage.getItem(draftKey))
   if(d?.answers&&Date.now()-d.time<7200000&&d.mode===mode)return d
   sessionStorage.removeItem(draftKey)
 }catch{}
 return null
}
function clearDraft(){
 if(draftKey)try{sessionStorage.removeItem(draftKey)}catch{}
 draftWaiting=false
}
function saveDraft(manual=false){
 if(!draftKey||!a)return
 if(draftWaiting&&!manual)return
 if(draftWaiting&&!confirm('要用当前填写内容替换上次草稿吗？'))return
 draftWaiting=false
 try{
   const time=Date.now()
   sessionStorage.setItem(draftKey,JSON.stringify({time,answers:a,mode,example,request,page,photoCount:images.length}))
   if($('draftLabel'))$('draftLabel').textContent='文字已存 '+new Date(time).toLocaleTimeString('zh-CN',{hour12:false,hour:'2-digit',minute:'2-digit'})
   if(manual)msg('文字已存在当前标签页，附图需重新选择。')
 }catch{
   if($('draftLabel'))$('draftLabel').textContent='草稿保存失败'
   if(manual)msg('浏览器无法保存草稿，请保留本页。')
 }
}
function draftActions(){
 if(busy||processing)return msg('请等当前操作完成。')
 const d=readDraft()
 show('本页草稿',muted('仅在本浏览器当前标签页保存文字，2 小时内可恢复。图片需重新选择。提交后自动清除，换人填写前请先清空。'),
   ...(d?[status(dt(d.time)+' 的草稿 · '+labels[d.page]+(d.photoCount?' · '+d.photoCount+' 张附图需重选':'')),
    btn('继续上次填写',()=>{
      if(dirty&&!confirm('恢复草稿会替换当前内容，是否继续？'))return
      modal.close();a=d.answers;request=d.request;example=d.example;dirty=edited=true;draftWaiting=false;images=[];open={}
      F.prune(a,mode);go(F.steps(a).includes(d.page)?d.page:0)
      if(d.photoCount)msg('请重新添加 '+d.photoCount+' 张图片。')
    },'primary')]:[]),
   btn('保存当前文字',()=>{modal.close();saveDraft(true)}),
   btn('清空并重填',()=>{
     if(!confirm('清空未提交的草稿和当前选择的图片吗？'))return
     clearDraft();dirty=false;location.replace(mode==='doctor'?'/pvtrial26/?work=1':'/pvtrial26/')
   },'danger'))
}
const fake=[['female','女性复诊'],['male','男性初诊'],['child','儿童初诊'],['older','绝经后']]
const labels=['基本信息','病史和用药','饮食和二便','月经和白带','睡眠和精神','身体感受']
function form(record=null,work=false){
 editing=record;mode=record||work?'doctor':'patient'
 draftKey=editing?'':'pvDraft-'+mode
 draftWaiting=!!readDraft()
 function load(k){
  if(busy||processing)return msg('正在处理，请稍候。')
  if((dirty||k&&draftWaiting)&&!confirm('要替换目前填写的内容和草稿吗？'))return
  if(k||dirty)clearDraft()
  modal.close();example=k;dirty=busy=edited=false;images=[];request=token();open={}
  a=record?structuredClone(record.review||record.original):k?sample(F,k):{date:today()}
  if(k){a.name='示例·'+a.name;a.date=today()}
  F.prune(a,mode)
  go(0)
  if(k)saveDraft()
 }
 function chooser(){show('快速演示',muted('选择虚构病例，可以试填、添加示例图片并提交到独立演示后台。'),...fake.map(([k,label])=>btn(label,()=>load(k))),btn('清空，重新填写',()=>load(''),'text'))}
 top(!record&&btn('试填示例',chooser,'text'),state.local&&anchor('预诊记录','/pvtrial26/admin'))
 load('')
 if(draftWaiting)draftActions()
}
function go(i,id){
 if(busy||processing)return msg('正在处理，请稍候。')
 modal.close();page=i;flag=!!id
 const side=el('aside','',div('banner',h2('就诊前问卷'),muted('按照实际情况逐项选择')),el('nav'),muted(editing?'原始答卷会保留，核对后请保存。':'文字草稿暂存当前标签页，2 小时内可恢复。图片需重新选择。'))
 const nav=side.querySelector('nav');nav.id='nav'
 const heading=title('');heading.id='title'
 const progress=div('progress');progress.id='progress'
 const count=div('step');count.id='step'
 const tip=div('stack compact');tip.id='tip'
 const rows=div('fields card');rows.id='rows'
 const next=btn('下一步 →',()=>{
   const missing=F.check(a,mode,page)
   if(missing.length)return locate(missing[0])
   const ids=F.steps(a)
   if(page===5)return preview()
   go(ids[ids.indexOf(page)+1])
 },'primary')
 const foot=el('footer','',btn('目录',catalog,'text'),page>0&&btn('上一步',()=>{const ids=F.steps(a);go(ids[ids.indexOf(page)-1])}),next)
 if(page===5)next.textContent='核对资料 →'
 const meter=el('progress','meter');meter.id='meter'
 const amount=muted('');amount.id='amount'
 const draftLabel=muted('本页暂存文字');draftLabel.id='draftLabel'
 const summary=div('fillTop',div('row',heading,count),progress,
   div('row',amount,!!draftKey&&div('buttons',btn('立即保存',()=>saveDraft(true),'text'),btn('草稿',draftActions,'text'))),meter,
   !!draftKey&&div('saveLine',draftLabel,muted('附图需重选')))
 const body=stack(summary,tip,rows)
 if(page===5||page===1){
   body.append(div('card stack',h2(page===1?'检查资料（选填）':'补充图片（选填）'),editing&&muted('原有图片会保留。新图片请在记录详情点“追加资料”。'),
    !editing&&uploader(images,page===1?'检查报告':'其他',()=>{dirty=true;saveDraft()})))
 }
 body.append(foot)
 root.replaceChildren(div('layout',side,body))
 render()
 if(dirty)saveDraft()
 if(id)$('row-'+id)?.scrollIntoView({block:'center'})
 else scrollTo(0,0)
}
function locate(f){go(f.page,f.id);msg('请核对「'+f.label+'」')}
function catalog(){
 const ids=F.steps(a)
 show('填写进度',...ids.map((i,j)=>{
  const missed=F.check(a,mode,i)
  return btn((j+1)+'　'+labels[i]+'　'+(missed.length?'待填 '+missed.length:'✓'),()=>go(i),page===i?'active':'')
 }),btn('检查全部并预览',preview,'primary'))
}
function refresh(){
 const ids=F.steps(a)
 $('nav').replaceChildren();$('progress').replaceChildren()
 ids.forEach((i,j)=>{
  const missing=F.check(a,mode,i),cls=i===page?'on':!missing.length?'ok':''
  const b=btn('',()=>go(i),cls);b.append(el('span','',missing.length?String(j+1):'✓'),labels[i],el('small','',missing.length?'余 '+missing.length:'完成'))
  $('nav').append(b);$('progress').append(el('b',cls))
 })
 $('step').textContent='第 '+(ids.indexOf(page)+1)+' / '+ids.length+' 步'
 const total=F.fields.filter(f=>!f.optional&&F.active(f,a,mode)).length,done=total-F.check(a,mode).filter(f=>!f.optional).length
 $('amount').textContent='必填已完成 '+done+' / '+total+' 项'
 $('meter').max=total;$('meter').value=done
 if(dirty)saveDraft()
}
function render(){
 const v=F.view(a,mode,page,open,flag)
 $('title').textContent=page===0?(editing?'修改与补充':mode==='doctor'?'新增预诊记录':'基本信息'):v.heading
 const box=$('tip');box.replaceChildren()
 if(page===0)box.append(demoNotice(),muted('日期已填好。常用选项点一下就能填，也能直接改。题目会随年龄、性别和回答调整。'))
 if(draftWaiting)box.append(div('row tip','有上次草稿',btn('查看草稿',draftActions,'text')))
 if(page===0&&!editing&&!example&&mode==='patient'&&state.receipt)box.append(div('row tip',muted('上一份尾号 '+state.receipt.slice(-6)),anchor('继续补充上一份 →','/pvtrial26/receipt','text')))
 if(example)box.append(div('row tip',el('b','','虚构示例'),btn('直接看病历 →',preview,'text')))
 if(mode==='doctor'){
   const refs=[...new Set(v.rows.flatMap(q=>q.para.split('、').map(Number)).filter(n=>n<=16))]
   const toolbar=div('buttons',btn('对照原模板',()=>show('本页预诊模板',...refs.map(n=>div('raw',template[n-1]))),'text'),btn('其他补充',()=>go(5,'other'),'text'),btn('查漏并预览',preview,'text'))
   box.append(toolbar)
   const questions=F.followups(a)
   if(questions.length)box.append(div('buttons tip','待补问',...questions.map(f=>btn(f.label,()=>go(f.page,f.id),'text'))))
 }
 if(v.canMulti)box.append(div('tip','多选题请勾全已有症状，其余会整理为“无”。不确定请选择“说不清”。'))
 if(!box.children.length)box.append(muted('请按实际情况填写，标有“选填”的内容可留空。'))
 $('rows').replaceChildren()
 renderFields(v)
 refresh()
}
function update(id,value,note=false){
  a[id+(note?'Note':'')]=value;dirty=edited=true
  if(note){delete a[id+'Review'];$('keep-'+id)?.remove()}
  if(id==='age'){
    F.prune(a,mode)
    const input=$('in-age'),pos=input.selectionStart
    render()
    const next=$('in-age')
    next.focus({preventScroll:true})
    try{next.setSelectionRange(pos,pos)}catch{}
    return
  }
  const row=$('row-'+id)
  if(!note)for(const b of row.querySelectorAll('.chip'))b.setAttribute('aria-pressed',String(F.index[id].chips?value.split('、').includes(b.dataset.val):value===b.dataset.val))
  if(!F.check(a,mode,page).some(q=>q.id===id)){
    row.classList.remove('error');row.querySelector('.hint')?.remove()
  }
  refresh()
}
function renderFields(v){
  let extras
  for(const q of v.rows){
    if(q.id==='ageUnit')continue
    if(q.extension&&!extras){
      const label=({1:'体温、血压、手术及过敏史等',2:'大便偏稀的诱因',5:'望诊、触诊与异常出血'})[page]
      extras=expander(label+'（选填）');extras.className='extensions'
      extras.open=open['ext'+page]??v.rows.some(r=>r.extension&&r.answer)
      extras.ontoggle=()=>{if(extras.isConnected)open['ext'+page]=extras.open}
      $('rows').append(extras)
    }
    const row=el('div','field'+(q.small?' half':'')+(q.error?' error':''))
    row.id='row-'+q.id
    const head=el('div','row'),title=el('h3','',q.title)
    title.id='label-'+q.id;head.append(title)
    if(q.multi||q.optional&&!q.extension)title.append(el('span','mark',q.multi?'多选':'选填'))
    if(q.same)head.append(btn('同出生地',()=>{if(!a.birth)return $('in-birth').focus();a.city=a.birth;dirty=edited=true;render()},'text'))
    if(q.hasNote&&!q.needsNote&&!q.note)head.append(btn(q.noteOn?'收起':'＋ 补充',()=>{open[q.id]=!open[q.id];render();$('note-'+q.id)?.focus()},'text'))
    if(q.id==='other')title.firstChild.textContent='其他补充'
    row.append(head)
    if(q.help)row.append(el('div','help',q.help))
    row.setAttribute('role','group');row.setAttribute('aria-labelledby',title.id)
    function box(note){
      const area=note||q.type==='area'
      const input=el(area?'textarea':'input',q.tall?'tall':'')
      input.id=(note?'note-':'in-')+q.id
      if(q.type==='date')input.type='date'
      if(q.type==='number')input.inputMode='decimal'
      input.value=note?q.note:q.answer;input.autocomplete='off'
      input.setAttribute('aria-label',q.title+(note?'补充':''))
      input.placeholder=note?(q.needsNote?'请写明具体情况（必填）':'补充时间、部位或程度'):q.placeholder
      input.oninput=e=>{if(!e.isComposing)update(q.id,input.value,note)}
      input.oncompositionend=()=>update(q.id,input.value,note)
      row.append(input)
    }
    if(!['one','many'].includes(q.type))box(false)
    if(q.id==='age'){
      const unit=div('buttons units')
      for(const u of ['岁','月']){
        const b=btn(u,()=>{a.ageUnit=u;F.prune(a,mode);dirty=edited=true;render()},(a.ageUnit||'岁')===u?'active':'')
        b.setAttribute('aria-pressed',String((a.ageUnit||'岁')===u));unit.append(b)
      }
      row.append(unit)
    }
    if(q.options.length){
      const options=el('div','buttons'+(F.index[q.id].options?'':' quick'))
      for(const op of q.options){
        const b=btn(op.text,()=>{
          if(F.index[q.id].chips){
            const exclusive=['无','不清楚','没做过检查','暂无报告'],old=(a[q.id]||'').split('、').filter(Boolean),s=op.text
            if(exclusive.includes(s)&&old.some(x=>!exclusive.includes(x))&&!confirm('此操作会替换本项已填文字，是否继续？'))return
            a[q.id]=(old.includes(s)?old.filter(x=>x!==s):exclusive.includes(s)?[s]:old.filter(x=>!exclusive.includes(x)).concat(s)).join('、')
          }else if(F.index[q.id].options)F.toggle(a,q.id,op.text)
          else a[q.id]=op.text
          dirty=edited=true;F.prune(a,mode);render()
        },'chip'+(op.special?' secondary':''))
        b.dataset.val=op.text;b.setAttribute('aria-pressed',String(op.on));options.append(b)
      }
      row.append(options)
    }
    if(q.hasNote&&q.noteOn)box(true)
    if(q.multi&&Array.isArray(a[q.id])&&a[q.id].length===1&&![F.NONE,F.UNSURE,F.index[q.id].extra].includes(a[q.id][0])&&q.id!=='place'&&!q.needsNote){
      const quick=div('buttons quick',muted('补充（选填）'))
      const grades=['轻','中等','重'],recent=['最近几天','偶尔','经常']
      for(const word of [...grades,...recent]){
        const on=q.note.split('，').includes(word)
        const b=btn(word,()=>{
          const tokens=q.note.split('，').filter(Boolean).filter(s=>s!==word&&!(grades.includes(word)&&grades.includes(s))&&!(recent.slice(1).includes(word)&&recent.slice(1).includes(s)))
          if(!on)tokens.push(word)
          a[q.id+'Note']=tokens.join('，');dirty=edited=true;render()
        },'chip')
        b.setAttribute('aria-pressed',String(on));quick.append(b)
      }
      row.append(quick)
    }
    if(q.recheck){
      const keep=btn('选项已变，点此确认保留原补充',()=>{delete a[q.id+'Review'];render()},'text')
      keep.id='keep-'+q.id;row.append(keep)
    }
    if(q.error)row.append(el('div','hint',q.error))
    ;(q.extension?extras:$('rows')).append(row)
  }
}

function preview(){
 if(processing||busy)return msg('请等图片处理完成。')
 const checks=F.check(a,mode)
 if(checks.length)return show('还需核对 '+checks.length+' 项',...checks.map(f=>btn(labels[f.page]+'　'+f.label,()=>locate(f))))
 const answers=F.filter(a,mode),out=R.build(answers)
 const [consent,agreed]=check(editing?'我已核对本次修改，原答卷保留。':'我已获得填写人同意，同意将所填内容和图片保存到加密空间，仅本人及被授权的查看人查阅。')
 const controls=div('buttons',...F.steps(a).map(i=>btn('修改'+labels[i],()=>go(i),'text')))
 const submit=btn(editing?'保存核对稿':'确认提交',async()=>{
    if(!agreed.checked){consent.scrollIntoView({block:'center'});return msg('请先确认页面底部的说明。')}
    if(busy)return
    busy=true;submit.textContent='正在保存…'
    try{
      const res=editing?await api('review',{id:editing.id,revision:editing.revision,answers}):await api('submit',{answers,doctor:mode==='doctor',sample:!!example,request,photos:images,consent:true})
      if(!editing&&TOKEN&&res.add)tokenStore.set('add',res.add)
      clearDraft();dirty=false;busy=false;a={};images=[];editing=null
      if(mode==='doctor'&&location.pathname==='/pvtrial26/admin'&&location.hash==='#case='+res.id){
        await detail(res.id);msg('核对稿已保存，原始答卷仍可查阅。')
      }else location.replace(mode==='doctor'?'/pvtrial26/admin#case='+res.id:'/pvtrial26/receipt')
    }finally{busy=false;submit.textContent=editing?'保存核对稿':'确认提交'}
 },'primary')
 const pics=div('gallery')
 images.forEach(x=>pics.append(div('',imageBtn(x.src,x.kind),muted(x.kind+' '+x.caption))))
 pageTop(div('sheet stack',div('row',title('请核对填写内容'),btn('返回修改',()=>go(page),'text')),controls,
    paper(out),editing&&muted('已追加的文字和图片将单独保留。'),images.length?stack(h2('将提交 '+images.length+' 张图片'),pics,btn('管理图片',()=>go(5),'text')):!editing&&btn('＋ 补充文字或图片',()=>go(5,'other')),
    demoNotice(),consent,el('footer','',btn('返回修改',()=>go(page)),submit)))
}
function supplement(id,doctor,done){
 const images=[],request=token(),text=el('textarea')
 text.placeholder='可写明遗漏的情况、变化或检查时间，也可仅上传图片。'
 const [confirm,c]=check('确认追加到尾号 '+id.slice(-6)+' 的记录，资料保存在加密空间，仅本人及被授权的查看人查阅。')
 let changed=false
 const change=()=>{changed=dirty=true}
 text.oninput=change
 const save=btn('提交补充',async()=>{
  if(!c.checked)return msg('请先勾选确认。')
  if(!text.value.trim()&&!images.length)return msg('请先写下补充或选择图片。')
  if(busy||processing)return msg('请稍候。')
  busy=true
  try{
   await api('append',{id,doctor,text:text.value,request,photos:images,consent:true})
   dirty=false;await done();msg('补充已送到原记录。')
  }finally{busy=false}
 },'primary')
 pageTop(div('sheet stack',title('追加资料'),muted('只新增内容，不改动原始答卷。'),text,uploader(images,'检查报告',change),confirm,
  el('footer','',btn('返回',()=>{if(busy||processing)return;if(changed&&!window.confirm('放弃这次补充吗？'))return;dirty=false;return done()}),save)))
}
function receipt(){
 const id=state.receipt
 if(!id)return blank('补充入口已失效','请联系接收人进行补录。')
 top(state.local&&anchor('预诊记录','/pvtrial26/admin'))
 pageTop(div('sheet stack center',div('seal','✓'),title('问卷已送达'),muted('记录尾号　'+id.slice(-6)),
   div('tip','在这个浏览器里可以继续补充。入口最长保留 2 小时，再次提交新问卷后将切换至新记录。'),
   btn('＋ 补充文字或图片',()=>supplement(id,false,receipt),'primary'),anchor('再填一份','/pvtrial26/','text')))
}
async function logout(){try{await api('logout',{})}finally{if(TOKEN)tokenStore.clear('owner')}location.replace('/pvtrial26/admin')}
function login(){
 top()
 const first=!state.ready, pw=input('至少 10 位','password'), again=input('再输一遍密码','password')
 const pin=input('后台启用码','password')
 const hash=new URLSearchParams(location.hash.slice(1))
 if(!first&&hash.has('setup'))history.replaceState(null,'',location.pathname)
 if(first&&hash.has('setup')){
   pin.value=hash.get('setup')
   history.replaceState(null,'',location.pathname)
 }
 pw.autocomplete=first?'new-password':'current-password'
 again.autocomplete='new-password'
 function secret(label,field){
   const toggle=btn('显示',()=>{field.type=field.type==='password'?'text':'password';toggle.textContent=field.type==='password'?'显示':'隐藏';toggle.setAttribute('aria-label',field.type==='password'?'显示密码':'隐藏密码')},'text')
   return el('label','',label,div('pwField',field,toggle))
 }
 const submit=btn(first?'启用后台':'登录后台',async()=>{
   if(first&&pw.value!==again.value)throw Error('两次输入的密码不一致。')
   const out=await api('login',{password:pw.value,setup:first?pin.value:''})
   if(TOKEN&&out.token)tokenStore.set('owner',out.token)
   state.owner=true;state.local=true;state.ready=true;state.fill=true
   await adminRoute()
 },'primary')
 ;[pin,pw,again].forEach(x=>x.onkeydown=e=>{if(e.key==='Enter')submit.click()})
 const intro=first
  ?'请按顺序启用（只需一次）：① 若出现腾讯云“页面访问提示”，等待约 3 秒点“确定访问”。② 若“启用码”一栏为空，请用同一部手机再扫一次本人启用码，或从电脑上的个人启用页复制启用码。③ 设置至少 10 位专用密码并妥善保管。'
  :'请输入后台的专用密码（至少 10 位）。请勿与微信或腾讯云密码相同，也请勿在公用设备上保存。'
 pageTop(div('card login stack',title(first?'首次启用医生后台':'医生登录'),muted(intro),
   first&&secret('启用码',pin),secret(first?'设置密码':'后台密码',pw),first&&secret('确认密码',again),submit,demoNotice()))
}

function codeBlock(data){
 const img=el('img','qr');img.src=data.qr;img.alt='扫码打开页面'
 const field=input('分享地址');field.readOnly=true;field.value=data.url;field.onclick=()=>field.select()
 const box=stack(img,field,btn('复制链接',()=>copyText(data.url,'已复制链接',field)))
 return data.note?stack(box,btn('复制整段说明（含链接）',()=>copyText(data.note,'已复制说明和链接'),'primary')):box
}
async function copyText(text,ok,fallback){
 try{await navigator.clipboard.writeText(text);msg(ok)}
 catch{
   if(fallback){fallback.focus();fallback.select();msg('请长按或按 Ctrl+C 复制')}
   else{
     content.querySelector('.copyArea')?.remove()
     const ta=el('textarea');ta.value=text;ta.readOnly=true;ta.rows=6
     const area=div('stack copyArea',muted('当前浏览器不允许自动复制，请长按下面文字全选后复制。'),ta)
     content.append(area);area.scrollIntoView({block:'nearest'})
     ta.focus({preventScroll:true});ta.select()
   }
 }
}
async function mobile(on,days=1,reset=false){
 const box=await api('lan',on==null?undefined:{on,days,reset})
 if(box.lan){
   const forever=box.lan.end-Date.now()>300*86400000
   const until=forever?'长期有效（直到你在后台手动停用）':dt(box.lan.end)
   const validity=forever?'长期有效，停用后失效':'有效至 '+until
   box.lan.note=['【中医预诊·个人健康记录】请打开下面的链接填写问卷',box.lan.url,
     '若微信内打不开，请复制完整链接到手机浏览器打开。请确认已征得填写人同意，资料保存在个人加密空间。链接'+validity+'，请勿转发。'].join('\n')
   show('分享填写链接',div('tip','把二维码或完整链接发给填写人即可。也可以点“复制整段说明（含链接）”，直接粘贴到微信。请勿分享后台地址或密码。'),
     codeBlock(box.lan),status('个人健康记录填写，链接'+(forever?'长期有效，直到你手动停用。':'到 '+until+' 为止。')+'请勿转发给无关人员。'),
     div('buttons',btn('换成 7 天新链接',()=>{if(confirm('会生成新链接，旧链接将立即失效。确认继续？'))return mobile(true,7,true)},'text'),btn('换成 30 天新链接',()=>{if(confirm('会生成新链接，旧链接将立即失效。确认继续？'))return mobile(true,30,true)},'text'),btn('换成长期有效',()=>{if(confirm('会生成新链接，旧链接将立即失效。确认继续？'))return mobile(true,0,true)},'text')),
     btn('停用填写链接',async()=>{if(confirm('关闭后，尚未提交的问卷将无法提交。确认关闭？'))await mobile(false)},'danger'))
 }else show('生成填写链接',muted('发给少量指定的试填人，可完成填写和提交后补充。只有登录医生后台才能查看列表。'),
   status('此链接用于个人健康记录填写。可选 24 小时、7 天、30 天或长期有效（直到你手动停用），随时可停用；到期不会删除已收记录。'),
   div('buttons',btn('开启 24 小时试填',()=>mobile(true,1),'primary'),btn('开启 7 天',()=>mobile(true,7)),btn('开启 30 天',()=>mobile(true,30)),btn('长期有效（手动停用前）',()=>mobile(true,0))))
}

let query='',filter='all'
async function inbox(){
 clearInterval(poller)
 top(anchor('填写问卷','/pvtrial26/','text'),btn('退出',logout,'text'))
 const list=div('card inbox'),term=input('搜索姓名、主诉或就诊日期','search'),counts=muted(''),signal=div('flash','正在接收')
 const filters=div('buttons'),statusbar=div('top',counts,signal)
 const all=btn('全部',()=>{filter='all';paint()}),todo=btn('待核对',()=>{filter='pending';paint()})
 filters.append(all,todo)
 term.value=query
 let data=[],epoch=-1,inflight=false,limit=0
 function paint(){
   const matched=data.filter(d=>(filter==='all'||d.pending)&&[d.name,d.chief,d.date,d.id.slice(-6)].some(x=>x.toLowerCase().includes(query.toLowerCase())))
   counts.textContent='共 '+data.length+' 份　待核对 '+data.filter(d=>d.pending).length+' 份'+(state.remote?'　'+(limit?'上限 '+limit+' 份':'不限份数'):'')
   all.className=filter==='all'?'active':'';todo.className=filter==='pending'?'active':''
   list.replaceChildren()
   if(!matched.length)list.append(div('blank stack',h2(data.length?'没有符合条件的记录':'等待第一份问卷'),muted(data.length?'可调整关键词或筛选条件。':'打开手机试填码，或在本机选一份虚构示例提交。'),
     data.length?btn('显示全部',()=>{query=term.value='';filter='all';paint()},'text'):anchor('在本机试填 →','/pvtrial26/','text')))
   for(const d of matched){
     const row=btn('',()=>{location.hash='case='+d.id},'item')
     row.append(div('inline',el('span','name',d.name),el('small','',d.gender+' · '+d.age+(d.ageUnit==='月'?'个月':'岁')),d.sample&&el('small','tag','示例')),
       div('end',el('span',d.pending?'tag new':'tag',d.pending?d.notes?'有补充':'待核对':'已核对')),
       div('brief',d.visit+'　'+d.chief),div('end',dt(d.updated)+'　›'),
       muted('尾号 '+d.id.slice(-6)+'　图片 '+d.pictures+'　补充 '+d.notes))
     list.append(row)
   }
 }
 async function refresh(force=false){
   if(inflight)return
   inflight=true
   try{
    const res=await api('list')
    if(!list.isConnected)return
    if(epoch!==res.epoch||force){
      if(epoch>=0&&epoch!==res.epoch)msg('收到新增或更新的资料')
       epoch=res.epoch;data=res.list;if(res.limit)limit=res.limit;paint()
    }
    signal.className='flash';signal.textContent='接收中，每 15 秒刷新'
   }catch{signal.textContent='连接中断，正在重试';signal.className='error'}
   finally{inflight=false}
 }
 term.oninput=()=>{query=term.value.trim();paint()}
 pageTop(stack(div('top',title('预诊记录'),div('buttons',btn('分享填写链接',()=>mobile()),anchor('＋ 新增记录','/pvtrial26/?work=1','btn primary'))),
 status('个人健康记录收件箱 · 可以直接把填写链接发给对方，无需同一 Wi-Fi。请确认已征得填写人同意。'),div('tools',term,filters,btn('刷新',()=>refresh(true),'text'),state.remote&&btn('导出文字备份',exportBackup,'text')),statusbar,list,
   muted('建议每月点一次“导出文字备份”，重要记录另存 Word 并保存图片。'),
  muted('退出时请点右上角的“退出”。资料只保存在你的个人加密空间。')))
 poller=setInterval(()=>{if(!document.hidden)refresh()},15000)
 if(visibilityRefresh)document.removeEventListener('visibilitychange',visibilityRefresh)
 visibilityRefresh=()=>{if(!document.hidden&&list.isConnected)refresh(true)}
 document.addEventListener('visibilitychange',visibilityRefresh)
 await refresh(true)
}
async function exportBackup(){
 const data=await api('export')
 const blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'})
 const a=el('a');a.href=URL.createObjectURL(blob);a.download='previsit-backup-'+today()+'.json'
 document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),8000)
 msg('已导出文字备份（不含图片），请妥善保存到电脑或网盘。')
}
async function grant(d){
 const person=input('例如，王医生')
 const box=await api('lan')
 show('授权查看本条记录',h2(d.original.name+'　尾号 '+d.id.slice(-6)),muted('对方仅能查看这份病历和图片，包含有效期内的新增补充。不能访问记录列表、修改或导出 Word。'),
   status('链接由第一个领取的人使用，最长 30 分钟。备注不会验证身份，请当场交给指定人。首次若出现腾讯云“页面访问提示”，请等约 3 秒点“确定访问”；若随后显示“请重新打开单份授权链接”，请在同一部手机再打开一次原链接或再扫一次原码。'),
   !box.lan?div('tip','可以通过网络向同事发送本条记录的限时查看链接。',null):muted(state.remote?'可跨网络查看，请通过可信渠道交给指定同事。':'请让对方连接相同的 Wi-Fi。'),
   person,btn('生成一次性查看码',async()=>{
     const info=await api('grant',{id:d.id,title:person.value})
     show('仅供 '+person.value+' 扫码查看',status((info.mobile?(state.remote?'以 HTTPS 访问':'可跨网络使用'):'限定单份记录')+'，领取一次后失效。查看至 '+dt(info.expires)+'。'),codeBlock({...info,note:'【中医预诊·单份资料查看】\n请用手机打开下面的链接：'+info.url+'\n首次打开如出现腾讯云“页面访问提示”，请等约3秒点“确定访问”。若随后显示“请重新打开单份授权链接”，请在同一部手机再打开一次原链接或再扫一次原码。\n链接仅可查看这一份病历，领取一次后失效，查看至 '+dt(info.expires)+'，请勿转发。'}),
       btn('返回授权管理',()=>modal.close(),'primary'))
     modal.addEventListener('close',()=>{if(location.hash==='#case='+d.id)detail(d.id).catch(error)},{once:true})
   },'primary'))
}
function endView(){
 if(TOKEN)tokenStore.clear('view')
 clearInterval(viewerTimer);modal.close();content.replaceChildren();top()
 blank('查看已结束','权限已被撤销或到期。需要再次查看，请联系授权人。')
}
async function detail(id,guest=false){
 clearInterval(poller);clearInterval(viewerTimer)
 const data=await api('record?id='+encodeURIComponent(id)+(guest?'&guest=1':''))
 if(!guest&&location.hash!=='#case='+id)return
 let d=data
 top(guest?btn('结束查看',async()=>{await api('logout',{});endView()},'text'):anchor('‹ 全部记录','/pvtrial26/admin','text'),!guest&&btn('退出',logout,'text'))
 const body=stack(),tools=div('buttons noPrint')
 const lead=div('top',title(guest?'授权查看':'预诊详情'),el('span','tag',guest?'只读至 '+dt(d.expires):d.pending?'待核对':'已核对'))
 body.append(lead,div('meta muted',el('span','','首次提交 '+dt(d.created)),el('span','','记录尾号 '+id.slice(-6)),d.sample&&el('span','','虚构示例')))
 if(guest){
   body.append(status('仅限授权人查看，禁止转发。请勿截图或保存他人资料。'),paper(d.lines))
   const expires=d.expires
   viewerTimer=setInterval(async()=>{
     if(Date.now()>=expires)return endView()
     try{await api('check?id='+id+'&guest=1')}catch{endView()}
   },4000)
 }else{
   let copyCurrent=()=>R.text(d.lines)
   tools.append(btn('修改与核对',()=>{top();form(d,true)},'primary'),btn('追加资料',()=>supplement(id,true,()=>detail(id))),btn('授权查看',()=>grant(d)),anchor('导出 Word','/pvtrial26/api/word?id='+id),btn('复制病历文字',()=>{try{copyText(copyCurrent(),'已复制病历文字，可粘贴到微信或 Word')}catch(err){error(err)}},'text'),btn('打印 / 另存 PDF',()=>window.print(),'text'))
   const wordLink=tools.querySelector('a')
   if(TOKEN)wordLink.addEventListener('click',async e=>{
     e.preventDefault()
     try{
       const blob=await authBlob(wordLink.getAttribute('href'))
       const a=el('a');a.href=URL.createObjectURL(blob);a.download=(wordLink.textContent.includes('原始')?'raw-':'preview-')+id.slice(-6)+'.docx'
        document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),8000)
        if(/MicroMessenger/i.test(navigator.userAgent))setTimeout(()=>msg('Word 已生成。若没有开始下载，请点右上角“···”选择“在浏览器打开”再导出；也可点“复制病历文字”直接粘贴。'),600)
     }catch(err){error(err)}
   })
  const tabs=div('buttons noPrint'),slot=stack()
  function switchTab(i){
   tabs.replaceChildren()
   for(const [j,t] of ['当前病历','原始答卷','逐项问答'].entries())tabs.append(btn(t,()=>switchTab(j),j===i?'active':''))
   if(i===2){
     const a=d.review||d.original,box=div('card')
     for(const row of F.raw(a,d.review||d.doctor?'doctor':'patient'))box.append(div('raw',muted(row.label),el('p','',row.text)))
     slot.replaceChildren(box)
     copyCurrent=()=>[...slot.querySelectorAll('.raw')].map(x=>x.innerText.trim()).join('\n')
    }else{
     copyCurrent=()=>R.text(i?d.before:d.lines)
     slot.replaceChildren(paper(i?d.before:d.lines))
    }
   tools.querySelector('a').href='/pvtrial26/api/word?id='+id+(i===1?'&original=1':'')
   tools.querySelector('a').textContent=i===1?'导出原始稿':'导出 Word'
  }
  switchTab(0)
  body.append(tools,tabs,slot)
  if(/MicroMessenger/i.test(navigator.userAgent))body.append(div('muted noPrint','微信内若点“导出 Word”没有开始下载，请点右上角“···”选择“在浏览器打开”，再点一次导出；也可点“复制病历文字”或“打印 / 另存 PDF”。'))
 }
 if(d.pictures.length)body.append(gallery(d,guest))
 if(d.notes.length)body.append(div('card stack',h2('补充记录'),...d.notes.map(n=>div('raw',muted(dt(n.at)+'　'+n.from+'　图片 '+n.count+' 张'),n.text))))
 if(!guest){
  const shares=div('card stack noPrint',div('row',h2('授权管理'),btn('新增只读授权',()=>grant(d),'text')))
  if(!d.shares.length)shares.append(muted('暂无有效授权。'))
  for(const s of d.shares)shares.append(div('row',div('',el('b','',s.title),muted((s.used?'已领取':'未领取')+' · '+dt(s.expires)+' 到期')),btn('撤销',async()=>{await api('revoke',{id,grant:s.id});await detail(id);msg('已撤销访问权限')},'danger')))
  const audit=expander('最近操作',...d.history.map(i=>div('raw',dt(i.at)+'　'+i.label)))
  body.append(shares,div('card noPrint',audit),
    btn('删除本条记录',()=>show('确认删除这条记录？',muted('答卷、核对稿、补充和全部图片会一起删除，无法恢复。'),
     btn('确认删除',async()=>{await api('delete',{id,revision:d.revision});modal.close();location.replace('/pvtrial26/admin')},'danger'),btn('取消',()=>modal.close())),'text danger noPrint'))
 }
 pageTop(div('sheet',body))
}
async function adminRoute(){
 clearInterval(poller);modal.close()
 if(!state.owner)return login()
 document.querySelector('.logo').href='/pvtrial26/admin'
 const id=new URLSearchParams(location.hash.slice(1)).get('case')
 if(id)return detail(id)
 await inbox()
}
async function boot(){
 const hash=new URLSearchParams(location.hash.slice(1))
 const path=location.pathname.slice(10)||'/'
 const search=new URLSearchParams(location.search)
 if(search.has('fill'))hash.set('fill',search.get('fill'))
 if(hash.has('fill')&&TOKEN&&!tokenStore.get('owner')&&path==='/'){
   const ticket=hash.get('fill')
   const invalid=()=>blank('填写链接无效或已过期','请从聊天里重新打开完整链接，或联系发送人获取新链接。')
   if(!/^[A-Za-z0-9_-]{24,70}$/.test(ticket))return invalid()
   const headers={'X-PV-Fill':ticket}
   const add=tokenStore.get('add')
   if(add)headers['X-PV-Add']=add
   for(let attempt=0;attempt<2;attempt++){
     const controller=new AbortController()
     const timer=setTimeout(()=>controller.abort(),8000)
     try{
       const res=await fetch(API_BASE+'/pvtrial26/api/state',{headers,cache:'no-store',signal:controller.signal})
       if(!res.ok)throw Error('连接异常')
       const check=await res.json()
       if(check.fill===false)return invalid()
       if(check.fill!==true||check.owner!==false)throw Error('无法验证填写链接')
       state=check
       break
     }catch{
       if(attempt===0)root.textContent='网络较慢，正在重新连接…'
       else return pageTop(div('sheet center stack',title('暂时连不上问卷'),
         muted('请切换手机流量或 Wi-Fi 后重试。也可以从聊天里复制完整链接，在手机浏览器打开。'),
         btn('重新连接',()=>location.reload(),'primary')))
     }finally{clearTimeout(timer)}
   }
   activeFill=ticket
   tokenStore.set('fill',ticket)
   if(tokenStore.get('fill')===ticket)history.replaceState(null,'','/pvtrial26/')
 }else{
   if(hash.has('fill')){
     const out=await api('enter',{ticket:hash.get('fill')})
     if(TOKEN&&out.fill)tokenStore.set('fill',out.fill)
     history.replaceState(null,'','/pvtrial26/')
   }
   state=await api('state')
 }

 if(state.owner&&!/^\/read$/.test(path))document.querySelector('.logo').href='/pvtrial26/admin'
 if(path==='/read'){
   const route=async()=>{
     const h=new URLSearchParams(location.hash.slice(1))
     if(h.has('access')){
       const ticket=h.get('access')
       pageTop(div('sheet center stack',title('单份资料查看'),muted('请确认你是被授权的查看人。领取后仅当前浏览器有效。'),btn('领取并查看',async()=>{
         const out=await api('accept',{ticket})
         if(TOKEN&&out.view)tokenStore.set('view',out.view)
         const id=out.id
         history.replaceState(null,'','/pvtrial26/read')
         await detail(id,true)
       },'primary')))
     }else{
       state=await api('state')
       if(state.guest)await detail(state.guest,true)
       else blank('请重新打开单份授权链接','请先用同一部手机再打开一次原链接，或再扫一次医生给的原码，即可继续领取。首次经过腾讯云“页面访问提示”后这样做通常就能进入；若仍打不开，可能已领取、被撤销或超过 30 分钟，请联系授权医生重新生成。')
     }
   }
   window.addEventListener('hashchange',()=>{route().catch(error)})
   await route()
   return
 }
 if(path==='/admin'){window.onhashchange=()=>adminRoute().catch(error);return adminRoute()}
 if(!state.fill&&!state.owner)return blank('请重新打开填写链接','请使用发送人给的最新填写链接。链接可能已关闭或过期；请从聊天里打开完整链接。')
 if(path==='/receipt')return receipt()
 form(null,state.owner&&new URLSearchParams(location.search).get('work')==='1')
}
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()})
boot().catch(e=>blank('暂时无法打开',e.message))
})()
