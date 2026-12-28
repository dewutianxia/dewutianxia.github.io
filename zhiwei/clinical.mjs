export const disciplines={west:'西医',cm:'中医',mix:'中西医结合'}
export const order=[2,0,1,10,3,4,14,6,11,12,13,15,16,18,5,17]
export const limits={
 0:'一般入院记录在入院后 24 小时内完成。',
 1:'入院后 8 小时内完成，从入院时间起算。',
 2:'病危随病情变化及时记，至少每日 1 次，时间到分钟。病重至少每 2 天 1 次，稳定至少每 3 天 1 次。',
 3:'按病情和诊疗情况记录。核对查房医师姓名、专业技术职务及实际意见。',
 4:'核对查房医师姓名、专业技术职务、病情分析与意见。',
 5:'出院后 24 小时内完成。',
 6:'经治医师变更时，交班前完成。床旁班次记录不替代正式交班记录。',
 10:'主治医师首次查房记录在入院后 48 小时内完成。核对当地和院内更严的要求。',
 11:'接班后 24 小时内完成。',
 12:'转出前完成，紧急情况除外。',
 13:'转入后 24 小时内完成。',
 14:'抢救时间到分钟。因抢救未及时书写的，结束后 6 小时内据实补记并注明补记情况。',
 15:'长期住院每月小结，交接班或转科记录可代替阶段小结。',
 16:'操作完成后即刻记录。',
 17:'死亡后 24 小时内完成，死亡时间到分钟。',
 18:'按会诊申请记录整理，写明现有病情、诊疗及申请理由和目的。会诊意见由会诊医师另写。'
}
const fields={
 '一般资料':'仅用虚构代号演练。正式病历需核实姓名、性别、年龄、民族、婚姻、出生地、职业、入院和记录时间、病史陈述者',
 '发病节气':'按发病时间核实节气，不按入院或记录日期代填',
 '主诉':'主要症状或体征及持续时间',
 '现病史':'发病、症状演变、伴随表现、相关阴性情况、既往诊疗与一般情况',
 '既往史':'疾病、传染病、预防接种、手术外伤、输血、过敏及其他重要情况',
 '个人史':'居住、工作环境、接触、生活习惯等相关情况',
 '婚育史及月经史':'按实际情况填写，未问及不能当作阴性',
 '家族史':'家属健康状况、类似疾病及遗传线索，勿计入本人症状',
 '体格检查':'体温、脉搏、呼吸、血压及系统查体，按实记载',
 '专科情况':'相关专科所见、重要阳性与有意义的阴性发现',
 '辅助检查':'标明日期、项目和结果。外院资料核实来源及检查编号',
 '初步诊断':'由医师按主次写明。待查、拟诊及不确定性照录',
 '中医疾病诊断':'填写已明确的中医病名，需与证候分开',
 '证候诊断':'填写有四诊与辨证依据的证候，不按病名推断',
 '西医诊断':'填写已明确的西医诊断或原有待查表述',
 '中医四诊':'望、闻、问、切，注意神色形态、语声气息、症状、舌象和脉象。无法获取时记录实际原因',
 '病例特点':'归纳相关病史、阳性发现、有鉴别意义的阴性资料、体检与重要检查',
 '拟诊讨论':'给出初步诊断与依据，分析需要鉴别的疾病及支持与不支持的证据，说明下一步诊治思路',
 '中医辨病辨证依据':'据四诊说明病名、证候与辨证依据',
 '中医鉴别诊断':'列明需鉴别的病证及鉴别要点',
 '西医诊断依据':'围绕诊断说明病史、体征、检查依据与不足',
 '西医鉴别诊断':'记录需鉴别的疾病及支持、不支持的证据',
 '诊疗计划':'已有检查、治疗及具体安排，不把计划写成已执行',
 '中医治疗与调护':'已拟定的治法、方药及用法、其他中医治疗、调护；说明依据',
 '西医诊疗计划':'具体检查、治疗和评估安排',
 '病情变化':'病情的变化、重点查体、重要检查及其意义。可连续书写，换行分段',
 '分析与处理':'已有判断、措施和效果、调整理由、后续安排，以及实际会诊、沟通事项',
 '证候演变与治法方药':'结合四诊写明证候变化、治法与方药调整及依据，未实施的处理不补写',
 '查房医师及职务':'仅填虚构代号和实际演练职务。正式记录需核实姓名、专业技术职务',
 '补充病史及体征':'本次查房补充的病史、体征与相关检查',
 '病情分析':'分析病情变化、诊断与鉴别依据，评价当前治疗效果',
 '理法方药分析':'结合四诊、病机、辨证、治法及方药，记录医师实际分析',
 '查房意见':'仅记此次查房明确提出的诊疗意见和下一步计划',
 '入院及相关日期':'核对入院、交接、转科、小结、出院等本次文书所需日期和时间',
 '转出及转入科室':'转出科室、转入科室及交接情况',
 '入院情况':'主诉、入院病情、主要体征及检查',
 '入院诊断':'按入院时已知情况填写，勿以后续结果回填',
 '诊疗经过':'按时间记录关键措施、变化、疗效及需要说明的调整',
 '目前情况':'最近状态、器官支持和待回报事项',
 '目前诊断':'以记录时点为准，按主次列出',
 '交班注意事项':'重要问题、未完成事项、已制定的应对预案',
 '接班诊疗计划':'接班医师已有判断、复核情况及计划',
 '转科目的及注意事项':'转科原因、待处理事项和注意点',
 '转入诊疗计划':'转入后复核的病情及既定计划',
 '出院诊断':'按出院时明确的诊断填写',
 '出院情况':'出院时病情、客观检查与功能情况',
 '出院医嘱':'仅写已核实的用药、复诊与其他医嘱',
 '中医调护':'记录实际交代的饮食、起居及其他调护',
 '抢救起止时间':'按实际日期和时间记录到分钟',
 '抢救经过':'逐项记病情变化、具体时间、措施及反应。以实际抢救记录为准',
 '参加抢救人员及职称':'演练填代号。正式记录需核实参加人员姓名与专业技术职称',
 '补记说明':'若为补记，明确标注补记及相关时间，不能倒填',
 '操作名称及时间':'操作名称和实际时间',
 '操作经过':'步骤、结果、一般情况、是否顺利和不良反应',
 '术后事项':'注意事项及是否已向患者说明，核对操作医师签名',
 '死亡时间':'核实实际时间，精确到分钟',
 '死亡原因':'医生确认的死亡原因，不能由模型推断',
 '死亡诊断':'由医生填写，保留依据与不确定性',
 '申请理由及目的':'明确需解决的临床问题，核对申请医师签名'
}
export function template(type,profile){
 if(!order.includes(type)||!Object.hasOwn(disciplines,profile))throw Error('未知文书类型')
 const tc=profile!=='west',four=tc?['中医四诊']:[],discussion=tc?['中医辨病辨证依据','中医鉴别诊断','西医诊断依据','西医鉴别诊断']:['拟诊讨论']
 const plan=tc?['中医治疗与调护','西医诊疗计划']:['诊疗计划']
 const round=['查房医师及职务','补充病史及体征',...four,'辅助检查','病情分析',...(tc?['理法方药分析']:[])]
 const summary=['一般资料','入院及相关日期',...([12,13].includes(type)?['转出及转入科室']:[]),'主诉','入院情况','入院诊断','诊疗经过','目前情况','目前诊断']
 const list={
   0:['一般资料',...(tc?['发病节气']:[]),'主诉','现病史','既往史','个人史','婚育史及月经史','家族史',...four,'体格检查','专科情况','辅助检查',...(tc?['中医疾病诊断','证候诊断','西医诊断']:['初步诊断'])],
   1:['病例特点',...four,...discussion,...plan],
   2:['病情变化',...four,'辅助检查','分析与处理',...(tc?['证候演变与治法方药']:[])],
   3:[...round,'查房意见'],4:[...round,'查房意见'],
   10:[...round,...discussion,...plan],
   5:['入院及相关日期','入院情况','入院诊断','诊疗经过','出院诊断','出院情况','出院医嘱',...(tc?['中医调护']:[])],
   6:[...summary,'交班注意事项'],11:[...summary,'接班诊疗计划'],12:[...summary,'转科目的及注意事项'],13:[...summary,'转入诊疗计划'],
   14:['抢救起止时间','病情变化','抢救经过','参加抢救人员及职称','补记说明'],
   15:[...summary,...plan],16:['操作名称及时间','操作经过','术后事项'],
   17:['入院及相关日期','死亡时间','入院情况','入院诊断','诊疗经过','死亡原因','死亡诊断'],
   18:['入院情况','目前情况','诊疗经过','申请理由及目的']
 }[type]
 return list.map(k=>{
   let hint=fields[k]
   if(tc&&k==='现病史')hint+='。结合中医问诊写明寒热、饮食、睡眠、情志、二便等'
   if(type===0&&k==='辅助检查')hint='列出入院前相关检查，按类别和时间记录，外院注明机构及检查号'
   if(type!==0&&k==='一般资料')hint='演练使用虚构代号、性别、年龄。正式记录须核实患者身份及医师签名'
   if(tc&&['入院诊断','目前诊断','出院诊断','死亡诊断'].includes(k))hint+='。分列中医病名、证候和西医诊断'
   if(k==='入院及相关日期')hint='核对入院日期和'+({5:'出院日期',6:'交班日期',11:'接班日期',12:'转出日期',13:'转入日期',15:'小结日期',17:'死亡日期'}[type]||'本次日期')
   if(type===1&&k==='病例特点'&&tc)hint+='，含四诊依据'
   if(k==='诊疗经过'&&type===17)hint+='，重点写病情演变及抢救过程'
   if(k==='诊疗经过'&&profile==='mix')hint+='，分别交代中西医措施、先后与反应'
   if(type===14&&k==='病情变化')hint='抢救前及抢救中病情演变、重要体征与时间'
   if(k==='拟诊讨论'&&type===10)hint='本次查房对诊断依据、鉴别诊断及下一步诊疗的分析'
   return {k,hint}
 })
}
export const canEdit=k=>['现病史','病情变化','分析与处理','病例特点','病情分析','理法方药分析','补充病史及体征','查房意见','证候演变与治法方药','入院情况','诊疗经过','目前情况','出院情况','申请理由及目的','交班注意事项','中医四诊','体格检查','专科情况','评估与计划','本班变化','病情分析及辨证变化','目前情况','交班事项','补充记录','病程正文','病情简介','病情分析及诊疗意见'].includes(k)
export const commonDx='涉及诊断时核对中医病名、证候和西医诊断。'
export function tips(type,p){
 const tc=p!=='west'
 const advice=[limits[type]]
 if(type===0&&tc)advice.push('入院一般资料核对发病节气，现病史结合问诊，另记望、闻、切诊。')
 if(type===2)advice.push('ICU 按实际变化选写意识、呼吸与循环支持、出入量、检查趋势及处置反应。')
 if(tc)advice.push(commonDx)
 if(type===1&&tc)advice.push('逐项核实中西医诊断依据与鉴别，再列中西医诊疗、调护。')
 if(type===2&&tc)advice.push('记录四诊、证候演变和治法方药变化的依据。')
 if(type===10)advice.push('含查房人及职务、补充病史体征、诊断依据、鉴别与计划。')
 if(type===14)advice.push('以真实操作时间为准，核对参加人员与职称。')
 if(p==='mix')advice.push('中西医结合参照中医规范，分别交代两类措施及反应。')
 return advice
}
export function create(type=2,profile='west'){
 return {version:1,profile,layout:type===2?'flow':'titles',values:{},undo:[],links:[]}
}
export function valid(n){
 const d=n.cn
 if(d?.manuscript!==undefined&&(n.type!==2||typeof d.manuscript!=='string'||d.manuscript.length>60000||!d.manuscript.trim()))return false
 if(!d||d.version!==1||!order.includes(n.type)||!Object.hasOwn(disciplines,d.profile)||!['flow','titles'].includes(d.layout))return false
 const names=template(n.type,d.profile).map(f=>f.k)
 return !!d.values&&typeof d.values==='object'&&!Array.isArray(d.values)&&Object.entries(d.values).every(([k,v])=>names.includes(k)&&typeof v==='string'&&v.length<=60000)&&Array.isArray(d.undo)&&d.undo.length<=5&&d.undo.every(x=>x&&names.includes(x.k)&&typeof x.v==='string'&&x.v.length<=60000)&&Array.isArray(d.links)&&d.links.every(x=>x&&names.includes(x.k)&&['shift','lab','material'].includes(x.kind)&&(x.kind!=='material'||typeof x.original==='string'&&typeof x.title==='string'&&x.original.length<=30000)&&typeof x.id==='string'&&/^[a-f0-9-]{36}$/i.test(x.id)&&typeof x.text==='string'&&typeof x.time==='string'&&/^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(x.time))
}
export function output(type,d){
 if(d.manuscript!==undefined)return [{k:'病程正文',v:d.manuscript.trim()}]
 const parts=template(type,d.profile).map(({k})=>({k,v:(d.values[k]||'').trim()})).filter(p=>p.v).map(p=>({k:p.k,v:d.layout==='flow'&&['病情变化','病情分析','分析与处理','病例特点','补充病史及体征','诊疗经过','目前情况','入院情况','现病史'].includes(p.k)?p.v:p.k+'：'+p.v}))
 if(d.profile!=='west'&&d.layout==='titles'){
   const group=(label,keys)=>{
     const first=parts.find(p=>keys.includes(p.k))
     if(first)first.v=label+'：\n'+first.v
   }
   if(type===0)group('初步诊断',['中医疾病诊断','证候诊断','西医诊断'])
   if([1,10].includes(type))group('拟诊讨论',['中医辨病辨证依据','中医鉴别诊断','西医诊断依据','西医鉴别诊断'])
   if([1,10,15].includes(type))group('诊疗计划',['中医治疗与调护','西医诊疗计划'])
 }
 return parts
}
export const freeText=(type,d)=>output(type,d).map(p=>p.v).join('\n')
export function change(d,type,profile){
 const names=template(type,profile).map(f=>f.k)
 const removed=Object.keys(d.values).filter(k=>d.values[k].trim()&&!names.includes(k))
 const fresh={...d,profile,values:Object.fromEntries(Object.entries(d.values).filter(([k])=>names.includes(k))),undo:d.undo.filter(x=>names.includes(x.k)),links:d.links.filter(x=>names.includes(x.k))}
 return {removed,fresh}
}
export function gaps(type,d){
 const set=k=>d.values[k]?.trim()
 const missing=template(type,d.profile).filter(({k})=>!set(k)&&!['补记说明','辅助检查','专科情况','婚育史及月经史'].includes(k)).map(f=>f.k)
 const hints=[]
 if(missing.length)hints.push('请按实际核对空栏：'+missing.join('、'))
 if(d.profile!=='west'&&set('中医四诊')&&(!set('中医四诊').includes('舌')||!set('中医四诊').includes('脉')))hints.push('请复核舌、脉记录，无法获取时据实说明。')
 if(d.profile!=='west')for(const k of ['入院诊断','目前诊断','出院诊断','死亡诊断']){
   if(set(k))hints.push(k+'请核实病名、证候和西医诊断是否分别列明。')
 }
 if(type===14&&set('抢救起止时间')&&!/\d{1,2}[:：时]\d{1,2}/.test(set('抢救起止时间')))hints.push('请核对抢救时间是否精确到分钟。')
 return hints
}
export function example(type,profile){
 const d=create(type,profile)
 const v={'主诉':'咳嗽、咳痰 3 天。','现病史':'3 天前出现咳嗽、咳痰，夜间较明显。','病情变化':'今日查房，患者诉咳嗽较前减轻，仍有少量白痰，夜间偶咳。查体双肺呼吸音粗。','分析与处理':'痰培养结果待回报。已记录的查房意见为继续观察症状变化，留意培养结果。','中医四诊':'神清，语声清，咳嗽，痰白，舌淡红、苔薄白，脉浮。','证候演变与治法方药':'较前咳嗽减轻，痰量减少。原记录为治法未变，方药未作调整。','补充病史及体征':'患者诉夜间偶咳，痰量较前减少。双肺呼吸音粗。','病情分析':'患者咳嗽较前减轻，仍有少量咳痰，培养结果待回报。','查房意见':'按本次查房意见随访培养结果。','病例特点':'因咳嗽、咳痰 3 天入院，以夜间明显，查体双肺呼吸音粗。','入院情况':'因咳嗽、咳痰 3 天入院。','目前情况':'咳嗽较前减轻，仍有少量白痰。','诊疗经过':'入院后咳嗽较前减轻，痰培养结果待回报。','申请理由及目的':'请协助评估持续夜间咳嗽。'}
 for(const {k} of template(type,profile))if(v[k])d.values[k]=v[k]
 if(type===0){
   Object.assign(d.values,{一般资料:'虚构甲，男，58 岁，病史由本人陈述。',体格检查:'双肺呼吸音粗。'})
   if(profile==='west')d.values.初步诊断='咳嗽原因待查，肺部感染可能。'
   else Object.assign(d.values,{发病节气:'立冬',中医疾病诊断:'咳嗽',证候诊断:'风寒袭肺证',西医诊断:'咳嗽原因待查，肺部感染可能。'})
 }
 if(type===2){
   d.values.病情变化='今日查房，患者神志清楚，诉气促较昨日减轻，仍咳少量白痰。\n经鼻高流量吸氧，流量 40 L/min，FiO₂ 40%，SpO₂ 96%。双肺呼吸音粗。'
   d.values.辅助检查='痰培养结果待回报。'
   d.values.分析与处理='同等呼吸支持下气促较前减轻。查房意见为继续观察呼吸情况，追踪痰培养结果。'
 }
 if([1,10].includes(type)){
   const reason='患者咳嗽、咳痰，双肺呼吸音粗，考虑呼吸道感染可能。'
   const diff='支气管炎与肺炎尚需鉴别，目前缺少胸部影像依据。'
   if(profile==='west')Object.assign(d.values,{拟诊讨论:reason+diff,诊疗计划:'拟完善胸部影像检查，结合结果再评估。'})
   else Object.assign(d.values,{中医辨病辨证依据:'咳嗽为主，痰白，苔薄白，脉浮。原诊断为咳嗽，风寒袭肺证。',中医鉴别诊断:'与风热犯肺证鉴别，现痰白，苔薄白。',西医诊断依据:reason,西医鉴别诊断:diff,中医治疗与调护:'原计划为疏风散寒、宣肺止咳，调护嘱注意避风。',西医诊疗计划:'拟完善胸部影像检查，结合结果再评估。'})
 }
 if([3,4,10].includes(type))d.values.查房医师及职务='虚构医师甲，'+(type===4?'主任医师':'主治医师')
 if(type===16)d.values={'操作名称及时间':'演练当日 10:20，动脉穿刺采血。','操作经过':'采血完成，标本已送检。'}
 if(type===17)d.values={'入院情况':'因意识障碍入院。','诊疗经过':'演练当日 08:10 发现呼吸、心跳停止，随即行心肺复苏。08:40 抢救无效，宣布死亡。','死亡时间':'演练当日 08:40'}
 if(type===14)d.values={'抢救起止时间':'演练当日 08:10 至 08:25','病情变化':'08:10 发现患者呼之不应，呼吸、心跳停止。','抢救经过':'08:10 开始心肺复苏。08:25 恢复自主循环。','参加抢救人员及职称':'虚构甲，主治医师。'}
 return d
}
export function selectText(text,scope){
 if(scope==='all')return {from:0,to:text.length,source:text}
 const match=[...text.matchAll(/[^\r\n]+/g)].filter(m=>m[0].trim())[Number(scope)]
 if(!match)return null
 return {from:match.index,to:match.index+match[0].length,source:match[0]}
}
export function apply(text,chosen,next){
 if(!chosen||chosen.source!==text.slice(chosen.from,chosen.to)||!next.trim())throw Error('原文有变动，请重新选择。')
 return text.slice(0,chosen.from)+next+text.slice(chosen.to)
}
export function saveUndo(d,k){
 const v=d.values[k]||''
 if(d.undo[0]?.k===k&&d.undo[0].v===v)return
 d.undo=[{k,v},...d.undo].slice(0,5)
}
export const references=[
 ['国家《病历书写基本规范》','https://eq.jiceng.zhengzhou.gov.cn/021011002/6447542.jhtml','卫医政发〔2010〕11号，主要参照第十七、十八、二十二条。'],
 ['国家《中医病历书写基本规范》','https://hospital.seu.edu.cn/2023/0304/c29923a435974/pagem.htm','国中医药医政发〔2010〕29号，主要参照第十、十八、十九、二十三、三十七条。'],
 ['湖南省《医疗纠纷预防与处理办法》','https://www.hunan.gov.cn/hnszf/szf/hnzb_18/xxgz/202012/t20201230_14098185.html','2022 年修正，第十六条涉及病历书写和保管。'],
 ['湖南省卫健委 · 医疗质量行动（2023—2025年）','https://wjw.hunan.gov.cn/wjw/xxgk/tzgg/202307/t20230728_29413171.html','阶段性行动中的病历质控重点，作为历史参考。'],
 ['湖南省中医药管理局 · 2026年工作要点','https://tcm.hunan.gov.cn/tcm/xxgk/ghjh/202609/t20260909_34060085.html','病案首页填报、医疗质量管理和电子病历可追溯性。'],
 ['电子病历信息使用管理','https://app.www.gov.cn/govdata/gov/202507/01/531972/article.html','2025 年通知。未经授权不得传输病历资料。']
]
