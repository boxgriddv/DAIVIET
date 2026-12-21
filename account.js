/* Account bootstrap: identity and member permissions are established by the
   hosted worker. Browser storage is only a device-local workspace. */
(()=>{
 const app=document.getElementById('app');
 const labels={admin:'Quản trị viên',manager:'Quản lý',designer:'Thiết kế',production:'Sản xuất',offline:'Thiết kế offline'};
 const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const scriptNames=['templates.js','pro-engine.js','pro-export.js','technical-fonts.js','technical-pdf.js','pro-ui.js','drive-archive.js','paper-cost-engine.js','integrated-cost.js','app.js'];
 let started=false,checking=false;
 const signin='/auth/google/start',signout='/auth/logout';
 const icon='<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 1 1 8 0v3m-4 4v3"/></svg>';
 function welcome(content){
  app.innerHTML='<div class="account-entry"><section class="account-hero"><div class="entry-brand"><img src="assets/dai-viet-design.jpg" alt="Đại Việt Design"><span>BoxGrid</span></div><div class="entry-illustration" aria-hidden="true"><svg viewBox="0 0 460 260" fill="none"><path d="M44 90 44 26 133 26 133 90 196 90 196 35 265 35 265 90 354 90 354 26 417 26 417 90 417 172 354 172 354 233 265 233 265 172 196 172 196 225 133 225 133 172 44 172 20 160 20 102Z" stroke="#e6c589" stroke-width="1.8" stroke-linejoin="round"/><path d="M44 90H417M44 172H417M44 90V172M133 90V172M196 90V172M265 90V172M354 90V172" stroke="#bba7d5" stroke-width="1.1" stroke-dasharray="5 4"/><path d="M44 74V63H133V74M143 90H156M143 172H156M151 90V172M44 53H132" stroke="#d6d0e3" stroke-width=".7"/><circle cx="44" cy="90" r="3" fill="#e6c589"/><circle cx="417" cy="172" r="3" fill="#e6c589"/></svg></div><div><h1>Thiết kế chính xác.<br>Quản lý gọn gàng.</h1><p>Khuôn bế, dàn trang, định mức giấy và hồ sơ kỹ thuật trong một không gian.</p></div><div class="entry-foot">THÀNH ĐẠI · Đại Việt Design <a href="tel:0984826332">0984.826.332</a></div></section><section class="account-form"><div class="account-login-card">'+content+'<div class="entry-lock">'+icon+'<span>Không lưu mật khẩu trong BoxGrid. Quyền vào website được xác minh qua Google.</span></div><div class="entry-offline" data-offline-panel><strong data-offline-label>Đang kiểm tra ngoại tuyến…</strong><small data-offline-description>Mở ứng dụng lần đầu khi có Internet.</small><button type="button" data-offline-prepare>Kiểm tra</button></div></div></section></div>';
  window.DMOffline?.refresh();
 }
 function errorView(message,actions){welcome('<div class="entry-label">BOXGRID · TÀI KHOẢN</div><h2>'+message.title+'</h2><p>'+message.text+'</p>'+actions)}
 const loginLink='<a class="account-primary" href="'+signin+'" target="_top">Đăng nhập bằng tài khoản Google</a>';
 async function getAccount(){
  let res;try{res=await fetch('/api/account',{credentials:'same-origin',cache:'no-store',headers:{Accept:'application/json'}})}catch{return {error:'network'}}
  if(res.redirected)return {error:'signin'};
  if(!res.headers.get('content-type')?.includes('application/json'))return {error:res.status===401||res.status===403?'signin':'service_unavailable'};
  try{return await res.json()}catch{return {error:'service_unavailable'}}
 }
 function scope(account){
  const prefix=account.role==='admin'?'':account.role==='offline'?'boxgrid-offline:':'boxgrid-member:'+encodeURIComponent(account.id)+':';
  return Object.freeze({getItem:k=>localStorage.getItem(prefix+k),setItem:(k,v)=>localStorage.setItem(prefix+k,v),removeItem:k=>localStorage.removeItem(prefix+k)});
 }
 async function start(account){
  if(started)return;started=true;
  const storagePrefix=account.role==='admin'?'':account.role==='offline'?'offline':encodeURIComponent(account.id);
  globalThis.BoxAccount=Object.freeze({...account,roleLabel:labels[account.role],storagePrefix,offline:account.role==='offline',signout});
  globalThis.BoxStorage=scope(account);
  app.innerHTML='<div class="account-loading"><img src="assets/icon-192.png" alt=""><h2>Đang tải không gian làm việc…</h2></div>';
  try{
   for(const src of scriptNames)await new Promise((resolve,reject)=>{const s=document.createElement('script');s.src=src;s.onload=resolve;s.onerror=reject;document.head.append(s)});
  }catch{app.innerHTML='<div class="account-loading"><h2>Không tải đủ tệp ứng dụng.</h2><button onclick="location.reload()">Thử lại</button></div>';return}
  if(account.role!=='offline'){
   const verify=async()=>{
    if(checking||navigator.onLine===false)return;checking=true;
    try{
     const next=await getAccount();
     if(next.error==='not_registered'||next.error==='signin'||(next.account&&(next.account.id!==account.id||next.account.role!==account.role)))location.reload();
    }finally{checking=false}
   };
   window.addEventListener('online',verify);window.addEventListener('focus',verify);setInterval(verify,60000);
  }
 }
 async function init(){
  welcome('<div class="entry-label">ĐĂNG NHẬP THÀNH VIÊN</div><h2>Đang xác minh email…</h2><p>Kiểm tra tài khoản và quyền truy cập.</p>');
  const result=await getAccount();
  if(result.account&&labels[result.account.role]&&result.account.role!=='offline'){
   const a=result.account;
   welcome('<div class="entry-label">TÀI KHOẢN ĐÃ XÁC MINH</div><h2>Chào mừng đến BoxGrid</h2><p>Đăng nhập với email được quản trị viên cấp quyền.</p><div class="verified-account"><div class="account-avatar">'+esc((a.name||a.email).slice(0,1).toUpperCase())+'</div><div><strong>'+esc(a.name||a.email)+'</strong><small>'+esc(a.email)+'</small></div><span>'+esc(labels[a.role])+'</span></div><button class="account-primary" id="account-enter">Vào không gian làm việc</button><a class="account-secondary" href="'+signout+'" target="_top">Đổi tài khoản / Đăng xuất</a>');
   document.getElementById('account-enter').onclick=()=>start(a);
  }else if(result.error==='network'){
   errorView({title:'Kết nối ngoại tuyến',text:'Bạn có thể vẽ khuôn và tính giấy trong kho offline riêng trên thiết bị. Không truy cập hồ sơ tài khoản hoặc quản lý thành viên khi chưa xác minh email.'},'<button class="account-primary" id="offline-enter">Vào chế độ offline riêng</button><button class="account-secondary" id="account-retry">Thử kết nối lại</button>');
   document.getElementById('offline-enter').onclick=()=>start({id:'offline',email:'',role:'offline',name:'Offline'});document.getElementById('account-retry').onclick=()=>location.reload();
  }else if(result.error==='not_registered'){
   errorView({title:'Email chưa được cấp quyền',text:'Email '+esc(result.email||'đang đăng nhập')+' chưa được đăng ký hoặc đã bị thu hồi. Liên hệ quản trị viên Thành Đại để được mời và cấp vai trò.'},'<a class="account-primary" href="'+signout+'" target="_top">Đổi tài khoản</a>');
  }else if(result.error==='signin'){
   errorView({title:'Đăng nhập thành viên',text:'Sử dụng đúng email đã được mời vào BoxGrid.'},loginLink);
  }else{
   errorView({title:'Chưa kết nối được tài khoản',text:'Không xác minh được quyền truy cập lúc này. Vui lòng thử lại, không nhập mật khẩu vào BoxGrid.'},'<button class="account-primary" id="account-retry">Thử lại</button>');
   document.getElementById('account-retry').onclick=()=>location.reload();
  }
 }
 init();
})();
