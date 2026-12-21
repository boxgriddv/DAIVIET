/* The native install prompt is offered when available. Safari and other
   browsers use their own Add to Home Screen / Install menu instead. */
(()=>{
  let installPrompt=null;
  const display=window.matchMedia('(display-mode: standalone)');
  const installed=()=>display.matches || navigator.standalone===true;
  const refresh=()=>{document.documentElement.dataset.pwaInstalled=installed()?'true':'false'};
  refresh();
  if(display.addEventListener)display.addEventListener('change',refresh);
  else if(display.addListener)display.addListener(refresh);
  window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installPrompt=e;refresh()});
  window.addEventListener('appinstalled',()=>{installPrompt=null;document.documentElement.dataset.pwaInstalled='true';closeHelp()});
  const closeHelp=()=>{const dialog=document.querySelector('#pwa-help');if(!dialog)return;if(typeof dialog.close==='function'&&dialog.open)dialog.close();else dialog.removeAttribute('open')};
  function help(){
    let dialog=document.querySelector('#pwa-help');
    if(!dialog){
      dialog=document.createElement('dialog');
      dialog.id='pwa-help';
      dialog.setAttribute('aria-labelledby','pwa-help-heading');
      dialog.innerHTML='<div class="pwa-help-top"><img src="assets/icon-192.png" alt=""><div><h2 id="pwa-help-heading">Cài đặt BoxGrid</h2><p>Ứng dụng web miễn phí</p></div><button type="button" data-pwa-close aria-label="Đóng">✕</button></div><div class="pwa-help-body"><div class="pwa-instruction" data-platform="android"><h3>Android · Chrome</h3><ol><li>Mở website trong Chrome.</li><li>Nhấn menu ⋮, chọn <b>Cài đặt ứng dụng</b> hoặc <b>Thêm vào màn hình chính</b>.</li><li>Xác nhận và mở biểu tượng BoxGrid.</li></ol></div><div class="pwa-instruction" data-platform="ios"><h3>iPhone / iPad · Safari</h3><ol><li>Mở website trong Safari.</li><li>Nhấn <b>Chia sẻ</b> (hình vuông có mũi tên lên).</li><li>Chọn <b>Thêm vào màn hình chính</b>, rồi nhấn <b>Thêm</b>.</li></ol></div><div class="pwa-instruction" data-platform="desktop"><h3>Máy tính · Chrome / Edge</h3><p>Dùng biểu tượng cài đặt ở thanh địa chỉ hoặc chọn Cài đặt ứng dụng trong menu trình duyệt.</p></div><p class="pwa-note">Sau khi cài đặt, hãy mở ứng dụng từ màn hình chính khi có Internet và chờ “Sẵn sàng offline”. Sau đó có thể vẽ khuôn, tính giấy và xuất file trong kho offline riêng khi mất mạng. Kho tài khoản cần xác minh email trực tuyến; Drive cần Internet để đồng bộ.</p><button type="button" class="primary" data-pwa-close>Đã hiểu</button></div>';
      document.body.append(dialog);
      dialog.querySelectorAll('[data-pwa-close]').forEach(b=>b.addEventListener('click',closeHelp));
    }
    const ua=navigator.userAgent||'',ios=/iPhone|iPad|iPod/i.test(ua)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1),android=/Android/i.test(ua);
    dialog.querySelectorAll('[data-platform]').forEach(el=>el.hidden=el.dataset.platform==='desktop'&&(ios||android));
    if(ios||android){const selected=dialog.querySelector('[data-platform="'+(ios?'ios':'android')+'"]');dialog.querySelector('.pwa-help-body').prepend(selected)}
    if(typeof dialog.showModal==='function'){if(!dialog.open)dialog.showModal()}else dialog.setAttribute('open','');
  }
  document.addEventListener('click',async e=>{
    const button=e.target.closest?.('[data-pwa-install]');
    if(!button)return;
    e.preventDefault();
    if(installed())return;
    if(!installPrompt){help();return}
    const prompt=installPrompt;installPrompt=null;
    try{await prompt.prompt();await prompt.userChoice}catch{help()}
  });
  const supported='serviceWorker' in navigator&&window.isSecureContext&&window.top===window;
  let state='checking',registration=null,errorText='',preparing=false,checkSeq=0;
  const labels={
    checking:['Đang kiểm tra offline…','Giữ kết nối Internet để chuẩn bị tệp ứng dụng.'],
    ready:['Sẵn sàng offline','Có thể vẽ khuôn, tính giấy, lưu kho và xuất file khi mất mạng.'],
    missing:['Chưa sẵn sàng offline','Mở ứng dụng khi có Internet và bấm Chuẩn bị offline.'],
    unsupported:['Không hỗ trợ offline ở khung này','Mở địa chỉ website trực tiếp trong Safari hoặc Chrome rồi thử lại.'],
    error:['Chưa tải đủ tệp offline','Kiểm tra kết nối mạng và bấm Thử lại.']
  };
  function renderOffline(){
    const [label,desc]=labels[state]||labels.checking;
    document.querySelectorAll('[data-offline-panel]').forEach(panel=>{
      panel.dataset.state=state;
      const title=panel.querySelector('[data-offline-label]'),sub=panel.querySelector('[data-offline-description]'),btn=panel.querySelector('[data-offline-prepare]');
      if(title)title.textContent=label;
      if(sub)sub.textContent=state==='ready'&&!navigator.onLine?'Đang dùng bản trên thiết bị. Drive sẽ đồng bộ khi có mạng.':state==='error'&&errorText?desc+' '+errorText:desc;
      if(btn){btn.textContent=state==='ready'?'Kiểm tra':state==='checking'?'Đang tải…':state==='error'?'Thử lại':'Chuẩn bị offline';btn.disabled=preparing||state==='checking'||state==='unsupported'||(!navigator.onLine&&state!=='ready')}
    });
    document.querySelectorAll('[data-offline-flag]').forEach(el=>el.hidden=navigator.onLine);
  }
  function askWorker(worker,type,timeout=4500){
    return new Promise(resolve=>{
      if(!worker)return resolve(null);
      const channel=new MessageChannel(),finish=value=>{clearTimeout(timer);channel.port1.close();resolve(value)};
      const timer=setTimeout(()=>finish(null),timeout);
      channel.port1.onmessage=e=>finish(e.data||null);
      try{worker.postMessage({type},[channel.port2])}catch{finish(null)}
    });
  }
  async function checkOffline(){
    if(!supported){state='unsupported';renderOffline();return}
    const seq=++checkSeq;
    try{
      registration=registration||await navigator.serviceWorker.getRegistration('./');
      const worker=registration?.active||navigator.serviceWorker.controller;
      const result=await askWorker(worker,'DM_OFFLINE_STATUS');
      if(seq!==checkSeq)return;
      state=result?.ready?'ready':registration?.installing||registration?.waiting?'checking':'missing';
      renderOffline();
    }catch{if(seq===checkSeq){state='missing';renderOffline()}}
  }
  function watchRegistration(reg){
    const watch=worker=>{if(!worker)return;worker.addEventListener('statechange',()=>{if(worker.state==='activated'||worker.state==='redundant')checkOffline()})};
    watch(reg.installing);watch(reg.waiting);reg.addEventListener('updatefound',()=>{state='checking';renderOffline();watch(reg.installing)});
  }
  async function prepareOffline(manual=false){
    if(!supported){state='unsupported';renderOffline();return}
    if(preparing)return;
    preparing=true;state='checking';errorText='';renderOffline();
    try{
      if(manual&&navigator.storage?.persist)navigator.storage.persist().catch(()=>{});
      registration=await navigator.serviceWorker.register('./sw.js',{scope:'./',updateViaCache:'none'});
      watchRegistration(registration);
      if(manual&&navigator.onLine)await registration.update().catch(()=>{});
      if(manual&&registration.active){
        const result=await askWorker(registration.active,'DM_PREPARE_OFFLINE',30000);
        if(result?.error)errorText=result.error;
      }
      await checkOffline();
      if(errorText&&state!=='ready'&&state!=='checking')state='error';
    }catch(err){state='error';errorText='';console.warn('Không chuẩn bị được ngoại tuyến:',err.message)}
    finally{preparing=false;renderOffline()}
  }
  window.DMOffline={refresh:renderOffline,check:checkOffline};
  document.addEventListener('click',e=>{const b=e.target.closest?.('[data-offline-prepare]');if(!b)return;e.preventDefault();if(state==='ready')checkOffline();else prepareOffline(true)});
  window.addEventListener('online',()=>{renderOffline();checkOffline()});
  window.addEventListener('offline',()=>{renderOffline();checkOffline()});
  if(supported){
    navigator.serviceWorker.addEventListener('controllerchange',()=>checkOffline());
    window.addEventListener('load',()=>{if(navigator.onLine)prepareOffline();else checkOffline()});
  }else{state='unsupported';renderOffline()}
})();
