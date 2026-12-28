const base='https://cloud1-d2g9b9kpyea89837a-1500913126.ap-shanghai.app.tcloudbase.com/zhiwei-api'
const name='zw-private-session-v1'
let session='',enabled=false
export const configured=()=>enabled
function restore(){
 try{return sessionStorage.getItem(name)||localStorage.getItem(name)||''}catch{return ''}
}
function clear(){
 session='';enabled=false
 try{sessionStorage.removeItem(name);localStorage.removeItem(name)}catch{}
}
export function logout(){clear();location.reload()}
async function post(endpoint,body,signal){
 const headers={'Content-Type':'application/json'}
 if(session)headers['X-ZW-Session']=session
 let r,d
 try{
   r=await fetch(base+'/'+endpoint,{method:'POST',headers,body:JSON.stringify(body),credentials:'omit',cache:'no-store',redirect:'error',referrerPolicy:'no-referrer',signal:signal||AbortSignal.timeout(15000)})
   d=await r.json()
 }catch(e){throw Error(e.name==='TimeoutError'?'请求超时。请稍后重试。':'未能连接知微服务，请检查网络或稍后再试。')}
 if(!r.ok||!d.ok){
   if(r.status===401)clear()
   throw Error(r.status===401&&endpoint!=='login'?'登录已过期。请先保存本机草稿，再刷新并登录。':(d.error||'知微服务暂不可用'))
 }
 return d
}
export async function refresh(){const r=await post('session',{});enabled=r.configured;return enabled}
export async function organize(type,text,signal,writing=false){return post('compose',{type,text,writing,simulated:true,confirm:true},signal)}
export async function login(app){
 const $=id=>document.getElementById(id)
 session=restore()
 if(session){
   try{const d=await post('session',{});enabled=d.configured;return d.vault}catch{session=''}
 }
 document.body.classList.add('signedOut')
 app.innerHTML='<section class="entrance"><div class="cover"><svg class="land" viewBox="0 0 440 176" aria-hidden="true" preserveAspectRatio="xMidYMid slice"><circle cx="339" cy="53" r="25" fill="#f2d9a7"/><path fill="#99c5b8" opacity=".54" d="M0 90Q34 74 78 92T170 90L217 63Q236 48 264 70L305 97Q330 107 371 76T440 78V176H0Z"/><path fill="#6fac9b" opacity=".6" d="M0 95L29 104Q87 146 150 108T237 98L285 119Q331 127 365 104L440 64V176H0Z"/><path fill="#2d756b" d="M0 99Q85 155 168 126T256 117Q342 156 440 106V176H0Z"/><path fill="#16524e" d="M0 121Q109 174 204 142T335 139Q380 145 440 121V176H0Z"/><path d="M0 153Q165 134 231 158T440 145" stroke="#cdebe0" fill="none" opacity=".5"/></svg><div class="coverTitle"><img src="./icon.svg" width="35" height="35" alt=""><span>知微</span></div><p>ICU 病历助手</p></div>'+
 '<div class="loginBody stack"><div><h1>进入我的工作台</h1><p class="meta">查看床位、器官支持变化与待交接事项</p></div><label>私人访问码<input id="code" type="password" inputmode="text" autocomplete="off" autocapitalize="characters" placeholder="请输入电脑上显示的知微访问码" maxlength="38" spellcheck="false"></label><label class="labcheck"><input id="keep" type="checkbox">在这台私人设备记住登录 7 天</label><p class="msg hideEmpty" id="err" role="alert"></p><button id="enter" class="primary">进入工作台</button>'+
 '<a href="./receive.html?v=8" class="collectLink">电脑取件 · 只接收一篇成稿</a><details><summary>首次使用，在哪里找访问码？</summary><p class="muted">在首次部署的电脑上打开“知微登录与配置”，点“查看访问码”。输入时可忽略横线和大小写。请勿在此输入其他账号密码或 API 密钥。</p></details><small>仅限虚构病例试用。记录保存在当前浏览器，可在设置中导入加密备份。</small></div></section>'
 return new Promise(resolve=>{
   const button=$('enter'),input=$('code')
   input.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)button.click()}
   button.onclick=async()=>{
     const code=input.value.replace(/[\s-]/g,'').toUpperCase()
     if(!/^[A-Z2-9]{20}$/.test(code)){$('err').textContent='请核对 20 位知微专用访问码。';return}
     button.disabled=true;button.textContent='正在登录…';$('err').textContent=''
     try{
       const keep=$('keep').checked
       const d=await post('login',{code,keep})
       input.value=''
       clear();session=d.token;enabled=d.configured
       try{(keep?localStorage:sessionStorage).setItem(name,session)}catch{}
       document.body.classList.remove('signedOut')
       app.replaceChildren()
       resolve(d.vault)
     }catch(e){$('err').textContent=e.message}
     finally{button.disabled=false;button.textContent='进入工作台'}
   }
 })
}
export async function revise(type,text,revision,signal){return post('compose',{type,text,revision,simulated:true,confirm:true},signal)}
export function transfer(action,data){return post(action,data)}
