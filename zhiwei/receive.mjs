import {ticket,reveal} from './exchange.mjs?v=8'
import {transfer} from './account.mjs?v=8'
const $=id=>document.getElementById(id)
let timer,rev=0
function reset(){
 rev++;clearInterval(timer)
 $('paper').value=$('pin').value=$('status').textContent=''
 $('pickup').hidden=false;$('reading').hidden=true;$('take').disabled=false
}
window.addEventListener('pagehide',reset)
window.addEventListener('pageshow',reset)
$('erase').onclick=reset
$('pin').onkeydown=e=>{if(e.key==='Enter')$('take').click()}
$('take').onclick=async()=>{
 const request=++rev
 $('take').disabled=true;$('status').textContent='正在取件…'
 try{
   const t=await ticket($('pin').value)
   const {box}=await transfer('take',{id:t.id})
   const text=await reveal(box,t)
   if(request!==rev)return
   $('pin').value='';$('paper').value=text
   $('reading').hidden=false;$('pickup').hidden=true;$('status').textContent=''
   const end=Date.now()+300000
   const tick=()=>{
     const left=Math.ceil((end-Date.now())/1000)
     if(left<=0){reset();$('status').textContent='已自动清空页面。';return}
     $('clock').textContent=left+' 秒后清空页面'
   }
   timer=setInterval(tick,1000);tick()
 }catch(e){if(request===rev)$('status').textContent=e.name==='OperationError'?'无法解密，请从手机重新发送。':e.message}
 finally{if(request===rev)$('take').disabled=false}
}
$('copy').onclick=async()=>{
 try{await navigator.clipboard.writeText($('paper').value);$('status').textContent='已复制，请在允许的位置粘贴，用完后清理系统剪贴板。'}
 catch{$('paper').select();$('status').textContent='浏览器未允许直接复制，已全选。可按 Ctrl+C。'}
}
