window.modules={};
(function(module,require){
'use strict'
// 唯一的问卷定义。生成演示和云函数时同步，患者、医生与服务端共用。
const CHILD_UNDER = 14
const NONE = '都没有', UNSURE = '说不清'
const normalStool = '每天1次，成形、不干不稀，排便顺畅'
const normalUrine = '不尿频、不尿急，尿不黄，排尿顺畅、无灼热'
const normalLeu = '量和颜色正常，没有异味'
const parts = ['颈部','肩部','腰部','背部','肌肉','关节']
const pages=[
 ['基本信息','先说说这次哪里不舒服','就诊资料与主诉'],
 ['病史用药','生病和用药的情况','病史、检查及用药'],
 ['饮食二便','吃喝和上厕所的情况','口、饮、纳、胃腹与二便'],
 ['月经白带','月经和白带的情况','月经与带下'],
 ['睡眠精神','头面、心胸和睡眠','头面五官、心胸、眠梦与情志'],
 ['身体感受','怕冷怕热、手脚和出汗','寒热、肢体、皮肤与汗出']
]
const fields=[]
function add(page,p,id,type,label,brief,more){
  fields.push(Object.assign({page,p,id,type,label,brief:brief||label},more))
}
const input=(page,p,id,label,brief,placeholder='',more={})=>add(page,p,id,more.type||'text',label,brief,{placeholder,...more})
const area=(page,p,id,label,brief,placeholder,more={})=>input(page,p,id,label,brief,placeholder,{type:'area',...more})
const one=(page,p,id,label,brief,options,more={})=>add(page,p,id,'one',label,brief,{options,...more})
const many=(page,p,id,label,brief,options,more={})=>add(page,p,id,'many',label,brief,{options:options.concat([NONE,UNSURE]),...more})
const anyAge=a=>typeof a.age==='string'&&a.age.trim()!==''&&Number.isFinite(Number(a.age))&&Number(a.age)>=0
const child=a=>anyAge(a)&&Number(a.age)<CHILD_UNDER*(a.ageUnit==='月'?12:1)
const women=a=>a.gender==='女'&&anyAge(a)&&(!child(a)||a.girl==='需要')
const menses=a=>women(a)&&a.status==='有月经'
const doctor=(a,mode)=>mode==='doctor'
const no=['无','不清楚']
const yesNo=['有','无',UNSURE]
const optional={optional:true}
const metric={type:'number',small:true}
input(0,1,'name','姓名','姓名','就诊人的姓名',{small:true})
input(0,1,'age','年龄','年龄','输入数字',{...metric})
one(0,1,'ageUnit','年龄单位','年龄单位',['岁','月'],optional)
one(0,1,'gender','性别','性别',['男','女'])
one(0,2,'visit','这次是初诊还是复诊？','诊次',['初诊','复诊'])
one(0,14,'girl','需要补充月经或白带情况吗？','需问月经或带下',['需要','不需要'],{when:a=>a.gender==='女'&&child(a)})
input(0,2,'date','就诊日期','就诊日期','',{type:'date'})
area(0,11,'chief','最困扰您的不舒服是什么？','主诉','可点选多个，也可以直接输入',{chips:['胃痛','睡不好','头晕','乏力','怕冷','口干','口苦','便秘','腹泻','腹胀','咳嗽','咽痛']})
input(0,11,'duration','这种情况多久了？','持续时间','不同症状可分开写，如头晕3天、咳嗽1周',{shortcuts:['1天','3天','1周','半个月','1个月','3个月','半年','1年','记不清']})
area(0,12,'feedback','上次看诊后，有哪些变化？','复诊反馈','好转、消失、加重或新出现的情况',{when:a=>a.visit==='复诊',shortcuts:['较前好转','没有变化','较前加重','新出现不适','不清楚']})
input(0,3,'height','身高（厘米）','身高 cm','如 165',{...metric,shortcuts:['150','155','160','165','170','175','180']})
input(0,3,'weight','体重（公斤）','体重 kg','如 60',{...metric,shortcuts:['45','50','55','60','65','70','75','80']})
input(0,4,'birth','出生城市','出生地','城市或县')
input(0,[1,4],'city','现在住在哪个城市？','现居地','城市或县',{same:true})
input(0,1,'serial','挂号序号','序号','不知道可以留空',optional)
input(0,2,'interviewer','预诊人','预诊人','问诊人姓名',{when:doctor})
area(1,5,'family','家人得过什么病？','家族病史','例如，父亲有高血压。可补充亲属关系。',{chips:[...no,'高血压','糖尿病','心脏病','肿瘤']})
area(1,6,'past','以前得过哪些病？病了几年？现在吃什么药？','既往病史、病程及口服药','点选后可继续写病程、用药和剂量。',{chips:[...no,'高血压','糖尿病','冠心病','胃病','肝炎']})
area(1,7,'story','从开始不舒服到现在，经历了什么？','现病史','可以直接粘贴出院小结中的现病史。',{help:'最早的症状、做过的检查、在哪里确诊、接受过的治疗、现在控制得怎么样，这五点写在一起即可。',tall:true})
area(1,8,'exam','做过哪些检查？','辅助检查','可分行粘贴多份检查报告，保留日期、数值和单位。',{help:'请按时间先后写明检查日期和异常数据。可在本页下方附图片或 PDF。',chips:['没做过检查','暂无报告','血常规','生化','B超','CT','心电图','磁共振'],tall:true})
area(1,9,'meds','半年内用过哪些西药和外涂药膏？','近半年西药及外涂药膏','请写药名，包括已经停用的。',{shortcuts:no})
area(1,10,'current','现在用什么药？每天用多少？','现用药与每日用量','请写每种药的名称、每天几次、每次几片或实际用量。',{shortcuts:no})
area(1,10,'prior','以前哪天看过病，开了什么方？','历诊时间与处方','按日期分行填写历次处方，可粘贴原文。',{shortcuts:['无','记不清']})
const group=(id,title,short,choices,more)=>many(2,13,id,title,short,choices,more)
group('mouth','嘴里有没有这些情况？','口部',['口干','口渴','口苦','口臭','刷牙出血'])
group('cough','有没有咳嗽或痰？','咳痰',['咳嗽','有痰'])
one(2,13,'water','平时喝水多吗？','饮水量',['正常','偏多','偏少',UNSURE])
one(2,13,'temp','冷水、热水、温水都能喝吗？','饮水偏好',['都可以','喜欢温的','喜欢热的','喜欢凉的','有的不能喝',UNSURE],{need:'有的不能喝'})
group('chill','喝凉的以后会怎样？','饮冷后',['肚子痛','拉肚子'],{extra:'不喝凉的'})
one(2,13,'food','胃口和饭量怎么样？','纳食',['胃口和饭量都正常','有变化',UNSURE])
const food=a=>a.food==='有变化'
one(2,13,'appetite','想吃东西吗？','食欲',['正常','没胃口','特别容易饿',UNSURE],{when:food})
one(2,13,'amount','饭量有变化吗？','食量',['正常','偏多','偏少',UNSURE],{when:food})
group('gut','胃和肚子有没有不舒服？','胃腹',['反酸','烧心','打嗝嗳气','腹痛','腹胀','肚子里发凉','肚子像透风','肚皮摸着凉','肚子咕噜响'])
one(2,13,'stool','大便情况符合下面的描述吗？','大便',[normalStool,'有不同',UNSURE])
const stool=a=>a.stool==='有不同'
input(2,13,'rate','大便多久一次？','大便次数','如 每天2次、3天1次',{when:stool,shortcuts:['每天1次','每天2次','每天3次以上','2天1次','3天1次']})
one(2,13,'formed','大便成形吗？','成形情况',['成形','不成形','有时成形',UNSURE],{when:stool})
one(2,13,'texture','大便是干还是稀？','干稀及前后性状',['不干不稀','稀软不成形','先成形后稀','先干硬后稀','干硬','其他',UNSURE],{when:stool,need:'其他'})
one(2,13,'easy','解大便顺畅吗？','排便',['顺畅','不顺畅',UNSURE],{when:stool})
one(2,13,'urine','小便情况符合下面的描述吗？','小便',[normalUrine,'有不同',UNSURE])
const urine=a=>a.urine==='有不同'
group('frequent','小便时有这些感觉吗？','尿频尿急',['尿频','尿急'],{when:urine})
one(2,13,'color','尿的颜色黄吗？','尿色',['不黄','偏黄','深黄','其他',UNSURE],{when:urine,need:'其他'})
one(2,13,'smooth','小便顺畅吗？','排尿',['顺畅','不顺畅',UNSURE],{when:urine})
one(2,13,'burn','小便时有火辣辣的感觉吗？','排尿灼热',['无','偶尔灼热','经常灼热',UNSURE],{when:urine})
input(2,13,'night','夜里起床小便几次？','夜尿次数','可填 3～4、5 等',{shortcuts:['0','1','2',UNSURE]})
one(3,14,'status','目前月经情况如何？','月经情况',['有月经','已绝经','还没来过月经','暂时停经','其他'],{when:women,need:'其他'})
input(3,14,'cycle','隔多少天来一次月经？','周期（天）','如 28～30',{when:menses,small:true})
input(3,14,'period','每次持续几天？','经期（天）','如 5～7',{when:menses,small:true})
one(3,14,'flow','月经量怎么样？','经量',['适中','偏多','偏少',UNSURE],{when:menses})
one(3,14,'blood','经血一般什么颜色？','经色',['鲜红','暗红','其他',UNSURE],{when:menses,need:'其他'})
many(3,14,'periodSigns','月经期间有以下情况吗？','经期表现',['血块','小腹疼','小腹凉','腰酸','腰痛','腰凉','手脚凉','手脚麻'],{when:menses})
many(3,14,'before','月经前或两次月经之间呢？','经前与经间期',['经前乳房胀痛','两次月经之间出血'],{when:menses})
one(3,14,'leu','白带的量、颜色和气味如何？','带下',[normalLeu,'有不同','没有白带',UNSURE],{when:women})
const leu=a=>women(a)&&a.leu==='有不同'
one(3,14,'leuAmount','白带多吗？','白带量',['正常','偏多','偏少',UNSURE],{when:leu})
one(3,14,'leuColor','白带颜色正常吗？','白带色',['正常','异常',UNSURE],{when:leu})
one(3,14,'leuOdor','有没有异味？','白带异味',yesNo,{when:leu})
many(4,15,'head','头、耳朵和眼睛有这些不适吗？','头面五官',['头晕','头痛','头胀','耳鸣','眼干','眼痒','流泪'])
many(4,15,'nose','鼻子有哪些不舒服？','鼻部',['鼻塞','打喷嚏','流鼻涕'])
many(4,15,'chest','胸口有没有不舒服？','心胸',['心慌','胸闷'])
many(4,15,'sleep','睡眠、心情和记性怎么样？','眠梦、情志及记忆',['睡不好','梦多','情绪异常','记性差'])
many(4,15,'child','孩子睡着后有这些情况吗？','儿科补问',['踢被子','磨牙','说梦话','翻来翻去'],{when:child})
many(5,16,'weather','平时特别怕什么？','寒热',['怕风','怕冷','怕热'])
many(5,16,'place','哪里会疼、酸胀、发僵、发凉或有其他不适？','颈肩腰背、肌肉关节',parts)
parts.forEach((part,i)=>many(5,16,'part'+i,part+'哪里不舒服，是什么感觉？',part+'表现',['疼痛','酸胀','僵硬','冰凉','其他不适'],{when:a=>Array.isArray(a.place)&&a.place.includes(part),noNone:true,need:'其他不适'}))
many(5,16,'limb','手脚有没有下面的感觉？','手足',['手脚凉','手脚麻','抽筋'])
many(5,16,'skin','皮肤有什么变化？','皮肤',['有皮疹','长疮'])
one(5,16,'sweat','平时出汗量如何？','汗量',['正常','偏多','偏少',UNSURE])
many(5,16,'sweatSigns','什么时候容易出汗？出完汗会凉吗？','汗出特点',['吃饭出汗','稍动就出汗','睡着后出汗','汗后发凉'])
// 参考问卷的扩展项单独收起，不改变原模板的必填规则。
function extra(page,id,label,choices,placeholder='也可以直接写具体情况',when){
  input(page,17,id,label,label,placeholder,{optional:true,extension:true,shortcuts:choices,when})
}
extra(1,'temperature','实测体温（℃）',['未测','36.5','36.8','37.0','37.3','37.5','38.0','38.5','39.0'],'填写读数，没测可选“未测”')
extra(1,'fever','自己感觉发热吗？',['自觉发热','自觉未发热','不清楚'])
extra(1,'pressure','最近一次血压（mmHg）',['未测','120/80','130/85','140/90','150/95','160/100'],'请填实际读数，不清楚可以留空')
extra(1,'hypertension','过去测出过高血压吗？',['是','否','不清楚'])
extra(1,'surgery','手术史',no,'手术名称和时间')
extra(1,'allergy','过敏史',no,'过敏的药物、食物及反应')
extra(1,'occupation','职业',['学生','教师','医务人员','职员','工人','农民','自由职业','退休'])
extra(2,'trigger','大便偏稀的诱因',['吃凉','油腻','情绪紧张','饮酒','不清楚'],'也可以补充其他诱因',a=>stool(a)&&['稀软不成形','先成形后稀','先干硬后稀'].includes(a.texture))
extra(5,'bleeding','异常出血',['无','不清楚'],'可说明时间和部位')
extra(5,'complexion','面色',['正常','苍白','萎黄','黑','青','紫','红赤','面部血丝','鼻柱青筋'])
extra(5,'lips','唇色',['淡红','红赤','青紫','黑'])
extra(5,'skinLook','皮肤外观',['正常','油腻','干燥','脱屑'])
extra(5,'hair','头发',['正常','油腻','干燥','脱屑'])
extra(5,'edema','水肿',['无','眼睑水肿','面部水肿','肢体水肿'])
extra(5,'heel','足跟干裂',['无','有'])
extra(5,'forehead','额头温度',['凉','烫','正常','不清楚'])
extra(5,'palpation','腹部触诊',['柔软','紧','拒按','不清楚'],'仅记录已观察到的情况')
extra(5,'otherTouch','其他触诊',['无','腹部发凉','腹部发烫','手足凉'])
area(5,17,'other','还有什么想告诉医生的？','其他补充','其他不适、诱因、用药后的反应等，选填。',{...optional,tall:true})
for(const f of fields){
  if(f.extra)f.options.splice(-2,0,f.extra)
  if(f.noNone)f.options=f.options.filter(x=>x!==NONE)
}
const index={}
fields.forEach(f=>index[f.id]=f)
const active=(f,a,mode)=>!f.when||f.when(a,mode)
const clean=v=>typeof v==='string'?v.trim():''
const includes=(v,x)=>Array.isArray(v)?v.includes(x):v===x
const needs=(f,a)=>!!f.need&&includes(a[f.id],f.need)
function issue(f,a){
  const v=a[f.id]
  if(f.optional&&(v===undefined||v===''))return ''
  if(f.type==='many'){
    if(!Array.isArray(v)||!v.length||v.length>f.options.length||v.some((s,i)=>!f.options.includes(s)||v.indexOf(s)!==i))return '请勾选'
    if(v.length>1&&v.some(s=>[NONE,UNSURE,f.extra].includes(s)))return '请重新选择'
  }else if(f.type==='one'){
    if(!f.options.includes(v))return '请选择'
  }else{
    if(!clean(v))return f.optional?'':'请填写'
    if(f.type==='number'&&(!/^\d+(\.\d+)?$/.test(v)||!Number.isFinite(+v)||(f.id==='age'?+v>(a.ageUnit==='月'?1560:130):+v<=0)))return '请核对数值'
    if(f.type==='date'&&(!/^\d{4}-\d\d-\d\d$/.test(v)||!Number.isFinite(Date.parse(v))||new Date(v).toISOString().slice(0,10)!==v))return '请核对日期'
  }
  if(needs(f,a)&&!clean(a[f.id+'Note']))return '请补充说明'
  if(a[f.id+'Review']&&clean(a[f.id+'Note']))return '答案已变，请核对补充'
  return ''
}
function filter(a,mode){
  const out={}
  for(const f of fields){
    if(!active(f,out,mode))continue
    const v=a[f.id]
    if(f.type==='many'){if(Array.isArray(v)&&v.length)out[f.id]=v.slice()}
    else if(clean(v))out[f.id]=v
    if(f.options&&out[f.id]&&clean(a[f.id+'Note']))out[f.id+'Note']=a[f.id+'Note']
  }
  return out
}
function check(a,mode,page){
  return fields.filter(f=>(page===undefined||page===f.page)&&active(f,a,mode)&&issue(f,a))
}
function steps(a){return pages.map((p,i)=>i).filter(i=>i!==3||women(a))}
function toggle(a,id,val){
  const f=index[id]
  if(!f||!f.options||!f.options.includes(val))return
  if(clean(a[id+'Note']))a[id+'Review']=true
  if(f.type==='many'){
    const old=a[id]||[],exclusive=x=>[NONE,UNSURE,f.extra].includes(x)
    a[id]=old.includes(val)?old.filter(s=>s!==val):exclusive(val)?[val]:old.filter(s=>!exclusive(s)).concat(val)
  }else a[id]=a[id]===val?'':val
}
function prune(a,mode){
  for(const f of fields)if(!active(f,a,mode)){delete a[f.id];delete a[f.id+'Note'];delete a[f.id+'Review']}
}
function view(a,mode,page,open={},errors=false){
  const doc=mode==='doctor'
  const rows=fields.filter(f=>f.page===page&&active(f,a,mode)).map(f=>{
    const val=a[f.id], note=a[f.id+'Note']||''
    const btns=(f.options||f.shortcuts||f.chips||[]).map(t=>({text:t,on:f.chips?(val||'').split('、').includes(t):includes(val,t),special:[NONE,UNSURE].includes(t)}))
    return {id:f.id,type:f.type,title:doc?f.brief:f.label,brief:f.brief,small:!!f.small,extension:!!f.extension,
      placeholder:f.placeholder||'',optional:!!f.optional,help:f.help||'',multi:f.type==='many',
      options:btns,answer:f.options?'':val||'',tall:!!f.tall,hasNote:!!f.options&&page>0,
      note,noteOn:!!open[f.id]||needs(f,a)||!!note,needsNote:needs(f,a),same:!!f.same,recheck:!!(note&&a[f.id+'Review']),
      error:errors?issue(f,a):'',para:[].concat(f.p).join('、')}
  })
  return {rows,steps:steps(a).map(i=>({id:i,name:pages[i][0],current:i===page,done:!check(a,mode,i).length})),
    progress:steps(a).indexOf(page)+1,heading:pages[page][doc?2:1],canMulti:rows.some(x=>x.multi)}
}
function raw(a,mode){
  return fields.filter(f=>active(f,a,mode)&&a[f.id]).map(f=>({label:mode==='patient'?f.label:f.brief,text:[].concat(a[f.id]).join('、')+(a[f.id+'Note']?'（'+a[f.id+'Note']+'）':'')}))
}
function followups(a){
  return fields.filter(f=>active(f,a,'doctor')&&[UNSURE,'不清楚','记不清','暂无报告'].some(s=>includes(a[f.id],s))).map(f=>({id:f.id,label:f.brief,page:f.page}))
}
module.exports={fields,index,check,steps,prune,filter,toggle,view,raw,active,child,women,followups,CHILD_UNDER,NONE,UNSURE,normalUrine,normalStool,normalLeu,parts}

modules.form=module.exports})({},s=>modules[s.slice(2)]);
(function(module,require){
'use strict'
const {index,fields,parts,NONE,UNSURE,normalUrine,normalStool,normalLeu}=require('./form')
const plain=text=>({text,bold:false})
const bold=text=>({text,bold:true})
const clean=x=>x==null?'':String(x).trim()
const quantity=(value,unit)=>/^[0-9０-９半零一二三四五六七八九十两至到~～—\s.－\-]+$/.test(value)?value+unit:value
function nightText(value){
  const n=clean(value).replace(/^夜尿/,'').trim()
  if(!n||[UNSURE,'不清楚','不详','记不清'].includes(n))return '夜尿次数待核实'
  if(/^(无|没有|无夜尿|不起夜|零|[0０])次?$/.test(n))return '无夜尿'
  return '夜尿'+quantity(n,'次')
}
// 对应问卷的每个独立选项。阴性写全称，不能只靠前一个短语的“无”字。
const pairs={
  mouth:{口干:['口干','无口干'],口渴:['口渴','无口渴'],口苦:['口苦','无口苦'],口臭:['口臭','无口臭'],刷牙出血:['刷牙出血','刷牙无出血']},
  cough:{咳嗽:['咳嗽','无咳嗽'],有痰:['有痰','无痰']},
  chill:{肚子痛:['饮冷后腹痛','饮冷后无腹痛'],拉肚子:['饮冷后腹泻','饮冷后无腹泻']},
  gut:{反酸:['反酸','无反酸'],烧心:['烧心','无烧心'],打嗝嗳气:['嗳气','无嗳气'],腹痛:['腹痛','无腹痛'],腹胀:['腹胀','无腹胀'],肚子里发凉:['自觉腹凉','自觉腹部不凉'],肚子像透风:['腹中透风感','无腹中透风感'],肚皮摸着凉:['腹部扪凉','腹部扪之不凉'],肚子咕噜响:['肠鸣','无肠鸣']},
  frequent:{尿频:['尿频','无尿频'],尿急:['尿急','无尿急']},
  periodSigns:{血块:['有血块','无血块'],小腹疼:['经期小腹痛','经期小腹不痛'],小腹凉:['经期小腹凉','经期小腹不凉'],腰酸:['经期腰酸','经期腰不酸'],腰痛:['经期腰痛','经期腰不痛'],腰凉:['经期腰凉','经期腰不凉'],手脚凉:['经期手足凉','经期手足不凉'],手脚麻:['经期手足麻木','经期手足不麻']},
  before:{经前乳房胀痛:['经前乳房胀痛','经前无乳房胀痛'],两次月经之间出血:['经间期出血','经间期无出血']},
  head:{头晕:['头晕','无头晕'],头痛:['头痛','无头痛'],头胀:['头胀','无头胀'],耳鸣:['耳鸣','无耳鸣'],眼干:['眼干','无眼干'],眼痒:['眼痒','无眼痒'],流泪:['流泪','无流泪']},
  nose:{鼻塞:['鼻塞','无鼻塞'],打喷嚏:['打喷嚏','无喷嚏'],流鼻涕:['流涕','无流涕']},
  chest:{心慌:['心慌','无心慌'],胸闷:['胸闷','无胸闷']},
  sleep:{睡不好:['眠差','睡眠正常'],梦多:['梦多','梦不多'],情绪异常:['情绪异常','情绪无异常'],记性差:['记忆力差','记忆力尚可']},
  child:{踢被子:['眠中蹬被','眠中无蹬被'],磨牙:['眠中磨牙','眠中无磨牙'],说梦话:['眠中梦呓','眠中无梦呓'],翻来翻去:['眠中翻腾','眠中无翻腾']},
  weather:{怕风:['怕风','不怕风'],怕冷:['怕冷','不怕冷'],怕热:['怕热','不怕热']},
  limb:{手脚凉:['手足凉','手足不凉'],手脚麻:['手足麻木','手足不麻'],抽筋:['手足抽筋','无抽筋']},
  skin:{有皮疹:['皮疹','无皮疹'],长疮:['皮肤长疮','皮肤无疮疡']},
  sweatSigns:{吃饭出汗:['食汗','无食汗'],稍动就出汗:['稍动即汗出','无稍动即汗出'],睡着后出汗:['盗汗','无盗汗'],汗后发凉:['汗后发凉','汗后不凉']}
}
function layout(a){
  const lines=[]
  function line(label,value){
    if(!value||Array.isArray(value)&&!value.length)return
    lines.push({label,parts:Array.isArray(value)?value:[plain(value)]})
  }
  function header(){
    const join=(...s)=>s.filter(Boolean).join('　')
    const withUnit=(value,unit)=>clean(value)?clean(value).replace(new RegExp('\\s*'+unit+'$','i'),'')+unit:''
    line('姓名',join((clean(a.name)||'待核实')+(a.serial?'（'+a.serial+'）':'')+(a.city?'（'+a.city+'）':''),a.gender&&'性别：'+a.gender,a.age!=null&&clean(a.age)&&'年龄：'+withUnit(a.age,a.ageUnit==='月'?'个月':'岁')))
    line(a.visit||'就诊日期',join(a.date,a.interviewer&&'预诊人：'+a.interviewer))
    if(a.height||a.weight)line('身高',(withUnit(a.height,'cm')||'待核实')+'，体重：'+(withUnit(a.weight,'kg')||'待核实'))
    if(a.birth||a.city)line('出生城市',join(a.birth||'待核实',a.city&&'现居城市：'+a.city))
    for(const [label,id] of [['家族病史','family'],['既往病史','past'],['现病史','story'],['辅助检查','exam'],['既往西药应用史（半年内）','meds'],['现用药','current'],['历诊时间与处方','prior']])line(label,a[id])
    const chief=clean(a.chief).replace(/[，。]+$/,'')
    const duration=clean(a.duration).replace(/^持续/,'').replace(/[，。]+$/,'')
    const span=[UNSURE,'不清楚','不详','记不清'].includes(duration)?'病程待核实':'持续'+duration
    if(chief)line('主诉',chief+(duration&&!chief.endsWith(duration)?'，'+span:'')+'。')
    if(a.visit!=='初诊')line('复诊反馈',a.feedback)
  }
  let row=[],ended=false
  function put(s,b=false){
    if(!s)return
    if(row.length&&!ended)row.push(plain('，'))
    row.push(b?bold(s):plain(s));ended=false
  }
  function note(value){if(clean(value))row.push(plain('（'+clean(value)+'）'))}
  function stop(){if(row.length&&!ended){row.push(plain('。'));ended=true}}
  function finish(label=''){
    if(row.length){stop();line(label,row);row=[];ended=false}
  }
  header()
  return {lines,line,put,note,stop,finish}
}
function build(a){
  const {lines,line,put,note,stop,finish}=layout(a)
  const remark=id=>note(a[id+'Note'])
  function one(id,map,prefix=''){
    const v=a[id]
    if(!v)return
    if(v===UNSURE)put(index[id].brief+'待核实')
    else if(Object.prototype.hasOwnProperty.call(map,v)){
      const value=map[v]
      if(Array.isArray(value))put(value[0],true);else put(value)
    }else put(prefix+v)
    remark(id)
  }
  function many(id,dict=pairs[id]){
    const values=a[id]
    if(!Array.isArray(values)||!values.length)return
    const allowed=Object.keys(dict)
    if(values.includes(UNSURE)||values.some(x=>x!==NONE&&x!==index[id].extra&&!allowed.includes(x)))put(index[id].brief+'待核实')
    else if(values.includes('不喝凉的'))put('不饮冷')
    else{
      const yes=allowed.filter(k=>values.includes(k))
      for(const k of allowed){
        const positive=values.includes(k)
        put(dict[k][positive?0:1],positive)
        // 仅有一个阳性时，补充紧跟该项，避免被误读为最后一个阴性项的说明。
        if(positive&&yes.length===1)remark(id)
      }
      if(yes.length!==1&&a[id+'Note'])note(index[id].brief+'补充：'+a[id+'Note'])
      return
    }
    remark(id)
  }
  many('mouth');many('cough');stop()
  one('water',{'正常':'饮水量正常','偏多':['饮水偏多'],'偏少':['饮水偏少']})
  one('temp',{'都可以':'冷热温饮均可','喜欢温的':'喜温饮','喜欢热的':'喜热饮','喜欢凉的':'喜冷饮','有的不能喝':'饮水温度有限制'})
  many('chill');stop()
  if(a.food==='有变化'){
    if(a.foodNote){put('饮食有变化');remark('food')}
    one('appetite',{'正常':'食欲正常','没胃口':['纳差'],'特别容易饿':['易饥']})
    one('amount',{'正常':'食量正常','偏多':['食量偏多'],'偏少':['食量偏少']})
  }else one('food',{'胃口和饭量都正常':'食欲、食量正常'})
  many('gut');stop()
  if(a.stool==='有不同'){
    put('大便'+a.rate);remark('stool')
    one('formed',{'不成形':['不成形'],'有时成形':['时成形时不成形']})
    one('texture',{'稀软不成形':['稀溏'],'先成形后稀':['前成形后稀溏'],'先干硬后稀':['前干硬后稀溏'],'干硬':['干硬'],'其他':'性状另述'})
    one('easy',{'顺畅':'排便顺畅','不顺畅':['排便不畅']})
  }else one('stool',{[normalStool]:'大便日1行，成形，不干不稀，排便顺畅'})
  stop()
  if(a.urine==='有不同'){
    if(a.urineNote){put('小便有变化');remark('urine')}
    many('frequent')
    one('color',{'不黄':'尿色不黄','偏黄':['尿色偏黄'],'深黄':['尿色深黄'],'其他':'尿色另述'})
    one('smooth',{'顺畅':'排尿顺畅','不顺畅':['排尿不畅']})
    one('burn',{'无':'排尿无灼热感','偶尔灼热':['排尿偶有灼热感'],'经常灼热':['排尿经常有灼热感']})
  }else one('urine',{[normalUrine]:'无尿频，无尿急，尿色不黄，排尿顺畅，排尿无灼热感'})
  put(nightText(a.night))
  finish('刻下症状')
  if(a.status==='有月经'){
    put('月经周期'+quantity(a.cycle,'天'));remark('status');put('经期'+quantity(a.period,'天'))
    one('flow',{'适中':'经量适中','偏多':['经量偏多'],'偏少':['经量偏少']})
    one('blood',{'其他':'经色另述'},'经色')
    many('periodSigns');many('before')
  }else one('status',{'还没来过月经':'未初潮','其他':'月经情况另述'})
  stop()
  if(a.leu==='有不同'){
    if(a.leuNote){put('白带有变化');remark('leu')}
    one('leuAmount',{'正常':'白带量正常','偏多':['白带量多'],'偏少':['白带量少']})
    one('leuColor',{'正常':'白带色正常','异常':['白带色异常']})
    one('leuOdor',{'有':['白带有异味'],'无':'白带无异味'})
  }else one('leu',{[normalLeu]:'白带量正常，色正常，无异味','没有白带':'无白带'})
  finish()
  many('head');many('nose');stop()
  many('chest');many('sleep');many('child');finish()
  many('weather');stop()
  if(a.place&&a.place.length){
    if(a.place.includes(UNSURE))put('颈肩腰背及肌肉关节情况待核实')
    else for(let i=0;i<parts.length;i++){
      const region=parts[i]
      if(!a.place.includes(region))continue
      const id='part'+i
      if(!a[id]||!a[id].length){put(region+'不适，具体表现待核实');continue}
      many(id,{疼痛:[region+'疼痛',region+'无疼痛'],酸胀:[region+'酸胀',region+'无酸胀'],僵硬:[region+'僵硬',region+'无僵硬'],冰凉:[region+'冰凉',region+'无冰凉'],其他不适:[region+'有其他不适','']})
    }
    if(!a.place.includes(UNSURE)){
      const rest=parts.filter(x=>!a.place.includes(x))
      if(rest.length)put(rest.join('、')+(rest.length>1?'均':'')+'无疼痛、无酸胀、无僵硬、无冰凉等不适')
    }
    if(a.placeNote)note('部位补充：'+a.placeNote)
  }
  stop();many('limb');many('skin');stop()
  one('sweat',{'正常':'汗量正常','偏多':['汗多'],'偏少':['汗少']})
  many('sweatSigns');finish()
  const signs={
    fever:{自觉发热:['自觉发热'],自觉未发热:'自觉无发热'},
    hypertension:{是:['既往曾测出高血压'],否:'既往未测出高血压'},
    edema:{无:'无水肿'},heel:{无:'无足跟干裂',有:['足跟干裂']},bleeding:{无:'无异常出血'},
    palpation:{柔软:'腹部柔软',紧:['腹部紧'],拒按:['腹部拒按']},
    forehead:{凉:['额头凉'],烫:['额头烫'],正常:'额头温度正常'}
  }
  for(const page of [1,2,5]){
    for(const f of fields.filter(f=>f.extension&&f.page===page)){
      const v=clean(a[f.id])
      if(!v)continue
      if(v==='不清楚'){put(f.label.replace(/吗？|？/g,'')+'待核实');continue}
      if(f.id==='temperature'){put('体温'+(/^\d+(\.\d+)?$/.test(v)?v+'℃':v));continue}
      if(f.id==='pressure'){put('最近一次血压'+(/^\d+\/\d+$/.test(v)?v+' mmHg':v));continue}
      if(signs[f.id]&&Object.hasOwn(signs[f.id],v)){one(f.id,signs[f.id]);continue}
      const label=({fever:'自觉发热',hypertension:'既往血压升高',trigger:'大便偏稀诱因'})[f.id]||f.label
      if(v==='无'){put('无'+label);continue}
      const known=f.shortcuts.includes(v)&&!['正常','淡红','未测'].includes(v)&&page===5
      put((f.id==='edema'&&v.endsWith('水肿')?'':label+'：')+v,known)
    }
    finish(({1:'补充病史与测量',2:'二便补充',5:'望诊、触诊及其他表现'})[page])
  }
  line('其他补充',a.other)
  return lines
}
function text(lines,marked=false){
  return lines.map(l=>(l.label?l.label+'：':'')+l.parts.map(p=>p.bold&&marked?'【'+p.text+'】':p.text).join('')).join('\n')
}
module.exports={build,text,layout,pairs,nightText,quantity}

modules.record=module.exports})({},s=>modules[s.slice(2)]);
(function(module,require){
module.exports = [
  "姓名：XXX（序号）（居住城市）   性别：男/女   年龄：XX岁",
  "初诊/复诊：XXXX-XX-XX        预诊人：",
  "身高：   cm，体重：   kg",
  "出生城市：   现居城市：",
  "家族病史：",
  "既往病史：（糖尿病、高血压等患者，注意问目前口服药是啥，病史几年）",
  "现病史：（如果有出院小结可以直接照着上面的现病史打上来，如果没有，可以简单记录起病时的症状、做过什么检查、在哪确诊、经过什么主要的治疗、现在病情控制如何）",
  "辅助检查：（需要把报告单上异常数据按照时间顺序写上，标注具体日期）",
  "既往西药应用史（半年内）：（西药和外涂药膏名称写上）",
  "现用药：（药名+日几片）历诊时间与处方：",
  "主诉：最困扰最不舒服的症状和持续时间",
  "复诊反馈：",
  "刻下症状：有无口干、口苦、口臭？刷牙出不出血？有无咳嗽痰？饮水多不多？饮冷热温都可以吗？饮冷有无腹痛腹泻？食欲食量正常吗？有无反酸烧心嗳气？有无腹痛腹胀？自觉腹部发凉透风吗？腹部扪凉吗？有无肠鸣？大便1日1次吗？成形吗？不干不稀？或稀溏？或前成形后稀溏？或前干硬后稀溏？排解顺畅吗？小便有无尿频尿急？色黄不黄？排尿顺畅吗？有无灼热（如有需要追问是经常灼热还是偶尔灼热）？夜尿几次？",
  "月经周期30天，经期5-7天，量不多不少，色鲜红/暗红，有无血块？经期小腹不疼不凉、腰不酸不疼不凉、手足不凉不麻，经前有无乳房胀痛？经间期有无异常出血？白带量正常吗？颜色正常吗？有无异味？",
  "有无头晕头痛头胀？有无耳鸣？有无眼干痒流泪？有无鼻塞喷嚏流涕？有无心慌胸闷？有无睡眠差？有无梦多？情绪有无异常，记忆力好不好？（儿科补充问诊：睡觉有无蹬被、磨牙、梦呓、翻腾）",
  "怕风吗？怕冷吗？怕热吗？有无颈肩腰背或肌肉关节疼痛、酸胀、僵硬、冰凉等不适？自觉手足凉吗？手足有无麻木、抽筋，皮肤有无皮疹长疮，出汗多不多？有无食汗？有无稍动即汗出？有无盗汗？汗后凉不凉？"
]

modules.template=module.exports})({},s=>modules[s.slice(2)]);
(function(module,require){
function sample(F,key){
  const a={
    name:'林某某',age:'36',gender:'女',date:'2026-12-17',visit:'复诊',serial:'06',interviewer:'示例医生',
    height:'162',weight:'55',birth:'长沙',city:'常德',chief:'睡眠不安',duration:'3个月',feedback:'入睡较前容易，仍易醒。',
    family:'无',past:'无',story:'3个月前夜间易醒，尚未做过检查或治疗，近日睡眠略有改善。',exam:'没做过检查',meds:'无',current:'无',prior:'上次就诊未开处方。',
    mouth:['口干'],mouthNote:'晨起为主',cough:[F.NONE],water:'正常',temp:'喜欢温的',chill:[F.NONE],
    food:'胃口和饭量都正常',gut:[F.NONE],stool:F.normalStool,urine:F.normalUrine,night:'1',
    status:'有月经',cycle:'30',period:'5～7',flow:'适中',blood:'鲜红',periodSigns:['手脚凉'],before:[F.NONE],leu:F.normalLeu,
    head:['头晕'],nose:[F.NONE],chest:[F.NONE],sleep:['睡不好','梦多'],weather:['怕冷'],place:['颈部'],part0:['酸胀','僵硬'],
    limb:['手脚凉'],skin:[F.NONE],sweat:'正常',sweatSigns:[F.NONE],other:'最近改上夜班，作息不规律。'
  }
  if(key==='male')Object.assign(a,{name:'周某某',gender:'男',age:'45',height:'173',weight:'68',visit:'初诊',chief:'颈部酸胀',story:'3个月前久坐后颈部酸胀，未做检查，未就诊治疗，仍有不适。',sleep:[F.NONE],prior:'无',other:''})
  if(key==='child')Object.assign(a,{name:'小安',gender:'男',age:'7',height:'120',weight:'22',visit:'初诊',chief:'夜间易醒',duration:'1个月',story:'一个月前开始夜间易醒，未检查、未就诊治疗，现仍易醒。',prior:'无',child:['踢被子','磨牙'],place:[F.NONE],mouth:[F.NONE],mouthNote:'',head:[F.NONE],other:'家长代填。'})
  if(key==='older')Object.assign(a,{name:'吴某某',age:'63',status:'已绝经',other:''})
  F.prune(a,'doctor')
  return a
}
module.exports=sample

modules.samples=module.exports})({},s=>modules[s.slice(2)]);
