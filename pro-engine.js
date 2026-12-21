/* Pure production planning functions ported from the supplied Illustrator JSX. */
/* International commercial paper-grade reference. ISO 536 defines measurement, not mandatory GSM grades.
   Values are editable indicative commercial grades; stock/caliper depend on supplier. Numeric IDs 0/1/2 are retained. */
const PaperCatalog=(()=>{
 const types=[
 [0,'Ivory / FBB (GC1)','Ivory / FBB','Bao bì carton giấy',[170,180,190,200,210,220,230,250,270,280,300,320,330,350,360,380,400]],
 [1,'Duplex lưng xám (WLC / GD)','Duplex GD','Bao bì carton giấy',[180,200,210,230,250,270,280,300,320,350,400,450,500]],
 [8,'SBS / SBB (GZ, bìa tẩy trắng)','SBS / SBB','Bao bì carton giấy',[180,200,220,240,250,260,280,300,330,350,380,400]],
 [9,'FBB lưng kem (GC2)','FBB GC2','Bao bì carton giấy',[170,180,190,200,210,220,230,250,270,280,300,320,340,350]],
 [10,'Duplex lưng trắng (WLC / GT)','Duplex GT','Bao bì carton giấy',[200,230,250,270,300,350,400,450]],
 [6,'Bristol / bìa mỹ thuật','Bristol','Bao bì carton giấy',[150,180,200,220,230,250,280,300,350,400]],
 [15,'Carton lạnh / bìa xám (greyboard)','Greyboard','Bao bì carton giấy',[300,400,500,600,700,800,900,1000,1200,1400,1500,1600,1800,2000]],
 [3,'Couché bóng (coated gloss)','Couché Gloss','Giấy in offset',[80,90,100,105,115,120,128,130,135,150,157,170,200,210,250,300,350]],
 [4,'Couché mờ (coated matt / silk)','Couché Matt','Giấy in offset',[80,90,100,115,120,128,130,135,150,157,170,200,250,280,300,350]],
 [5,'Ford / Offset (woodfree uncoated)','Ford / Offset','Giấy in offset',[60,70,75,80,90,100,110,120,140,150,160,170,180,190,200,250,300,350]],
 [7,'Kraft nâu (unbleached kraft)','Kraft nâu','Giấy kraft & lớp sóng',[40,50,60,70,80,90,100,110,120,125,140,150,175,200,250]],
 [14,'Kraft trắng (bleached kraft)','Kraft trắng','Giấy kraft & lớp sóng',[40,50,60,70,80,90,100,110,120,150]],
 [11,'Kraftliner (giấy mặt)','Kraftliner','Giấy kraft & lớp sóng',[100,115,120,125,135,150,160,175,186,200,230,250,275,300,350]],
 [12,'Testliner (giấy mặt tái chế)','Testliner','Giấy kraft & lớp sóng',[90,100,110,115,125,130,140,150,175,180,200,220]],
 [13,'Fluting medium (giấy làm sóng)','Fluting','Giấy kraft & lớp sóng',[80,90,100,110,112,115,120,125,127,140,150,170,175]],
 [2,'Carton sóng trực tiếp (tấm hoàn chỉnh)','Carton sóng trực tiếp','Carton sóng',[]],
 [16,'Decal giấy (cả giấy mặt, keo và đế)','Decal giấy','Khác',[]],
 [17,'Vật liệu giấy khác / tùy chỉnh','Giấy khác','Khác',[]]
 ].map(([id,label,short,group,weights])=>({id,label,short,group,weights}));
 const flutes=['','F','E','B','C','A','EB','BC','AB','Khác'];
 const defaults={gsm:0,waveGsm:0,flute:'',facingMaterial:0,paperCaliper:0,waveCaliper:0,laminatedCaliper:0};
 const get=id=>types.find(x=>x.id===Number(id));
 const isGrade=id=>typeof id==='number'&&!!get(id);
 const gsmValid=x=>typeof x==='number'&&Number.isFinite(x)&&x>=0&&x<=10000;
 const weight=(w,h,gsm,sheets=1)=>[w,h,gsm,sheets].every(x=>Number.isFinite(x)&&x>0)?w*h*gsm*sheets/1e9:null;
 const gramText=gsm=>gsm>0?String(gsm)+' g/m²':'chưa nhập GSM';
 function label(id,gsm=0,flute='',facing=false){return (facing?'Giấy bồi ':'')+(get(id)?.short||'Giấy khác')+(id===2&&flute?' · sóng '+flute:'')+(gsm>0?' · '+gramText(gsm):'')}
 function name(p){return label(p.material,p.material===2?p.waveGsm:p.gsm,p.flute,!!p.wave&&p.material!==2)}
 function productionLabel(p){const carton='carton sóng'+(p.flute?' '+p.flute:'');return p.material===2?carton.charAt(0).toUpperCase()+carton.slice(1):(get(p.material)?.short||'Giấy khác')+(p.wave?' + '+carton:'')}
 const sources=[
 ['ISO 536:2019 – xác định định lượng','https://www.iso.org/standard/77583.html'],
 ['ISO 534:2011 – đo độ dày giấy/bìa','https://www.iso.org/standard/53060.html'],
 ['ISO 3034:2011 – đo độ dày carton sóng','https://www.iso.org/standard/51266.html'],
 ['Metsä Board – FBB','https://www.metsagroup.com/metsaboard/products-and-services/products/folding-boxboards/'],
 ['Holmen – SBB/FBB','https://www.holmen.com/en/board-and-paper/contact-and-support/download-centre/general-technical-information/'],
 ['RDM Group – WLC / GD2','https://rdmgroup.com/wp-content/uploads/2019/06/Triplex-Gris.pdf'],
 ['Sappi – giấy tráng phủ','https://www.sappi.com/en-us/products-services/products/magno/magno-plus-silk'],
 ['Mondi – giấy kraft','https://www.mondigroup.com/globalassets/mondigroup.com/products--solutions/speciality-kraft-paper/tds-update-2025/retail/mondi-spkp-tds-ecovantage-kraft-pro.pdf'],
 ['FEFCO – cấu trúc và khối lượng carton sóng','https://www.fefco.org/node/1588']
 ];
 return {types,flutes,defaults,get,isGrade,gsmValid,weight,gramText,label,name,productionLabel,sources};
})();

/* Caliper lookup — manufacturer example anchors (GSM, micrometres).
   User-supplied upper reference values take priority within their stated GSM ranges.
   Other material references retain the existing manufacturer data; geometry changes only through allowance controls. */
const PaperCaliper=(()=>{
 const profiles={
 0:[
  ['MetsäBoard Prime FBB Bright','https://www.metsagroup.com/globalassets/metsa-board/documents/other-documents/brochures/metsaboard-prime-fbb-bright-brochure-americas.pdf',[[170,210],[210,305],[255,400],[280,450],[305,500],[355,600],[380,650]]],
  ['RDM Rochblanc GC1','https://www.rdmgroup.com/wp-content/uploads/2018/04/ROCHBLANC-2.pdf',[[300,435],[350,525],[400,605],[440,685]]]
 ],
 1:[['RDM Triplex Gris GD2','https://rdmgroup.com/wp-content/uploads/2019/06/Triplex-Gris.pdf',[[250,338],[300,407],[350,485],[400,555]]]],
 8:[['Holmen Invercote Creato','https://www.holmen.com/en/board-and-paper/products/paperboard/invercote/invercote-creato/',[[220,230],[260,290],[300,345],[350,415],[380,457],[400,485]]]],
 9:[['MetsäBoard Classic FBB GC2','https://www.metsagroup.com/metsaboard/products-and-services/products/folding-boxboards/metsaboard-classic-fbb/',[[200,350],[225,400],[250,450],[275,500],[290,550],[340,650]]]],
 10:[['Comart GT1 white back','https://www.comartsa.com/en/ficha-de-producto/?ID=2247',[[250,338],[300,407],[350,485],[400,555],[450,620]]]],
 6:[['Hansol Bristol Board White','https://www.neoforet.co.kr/resources/static/common/catalog/contactus/all_en.pdf',[[160,187],[180,210],[300,350],[350,410],[400,465]]]],
 15:[['Eska Greyboard','https://www.paper.co.uk/wp-content/uploads/2025/05/ESKA%C2%AE-Greyboard-data-sheet-5-25-1.pdf',[[350,500],[550,770],[630,1000],[945,1500],[1260,2000],[1890,3000]]]],
 3:[['Sappi Magno Gloss','https://cdn-s3.sappi.com/s3fs-public/printing-product/downloads/Datasheet%20Magno%20Gloss%202025.pdf',[[90,67],[115,85],[150,111],[200,150],[250,185],[300,228],[350,273],[400,320]]]],
 4:[['Sappi Magno Satin','https://cdn-s3.sappi.com/s3fs-public/printing-product/downloads/Datasheet%20Magno%20Satin%202025.pdf',[[90,74],[115,94],[150,125],[200,168],[250,225],[300,282],[350,354]]]],
 5:[['Core Uncoated','https://eccoplus.pl/wp-content/uploads/2026/01/cORE-uNCOATED-eng.pdf',[[60,79],[80,103],[100,125],[120,144],[150,176],[190,223],[250,298],[300,346],[350,400]]]],
 7:[
  ['Stora Enso Endura MG Kraft','https://www.storaenso.com/-/media/documents/download-center/documents/product-specifications/paperboard-materials/endura-mgkraft--en_n.pdf',[[40,60],[50,72],[60,85],[70,100],[80,115],[100,145]]],
  ['Mondi SpringPack Plus','https://www.mondigroup.com/globalassets/mondigroup.com/products--solutions/speciality-kraft-paper/tds-update-2025/beverages/mondi-spkp-tds-advantage-springpack-plus.pdf',[[120,175],[140,210],[150,230],[160,245]]]
 ],
 14:[['Mondi Smooth White Strong','https://www.mondigroup.com/globalassets/mondigroup.com/products--solutions/speciality-kraft-paper/tds/food/mondi-spkp-tds-advantage-smooth-white-strong.pdf',[[70,97],[80,109],[100,134],[120,160]]]],
 11:[['SCA Kraftliner','https://www.sca.com/siteassets/containerboard/produktblad/sca--kraftliner.pdf',[[100,135],[125,165],[135,175],[170,220],[186,240],[200,255]]]],
 12:[['Nile Paper Testliner 1','https://www.nilepaper.com.eg/wp-content/uploads/2023/11/test-liner-2023.pdf',[[80,153],[100,164],[125,190],[140,200],[150,220]]]],
 13:[['Billerud Flute','https://www.billerud.se/globalassets/billerud/our-offer/packaging-materials/containerboard/tds-billerud-flute-billerud.pdf',[[120,165],[130,180],[140,190],[150,205],[175,240],[220,295]]]]
 };
 // Upper endpoints in Do_Day_Giay_Bao_Bi_Tieu_Chuan.docx supplied by the user.
 const upperSource={name:'Bảng độ dày giấy bao bì do người dùng cung cấp'};
 const upperKind='Mức cao theo bảng cung cấp';
 const upperProfiles={
  0:[[210,.30],[250,.35],[300,.42],[350,.50],[400,.58]],
  1:[[250,.38],[300,.45],[350,.52],[400,.62],[450,.70]],
  15:[[800,1.4],[900,1.4],[1000,1.5],[1200,2],[1400,2.4],[1500,2.4],[1600,2.8],[1800,2.8],[2000,3]]
 };
 const fluteMM={F:1,E:1.8,B:3,C:4,A:5,EB:4.5,BC:7};
 function upperPaper(id,gsm){
  const a=upperProfiles[id];
  if(!a||gsm<a[0][0]||gsm>a[a.length-1][0])return null;
  const exact=a.find(x=>x[0]===gsm);
  if(exact)return {mm:exact[1],kind:upperKind,...upperSource};
  const hi=a.findIndex(x=>x[0]>gsm),lo=a[hi-1],next=a[hi];
  return {mm:round(lo[1]+(gsm-lo[0])*(next[1]-lo[1])/(next[0]-lo[0])),kind:'Nội suy mức cao theo bảng cung cấp',...upperSource};
 }
 const valid=x=>typeof x==='number'&&Number.isFinite(x)&&x>=0&&x<=20;
 const round=x=>Math.round(x*1000)/1000;
 const mm=x=>String(round(x)).replace('.',',')+' mm';
 function paper(id,gsm){
  if(!PaperCatalog.gsmValid(gsm)||gsm<=0||!profiles[id])return null;
  const upper=upperPaper(id,gsm);if(upper)return upper;
  const options=profiles[id].map(([name,url,points])=>{
   const lo=points[0],hi=points[points.length-1],exact=points.find(a=>a[0]===gsm);
   if(exact)return {mm:round(exact[1]/1000),kind:'mẫu công bố',name,url,distance:0,rank:0};
   if(gsm>lo[0]&&gsm<hi[0]){const i=points.findIndex(a=>a[0]>gsm),a=points[i-1],b=points[i];return {mm:round((a[1]+(gsm-a[0])*(b[1]-a[1])/(b[0]-a[0]))/1000),kind:'nội suy từ mẫu',name,url,distance:0,rank:1};}
   const edge=gsm<lo[0]?lo:hi,ratio=gsm/edge[0];
   // Use nearby bulk only at the catalogue's reference weights. No extrapolation to arbitrary custom stock.
   if(!PaperCatalog.get(id)?.weights.includes(gsm)||ratio<.5||ratio>1.75)return null;
   return {mm:round(edge[1]*ratio/1000),kind:'ước tính theo bulk ngoài dải mẫu',name,url,distance:Math.abs(gsm-edge[0]),rank:2};
  }).filter(Boolean).sort((a,b)=>a.rank-b.rank||a.distance-b.distance);
  return options[0]||null;
 }
 function wave(flute){if(!Object.hasOwn(fluteMM,flute))return null;return {mm:fluteMM[flute],kind:upperKind,...upperSource}}
 function chosen(p){
  const face=p.paperCaliper>0?{mm:p.paperCaliper,kind:'giấy đo/nhập thực tế'}:paper(p.material,p.gsm);
  const board=p.waveCaliper>0?{mm:p.waveCaliper,kind:'carton đo/nhập thực tế'}:wave(p.flute);
  if(p.material===2)return board;
  if(!p.wave)return face;
  if(p.laminatedCaliper>0)return {mm:p.laminatedCaliper,kind:'tấm sau bồi đo/nhập thực tế'};
  if(!face||!board)return null;
  return {mm:round(face.mm+board.mm),kind:'ước tính cộng lớp (chưa tính keo/nén)',name:(face.name||face.kind)+' + '+(board.name||board.kind)};
 }
 function suggestion(p){
  const result=chosen(p);
  if(!result)return {ok:false,reason:'Chưa có độ dày; nhập số đo thực tế hoặc chọn mức GSM/loại sóng.'};
  if(p.mode==='carton')return {ok:false,result,reason:'Hộp carton sóng: nhập bù cấn lớp theo mẫu thực tế, không tự áp dụng quy cách hộp giấy gập.'};
  if(p.mode==='bag')return {ok:false,result,reason:'Túi giấy: chỉnh thông số gập theo mẫu giấy thực tế.'};
  if(p.mode==='flat')return {ok:false,result,reason:'Thành phẩm phẳng không dùng bù trừ cấn/ghép.'};
  const t=round(result.mm);
  // The existing folding-box templates have not been validated for thick rigid or large-flute board.
  if(!(t>0&&t<=2))return {ok:false,result,reason:'Mẫu hộp hiện tại chỉ cho áp dụng nhanh độ dày đến 2 mm. Cần hiệu chỉnh và thử khuôn riêng với vật liệu dày.'};
  if([15,16].includes(p.material))return {ok:false,result,reason:'Bìa lạnh và decal không dùng quy tắc bù hộp gập 1× tự động; hiệu chỉnh theo kết cấu thực tế.'};
  const patch=p.mode==='cai'?{t,glueTrim:t}:p.mode==='glue'?{gdTrim:t}:{C:t};
  try{if(p.mode==='glue')GlueBottom.validate(GlueBottom.apply({...p,...patch}));else BhsTemplates.validate(BhsTemplates.types[p.mode==='cai'?0:1],{...p,...patch},false)}catch(e){return {ok:false,result,reason:'Thông số hộp hiện tại không phù hợp với bù nhanh: '+e.message};}
  return {ok:true,result,patch};
 }
 function describe(p){const c=chosen(p);return c?'Độ dày dùng tham khảo: '+mm(c.mm)+' · '+c.kind+(c.name?' · '+c.name:''):'Độ dày: chưa xác định'}
 function compensation(p){return p.mode==='cai'?'Bù hiện tại: cấn so le '+mm(p.t)+'; mép ghép '+mm(p.glueTrim):p.mode==='day'?'Bù hiện tại: khe hở C '+mm(p.C):p.mode==='carton'?'Bù cấn lớp: '+mm(p.cartonFold)+' · kiểm tra mẫu gấp.':p.mode==='glue'?'Bù mép ghép: '+mm(p.gdTrim)+' · duyệt mẫu gấp.':p.mode==='bag'?'Túi giấy: hiệu chỉnh nếp gấp theo mẫu.':'Thành phẩm phẳng: không bù cấn.'}
 return {profiles,fluteMM,valid,round,mm,paper,wave,chosen,suggestion,describe,compensation};
})();

// Hộp carton sóng đối khẩu: 4 panels and 8 closing flaps. Dimensions
// are nominal score-to-score, not guaranteed internal / external dimensions.
const CartonBox=(()=>{
 const fields=[['w','Dài hộp (L)'],['d','Rộng hộp (W)'],['h','Cao hộp (H)'],
 ['cartonGlue','Tai dán (mm)'],['cartonAngle','Góc vát tai dán (°)'],
 ['cartonMain','Tai nắp chính (mm)'],['cartonSide','Tai nắp phụ (mm)'],
 ['cartonSlot','Khe chung mỗi bên (mm)'],['cartonRootR','R đáy rãnh (0 = tự động)'],['cartonGlueRootR','R chân tai dán (mm)'],['cartonFold','Bù cấn lớp (mm)'],['cartonBleed','Bleed (mm)']];
 const defaults={w:200,d:100,h:100,cartonGlue:19,cartonAngle:15,cartonMain:50.5,cartonSide:51.5,cartonSlot:1.5,cartonRootR:0,cartonGlueRootR:1,cartonFold:1,cartonBleed:5,cartonAuto:true,cartonHalf:false,cartonHalfGlue:25};
 function apply(p){if(p.mode==='carton'&&p.cartonAuto){p.cartonMain=Math.round((p.d/2+.5)*1000)/1000;p.cartonSide=Math.round((p.cartonMain+p.cartonFold)*1000)/1000;}return p}
 const glue=p=>p.cartonHalf?p.cartonHalfGlue:p.cartonGlue;
 function validate(p){
  if(!Number.isFinite(glue(p)))throw Error('Nhập tai dán hợp lệ.');
  if(!fields.every(([k])=>Number.isFinite(p[k])))throw Error('Nhập đủ thông số carton sóng.');
  if(![p.w,p.d,p.h,glue(p),p.cartonMain,p.cartonSide].every(v=>v>0&&v<=100000))throw Error('Kích thước và tai hộp phải lớn hơn 0.');
  if(p.cartonAngle<0||p.cartonAngle>=85||glue(p)*Math.tan(p.cartonAngle*Math.PI/180)*2>=p.h)throw Error('Góc vát tai dán quá lớn với chiều cao hộp.');
  if(p.cartonRootR<0||p.cartonRootR>p.cartonSlot||Math.max(p.cartonRootR||p.cartonSlot,0)>=Math.min(p.cartonMain,p.cartonSide)||p.cartonGlueRootR<0||p.cartonSlot<=0||p.cartonSlot*2>=Math.min(p.w,p.d)||p.cartonFold<0||p.cartonFold*2>=p.h||p.cartonFold>=Math.min(p.cartonMain,p.cartonSide)||p.cartonMain<=0||p.cartonSide<=0||p.cartonBleed<0||p.cartonBleed>50)throw Error('Kiểm tra khe nắp, bù cấn lớp và bleed (0–50 mm).');
  if(p.gapX<0||p.gapY<0)throw Error('Hộp carton sóng dùng khe dàn không âm để tránh giao dao.');
 }
 function shape(p){
  const g=glue(p), x=p.cartonHalf?[g,g+p.w,g+p.w+p.d]:[g,g+p.w,g+p.w+p.d,g+2*p.w+p.d,g+2*p.w+2*p.d],edge=Math.max(p.cartonMain,p.cartonSide-p.cartonFold);
  const T=edge,B=edge+p.h,count=x.length-1,top=Array.from({length:count},(_,i)=>T+(i%2?p.cartonFold:0)),bottom=Array.from({length:count},(_,i)=>B-(i%2?p.cartonFold:0));
  const cap=Array.from({length:count},(_,i)=>i%2?p.cartonSide:p.cartonMain), up=top.map((v,i)=>v-cap[i]),down=bottom.map((v,i)=>v+cap[i]);
  return {x,top,bottom,up,down,T,B,w:x[count],h:p.h+2*edge,count,bevel:g*Math.tan(p.cartonAngle*Math.PI/180)};
 }
 const path=(type,points,closed=false)=>({type,closed,cmd:points.filter((pt,i)=>!i||pt[0]!==points[i-1][0]||pt[1]!==points[i-1][1]).map((pt,i)=>[i?'L':'M',...pt])});
 function geometry(p){
  const s=shape(p),{x,top,bottom,up,down,T,B,bevel}=s,a=p.cartonSlot,k=[],last=s.count-1,end=s.count,r=p.cartonRootR||a,K=.5522847498307936;
  const node=(x,y,ix=x,iy=y,ox=x,oy=y)=>[x,y,ix,iy,ox,oy];
  // Upper slots: apex on the deeper score, with tangent vertical sides.
  // Lower slots: mirror exactly. The two quarter circles are real curves.
  function cap(cx,y,dir,reverse=false){const A=node(cx-a,y+dir*r,cx-a,y+dir*r,cx-a,y+dir*r*(1-K)),B1=node(cx-a+r,y,cx-a+r-K*r,y),B2=node(cx+a-r,y,cx+a-r,y,cx+a-r+K*r,y),D=node(cx+a,y+dir*r,cx+a,y+dir*r*(1-K));
    let ns= a===r?[A,node(cx,y,cx-K*r,y,cx+K*r,y),D]:[A,B1,B2,D];
    if(reverse)ns.reverse().forEach(n=>{[n[2],n[4]]=[n[4],n[2]];[n[3],n[5]]=[n[5],n[3]]});return ns;
  }
  // The continuous cutting outline travels down each 3 mm slot to the
  // deeper adjoining score, then returns up the adjacent flap.
  k.push([0,T+bevel],[x[0]+a,top[0]],[x[0]+a,up[0]]);
  for(let i=0;i<end;i++){
   k.push([x[i+1]-a,up[i]]);
   if(i<last){const y=Math.max(top[i],top[i+1]);k.push(...cap(x[i+1],y,-1),[x[i+1]+a,up[i+1]])}
   else k.push([x[end]-a,top[last]],[x[end],top[last]]);
  }
  k.push([x[end],bottom[last]],[x[end]-a,bottom[last]],[x[end]-a,down[last]]);
  for(let i=last;i>=0;i--){
   k.push([x[i]+a,down[i]]);
   if(i){const y=Math.min(bottom[i],bottom[i-1]);k.push(...cap(x[i],y,1,true),[x[i]-a,down[i-1]])}
   else k.push([x[0]+a,B],[0,B-bevel]);
  }
  const roots=ScoreRoot.apply(k,[{p:[x[0]+a,T],r:p.cartonGlueRootR,dir:-1,tag:'Chân tai dán trên'},{p:[x[0]+a,B],r:p.cartonGlueRootR,dir:1,tag:'Chân tai dán dưới'},{p:[x[end]-a,top[last]],r:Math.min(p.cartonGlueRootR,a*.45),dir:-1,tag:'Chân ngoài trên'},{p:[x[end]-a,bottom[last]],r:Math.min(p.cartonGlueRootR,a*.45),dir:1,tag:'Chân ngoài dưới'}]);
  const paths=[{type:'CUT',closed:true,cmd:ScoreRoot.commands(roots.nodes)}];
  const reach=(delta)=>delta>=r?a:a-r+Math.sqrt(Math.max(0,r*r-(r-Math.max(0,delta))**2));
  for(let i=0;i<end;i++){
   const tl=i?reach(Math.max(top[i-1],top[i])-top[i]):a,tr=i<last?reach(Math.max(top[i+1],top[i])-top[i]):a;
   const bl=i?reach(bottom[i]-Math.min(bottom[i-1],bottom[i])):a,br=i<last?reach(bottom[i]-Math.min(bottom[i+1],bottom[i])):a;
   paths.push(path('CREASE',[[x[i]+tl,top[i]],[x[i+1]-tr,top[i]]]),path('CREASE',[[x[i]+bl,bottom[i]],[x[i+1]-br,bottom[i]]]));
   paths.push(path('CREASE',[[x[i],i?Math.max(top[i-1],top[i]):T],[x[i],i?Math.min(bottom[i-1],bottom[i]):B]]));
  }
  // A shared print-bleed envelope bridges the flap slots. Like the
  // supplied drawing it follows the four printed panels, not the glue flap.
  const b=p.cartonBleed,left=x[0]-b,bleed=path('BLEED',[[left,-b],[s.w+b,-b],[s.w+b,s.h+b],[left,s.h+b]],true);
  return {paths,bleed,reduced:roots.reduced,radii:roots.radii};
 }
 return {defaults,fields,apply,validate,shape,geometry,glue};
})();
// Paper bag: four panels, gussets, folded-over mouth and pasted folded base.
const PaperBag=(()=>{
 const defaults={w:200,d:80,h:200,bagGlue:20,bagAngle:10,bagTop:40,bagBottom:60,bagBottomAuto:true,bagHoles:true,bagPitch:100,bagHoleInset:20,bagHoleRadius:2.5,bagUpperRadius:3,bagBleed:3};
 const fields=[['w','Ngang túi (L)'],['d','Hông túi (W)'],['h','Cao túi (H)'],['bagGlue','Tai dán (mm)'],['bagAngle','Góc vát tai dán (°)'],['bagTop','Gập miệng F (mm)'],['bagBottom','Gấp đáy F1 (mm)'],['bagPitch','Khoảng cách lỗ quai (mm)'],['bagHoleInset','Tâm lỗ cách cấn miệng (mm)'],['bagHoleRadius','Bán kính lỗ thân (mm)'],['bagUpperRadius','Bán kính lỗ gập miệng (mm)'],['bagBleed','Bleed (mm)']];
 function apply(p){if(p.mode==='bag'&&p.bagBottomAuto)p.bagBottom=Math.round((p.d/2+20)*1000)/1000;return p}
 function validate(p){
  if(!fields.every(([k])=>Number.isFinite(p[k])))throw Error('Nhập đủ thông số túi giấy.');
  if(![p.w,p.d,p.h,p.bagGlue,p.bagTop,p.bagBottom].every(v=>v>0&&v<=100000))throw Error('Kích thước túi phải lớn hơn 0.');
  if(p.bagBottom<p.d/2||p.bagBottom>p.w/2||p.h<=p.d/2||p.bagGlue>p.d/2)throw Error('Cần D/2 ≤ đáy F1 ≤ L/2, H > D/2 và tai dán ≤ D/2 để các đường gấp không giao sai.');
  if(p.bagAngle<0||p.bagAngle>=80||p.bagGlue*Math.tan(p.bagAngle*Math.PI/180)>=Math.min(p.bagTop,p.bagBottom)/2||p.bagBleed<0||p.bagBleed>50)throw Error('Kiểm tra góc vát và bleed (0–50 mm).');
  if(p.bagHoles){const r=Math.max(p.bagHoleRadius,p.bagUpperRadius);if(p.bagHoleRadius<=0||p.bagUpperRadius<=0||p.bagPitch<=2*r||p.bagPitch+2*r>=p.w||p.bagHoleInset<=r||p.bagHoleInset+r>=Math.min(p.bagTop,p.h-p.d/2))throw Error('Lỗ quai không vừa mặt túi hoặc mép gập. Giảm khoảng cách, bán kính hoặc độ lệch lỗ.');}
  if(p.gapX<0||p.gapY<0)throw Error('Khe dàn túi không thể âm.');
 }
 function shape(p){const g=p.bagGlue,x=[g,g+p.w,g+p.w+p.d,g+2*p.w+p.d,g+2*p.w+2*p.d],T=p.bagTop,B=T+p.h,h=B+p.bagBottom,mid1=x[1]+p.d/2,mid2=x[3]+p.d/2;return {x,T,B,w:x[4],h,mid1,mid2,pre:B-p.d/2,bevel:g*Math.tan(p.bagAngle*Math.PI/180)}}
 const path=(type,pts,closed=false)=>({type,closed,cmd:pts.map((pt,i)=>[i?'L':'M',...pt])});
 function circle(x,y,r){const k=r*.5522847498307936;return {type:'CUT',closed:true,cmd:[['M',x+r,y],['C',x+r,y+k,x+k,y+r,x,y+r],['C',x-k,y+r,x-r,y+k,x-r,y],['C',x-r,y-k,x-k,y-r,x,y-r],['C',x+k,y-r,x+r,y-k,x+r,y]]}}
 // Offset convex cutting outline outwards by a true parallel-line distance.
 function offset(poly,b){if(!b)return poly;return poly.map((v,i)=>{let u=poly[(i+poly.length-1)%poly.length],w=poly[(i+1)%poly.length],a=[v[0]-u[0],v[1]-u[1]],d=[w[0]-v[0],w[1]-v[1]],la=Math.hypot(...a),ld=Math.hypot(...d),na=[a[1]/la,-a[0]/la],nd=[d[1]/ld,-d[0]/ld],den=1+na[0]*nd[0]+na[1]*nd[1];return [v[0]+b*(na[0]+nd[0])/den,v[1]+b*(na[1]+nd[1])/den]})}
 function geometry(p){
  const s=shape(p),{x,T,B,w,h,mid1,mid2,pre,bevel}=s;
  const poly=[[0,bevel],[x[0],0],[w,0],[w,h],[x[0],h],[0,h-bevel]],paths=[path('CUT',poly,true)];
  const line=(a,b)=>paths.push(path('CREASE',[a,b]));
  for(const X of [x[0],x[1],mid1,x[2],x[3],mid2])line([X,0],[X,h]);
  line([0,T],[w,T]);line([0,B],[w,B]);line([0,pre],[mid1,pre]);line([mid2,pre],[w,pre]);
  // Diagonal bottom folds, including the continuation across the glue seam.
  paths.push(path('CREASE',[[0,B-x[0]],[x[0],B],[x[0]+p.bagBottom,h]]));
  paths.push(path('CREASE',[[x[1]-p.bagBottom,h],[x[1],B],[mid1,pre],[x[2],B],[x[2]+p.bagBottom,h]]));
  paths.push(path('CREASE',[[x[3]-p.bagBottom,h],[x[3],B],[mid2,pre],[w,B]]));
  if(p.bagHoles)for(const X of [x[0]+p.w/2,x[2]+p.w/2])for(const a of [-1,1]){
   const cx=X+a*p.bagPitch/2;paths.push(circle(cx,T-p.bagHoleInset,p.bagUpperRadius),circle(cx,T+p.bagHoleInset,p.bagHoleRadius));
  }
  return {paths,bleed:path('BLEED',offset(poly,p.bagBleed),true)};
 }
 return {defaults,fields,apply,validate,shape,geometry};
})();
// Crash-lock / pre-glued automatic bottom, derived from two supplied dimensioned
// drawings. Independent from the existing snap-lock "day" template.
const GlueBottom=(()=>{
 const defaults={w:100,d:50,h:100,gdAuto:true,gdGlue:16,gdGlueAngle:15,gdGlueR:14.5,gdTrim:.5,gdLid:49.5,gdTuck:15,gdLidR:8,gdInset:.5,gdLockSpan:8,gdLockStep:.75,gdLockDepth:.5,gdDust:33,gdDustR:8,gdDustAngle:13,gdDustToe:3.5,gdDustRise:3.5,gdDustTop:4.5,gdDustShoulder:6,gdDustBevel:3,gdFrontDrop:.3,gdDustLock:true,gdDustLockRise:3.5,gdDustLockInset:.3,gdE:15,gdBottomR:4,gdRootR:.38,gdTopRootR:.38,gdTopRelief:.5,gdTopSlot:.7,gdBottomRelief:.1,gdBottomSlot:.75,gdNotchR:1,gdNotchRise:4,gdBottomAngle:5,gdSideAngle:20,gdBottomGap:2,gdDiagRelief:6,gdDiagOffset:.25,gdBleed:3};
 const fields=[['w','Dài hộp L (mm)'],['d','Rộng hộp W (mm)'],['h','Cao hộp H (mm)'],
 ['gdGlue','Tai dán (mm)'],['gdGlueAngle','Góc vát tai dán (°)'],['gdGlueR','R bo đuôi tai dán (mm)'],['gdTrim','Bù mép ghép (mm)'],
 ['gdLid','Cao thân nắp (mm)'],['gdTuck','Tai cài (mm)'],['gdLidR','R bo tai cài (mm)'],['gdInset','Thụt tai cài mỗi bên (mm)'],['gdLockSpan','Ngang khóa nắp (mm)'],['gdLockStep','Hạ gân khóa (mm)'],['gdLockDepth','Sâu khe khóa (mm)'],
 ['gdDust','Cao tai gẩy (mm)'],['gdDustR','R bo tai gẩy (mm)'],['gdDustAngle','Góc vát tai gẩy (°)'],['gdDustToe','Thụt chân tai (mm)'],['gdDustRise','Cao chân tai (mm)'],['gdDustTop','Thụt đầu tai (mm)'],['gdDustShoulder','Cao vai tai gẩy (mm)'],['gdDustBevel','Vát vai ngang (mm)'],['gdFrontDrop','Hạ mép mặt trước (mm)'],
 ['gdE','Mấu đáy E (mm)'],['gdBottomR','R bo đầu đáy (mm)'],['gdRootR','R bo chân nối dao đáy (mm)'],['gdNotchR','R bo ngạch đáy (mm)'],['gdNotchRise','Cao ngạch đáy (mm)'],['gdBottomAngle','Góc vát cạnh đáy (°)'],['gdSideAngle','Góc vát tai đáy (°)'],['gdBottomGap','Hở mép đáy (mm)'],['gdDiagRelief','Vát chân đường chéo (mm)'],['gdDiagOffset','Dịch cấn chéo (mm)'],['gdBleed','Bleed (mm)'],['gdTopRootR','R bo chân nắp / tai gẩy (mm)'],['gdTopRelief','Khoét chân tai gẩy sâu (mm)'],['gdTopSlot','Rộng chân khoét tai gẩy (mm)'],['gdBottomRelief','Khoét chân đáy sâu (mm)'],['gdBottomSlot','Rộng chân khoét đáy (mm)'],['gdDustLockRise','Cao bậc cài khóa (mm)'],['gdDustLockInset','Thụt chân bậc khóa (mm)']];
 const autoKeys=['gdGlue','gdGlueR','gdLid','gdTuck','gdLidR','gdLockSpan','gdDust','gdDustR','gdDustShoulder','gdE'];
 const rad=x=>x*Math.PI/180,round=x=>Math.round(x*100)/100,clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
 function apply(p){
  if(p.mode!=='glue'||!p.gdAuto||!(p.d>0&&p.w>0))return p;
  const t=clamp(p.w/p.d-1,0,1),k=p.d/50,soft=Math.sqrt(k);
  // Exact at L/W=1 and 2 with W=50; scale cautiously for other widths.
  const g=clamp((13+3*t)*soft,5,50),tuck=clamp((11+4*t)*soft,5,45),dust=p.d*(.5+.16*t);
  const a={gdGlue:g,gdGlueR:g*.90625,gdLid:p.d-p.gdTrim,gdTuck:tuck,
   gdLidR:Math.min((6+2*t)*soft,tuck*.8,(p.w-2*p.gdInset)*.22),gdLockSpan:Math.min((6+2*t)*soft,p.w*.2),
   gdDust:dust,gdDustR:Math.min((7+t)*soft,dust*.32,p.d*.2),gdDustShoulder:Math.min((4+2*t)*soft,dust*.3),gdE:clamp(15*soft,5,Math.min(50,p.d*.4))};
  for(const key of autoKeys)p[key]=round(a[key]);return p;
 }
 function shape(p){const g=p.gdGlue,x=[g,g+p.w,g+p.w+p.d,g+2*p.w+p.d,g+2*p.w+2*p.d-p.gdTrim],T=p.gdTuck+p.gdLid,B=T+p.h,half=p.d/2,depth=half+p.gdE;return{x,T,B,half,depth,w:x[4],h:B+depth,bevel:g*Math.tan(rad(p.gdGlueAngle))}}
 function validate(p){
  for(const [k] of fields)if(!Number.isFinite(p[k])||p[k]<0||p[k]>100000)throw Error('Thông số '+k+' không hợp lệ.');
  if(p.d<15||p.w<p.d||p.h<10)throw Error('Mẫu đáy dán cần L ≥ W ≥ 15 mm, H ≥ 10 mm. Đảo dài/rộng hoặc chỉnh kích thước.');
  if(p.gdTrim>=p.d/4||p.gdGlue<3||p.gdGlue>p.w/2||p.gdGlueAngle>=75||p.gdGlueR<=0||p.gdGlueR>p.gdGlue||p.gdGlue*Math.tan(rad(p.gdGlueAngle))+p.gdGlueR>=p.h)throw Error('Kiểm tra tai dán, bán kính đuôi, góc vát và bù mép ghép.');
  if(p.gdLid<=0||p.gdTuck<=0||p.gdLidR<=0||p.gdLidR>p.gdTuck-p.gdLockStep||2*(p.gdLidR+p.gdInset)>=p.w||p.gdLockSpan<=p.gdInset||2*p.gdLockSpan>=p.w||p.gdLockStep>=p.gdTuck||p.gdLockDepth>=p.gdLid)throw Error('Kiểm tra tai cài, độ thụt, R nắp và khe khóa.');
  const sw=p.d-p.gdTrim,lockRise=p.gdDustLock?p.gdDustLockRise:0,lockInset=p.gdDustLock?p.gdDustLockInset:0,shoulder=p.gdDustShoulder+lockRise,topRight=sw-lockInset-p.gdDustBevel-(p.gdDust-shoulder)*Math.tan(rad(p.gdDustAngle));
  if(p.gdDust<=0||p.gdDustR<=0||p.gdDustAngle>=70||p.gdDustRise>=p.gdDust||shoulder>=p.gdDust||p.gdDustLock&&(!(lockRise>0)||lockInset<0||lockInset>=sw/4)||p.gdDustTop<p.gdDustToe||topRight<=p.gdDustTop||p.gdFrontDrop>=Math.min(p.h/4,p.gdDustRise)||p.gdDustToe>=sw/2)throw Error('Tai gẩy không đủ vùng cho góc vát và bán kính.');
  const half=p.d/2,E=p.gdE,dep=half+E,shelf=p.w/2-(E-p.gdNotchRise),left=dep*Math.tan(rad(p.gdBottomAngle)),tip=p.w-half+E,end=p.w-p.gdBottomGap;
  if(E<=0||E>=half||p.gdNotchRise>=E||p.gdRootR<=0||p.gdTopRootR<=0||p.gdBottomR<=0||p.gdNotchR<0||p.gdBottomAngle>=45||p.gdSideAngle>=45||left>=shelf||tip>=end||p.gdBottomGap<=0||p.gdDiagRelief<=0||p.gdDiagRelief/Math.SQRT2<=p.gdBottomGap||p.gdDiagRelief/Math.SQRT2>=half||p.gdDiagOffset>=half/4||half*Math.tan(rad(p.gdSideAngle))>=sw-half)throw Error('Mấu đáy, độ hở, bán kính, ngạch hoặc góc vát không phù hợp với kích thước. Kiểm tra E < W/2.');
  if(p.gdTopRelief>Math.min(p.h/8,5)||p.gdBottomRelief>Math.min(p.h/8,5)||p.gdTopSlot<=0||p.gdTopSlot>=Math.min(p.gdDustToe,p.d/5)||p.gdBottomSlot<=0||p.gdBottomSlot>=Math.min(p.d/5,p.gdDiagRelief/Math.SQRT2))throw Error('Kiểm tra độ sâu và rộng khoét bo chân nắp / đáy.');
  if(p.gdBleed>50||p.gapX<0||p.gapY<0)throw Error('Bleed 0–50 mm; khe dàn không âm.');
 }
 const v=(x,y,r=0,tag='')=>({x,y,r,tag}),pt=a=>[a.x,a.y],sub=(a,b)=>[a[0]-b[0],a[1]-b[1]],add=(a,b)=>[a[0]+b[0],a[1]+b[1]],mul=(a,k)=>[a[0]*k,a[1]*k],cross=(a,b)=>a[0]*b[1]-a[1]*b[0],dot=(a,b)=>a[0]*b[0]+a[1]*b[1],
 norm=a=>Math.hypot(...a),unit=a=>mul(a,1/norm(a)),left=a=>[-a[1],a[0]],right=a=>[a[1],-a[0]];
 const pointPath=(type,a,b)=>({type,closed:false,cmd:[['M',...a],['L',...b]]});
 // Construct truly tangent circular arcs as cubic Beziers. Limit trim on
 // neighbouring segments jointly, never let two fillets cross one another.
 function rounded(raw){
  const poly=[];for(const q of raw){const last=poly.at(-1);if(last&&norm(sub(pt(q),pt(last)))<1e-7){last.r=Math.max(last.r,q.r);if(q.tag)last.tag=q.tag;}else poly.push({...q})}
  if(norm(sub(pt(poly[0]),pt(poly.at(-1))))<1e-7)poly.pop();
  const n=poly.length,info=poly.map((q,i)=>{const prev=pt(poly[(i+n-1)%n]),p=pt(q),next=pt(poly[(i+1)%n]),u=unit(sub(p,prev)),w=unit(sub(next,p)),angle=Math.atan2(cross(u,w),dot(u,w)),fac=Math.tan(Math.abs(angle)/2),trim=q.r&&fac>1e-8&&fac<1e6?q.r*fac:0;return {p,u,w,angle,fac,trim,requested:q.r,tag:q.tag}});
  for(let i=0;i<n;i++){const a=info[i],b=info[(i+1)%n],limit=norm(sub(b.p,a.p))*.985;if(a.trim+b.trim>limit){const ratio=limit/(a.trim+b.trim);a.trim*=ratio;b.trim*=ratio;}}
  let reduced=[],radii=[];
  const corners=info.map(q=>{
   const {p,u,w,angle,fac,trim}=q; if(trim<1e-7)return {start:p,end:p,cmd:[]};
   const r=trim/fac,a=add(p,mul(u,-trim)),b=add(p,mul(w,trim)),sign=Math.sign(angle),center=add(a,mul(left(u),sign*r)),first=Math.atan2(a[1]-center[1],a[0]-center[0]),count=Math.ceil(Math.abs(angle)/(Math.PI/2)),cmd=[];
   if(q.tag){radii.push({tag:q.tag,requested:q.requested,actual:r});if(r<q.requested-.005)reduced.push(q.tag+' '+round(q.requested)+'→'+round(r)+' mm');}
   for(let j=0;j<count;j++){const a0=first+angle*j/count,a1=first+angle*(j+1)/count,k=4*r/3*Math.tan((a1-a0)/4),p0=add(center,[r*Math.cos(a0),r*Math.sin(a0)]),p1=j===count-1?b:add(center,[r*Math.cos(a1),r*Math.sin(a1)]),c0=add(p0,[-k*Math.sin(a0),k*Math.cos(a0)]),c1=add(p1,[k*Math.sin(a1),-k*Math.cos(a1)]);cmd.push(['C',...c0,...c1,...p1]);}
   return {start:a,end:b,cmd};
  });
  const cmd=[['M',...corners[0].start],...corners[0].cmd];for(let i=1;i<n;i++)cmd.push(['L',...corners[i].start],...corners[i].cmd);return {cut:{type:'CUT',closed:true,cmd},reduced,radii};
 }
 // Approximate exterior offset of the rounded cut only. Convex corners
 // receive circular joins, concave loops are clipped; not a knife geometry.
 function offset(cut,b,w,h){
  const poly=[];let curr;for(const c of cut.cmd){if(c[0]==='C'){const a=curr,n=Math.min(24,Math.max(5,Math.ceil((norm(sub(c.slice(1,3),a))+norm(sub(c.slice(3,5),c.slice(1,3)))+norm(sub(c.slice(5,7),c.slice(3,5))))/1.5)));for(let i=1;i<=n;i++){const t=i/n,u=1-t;poly.push([u*u*u*a[0]+3*u*u*t*c[1]+3*u*t*t*c[3]+t*t*t*c[5],u*u*u*a[1]+3*u*u*t*c[2]+3*u*t*t*c[4]+t*t*t*c[6]])}curr=c.slice(5,7)}else{curr=c.slice(1);poly.push(curr)}}
  const clean=[];for(const q of poly)if(!clean.length||norm(sub(q,clean.at(-1)))>1e-6)clean.push(q);if(norm(sub(clean[0],clean.at(-1)))<1e-6)clean.pop();
  if(!b)return {...cut,type:'BLEED'};
  const out=[],n=clean.length;for(let i=0;i<n;i++){const p=clean[i],u=unit(sub(p,clean[(i+n-1)%n])),v=unit(sub(clean[(i+1)%n],p)),a=right(u),d=right(v),ang=Math.atan2(cross(u,v),dot(u,v));
   if(ang>1e-6){const m=Math.ceil(ang/(Math.PI/12)),start=Math.atan2(a[1],a[0]);for(let j=0;j<=m;j++)out.push(add(p,[b*Math.cos(start+ang*j/m),b*Math.sin(start+ang*j/m)]))}
   else{let den=1+dot(a,d);if(den<1e-6)out.push(add(p,mul(a,b)),add(p,mul(d,b)));else out.push(add(p,mul(add(a,d),b/den)))}
  }
  const area=a=>a.reduce((z,p,i)=>z+cross(p,a[(i+1)%a.length]),0)/2;
  let loop=out.map(([x,y])=>[clamp(x,-b,w+b),clamp(y,-b,h+b)]).filter((q,i,a)=>!i||norm(sub(q,a[i-1]))>1e-6);
  // Resolve crossings caused by the offset of narrow relief cuts. Keep
  // the larger boundary, removing the short internal loop.
  for(let k=0;k<200;k++){let hit=false;outer:for(let i=0;i<loop.length;i++)for(let j=i+2;j<loop.length;j++){if(i===0&&j===loop.length-1)continue;const a=loop[i],u=sub(loop[(i+1)%loop.length],a),c=loop[j],v=sub(loop[(j+1)%loop.length],c),den=cross(u,v);if(Math.abs(den)<1e-10)continue;const t=cross(sub(c,a),v)/den,s=cross(sub(c,a),u)/den;if(t>1e-7&&t<1-1e-7&&s>1e-7&&s<1-1e-7){const z=add(a,mul(u,t)),one=[z,...loop.slice(i+1,j+1)],two=[z,...loop.slice(j+1),...loop.slice(0,i+1)];loop=Math.abs(area(one))>Math.abs(area(two))?one:two;hit=true;break outer}}if(!hit)break;}
  return {type:'BLEED',closed:true,cmd:loop.map((q,i)=>[i?'L':'M',...q])};
 }
 function geometry(p,opposite=false){
  const s=shape(p),{x,T,B,h,half,depth,w,bevel}=s,[a,b,c,d,e]=x,R=p.gdRootR,top=p.gdTuck-p.gdLockStep;
  const Rtop=p.gdTopRootR,deep=p.gdTopRelief,slot=p.gdTopSlot;
  // Sample PDF: the second blank keeps the same seam and bottom. Its lid
  // moves to the opposite major panel, with the two dust profiles reversed.
  // A shallow rounded relief is cut into the body at lid/dust junctions.
  const lid=(l,r)=>[v(l,top),v(l+p.gdInset,top),v(l+p.gdInset,0,p.gdLidR,'Bo nắp trái'),v(r-p.gdInset,0,p.gdLidR,'Bo nắp phải'),v(r-p.gdInset,top),v(r,top)];
  function dust(l,r,mirror=false){
   const dy=p.gdDust,sh=p.gdDustShoulder,bb=p.gdDustBevel,locked=p.gdDustLock,lr=locked?p.gdDustLockRise:0,li=locked?p.gdDustLockInset:0;
   const shoulder=sh+lr,tip=r-li-bb-(dy-shoulder)*Math.tan(rad(p.gdDustAngle));
   const points=[v(l,T),v(l+p.gdDustToe,T-p.gdDustRise,Rtop,'Bậc chân tai'),v(l+p.gdDustTop,T-dy),v(tip,T-dy,p.gdDustR,'Bo đầu tai gẩy'),v(r-li-bb,T-shoulder,Rtop,'Vai tai gẩy')];
   if(locked){
    // The short inclined shoulder meets a vertical locking land, as in
    // the supplied snap-lock dust-flap drawing. Retain the curved root.
    points.push(v(r-li,T-lr,Rtop,'Bậc cài khóa'),v(r-li,T+p.gdFrontDrop,Math.min(Rtop,li*.65),'Bo chân khóa'),v(r,T+p.gdFrontDrop));
   }else points.push(v(r,T+p.gdFrontDrop,Rtop,'Chân tai gẩy'));
   return mirror?points.map(q=>({...q,x:l+r-q.x})).reverse():points;
  }
  const notchRight=z=>[v(z,T+deep,Rtop,'Khoét chân tai gẩy'),v(z+slot,T+deep,Rtop,'Khoét chân tai gẩy')];
  const notchLeft=z=>[v(z-slot,T+deep,Rtop,'Khoét chân tai gẩy'),v(z,T+deep,Rtop,'Khoét chân tai gẩy')];
  let topPoly=[v(0,T+bevel),v(a,T,Rtop,'Chân tai dán trên')];
  if(!opposite){
   topPoly.push(...lid(a,b),...notchRight(b),...dust(b,c).slice(1),
    v(d,T+p.gdFrontDrop,Rtop,'Chân tai gẩy mặt trước'),...dust(d,e,true).slice(1));
  }else{
   // Empty face first; mirrored dust leading into lid on third face.
   topPoly.push(...dust(b,c,true).slice(0,-1),...notchLeft(c),...lid(c,d),
    ...notchRight(d),...dust(d,e).slice(1));
  }
  topPoly.push(v(e,B,R,'Chân đáy ngoài'));
  function main(l,r){const start=l+p.w/2,end=r-half,nb=p.gdNotchRise,rel=p.gdDiagRelief/Math.SQRT2;return [
   v(l,B,R,'Chân đáy'),v(l+depth*Math.tan(rad(p.gdBottomAngle)),h),v(start-(p.gdE-nb),h),v(start,B+half+nb,p.gdNotchR,'Bo ngạch đáy'),v(start,B+half,p.gdNotchR,'Bo ngạch đáy'),v(end,B+half,p.gdNotchR,'Bo ngạch đáy'),
   v(end+p.gdE,h),v(r-p.gdBottomGap,h,p.gdBottomR,'Bo đầu mấu dán'),v(r-p.gdBottomGap,B+rel+(rel-p.gdBottomGap)),v(r-rel,B+rel,R,'Vát chân mấu'),v(r,B,R,'Chân cấn chéo')
  ]}
  function side(l,r){return [v(l,B,R,'Chân cấn chéo'),v(l+half*Math.tan(rad(p.gdSideAngle)),B+half),v(r-half,B+half),v(r,B,R,'Chân đáy')]}
  const panels=[main(a,b),side(b,c),main(c,d),side(d,e)],bottom=[];
  const recessY=B-p.gdBottomRelief;
  for(let i=0;i<panels.length;i++){
   const q=panels[i];
   bottom.push(...q.slice(i?1:0,i===3?q.length:-1));
   if(i<3){
    const seam=x[i+1],next=panels[i+1][1],prev=q.at(-2);
    // Intersect the two unchanged flap edges with the recessed horizontal
    // shelf. Only the short root connection changes; the rest stays fixed.
    const at=(point,origin)=>origin+(point.x-origin)*(recessY-B)/(point.y-B);
    const left=at(prev,seam),right=at(next,seam+p.gdBottomSlot);
    if(!(right-left>.025))throw Error('Khoét chân đáy quá sâu so với rộng khe; tăng rộng hoặc giảm độ sâu.');
    bottom.push(v(left,recessY,R,'Khoét chân đáy'),v(right,recessY,R,'Khoét chân đáy'));
   }
  }
  const raw=[...topPoly,...bottom.reverse(),v(0,B,p.gdGlueR,'Bo đuôi tai dán')];
  const rootTargets=raw.filter(q=>q.tag.startsWith('Chân')&&q.tag!=='Chân đáy ngoài').map(q=>({p:[q.x,q.y],dir:q.y<T+p.h/2?-1:1,r:q.y<T+p.h/2?p.gdTopRootR:p.gdRootR,tag:q.tag}));
  for(const q of raw)if(rootTargets.some(t=>Math.hypot(t.p[0]-q.x,t.p[1]-q.y)<1e-7))q.r=0;
  const result=rounded(raw),anchored=ScoreRoot.apply(ScoreRoot.fromCommands(result.cut.cmd),rootTargets);
  result.cut.cmd=ScoreRoot.commands(anchored.nodes);result.reduced.push(...anchored.reduced);result.radii.push(...anchored.radii);
  const paths=[result.cut],line=(u,z)=>{if(norm(sub(u,z))>1e-7)paths.push(pointPath('CREASE',u,z))};
  const [lidL,lidR]=opposite?[c,d]:[a,b];
  // Score rules stop short of the new recessed relief, not on the waste.
  for(let i=0;i<4;i++){const xx=x[i],rel=(!opposite&&i===1)||(opposite&&(i===2||i===3));line([xx,T+(rel?deep:i&&xx!==lidL&&xx!==lidR?p.gdFrontDrop:0)],[xx,B-(i?p.gdBottomRelief:0)]);}
  line([lidL,T],[lidR,T]);
  const lockInset=p.gdDustLock?p.gdDustLockInset:0;
  if(!opposite){line([b+slot,T+p.gdFrontDrop],[c-lockInset,T+p.gdFrontDrop]);line([d+lockInset,T+p.gdFrontDrop],[e,T+p.gdFrontDrop]);}
  else{line([b+lockInset,T+p.gdFrontDrop],[c-slot,T+p.gdFrontDrop]);line([d+slot,T+p.gdFrontDrop],[e-lockInset,T+p.gdFrontDrop]);}
  for(let i=0;i<4;i++)line([x[i]+(i?p.gdBottomSlot:0),B],[x[i+1],B]);
  line([lidL+p.gdLockSpan,p.gdTuck],[lidR-p.gdLockSpan,p.gdTuck]);
  // Slits at the lock ends remain independent open CUT paths. Diagonal
  // score stops at the bottom cut relief, with editable shift/shortening.
  for(const [xx,sg] of [[lidL,1],[lidR,-1]])paths.push({type:'CUT',closed:false,cmd:[['M',xx+sg*p.gdInset,top],['L',xx+sg*p.gdLockSpan,top],['L',xx+sg*p.gdLockSpan,p.gdTuck+p.gdLockDepth]]});
  for(const xx of [b,d]){const q=p.gdDiagOffset/Math.SQRT2;line([xx-q,B-q],[xx-half+q,B+half-q]);}
  return {paths,bleed:offset(result.cut,p.gdBleed,w,h),reduced:result.reduced,radii:result.radii};
 }
 return {defaults,fields,autoKeys,apply,validate,shape,geometry};
})();

const patternShape=p=>p.mode==='carton'?CartonBox.shape(p):p.mode==='bag'?PaperBag.shape(p):p.mode==='glue'?GlueBottom.shape(p):null;
const exactBleed=p=>p.mode==='carton'||p.mode==='bag'||p.mode==='glue';
const bleedAmount=p=>p.mode==='carton'?p.cartonBleed:p.mode==='bag'?p.bagBleed:p.mode==='glue'?p.gdBleed:2;
const piecesPerProduct=p=>p.mode==='carton'&&p.cartonHalf?2:1;
const CaiPlan=(()=>{
var PT=72/25.4;
function number(s){s=String(s).replace(/^\s+|\s+$/g,'').replace(',','.');return /^\d+(\.\d+)?$/.test(s)?Number(s):NaN;}
function fmt(n){return String(Math.round(n*1000)/1000);}
var stockDefault='325x430;390x540;430x650;500x700;540x790;600x900;650x860;650x1000;700x1000;720x1020;790x1090;800x1100;900x1200;1000x1400';
function gridShape(p){
    if(p.custom)return {rows:p.rows,cols:p.cols};
    var r=1,c=p.count;
    if(p.count===8){r=2;c=4;}else if(p.count===10){r=2;c=5;}else if(p.count===12){r=3;c=4;}
    return p.arrange===1?{rows:c,cols:r}:p.arrange===2?{rows:p.count,cols:1}:p.arrange===3?{rows:1,cols:p.count}:{rows:r,cols:c};
}
function gluePair(p){return p.mode==='glue'&&p.gdNest&&p.count>1;}
function layoutPlan(p){
    if(gluePair(p)){
        // PDF: same seam, exactly aligned score columns. Upper blank opens
        // on the opposite major panel; no lateral shift. Subsequent transverse
        // pair is mirrored, placing both glue flaps on the exterior.
        const s=GlueBottom.shape(p);
        const sep=Math.max(s.T,2*p.gdDust)+p.gap;
        const secondY=2*s.T-sep, minX=0, minY=secondY-s.h;
        const bw=s.w,bh=s.h-minY;
        let g=gridShape({...p,count:p.count/2});
        if(!p.custom&&(p.arrange===0||p.arrange===1)){
            // Default 4/6 pairs use two rows; rotate the entire default
            // grid along with the cells so 4-up stays the PDF arrangement.
            if(p.count===8||p.count===12)g={rows:2,cols:p.count/4};
            if((p.count===8||p.count===12)&&p.arrange===1)g={rows:g.cols,cols:g.rows};
            if(p.turn%2)g={rows:g.cols,cols:g.rows};
        }
        const pw=p.turn%2?bh:bw,ph=p.turn%2?bw:bh;
        const stepX=pw+p.gapX,stepY=ph+p.gapY;
        return {rows:g.rows,cols:g.cols,bw,bh,pw,ph,stepX,stepY,paired:true,batsPerCopy:2,secondY,minX,minY,validGap:p.gap>=0,w:pw+(g.cols-1)*stepX,h:ph+(g.rows-1)*stepY};
    }
    var g=gridShape(p),s=patternShape(p),bw=s?s.w:2*p.w+2*p.d-p.glueTrim+p.g,bh=s?s.h:p.h+2*(p.d+p.tuck);
    var pw=p.turn%2?bh:bw,ph=p.turn%2?bw:bh;
    // PDF nesting: same-direction blanks interlock along the flap axis.
    // One main lid faces the adjacent blank's empty front. The two dust
    // flaps together are shorter than the main lid (2*0.44D < D+tuck).
    var nest=p.nest===true, overlap=nest?p.d+p.tuck:0;
    var stepX=pw+p.gapX-(p.turn%2?overlap:0);
    var stepY=ph+p.gapY-(p.turn%2?0:overlap);
    return {rows:g.rows,cols:g.cols,bw:bw,bh:bh,pw:pw,ph:ph,stepX:stepX,stepY:stepY,validGap:(g.cols===1||stepX>0)&&(g.rows===1||stepY>0),w:pw+(g.cols-1)*stepX,h:ph+(g.rows-1)*stepY};
}
function layoutPoint(x,y,p,l,i){
    if(l.paired){
        const s=GlueBottom.shape(p),cell=Math.floor(i/2),col=cell%l.cols,row=Math.floor(cell/l.cols);
        if(i%2)y=l.secondY-y;
        if(p.gdMirrorPairs&&((p.turn%2?row:col)%2))x=s.w-x;
        x-=l.minX;y-=l.minY;
        let a=x,b=y;
        if(p.turn===1){a=l.bh-y;b=x;}else if(p.turn===2){a=l.bw-x;b=l.bh-y;}else if(p.turn===3){a=y;b=l.bw-x;}
        return [a+col*l.stepX,b+row*l.stepY];
    }
    var col=i%l.cols,row=Math.floor(i/l.cols),turn=(p.turn+(!p.nest&&p.alternate&&(col+row)%2?2:0))%4;
    if(!exactBleed(p))y+=p.d+p.tuck;
    var a,b;
    if(turn===0){a=x;b=y;}else if(turn===1){a=l.bh-y;b=x;}else if(turn===2){a=l.bw-x;b=l.bh-y;}else{a=y;b=l.bw-x;}
    return [a+col*l.stepX,b+row*l.stepY];
}
function transformedPath(obj,p,l,i){
    var cmd=[],q,t,j,k;for(j=0;j<obj.cmd.length;j++){q=obj.cmd[j];t=[q[0]];for(k=1;k<q.length;k+=2)t=t.concat(layoutPoint(q[k],q[k+1],p,l,i));cmd.push(t);}return {type:obj.type,cmd:cmd,closed:obj.closed};
}
function layoutNotes(p,l){
    var paths=[],texts=[],xs=[],ys=[],dx=[],dy=[],i,j,v,seen={};
    function line(type,x,y,z,t){var a=[Math.round(x*1e5),Math.round(y*1e5)].join(','),b=[Math.round(z*1e5),Math.round(t*1e5)].join(',');if(a===b)return;var key=type+'|'+(a<b?a+'|'+b:b+'|'+a);if(seen[key])return;seen[key]=true;paths.push({type:type,cmd:[['M',x,y],['L',z,t]],closed:false});}
    function text(x,y,s,angle,scale){texts.push({x:x,y:y,s:s,angle:angle,size:p.dimSize});}
    function unique(a,max){a.push(0,max);a.sort(function(a,b){return a-b;});var out=[];for(var i=0;i<a.length;i++)if(a[i]>=-1e-7&&a[i]<=max+1e-7&&(!out.length||Math.abs(a[i]-out[out.length-1])>1e-7))out.push(a[i]);return out;}
    var shape=patternShape(p),b=p.d-p.glueTrim,c=b+p.w,d=c+p.d,e=d+p.w;
    var ax=shape?[0,...shape.x,...(p.mode==='bag'?[shape.mid1,shape.mid2]:[])]:[0,b,c,d,e,l.bw],ay=shape?[0,shape.T,shape.B,shape.h,...(p.mode==='bag'?[shape.pre]:p.mode==='glue'?[p.gdTuck,shape.B+shape.half]:[])]:[-p.d-p.tuck,-p.d,0,p.h,p.h+p.d,p.h+p.d+p.tuck];
    for(i=0;i<p.count;i++){
        for(j=0;j<ax.length;j++){v=layoutPoint(ax[j],0,p,l,i);if(p.turn%2)ys.push(v[1]);else xs.push(v[0]);}
        for(j=0;j<ay.length;j++){v=layoutPoint(0,ay[j],p,l,i);if(p.turn%2)xs.push(v[0]);else ys.push(v[1]);}
    }
    xs=unique(xs,l.w);ys=unique(ys,l.h);
    // Every mark is outside the overall layout, deduplicated, not in the gaps.
    if(p.crop){var m=p.offset+p.mark;
        for(i=0;i<xs.length;i++){line('MARK',xs[i],-m,xs[i],-p.offset);line('MARK',xs[i],l.h+p.offset,xs[i],l.h+m);}
        for(i=0;i<ys.length;i++){line('MARK',-m,ys[i],-p.offset,ys[i]);line('MARK',l.w+p.offset,ys[i],l.w+m,ys[i]);}
    }
    if(!p.dims)return {paths:paths,texts:texts};
    // Single: full panel dimensions. Multiple: cell and gap chains, avoiding duplicate text on every blank.
    if(p.count===1){dx=xs;dy=ys;}else{
        // Nested axes show repeat pitch; rectangular axes show cell and gap.
        for(i=0;i<l.cols;i++){v=i*l.stepX;dx.push(v);if(!p.nest||!(p.turn%2)||i===l.cols-1)dx.push(v+l.pw);}
        for(i=0;i<l.rows;i++){v=i*l.stepY;dy.push(v);if(!p.nest||p.turn%2||i===l.rows-1)dy.push(v+l.ph);}
        dx=unique(dx,l.w);dy=unique(dy,l.h);
    }
    var outer=Math.max(p.crop?p.offset+p.mark:0,p.bleed?bleedAmount(p):0),start=-outer-(p.crop?0:1),scale=Math.max(1,p.dimSize/8),y1=-outer-8*scale,y2=-outer-25*scale,x1=y1,x2=y2;
    function hor(a,z,y,detail){var t=Math.min(1.2,(z-a)/3);line('DIM',a,y,z,y);line('DIM',a-t,y+t,a+t,y-t);line('DIM',z-t,y+t,z+t,y-t);var isShort=detail&&z-a<14*scale;if(isShort)line('DIM',(a+z)/2,y,(a+z)/2,y-8*scale);text((a+z)/2,y-(isShort?10:3)*scale,fmt(z-a)+' mm',0,isShort?0.85:1);}
    function ver(a,z,x,detail){var t=Math.min(1.2,(z-a)/3);line('DIM',x,a,x,z);line('DIM',x-t,a+t,x+t,a-t);line('DIM',x-t,z+t,x+t,z-t);var isShort=detail&&z-a<14*scale;if(isShort)line('DIM',x,(a+z)/2,x-8*scale,(a+z)/2);text(x-(isShort?10:3)*scale,(a+z)/2,fmt(z-a)+' mm',90,isShort?0.85:1);}
    // When registration dimensions are on, their chain replaces the old top/left chain instead of overlapping it.
    if(!(p.crop&&p.mark>0&&p.markDims)){
    for(i=0;i<dx.length;i++){line('DIM',dx[i],start,dx[i],(i===0||i===dx.length-1?y2:y1)-2);if(i)hor(dx[i-1],dx[i],y1,true);}hor(0,l.w,y2,false);
    for(i=0;i<dy.length;i++){line('DIM',start,dy[i],(i===0||i===dy.length-1?x2:x1)-2,dy[i]);if(i)ver(dy[i-1],dy[i],x1,true);}ver(0,l.h,x2,false);
    }
    text(l.w/2,-outer-36*scale,(p.mode==='carton'?(p.cartonHalf?'CARTON 1 MẢNH (2/HỘP): ':'CARTON SÓNG: '):p.mode==='bag'?'TÚI GIẤY: ':p.mode==='glue'?'ĐÁY DÁN: ':'CÀI 2 ĐẦU: ')+fmt(p.w)+' × '+fmt(p.d)+' × '+fmt(p.h)+' mm | '+p.count+(p.cartonHalf?' MẢNH | ':' BÁT | ')+l.rows+' × '+l.cols+(l.paired?' | LỒNG ĐỐI ĐẦU':p.nest?' | GHÉP SO LE':''),0,1.25);
    var pp=paperPlan(p,l);text(l.w/2,-outer-43*scale,materialSummary(pp),0,1);if(pp.wave)text(l.w/2,-outer-50*scale,waveSummary(pp),0,1);
    return {paths:paths,texts:texts};
}
    function parseStock(raw){
        var a=String(raw).split(/[;\r\n]+/),out=[],seen={};
        for(var i=0;i<a.length;i++){
            var m=a[i].match(/^\s*(\d+(?:[.,]\d+)?)\s*[xX×*]\s*(\d+(?:[.,]\d+)?)\s*$/);
            if(!m)continue;
            var w=number(m[1]),h=number(m[2]);if(!(w>0&&h>0&&isFinite(w*h)))continue;
            var key=w+'x'+h;if(seen[key])continue;seen[key]=true;out.push({w:w,h:h});
        }return out;
    }
    // V29: compare uniform grids and two-stage guillotine strip layouts.
    // A strip is cut across the trimmed mother sheet, then cross-cut into sheets.
    // Kerf is reserved between adjacent strips and between adjacent sheets.
    function cutGrid(sw,sh,cw,ch,trim,kerf,rot,trimY=trim){
        var aw=sw-2*trim,ah=sh-2*trimY,x=rot?ch:cw,y=rot?cw:ch;
        var nx=fitCount(aw,x,kerf),ny=fitCount(ah,y,kerf);
        var count=nx*ny,usedW=count?nx*x+(nx-1)*kerf:0,usedH=count?ny*y+(ny-1)*kerf:0;
        return {kind:'grid',nx:nx,ny:ny,count:count,rot:rot,x:x,y:y,usedW:usedW,usedH:usedH,spareW:Math.max(0,aw-usedW),spareH:Math.max(0,ah-usedH),eff:100*count*cw*ch/(sw*sh),waste:sw*sh-count*cw*ch};
    }
    function fitCount(span,piece,kerf){
        if(!(span>=0&&piece>0&&kerf>=0))return 0;
        return Math.max(0,Math.floor((span+kerf+1e-8)/(piece+kerf)));
    }
    function stripCut(sw,sh,cw,ch,trim,kerf,vertical,trimY=trim){
        var aw=sw-2*trim,ah=sh-2*trimY;
        // Across is the width of the strip; along is its cross-cut direction.
        var across=vertical?aw:ah,along=vertical?ah:aw;
        var a=vertical?cw:ch,b=vertical?ch:cw, nA=fitCount(along,b,kerf),nB=fitCount(along,a,kerf);
        var maxA=fitCount(across,a,kerf),maxB=fitCount(across,b,kerf),best=null,limited=false;
        if(!nA||!nB||!maxA||!maxB||cw===ch)return null;
        // Enumerate the orientation with fewer strips, fill the remainder with the other.
        var swap=maxB<maxA, limit=swap?maxB:maxA, testMax=Math.min(limit,5000);
        limited=limit>testMax;
        for(var k=0;k<=testMax;k++){
            var first=swap?b:a,second=swap?a:b;
            var rem=across-k*(first+kerf);
            var other=fitCount(rem,second,kerf),na=swap?other:k,nb=swap?k:other;
            if(!na||!nb)continue;
            var used=na*a+nb*b+(na+nb-1)*kerf;
            if(used>across+1e-7)continue;
            var n=na*nA+nb*nB;
            if(!best||n>best.count||(n===best.count&&na+nb<best.na+best.nb))best={kind:'mixed',vertical:vertical,na:na,nb:nb,nA:nA,nB:nB,a:a,b:b,used:used,count:n,spare:Math.max(0,across-used),tailA:Math.max(0,along-(nA*b+(nA-1)*kerf)),tailB:Math.max(0,along-(nB*a+(nB-1)*kerf)),eff:100*n*cw*ch/(sw*sh),waste:sw*sh-n*cw*ch,limited:limited};
        }
        return best;
    }
    function cutLabel(c){return c.kind==='mixed'?(c.vertical?'GHÉP DẢI DỌC 0° + 90°':'GHÉP DẢI NGANG 0° + 90°'):(c.rot?'LƯỚI 90°':'LƯỚI 0°');}
    // Bottom gripper; top tail. Keep horizontal center, and use the closest
    // possible vertical center allowed by the actual minimum margins.
    function printMargins(o){
        var outer=Math.max(0.125,o.crop?o.offset+o.mark+0.075:0,o.bleed?bleedAmount(o):0);
        var borrow=Math.min(Math.max(0,o.paperBorrow||0),o.paperGrip);
        var side=outer+o.paperSide,top=outer+o.paperTail,bot=outer+o.paperGrip-borrow;
        if(o.wave&&o.material!==2){
            var sx=o.waveMargin+0.125+o.waveDiffX/2,sy=o.waveMargin+0.125+o.waveDiffY/2;
            side=Math.max(side,sx);top=Math.max(top,sy);bot=Math.max(bot,sy);
        }else if(o.material===2){
            var safe=o.waveMargin+0.125;
            side=Math.max(side,safe);top=Math.max(top,safe);bot=Math.max(bot,safe);
        }
        return {outer:outer,side:side,top:top,bottom:bot,borrow:borrow};
    }
    function printPlan(o,p){
        var m=printMargins(o),outer=m.outer;
        var w=Math.ceil(p.w+2*m.side),h=Math.ceil(p.h+m.top+m.bottom);
        var round=o.paperRound,cw=o._sheetW??(o.paperCutW>0?o.paperCutW:Math.ceil(w/round)*round),ch=o._sheetH??(o.paperCutH>0?o.paperCutH:Math.ceil(h/round)*round);
        if(o.material===2)return stockPlan(w,h,cw,ch,outer,o.waveStock,o.waveTrim,o.waveKerf,o.waveDir!==1,o.waveDir!==0,o.waveDir===2,o.count);
        return stockPlan(w,h,cw,ch,outer,o.paperStock,o.paperTrim,o.paperKerf,true,o.paperRotate,o.paperMixed,o.count,o.paperTrimY>=0?o.paperTrimY:o.paperTrim);
    }
    // Evaluate each material separately. A forced 90-degree direction is not mixed.
    function stockPlan(w,h,cw,ch,outer,raw,trim,kerf,allow0,allow90,mixed,bats,trimY=trim){
        var invalid=!(cw>=w&&ch>=h&&cw>0&&ch>0&&isFinite(cw*ch)),stock=parseStock(raw),fits=[],all=[],limited=false;
        if(!invalid)for(var i=0;i<stock.length;i++){
            var a=stock[i],normal=cutGrid(a.w,a.h,cw,ch,trim,kerf,false,trimY),rot=cutGrid(a.w,a.h,cw,ch,trim,kerf,true,trimY);
            var best=!allow0||(allow90&&rot.count>normal.count)?rot:normal, mv=null,mh=null;
            if(allow0&&allow90&&mixed){
                mv=stripCut(a.w,a.h,cw,ch,trim,kerf,true,trimY);mh=stripCut(a.w,a.h,cw,ch,trim,kerf,false,trimY);
                if((mv&&mv.limited)||(mh&&mh.limited))limited=true;
                if(mv&&mv.count>best.count)best=mv;
                if(mh&&mh.count>best.count)best=mh;
            }
            var q={w:a.w,h:a.h,area:a.w*a.h,normal:normal,rot:rot,mv:mv,mh:mh,cut:best,count:best.count,eff:best.eff,per:best.count?a.w*a.h/best.count:Infinity};
            all.push(q);if(best.count>0)fits.push(q);
        }
        // Minimize raw mother-sheet area consumed per print sheet (same yield per print sheet).
        fits.sort(function(a,b){return a.per-b.per||b.count-a.count||a.area-b.area;});
        return {w:w,h:h,cw:cw,ch:ch,outer:outer,invalid:invalid,best:fits.length?fits[0]:null,fits:fits,all:all,allow0:allow0,rotate:allow90,mixed:mixed,bats:bats,trim:trim,trimY:trimY,kerf:kerf,limited:limited};
    }
    function paperPlan(o,p){
        var main=printPlan(o,p);
        var m=printMargins(o),borrow=m.borrow,free=main.ch-p.h;
        main.borrow=borrow;main.grip=o.paperGrip;
        // Preserve exact vertical centering whenever both minimum margins fit.
        main.bottomMargin=Math.max(m.bottom,Math.min(free-m.top,free/2));
        main.topMargin=free-main.bottomMargin;
        main.edgeMargin=main.bottomMargin;
        main.shiftY=(main.bottomMargin-main.topMargin)/2;
        main.gripInside=Math.max(0,o.paperGrip-main.bottomMargin);
        main.gripMarkRisk=!!o.crop&&main.bottomMargin-(o.offset+o.mark+0.075)<o.paperGrip-1e-7;
        main.gripOutside=Math.max(0,main.bottomMargin);
        if(main.bottomMargin<m.bottom-1e-7||main.topMargin<m.top-1e-7)main.invalid=true;
        if(borrow>0){var original={};for(var bk in o)if(o.hasOwnProperty(bk))original[bk]=o[bk];original.paperBorrow=0;var standard=printPlan(original,p);main.savedH=Math.max(0,standard.h-main.h);}

        main.isFacing=!!o.wave&&o.material!==2;main.piecesPerProduct=piecesPerProduct(o);main.wave=null;main.material=o.material;main.direction=o.waveDir;main.gsm=o.material===2?o.waveGsm:o.gsm;main.flute=o.flute;
        if(main.isFacing){
            var cw=Math.round((main.cw-o.waveDiffX)*1000)/1000,ch=Math.round((main.ch-o.waveDiffY)*1000)/1000;
            var minW=p.w+2*o.waveMargin+0.25,minH=p.h+2*o.waveMargin+0.25;
            // Mother flute runs along its second dimension. 0 preserves this on
            // the print sheet's second dimension; 90 maps it to the first.
            main.wave=stockPlan(minW,minH,cw,ch,0,o.waveStock,o.waveTrim,o.waveKerf,o.waveDir!==1,o.waveDir!==0,o.waveDir===2,o.count);
            main.wave.piecesPerProduct=piecesPerProduct(o);main.wave.direction=o.waveDir;main.wave.gsm=o.waveGsm;main.wave.flute=o.flute;main.wave.diffX=o.waveDiffX;main.wave.diffY=o.waveDiffY;main.wave.margin=o.waveMargin;
            main.wave.invalid=main.wave.invalid||main.invalid;
        }
        if(o._sheetMain)main.best=o._sheetMain;
        if(main.wave&&o._sheetWave)main.wave.best=o._sheetWave;
        return main;
    }
    function materialTitle(p){return PaperCatalog.label(p.material,p.gsm,p.flute,p.isFacing).toUpperCase();}
    function gripSummary(p){return 'NHÍP DƯỚI '+fmt(p.grip)+' mm | Lề dưới tới TP '+fmt(p.bottomMargin)+' mm | Lề trên '+fmt(p.topMargin)+' mm'+(p.borrow>0?' | Cho mượn ≤ '+fmt(p.borrow)+' mm | Nhíp vào TP '+fmt(p.gripInside)+' mm':'')+(p.gripMarkRisk?' | Kiểm tra ốc dưới trong vùng nhíp':'');}
    function materialSummary(p){
        return (materialTitle(p)+': ')+fmt(p.cw)+' × '+fmt(p.ch)+' mm'+(p.best?' | '+(p.best.source==='roll'?'CUỘN '+p.best.w+' · CHẶT '+p.best.h:'MẸ '+p.best.w+' × '+p.best.h)+' / '+p.best.count+' TỜ':' | CHƯA CÓ KHỔ VỪA')+(p.borrow>0?' | MƯỢN NHÍP ≤ '+fmt(p.borrow)+' mm':'');
    }
    function waveSummary(p){
        if(!p.wave)return '';
        var a=p.wave;return 'SÓNG: '+fmt(a.cw)+' × '+fmt(a.ch)+' mm'+(a.invalid?' | KHÔNG ĐỦ PHỦ KHUÔN':a.best?' | MẸ '+a.best.w+' × '+a.best.h+' / '+a.best.count+' TỜ':' | CHƯA CÓ KHỔ VỪA');
    }
    function waveReport(p){
        if(!p.wave)return p.material===2?'Carton sóng trực tiếp, không bồi.':'Không bồi sóng: chỉ tính '+materialTitle(p)+'.';
        var a=p.wave,t=waveSummary(p)+'\nChênh giấy in - sóng (tổng): '+fmt(a.diffX)+' × '+fmt(a.diffY)+' mm\nDư sóng tối thiểu mỗi cạnh (sóng căn giữa tờ bồi): '+fmt(a.margin)+' mm\n';
        t+='Giả định chiều sóng song song chiều thứ hai của khổ mẹ. Hướng trên tờ: '+(a.direction===0?'dọc':a.direction===1?'ngang':'không khóa')+'\n';
        if(a.invalid)return t+'Tăng khổ giấy in hoặc giảm độ chênh; sóng phải phủ đủ khuôn và lề an toàn.';
        t+=paperReport(a,true);
        if(p.best&&a.best)t+='\nTổng diện tích mẹ hai vật liệu/bát: '+fmt((p.best.per+a.best.per)/p.bats/100)+' cm² (không phải chi phí).';
        return t;
    }
    function paperReport(p,isWave){
        var unit=p.piecesPerProduct===2?'mảnh':'bát',t=(isWave?'Sóng tối thiểu (gồm lề và nét dao): ':'Khổ tối thiểu (nhíp dưới, ốc / bleed, lề và bồi nếu có): ')+fmt(p.w)+' × '+fmt(p.h)+' mm\n'+(isWave?'Tờ sóng cần xả: ':materialTitle(p)+' cần xả: ')+fmt(p.cw)+' × '+fmt(p.ch)+' mm\n';
        if(!isWave)t+=gripSummary(p)+'\n';
        if(!isWave&&p.borrow>0)t+='Giảm khổ tối thiểu theo chiều nhíp: '+fmt(p.savedH)+' mm; vẫn giữ lề đuôi, ốc/bleed và độ phủ sóng. Kiểm tra vùng kẹp máy và nội dung in trước khi sản xuất.\n';
        if(p.material===2)t+='Chiều sóng trên tờ: '+(p.direction===0?'dọc':p.direction===1?'ngang':'không khóa')+' (chiều sóng mẹ theo số thứ hai).\n';
        if(p.invalid)return t+'Khổ tờ in nhập tay nhỏ hơn khổ tối thiểu. Tăng kích thước.';
        if(!p.best)t+='Không có khổ mẹ nào cắt vừa. Kiểm tra khổ, lề xả và hướng giấy.\n';
        else {
            var best=p.best;
            t+='ĐỀ XUẤT: '+best.w+' × '+best.h+' mm | '+cutLabel(best.cut)+'\n'+best.count+' tờ in = '+best.count*p.bats+' '+unit+'/khổ mẹ | sử dụng '+fmt(best.eff)+'% | hao '+fmt(100-best.eff)+'%\n';
            t+='Giấy mẹ tiêu hao / '+unit+': '+fmt(best.per/p.bats/100)+' cm² | giấy dư: '+fmt(best.cut.waste/100)+' cm²/khổ mẹ\n';
        }
        t+='Xén '+fmt(p.trim)+' mm/cạnh | khe xả '+fmt(p.kerf)+' mm\n';
        function detail(g){
            if(!g)return '';
            if(g.kind==='grid')return cutLabel(g)+': '+g.nx+' cột × '+g.ny+' hàng = '+g.count+' tờ'+(g.count?' | dư ngang '+fmt(g.spareW)+' / dọc '+fmt(g.spareH)+' mm':'')+'\n';
            return cutLabel(g)+': '+g.count+' tờ\n  '+g.na+' dải '+fmt(g.a)+' mm (0°), '+g.nA+' tờ/dải; '+g.nb+' dải '+fmt(g.b)+' mm (90°), '+g.nB+' tờ/dải.\n  Dư '+(g.vertical?'ngang':'dọc')+' '+fmt(g.spare)+' mm; dư cuối dải 0°/90°: '+fmt(g.tailA)+' / '+fmt(g.tailB)+' mm.\n';
        }
        for(var i=0;i<p.fits.length;i++){
            var f=p.fits[i];t+='\n'+(i+1)+'. KHỔ MẸ '+f.w+' × '+f.h+' mm'+(i===0?' (ĐỀ XUẤT)':'')+'\n';
            t+=detail(f.cut)+'Sử dụng '+fmt(f.eff)+'% | hao '+fmt(100-f.eff)+'% | '+f.count*p.bats+' '+unit+' | dư '+fmt(f.cut.waste/100)+' cm²\n';
            t+='So sánh: '+(p.allow0?'0° '+f.normal.count+' tờ':'0° khóa')+(p.rotate?' | 90° '+f.rot.count+' tờ':' | 90° khóa')+(f.mv?' | dải dọc '+f.mv.count:'')+(f.mh?' | dải ngang '+f.mh.count:'')+'\n';
        }
        var no=[];for(var j=0;j<p.all.length;j++)if(!p.all[j].count)no.push(p.all[j].w+' × '+p.all[j].h);
        if(no.length)t+='\nKhông vừa: '+no.join('; ')+' mm\n';
        if(p.limited)t+='\nCảnh báo: giới hạn 5000 dải khi thử khổ bất thường.\n';
        return t;
    }
    function optimizeGrid(o){
        var best=null;
        // Keep the requested number of blanks and current nesting mode; try factor pairs.
        // If rotation is locked, retain the chosen die direction too.
        var cells=gluePair(o)?o.count/2:o.count;
        for(var r=1;r<=cells;r++){
            if(cells%r)continue;
            for(var t=0;t<(o.paperRotate?2:1);t++){
                var q={},k;for(k in o)if(o.hasOwnProperty(k))q[k]=o[k];
                q.custom=!(q.mode==='glue'&&q.gdNest&&q.count===1);q.rows=r;q.cols=cells/r;q.turn=(o.turn+t)%4;
                if(exactBleed(q)&&FluteMark.active(q)&&o.waveDir===o.turn%2)q.waveDir=q.turn%2;
                var l=layoutPlan(q);
                if(!l.validGap)continue;
                var p=paperPlan(q,l);if(!p.best||(p.wave&&(p.wave.invalid||!p.wave.best)))continue;
                var per=(p.best.per+(p.wave?p.wave.best.per:0))/q.count;
                if(!best||per<best.per-1e-7||(Math.abs(per-best.per)<1e-7&&p.best.eff>best.paper.best.eff+1e-7))best={options:q,layout:l,paper:p,per:per};
            }
        }
        return best;
    }

// Standalone rectangular finished-blank calculator. No geometry or document changes.
function optimizeFinished(o,fw,fh,maxBats,exact,maxW,maxH){
    var best=null, byCount=[], n,r,turn,q,k,l,p,per, candidate;
    for(n=exact?maxBats:1;n<=maxBats;n++){
        var local=null;
        for(r=1;r<=n;r++){
            if(n%r)continue;
            for(turn=0;turn<(o.paperRotate?2:1);turn++){
                q={};for(k in o)if(o.hasOwnProperty(k))q[k]=o[k];q.count=n;
                var pw=turn?fh:fw,ph=turn?fw:fh,cols=n/r;
                l={rows:r,cols:cols,w:cols*pw+(cols-1)*o.gapX,h:r*ph+(r-1)*o.gapY,turn:turn};
                p=paperPlan(q,l);
                if((maxW>0&&p.cw>maxW)||(maxH>0&&p.ch>maxH)||!p.best||(p.wave&&(p.wave.invalid||!p.wave.best)))continue;
                per=(p.best.per+(p.wave?p.wave.best.per:0))/n;
                candidate={layout:l,paper:p,count:n,per:per};
                if(betterFinished(candidate,local))local=candidate;
            }
        }
        if(local){byCount.push(local);if(betterFinished(local,best))best=local;}
    }
    byCount.sort(function(a,b){return a.per-b.per||b.count-a.count;});
    return {best:best,alternatives:byCount};
}
function betterFinished(a,b){
    if(!b||a.per<b.per-1e-7)return true;
    if(Math.abs(a.per-b.per)>1e-7)return false;
    if(a.count!==b.count)return a.count>b.count;
    var aa=a.paper.cw*a.paper.ch,bb=b.paper.cw*b.paper.ch;
    if(Math.abs(aa-bb)>1e-7)return aa<bb;
    return a.paper.best.eff>b.paper.best.eff+1e-7;
}
function finishedReport(result,fw,fh){
    var b=result.best;if(!b)return 'Không tìm được phương án phù hợp. Kiểm tra danh sách khổ mẹ, giới hạn máy, lề và chiều sóng.';
    var l=b.layout,p=b.paper,t='THÀNH PHẨM PHẲNG: '+fmt(fw)+' × '+fmt(fh)+' mm\n';
    t+=(p.wave?'CÓ BỒI SÓNG':p.material===2?'CARTON SÓNG TRỰC TIẾP':'KHÔNG BỒI SÓNG')+' | '+b.count+' bát | '+l.rows+' hàng × '+l.cols+' cột | xoay '+(l.turn*90)+'°\n';
    t+='Khổ dàn thành phẩm: '+fmt(l.w)+' × '+fmt(l.h)+' mm\n'+materialSummary(p)+'\n';
    if(p.wave)t+=waveSummary(p)+'\n';
    t+='Tiêu hao '+(p.wave?'tổng hai vật liệu':'giấy mẹ')+'/bát: '+fmt(b.per/100)+' cm²\n';
    t+='\nSO SÁNH CÁC PHƯƠNG ÁN (tốt nhất theo từng số bát)\n';
    for(var i=0;i<result.alternatives.length;i++){
        var a=result.alternatives[i],ap=a.paper,al=a.layout;
        t+=(i+1)+'. '+a.count+' bát | '+al.rows+' × '+al.cols+' | '+(al.turn*90)+'° | tờ '+fmt(ap.cw)+' × '+fmt(ap.ch)+' | mẹ '+ap.best.w+' × '+ap.best.h+' / '+ap.best.count+' tờ | hao '+fmt(100-ap.best.eff)+'%';
        if(ap.wave)t+=' | sóng '+fmt(ap.wave.cw)+' × '+fmt(ap.wave.ch)+' | mẹ '+ap.wave.best.w+' × '+ap.wave.best.h+' / '+ap.wave.best.count+' tờ | hao '+fmt(100-ap.wave.best.eff)+'%';
        t+=' | '+fmt(a.per/100)+' cm²/bát\n';
    }
    t+='\nCHI TIẾT XẢ GIẤY ĐỀ XUẤT\n'+paperReport(p);
    if(p.wave)t+='\nCHI TIẾT XẢ SÓNG\n'+waveReport(p);
    return t;
}

return {layoutPlan,transformedPath,layoutNotes,paperPlan,optimizeGrid,optimizeFinished,finishedReport,paperReport,waveReport,parseStock,cutLabel};})();
const DayPlan=(()=>{
const PT=72/25.4, size=BhsTemplates.size, bottom=BhsTemplates.bottom;
function number(s){return Number(String(s).trim().replace(',','.'))}
function fmt(n){return String(Math.round(n*1000)/1000)}
    function measurementAxes(o){
        var s=size(o), xs=[0,o.W-o.C,o.W-o.C+o.L,2*o.W-o.C+o.L,2*o.W-o.C+2*o.L,s.w];
        // Reference the full-height lid-bearing panels, not the shortened dust/front panels.
        var ys=[0,s.D,s.D+o.H,s.D+o.H+o.W,s.h];
        if(o.two)ys.push(s.D+s.sep-o.W,s.D+s.sep,s.D+s.sep+o.H);
        function sorted(a,max){
            var out=[],i;for(i=0;i<a.length;i++)if(o.rotate180)a[i]=max-a[i];
            a.sort(function(a,b){return a-b;});
            for(i=0;i<a.length;i++)if(!out.length||Math.abs(a[i]-out[out.length-1])>1e-7)out.push(a[i]);
            return out;
        }
        return {xs:sorted(xs,s.w),ys:sorted(ys,s.h)};
    }
    function validGrid(r,c,pair){return isFinite(r)&&isFinite(c)&&r>=1&&c>=1&&r===Math.floor(r)&&c===Math.floor(c)&&r*c*(pair?2:1)<=1000;}
    function gridShape(o){
        if(o.customGrid)return {rows:o.gridRows,cols:o.gridCols};
        if(o.count===8)return {rows:2,cols:2};
        if(o.count===10||o.count===12)return {rows:2,cols:3};
        return {rows:1,cols:o.two?o.count/2:1};
    }
    function layoutPlan(o){
        var base=size(o), turn=o.layoutMode===1?1:2;
        if(!o.rotate180)turn=(turn+2)%4;
        var pw=turn%2?base.h:base.w, ph=turn%2?base.w:base.h;
        var batsPerCopy=o.two?2:1, g=gridShape(o), cols=g.cols, rows=g.rows;
        return {base:base,turn:turn,pw:pw,ph:ph,batsPerCopy:batsPerCopy,copies:o.count/batsPerCopy,cols:cols,rows:rows,validGap:(cols===1||pw+o.pairGap>0)&&(rows===1||ph+o.rowGap>0)&&(!o.two||(base.sep>0&&base.sep+base.D>=Math.max(base.lid,base.dust))),w:cols*pw+(cols-1)*o.pairGap,h:rows*ph+(rows-1)*o.rowGap};
    }
    function parseStock(raw){
        var a=String(raw).split(/[;\r\n]+/),out=[],seen={};
        for(var i=0;i<a.length;i++){
            var m=a[i].match(/^\s*(\d+(?:[.,]\d+)?)\s*[xX×*]\s*(\d+(?:[.,]\d+)?)\s*$/);
            if(!m)continue;
            var w=number(m[1]),h=number(m[2]);if(!(w>0&&h>0&&isFinite(w*h)))continue;
            var key=w+'x'+h;if(seen[key])continue;seen[key]=true;out.push({w:w,h:h});
        }return out;
    }
    // V29: compare uniform grids and two-stage guillotine strip layouts.
    // A strip is cut across the trimmed mother sheet, then cross-cut into sheets.
    // Kerf is reserved between adjacent strips and between adjacent sheets.
    function cutGrid(sw,sh,cw,ch,trim,kerf,rot,trimY=trim){
        var aw=sw-2*trim,ah=sh-2*trimY,x=rot?ch:cw,y=rot?cw:ch;
        var nx=fitCount(aw,x,kerf),ny=fitCount(ah,y,kerf);
        var count=nx*ny,usedW=count?nx*x+(nx-1)*kerf:0,usedH=count?ny*y+(ny-1)*kerf:0;
        return {kind:'grid',nx:nx,ny:ny,count:count,rot:rot,x:x,y:y,usedW:usedW,usedH:usedH,spareW:Math.max(0,aw-usedW),spareH:Math.max(0,ah-usedH),eff:100*count*cw*ch/(sw*sh),waste:sw*sh-count*cw*ch};
    }
    function fitCount(span,piece,kerf){
        if(!(span>=0&&piece>0&&kerf>=0))return 0;
        return Math.max(0,Math.floor((span+kerf+1e-8)/(piece+kerf)));
    }
    function stripCut(sw,sh,cw,ch,trim,kerf,vertical,trimY=trim){
        var aw=sw-2*trim,ah=sh-2*trimY;
        // Across is the width of the strip; along is its cross-cut direction.
        var across=vertical?aw:ah,along=vertical?ah:aw;
        var a=vertical?cw:ch,b=vertical?ch:cw, nA=fitCount(along,b,kerf),nB=fitCount(along,a,kerf);
        var maxA=fitCount(across,a,kerf),maxB=fitCount(across,b,kerf),best=null,limited=false;
        if(!nA||!nB||!maxA||!maxB||cw===ch)return null;
        // Enumerate the orientation with fewer strips, fill the remainder with the other.
        var swap=maxB<maxA, limit=swap?maxB:maxA, testMax=Math.min(limit,5000);
        limited=limit>testMax;
        for(var k=0;k<=testMax;k++){
            var first=swap?b:a,second=swap?a:b;
            var rem=across-k*(first+kerf);
            var other=fitCount(rem,second,kerf),na=swap?other:k,nb=swap?k:other;
            if(!na||!nb)continue;
            var used=na*a+nb*b+(na+nb-1)*kerf;
            if(used>across+1e-7)continue;
            var n=na*nA+nb*nB;
            if(!best||n>best.count||(n===best.count&&na+nb<best.na+best.nb))best={kind:'mixed',vertical:vertical,na:na,nb:nb,nA:nA,nB:nB,a:a,b:b,used:used,count:n,spare:Math.max(0,across-used),tailA:Math.max(0,along-(nA*b+(nA-1)*kerf)),tailB:Math.max(0,along-(nB*a+(nB-1)*kerf)),eff:100*n*cw*ch/(sw*sh),waste:sw*sh-n*cw*ch,limited:limited};
        }
        return best;
    }
    function cutLabel(c){return c.kind==='mixed'?(c.vertical?'GHÉP DẢI DỌC 0° + 90°':'GHÉP DẢI NGANG 0° + 90°'):(c.rot?'LƯỚI 90°':'LƯỚI 0°');}
    // Bottom gripper; top tail. Keep horizontal center, and use the closest
    // possible vertical center allowed by the actual minimum margins.
    function printMargins(o){
        var outer=Math.max(0.125,o.crop?o.offset+o.mark+0.125/PT:0,o.bleed?2:0);
        var borrow=Math.min(Math.max(0,o.paperBorrow||0),o.paperGrip);
        var side=outer+o.paperSide,top=outer+o.paperTail,bot=outer+o.paperGrip-borrow;
        if(o.wave&&o.material!==2){
            var sx=o.waveMargin+0.125+o.waveDiffX/2,sy=o.waveMargin+0.125+o.waveDiffY/2;
            side=Math.max(side,sx);top=Math.max(top,sy);bot=Math.max(bot,sy);
        }else if(o.material===2){
            var safe=o.waveMargin+0.125;
            side=Math.max(side,safe);top=Math.max(top,safe);bot=Math.max(bot,safe);
        }
        return {outer:outer,side:side,top:top,bottom:bot,borrow:borrow};
    }
    function printPlan(o,p){
        var m=printMargins(o),outer=m.outer;
        var w=Math.ceil(p.w+2*m.side),h=Math.ceil(p.h+m.top+m.bottom);
        var round=o.paperRound,cw=o._sheetW??(Math.ceil(w/round)*round),ch=o._sheetH??(Math.ceil(h/round)*round);
        if(o.material===2)return stockPlan(w,h,cw,ch,outer,o.waveStock,o.waveTrim,o.waveKerf,o.waveDir!==1,o.waveDir!==0,o.waveDir===2,o.count);
        return stockPlan(w,h,cw,ch,outer,o.paperStock,o.paperTrim,o.paperKerf,true,o.paperRotate,o.paperMixed,o.count,o.paperTrimY>=0?o.paperTrimY:o.paperTrim);
    }
    // Evaluate each material separately. A forced 90-degree direction is not mixed.
    function stockPlan(w,h,cw,ch,outer,raw,trim,kerf,allow0,allow90,mixed,bats,trimY=trim){
        var invalid=!(cw>=w&&ch>=h&&cw>0&&ch>0&&isFinite(cw*ch)),stock=parseStock(raw),fits=[],all=[],limited=false;
        if(!invalid)for(var i=0;i<stock.length;i++){
            var a=stock[i],normal=cutGrid(a.w,a.h,cw,ch,trim,kerf,false,trimY),rot=cutGrid(a.w,a.h,cw,ch,trim,kerf,true,trimY);
            var best=!allow0||(allow90&&rot.count>normal.count)?rot:normal, mv=null,mh=null;
            if(allow0&&allow90&&mixed){
                mv=stripCut(a.w,a.h,cw,ch,trim,kerf,true,trimY);mh=stripCut(a.w,a.h,cw,ch,trim,kerf,false,trimY);
                if((mv&&mv.limited)||(mh&&mh.limited))limited=true;
                if(mv&&mv.count>best.count)best=mv;
                if(mh&&mh.count>best.count)best=mh;
            }
            var q={w:a.w,h:a.h,area:a.w*a.h,normal:normal,rot:rot,mv:mv,mh:mh,cut:best,count:best.count,eff:best.eff,per:best.count?a.w*a.h/best.count:Infinity};
            all.push(q);if(best.count>0)fits.push(q);
        }
        // Minimize raw mother-sheet area consumed per print sheet (same yield per print sheet).
        fits.sort(function(a,b){return a.per-b.per||b.count-a.count||a.area-b.area;});
        return {w:w,h:h,cw:cw,ch:ch,outer:outer,invalid:invalid,best:fits.length?fits[0]:null,fits:fits,all:all,allow0:allow0,rotate:allow90,mixed:mixed,bats:bats,trim:trim,trimY:trimY,kerf:kerf,limited:limited};
    }
    function paperPlan(o,p){
        var main=printPlan(o,p);
        var m=printMargins(o),borrow=m.borrow,free=main.ch-p.h;
        main.borrow=borrow;main.grip=o.paperGrip;
        // Preserve exact vertical centering whenever both minimum margins fit.
        main.bottomMargin=Math.max(m.bottom,Math.min(free-m.top,free/2));
        main.topMargin=free-main.bottomMargin;
        main.edgeMargin=main.bottomMargin;
        main.shiftY=(main.bottomMargin-main.topMargin)/2;
        main.gripInside=Math.max(0,o.paperGrip-main.bottomMargin);
        main.gripMarkRisk=!!o.crop&&main.bottomMargin-(o.offset+o.mark+0.125/PT)<o.paperGrip-1e-7;
        main.gripOutside=Math.max(0,main.bottomMargin);
        if(main.bottomMargin<m.bottom-1e-7||main.topMargin<m.top-1e-7)main.invalid=true;
        if(borrow>0){var original={};for(var bk in o)if(o.hasOwnProperty(bk))original[bk]=o[bk];original.paperBorrow=0;var standard=printPlan(original,p);main.savedH=Math.max(0,standard.h-main.h);}

        main.isFacing=!!o.wave&&o.material!==2;main.wave=null;main.material=o.material;main.direction=o.waveDir;main.gsm=o.material===2?o.waveGsm:o.gsm;main.flute=o.flute;
        if(main.isFacing){
            var cw=Math.round((main.cw-o.waveDiffX)*1000)/1000,ch=Math.round((main.ch-o.waveDiffY)*1000)/1000;
            var minW=p.w+2*o.waveMargin+0.25,minH=p.h+2*o.waveMargin+0.25;
            // Mother flute runs along its second dimension. 0 preserves this on
            // the print sheet's second dimension; 90 maps it to the first.
            main.wave=stockPlan(minW,minH,cw,ch,0,o.waveStock,o.waveTrim,o.waveKerf,o.waveDir!==1,o.waveDir!==0,o.waveDir===2,o.count);
            main.wave.direction=o.waveDir;main.wave.gsm=o.waveGsm;main.wave.flute=o.flute;main.wave.diffX=o.waveDiffX;main.wave.diffY=o.waveDiffY;main.wave.margin=o.waveMargin;
            main.wave.invalid=main.wave.invalid||main.invalid;
        }
        if(o._sheetMain)main.best=o._sheetMain;
        if(main.wave&&o._sheetWave)main.wave.best=o._sheetWave;
        return main;
    }
    function materialTitle(p){return PaperCatalog.label(p.material,p.gsm,p.flute,p.isFacing).toUpperCase();}
    function gripSummary(p){return 'NHÍP DƯỚI '+fmt(p.grip)+' mm | Lề dưới tới TP '+fmt(p.bottomMargin)+' mm | Lề trên '+fmt(p.topMargin)+' mm'+(p.borrow>0?' | Cho mượn ≤ '+fmt(p.borrow)+' mm | Nhíp vào TP '+fmt(p.gripInside)+' mm':'')+(p.gripMarkRisk?' | Kiểm tra ốc dưới trong vùng nhíp':'');}
    function materialSummary(p){
        return (materialTitle(p)+': ')+fmt(p.cw)+' × '+fmt(p.ch)+' mm'+(p.best?' | '+(p.best.source==='roll'?'CUỘN '+p.best.w+' · CHẶT '+p.best.h:'MẸ '+p.best.w+' × '+p.best.h)+' / '+p.best.count+' TỜ':' | CHƯA CÓ KHỔ VỪA')+(p.borrow>0?' | MƯỢN NHÍP ≤ '+fmt(p.borrow)+' mm':'');
    }
    function waveSummary(p){
        if(!p.wave)return '';
        var a=p.wave;return 'SÓNG: '+fmt(a.cw)+' × '+fmt(a.ch)+' mm'+(a.invalid?' | KHÔNG ĐỦ PHỦ KHUÔN':a.best?' | MẸ '+a.best.w+' × '+a.best.h+' / '+a.best.count+' TỜ':' | CHƯA CÓ KHỔ VỪA');
    }
    function waveReport(p){
        if(!p.wave)return p.material===2?'Carton sóng trực tiếp, không bồi.':'Không bồi sóng: chỉ tính '+materialTitle(p)+'.';
        var a=p.wave,t=waveSummary(p)+'\nChênh giấy in - sóng (tổng): '+fmt(a.diffX)+' × '+fmt(a.diffY)+' mm\nDư sóng tối thiểu mỗi cạnh (sóng căn giữa tờ bồi): '+fmt(a.margin)+' mm\n';
        t+='Giả định chiều sóng song song chiều thứ hai của khổ mẹ. Hướng trên tờ: '+(a.direction===0?'dọc':a.direction===1?'ngang':'không khóa')+'\n';
        if(a.invalid)return t+'Tăng khổ giấy in hoặc giảm độ chênh; sóng phải phủ đủ khuôn và lề an toàn.';
        t+=paperReport(a,true);
        if(p.best&&a.best)t+='\nTổng diện tích mẹ hai vật liệu/bát: '+fmt((p.best.per+a.best.per)/p.bats/100)+' cm² (không phải chi phí).';
        return t;
    }
    function paperReport(p,isWave){
        var t=(isWave?'Sóng tối thiểu (gồm lề và nét dao): ':'Khổ tối thiểu (nhíp dưới, ốc / bleed, lề và bồi nếu có): ')+fmt(p.w)+' × '+fmt(p.h)+' mm\n'+(isWave?'Tờ sóng cần xả: ':materialTitle(p)+' cần xả: ')+fmt(p.cw)+' × '+fmt(p.ch)+' mm\n';
        if(!isWave)t+=gripSummary(p)+'\n';
        if(!isWave&&p.borrow>0)t+='Giảm khổ tối thiểu theo chiều nhíp: '+fmt(p.savedH)+' mm; vẫn giữ lề đuôi, ốc/bleed và độ phủ sóng. Kiểm tra vùng kẹp máy và nội dung in trước khi sản xuất.\n';
        if(p.material===2)t+='Chiều sóng trên tờ: '+(p.direction===0?'dọc':p.direction===1?'ngang':'không khóa')+' (chiều sóng mẹ theo số thứ hai).\n';
        if(p.invalid)return t+'Khổ xả nhỏ hơn khổ tối thiểu.';
        if(!p.best)t+='Không có khổ mẹ nào cắt vừa. Kiểm tra khổ, lề xả và hướng giấy.\n';
        else {
            var best=p.best;
            t+='ĐỀ XUẤT: '+best.w+' × '+best.h+' mm | '+cutLabel(best.cut)+'\n'+best.count+' tờ in = '+best.count*p.bats+' bát/khổ mẹ | sử dụng '+fmt(best.eff)+'% | hao '+fmt(100-best.eff)+'%\n';
            t+='Giấy mẹ tiêu hao / bát: '+fmt(best.per/p.bats/100)+' cm² | giấy dư: '+fmt(best.cut.waste/100)+' cm²/khổ mẹ\n';
        }
        t+='Xén '+fmt(p.trim)+' mm/cạnh | khe xả '+fmt(p.kerf)+' mm\n';
        function detail(g){
            if(!g)return '';
            if(g.kind==='grid')return cutLabel(g)+': '+g.nx+' cột × '+g.ny+' hàng = '+g.count+' tờ'+(g.count?' | dư ngang '+fmt(g.spareW)+' / dọc '+fmt(g.spareH)+' mm':'')+'\n';
            return cutLabel(g)+': '+g.count+' tờ\n  '+g.na+' dải '+fmt(g.a)+' mm (0°), '+g.nA+' tờ/dải; '+g.nb+' dải '+fmt(g.b)+' mm (90°), '+g.nB+' tờ/dải.\n  Dư '+(g.vertical?'ngang':'dọc')+' '+fmt(g.spare)+' mm; dư cuối dải 0°/90°: '+fmt(g.tailA)+' / '+fmt(g.tailB)+' mm.\n';
        }
        for(var i=0;i<p.fits.length;i++){
            var f=p.fits[i];t+='\n'+(i+1)+'. KHỔ MẸ '+f.w+' × '+f.h+' mm'+(i===0?' (ĐỀ XUẤT)':'')+'\n';
            t+=detail(f.cut)+'Sử dụng '+fmt(f.eff)+'% | hao '+fmt(100-f.eff)+'% | '+f.count*p.bats+' bát | dư '+fmt(f.cut.waste/100)+' cm²\n';
            t+='So sánh: '+(p.allow0?'0° '+f.normal.count+' tờ':'0° khóa')+(p.rotate?' | 90° '+f.rot.count+' tờ':' | 90° khóa')+(f.mv?' | dải dọc '+f.mv.count:'')+(f.mh?' | dải ngang '+f.mh.count:'')+'\n';
        }
        var no=[];for(var j=0;j<p.all.length;j++)if(!p.all[j].count)no.push(p.all[j].w+' × '+p.all[j].h);
        if(no.length)t+='\nKhông vừa: '+no.join('; ')+' mm\n';
        if(p.limited)t+='\nCảnh báo: giới hạn 5000 dải khi thử khổ bất thường.\n';
        return t;
    }
    function cleanStock(v){return String(v).replace(/[\r\n]+/g,';').split('=').join('');}
    function compactReport(p){
        var t=(p.material!==undefined?materialTitle(p)+' | ':'')+'Khổ xả: '+fmt(p.cw)+' × '+fmt(p.ch)+' mm | tối thiểu '+fmt(p.w)+' × '+fmt(p.h)+' mm\n';
        if(p.grip!==undefined)t+=gripSummary(p)+'\n';
        if(p.invalid)return t+'Khổ xả không đủ phủ.';
        if(!p.best)return t+'Không có khổ mẹ phù hợp.';
        var f=p.best;return t+'Mẹ: '+f.w+' × '+f.h+' mm | '+f.count+' tờ | '+cutLabel(f.cut)+'\n'+(f.count*p.bats)+' bát/mẹ | hao xả '+fmt(100-f.eff)+'% | '+fmt(f.per/p.bats/100)+' cm²/bát';
    }
    function optimizeGrid(o){
        var best=null, copies=o.count/(o.two?2:1);
        // Also retain the current arrangement (including the partial last row of 10-up).
        function consider(q){var l=layoutPlan(q);if(!l.validGap)return;var p=paperPlan(q,l);if(!p.best||(p.wave&&(!p.wave.best||p.wave.invalid)))return;var per=(p.best.per+(p.wave?p.wave.best.per:0))/q.count;if(!best||per<best.per-1e-7)best={options:q,layout:l,paper:p,per:per};}
        consider(o);
        for(var r=1;r<=copies;r++){if(copies%r)continue;for(var t=0;t<2;t++){var q={},k;for(k in o)if(o.hasOwnProperty(k))q[k]=o[k];q.customGrid=true;q.gridPair=q.two;q.gridRows=r;q.gridCols=copies/r;q.layoutMode=t?3-o.layoutMode:o.layoutMode;consider(q);}}
        return best;
    }
function optimizeFinished(o,fw,fh,maxBats,exact,maxW,maxH){
    var best=null, byCount=[], n,r,turn,q,k,l,p,per, candidate;
    for(n=exact?maxBats:1;n<=maxBats;n++){
        var local=null;
        for(r=1;r<=n;r++){
            if(n%r)continue;
            for(turn=0;turn<(o.paperRotate?2:1);turn++){
                q={};for(k in o)if(o.hasOwnProperty(k))q[k]=o[k];q.count=n;
                var pw=turn?fh:fw,ph=turn?fw:fh,cols=n/r;
                l={rows:r,cols:cols,w:cols*pw+(cols-1)*o.gapX,h:r*ph+(r-1)*o.gapY,turn:turn};
                p=paperPlan(q,l);
                if((maxW>0&&p.cw>maxW)||(maxH>0&&p.ch>maxH)||!p.best||(p.wave&&(p.wave.invalid||!p.wave.best)))continue;
                per=(p.best.per+(p.wave?p.wave.best.per:0))/n;
                candidate={layout:l,paper:p,count:n,per:per};
                if(betterFinished(candidate,local))local=candidate;
            }
        }
        if(local){byCount.push(local);if(betterFinished(local,best))best=local;}
    }
    byCount.sort(function(a,b){return a.per-b.per||b.count-a.count;});
    return {best:best,alternatives:byCount};
}
function betterFinished(a,b){
    if(!b||a.per<b.per-1e-7)return true;
    if(Math.abs(a.per-b.per)>1e-7)return false;
    if(a.count!==b.count)return a.count>b.count;
    var aa=a.paper.cw*a.paper.ch,bb=b.paper.cw*b.paper.ch;
    if(Math.abs(aa-bb)>1e-7)return aa<bb;
    return a.paper.best.eff>b.paper.best.eff+1e-7;
}

    function layoutPoint(x,y,p,copy,o){
        var a,b,s=p.base;
        if(p.turn===0){a=x;b=y;}
        else if(p.turn===1){a=s.h-y;b=x;}
        else if(p.turn===2){a=s.w-x;b=s.h-y;}
        else {a=y;b=s.w-x;}
        var col=copy%p.cols, row=Math.floor(copy/p.cols);
        return [a+col*(p.pw+o.pairGap),b+row*(p.ph+o.rowGap)];
    }
    function layoutPaths(data,p,o){
        var out=[];
        for(var c=0;c<p.copies;c++)for(var i=0;i<data.length;i++){
            var item=data[i], ns=[];
            for(var j=0;j<item.nodes.length;j++){
                var n=item.nodes[j], a=[];
                for(var k=0;k<n.length;k+=2)a=a.concat(layoutPoint(n[k],n[k+1],p,c,o));
                ns.push(a);
            }
            out.push({type:item.type,nodes:ns,closed:item.closed,bat:(item.bat||0)+c*p.batsPerCopy});
        }
        return out;
    }
    function baseOptions(o){var b={},k;for(k in o)if(o.hasOwnProperty(k))b[k]=o[k];b.rotate180=false;return b;}
    function layoutAnnotations(o,p){
        var out=[], seen={}, xs=[],ys=[], b=baseOptions(o), eps=1e-7;
        function line(t,x1,y1,x2,y2){
            if(Math.abs(x1-x2)+Math.abs(y1-y2)<eps)return;
            var a=[Math.round(x1*100000),Math.round(y1*100000)].join(','), z=[Math.round(x2*100000),Math.round(y2*100000)].join(',');
            var key=t+'|'+(a<z?a+'|'+z:z+'|'+a);if(seen[key])return;seen[key]=true;
            out.push({type:t,nodes:[[x1,y1],[x2,y2]]});
        }
        function text(x,y,v,angle,sz){out.push({type:'TEXT',x:x,y:y,text:v,angle:angle,sz:o.dimSize});}
        function unique(a,max){a.push(0,max);a.sort(function(a,b){return a-b;});var z=[];for(var i=0;i<a.length;i++)if(a[i]>=-eps&&a[i]<=max+eps&&(!z.length||Math.abs(a[i]-z[z.length-1])>eps))z.push(a[i]);return z;}
        var ax=measurementAxes(b), v,c,i;
        for(c=0;c<p.copies;c++){
            for(i=0;i<ax.xs.length;i++){v=layoutPoint(ax.xs[i],0,p,c,o);if(p.turn%2)ys.push(v[1]);else xs.push(v[0]);}
            for(i=0;i<ax.ys.length;i++){v=layoutPoint(0,ax.ys[i],p,c,o);if(p.turn%2)xs.push(v[0]);else ys.push(v[1]);}
        }
        xs=unique(xs,p.w);ys=unique(ys,p.h);
        if(o.crop){
            // Only four exterior edges; no marks in inter-cell gaps.
            var m=o.offset+o.mark;
            for(i=0;i<xs.length;i++){
                line('CROP',xs[i],-m,xs[i],-o.offset);
                line('CROP',xs[i],p.h+o.offset,xs[i],p.h+m);
            }
            for(i=0;i<ys.length;i++){line('CROP',-m,ys[i],-o.offset,ys[i]);line('CROP',p.w+o.offset,ys[i],p.w+m,ys[i]);}
        }
        if(!o.dim)return out;
        var outer=Math.max(o.crop?o.offset+o.mark:0,o.bleed?2:0), start=-outer-(o.crop?0:1);
        var scale=Math.max(1,o.dimSize/8),y1=-outer-7*scale,y2=-outer-17*scale,x1=-outer-7*scale,x2=-outer-19*scale;
        // Short gaps receive a separate staggered row, so small values do not overprint labels.
        function hor(a,z,y,txt,detail){var tick=Math.min(1.3,(z-a)/3);line('DIM',a,y,z,y);line('DIM',a-tick,y+tick,a+tick,y-tick);line('DIM',z-tick,y+tick,z+tick,y-tick);if(detail&&z-a<12*scale){line('DIM',(a+z)/2,y,(a+z)/2,y-9*scale);text((a+z)/2,y-11*scale,txt,0,0.85);}else text((a+z)/2,y-3*scale,txt,0,1);}
        function ver(a,z,x,txt,detail){var tick=Math.min(1.3,(z-a)/3);line('DIM',x,a,x,z);line('DIM',x-tick,a+tick,x+tick,a-tick);line('DIM',x-tick,z+tick,x+tick,z-tick);if(detail&&z-a<12*scale){line('DIM',x,(a+z)/2,x-9*scale,(a+z)/2);text(x-11*scale,(a+z)/2,txt,90,0.85);}else text(x-3.4*scale,(a+z)/2,txt,90,1);}
        // Overall dimensions on a more distant row to leave room for short-gap labels.
        y2=-outer-24*scale;x2=-outer-26*scale;
        if(!(o.crop&&o.mark>0&&o.markDims)){
        for(i=0;i<xs.length;i++){line('DIM',xs[i],start,xs[i],(i===0||i===xs.length-1)?y2-2:y1-2);if(i)hor(xs[i-1],xs[i],y1,fmt(xs[i]-xs[i-1])+' mm',true);}
        hor(0,p.w,y2,fmt(p.w)+' mm',false);
        for(i=0;i<ys.length;i++){line('DIM',start,ys[i],(i===0||i===ys.length-1)?x2-2:x1-2,ys[i]);if(i)ver(ys[i-1],ys[i],x1,fmt(ys[i]-ys[i-1])+' mm',true);}
        ver(0,p.h,x2,fmt(p.h)+' mm',false);
        }
        text(p.w/2,-outer-35*scale,'HỘP: '+fmt(o.L)+' × '+fmt(o.W)+' × '+fmt(o.H)+' mm | '+o.count+' BÁT | DÀN TRANG '+o.layoutMode+' | '+(!o.customGrid&&o.count===10?'3 + 2 CẶP':p.rows+' × '+p.cols+(o.two?' CẶP':' BÁT')),0,1.25);
        var pp=paperPlan(o,p);text(p.w/2,-outer-42*scale,materialSummary(pp),0,1);if(pp.wave)text(p.w/2,-outer-49*scale,waveSummary(pp),0,1);
        return out;
    }

return {layoutPlan,layoutPaths,layoutAnnotations,paperPlan,optimizeGrid,optimizeFinished,paperReport,waveReport,parseStock,cutLabel};})();
// Technical annotation only. Flute orientation uses the same 0/90° convention as stockPlan.
const FluteMark=(()=>{
 const active=p=>!!p&&(p.material===2||p.wave===true);
 const direction=p=>active(p)?([0,1,2].includes(p.waveDir)?p.waveDir:0):null;
 const label=d=>['Sóng dọc','Sóng ngang','Không khóa'][d]||'Không khóa';
 const plain=d=>['SONG DOC','SONG NGANG','KHONG KHOA'][d]||'KHONG KHOA';
 // User-supplied conventional mark: filled red two-headed arrow, navy outline
 // and a smooth wave parallel to the arrow. All coordinates remain vector.
 const color='#243445',red='#d8333c';
 function symbol(d,x,y,len=24){
  const paths=[];
  const arrow=(dir,cx,cy,L)=>{
   const half=L/2,head=L*.145,wing=L*.115,shaft=L*.041;
   const xy=(u,v)=>dir===0?[cx+v,cy+u]:[cx+u,cy+v];
   const points=[[-half,0],[-half+head,-wing],[-half+head,-shaft],[half-head,-shaft],[half-head,-wing],[half,0],[half-head,wing],[half-head,shaft],[-half+head,shaft],[-half+head,wing]];
   paths.push({type:'FLUTE',closed:true,fluteFill:true,cmd:points.map((p,i)=>[i?'L':'M',...xy(...p)]),
    // Triangles and a shaft quad also support native DXF SOLID entities.
    solids:[[[-half,0],[-half+head,-wing],[-half+head,wing]], [[-half+head,-shaft],[half-head,-shaft],[half-head,shaft],[-half+head,shaft]],[[half,0],[half-head,wing],[half-head,-wing]]].map(part=>part.map(pt=>xy(...pt)))});
   const offset=-L*.215,amp=L*.035,span=L*.48,segments=8,step=span/segments;
   const cmd=[['M',...xy(-span/2,offset)]];
   for(let i=0;i<segments;i++){let u=-span/2+i*step,v=offset+(i%2?1:-1)*amp;cmd.push(['C',...xy(u+step*.22,v),...xy(u+step*.78,v),...xy(u+step,offset)])}
   paths.push({type:'FLUTE',closed:false,cmd});
  };
  if(d===2){arrow(0,x-len*.38,y,len*.76);arrow(1,x+len*.31,y,len*.76)}else arrow(d,x,y,len);
  return paths;
 }
 function drawSVG(paths,width=.9){
  return paths.map(a=>'<path fill="'+(a.fluteFill?red:'none')+'" stroke="'+color+'" stroke-width="'+width+'" stroke-linecap="round" stroke-linejoin="round" d="'+a.cmd.map(c=>c[0]+c.slice(1).join(' ')).join(' ')+(a.closed?' Z':'')+'"/>').join('');
 }
 function layout(r,visible={},base={left:0,right:0,top:0,bottom:0}){
  const pad={...base},d=direction(r.p);
  if(d===null||visible.FLUTE===false)return {pad,paths:[],notes:[]};
  const w=r.pp.cw,h=r.pp.ch,len=Math.max(26,Math.min(56,Math.min(w,h)*.13)),lane=len*1.65+14,x=w+pad.right+lane/2,y=h/2,caption=y+len*.5+10;
  pad.right+=lane;pad.top=Math.max(pad.top,Math.ceil(len/2+4-y));pad.bottom=Math.max(pad.bottom,Math.ceil(caption+7-h));
  return {pad,paths:symbol(d,x,y,len),notes:[{x,y:caption,sz:17,angle:0,text:label(d),plain:plain(d)}]};
 }
 function svg(paths,notes,width=.9){
  if(!paths.length)return '';
  return '<g id="FLUTE">'+drawSVG(paths,width)+'<g stroke="none" fill="'+color+'" font-family="Arial" font-weight="bold" text-anchor="middle">'+notes.map(t=>'<text x="'+t.x+'" y="'+t.y+'" font-size="'+(t.fontSize||t.sz*25.4/72)+'">'+t.text+'</text>').join('')+'</g></g>';
 }
 return {active,direction,label,plain,color,red,symbol,layout,drawSVG,svg};
})();
// Directional screening for vertical compression in the actual selected cut.
 // The stock planner assumes flutes parallel to the second dimension of each
 // mother sheet. 0° keeps that direction on the blank's Y axis; 90° maps it to X.
 // This is a geometry check, not a compression-strength calculation or approval.
const FluteCheck=(()=>{
 const format=n=>Number(n).toLocaleString('vi-VN',{maximumFractionDigits:3});
 const directionName=d=>d===0?'dọc (↕)':'ngang (↔)';
 const plan=r=>r?.pp?.wave||(r?.pp?.material===2?r.pp:null);
 function inspect(r,fit=undefined){
  const pp=plan(r);if(!pp||!FluteMark.active(r.p)||!['cai','day','carton','bag','glue'].includes(r.p.mode))return null;
  const p=r.p,turn=p.mode==='day'?r.l.turn:p.turn,required=turn%2===0?0:1,H=p.mode==='day'?p.H:p.h;
  const expected=FluteMark.label(required),axis=directionName(required),lock=FluteMark.direction(p);
  if(fit===undefined)fit=pp.best;
  const piece=Number.isFinite(pp.cw)&&Number.isFinite(pp.ch)?format(pp.cw)+' × '+format(pp.ch)+' mm':'chưa xác định';
  const base={required,H,expected,lock,piece,fitWidth:fit?.w??null,fitHeight:fit?.h??null,good:0,bad:0,total:0,canLock:false,needsReview:true};
  const mother=fit?'Tấm mẹ '+format(fit.w)+' × '+format(fit.h)+' mm: sóng song song cạnh '+format(fit.h)+' mm (chiều thứ hai).':'Quy ước: sóng tấm mẹ chạy theo chiều thứ hai của khổ nhập.';
  const rule='Chiều cao H '+format(H)+' mm trên bản dàn theo hướng '+axis+'. '+mother;
  const verify='Kiểm tra chiều sóng thực tế từ nhà cung cấp trước khi xả. Đây là kiểm tra hướng chịu nén đứng, không thay thế thử độ bền hộp.';
  const result=(state,title,detail,extra={})=>({...base,...extra,state,title,detail,rule,verify});
  if(pp.invalid||!fit||!fit.cut){
   const title=pp.invalid?'CẢNH BÁO: Khổ xả sóng không đủ':pp.fits?.length?'CẢNH BÁO: Chưa xác định khổ mẹ đã chọn':'CẢNH BÁO: Không có khổ mẹ phù hợp';
   return result('unavailable',title,'Phôi '+piece+'. Kiểm tra kích thước, hướng sóng và khổ mẹ; ưu tiên '+expected.toLowerCase()+' trên phôi.',{canLock:lock!==required});
  }
  const c=fit.cut,normal=c.kind==='mixed'?c.na*c.nA:c.rot?0:c.count,rotated=c.kind==='mixed'?c.nb*c.nB:c.rot?c.count:0;
  const good=required===0?normal:rotated,bad=required===0?rotated:normal,total=good+bad;
  const correct=required===0?fit.normal:fit.rot,correctCount=correct?.count||0;
  const sameStock=correctCount>0?' Trên cùng khổ mẹ, khóa đúng chiều có '+format(correctCount)+' phôi/tấm'+(correctCount!==total?' (hiện '+format(total)+').':'.'):' Khổ mẹ này không vừa khi khóa đúng chiều; đổi khổ mẹ hoặc xoay bố cục khuôn 90° và tính lại.';
  const extra={good,bad,total,correctCount,canLock:lock!==required};
  if(bad>0&&good>0)return result('mixed','CẢNH BÁO: Xả lẫn chiều sóng',format(bad)+'/'+format(total)+' phôi không song song chiều cao hộp. Khóa '+expected.toLowerCase()+' để đồng nhất khả năng chịu nén.'+sameStock,extra);
  if(bad>0)return result('wrong','CẢNH BÁO: Chiều sóng vuông góc chiều cao hộp',format(bad)+'/'+format(total)+' phôi có sóng ngang qua chiều cao chịu lực. Ưu tiên '+expected.toLowerCase()+'.'+sameStock,extra);
  if(lock===2)return result('unlocked','LƯU Ý: Đúng chiều ở phương án này, chưa khóa',format(good)+'/'+format(total)+' phôi song song chiều cao hộp. Khóa '+expected.toLowerCase()+' để tránh đổi chiều khi chọn khổ khác.',extra);
  return result('ok','Đúng chiều sóng theo H',format(good)+'/'+format(total)+' phôi song song chiều cao hộp. Ưu tiên hướng này để chịu nén khi xếp chồng.',{...extra,needsReview:false});
 }
 function saved(r,record){
  const pp=plan(r);if(!pp)return null;
  const key=r.pp.wave?'wave':'main',stock=record?.selectedStock?.[key]||record?.production?.[key],stored=record?.production?.[key];
  const close=(a,b)=>Number.isFinite(a)&&Number.isFinite(b)&&Math.abs(a-b)<.025;
  const fit=stock?pp.fits.find(f=>close(f.w,stock.w)&&close(f.h,stock.h)&&(!stored?.count||f.count===stored.count)):null;
  return inspect(r,fit||null);
 }
 function short(c){if(!c)return '';const head=c.state==='ok'?'Chiều sóng đúng H':c.state==='unlocked'?'Sóng chưa khóa':c.state==='wrong'?'CẢNH BÁO: Sóng vuông góc H':c.state==='mixed'?'CẢNH BÁO: Xả lẫn chiều sóng':'CẢNH BÁO: Chưa xác định khổ xả sóng';
  return head+' · H '+format(c.H)+' mm: cần '+c.expected.toLowerCase()+(c.total?' · '+format(c.good)+'/'+format(c.total)+' phôi đúng chiều':'')+'.';
 }
 return {plan,inspect,saved,short};
})();
const Pro=(()=>{
const modes=['cai','day','glue','carton','bag','flat'], stock='325x430;390x540;430x650;500x700;540x790;600x900;650x860;650x1000;700x1000;720x1020;790x1090;800x1100;900x1200;1000x1400', duplex='650x860;650x1000;700x1000;720x1020;790x1090;800x1100;900x1200;1000x1400';
const label={cai:'Hộp cài 2 đầu',day:'Hộp đáy chéo',carton:'Hộp carton sóng',bag:'Túi giấy',glue:'Hộp đáy dán',flat:'Thành phẩm phẳng'};
function fresh(mode){return {...(mode==='flat'?{}:mode==='carton'?CartonBox.defaults:mode==='bag'?PaperBag.defaults:mode==='glue'?GlueBottom.defaults:BhsTemplates.fresh(BhsTemplates.types[mode==='cai'?0:1])),mode,count:1,custom:false,rows:1,cols:1,arrange:0,turn:0,nest:true,alternate:false,gapX:mode==='flat'?8:0,gapY:mode==='flat'?8:0,customGrid:false,gridRows:1,gridCols:1,gridPair:false,two:false,layoutMode:2,rotate180:mode==='day',gap:4,pairGap:4,rowGap:4,crop:true,dims:true,dim:true,offset:2,mark:mode==='day'?5:3,bleed:false,markDims:true,technicalFontPt:17,dimSize:17,dimFont:'Arial',cutName:'PANTONE 185 C',creaseName:'PANTONE 300 C',dash:true,material:0,wave:false,...PaperCatalog.defaults,paperStock:stock,ivoryStock:stock,duplexStock:duplex,waveStock:duplex,waveDiffX:6,waveDiffY:6,waveMargin:3,waveTrim:0,waveKerf:0,waveDir:0,paperSide:5,paperGrip:12,paperBorrow:0,paperTail:5,paperRound:5,paperCutW:0,paperCutH:0,paperTrim:0,paperTrimY:-1,paperKerf:0,paperRotate:true,paperMixed:true,fw:513,fh:488,maxBats:12,exact:false,maxW:0,maxH:0,qty:10000,waste:3,...(mode==='carton'?{nest:false,material:2,wave:false,flute:'',waveGsm:0,gapX:4,gapY:4}:mode==='bag'?{nest:false,gapX:4,gapY:4,material:7,gsm:0}:mode==='glue'?{nest:false,gdNest:true,gdMirrorPairs:true,gapX:4,gapY:4}: {})}}
const n=x=>{if(!Number.isFinite(x)||!Number.isFinite(x*100000))throw Error('Tọa độ không hợp lệ');return Math.round(x*100000)/100000};
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function prepare(o){
 const p={...PaperCatalog.defaults,markDims:true,technicalFontPt:17,...(o.mode==='day'?{dayRootR:.5,dayTopRootR:.65}:o.mode==='carton'?{cartonRootR:0,cartonGlueRootR:1}:o.mode==='glue'?{gdDustLock:false,gdDustLockRise:3.5,gdDustLockInset:.3,gdTopRootR:.38,gdRootR:.38,gdTopRelief:.5,gdTopSlot:.7,gdBottomRelief:.1,gdBottomSlot:.75,gdNest:true,gdMirrorPairs:true}:{}),...o};p.dimSize=p.technicalFontPt;delete p.markDimSize;if(!['paperCaliper','waveCaliper','laminatedCaliper'].every(k=>PaperCaliper.valid(p[k])))throw Error('Độ dày phải từ 0 đến 20 mm; 0 = chưa đo.');if(!PaperCatalog.isGrade(p.material)||!PaperCatalog.gsmValid(p.gsm)||!PaperCatalog.gsmValid(p.waveGsm)||!PaperCatalog.flutes.includes(p.flute)||!PaperCatalog.isGrade(p.facingMaterial)||p.facingMaterial===2)throw Error('Kiểm tra vật liệu / định lượng (0–10.000 g/m²).');if(!modes.includes(p.mode))throw Error('Kiểu khuôn không hợp lệ'); if(p.material===2)p.wave=false;p.dim=p.dims;
 if(p.paperTrimY===undefined)p.paperTrimY=-1;if(!Number.isFinite(p.paperTrimY)||p.paperTrimY< -1)throw Error('Xén dọc không hợp lệ');
 const nonnegative=['paperTrim','paperKerf','waveTrim','waveKerf','paperGrip','paperBorrow','paperSide','paperTail','waste','waveMargin','offset','mark','paperCutW','paperCutH','maxW','maxH'];
 for(let k in p)if(typeof p[k]==='number'&&(!Number.isFinite(p[k])||(nonnegative.includes(k)&&p[k]<0)))throw Error('Kiểm tra thông số '+k);
 if(p.paperRound<=0||p.dimSize<=0||p.qty<1||!Number.isSafeInteger(p.qty))throw Error('Kiểm tra bước làm tròn, số lượng và cỡ chữ.');
 if(typeof p.markDims!=='boolean'||typeof p.technicalFontPt!=='number'||!(p.technicalFontPt>0&&p.technicalFontPt<=283.46))throw Error('Cỡ chữ kỹ thuật phải lớn hơn 0 và không quá 283,46 pt.');
 if(p.mode==='flat'&&(p.gapX<0||p.gapY<0))throw Error('Khe thành phẩm phẳng không thể âm.');
 if(CaiPlan.parseStock(p.paperStock).length>1000||CaiPlan.parseStock(p.waveStock).length>1000)throw Error('Quá nhiều khổ mẹ để tính trên trình duyệt.');
 if(p.mode==='flat'){if(!(p.fw>0&&p.fh>0&&Number.isInteger(p.maxBats)&&p.maxBats>=1&&p.maxBats<=(p.exact?1000:240)))throw Error('Kiểm tra kích thước và số bát tính toán.');p.paperCutW=p.paperCutH=0;return p}
 if(p.mode==='carton'){CartonBox.apply(p);CartonBox.validate(p);p.nest=false;}else if(p.mode==='bag'){PaperBag.apply(p);PaperBag.validate(p);p.nest=false;}else if(p.mode==='glue'){GlueBottom.apply(p);GlueBottom.validate(p);p.nest=false;if(p.gdNest&&(!Number.isFinite(p.gap)||p.gap<0))throw Error('Khe trong cặp đáy dán phải không âm.');}else BhsTemplates.validate(BhsTemplates.types[p.mode==='cai'?0:1],p,true);
 if(p.mode==='cai'||exactBleed(p)){if(p.custom)p.count=p.rows*p.cols*(p.mode==='glue'&&p.gdNest?2:1);if(!p.custom&&![1,2,4,6,8,10,12].includes(p.count))throw Error('Chọn số bát hợp lệ.');if(!Number.isInteger(p.rows)||!Number.isInteger(p.cols)||p.rows<1||p.cols<1)throw Error('Hàng/cột phải là số nguyên dương.')}else{
 p.two=p.customGrid?p.gridPair:p.count!==1;if(p.customGrid)p.count=p.gridRows*p.gridCols*(p.gridPair?2:1);if(!p.customGrid&&![1,2,4,6,8,10,12].includes(p.count))throw Error('Chọn số bát hợp lệ.');if(!Number.isInteger(p.gridRows)||!Number.isInteger(p.gridCols)||p.gridRows<1||p.gridCols<1)throw Error('Số hàng/cột phải là số nguyên dương.');p.gapX=p.pairGap;p.gapY=p.rowGap;}
 if(!Number.isInteger(p.count)||p.count<1||p.count>1000)throw Error('Quá 1.000 bát cho một bản vẽ trình duyệt.');return p;
}
function nodesPath(a){let nodes=a.nodes,cmd=[['M',...nodes[0].slice(0,2)]];function add(prev,cur){let r=prev.length>2?prev.slice(4,6):prev.slice(0,2),l=cur.length>2?cur.slice(2,4):cur.slice(0,2);cmd.push(r[0]===prev[0]&&r[1]===prev[1]&&l[0]===cur[0]&&l[1]===cur[1]?['L',...cur.slice(0,2)]:['C',...r,...l,...cur.slice(0,2)])}for(let i=1;i<nodes.length;i++)add(nodes[i-1],nodes[i]);if(a.type==='BLEED'||a.closed)add(nodes[nodes.length-1],nodes[0]);return {type:a.type==='CROP'?'MARK':a.type,cmd,closed:a.type==='BLEED'||!!a.closed}}
// Mark axes for rectangular layouts. All marks remain on the exterior edges.
function flatMarks(p,l,w,h){
 const unique=a=>[...new Set(a.map(n))].sort((a,b)=>a-b),xs=[],ys=[],marks=[];
 for(let i=0;i<l.cols;i++)xs.push(i*(w+p.gapX),i*(w+p.gapX)+w);
 for(let i=0;i<l.rows;i++)ys.push(i*(h+p.gapY),i*(h+p.gapY)+h);
 const line=(x,y,X,Y)=>marks.push({type:'MARK',cmd:[['M',x,y],['L',X,Y]],closed:false});
 const m=p.offset+p.mark;
 for(const x of unique(xs)){line(x,-m,x,-p.offset);line(x,l.h+p.offset,x,l.h+m)}
 for(const y of unique(ys)){line(-m,y,-p.offset,y);line(l.w+p.offset,y,l.w+m,y)}
 return marks;
}
// Read actual outer tips rather than reconstructing box panel dimensions; this
// works for nested, rotated, paired and rectangular layouts, including gaps.
function registrationDimensions(p,l,pp,paths,dx,dy){
 const result={paths:[],notes:[],measurements:{x:[],y:[]}};
 if(!p.crop||!p.dims||!p.markDims||p.mark<=0)return result;
 const marksX=new Map(),marksY=new Map(),eps=.0001;
 const record=(map,a,b)=>{const key=n(a);map.set(key,Math.max(map.get(key)??-Infinity,b))};
 for(const item of paths){
  if(item.type!=='MARK'||item.cmd.length!==2||item.cmd[1][0]!=='L')continue;
  const [,x,y]=item.cmd[0], [,X,Y]=item.cmd[1];
  if(Math.abs(x-X)<eps&&Math.max(y,Y)<=dy+eps)record(marksX,x,-Math.min(y,Y));
  if(Math.abs(y-Y)<eps&&Math.max(x,X)<=dx+eps)record(marksY,y,-Math.min(x,X));
 }
 const pt=p.technicalFontPt,font=pt*25.4/72,spacing=font*1.35,margin=font*.6,tick=Math.max(.7,Math.min(2.5,font*.14));
 let leftmost=0;
 // Assign labels to non-overlapping lanes based on the full text width;
 // short gaps never shrink the chosen font size.
 function chain(map,axis,edge){
  const marks=[...map.entries()].sort((a,b)=>a[0]-b[0]);
  if(marks.length<2)return;
  const values=marks.map(x=>x[0]),outer=Math.max(edge,...marks.map(x=>x[1])),base=outer+margin;
  const line=(a,b,c,d)=>{if(Math.abs(a-c)+Math.abs(b-d)<1e-7)return;const v=axis==='x'?[a,-b,c,-d]:[-b,a,-d,c];result.paths.push({type:'DIM',markDim:true,cmd:[['M',n(v[0]),n(v[1])],['L',n(v[2]),n(v[3])]],closed:false})};
  const lanes=[],leaders=[],reserved=[],measure=(a,b,total=false)=>{
   const distance=n(b-a),center=(a+b)/2,text=String(Math.round(distance*1000)/1000)+' mm',half=font*(text.length*.31+.12);
   let i=0;if(total)i=lanes.length+1;else while(lanes[i]&&lanes[i].some(v=>center-half<v[1]+font*.22&&center+half>v[0]-font*.22))i++;
   (lanes[i]??=[]).push([center-half,center+half]);
   const label=base+font*.88+i*spacing;
   reserved.push({min:center-half,max:center+half,lo:label-font*.58,hi:label+font*.58});
   if(!total){line(a,base,b,base);line(a-tick,base+tick,a+tick,base-tick);line(b-tick,base+tick,b+tick,base-tick);if(i>0)leaders.push([center,base,label-font*.58])}
   else{const overall=label-font*.88;leaders.push([a,base+tick,overall],[b,base+tick,overall]);line(a,overall,b,overall);line(a-tick,overall+tick,a+tick,overall-tick);line(b-tick,overall+tick,b+tick,overall-tick);}
   let x=axis==='x'?center:-label,y=axis==='x'?-label:center;
   result.notes.push({x:n(x),y:n(y),text,angle:axis==='x'?0:90,sz:pt,markDim:true,axis,total,from:a,to:b,distance});
   result.measurements[axis].push({from:a,to:b,distance,total});
   if(axis==='x')leftmost=Math.min(leftmost,center-half);
  };
  for(const [a,tip] of marks)line(a,tip,a,base+tick);
  for(let i=1;i<values.length;i++)measure(values[i-1],values[i]);
  if(values.length>2)measure(values[0],values[values.length-1],true);
  // Break leaders at the bounds of any nearer text lane to avoid drawing
  // a vertical stroke through a neighbouring short-gap value.
  for(const [a,from,to] of leaders){
   const blockers=reserved.filter(v=>a>=v.min&&a<=v.max&&v.hi>from&&v.lo<to).sort((x,y)=>x.lo-y.lo);
   let start=from;
   for(const v of blockers){const end=Math.min(to,v.lo-font*.08);if(end>start)line(a,start,a,end);start=Math.max(start,v.hi+font*.08)}
   if(to>start)line(a,start,a,to);
  }
 }
 chain(marksX,'x',0);
 chain(marksY,'y',-leftmost+margin);
 return result;
}
function calc(o,opt=false,sheet=null){let p=prepare(o);if(sheet){if(![sheet.w,sheet.h].every(v=>Number.isFinite(v)&&v>0))throw Error("Khổ xả thực tế không hợp lệ");Object.assign(p,{_sheetW:sheet.w,_sheetH:sheet.h,_sheetMain:sheet.main,_sheetWave:sheet.wave});}let engine=p.mode==='day'?DayPlan:CaiPlan,l,pp,alternatives=[],paths=[],notes=[],outlines=[],rootFilletFallback=false,glueReduced=[],glueRadii=[];
 if(p.mode==='flat'){let result=engine.optimizeFinished(p,p.fw,p.fh,p.maxBats,p.exact,p.maxW,p.maxH);if(!result.best)throw Error('Không có phương án phù hợp. Kiểm tra khổ mẹ và giới hạn máy.');l=result.best.layout;pp=result.best.paper;p.count=result.best.count;alternatives=result.alternatives;let w=l.turn?p.fh:p.fw,h=l.turn?p.fw:p.fh;for(let i=0;i<p.count;i++){let x=(i%l.cols)*(w+p.gapX),y=Math.floor(i/l.cols)*(h+p.gapY);paths.push({type:'CUT',cmd:[['M',x,y],['L',x+w,y],['L',x+w,y+h],['L',x,y+h]],closed:true})}outlines=paths.map(a=>({...a,type:'BLEED'}));if(p.crop&&p.mark>0)paths.push(...flatMarks(p,l,w,h))}
 else{if(opt){let best=engine.optimizeGrid(p);if(!best)throw Error('Không có bố cục thỏa khổ giấy.');p=best.options;}l=engine.layoutPlan(p);if(!l.validGap)throw Error('Khoảng cách âm quá lớn: khuôn bị đảo vị trí hoặc vượt khung dàn. Hãy tăng giá trị khe.');pp=engine.paperPlan(p,l);
 if(exactBleed(p)){const g=p.mode==='carton'?CartonBox.geometry(p):p.mode==='bag'?PaperBag.geometry(p):GlueBottom.geometry(p),alt=l.paired?GlueBottom.geometry(p,true):null;if(p.mode==='glue'||p.mode==='carton'){glueReduced=[...new Set([...(g.reduced||[]),...(alt?.reduced||[])])];glueRadii=[...(g.radii||[]),...(alt?.radii||[])];}for(let i=0;i<p.count;i++){const q=alt&&i%2?alt:g;for(const a of q.paths)paths.push(engine.transformedPath(a,p,l,i));outlines.push(engine.transformedPath(q.bleed,p,l,i))}let a=engine.layoutNotes(p,l);paths.push(...a.paths);notes=a.texts.map(t=>({...t,text:t.s,sz:t.size}))}
 else if(p.mode==='cai'){let g=BhsTemplates.buildGeometry({...p,crop:false,dims:false});rootFilletFallback=!!g.rootFilletFallback;for(let i=0;i<p.count;i++)for(let a of g.paths){let path=engine.transformedPath(a,p,l,i);paths.push(path);if(a.closed&&a.type==='CUT')outlines.push({...path,type:'BLEED'})}let a=engine.layoutNotes(p,l);paths.push(...a.paths);notes=a.texts.map(t=>({...t,text:t.s,sz:t.size}))}
 else{let outlinesRaw=[],g=BhsTemplates.geometry(p,outlinesRaw);glueReduced=g.rootWarnings||[];glueRadii=g.rootRadii||[];paths=engine.layoutPaths(g,l,p).map(nodesPath);outlines=engine.layoutPaths(outlinesRaw,l,p).map(nodesPath);let a=engine.layoutAnnotations(p,l);paths.push(...a.filter(x=>x.type!=='TEXT').map(nodesPath));notes=a.filter(x=>x.type==='TEXT')}
 }
 if(![l.w,l.h,pp.cw,pp.ch].every(x=>Number.isFinite(x)&&x>0))throw Error('Khổ dàn quá lớn hoặc không hợp lệ.');
 let dx=(pp.cw-l.w)/2,dy=pp.topMargin; if(pp.invalid) {dx=Math.max(0,dx);dy=Math.max(0,dy)}
 const shift=a=>({...a,cmd:a.cmd.map(q=>q.map((v,i)=>i===0?v:n(v+(i%2?dx:dy))))});
 paths=paths.map(shift);outlines=outlines.map(shift);notes=notes.map(t=>({...t,x:n(t.x+dx),y:n(t.y+dy)}));
 const markAnnotations=registrationDimensions(p,l,pp,paths,dx,dy);
 // Place the product/material headings above the new chain; no large blank
 // gap or duplicate dimension rows on the same edge.
 if(markAnnotations.notes.length&&notes.length){
  const font=p.technicalFontPt*25.4/72;
  let top=0;
  for(const t of markAnnotations.notes)top=Math.min(top,t.y-(t.angle?String(t.text).length*font*.34:font));
  for(const a of markAnnotations.paths)for(const c of a.cmd)top=Math.min(top,c[2]);
  const last=top-font*1.3;
  notes.forEach((t,i)=>{t.y=n(last-(notes.length-1-i)*font*1.35);t.sz=p.technicalFontPt;t.size=p.technicalFontPt});
 }
 paths.push(...markAnnotations.paths);notes.push(...markAnnotations.notes);
 const negativeGap=p.mode==='cai'?((l.cols>1&&p.gapX<0)||(l.rows>1&&p.gapY<0)):p.mode==='day'?((p.two&&p.gap<0)||(l.cols>1&&p.pairGap<0)||(l.rows>1&&p.rowGap<0)):false;
 let report=(p.mode==='carton'?'HỘP CARTON SÓNG ĐỐI KHẨU · '+(p.cartonHalf?'Khuôn 1 mảnh, cần 2 mảnh giống nhau/hộp.':'Khuôn nguyên hộp, 1 mảnh/hộp.')+' Kích thước danh nghĩa giữa đường cấn.\nTai dán '+CartonBox.glue(p)+' mm · góc vát '+p.cartonAngle+'° · nắp chính '+p.cartonMain+' mm · nắp phụ '+p.cartonSide+' mm · khe '+(2*p.cartonSlot)+' mm · R rãnh '+(p.cartonRootR||p.cartonSlot)+' mm · R chân tai dán '+p.cartonGlueRootR+' mm · bù cấn lớp '+p.cartonFold+' mm · bleed '+p.cartonBleed+' mm.\nĐo tấm thực tế và duyệt mẫu gấp trước sản xuất.\n\n':p.mode==='bag'?'TÚI GIẤY · Tai dán '+p.bagGlue+' mm · gập miệng '+p.bagTop+' mm · gấp đáy '+p.bagBottom+' mm · '+(p.bagHoles?'8 lỗ (4 cặp khi gấp), tâm lỗ cách cấn '+p.bagHoleInset+' mm, cự ly '+p.bagPitch+' mm.':'Không đục lỗ quai.')+'\nDuyệt mẫu gấp và độ bền quai trước sản xuất.\n\n':p.mode==='glue'?'HỘP ĐÁY DÁN TỰ KHÓA · Công thức tham chiếu hai mẫu L/W=1 và 2.\nTai dán '+p.gdGlue+' mm · nắp '+p.gdLid+' mm · tai cài '+p.gdTuck+' mm · tai gẩy '+p.gdDust+' mm · mấu đáy '+p.gdE+' mm · R chân nắp '+p.gdTopRootR+' mm · R chân đáy '+p.gdRootR+' mm · R đáy '+p.gdBottomR+' mm.\n'+(glueReduced.length?'CẢNH BÁO: bo giảm để vừa cạnh: '+glueReduced.join('; ')+'.\n':'')+'Kiểm tra mẫu gấp/dán và độ chịu lực trước sản xuất.\n\n':'')+(sheet?productionStockReport(pp):engine.paperReport(pp));if(pp.wave)report+='\n\n'+(sheet?productionStockReport(pp.wave,true):engine.waveReport(pp));
 if(p.mode==='day')report+='\n\nR chân nắp / đáy: '+p.dayTopRootR+' / '+p.dayRootR+' mm.';
 if(l.paired)report+='\n\nDàn cặp lồng nắp đối diện: '+l.rows+' × '+l.cols+' cặp; khe trong cặp '+p.gap+' mm; cặp cạnh nhau '+(p.gdMirrorPairs?'đối xứng':'cùng phía tai dán')+'.';
 if(p.mode==='glue')report+='\nKhóa tai gẩy: '+(p.gdDustLock?'bậc đứng '+p.gdDustLockRise+' mm / thụt chân '+p.gdDustLockInset+' mm · vát vai '+p.gdDustBevel+' mm':'Tắt')+'.\nKhoét chân tai gẩy: sâu '+p.gdTopRelief+' / rộng '+p.gdTopSlot+' mm; khoét chân đáy: sâu '+p.gdBottomRelief+' / rộng '+p.gdBottomSlot+' mm.';
 if(p.mode!=='glue'&&glueReduced.length)report+='\n\nLưu ý bo chân nối: '+glueReduced.join('; ');
 if(rootFilletFallback)report+='\n\nMột hoặc nhiều góc chân nắp không đủ điều kiện bo R1; giữ góc gốc theo thông số nhập.';
 if(negativeGap)report+='\n\nLƯU Ý: Đang dùng khe âm để dịch khuôn; chưa kiểm tra tự động giao nhau đường dao. Kiểm tra bản vẽ trước khi làm khuôn.';
 if(sheet)for(const k of ["_sheetW","_sheetH","_sheetMain","_sheetWave"])delete p[k];
 const printSheets=Math.ceil(Math.ceil(p.qty*piecesPerProduct(p)/p.count)*(1+p.waste/100)),mother=pp.best?Math.ceil(printSheets/pp.best.count):0, waveMother=pp.wave?.best?Math.ceil(printSheets/pp.wave.best.count):0;
 return {p,l,pp,paths,outlines,notes,piecesPerProduct:piecesPerProduct(p),requiredPieces:p.qty*piecesPerProduct(p),glueReduced,glueRadii,markMeasurements:markAnnotations.measurements,alternatives,report,printSheets,mother,waveMother,negativeGap};
}
// The minimum sheet only searches candidates. The selected physical sheet is
// regenerated at 1:1, preserving outlines and changing only their placement.
function productionStockReport(pp,wave=false){
 const f=pp.best,fmt=v=>Number(v).toLocaleString('vi-VN',{maximumFractionDigits:3});
 let t=(wave?'KHỔ XẢ CARTON BỒI: ':'KHỔ TỜ IN / XẢ THỰC TẾ: ')+fmt(pp.cw)+' × '+fmt(pp.ch)+' mm';
 if(!wave)t+='\nNhíp dưới '+fmt(pp.grip)+' mm | Lề dưới '+fmt(pp.bottomMargin)+' mm | Lề trên '+fmt(pp.topMargin)+' mm';
 else t+='\nChênh giấy in - sóng: '+fmt(pp.diffX)+' × '+fmt(pp.diffY)+' mm';
 if(f)t+='\n'+(f.source==='roll'?'Cuộn '+fmt(f.w)+' · chặt '+fmt(f.h):'Khổ mẹ '+fmt(f.w)+' × '+fmt(f.h))+' mm | '+f.count+' tờ | Hao xả '+fmt(100-f.eff)+'%';
 else t+='\nChưa có khổ mẹ phù hợp.';
 return t;
}
function paperFor(r,w,h){
 const engine=r.p.mode==='day'?DayPlan:CaiPlan;
 return engine.paperPlan({...r.p,_sheetW:w,_sheetH:h},r.l);
}
const productionCache=new WeakMap();
function production(r,main,wave){
 if(!r||r.pp.invalid||!main)return r;
 const w=main.pieceW??main.pieceWidth??r.pp.cw,h=main.pieceH??main.pieceHeight??r.pp.ch;
 const cached=productionCache.get(r);
 if(cached&&cached.main===main&&cached.wave===wave)return cached.result;
 const out=calc(r.p,false,{w,h,main,wave});out.printSheets=r.printSheets;
 if(out.pp.invalid)throw Error('Khổ xả thực tế không đủ lề an toàn.');
 productionCache.set(r,{main,wave,result:out});return out;
}
function fromRecord(record){
 const p=record.production,o=record.proResolved||record.pro;
 // Old immutable records retain their original sheet; a newly saved record
 // explicitly records the selected physical sheet and source.
 if(!p?.actualSheet)return calc(o);
 const f=p.main;
 if(f&&(!Number.isFinite(f.pieceWidth)||!Number.isFinite(f.pieceHeight)||Math.abs(f.pieceWidth-p.printWidth)>.02||Math.abs(f.pieceHeight-p.printHeight)>.02))throw Error('Khổ xả và khổ tờ in lưu không khớp.');
 const out=calc(o,false,{w:p.printWidth,h:p.printHeight,main:f,wave:p.wave});
 if(p.wave&&(!out.pp.wave||Math.abs(p.wave.pieceWidth-out.pp.wave.cw)>.02||Math.abs(p.wave.pieceHeight-out.pp.wave.ch)>.02))throw Error('Khổ carton bồi đã lưu không khớp tờ in.');
 return out;
}
function pathD(a){return a.cmd.map(c=>c[0]+c.slice(1).join(' ')).join(' ')+(a.closed?' Z':'')}
function annotationBounds(r){
 const w=r.pp.cw,h=r.pp.ch;let left=5,top=5,right=5,bottom=5;
 const add=(x,y,rx=0,ry=0)=>{left=Math.max(left,rx-x);top=Math.max(top,ry-y);right=Math.max(right,x+rx-w);bottom=Math.max(bottom,y+ry-h)};
 for(const t of r.notes){const font=(t.sz||r.p.dimSize)*25.4/72,extent=String(t.text).length*font*(t.markDim?.34:.33);add(t.x,t.y,t.angle?font:extent,t.angle?extent:font)}
 for(const a of r.paths)if(a.type==='DIM')for(const c of a.cmd)for(let i=1;i<c.length;i+=2)add(c[i],c[i+1],.2,.2);
 return {left:Math.ceil(left+4),top:Math.ceil(top+4),right:Math.ceil(right+4),bottom:Math.ceil(bottom+4)};
}
function annotationPad(r){return Math.max(...Object.values(annotationBounds(r)))}
function svg(r,visible={CUT:true,CREASE:true,BLEED:true,MARK:true,DIM:true,BOARD:true},preview=false,physical=false){
 const {pp,p,paths,outlines,notes}=r, hasDim=p.dims&&visible.DIM, base=preview?(hasDim?annotationBounds(r):{left:5,right:5,top:5,bottom:5}):{left:0,right:0,top:0,bottom:0},flute=FluteMark.layout(r,visible,base),pad=flute.pad;
 const w=pp.cw,h=pp.ch;let colors={CUT:'#d63d50',CREASE:'#0878ad',MARK:'#9a6911',DIM:'#5a6675'};
 let g=Object.keys(colors).map(t=>visible[t]?'<g id="'+t+'" fill="none" stroke="'+colors[t]+'" stroke-width="'+(preview&&!physical?(t==='MARK'||t==='DIM'?.25:.55):(t==='MARK'?.15:t==='DIM'?.15:.25))+'"'+(t==='CREASE'&&p.dash?' stroke-dasharray="3 2"':'')+'>'+paths.filter(a=>a.type===t).map(a=>'<path d="'+pathD(a)+'"/>').join('')+'</g>':'').join('');
 if(p.bleed&&visible.BLEED)g='<g id="BLEED_GUIDE" fill="none" stroke="#18a776" stroke-width="'+(exactBleed(p)?'.35':'4')+'" stroke-opacity="'+(exactBleed(p)?'1':'.23')+'" stroke-linejoin="round">'+outlines.map(a=>'<path d="'+pathD(a)+'"/>').join('')+'</g>'+g;
 if(hasDim)g+='<g id="LABELS" fill="#475569" text-anchor="middle" dominant-baseline="middle" font-family="'+esc(p.dimFont||'Arial')+'">'+notes.map(t=>'<text '+(t.markDim?'class="mark-dimension" ':'')+'x="'+t.x+'" y="'+t.y+'" font-size="'+n((t.sz||p.dimSize)*25.4/72)+'"'+(t.angle?' transform="rotate('+(-t.angle)+' '+t.x+' '+t.y+')"':'')+'>'+esc(t.text)+'</text>').join('')+'</g>';
 let board=preview&&visible.BOARD?'<rect x="0" y="0" width="'+w+'" height="'+h+'" fill="#fff" stroke="#a1b0c1" stroke-width=".35"/><rect x="0" y="'+Math.max(0,h-p.paperGrip)+'" width="'+w+'" height="'+Math.min(h,p.paperGrip)+'" fill="#ffd88a" fill-opacity=".35" stroke="#e2a94e" stroke-width=".2"/>':'';
 return '<svg xmlns="http://www.w3.org/2000/svg" width="'+n(w+pad.left+pad.right)+'mm" height="'+n(h+pad.top+pad.bottom)+'mm" viewBox="'+[-pad.left,-pad.top,w+pad.left+pad.right,h+pad.top+pad.bottom].map(n).join(' ')+'">'+board+g+FluteMark.svg(flute.paths,flute.notes)+'</svg>';
}
function stockDiagram(p,f,limit=2000){
 if(!p||!f||!f.cut||p.invalid)return null;
 const {w,h,cut:c}=f,t=f.trimX??p.trim,ty=f.trimY??p.trimY??p.trim,k=f.kerf??p.kerf,pieces=[];
 const add=(x,y,w,h,rot)=>{if(pieces.length<limit)pieces.push({x:n(x),y:n(y),w:n(w),h:n(h),rot:!!rot})};
 if(c.kind==='grid'){for(let j=0;j<c.ny&&pieces.length<limit;j++)for(let i=0;i<c.nx&&pieces.length<limit;i++)add(t+i*(c.x+k),ty+j*(c.y+k),c.x,c.y,c.rot)}
 else{let offset=c.vertical?t:ty;for(const [strips,count,a,b,rot] of [[c.na,c.nA,c.a,c.b,false],[c.nb,c.nB,c.b,c.a,true]]){
  for(let i=0;i<strips&&pieces.length<limit;i++){for(let j=0;j<count&&pieces.length<limit;j++){const x=offset,y=(c.vertical?ty:t)+j*(b+k);c.vertical?add(x,y,a,b,rot):add(y,x,b,a,rot)}offset+=a+k}
 }}
 const normal=c.kind==='mixed'?c.na*c.nA:c.rot?0:c.count,rotated=c.kind==='mixed'?c.nb*c.nB:c.rot?c.count:0;
 return {w,h,pieceW:f.pieceW??p.cw,pieceH:f.pieceH??p.ch,count:f.count,normal,rotated,pieces,limited:pieces.length<f.count};
}
function stockSVG(p,index=0,corrugated=p.material===2||p.diffX!==undefined,inspection=null){
 const f=p.fits[index],diagram=stockDiagram(p,f);if(!diagram)return '';
 const {w,h,pieces,normal,rotated,pieceW,pieceH}=diagram,fs=Math.max(10,Math.min(w,h)/30),pad=fs*2.15;
 let extra=0,mark='',warning='',bottom=0,rects=[],labels=[];
 const mx=v=>n(v),num=v=>Number(v).toLocaleString('vi-VN',{maximumFractionDigits:3}),txt=(x,y,s,size=fs,color='#243445',bold=false)=>'<text x="'+mx(x)+'" y="'+mx(y)+'" font-family="Arial" font-size="'+mx(size)+'" fill="'+color+'" text-anchor="middle"'+(bold?' font-weight="bold"':'')+'>'+esc(s)+'</text>';
 for(let i=0;i<pieces.length;i++){
  const a=pieces[i],cx=a.x+a.w/2,cy=a.y+a.h/2,base=Math.min(a.w,a.h);
  rects.push('<rect class="stock-piece" data-rotation="'+(a.rot?90:0)+'" x="'+mx(a.x)+'" y="'+mx(a.y)+'" width="'+mx(a.w)+'" height="'+mx(a.h)+'" fill="'+(a.rot?'#a8ded2':'#b9d8f9')+'" stroke="'+(a.rot?'#0b8c77':'#2873b8')+'" stroke-width="'+Math.max(.6,Math.min(1.5,base*.018))+'"/>');
  if(corrugated&&base>fs*.95&&i<350){
   // Relative to the mother sheet every piece is physically vertical, even a
   // 90-degree piece. Only after turning it back to the dieline frame is it horizontal.
   const L=Math.min(a.h*.42,a.w*.56,fs*4.5),y=a.y+a.h*.40,sw=Math.max(.65,L*.026);
   labels.push('<g class="piece-flute" data-mother-direction="vertical">'+FluteMark.drawSVG(FluteMark.symbol(0,cx,y,L),sw)+'</g>');
   if(base>fs*2.8){const size=Math.min(fs*1.05,base*.12);labels.push(txt(cx,a.y+a.h*.78,(a.rot?'90°':'0°')+' · '+num(a.w)+' × '+num(a.h),Math.min(size,a.w/((num(a.w)+' × '+num(a.h)).length+7)*1.45),'#214565',true));}
  }else if(!corrugated&&base>fs*2&&i<300)labels.push(txt(cx,cy, f.source==='roll'?(a.rot?'90°':'0°')+' · '+num(a.w)+' × '+num(a.h):(a.rot?'90°':'0°'),f.source==='roll'?Math.min(fs,a.w/Math.max(12,(num(a.w)+' × '+num(a.h)).length*.85+5)):fs,'#214565'));
 }
 if(corrugated){
  const lane=Math.max(fs*12,Math.min(w*.64,h*.61)),x=w+pad+lane/2;extra=lane+pad;
  const panels=[...(normal?[{rot:false,count:normal}]:[]),...(rotated?[{rot:true,count:rotated}]:[])];
  const headerH=h*.25,arrowLen=Math.min(h*.13,lane*.23),headerY=h*.10;
  mark='<g id="FLUTE">'+txt(x,-fs*.8,'CHIỀU SÓNG',fs*1.35,FluteMark.color,true)+FluteMark.drawSVG(FluteMark.symbol(0,x,headerY,arrowLen),Math.max(1.3,arrowLen*.031))+txt(x,headerY+arrowLen*.5+fs*1.04,'Sóng khổ mẹ · '+num(h)+' mm',Math.min(fs*1.13,lane/13),FluteMark.color,true)+
  '<line x1="'+mx(w+pad*.8)+'" y1="'+mx(headerH)+'" x2="'+mx(w+extra-pad*.3)+'" y2="'+mx(headerH)+'" stroke="#aab5bf" stroke-width="1.4"/>'+txt(x,headerH+fs*.95,'PHÔI XOAY VỀ BẢN DÀN',Math.min(fs*1.03,lane/15),FluteMark.color,true);
  const start=headerH+fs*1.8,slot=(h-start)/Math.max(1,panels.length);
  panels.forEach((g,i)=>{
   const scale=Math.min(lane*.82/pieceW,slot*.56/pieceH),rw=pieceW*scale,rh=pieceH*scale;
   const cy=start+slot*i+slot*.36,px=x-rw/2,py=cy-rh/2,L=Math.min(rw,rh)*.62;
   const dir=g.rot?1:0;
   mark+='<g class="flute-blank" data-direction="'+(dir?'horizontal':'vertical')+'"><rect x="'+mx(px)+'" y="'+mx(py)+'" width="'+mx(rw)+'" height="'+mx(rh)+'" rx="'+mx(Math.min(3,L*.04))+'" fill="'+(g.rot?'#e0f0e9':'#e1edf9')+'" stroke="'+(g.rot?'#0b8c77':'#2873b8')+'" stroke-width="1.5"/>'+FluteMark.drawSVG(FluteMark.symbol(dir,x,cy,L),Math.max(1.3,L*.028))+txt(x,py+rh+fs*.8,num(pieceW)+' × '+num(pieceH)+' mm',Math.min(fs*1.03,lane/13),FluteMark.color,true)+txt(x,py+rh+fs*1.9,'Phôi: '+FluteMark.label(dir)+' · '+num(g.count)+' tờ',Math.min(fs*1.03,lane/15),FluteMark.color,true)+'</g>';
  });mark+='</g>';
 }
 if(corrugated&&inspection){bottom=fs*3.7;const span=w+extra,lines=[FluteCheck.short(inspection),'Sóng tấm mẹ: cạnh '+f.h+' mm (chiều thứ hai). Kiểm tra thực tế trước khi xả.'];warning='<g id="FLUTE_CHECK" font-family="Arial" fill="'+(inspection.needsReview?'#a42527':'#196447')+'">'+lines.map((line,i)=>'<text x="0" y="'+(h+pad+fs*(1+i*1.3))+'" font-size="'+Math.min(fs*.99,span/(Math.max(1,line.length)*.57))+'"'+(i===0?' font-weight="bold"':'')+'>'+esc(line)+'</text>').join('')+'</g>';}
 if(diagram.limited){bottom=Math.max(bottom,fs*1.6);warning+=txt(w/2,h+pad+fs*.65,'Chỉ hiển thị '+num(pieces.length)+' / '+num(diagram.count)+' phôi',fs*.8,'#893315')}
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="'+[-pad,-pad,w+2*pad+extra,h+2*pad+bottom].join(' ')+'"><defs><pattern id="remainder" patternUnits="userSpaceOnUse" width="14" height="14"><rect width="14" height="14" fill="#fce5e8"/><path d="M0 14L14 0" stroke="#dd9fac" stroke-width="2"/></pattern></defs><rect width="'+w+'" height="'+h+'" fill="url(#remainder)" stroke="#667e97" stroke-width="2"/>'+rects.join('')+labels.join('')+txt(w/2,-fs*.55,num(w)+' mm',fs,'#64748b',true)+'<text transform="translate('+(-fs*.7)+' '+h/2+') rotate(-90)" text-anchor="middle" font-family="Arial" font-weight="bold" font-size="'+fs+'" fill="#64748b">'+num(h)+' mm</text>'+mark+warning+'</svg>';
}
return {modes,label,fresh,prepare,calc,paperFor,production,fromRecord,svg,stockSVG,stockDiagram,stock,duplex,pathD,annotationPad,annotationBounds};
})();

// QT-TK-BB-01 Rev.01 (17/12/2026), supplied internal factory standard,
// tables IV + V. All ranges are (lower, upper]; no extrapolation.
// d_cc is the depth of the extension below b/2, i.e. the CAD parameter E.
const BoxSpec=(()=>{
 const code='QT-TK-BB-01 Rev.01';
 const widths=[
  [25,[8,10],[10,11],[12,12],null],
  [30,[10,10],[10,11],[12,12],[8,9]],
  [40,[10,11],[11,11],[12,12],[9,11]],
  [55,[11,12],[11,12],[12,12],[11,14]],
  [70,[12,12],[12,12],[12,12],[14,16]],
  [85,[12,12],[12,12],[12,12],[16,17]],
  [100,[12,12],[12,12],[12,12],[17,19]],
  [120,[12,12],[12,12],[12,12],[19,20]],
  [150,[12,13],[12,13],[12,13],[20,21]],
  [170,[13,13],[13,13],[13,13],[21,22]],
  [200,[13,13],[13,13],[13,13],[22,23]]
 ];
 const lengths=[
  [35,[7,9],null],[45,[9,10],[11,11]],[60,[10,12],[12,12]],
  [80,[12,13],[12,13]],[100,[13,14],[13,14]],[130,[14,15],[14,15]],
  [150,[15,16],[15,16]],[170,[16,17],[16,17]],[190,[17,18],[17,18]],
  [210,[18,19],[18,19]],[230,[19,20],[19,20]]
 ];
 const keys=p=>p.mode==='cai'?['g','tuck']:p.mode==='day'?['G','T','bottomEMm']:[];
 const locked=p=>new Set(String(p.specManual||'').split(',').filter(k=>keys(p).includes(k)));
 const isActive=p=>p.specAuto===true;
 const fresh=p=>({...p,specAuto:true,specManual:'',specPolicy:'auto'});
 // For an already saved profile with no rule metadata, treat all critical
 // dimensions as explicitly chosen; reprints must not change geometry.
 function restore(p){
  if(typeof p.specAuto!=='boolean')return {...fresh(p),specAuto:false,specManual:keys(p).join(',')};
  return {...p,specManual:[...locked(p)].join(','),specPolicy:['auto','low','mid','high'].includes(p.specPolicy)?p.specPolicy:'auto'};
 }
 function lock(p,key){let list=locked(p);if(keys(p).includes(key))list.add(key);p.specManual=[...list].join(',');return p}
 function unlock(p,key){let list=locked(p);list.delete(key);p.specManual=[...list].join(',');return p}
 const pick=(range,policy)=>!range?null:policy==='low'?range[0]:policy==='high'?range[1]:policy==='mid'?(range[0]+range[1])/2:range[0]===range[1]?range[0]:null;
 function lookup(p){
  const day=p.mode==='day',cai=p.mode==='cai';
  if(!day&&!cai)return {items:[],notes:[],policy:'mid',blocked:false};
  const [a,b,c]=day?[p.L,p.W,p.H]:[p.w,p.d,p.h];
  const laminated=!!p.wave||p.material===2;
  const notes=[], review=[];
  let blocked=false, policy='mid',reason='Giữa khoảng';
  if(![a,b,c].every(Number.isFinite)||a<=25||a>230||b<=15||b>200||c<=0||c>230){
   blocked=true;review.push('Ngoài phạm vi: 25 < a ≤ 230; 15 < b ≤ 200; 0 < c ≤ 230 mm.');
  }
  if([15,16,17,13].includes(p.material)){
   blocked=true;review.push('Vật liệu này chưa có quy cách hộp gập tương ứng trong bảng.');
  }
  if(laminated){
   if(p.material===2)review.push('Carton sóng trực tiếp: tạm tra cột bồi, cần xác nhận kỹ thuật.');
   if(p.flute==='F'||p.flute==='N'){policy='mid';reason='Bồi sóng mỏng F/N: giữa khoảng';}
   else if(p.flute==='E'||p.flute==='B'){policy='high';reason='Bồi sóng E/B: cận trên';}
   else if(!p.flute){policy='none';reason='Chưa chọn loại sóng';review.push('Chọn loại sóng để xác định cận trong bảng bồi.');}
   else {blocked=true;review.push('Sóng '+p.flute+' không có quy tắc chọn cận trực tiếp trong tài liệu.');}
  } else if(Number.isFinite(p.gsm)&&p.gsm>0){
   policy=p.gsm<300?'low':p.gsm<=350?'mid':'high';
   reason=p.gsm+' g/m²: '+({low:'cận dưới',mid:'giữa khoảng',high:'cận trên'})[policy];
  }else {notes.push('Chưa nhập định lượng giấy: tạm chọn giữa khoảng; kiểm tra lại GSM.');review.push('Chưa xác nhận định lượng.');}
  if(['low','mid','high'].includes(p.specPolicy)){policy=p.specPolicy;reason='Chọn thủ công '+({low:'cận dưới',mid:'giữa khoảng',high:'cận trên'})[policy];}
  const wr=widths.find(r=>b<=r[0]),ar=lengths.find(r=>a<=r[0]);
  const glue=wr?.[laminated?3:c<=130?1:2],tuck=ar?.[laminated?2:1],bottom=wr?.[4];
  function item(key,label,range,source){
   const kad=!blocked&&range===null;
   if(kad)review.push(label+': KAD theo bảng; cần trao đổi kỹ thuật.');
   return {key,label,source,range:blocked||!range?null:range.slice(),suggested:blocked?null:pick(range,policy),kad};
  }
  const items=[item(cai?'g':'G','Tai dán',glue,'IV'),item(cai?'tuck':'T','Tai cài',tuck,'V')];
  if(day)items.push(item('bottomEMm','Mấu đáy E',bottom,'IV'));
  return {items,notes,review,policy,reason,blocked,laminated,dimensions:[a,b,c]};
 }
 function apply(p){
  if(!isActive(p))return p;
  const s=lookup(p),manual=locked(p);
  for(const it of s.items){
   if(manual.has(it.key)||it.suggested===null)continue;
   p[it.key]=it.suggested;
   // The prior percentage rule must not override the table's independent E.
   if(it.key==='bottomEMm')p.bottomEAuto=false;
  }
  return p;
 }
 function inspect(p){
  const s=lookup(p),manual=locked(p),review=[...(s.review||[])];
  let geometry='';
  for(const it of s.items){
   it.actual=it.key==='bottomEMm'&&p.bottomEAuto?BhsTemplates.bottom(p).E:p[it.key];
   it.manual=!isActive(p)||manual.has(it.key)||p.bottomEAuto&&it.key==='bottomEMm';
   it.outside=!!it.range&&(!Number.isFinite(it.actual)||it.actual<it.range[0]-1e-8||it.actual>it.range[1]+1e-8);
   if(it.outside)review.push(it.label+' ngoài dải quy cách.');
  }
  if(s.items.length)try{BhsTemplates.validate(BhsTemplates.types[p.mode==='cai'?0:1],{...p},false)}catch(e){geometry=e.message;review.push('Kiểm tra hình học: '+geometry)}
  return {...s,code,review,geometry,needsReview:review.length>0};
 }
 function mark(p){
  if(!keys(p).length||typeof p.specAuto!=='boolean')return null;
  const s=inspect(p);
  return {code,needsReview:s.needsReview,reason:s.reason,review:s.review,items:s.items.map(({key,label,source,range,suggested,actual,manual,kad,outside})=>({key,label,source,range,suggested,actual:Number.isFinite(actual)?actual:null,manual,kad,outside}))};
 }
 return {code,keys,locked,fresh,restore,lock,unlock,lookup,apply,inspect,mark};
})();
