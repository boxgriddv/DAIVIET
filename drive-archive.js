/* Google Drive for desktop folder integration. No access token, server or API key.
   Only operates on folders explicitly selected by the browser user. */
'use strict';
const DriveArchive = (() => {
  const SCHEMA = 'thanh-dai-kho-khuon';
  const IDB = 'thanh-dai-drive-v1'+(globalThis.BoxAccount?.storagePrefix?':'+globalThis.BoxAccount.storagePrefix:''), STORE = 'config';
  const AUTO = 'thanh-dai-drive-auto-v1';
  const MAX_JSON = 20_000_000, MAX_ITEMS = 2500;
  let root = null, permission = 'prompt', ready = false, busy = false, queued = Promise.resolve();
  let message = '', messageKind = '', linkedSaved = true;
  let auto = false;
  try { auto = (globalThis.BoxStorage||localStorage).getItem(AUTO) === '1'; } catch {}
  const supported = () => typeof window.showDirectoryPicker === 'function' && window.isSecureContext;
  function say(text, kind = '') { message = text; messageKind = kind; refresh(); }
  function txt(value, max = 2000) { return typeof value === 'string' && value.length <= max; }
  const finite = x => typeof x === 'number' && Number.isFinite(x);
  const positive = x => finite(x) && x > 0;
  const plain = x => !!x && typeof x === 'object' && !Array.isArray(x);
  function safeJson(x, depth = 0) {
    if (depth > 30) return false;
    if (x === null || typeof x === 'boolean' || typeof x === 'string') return true;
    if (typeof x === 'number') return Number.isFinite(x);
    if (Array.isArray(x)) return x.length <= 10000 && x.every(z => safeJson(z, depth + 1));
    if (!plain(x)) return false;
    return Object.keys(x).length <= 1000 && Object.entries(x).every(([k,v]) => !['__proto__','prototype','constructor'].includes(k) && safeJson(v, depth + 1));
  }
  function validateRecord(r) {
    if (!plain(r) || !safeJson(r) || !txt(r.id, 180) || !r.id || !txt(r.code, 500) || !r.code.trim() || !txt(r.name, 2000) || !positive(r.w) || !positive(r.h)) return false;
    if (!txt(r.type, 500) || !txt(r.date, 100) || !['Đang sử dụng','Chờ duyệt','Ngừng sử dụng'].includes(r.status)) return false;
    if (r.location != null && !txt(r.location, 5000)) return false;
    if (r.baseName != null && !txt(r.baseName, 2000)) return false;
    if (r.createdAt != null && !txt(r.createdAt, 100)) return false;
    if (r.updatedAt != null && !txt(r.updatedAt, 100)) return false;
    if (r.svg != null && !txt(r.svg, 10_000_000)) return false;
    if (r.report != null && !txt(r.report, 5_000_000)) return false;
    if (r.productDimensions != null && (!Array.isArray(r.productDimensions) || ![2,3].includes(r.productDimensions.length) || !r.productDimensions.every(positive))) return false;
    if (r.pro != null) {
      if (!plain(r.pro) || !Pro.modes.includes(r.pro.mode)) return false;
      const base = Pro.fresh(r.pro.mode);
      if (!Object.entries(base).every(([k,v]) => ((Object.hasOwn(PaperCatalog.defaults,k)||k==='paperTrimY')&&r.pro[k]===undefined)||typeof r.pro[k] === typeof v)) return false;
      if (!['paperCaliper','waveCaliper','laminatedCaliper'].every(k=>PaperCaliper.valid(r.pro[k]??0))) return false;
      if (!PaperCatalog.isGrade(r.pro.material)||!PaperCatalog.gsmValid(r.pro.gsm??0)||!PaperCatalog.gsmValid(r.pro.waveGsm??0)||!PaperCatalog.flutes.includes(r.pro.flute??'')||!PaperCatalog.isGrade(r.pro.facingMaterial??0)||(r.pro.facingMaterial===2)) return false;
    }
    if (r.proResolved != null && (!plain(r.proResolved) || !r.pro || r.proResolved.mode !== r.pro.mode)) return false;
    if (r.layers != null && (!plain(r.layers) || Object.values(r.layers).some(v => typeof v !== 'boolean'))) return false;
    if (r.production != null && (!plain(r.production) || !positive(r.production.count) || !positive(r.production.printWidth) || !positive(r.production.printHeight) || !txt(r.production.materialLabel, 500))) return false;
    if (r.selectedStock != null && (!plain(r.selectedStock) || ['main','wave'].some(k=>r.selectedStock[k]!=null&&(!plain(r.selectedStock[k])||!positive(r.selectedStock[k].w)||!positive(r.selectedStock[k].h))))) return false;
    if (r.params != null && !plain(r.params)) return false;
    return true;
  }
  const consistentString = value => JSON.stringify(value, (_k, v) => {
    if (!plain(v)) return v;
    const o = Object.create(null);
    for (const k of Object.keys(v).sort()) o[k] = v[k];
    return o;
  });
  async function fingerprint(r) {
    const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(consistentString(r)));
    return Array.from(new Uint8Array(b), x => x.toString(16).padStart(2,'0')).join('');
  }
  function filePart(v, limit = 85) {
    const s = String(v ?? '').normalize('NFC').replace(/[<>:"/\\|?*\x00-\x1f]/g,'-').replace(/\s+/g,' ').replace(/^[ .]+|[ .]+$/g,'').slice(0,limit).replace(/[ .]+$/g,'');
    return s || 'Khuon';
  }
  const timePart = value => String(value || '').replace(/[^0-9A-Za-z]/g,'').slice(0,24) || 'version';
  function freshness(r, savedAt = '') {
    const t = Date.parse(r.updatedAt || r.date || r.createdAt || '');
    return Number.isFinite(t) ? t : Date.parse(savedAt) || 0;
  }
  async function dbOpen() {
    return new Promise((resolve,reject) => {
      const q = indexedDB.open(IDB,1);
      q.onupgradeneeded = () => { if (!q.result.objectStoreNames.contains(STORE)) q.result.createObjectStore(STORE); };
      q.onsuccess = () => resolve(q.result);
      q.onerror = () => reject(q.error || Error('Không mở được thiết lập.'));
      q.onblocked = () => reject(Error('Kho thiết lập bị khóa.'));
    });
  }
  async function dbGet() {
    const db = await dbOpen();
    try { return await new Promise((res,rej) => { const r = db.transaction(STORE,'readonly').objectStore(STORE).get('folder'); r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error); }); }
    finally { db.close(); }
  }
  async function dbSet(value) {
    const db = await dbOpen();
    try { await new Promise((res,rej) => { const t=db.transaction(STORE,'readwrite'); const s=t.objectStore(STORE); value?s.put(value,'folder'):s.delete('folder');t.oncomplete=res;t.onerror=()=>rej(t.error);t.onabort=()=>rej(t.error); }); }
    finally { db.close(); }
  }
  async function checkPermission() {
    if (!root) return permission='prompt';
    try { return permission = await root.queryPermission({mode:'readwrite'}); } catch { return permission='prompt'; }
  }
  async function authorize() {
    if (!root) throw Error('Chưa kết nối thư mục.');
    // Called from an explicit user click. Do not request permission from background saves.
    try {
      if (permission !== 'granted') permission = await root.requestPermission({mode:'readwrite'});
    } catch { permission='prompt'; }
    if (permission !== 'granted') throw Error('Trình duyệt chưa cấp quyền đọc/ghi. Hãy chọn lại thư mục.');
    return root;
  }
  async function choose() {
    if (!supported()) return say('Hãy mở website bằng Chrome hoặc Edge trên máy tính, ở tab HTTPS riêng.', 'error');
    if (typeof canEdit==='function' && !canEdit()) return;
    if (busy) return;
    try {
      // Must be the first privileged action of a user gesture.
      const selected=await window.showDirectoryPicker({mode:'readwrite',id:(globalThis.BoxAccount?.storagePrefix?'boxgrid-'+Array.from(globalThis.BoxAccount.storagePrefix).reduce((hash,c)=>Math.imul(31,hash)+c.charCodeAt(0)|0,0).toString(36).replace('-','n'):'thanh-dai-kho-khuon')});
      // Use exactly the directory the user selected; never create a child folder.
      const dest=selected;
      root=dest; permission='granted'; linkedSaved=true; auto=true;
      try { (globalThis.BoxStorage||localStorage).setItem(AUTO,'1'); } catch {}
      try { await dbSet(dest); } catch { linkedSaved=false; }
      await checkPermission();
      say('Đã liên kết '+dest.name+'. Từ lần lưu khuôn tiếp theo, BoxGrid ghi đè đúng 2 PDF theo mã. Bấm Lưu toàn bộ kho nếu muốn lưu các khuôn hiện có.'+(linkedSaved?'':' Liên kết chỉ được giữ trong phiên này.'),'success');
    } catch (e) { if (e?.name!=='AbortError') say('Không thể liên kết: '+(e.message||'kiểm tra quyền thư mục.'),'error'); }
  }
  async function disconnect() {
    if (busy) return;
    try { await dbSet(null); } catch { say('Không xóa được liên kết đã ghi nhớ. Thử lại hoặc xóa quyền truy cập thư mục trong trình duyệt.','error'); return; }
    root=null;permission='prompt';auto=false;
    try { (globalThis.BoxStorage||localStorage).removeItem(AUTO); } catch {}
    say('Đã ngắt liên kết. Không có tệp nào trên Drive bị xóa.','success');
  }
  async function getExisting(dir, name, type='directory') {
    try { return type==='file'?await dir.getFileHandle(name):await dir.getDirectoryHandle(name); }
    catch (e) { if (e?.name==='NotFoundError') return null; throw e; }
  }
  async function writeFile(dir, name, data) {
    const handle=await dir.getFileHandle(name,{create:true});
    const stream=await handle.createWritable();
    try { await stream.write(data); await stream.close(); }
    catch(e){try{await stream.abort();}catch{}throw e;}
  }
  async function readManifest(dir) {
    const file=await getExisting(dir,'ho-so.json','file');
    if (!file) return null;
    const f=await file.getFile();
    if (f.size>MAX_JSON) throw Error('Hồ sơ quá lớn: '+f.name);
    const data=JSON.parse(await f.text());
    if (data.schema!==SCHEMA || data.version!==1 || !txt(data.savedAt,100) || !txt(data.fingerprint,64) || !validateRecord(data.record)) throw Error('Hồ sơ không đúng định dạng.');
    if (data.fingerprint!==await fingerprint(data.record)) throw Error('Dữ liệu hồ sơ không khớp mã kiểm tra.');
    return data;
  }
  function outputs(r) {
    const out = [], notes = [];
    if (r.svg) out.push(['khuon-goc.svg',r.svg]);
    if (r.report) out.push(['bao-cao-dinh-muc.txt',r.report]);
    if(typeof TechnicalSheet!=='undefined'){try{out.push([TechnicalSheet.filename(r),TechnicalSheet.pdf(r)])}catch(e){notes.push('Phiếu kỹ thuật A4: '+e.message)}}
    if (r.pro) {
      try {
        const c=Pro.fromRecord(r);
        const close=(a,b)=>Math.abs(a-b)<.02;
        if (c.pp.invalid || !close(c.l.w,r.w) || !close(c.l.h,r.h) || (r.production && (!close(c.pp.cw,r.production.printWidth)||!close(c.pp.ch,r.production.printHeight)||c.p.count!==r.production.count))) throw Error('Bản dựng lại không khớp kích thước đã lưu.');
        const v={CUT:true,CREASE:true,BLEED:true,MARK:true,DIM:true,BOARD:true,...r.layers};
        const corrugated=c.pp.wave||(c.pp.material===2?c.pp:null),stockKey=c.pp.wave?'wave':'main';
        const stored=r.selectedStock?.[stockKey],stockIndex=stored&&corrugated?corrugated.fits.findIndex(f=>close(f.w,stored.w)&&close(f.h,stored.h)):0;
        const jobs=[
          ['ban-ve.svg',()=>Pro.svg(c,{...v,BOARD:false},v.DIM&&c.p.dims,true)],
          [(ProExport.pdfCode(r.code)||'ban-ve')+'.pdf',()=>ProExport.pdf(c,v,r.code)],
          ['ban-ve.dxf',()=>ProExport.dxf(c,v)],
          ['ban-ve.jsx',()=>ProExport.jsx(c,v)],...(corrugated&&stockIndex>=0&&corrugated.fits[stockIndex]?[['so-do-xa-song.svg',()=>Pro.stockSVG(corrugated,stockIndex,true,FluteCheck.saved(c,r))]]:[])
        ];
        for(const [name,fn] of jobs){try{const data=fn();if(!data || !(data.size||data.length||data.byteLength))throw Error('Không có dữ liệu');out.push([name,data]);}catch(e){notes.push(name+': '+e.message);}}
      } catch(e) { notes.push('Không tái tạo file CAD: '+e.message+' Giữ bản SVG gốc và hồ sơ kỹ thuật.'); }
    } else {
      notes.push(r.svg?'Mẫu cơ bản: lưu SVG gốc, không giả lập PDF/DXF/JSX.':'Hồ sơ chỉ có thông tin kho, chưa có bản vẽ vector.');
    }
    return {out,notes};
  }
  // Each full die code uniquely identifies the two filenames (case and optional
  // "mm" suffix are normalized). Different dimensions are different full codes.
  function pairNames(r) {
    const key=ProExport.pdfCode(r.code);
    const stem=key?key.slice(0,2).toUpperCase()+key.slice(2).toLowerCase():String(r.code||'').trim().normalize('NFC').toUpperCase();
    if(!stem||stem.length>150||/[<>:"/\\|?*\x00-\x1f]/.test(stem)||/^[ .]|[ .]$/.test(stem))throw Error('Mã khuôn không hợp lệ để đặt tên PDF.');
    return [stem+'.pdf',stem+'_THONG-SO-KY-THUAT_A4.pdf'];
  }
  async function digest(data) {
    const body=typeof data==='string'?new TextEncoder().encode(data):data;
    return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',body)),x=>x.toString(16).padStart(2,'0')).join('');
  }
  async function productionPair(r) {
    if(!validateRecord(r))throw Error('Hồ sơ '+String(r?.code||'')+' chưa đúng định dạng.');
    if(!r.pro)throw Error('Hồ sơ cũ chưa có thông số CAD; mở thiết kế và lưu lại để tạo đủ 2 PDF.');
    const c=Pro.fromRecord(r),close=(a,b)=>Math.abs(a-b)<.02;
    if(c.pp.invalid||!close(c.l.w,r.w)||!close(c.l.h,r.h)||(r.production&&(!close(c.pp.cw,r.production.printWidth)||!close(c.pp.ch,r.production.printHeight)||c.p.count!==r.production.count)))throw Error('Bản dựng không khớp hồ sơ đã lưu; không ghi đè PDF.');
    const names=pairNames(r),v={CUT:true,CREASE:true,BLEED:true,MARK:true,DIM:true,BOARD:true,...r.layers};
    const drawing=ProExport.pdf(c,v,r.code);
    const manifest={schema:SCHEMA,version:2,savedAt:new Date().toISOString(),fingerprint:await fingerprint(r),drawingFingerprint:await digest(drawing),record:r};
    const json=JSON.stringify(manifest);
    if(new TextEncoder().encode(json).length>MAX_JSON)throw Error('Hồ sơ vượt giới hạn 20 MB.');
    const a4=TechnicalSheet.pdf(r,json);
    if(!drawing.startsWith('%PDF-')||!a4.length)throw Error('Không tạo được đủ hai PDF.');
    return [[names[0],drawing],[names[1],a4]];
  }
  async function readPdfProfile(file) {
    if(!file||file.size>MAX_JSON+5_000_000)throw Error('PDF hồ sơ quá lớn.');
    const raw=new Uint8Array(await file.arrayBuffer());
    // The attachment is an uncompressed, length-delimited PDF EmbeddedFile stream.
    // Decode as one byte per character so byte offsets are exact; validate JSON and
    // the saved fingerprint before allowing restoration.
    const source=new TextDecoder('iso-8859-1').decode(raw);
    if(!source.startsWith('%PDF-'))throw Error('Không phải PDF.');
    const m=/<< \/Length (\d+) \/Type \/EmbeddedFile \/Subtype \/application#2Fjson \/BoxGridProfile 1 >>\nstream\n/.exec(source);
    if(!m)return null;
    const start=m.index+m[0].length,len=Number(m[1]),end=start+len;
    if(!Number.isSafeInteger(len)||len<1||len>MAX_JSON||end>raw.length||source.slice(end,end+10)!=='\nendstream')throw Error('Tệp đính kèm PDF không đúng định dạng.');
    const data=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(raw.subarray(start,end)));
    if(data.schema!==SCHEMA||data.version!==2||!txt(data.savedAt,100)||!validateRecord(data.record)||!(/^[a-f0-9]{64}$/.test(data.drawingFingerprint))||data.fingerprint!==await fingerprint(data.record))throw Error('Hồ sơ trong PDF không hợp lệ.');
    return data;
  }
  async function archiveRecord(dest,r) {
    // Prepare and validate BOTH PDFs before touching the target directory.
    const files=await productionPair(r);
    // Resolve existing file names case-insensitively (Drive can be case-sensitive).
    const existing=new Map();
    for await(const [name,h] of dest.entries())if(h.kind==='file'){const k=name.toLowerCase();if(existing.has(k)&&files.some(([n])=>n.toLowerCase()===k))throw Error('Có nhiều PDF khác nhau chỉ về chữ hoa/thường. Hãy giữ đúng một tệp mỗi tên trước khi lưu.');existing.set(k,name);}
    const names=files.map(([name])=>existing.get(name.toLowerCase())||name);
    // The A4 profile is the completion indicator. Write it last. If the second
    // write fails, try to restore the preceding pair instead of leaving mismatched PDFs.
    const previous=await getExisting(dest,names[0],'file'),previousSpec=await getExisting(dest,names[1],'file');
    // Copy old bytes BEFORE changing the handle; FS-backed File objects can
    // become unreadable when the underlying file changes.
    const old=previous?new Uint8Array(await (await previous.getFile()).arrayBuffer()):null;
    try{await writeFile(dest,names[0],files[0][1]);}
    catch(e){if(!previous)try{await dest.removeEntry(names[0]);}catch{}throw e;}
    try{await writeFile(dest,names[1],files[1][1]);}
    catch(e){
      try{
        if(old)await writeFile(dest,names[0],old);else await dest.removeEntry(names[0]);
        if(!previousSpec&&await getExisting(dest,names[1],'file'))await dest.removeEntry(names[1]);
      }catch{throw Error('Không ghi được phiếu A4 và chưa khôi phục được PDF khuôn. Lưu lại để hoàn tất cặp: '+e.message);}
      throw Error('Không ghi được phiếu A4. Đã hoàn lại PDF khuôn: '+e.message);
    }
    return {unchanged:false,files:names,notes:[]};
  }
  async function scan(dest) {
    const best=new Map(),flatCodes=new Set(),flatIds=new Set();let invalid=0,examined=0;
    const keep=m=>{
      const old=best.get(m.record.id);
      if(!old||freshness(m.record,m.savedAt)>freshness(old.record,old.savedAt)||freshness(m.record,m.savedAt)===freshness(old.record,old.savedAt)&&m.savedAt>old.savedAt)best.set(m.record.id,m);
    };
    const children=[],files=new Map();
    for await(const [name,h] of dest.entries()){children.push([name,h]);if(h.kind==='file')files.set(name.toLowerCase(),h);}
    for(const [name,h] of children){
      if(h.kind!=='file'||!/_THONG-SO-KY-THUAT_A4\.pdf$/i.test(name))continue;
      if(++examined>MAX_ITEMS)throw Error('Kho có trên '+MAX_ITEMS+' hồ sơ.');
      try{
        const m=await readPdfProfile(await h.getFile());if(!m)continue;
        const [drawing,technical]=pairNames(m.record);
        if(technical.toLowerCase()!==name.toLowerCase())throw Error('Tên PDF không khớp hồ sơ.');
        const dh=files.get(drawing.toLowerCase());if(!dh)throw Error('Thiếu PDF khuôn.');
        const df=await dh.getFile();if(df.size>MAX_JSON+5_000_000||await digest(new Uint8Array(await df.arrayBuffer()))!==m.drawingFingerprint)throw Error('Cặp PDF chưa đồng bộ.');
        flatCodes.add(drawing.toLowerCase());flatIds.add(m.record.id);keep(m);
      }catch{invalid++;}
    }
    // Existing version folders remain readable, but are never modified or created.
    for(const [name,dir] of children){
      if(dir.kind!=='directory'||!name.startsWith('KHUON--'))continue;
      for await(const [version,rev] of dir.entries()){
        if(rev.kind!=='directory'||!version.startsWith('BAN--'))continue;
        if(++examined>MAX_ITEMS)throw Error('Kho có trên '+MAX_ITEMS+' hồ sơ/phiên bản cũ.');
        try{
          const m=await readManifest(rev);if(!m){invalid++;continue;}
          let code='';try{code=pairNames(m.record)[0].toLowerCase()}catch{}
          if(!flatIds.has(m.record.id)&&!flatCodes.has(code))keep(m);
        }catch{invalid++;}
      }
    }
    return {entries:[...best.values()],invalid,examined};
  }
  const autoActive=()=>!!(auto&&root&&permission==='granted'&&canEdit());
  function queue(task) {
    const run=queued.then(async()=>{busy=true;refresh();try{return await task()}finally{busy=false;refresh()}});
    queued=run.catch(()=>{});
    return run;
  }
  async function saveAll(list, dest) {
    let saved=0,same=0,failed=[],limited=0;
    for(const r of list) {
      try{const o=await archiveRecord(dest,r); if(o.unchanged)same++;else saved++; if(o.notes.length)limited++;}
      catch(e){failed.push(String(r.code||'')+': '+(e.message||'Lỗi ghi tệp'));}
      say('Đang lưu: '+(saved+same+failed.length)+' / '+list.length+' hồ sơ.');
    }
    return {saved,same,failed,limited};
  }
  function reportSave(r) {
    const text='Đã lưu '+r.saved+' khuôn · '+(r.saved*2)+' PDF vào cùng thư mục; mã trùng đã ghi đè.'+(r.failed.length?' Không lưu đủ cặp PDF cho '+r.failed.length+' hồ sơ: '+r.failed.slice(0,3).join('; '):'')+' Kiểm tra trạng thái đồng bộ trong Google Drive for desktop.';
    say(text,r.failed.length?'error':'success');try{toast(r.failed.length?'Drive: có hồ sơ chưa lưu, xem trang Kho khuôn.':'Drive: đã ghi vào thư mục.')}catch{}
  }
  async function manualSave(list) {
    if(!canEdit()||busy)return;
    try{const dest=await authorize();const snapshot=JSON.parse(JSON.stringify(list));if(!snapshot.length)return say('Kho chưa có hồ sơ.');await queue(async()=>reportSave(await saveAll(snapshot,dest)));}
    catch(e){say(e.message||'Không lưu được Drive.','error');try{toast('Drive: '+(e.message||'Không lưu được.'));}catch{}}
  }
  function afterPersist(previous, next) {
    if(!auto||!canEdit())return;
    if(!root){say('Hồ sơ đã lưu cục bộ. Liên kết Drive chưa sẵn sàng; vào Kho khuôn để kết nối và lưu toàn bộ kho.','error');try{toast('Chưa có thư mục Drive, hồ sơ vẫn lưu cục bộ.')}catch{}return;}
    const prev=new Map(previous.map(r=>[r.id,consistentString(r)]));
    const changes=next.filter(r=>prev.get(r.id)!==consistentString(r));
    if(!changes.length)return;
    const dest=root, snapshot=JSON.parse(JSON.stringify(changes));
    queue(async()=>{
      if(root!==dest || !auto || !canEdit())return;
      if(await checkPermission()!=='granted') {say('Hồ sơ đã lưu trên trình duyệt. Drive chưa cấp lại quyền; vào Kho khuôn và bấm Cấp quyền / Lưu toàn bộ kho.','error');try{toast('Drive chưa được cấp quyền lại. Khuôn vẫn lưu cục bộ.')}catch{}return;}
      reportSave(await saveAll(snapshot,dest));
    }).catch(e=>say(e.message||'Không lưu được vào thư mục Drive.','error'));
  }
  function statusFor(r, current) {
    const id=current.find(v=>v.id===r.id);
    const code=current.find(v=>v.id!==r.id&&v.code.toLowerCase()===r.code.toLowerCase());
    if(code)return {kind:'blocked',label:'Trùng mã, khác ID'};
    if(!id)return {kind:'new',label:'Hồ sơ mới'};
    if(consistentString(id)===consistentString(r))return {kind:'same',label:'Đã có, giống nhau'};
    return {kind:'update',label:'Khác phiên bản',local:id};
  }
  function importPreview(entries, invalid=0, sourceIsDrive=false) {
    if(!canEdit())return;
    const unique=new Map();
    for(const e of entries)if(validateRecord(e.record)){
      const prev=unique.get(e.record.id);if(!prev||freshness(e.record,e.savedAt)>=freshness(prev.record,prev.savedAt))unique.set(e.record.id,e);
    }
    const rows=[...unique.values()].sort((a,b)=>a.record.code.localeCompare(b.record.code,'vi')).map(e=>({...e,state:statusFor(e.record,records)}));
    if(!rows.length){say('Không tìm thấy hồ sơ có thể mở lại. Chọn PDF kỹ thuật lưu trữ của BoxGrid hoặc hồ sơ JSON.'+(invalid?' Bỏ qua '+invalid+' tệp không hợp lệ.':''),'error');return;}
    const m=modal(`<h2>Nhập hồ sơ khuôn</h2><p class="muted" style="margin-top:8px">Chọn hồ sơ cần nhập. Hồ sơ mới được chọn sẵn; bản khác phiên bản không tự ghi đè. Trùng mã nhưng khác ID phải xử lý mã khuôn trước.</p><div class="drive-import-list">${rows.map((e,i)=>`<label class="drive-import-row"><input type="checkbox" data-import="${i}" ${e.state.kind==='new'?'checked':''} ${e.state.kind==='blocked'||e.state.kind==='same'?'disabled':''}><span><strong>${esc(e.record.code)} · ${esc(e.record.baseName||e.record.name)}</strong><small>${esc(dieSize(e.record))} · Drive: ${esc(e.record.updatedAt||e.record.date)}${e.state.local?' · Máy: '+esc(e.state.local.updatedAt||e.state.local.date):''}</small></span><span class="badge ${e.state.kind==='new'?'badge-active':e.state.kind==='update'?'badge-pending':'badge-inactive'}">${esc(e.state.label)}</span></label>`).join('')}</div><p class="muted">${invalid?'Đã bỏ qua '+invalid+' phiên bản không hợp lệ / chưa ghi xong. ':''}Hồ sơ trùng ID được cập nhật chỉ khi anh tích chọn và xác nhận.</p><div class="actions"><button type="button" data-close>Hủy</button><button type="button" class="primary" id="drive-apply-import">Nhập hồ sơ đã chọn</button></div>`);
    m.querySelector('#drive-apply-import').onclick=async()=>{
      if(!canEdit())return;
      const picked=[...m.querySelectorAll('[data-import]:checked')].map(x=>rows[Number(x.dataset.import)]).filter(Boolean);
      if(!picked.length)return toast('Chưa chọn hồ sơ mới hoặc cần cập nhật.');
      let merged=records.slice(), added=0, updated=0, skipped=0, originals=[];
      for(const e of picked){
        const state=statusFor(e.record,merged);
        if(state.kind==='new'){merged.push(e.record);added++;}
        else if(state.kind==='update'&&e.state.kind==='update'&&consistentString(state.local)===consistentString(e.state.local)){originals.push(state.local);merged=merged.map(x=>x.id===e.record.id?e.record:x);updated++;}
        else skipped++;
      }
      if(!added&&!updated)return toast('Kho đã thay đổi hoặc hồ sơ trùng. Hãy đọc lại.');
      if(updated&&!confirm('Cập nhật '+updated+' hồ sơ trùng ID? Bản cũ được tải xuống JSON riêng trước khi cập nhật.'))return;
      if(originals.length)download('ThanhDai-sao-luu-truoc-khi-nhap-'+timePart(new Date().toISOString())+'.json',JSON.stringify(originals,null,2),'application/json');
      if(!persist(merged,{skipDrive:true}))return;
      m.remove();query='';filter='';show('warehouse');
      say('Đã nhập '+added+' hồ sơ mới, cập nhật '+updated+' hồ sơ; bỏ qua '+skipped+'. Không xóa hồ sơ nào.','success');
    };
  }
  async function readDrive(){
    if(!canEdit()||busy)return;
    try{const dest=await authorize();let found;await queue(async()=>{say('Đang đọc hồ sơ trong thư mục Drive…');found=await scan(dest);});say('Đọc '+found.entries.length+' hồ sơ từ PDF kỹ thuật hoặc thư mục cũ. Chọn bản muốn nhập.');importPreview(found.entries,found.invalid,true);}
    catch(e){say('Không đọc được thư mục: '+e.message,'error');}
  }
  async function importJSON(files) {
    if(!canEdit()||busy)return;
    let entries=[],invalid=0;
    try{
      await queue(async()=>{
        for(const file of [...files]){
          try{
            if(/\.pdf$/i.test(file.name||'')){
              const profile=await readPdfProfile(file);if(profile)entries.push(profile);else invalid++;
              continue;
            }
            if(file.size>MAX_JSON)throw Error('File quá lớn');
            let data=JSON.parse(await file.text());
            const list=Array.isArray(data)?data:[data];
            for(const item of list){
              if(item?.schema===SCHEMA && item.version===1 && validateRecord(item.record) && item.fingerprint===await fingerprint(item.record))entries.push(item);
              else if(validateRecord(item))entries.push({record:item,savedAt:item.updatedAt||item.date});
              else invalid++;
            }
          }catch{invalid++;}
        }
      });
      importPreview(entries,invalid,false);
    }catch(e){say('Không nhập được tệp JSON: '+e.message,'error');}
  }
  // iOS/iPadOS cannot grant a persistent directory handle through Safari.
  // Keep this folder shortcut separate from the desktop filesystem permission.
  const MOBILE_LINK='boxgrid-drive-folder-shortcut-v1';
  let mobileLink='', mobilePair=null, mobilePreparing=false;
  function driveFolderUrl(raw) {
    try {
      const u=new URL(String(raw||'').trim());
      if(u.protocol!=='https:'||u.hostname!=='drive.google.com'||u.username||u.password||u.port)return '';
      const m=u.pathname.match(/^\/drive\/(?:u\/\d+\/)?folders\/([A-Za-z0-9_-]{10,})\/?$/);
      if(!m)return '';
      // Retain only Google's optional resource key, never arbitrary redirect parameters.
      const key=u.searchParams.get('resourcekey');
      return 'https://drive.google.com/drive/folders/'+m[1]+(key&&/^[A-Za-z0-9_-]{1,200}$/.test(key)?'?resourcekey='+key:'');
    }catch{return '';}
  }
  try{mobileLink=driveFolderUrl((globalThis.BoxStorage||localStorage).getItem(MOBILE_LINK));}catch{}
  function mobileSelection(){
    const value=document.querySelector('#drive-mobile-record')?.value;
    return records.find(r=>r.id===value)||null;
  }
  async function sharePair(pair){
    if(!pair||pair.length!==2)return;
    try{
      const files=pair.map(([name,data])=>new File([data],name,{type:'application/pdf'}));
      if(typeof navigator.share==='function'&&typeof navigator.canShare==='function'&&navigator.canShare({files})){
        await navigator.share({files});
        say('Đã mở chia sẻ 2 PDF. Chọn cùng thư mục Drive/Tệp; xác nhận thay thế nếu trùng tên. Kiểm tra lại trong Drive.','success');return;
      }
    }catch(e){if(e.name==='AbortError'){say('Đã hủy chia sẻ; chưa ghi lên Drive.');return;}}
    say('Thiết bị không hỗ trợ chia sẻ cả hai PDF. Dùng hai nút tải riêng, sau đó chọn cùng thư mục và thay thế nếu trùng tên.');
  }
  function mobilePanel(){
    const options='<option value="">Chọn mã khuôn</option>'+records.map(r=>'<option value="'+esc(r.id)+'">'+esc(r.code+' · '+(r.baseName||r.name))+'</option>').join('');
    return '<section class="drive-mobile-panel" aria-label="Google Drive trên iPhone hoặc iPad"><div class="drive-mobile-title"><div><h3>Google Drive trên iPhone / iPad</h3><p>Gửi đúng 2 PDF riêng lẻ, không tạo thư mục hoặc ZIP.</p></div><span class="drive-state" id="drive-mobile-state">Chưa lưu đường dẫn</span></div><div class="drive-mobile-link"><label for="drive-mobile-url">Đường dẫn thư mục Google Drive riêng (không bắt buộc)</label><input type="url" id="drive-mobile-url" placeholder="https://drive.google.com/drive/folders/..." autocomplete="off" autocapitalize="off" spellcheck="false" value="'+esc(mobileLink)+'"><div class="drive-controls"><button id="drive-mobile-save-link" type="button">Lưu đường dẫn</button><a id="drive-mobile-open" class="drive-web" href="'+esc(mobileLink||'https://drive.google.com/drive/my-drive')+'" target="_blank" rel="noopener noreferrer">Mở thư mục Drive</a><button id="drive-mobile-forget" type="button">Xóa đường dẫn</button></div></div><div class="drive-mobile-export"><label for="drive-mobile-record">Hồ sơ cần gửi</label><select id="drive-mobile-record">'+options+'</select><div class="drive-controls"><button class="primary" id="drive-mobile-prepare" type="button">Chuẩn bị 2 PDF</button><button class="primary" id="drive-mobile-share-pair" type="button" disabled>Chia sẻ 2 PDF</button><button id="drive-mobile-die" type="button" disabled>Tải PDF khuôn</button><button id="drive-mobile-spec" type="button" disabled>Tải PDF thông số A4</button><button id="drive-import-json" type="button">Nhập PDF kỹ thuật / JSON</button><input id="drive-json-files" type="file" accept=".pdf,.json,application/pdf,application/json" multiple hidden></div><small id="drive-mobile-pair-note" class="muted">Tạo hai PDF theo cùng mã khuôn. PDF kỹ thuật lưu trữ có đính kèm hồ sơ BoxGrid để mở lại.</small></div><details class="drive-help"><summary>Thiết lập Drive trên iPhone</summary><ol><li>Cài Google Drive, đăng nhập đúng tài khoản. Chọn thư mục riêng, sao chép và lưu đường dẫn.</li><li>Chọn mã khuôn, nhấn Chuẩn bị 2 PDF rồi Chia sẻ 2 PDF; chọn lưu vào cùng thư mục. Nếu không hỗ trợ, dùng hai nút tải riêng rồi tải lên Drive.</li><li>Khi trùng tên, chọn Thay thế nếu ứng dụng đích hỗ trợ. Safari không có quyền tự động ghi đè file Drive.</li><li>Để mở lại, chọn Nhập PDF kỹ thuật / JSON và chọn bản A4 lưu trữ từ BoxGrid.</li></ol><p>Đường dẫn chỉ là lối tắt, không cấp quyền hoặc đồng bộ tự động. Không thay đổi quyền chia sẻ thư mục.</p></details></section>';
  }
  function refreshMobile(){
    const p=document.querySelector('#drive-panel');if(!p)return;
    const el=id=>p.querySelector('#'+id),editable=canEdit(),has=!!mobileSelection(),prepared=!!mobilePair;
    el('drive-mobile-state').textContent=mobileLink?'Đã lưu đường dẫn':'Chưa lưu đường dẫn';
    el('drive-mobile-open').href=mobileLink||'https://drive.google.com/drive/my-drive';
    el('drive-mobile-forget').disabled=!mobileLink;
    el('drive-mobile-prepare').disabled=!editable||!has||mobilePreparing;
    for(const id of ['drive-mobile-share-pair','drive-mobile-die','drive-mobile-spec'])el(id).disabled=!editable||!prepared||mobilePreparing;
    el('drive-mobile-prepare').textContent=mobilePreparing?'Đang tạo PDF…':'Chuẩn bị 2 PDF';
    el('drive-mobile-pair-note').textContent=prepared?mobilePair.map(x=>x[0]).join(' · '):'Tạo hai PDF theo cùng mã khuôn. PDF kỹ thuật lưu trữ có đính kèm hồ sơ BoxGrid để mở lại.';
  }
  function mountMobile(p){
    const el=id=>p.querySelector('#'+id);mobilePair=null;mobilePreparing=false;
    el('drive-mobile-save-link').onclick=()=>{
      const url=driveFolderUrl(el('drive-mobile-url').value);
      if(!url)return say('Chỉ chấp nhận đường dẫn thư mục HTTPS từ drive.google.com.','error');
      mobileLink=url;el('drive-mobile-url').value=url;
      try{(globalThis.BoxStorage||localStorage).setItem(MOBILE_LINK,url);say('Đã lưu đường dẫn thư mục trên thiết bị. Quyền truy cập do Google quản lý.','success');}catch{say('Đường dẫn được dùng trong phiên này; thiết bị không cho lưu lâu dài.');}
    };
    el('drive-mobile-forget').onclick=()=>{mobileLink='';el('drive-mobile-url').value='';try{(globalThis.BoxStorage||localStorage).removeItem(MOBILE_LINK)}catch{}say('Đã xóa đường dẫn trên thiết bị; không ảnh hưởng file trên Drive.');};
    el('drive-mobile-record').onchange=()=>{mobilePair=null;refreshMobile()};
    el('drive-mobile-prepare').onclick=async()=>{
      const r=mobileSelection();if(!canEdit()||!r||mobilePreparing)return;
      mobilePreparing=true;mobilePair=null;el('drive-mobile-record').disabled=true;refreshMobile();
      try{const pair=await productionPair(r);if(document.querySelector('#drive-panel')!==p)return;mobilePair=pair;say('Đã tạo đúng hai PDF. Nhấn Chia sẻ 2 PDF hoặc tải từng file.','success');}
      catch(e){say('Không tạo được 2 PDF: '+e.message,'error');}
      finally{mobilePreparing=false;el('drive-mobile-record').disabled=false;refreshMobile();}
    };
    el('drive-mobile-share-pair').onclick=()=>{if(mobilePair&&canEdit())sharePair(mobilePair)};
    for(const [i,id] of ['drive-mobile-die','drive-mobile-spec'].entries())el(id).onclick=()=>{if(mobilePair&&canEdit())download(mobilePair[i][0],mobilePair[i][1],'application/pdf')};
    refreshMobile();
  }
  function panel() {
    return `<section class="card drive-panel" id="drive-panel"><div class="drive-heading"><div class="drive-symbol" aria-hidden="true">G</div><div><h2>Kho khuôn · Google Drive</h2><p class="muted">Hai PDF theo mã khuôn · lưu chung một thư mục</p></div><span class="drive-state" id="drive-state" role="status">Đang kiểm tra</span></div><div id="drive-desktop" ${supported()?'':'hidden'}><div class="drive-link-info"><div><small>Thư mục được cấp quyền</small><strong id="drive-folder-name">Chưa liên kết</strong><small id="drive-folder-desc">Chọn thư mục Google Drive trên máy của anh.</small></div><a class="drive-web" href="https://drive.google.com/drive/my-drive" target="_blank" rel="noopener noreferrer">Mở Google Drive</a></div><div class="drive-controls"><button class="primary" id="drive-connect">Kết nối thư mục Drive</button><button id="drive-authorize" hidden>Cấp lại quyền</button><button id="drive-backup" disabled>Lưu toàn bộ kho</button><button id="drive-restore" disabled>Đọc từ Drive</button><button id="drive-disconnect" hidden>Ngắt liên kết</button></div><label class="drive-auto"><input type="checkbox" id="drive-auto" ${auto?'checked':''} disabled><span>Tự động lưu 2 PDF khi xác nhận lưu / cập nhật khuôn</span></label><details class="drive-help"><summary>Kết nối thư mục đồng bộ trên máy tính</summary><ol><li>Cài và đăng nhập <a href="https://www.google.com/drive/download/" target="_blank" rel="noopener noreferrer">Google Drive for desktop</a>.</li><li>Mở website bằng Chrome/Edge, nhấn Kết nối thư mục Drive, chọn thư mục bên trong My Drive.</li><li>Chọn đúng thư mục muốn lưu. BoxGrid ghi trực tiếp 2 PDF theo mã khuôn, không tạo thư mục con. Trùng mã đầy đủ thì ghi đè hai PDF. Google Drive for desktop thực hiện đồng bộ.</li></ol><p>PDF kỹ thuật lưu trữ có đính kèm hồ sơ để nhập lại. Thư mục phiên bản cũ được giữ nguyên. Ứng dụng chỉ xác nhận ghi vào máy, không xác nhận đồng bộ Drive.</p></details></div>${mobilePanel()}<div class="drive-feedback" id="drive-feedback" role="status" aria-live="polite"></div></section>`;
  }
  function refresh() {
    const p=document.querySelector('#drive-panel');if(!p)return;
    const el=id=>p.querySelector('#'+id), writable=permission==='granted'&&!!root, editor=canEdit();
    el('drive-state').textContent=busy?'Đang xử lý':!ready?'Đang kiểm tra':!supported()?'Chế độ điện thoại':root?(writable?'Đã kết nối thư mục':'Cần cấp lại quyền'):'Chưa liên kết';
    el('drive-state').className='drive-state '+(writable?'is-connected':root?'needs-permission':'');
    el('drive-folder-name').textContent=root?root.name:'Chưa liên kết';
    el('drive-folder-desc').textContent=root?(linkedSaved?'Google Drive for desktop chịu trách nhiệm đồng bộ.':'Đã liên kết cho phiên hiện tại.'):'Chọn thư mục Google Drive đã đồng bộ với máy.';
    el('drive-connect').disabled=!ready||busy||!editor||!supported();
    el('drive-connect').textContent=root?'Đổi thư mục Drive':'Kết nối thư mục Drive';
    el('drive-authorize').hidden=!root||writable;
    el('drive-authorize').disabled=busy||!editor;
    el('drive-backup').disabled=busy||!root||!editor;
    el('drive-restore').disabled=busy||!root||!editor;
    el('drive-disconnect').hidden=!root;el('drive-disconnect').disabled=busy||!editor;
    el('drive-import-json').disabled=busy||!editor;
    el('drive-auto').checked=auto;el('drive-auto').disabled=busy||!writable||!editor;
    el('drive-feedback').textContent=message||(!supported()?'Chọn thư mục bằng đường dẫn, gửi tệp thủ công qua Drive hoặc Tệp.':'Ứng dụng chưa sử dụng quyền Google API. Anh tự chọn thư mục, không nhập mật khẩu vào website.');
    el('drive-feedback').className='drive-feedback '+messageKind;
    refreshMobile();
  }
  function mount() {
    const p=document.querySelector('#drive-panel');if(!p)return;
    const el=id=>p.querySelector('#'+id);
    el('drive-connect').onclick=choose;
    el('drive-authorize').onclick=async()=>{try{await authorize();say('Đã cấp quyền đọc/ghi thư mục.','success');}catch(e){say(e.message,'error');}};
    el('drive-backup').onclick=()=>manualSave(records);
    el('drive-restore').onclick=readDrive;
    el('drive-disconnect').onclick=disconnect;
    el('drive-auto').onchange=e=>{auto=e.target.checked;try{(globalThis.BoxStorage||localStorage).setItem(AUTO,auto?'1':'0');}catch{}say(auto?'Đã bật: ghi 2 PDF vào thư mục khi lưu hoặc cập nhật, ghi đè mã trùng.':'Đã tắt tự động sao lưu. Có thể lưu thủ công.','success');};
    el('drive-import-json').onclick=()=>el('drive-json-files').click();
    el('drive-json-files').onchange=e=>{const list=[...e.target.files];e.target.value='';if(list.length)importJSON(list);};
    mountMobile(p);refresh();
  }
  async function init() {
    if(ready)return;
    try{if(supported()){root=await dbGet()||null;await checkPermission();}}catch{root=null;}
    finally{ready=true;refresh();}
  }
  return {panel,mount,init,afterPersist,manualSave,validateRecord,archiveRecord,scan,fingerprint,statusFor,outputs,driveFolderUrl,productionPair,pairNames,readPdfProfile,sharePair,autoActive};
})();
