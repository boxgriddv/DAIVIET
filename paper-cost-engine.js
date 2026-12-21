/* BoxGrid: RAM / roll comparison. All dimensions mm, mass kg, money VND.
   A print-sheet job imported from CAD is already margined; never add print
   gripper/margins again. Standalone blank jobs search printable sheet layouts. */
const PaperCost=(()=>{
 const RAMS='790x1090;650x860;600x840;650x840;750x1020;700x1020;700x1000;890x1200;890x1190;720x1020;900x1200;1000x1400;650x1090';
 const ROLLS='490;650;700;720;750;790;840;860;890;950;1000;1020;1090;1100;1200';
 const defaults={mode:'blank',source:'both',material:0,gsm:400,qty:2100,w:451,h:282,nest:1,piecesPerProduct:1,rotation:'both',mixed:true,side:5,grip:12,tail:8,gapX:5,gapY:5,trim:0,kerf:0,minCut:450,maxShort:790,maxLong:1090,makeReady:150,waste:3,ramStock:RAMS,rollStock:ROLLS,divisions:'1;2;3;4',ramSize:500,wholeRam:false,ramPrice:28000,rollPrice:26500,sheetingFee:1000,rollLoss:2,plateK4:800000,plateK2:1400000,plateTK:2400000,plateSK:3800000,finSheet:1000,finBox:200,dieCost:600000,sort:'cost',origin:''};
 const EPS=1e-8,rnd=x=>Math.round(x*1000)/1000,ceil=x=>Math.ceil(x-EPS),nfit=(a,b,g)=>Math.max(0,Math.floor((a+g+EPS)/(b+g)));
 function list(text,kind){
  const a=String(text||'').trim().split(/[;\n]+/).map(s=>s.trim()).filter(Boolean);
  if(!a.length||a.length>80)throw Error('Nhập từ 1 đến 80 khổ '+kind+'. Ngăn cách bằng dấu chấm phẩy.');
  let arr=a.map(x=>{const m=kind==='ram'?x.match(/^(\d+(?:[.,]\d+)?)\s*[x×]\s*(\d+(?:[.,]\d+)?)$/i):x.match(/^(\d+(?:[.,]\d+)?)$/);
    if(!m)throw Error('Khổ '+kind+' không hợp lệ: '+x);
    const n=m.slice(1).map(v=>Number(v.replace(',','.')));if(n.some(v=>!Number.isFinite(v)||v<100||v>5000))throw Error('Khổ '+kind+' nằm ngoài 100–5.000 mm.');return kind==='ram'?{w:n[0],h:n[1]}:n[0]});
  return [...new Map(arr.map(v=>[typeof v==='object'?v.w+'x'+v.h:String(v),v])).values()];
 }
 function validate(c){
  const range=(k,min,max,int=false)=>{if(!Number.isFinite(c[k])||c[k]<min||c[k]>max||int&&!Number.isSafeInteger(c[k]))throw Error('Kiểm tra '+k+' ('+min+'–'+max+').')};
  if(!['blank','fixed'].includes(c.mode)||!['both','ram','roll'].includes(c.source)||!['both','0','90'].includes(c.rotation))throw Error('Kiểm tra chế độ tính và hướng xoay.');
  for(const k of ['w','h'])range(k,10,5000);range('gsm',1,10000);range('qty',1,1e8,true);range('nest',1,1000,true);range('piecesPerProduct',1,100,true);range('ramSize',1,10000,true);range('makeReady',0,1e7,true);
  for(const k of ['side','grip','tail','gapX','gapY','trim','kerf'])range(k,0,200);
  for(const k of ['minCut','maxShort','maxLong'])range(k,100,5000);
  if(c.material===2&&c.source!=='ram')throw Error('Tấm carton sóng hoàn chỉnh chỉ tính theo tấm/ram, không xả dạng cuộn.');
  if(c.maxShort>c.maxLong)throw Error('Cạnh ngắn tối đa không được lớn hơn cạnh dài.');
  range('rollLoss',0,50);range('waste',0,100);
  for(const k of ['ramPrice','rollPrice','sheetingFee','plateK4','plateK2','plateTK','plateSK','finSheet','finBox','dieCost'])range(k,0,1e12);
  const ram=c.source!=='roll'?list(c.ramStock,'ram'):[],roll=c.source!=='ram'?list(c.rollStock,'cuộn'):[];
  const divs=c.mode==='blank'&&ram.length?String(c.divisions).split(/[;,\s]+/).filter(Boolean).map(Number):[1];
  if(!divs.length||divs.some(v=>!Number.isInteger(v)||v<1||v>12))throw Error('Số phần chia ram phải là số nguyên 1–12.');
  return {ram,roll,divs:[...new Set(divs)]};
 }
 function group(x,y,w,h,cols,rows,gx,gy,rotated){return {x,y,w,h,cols,rows,gx,gy,rotated,count:cols*rows}}
 // Two-strip guillotine layouts (0°, 90° and mixed) in both directions.
 // Each strip is an integer grid; never overlap and account for every kerf.
 function pack(W,H,w,h,gx,gy,allow0,allow90,mixed,ox=0,oy=0){
  let best={count:0,groups:[],mode:'Không vừa'};
  const grid=(a,b,rot,x,y,ww,hh)=>group(x,y,a,b,nfit(ww,a,gx),nfit(hh,b,gy),gx,gy,rot);
  const take=(groups,mode)=>{groups=groups.filter(g=>g.count>0);const count=groups.reduce((n,g)=>n+g.count,0);if(count>best.count)best={count,groups,mode}};
  if(allow0)take([grid(w,h,false,ox,oy,W,H)],'0°');
  if(allow90)take([grid(h,w,true,ox,oy,W,H)],'90°');
  if(allow0&&allow90&&mixed)for(const [a,b,rot] of [[w,h,false],[h,w,true]]){
   for(let k=1;k<=nfit(W,a,gx);k++){const used=k*(a+gx)-gx;take([grid(a,b,rot,ox,oy,used,H),grid(b,a,!rot,ox+used+gx,oy,W-used-gx,H)],'Ghép dải dọc');}
   for(let k=1;k<=nfit(H,b,gy);k++){const used=k*(b+gy)-gy;take([grid(a,b,rot,ox,oy,W,used),grid(b,a,!rot,ox,oy+used+gy,W,H-used-gy)],'Ghép dải ngang');}
  }
  return best;
 }
 function machine(w,h,c){const mn=Math.min(w,h),mx=Math.max(w,h);if(!(mn<=c.maxShort+EPS&&mx<=c.maxLong+EPS))return null;
  return mn<=360&&mx<=520?{label:'Khổ 4',cost:c.plateK4}:mn<=550&&mx<=790?{label:'Khổ 2',cost:c.plateK2}:mn<=790&&mx<=1090?{label:'Toàn khổ',cost:c.plateTK}:{label:'Siêu khổ',cost:c.plateSK};
 }
 function compute(c0){
  const c={...defaults,...c0},v=validate(c),fixed=c.mode==='fixed',allow0=c.rotation!=='90',allow90=c.rotation!=='0',results=[];
  const kg=(w,h,n)=>w*h*n*c.gsm/1e9, target=c.qty*c.piecesPerProduct;
  // Printable blanks per printing sheet vs sheets yielded by a mother.
  function evaluate(o){
   const {type,rawW,rawH,sheetW,sheetH,perSheet,perStock,layout,mach}=o;
   if(!mach||!perSheet||!perStock)return;
   const productsPerSheet=perSheet*c.nest/c.piecesPerProduct,baseSheets=ceil(target/(perSheet*c.nest)),printSheets=baseSheets+ceil(baseSheets*c.waste/100)+c.makeReady;
   const unitsUsed=ceil(printSheets/perStock),unitsBought=type==='ram'&&c.wholeRam?ceil(unitsUsed/c.ramSize)*c.ramSize:unitsUsed;
   const netKg=kg(rawW,rawH,unitsBought),mass=type==='roll'?netKg/(1-c.rollLoss/100):netKg;
   const paperCost=mass*(type==='ram'?c.ramPrice:c.rollPrice),sheetingCost=type==='roll'?mass*c.sheetingFee:0,finishing=printSheets*c.finSheet+c.qty*c.finBox,total=paperCost+sheetingCost+mach.cost+finishing+c.dieCost;
   const useful=perStock*perSheet*c.w*c.h,eff=Math.min(1,useful/(rawW*rawH)),jobEff=Math.min(1,target*c.w*c.h/c.nest/(rawW*rawH*unitsBought)*(type==='roll'?1-c.rollLoss/100:1));
   results.push({...o,id:type+'-'+results.length,productsPerSheet,baseSheets,printSheets,unitsUsed,unitsBought,kg:mass,netKg,paperCost,sheetingCost,plateCost:mach.cost,machine:mach.label,finishing,dieCost:c.dieCost,total,unitCost:total/c.qty,eff,waste:1-eff,jobWaste:1-jobEff,ramCount:type==='ram'?unitsBought/c.ramSize:null,meters:type==='roll'?rawH*unitsBought/1000/(1-c.rollLoss/100):null,layout});
  }
  for(const a of v.ram){
   const availW=a.w-2*c.trim,availH=a.h-2*c.trim;
   if(fixed){
    const layout=pack(availW,availH,c.w,c.h,c.kerf,c.kerf,allow0,allow90,c.mixed,c.trim,c.trim);
    evaluate({type:'ram',name:a.w+' × '+a.h,rawW:a.w,rawH:a.h,sheetW:c.w,sheetH:c.h,perStock:layout.count,perSheet:1,layout,mach:machine(c.w,c.h,c),division:layout.count,detail:'Xả tờ in đã dàn'});
   }else for(const div of v.divs)for(let cols=1;cols<=div;cols++){
    if(div%cols)continue;const rows=div/cols;
    const sw=Math.floor((availW-(cols-1)*c.kerf)/cols),sh=Math.floor((availH-(rows-1)*c.kerf)/rows);
    if(sw<=0||sh<=0)continue;
    // Try feeding the rectangular print sheet in either direction. This is not
    // equivalent to rotating the blank when grain/rotation is constrained.
    for(const swap of [false,true]){
     if(swap&&sw===sh)continue;const W=swap?sh:sw,H=swap?sw:sh;
     const layout=pack(W-2*c.side,H-c.grip-c.tail,c.w,c.h,c.gapX,c.gapY,allow0,allow90,c.mixed,c.side,c.grip);
     evaluate({type:'ram',name:a.w+' × '+a.h+' / '+div,rawW:a.w,rawH:a.h,sheetW:W,sheetH:H,perStock:div,perSheet:layout.count,layout,mach:machine(W,H,c),division:div,detail:cols+' × '+rows+' tờ/mẹ',mother:group(c.trim,c.trim,sw,sh,cols,rows,c.kerf,c.kerf,false),swapped:swap});
    }
   }
  }
  for(const web of v.roll){
   if(fixed){
    const mach=machine(c.w,c.h,c);
    for(const [w,h,rot,allowed] of [[c.w,c.h,false,allow0],[c.h,c.w,true,allow90]]){
     if(!allowed)continue;const cols=nfit(web-2*c.trim,w,c.kerf);if(!cols)continue;
     const rows=Math.max(1,ceil((c.minCut-2*c.trim+c.kerf)/(h+c.kerf))),L=rnd(rows*h+(rows-1)*c.kerf+2*c.trim);
     if(L>5000)continue;const g=group(c.trim,c.trim,w,h,cols,rows,c.kerf,c.kerf,rot),layout={count:g.count,groups:[g],mode:rot?'90°':'0°'};
     evaluate({type:'roll',name:'Cuộn '+web,rawW:web,rawH:L,sheetW:c.w,sheetH:c.h,perStock:g.count,perSheet:1,layout,mach,division:g.count,detail:cols+' × '+rows+' tờ/nhóm chặt'});
    }
   }else{
    // Scan EVERY feasible row count and both orientations; minCut is a floor,
    // not necessarily the optimum. Full web × length must pass machine limits.
    const seenCuts=new Set();for(const [w,h,rot,allowed] of [[c.w,c.h,false,allow0],[c.h,c.w,true,allow90]]){
     if(!allowed)continue;const cols=nfit(web-2*c.side,w,c.gapX);if(!cols)continue;
     const maxLen=web<=c.maxShort?c.maxLong:web<=c.maxLong?c.maxShort:0;
     for(let rows=1;rows<=nfit(maxLen-c.grip-c.tail,h,c.gapY);rows++){
      const L=Math.max(c.minCut,ceil(rows*h+(rows-1)*c.gapY+c.grip+c.tail));if(L>maxLen+EPS||seenCuts.has(L))continue;seenCuts.add(L);
      // Pack the actual trimmed print sheet; both orientations and mixed
      // layouts may improve yield in the minimum-cut remainder.
      const layout=pack(web-2*c.side,L-c.grip-c.tail,c.w,c.h,c.gapX,c.gapY,allow0,allow90,c.mixed,c.side,c.grip);
      evaluate({type:'roll',name:'Cuộn '+web,rawW:web,rawH:L,sheetW:web,sheetH:L,perStock:1,perSheet:layout.count,layout,mach:machine(web,L,c),division:1,detail:'Chặt '+L+' mm'});
     }
    }
   }
  }
  // The same actual plan can arise from several row generators. Deduplicate
  // by dimensions, yield, cut direction and mother split before ranking.
  const unique=[...new Map(results.map(o=>[[o.type,o.rawW,o.rawH,o.sheetW,o.sheetH,o.perStock,o.perSheet,o.layout.mode,o.mother?.cols||0,o.mother?.rows||0].join('|'),o])).values()];
  const sort=(a,b)=>a.unitCost-b.unitCost||a.kg-b.kg||b.eff-a.eff||a.rawW-b.rawW;
  unique.sort(sort);unique.forEach((o,i)=>{o.rank=i+1});
  return {config:c,results:unique,best:unique[0]||null,bestRam:unique.find(x=>x.type==='ram')||null,bestRoll:unique.find(x=>x.type==='roll')||null,bestWaste:[...unique].sort((a,b)=>a.jobWaste-b.jobWaste||sort(a,b))[0]||null};
 }
 function fromCAD(r,key='main'){
  const p=key==='wave'?r.pp.wave:r.pp;if(!p||p.invalid)throw Error('Chưa có khổ xả hợp lệ từ bản dàn.');
  const corrugated=key==='wave'||r.p.material===2,rotation=corrugated?(r.p.waveDir===0?'0':r.p.waveDir===1?'90':'both'):(r.p.paperRotate?'both':'0');
  return {mode:'fixed',source:corrugated?'ram':'both',material:corrugated?2:r.p.material,gsm:p.gsm||0,qty:r.p.qty,w:p.cw,h:p.ch,nest:r.p.count,piecesPerProduct:r.p.cartonHalf?2:1,rotation,mixed:corrugated?r.p.waveDir===2:r.p.paperMixed,ramStock:corrugated?r.p.waveStock:r.p.paperStock,trim:corrugated?r.p.waveTrim:r.p.paperTrim,kerf:corrugated?r.p.waveKerf:r.p.paperKerf,makeReady:0,waste:r.p.waste,origin:corrugated?'Tấm carton từ bản dàn':r.pp.isFacing?'Giấy mặt in bồi từ bản dàn':'Tờ in từ bản dàn',...(corrugated?{plateK4:0,plateK2:0,plateTK:0,plateSK:0,finSheet:0,finBox:0,dieCost:0}: {})};
 }
 return {defaults,RAMS,ROLLS,validate,pack,compute,fromCAD,machine};
})();
