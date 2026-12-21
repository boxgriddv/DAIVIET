/* BoxGrid production handoff: immutable technical snapshot + vector A4 PDF.
   The original 1:1 CAD PDF exporter is deliberately unchanged. */
const TechnicalSheet=(()=>{
  const W=210*72/25.4,H=297*72/25.4,M=28,IW=W-2*M;
  const fmt=v=>Number.isFinite(Number(v))&&v!==null&&v!==''?Number(v).toLocaleString('vi-VN',{maximumFractionDigits:2}):'—';
  const dim=(a,b)=>Number.isFinite(+a)&&Number.isFinite(+b)&&a>0&&b>0?fmt(a)+' × '+fmt(b)+' mm':'—';
  const text=v=>String(v??'').normalize('NFC').replace(/[\x00-\x1f\x7f]/g,' ').replace(/\s+/g,' ').trim();
  const field=(v,s='')=>v!==null&&v!==undefined&&v!==''?fmt(v)+s:'—';
  const stamp=r=>r.updatedAt||r.date||new Date().toISOString();
  function markTotal(meas){if(!Array.isArray(meas)||!meas.length)return null;const total=meas.find(x=>x.total);return total?total.distance:meas.reduce((a,v)=>a+(Number(v.distance)||0),0);}
  // Record engineering values as resolved by the exact saved CAD calculation.
  // Khe settings are layout separations, not measurements of minimum knife clearance.
  function details(c){
    if(!c)return null;
    const p=c.p,l=c.l,pp=c.pp;
    const val=x=>Number.isFinite(x)?x:null;
    const d={mode:p.mode,glue:null,tuck:null,dust:null,radius:null,lockDepth:null,lockStep:null,
      bottomE:null,bottomG:null,bottomD:null,bottomR:null,bottomAuto:null,
      gapX:val(p.mode==='day'?p.pairGap:p.gapX),gapY:val(p.mode==='day'?p.rowGap:p.gapY),
      gapPair:p.mode==='day'||l.paired?val(p.gap):null,hasX:l.cols>1,hasY:l.rows>1,hasPair:p.mode==='day'&&!!p.two||!!l.paired,
      nested:p.mode==='cai'?!!p.nest:null,grip:val(pp.grip),borrow:val(pp.borrow),borrowInput:val(p.paperBorrow),
      gripInside:val(pp.gripInside),bottomMargin:val(pp.bottomMargin),gripMarkRisk:!!pp.gripMarkRisk};
    if(p.mode==='cai')Object.assign(d,{glue:val(p.g),tuck:val(p.tuck),dust:val(p.taiGay),radius:val(p.radius),lockDepth:val(p.slit),lockStep:val(p.step)});
    if(p.mode==='carton')Object.assign(d,{glue:val(CartonBox.glue(p)),cartonHalf:!!p.cartonHalf,cartonAngle:val(p.cartonAngle),cartonMain:val(p.cartonMain),cartonSide:val(p.cartonSide),cartonSlot:val(p.cartonSlot),cartonRootR:val(p.cartonRootR||p.cartonSlot),cartonGlueRootR:val(p.cartonGlueRootR),gdReduced:c.glueReduced||[],cartonFold:val(p.cartonFold),cartonBleed:val(p.cartonBleed)});
    if(p.mode==='bag')Object.assign(d,Object.fromEntries(PaperBag.fields.slice(3).map(([k])=>[k,val(p[k])])),{bagHoles:!!p.bagHoles});
    if(p.mode==='glue')Object.assign(d,Object.fromEntries(GlueBottom.fields.slice(3).map(([k])=>[k,val(p[k])])),{gdAuto:!!p.gdAuto,gdDustLock:!!p.gdDustLock,gdMirrorPairs:!!p.gdMirrorPairs,gdBottomHeight:p.d/2+p.gdE,gdReduced:c.glueReduced||[]});
    if(p.mode==='day'){
      const b=BhsTemplates.bottom(p),s=BhsTemplates.size(p);
      Object.assign(d,{glue:val(p.G),tuck:val(p.T),dust:val(s.dust),radius:val(p.lidRadius),
        lockDepth:p.lock?val(p.lockDepth):null,lockStep:p.lock?val(p.lockStep):null,
        bottomE:val(b.E),bottomG:val(b.G),bottomD:val(b.D),bottomR:val(b.R),bottomAuto:!!p.bottomEAuto,dayRootR:val(p.dayRootR),dayTopRootR:val(p.dayTopRootR),gdReduced:c.glueReduced||[]});
    }
    return d;
  }
  function capture(r){
    const p=r.production||{},tech=r.proResolved||r.pro||null;let c=null;
    if(tech)try{
      const current=Pro.fromRecord(r),close=(a,b)=>Number.isFinite(a)&&Number.isFinite(b)&&Math.abs(a-b)<.025;
      if(!current.pp.invalid&&close(current.l.w,r.w)&&close(current.l.h,r.h)&&(!p.printWidth||close(current.pp.cw,p.printWidth))&&(!p.printHeight||close(current.pp.ch,p.printHeight))&&(!p.count||p.count===current.p.count))c=current;
    }catch{}
    const q=c?.p||tech,pp=c?.pp,material=p.materialLabel||(q?PaperCatalog.name(q):'Chưa xác định');
    let thickness='Chưa xác định',comp='—';
    if(q){try{const v=PaperCaliper.chosen(q);if(v)thickness=field(v.mm,' mm')+' ('+v.kind+')';comp=q.mode==='cai'?'Cấn '+field(q.t,' mm')+' · Mép ghép '+field(q.glueTrim,' mm'):q.mode==='day'?'Khe hở C '+field(q.C,' mm'):q.mode==='carton'?'Bù lớp '+field(q.cartonFold,' mm'):q.mode==='glue'?'Mép ghép '+field(q.gdTrim,' mm'):'Không bù cấn';}catch{}}
    const markX=markTotal(c?.markMeasurements?.x),markY=markTotal(c?.markMeasurements?.y);
    const stock=(x,label)=>x?{label:x.source==='roll'?label+' · cuộn':label,source:x.source==='roll'?'roll':'ram',meters:Number.isFinite(x.meters)?x.meters:null,unitsUsed:Number.isFinite(x.unitsUsed)?x.unitsUsed:null,selection:x.selection==='auto'||x.selection==='manual'?x.selection:null,...Object.fromEntries(['pieceWidth','pieceHeight','w','h','count','sheets','eff','weightKg','gsm','trim','trimY','kerf','spareW','spareH','webRemainder','designEff','extraWidth'].map(k=>[k,Number.isFinite(x[k])?x[k]:null]))}:null;
    const cartonName='Carton '+(q?.flute?'sóng '+q.flute:'sóng'),mainName=q?.material===2?cartonName:(PaperCatalog.get(q?.material)?.short||'Giấy chính');
    const stockRows=[stock(p.main,mainName),stock(p.wave,cartonName)].filter(Boolean);
    const flute=c&&FluteMark.active(c.p)?{direction:FluteMark.direction(c.p),grade:c.p.flute}:null,fluteCheck=c?FluteCheck.saved(c,r):null;
    const corrugated=c?FluteCheck.plan(c):null,fit=corrugated&&fluteCheck?.fitWidth!=null?corrugated.fits.find(f=>f.w===fluteCheck.fitWidth&&f.h===fluteCheck.fitHeight&&(!fluteCheck.total||f.count===fluteCheck.total)):null;
    const fluteStock=fit?Pro.stockDiagram(corrugated,fit):null;
    const matchStock=(plan,z)=>plan&&!plan.invalid&&z&&Math.abs(plan.cw-z.pieceWidth)<.025&&Math.abs(plan.ch-z.pieceHeight)<.025?plan.fits.find(f=>f.w===z.w&&f.h===z.h&&f.count===z.count):null;
    const paperFit=q?.material!==2?matchStock(pp,p.main):null;
    const archivedDiagram=p.main?.source==='roll'&&p.main.diagram,validArchived=archivedDiagram&&archivedDiagram.w===p.main.w&&archivedDiagram.h===p.main.h&&archivedDiagram.count===p.main.count&&Array.isArray(archivedDiagram.pieces)&&archivedDiagram.pieces.length<=2000&&archivedDiagram.pieces.every(a=>[a.x,a.y,a.w,a.h].every(Number.isFinite)&&a.x>=0&&a.y>=0&&a.w>0&&a.h>0&&a.x+a.w<=archivedDiagram.w+.02&&a.y+a.h<=archivedDiagram.h+.02);
    const paperStock=validArchived?archivedDiagram:paperFit?Pro.stockDiagram(pp,paperFit):null;
    // Never invent a stock choice if it was not saved.
    const paths=c?[...c.paths,...(exactBleed(q)&&q.bleed&&r.layers?.BLEED!==false?c.outlines:[])].filter(a=>['CUT','CREASE','MARK','BLEED'].includes(a.type)).map(a=>({type:a.type,closed:!!a.closed,cmd:a.cmd.map(t=>t.slice())})):[];
    return {version:2,details:details(c),specReview:r.specReview||(c?BoxSpec.mark(c.p):null),capturedAt:stamp(r),productDims:(r.productDimensions||[r.w,r.h]).slice(),layoutWidth:r.w,layoutHeight:r.h,
      printWidth:p.printWidth??pp?.cw??null,printHeight:p.printHeight??pp?.ch??null,
      material:text(material),materialGrade:q?PaperCatalog.productionLabel(q):null,flute,fluteCheck,fluteStock,paperStock,thickness:text(thickness),comp:text(comp),
      mode:text(BhsTemplates.canonical(r.type))+(q?.cartonHalf?' · 1 mảnh (2/hộp)':''),piecesPerProduct:q?piecesPerProduct(q):1,requiredPieces:c?.requiredPieces??p.requiredPieces??null,count:p.count??q?.count??null,rows:p.rows??c?.l.rows??null,cols:p.cols??c?.l.cols??null,
      qty:p.quantity??q?.qty??null,waste:p.waste??q?.waste??null,printSheets:p.printSheets??c?.printSheets??null,
      grip:pp?.grip??q?.grip??null,bleed:q?!!(q.bleed&&r.layers?.BLEED!==false):null,bleedMm:q?bleedAmount(q):2,markX,markY,
      stockRows,...(r.costPlan?.version===1&&r.costPlan.qty===(p.quantity??q?.qty)?{costPlan:JSON.parse(JSON.stringify(r.costPlan))}:{}),negativeGap:!!c?.negativeGap,
      diagram:c?{width:c.pp.cw,height:c.pp.ch,paths}:null};
  }
  function hasSnapshot(r){const s=r.technicalSheet;return !!(s&&(s.version===1||s.version===2)&&s.layoutWidth===r.w&&s.layoutHeight===r.h&&Array.isArray(s.productDims)&&Array.isArray(s.stockRows));}
  function snapshot(r){
    if(!hasSnapshot(r))return capture(r);
    const s=r.technicalSheet;
    // Enrich the existing A4 snapshot from matching stored params only. Never
    // replace its archived quantities, material, drawing or stock selection.
    if(s.version===1||!Object.hasOwn(s,'flute')||!Object.hasOwn(s,'fluteCheck')||!Object.hasOwn(s,'fluteStock')||!Object.hasOwn(s,'paperStock')){
      const fresh=capture(r);
      const sameStock=fresh.fluteStock&&s.stockRows.some(z=>z.w===fresh.fluteStock.w&&z.h===fresh.fluteStock.h&&z.count===fresh.fluteStock.count&&z.pieceWidth===fresh.fluteStock.pieceW&&z.pieceHeight===fresh.fluteStock.pieceH);
      const samePaper=fresh.paperStock&&s.stockRows.some(z=>z.w===fresh.paperStock.w&&z.h===fresh.paperStock.h&&z.count===fresh.paperStock.count&&z.pieceWidth===fresh.paperStock.pieceW&&z.pieceHeight===fresh.paperStock.pieceH);
      return {...s,version:2,paperStock:Object.hasOwn(s,'paperStock')?s.paperStock:samePaper?fresh.paperStock:null,...(s.version===1?{details:fresh.details}:{}),flute:s.flute??fresh.flute,fluteCheck:s.fluteCheck??fresh.fluteCheck,fluteStock:Object.hasOwn(s,'fluteStock')?s.fluteStock:sameStock?fresh.fluteStock:null};
    }return s;
  }
  function filename(r){return (ProExport.pdfCode(r.code)||String(r.code||'BoxGrid').replace(/[<>:"/\\|?*\x00-\x1f]/g,'-').slice(0,120))+'_THONG-SO-KY-THUAT_A4.pdf'}
  // PDF Type0 TrueType with Unicode cmap and real advance metrics.
  const q=n=>Number.isFinite(+n)?String(Math.round(+n*1000)/1000):'0';
  const encoder=new TextEncoder(), bytes=s=>encoder.encode(s);
  const concat=chunks=>{let n=chunks.reduce((a,b)=>a+b.length,0),out=new Uint8Array(n),at=0;for(const b of chunks){out.set(b,at);at+=b.length}return out};
  function pdf(r,archiveJson=null){
    const s=snapshot(r),fonts={N:TechnicalFonts.regular,B:TechnicalFonts.bold};
    const glyph=(ch,f)=>f.map[ch.codePointAt(0)]||f.map[63];
    const width=(t,size,weight='N')=>Array.from(text(t)).reduce((a,ch)=>a+glyph(ch,fonts[weight])[1]*size/1000,0);
    const encoded=(t,w)=>Array.from(text(t)).map(ch=>glyph(ch,fonts[w])[0].toString(16).padStart(4,'0')).join('').toUpperCase();
    const trunc=(t,size,max,weight='N')=>{t=text(t);if(width(t,size,weight)<=max)return t;let out='';for(const ch of t){if(width(out+ch+'…',size,weight)>max)break;out+=ch}return out+'…'};
    let stream='';
    const C={ink:'0.12 0.10 0.16',muted:'0.36 0.33 0.41',purple:'0.24 0.15 0.34',gold:'0.68 0.51 0.29',border:'0.81 0.79 0.83',light:'0.96 0.95 0.97',white:'1 1 1',cut:'0.80 0.10 0.17',crease:'0.10 0.37 0.60',mark:'0.12 0.12 0.12'};
    function line(x1,y1,x2,y2,color=C.border,w=.7,dash='[] 0'){stream+='q '+color+' RG '+q(w)+' w '+dash+' d '+q(x1)+' '+q(H-y1)+' m '+q(x2)+' '+q(H-y2)+' l S Q\n'}
    function box(x,y,w,h,fill=null,stroke=null,sw=.6){stream+='q '+(fill?fill+' rg ':'')+(stroke?stroke+' RG '+q(sw)+' w ':'')+[x,H-y-h,w,h].map(q).join(' ')+' re '+(fill&&stroke?'B':fill?'f':'S')+' Q\n'}
    function write(t,x,y,size=10,font='N',color=C.ink,max=Infinity,align='left',min=size){
      t=text(t);const w=width(t,size,font);if(w>max&&min<size)size=Math.max(min,size*max/w);
      t=trunc(t,size,max,font);const tw=width(t,size,font);
      if(align==='right')x-=tw;else if(align==='center')x-=tw/2;
      stream+='q '+color+' rg BT /'+font+' '+q(size)+' Tf 1 0 0 1 '+q(x)+' '+q(H-y)+' Tm <'+encoded(t,font)+'> Tj ET Q\n';
    }
    function fluteSymbol(dir,x,y,len,sw=.75){
      const pos=(x,y)=>q(x)+' '+q(H-y);
      for(const a of FluteMark.symbol(dir,x,y,len)){
        let cmd='';
        for(const v of a.cmd)cmd+=v[0]==='C'?pos(v[1],v[2])+' '+pos(v[3],v[4])+' '+pos(v[5],v[6])+' c\n':pos(v[1],v[2])+(v[0]==='M'?' m\n':' l\n');
        stream+='q 0.14 0.20 0.27 RG 0.83 0.20 0.24 rg '+q(sw)+' w 1 J 1 j\n'+cmd+(a.closed?'h\n':'')+(a.fluteFill?'B':'S')+' Q\n';
      }
    }
    const section=(label,y)=>{write(label,M,y,12,'B',C.purple);line(M,y+6,W-M,y+6,C.border,.7)};
    function item(x,y,w,k,v){write(k,x+8,y+10,8,'N',C.muted,w-16);write(v,x+8,y+22,10,'B',C.ink,w-16,'left',8.1)}
    // Document header
    box(M,20,5,28,C.gold);write('BOXGRID',M+12,31,13,'B',C.purple,250);write('THÀNH ĐẠI  |  ĐẠI VIỆT DESIGN',M+12,44,8,'B',C.muted,320);write('0984.826.332',W-M,31,9,'N',C.muted,155,'right');write('PHIẾU KỸ THUẬT · A4',W-M,44,8,'B',C.purple,200,'right');
    line(M,52,W-M,52,C.purple,.8);
    write('PHIẾU THÔNG SỐ SẢN XUẤT',M,68,14,'B',C.purple,IW);
    const name=BhsTemplates.canonical(r.baseName||r.name||r.type)+(s.piecesPerProduct===2?' · 1 mảnh (2/hộp)':'');
    write(r.code||'Chưa có mã',M,83,11.5,'B',C.ink,IW*.67,'left',10);
    write('Ngày: '+String(s.capturedAt||stamp(r)).slice(0,10).split('-').reverse().join('/'),W-M,83,8,'N',C.muted,IW*.29,'right');
    write(name,M,95,9,'N',C.ink,IW*.72,'left',9);
    write('Trạng thái: '+(r.status||'—'),W-M,95,8,'N',C.muted,IW*.27,'right');
    const cw=(IW-16)/3, cards=[['THÀNH PHẨM',(s.productDims||[]).map(fmt).join(' × ')+' mm'],['KHỔ DÀN KHUÔN',dim(s.layoutWidth,s.layoutHeight)],['KHỔ TỜ IN',dim(s.printWidth,s.printHeight)]];
    cards.forEach(([k,v],i)=>{let x=M+i*(cw+8);box(x,101,cw,31,C.light,C.border);write(k,x+8,111,7.6,'B',C.muted,cw-16);write(v,x+8,125,11.5,'B',C.purple,cw-16,'left',8.5)});
    write('BẢN DÀN KHUÔN',M,144,11,'B',C.purple);
    const legend=[['Dao bế',C.cut,0],['Đường cấn',C.crease,1],['Ốc bế',C.mark,2],['Nhíp dưới',C.gold,3]];
    let lx=W-M-292;for(const [label,col,i] of legend){const x=lx+i*74;line(x,140,x+13,140,col,1,i===1||i===3?'[3 2] 0':'[] 0');write(label,x+17,144,7.7,'N',C.muted,58)}
    const plot={x:M,y:151,w:IW,h:169};box(plot.x,plot.y,plot.w,plot.h,null,C.border);
    const d=s.diagram,detail=s.details,flute=s.flute&&[0,1,2].includes(s.flute.direction)?s.flute:null;
    const dieW=plot.w,stockPanel=0;
    if(d&&Number.isFinite(d.width)&&Number.isFinite(d.height)&&d.width>0&&d.height>0&&Array.isArray(d.paths)&&d.paths.length<15000){
      const drawingW=dieW-(flute?(stockPanel?62:84):0),scale=Math.min((drawingW-14)/d.width,(plot.h-10)/d.height),dx=plot.x+(drawingW-d.width*scale)/2,dy=plot.y+(plot.h-d.height*scale)/2;
      box(dx,dy,d.width*scale,d.height*scale,null,C.border,.5);
      const grip=detail?.grip??s.grip;
      if(Number.isFinite(grip)&&grip>0){
        const band=Math.min(d.height,grip)*scale,base=dy+d.height*scale;
        box(dx,base-band,d.width*scale,band,'0.98 0.94 0.86');
        line(dx,base-band,dx+d.width*scale,base-band,C.gold,.8,'[3 2] 0');
      }
      const pos=(x,y)=>q(dx+x*scale)+' '+q(H-dy-y*scale);
      stream+='q '+[plot.x+1,H-plot.y-plot.h+1,plot.w-2,plot.h-2].map(q).join(' ')+' re W n\n';
      for(const a of d.paths){if(!a||!['CUT','CREASE','MARK','BLEED'].includes(a.type)||!Array.isArray(a.cmd)||a.cmd.length>10000)continue;let path='',valid=true;
        for(const t of a.cmd){if(!Array.isArray(t)||!t.slice(1).every(Number.isFinite)){valid=false;break}if((t[0]==='M'||t[0]==='L')&&t.length===3)path+=pos(t[1],t[2])+(t[0]==='M'?' m\n':' l\n');else if(t[0]==='C'&&t.length===7)path+=pos(t[1],t[2])+' '+pos(t[3],t[4])+' '+pos(t[5],t[6])+' c\n';else {valid=false;break}}
        if(!valid||!path)continue;stream+='q '+(a.type==='CUT'?C.cut:a.type==='CREASE'?C.crease:a.type==='BLEED'?'0.10 0.58 0.34':C.mark)+' RG '+(a.type==='MARK'?'.6':'.72')+' w '+(a.type==='CREASE'?'[3 2] 0 d ':'')+'\n'+path+(a.closed?'h\n':'')+'S Q\n';
      }
      stream+='Q\n';
      if(flute){
        const x=plot.x+dieW-(stockPanel?31:43),y=plot.y+plot.h/2-7,len=stockPanel?34:40,c='0.14 0.20 0.27';
        fluteSymbol(flute.direction,x,y,len,.8);
        write('CHIỀU SÓNG',x,y+28,8,'B',c,stockPanel?58:78,'center',7.0);
        write(FluteMark.label(flute.direction),x,y+40,8.5,'B',c,stockPanel?58:78,'center',7.0);
      }
    }else{write('Chưa có bản dàn CAD phù hợp với hồ sơ đã lưu.',plot.x+dieW/2,238,11,'N',C.muted,dieW-20,'center')}
    // Two independent diagrams of the exact archived cuts; vectors, no raster.
    const check=s.fluteCheck;
    write(check?FluteCheck.short(check)+' Kiểm tra sóng thực tế.':'Minh họa thu nhỏ; vùng vàng là nhíp dưới. Không dùng làm khuôn 1:1.',M,330,8,check?.needsReview?'B':'N',check?.needsReview?C.cut:C.muted,IW,'left',7.3);
    const stocksForDrawing=[];
    const validStock=z=>z&&[z.w,z.h,z.pieceW,z.pieceH].every(v=>Number.isFinite(v)&&v>0)&&Array.isArray(z.pieces)&&z.pieces.length<=2000;
    const mainRow=s.stockRows?.[0],waveRow=s.stockRows?.[1];
    if(validStock(s.paperStock))stocksForDrawing.push({stock:s.paperStock,row:mainRow,carton:false,title:s.flute?'SƠ ĐỒ XẢ GIẤY IN BỒI':'SƠ ĐỒ XẢ GIẤY IN'});
    if(validStock(s.fluteStock))stocksForDrawing.push({stock:s.fluteStock,row:waveRow||mainRow,carton:true,title:waveRow?'SƠ ĐỒ XẢ CARTON SÓNG BỒI':'SƠ ĐỒ XẢ CARTON SÓNG'});
    if(stocksForDrawing.length){
      section('PHƯƠNG ÁN XẢ GIẤY ĐÃ CHỌN',344);
      // Compact shared legend, separate from the diagram panels.
      for(const [i,label,color] of [[0,'0°','0.74 0.86 0.97'],[1,'90°','0.70 0.88 0.83'],[2,'Giấy dư / xén','0.98 0.90 0.91']]){
        const x=W-M-144+i*35;box(x,337,7,7,color,C.border,.4);write(label,x+10,344,7.5,'N',C.muted,i===2?70:25);
      }
      const top=354, panelH=172, gap=7, pw=(IW-gap*(stocksForDrawing.length-1))/stocksForDrawing.length;
      stocksForDrawing.forEach(({stock:z,row,carton,title},i)=>{
        const x=M+i*(pw+gap),center=x+pw/2;
        box(x,top,pw,panelH,null,C.border);
        write(title,x+7,top+11,8.6,'B',carton?C.gold:C.purple,pw-82,'left',7.3);
        if(row?.eff!=null)write('Dùng '+fmt(row.eff)+'%',x+pw-7,top+11,8.4,'B','0.08 0.42 0.32',74,'right');
        write('Khổ xả '+dim(z.pieceW,z.pieceH)+(row?.selection==='manual'?' · Chọn tay':row?.selection==='auto'?' · Tối ưu':''),x+7,top+23,8,'N',C.muted,pw-14);
        const side=carton?(stocksForDrawing.length===1?133:77):0, areaW=pw-side-22, availableH=99;
        const k=Math.min(areaW/z.w,availableH/z.h),w=z.w*k,h=z.h*k,dx=x+10+(areaW-w)/2,dy=top+38+(availableH-h)/2;
        write(fmt(z.w)+' mm',dx+w/2,dy-3,7.2,'B',C.muted,areaW,'center');
        box(dx,dy,w,h,'0.98 0.90 0.91',C.border,.5);
        // Hatch remainder underneath the actual rectangles.
        stream+='q '+[dx,H-dy-h,w,h].map(q).join(' ')+' re W n\n';
        for(let j=-h;j<w;j+=3.2)line(dx+j,dy+h,dx+j+h,dy,'0.86 0.64 0.68',.28);
        stream+='Q\n';
        for(let j=0;j<z.pieces.length;j++){const a=z.pieces[j];if(![a.x,a.y,a.w,a.h].every(Number.isFinite)||a.w<=0||a.h<=0)continue;
          const rw=a.w*k,rh=a.h*k,px=dx+a.x*k,py=dy+a.y*k;
          box(px,py,rw,rh,a.rot?'0.70 0.88 0.83':'0.74 0.86 0.97',a.rot?'0.12 0.49 0.40':'0.20 0.43 0.65',.4);
          if(j<350&&Math.min(rw,rh)>12){
            if(carton){const len=Math.min(rw*.55,rh*.35,21);fluteSymbol(0,px+rw/2,py+rh*.29,len,Math.min(.65,len*.04));}
            write(a.rot?'90°':'0°',px+rw/2,py+rh*(carton ? .87 : .55),Math.min(7,rh*.30),'B',C.ink,rw-1,'center',5.6);
          }
        }
        if(carton){
          const tx=x+pw-side/2-6;
          write('SÓNG KHỔ MẸ',tx,top+40,7.5,'B',C.ink,side-8,'center',6.7);
          fluteSymbol(0,tx,top+58,21,.65);
          write(fmt(z.h)+' mm',tx,top+76,7,'N',C.muted,side-8,'center');
          line(tx-side/2+5,top+81,tx+side/2-5,top+81,C.border,.5);
          write('PHÔI VỀ BẢN DÀN',tx,top+92,6.8,'B',C.ink,side-6,'center',6);
          const dirs=[...(z.normal?[[0,z.normal]]:[]),...(z.rotated?[[1,z.rotated]]:[])];
          dirs.forEach(([dir,count],j)=>{const cx=tx+(j-(dirs.length-1)/2)*side*.46;fluteSymbol(dir,cx,top+110,18,.6);write((dir?'Ngang':'Dọc')+' · '+fmt(count),cx,top+127,6.5,'B',C.ink,side/dirs.length-3,'center',5.8)});
        }
        write((row?.source==='roll'?'Cuộn / nhóm chặt ':'Mẹ ')+dim(z.w,z.h)+' · '+fmt(z.count)+(row?.source==='roll'?' tờ/nhóm':' tờ/mẹ')+(z.limited?' (rút gọn)':''),center,top+151,8.2,'B',C.ink,pw-12,'center',7.2);
        const metrics=row?.source==='ram'&&Number.isFinite(row.trimY)?'Xén N/D '+fmt(row.trim)+'/'+fmt(row.trimY)+' mm/cạnh · Khe '+fmt(row.kerf)+' mm · Hao '+fmt(100-row.eff)+'%':row?.source==='roll'&&Number.isFinite(row.trim)?'Xén '+fmt(row.trim)+' mm/cạnh · Dư '+fmt(row.webRemainder)+' mm · Hao '+fmt(100-row.eff)+'%':fmt(z.count*(s.count||1))+(s.piecesPerProduct===2?' mảnh':' bát')+(row?.source==='roll'?'/nhóm · '+fmt(row.meters)+' m cuộn':'/mẹ · '+fmt(row?.sheets)+' mẹ cần')+' · Hao '+(row?.eff!=null?fmt(100-row.eff)+'%':'—');
        write(metrics,center,top+164,8,'B',C.ink,pw-12,'center',7);
      });
    }else{
      box(M,349,IW,174,null,C.border);
      write('Chưa có sơ đồ xả phù hợp với khổ mẹ đã lưu.',M+IW/2,430,10,'N',C.muted,IW-20,'center');
      write('Mở thiết kế, kiểm tra khổ giấy và lưu lại nếu cần.',M+IW/2,445,8,'N',C.muted,IW-20,'center');
    }
    section('CHI TIẾT KHUÔN & KHE DÀN TRANG',538);
    const mm=v=>Number.isFinite(v)?v.toLocaleString('vi-VN',{maximumFractionDigits:3})+' mm':'—',hasGap=(active,v)=>active?mm(v):'Không áp dụng';
    const dt=detail,day=dt?.mode==='day',flat=dt?.mode==='flat',carton=dt?.mode==='carton',bag=dt?.mode==='bag',glue=dt?.mode==='glue';
    const rule=s.specReview;
    let engineering;
    if(carton){
      engineering=[['Tai dán (rộng)',mm(dt.glue)],['Góc vát tai dán',fmt(dt.cartonAngle)+'°'],['Tai nắp chính',mm(dt.cartonMain)],['Tai nắp phụ',mm(dt.cartonSide)],['Khe chung / R rãnh',mm(dt.cartonSlot*2)+' / '+mm(dt.cartonRootR)],['Bù cấn lớp',mm(dt.cartonFold)],['Khe ngang giữa cột',hasGap(dt.hasX,dt.gapX)],['Khe dọc giữa hàng',hasGap(dt.hasY,dt.gapY)],['Bleed thiết đặt',mm(dt.cartonBleed)],['Nhíp in (dưới)',mm(dt.grip)],['Mượn nhíp áp dụng',mm(dt.borrow)],['Nhíp lấn vào khuôn',mm(dt.gripInside)]];
    }else if(glue){
      engineering=[['Tai dán / thân nắp',mm(dt.gdGlue)+' / '+mm(dt.gdLid)],['Tai cài / tai gẩy',mm(dt.gdTuck)+' / '+mm(dt.gdDust)],['Mấu đáy E / cao đáy',mm(dt.gdE)+' / '+mm(dt.gdBottomHeight)],['R bo nắp / tai gẩy',mm(dt.gdLidR)+' / '+mm(dt.gdDustR)],['R chân nối / đầu đáy',mm(dt.gdRootR)+' / '+mm(dt.gdBottomR)],['R chân nắp / R ngạch',mm(dt.gdTopRootR)+' / '+mm(dt.gdNotchR)],['Khe ngang / dọc giữa ô',hasGap(dt.hasX,dt.gapX)+' / '+hasGap(dt.hasY,dt.gapY)],['Khe trong cặp / đối xứng',hasGap(dt.hasPair,dt.gapPair)+(dt.hasPair&&dt.gdMirrorPairs?' · Có':'')],['Bậc khóa / thụt chân',dt.gdDustLock?mm(dt.gdDustLockRise)+' / '+mm(dt.gdDustLockInset):'Tắt'],['Nhíp in (dưới)',mm(dt.grip)],['Mượn nhíp áp dụng',mm(dt.borrow)],['Nhíp lấn vào khuôn',mm(dt.gripInside)]];
    }else if(bag){
      const hole=(v)=>dt.bagHoles?mm(v):'Không đục';
      engineering=[['Tai dán (rộng)',mm(dt.bagGlue)],['Góc vát tai dán',fmt(dt.bagAngle)+'°'],['Gập miệng F',mm(dt.bagTop)],['Gấp đáy F1',mm(dt.bagBottom)],['Cự ly lỗ quai',hole(dt.bagPitch)],['Tâm lỗ cách cấn miệng',hole(dt.bagHoleInset)],['R lỗ thân / R lỗ miệng',dt.bagHoles?mm(dt.bagHoleRadius)+' / '+mm(dt.bagUpperRadius):'Không đục'],['Khe ngang / dọc',hasGap(dt.hasX,dt.gapX)+' / '+hasGap(dt.hasY,dt.gapY)],['Bleed thiết đặt',mm(dt.bagBleed)],['Nhíp in (dưới)',mm(dt.grip)],['Mượn nhíp áp dụng',mm(dt.borrow)],['Nhíp lấn vào khuôn',mm(dt.gripInside)]];
    }else if(dt){
      const first=flat?[['Tai cài','Không áp dụng'],['Tai dán','Không áp dụng'],['Tai gẩy','Không áp dụng']]:
        [['Tai cài (cao)',mm(dt.tuck)],['Tai dán (rộng)',mm(dt.glue)],['Tai gẩy (cao)',mm(dt.dust)]];
      const second=day?[['Mấu đáy E',mm(dt.bottomE)],['Cao đáy D',mm(dt.bottomD)],['G khóa đáy / R bo',mm(dt.bottomG)+' / '+mm(dt.bottomR)]]:
        flat?[['Mấu đáy E','Không áp dụng'],['R bo tai cài','Không áp dụng'],['Khe khóa / hạ gân','Không áp dụng']]:
        [['R bo tai cài',mm(dt.radius)],['Khe khóa (sâu)',mm(dt.lockDepth)],['Hạ gân',mm(dt.lockStep)]];
      engineering=[...first,...second,
        ['Khe ngang giữa cột',hasGap(dt.hasX,dt.gapX)],['Khe dọc giữa hàng',hasGap(dt.hasY,dt.gapY)],
        day?['Khe trong cặp',hasGap(dt.hasPair,dt.gapPair)]:flat?['Khe trong cặp','Không áp dụng']:['Lồng tai cài',dt.nested?'Có':'Không'],
        ['Nhíp in (dưới)',mm(dt.grip)],['Mượn nhíp áp dụng',mm(dt.borrow)+(dt.borrowInput!=null&&dt.borrowInput!==dt.borrow?' · nhập '+mm(dt.borrowInput):'')],['Nhíp lấn vào khuôn',mm(dt.gripInside)]];
    }else{
      engineering=[['Tai cài (cao)','—'],['Tai dán (rộng)','—'],['Tai gẩy (cao)','—'],['Mấu đáy E','—'],['Cao đáy D','—'],['G khóa đáy / R bo','—'],['Khe ngang giữa cột','—'],['Khe dọc giữa hàng','—'],['Khe trong cặp','—'],['Nhíp in (dưới)',mm(s.grip)],['Mượn nhíp áp dụng','—'],['Nhíp lấn vào khuôn','—']];
    }
    const cellW=IW/3;
    function compactGrid(items,top,height){
      for(let i=0;i<items.length;i++){
        const col=i%3,row=Math.floor(i/3),x=M+col*cellW,y=top+row*height;
        box(x,y,cellW,height,row%2===0?C.light:null,C.border,.45);
        write(items[i][0],x+7,y+7.5,7.3,'N',C.muted,cellW-14);
        write(items[i][1],x+7,y+height-2.3,9.1,'B',C.ink,cellW-14,'left',8.2);
      }
    }
    compactGrid(engineering,547,19);
    const detailNote=!dt?'Hồ sơ cũ hoặc thiếu thông số CAD phù hợp: không suy diễn kích thước.':
      'Khe là thông số dàn đã đặt, không phải khoảng cách dao nhỏ nhất. '+(carton?(dt.cartonHalf?'2 mảnh giống nhau/hộp; định mức đã tính 2 mảnh.':'Kích thước danh nghĩa theo đường cấn; duyệt mẫu gấp.'):bag?'Duyệt mẫu nếp đáy và lỗ quai sau khi gập.':glue&&dt.gdTopRelief!=null?'Khoét sâu × rộng (mm): tai gẩy '+fmt(dt.gdTopRelief)+' × '+fmt(dt.gdTopSlot)+'; đáy '+fmt(dt.gdBottomRelief)+' × '+fmt(dt.gdBottomSlot)+'. Duyệt mẫu gấp/dán.':glue?'Đáy dán: duyệt mẫu gấp/dán trước sản xuất.':day&&dt.dayRootR!=null?'R chân nắp / đáy: '+mm(dt.dayTopRootR)+' / '+mm(dt.dayRootR)+'.':day||flat?'':'Hộp cài 2 đầu không có mấu đáy E.');
    write(detailNote,M,631,7.3,'N',C.muted,IW);
    if((glue||carton)&&dt.gdReduced?.length)write('CẢNH BÁO: R thực tế giảm để vừa cạnh. Xem chi tiết trên BoxGrid.',M,640,7.2,'B',C.cut,IW);
    if(rule)write('QT-TK-BB-01 Rev.01 · '+(rule.needsReview?'TĐKT: cần kiểm tra quy cách và duyệt mẫu trước sản xuất.':'Đối chiếu trong dải; vẫn cần duyệt mẫu thực tế.'),M,640,7.2,rule.needsReview?'B':'N',rule.needsReview?C.cut:C.muted,IW);
    section('THÔNG SỐ KỸ THUẬT & SẢN LƯỢNG',650);
    const matLabel=s.materialGrade||((s.stockRows||[]).some(v=>v.gsm>0)?text(s.material).replace(/\s*\d+(?:[.,]\d+)?\s*g\/m[²2]/gi,'').replace(/\s*·\s*(?=\+|$)/g,' ').trim():s.material||'—');
    // Compact source descriptors keep the numeric caliper and its qualification legible.
    const caliperLabel=text(s.thickness||'—')
      .replace('ước tính cộng lớp (chưa tính keo/nén)','ước tính, chưa keo/nén')
      .replace(/Nội suy mức cao theo bảng cung cấp/gi,'nội suy mức cao')
      .replace(/Mức cao theo bảng cung cấp/gi,'mức cao tham khảo')
      .replace('ước tính theo bulk ngoài dải mẫu','ước tính ngoài dải')
      .replace('tấm sau bồi đo/nhập thực tế','sau bồi thực tế')
      .replace('giấy đo/nhập thực tế','giấy thực tế')
      .replace('carton đo/nhập thực tế','carton thực tế');
    const items=[
      ['Loại vật liệu',matLabel],[s.piecesPerProduct===2?'Số mảnh / bố trí':'Số bát / bố trí',(s.count?fmt(s.count)+(s.piecesPerProduct===2?' mảnh/tờ':' bát/tờ'):'—')+(s.rows&&s.cols?' · '+fmt(s.rows)+' × '+fmt(s.cols)+' hàng/cột':'')],['Sản lượng',s.piecesPerProduct===2?field(s.qty,' hộp')+' · '+field(s.requiredPieces,' mảnh'):field(s.qty,' sản phẩm')],
      ['Độ dày tham khảo',caliperLabel],['Bù trừ',s.comp||'—'],['Dự phòng',field(s.waste,'%')],
      ['Bleed',s.bleed==null?'—':s.bleed?'+'+fmt(s.bleedMm??2)+' mm':'Tắt'],['Khoảng ốc ngang / dọc',s.markX!=null||s.markY!=null?mm(s.markX)+' / '+mm(s.markY):'—'],['Tờ in / phôi cần',field(s.printSheets,' tờ')]
    ];
    compactGrid(items,659,18.5);
    section('ĐỊNH MỨC GIẤY & KHỔ XẢ ĐÃ CHỌN',729);
    const widths=[77,50,90,90,49,64,57,IW-477];
    const hd=['Vật tư','GSM','Khổ xả (mm)',s.stockRows?.some(z=>z.source==='roll')?'Mẹ/nhóm (mm)':'Khổ mẹ (mm)',s.stockRows?.some(z=>z.source==='roll')?'Tờ/nhóm':'Tờ/mẹ','SL mua','Hao (%)','KL (kg)'];
    let xx=M;box(M,738,IW,15,C.purple);hd.forEach((v,i)=>{write(v,xx+widths[i]/2,748.5,7.5,'B',C.white,widths[i]-6,'center',7);xx+=widths[i]});
    const stocks=(Array.isArray(s.stockRows)?s.stockRows.slice(0,2):[]).filter(a=>a&&typeof a==='object');
    if(!stocks.length)stocks.push({label:'Chưa chọn'});
    stocks.forEach((z,j)=>{const y=753+j*15;box(M,y,IW,15,j%2===0?C.light:null,C.border,.5);let x=M;const values=[z.label||'Giấy',z.gsm>0?fmt(z.gsm):'Chưa nhập',z.pieceWidth&&z.pieceHeight?fmt(z.pieceWidth)+' × '+fmt(z.pieceHeight):'—',z.w&&z.h?fmt(z.w)+' × '+fmt(z.h):'—',field(z.count),z.source==='roll'?field(z.meters,' m'):field(z.sheets),z.eff!=null?fmt(100-z.eff):'—',field(z.weightKg)];values.forEach((v,i)=>{write(v,x+widths[i]/2,y+10.6,8.1,i===5?'B':'N',C.ink,widths[i]-6,'center',7.3);if(i>0)line(x,y,x,y+15,C.border,.45);x+=widths[i]})});
    const noteY=stocks.length===2?791:776;
    write(stocks.some(z=>!(z.gsm>0))?'GSM chưa nhập: bổ sung định lượng thực tế để tính khối lượng.':(s.costPlan||stocks.some(z=>z.source==='roll'))?'Khối lượng mua theo phương án chọn; gồm hao cuộn/nguyên ram nếu đặt.':'Khối lượng dự kiến theo khổ mẹ và GSM; chưa cộng keo, mực, lớp phủ.',M,noteY,7.1,'N',C.muted,IW);
    const warning=[s.negativeGap?'Khe âm: kiểm tra giao dao.':'',dt?.gripMarkRisk?'Nhíp có thể chạm ốc bế.':''].filter(Boolean).join(' ');
    write(warning?('CẢNH BÁO: '+warning+' Kiểm tra file CAD 1:1.'):'Kiểm tra mẫu gấp, bù cấn và file CAD 1:1 trước khi sản xuất.',M,noteY+9,7.1,warning?'B':'N',warning?C.cut:C.muted,IW);
    line(M,805,W-M,805,C.border,.7);
    ['THIẾT KẾ','KỸ THUẬT','SẢN XUẤT'].forEach((v,i)=>{const center=M+IW*(i+.5)/3;write(v,center,815,8,'B',C.purple,IW/3-8,'center');line(center-48,826,center+48,826,C.border,.6)});

    // Keep the production drawing and technical dimensions on the original A4.
    // Add a second A4 page to the same PDF only for a valid saved quotation.
    const pageStreams=[stream];
    const cp=s.costPlan;
    if(cp?.version===1&&cp.selected&&Number.isFinite(cp.selected.total)&&Number.isFinite(cp.selected.unit)&&Array.isArray(cp.tiers)&&cp.tiers.length<=9){
      stream='';const price=v=>Number.isFinite(v)?Math.round(v).toLocaleString('vi-VN')+' đ':'—';
      box(M,20,5,28,C.gold);write('BOXGRID',M+12,31,13,'B',C.purple);write('THÀNH ĐẠI  |  ĐẠI VIỆT DESIGN',M+12,44,8,'B',C.muted);write('PHIẾU KỸ THUẬT · A4 · 2/2',W-M,44,8,'B',C.purple,200,'right');
      line(M,52,W-M,52,C.purple,.8);write('DỰ TOÁN GIÁ THÀNH & KHỔ GIẤY',M,73,15,'B',C.purple,IW);
      write(r.code||'Chưa có mã',M,91,11,'B',C.ink,IW*.65);write('Sản lượng chọn: '+fmt(cp.qty)+' SP',W-M,91,10,'B',C.muted,IW*.33,'right');
      write(name,M,104,9,'N',C.muted,IW);
      const sel=cp.selected,rate=cp.rates||{},wCard=(IW-8)/2;
      box(M,117,wCard,54,C.light,C.border);box(M+wCard+8,117,wCard,54,C.light,C.border);
      write('GIÁ THÀNH / SẢN PHẨM',M+9,132,8.5,'B',C.muted,wCard-18);write(price(sel.unit),M+9,154,20,'B',C.purple,wCard-18,'left',13);
      write('TỔNG CHI PHÍ DỰ TOÁN',M+wCard+17,132,8.5,'B',C.muted,wCard-18);write(price(sel.total),M+wCard+17,154,20,'B',C.purple,wCard-18,'left',13);
      section('KHỔ GIẤY ĐÃ CHỌN & ĐỊNH MỨC MUA',191);
      const stockTable=(rows,cols,headers,y,height=22)=>{
        box(M,y,IW,height,C.purple);let x=M;headers.forEach((a,i)=>{write(a,x+cols[i]/2,y+height*.68,8,'B',C.white,cols[i]-6,'center',7);x+=cols[i]});
        rows.forEach((row,j)=>{const at=y+(j+1)*height;box(M,at,IW,height,j%2===0?C.light:null,C.border,.45);let x=M;row.forEach((v,i)=>{write(v,x+cols[i]/2,at+height*.68,8.8,i===0||i===row.length-1?'B':'N',C.ink,cols[i]-6,'center',7.2);if(i)line(x,at,x,at+height,C.border,.45);x+=cols[i]})})
      };
      let ms=[sel.main,sel.wave].filter(Boolean);
      stockTable(ms.map((z,i)=>[i?'Carton bồi':z.source==='roll'?'Giấy cuộn':'Giấy ram/tấm',fmt(z.w)+' × '+fmt(z.h),fmt(z.count),z.source==='roll'?fmt(z.meters)+' m':fmt(z.bought)+' tờ',fmt(z.kg),price(z.unitPrice??z.price)+(z.basis==='sheet'?'/tờ':'/kg'),price(z.paper+z.sheeting)]),[78,82,44,79,60,85,IW-428],['Vật tư','Khổ (mm)','Tờ/nhóm','SL mua','Kg','Đơn giá','Tiền vật tư'],204,24);
      write('Khổ tờ in / xả thực tế '+dim(s.printWidth,s.printHeight)+' · '+fmt(s.count)+' bát/mảnh · '+fmt(sel.printSheets)+' tờ cần (gồm bù hao/chạy thử).',M,282,8.5,'N',C.muted,IW);
      if(sel.main?.source==='roll'&&Number.isFinite(sel.main.trim))write('Xén mép cuộn '+fmt(sel.main.trim)+' mm/cạnh · Dư '+fmt(sel.main.webRemainder)+' mm · Hao xả '+fmt(100-sel.main.eff)+'%.',M,294,8,'B',C.ink,IW,'left',7.2);
      section('CƠ CẤU GIÁ THÀNH ĐƠN HÀNG',306);
      const detailed=Array.isArray(sel.productionFees)&&sel.productionFees.length===7;
      let tierY=485,tierHeight=23;
      if(detailed){
        const charges=[['Giấy / carton','',sel.paper],['Phí xả cuộn','',sel.sheeting],
          ...sel.productionFees.map(f=>[f.label,Number(f.rate).toLocaleString('vi-VN',{maximumFractionDigits:6})+' đ/SP',f.total]),
          ['Khuôn bế',price(sel.die)+'/lô',sel.die],['Tổng dự toán','',sel.total]];
        // Compact rate/amount table: all eleven rows and up to nine quantity
        // tiers fit the same second A4 page with the original footer intact.
        const rh=15,tableY=318,cols=[IW*.44,IW*.27,IW*.29];
        stockTable(charges.map(([label,rate,amount])=>[label,rate||'—',price(amount)]),cols,['Công đoạn / vật tư','Đơn giá','Thành tiền'],tableY,rh);
        section('GIÁ THEO MỨC SỐ LƯỢNG ĐƠN HÀNG',512);
        tierY=525;tierHeight=20;
      }else{
        // Historical cost plans retain the original itemization exactly.
        const list=[['Giấy / carton',sel.paper],['Phí xả cuộn',sel.sheeting],['Bản in · '+cp.machine,sel.plate],['Gia công',sel.finishing],['Khuôn bế',sel.die],['Tổng dự toán',sel.total]];
        list.forEach(([label,value],i)=>{const y=318+i*22;box(M,y,IW,22,i===5?C.light:i%2===0?C.light:null,C.border,.5);write(label,M+9,y+15,10,i===5?'B':'N',C.ink,IW*.63);write(price(value),W-M-9,y+15,10,'B',C.ink,IW*.32,'right')});
        section('GIÁ THEO MỨC SỐ LƯỢNG ĐƠN HÀNG',472);
      }
      stockTable(cp.tiers.map(z=>[fmt(z.qty)+(z.qty===cp.qty?' *':''),fmt(z.printSheets),fmt(z.mainKg)+(z.waveKg!=null?' + '+fmt(z.waveKg):''),price(z.total),price(z.unit),price(z.bestUnit)]),[74,66,106,106,95,IW-447],['Sản phẩm','Tờ cần','Kg giấy (+sóng)','Tổng giá','Đ/SP đã chọn','Đ/SP tối ưu'],tierY,tierHeight);
      const lastY=tierY+(cp.tiers.length+1)*tierHeight;
      write('* Sản lượng của hồ sơ. Giá Đ/SP đã chọn dùng khổ đã lưu; cột tối ưu tính lại khổ theo từng mức.',M,lastY+15,8,'N',C.muted,IW,'left',7.2);
      const src=sel.main?.supplier;
      const rateDesc=src?(sel.main.quoteLabel+' · '+price(sel.main.unitPrice)+(sel.main.basis==='sheet'?'/tờ':'/kg')+' · Tây Sơn '+sel.main.quoteDate+(sel.main.adjusted?' · giá đã chỉnh':'')+(sel.main.estimated?' · quy đổi dự toán':'')):'Đơn giá theo nhập tay · giấy '+price(sel.main?.price)+'/kg';
      write(rateDesc,M,lastY+29,8,'N',C.muted,IW,'left',7.2);
      write(src?'Giá giấy Tây Sơn đã gồm VAT 8%; khoản khác theo giá nhập. Chưa gồm vận chuyển và lợi nhuận.':'VAT theo đơn giá nhập (không cộng riêng); chưa gồm vận chuyển, lợi nhuận, chi phí chưa khai báo.',M,lastY+42,8,'N',C.muted,IW,'left',7.2);
      write('Kiểm tra khổ máy, chiều giấy/sóng và giá thực tế trước khi chốt sản xuất.',M,lastY+55,8,'B',C.purple,IW);
      line(M,805,W-M,805,C.border,.7);write('DỰ TOÁN NỘI BỘ · LƯU CÙNG PHIẾU KỸ THUẬT',M,818,8,'B',C.purple,IW);
      pageStreams.push(stream);
    }

    // Assemble byte-accurate PDF with embedded fonts.
    const objects=[null];const add=v=>{objects.push(v);return objects.length-1};
    const str=v=>typeof v==='string'?bytes(v):v;
    const stm=(data,extra='')=>{const b=str(data);return concat([bytes('<< /Length '+b.length+' '+extra+' >>\nstream\n'),b,bytes('\nendstream')])};
    const catalog=add(''),pages=add(''),pageRefs=pageStreams.map(st=>({page:add(''),content:add(stm(st))}));
    function makeFont(f){
      const raw=Uint8Array.from(atob(f.data),x=>x.charCodeAt(0)),file=add(stm(raw,'/Length1 '+raw.length));
      const descriptor=add('<< /Type /FontDescriptor /FontName /'+f.name+' /Flags 32 /FontBBox ['+f.bbox.join(' ')+'] /ItalicAngle 0 /Ascent '+f.ascent+' /Descent '+f.descent+' /CapHeight 720 /StemV 85 /FontFile2 '+file+' 0 R >>');
      const glyphs=new Map();for(const [u,a] of Object.entries(f.map))if(!glyphs.has(a[0]))glyphs.set(a[0],{u:+u,w:a[1]});
      const sorted=[...glyphs].sort((a,b)=>a[0]-b[0]);
      const cw=sorted.map(([id,v])=>id+' ['+v.w+']').join(' ');
      const cid=add('<< /Type /Font /Subtype /CIDFontType2 /BaseFont /'+f.name+' /CIDSystemInfo << /Registry (Adobe) /Ordering (Identity) /Supplement 0 >> /FontDescriptor '+descriptor+' 0 R /CIDToGIDMap /Identity /DW 1000 /W ['+cw+'] >>');
      const h=n=>n.toString(16).padStart(4,'0').toUpperCase();
      let cmap='/CIDInit /ProcSet findresource begin\n12 dict begin\nbegincmap\n/CIDSystemInfo << /Registry (Adobe) /Ordering (UCS) /Supplement 0 >> def\n/CMapName /BoxGridUnicode def\n/CMapType 2 def\n1 begincodespacerange\n<0000> <FFFF>\nendcodespacerange\n';
      for(let i=0;i<sorted.length;i+=80){const a=sorted.slice(i,i+80);cmap+=a.length+' beginbfchar\n'+a.map(([gid,v])=>'<'+h(gid)+'> <'+h(v.u)+'>').join('\n')+'\nendbfchar\n'}
      cmap+='endcmap\nCMapName currentdict /CMap defineresource pop\nend\nend\n';const unicode=add(stm(cmap));
      return add('<< /Type /Font /Subtype /Type0 /BaseFont /'+f.name+' /Encoding /Identity-H /DescendantFonts ['+cid+' 0 R] /ToUnicode '+unicode+' 0 R >>');
    }
    const N=makeFont(fonts.N),B=makeFont(fonts.B);
    // The Drive copy can carry an ordinary PDF attachment so the two-file
    // archive remains editable in BoxGrid. Standalone production PDFs omit it.
    let attachments='';
    if(typeof archiveJson==='string'&&archiveJson.length){
      const data=bytes(archiveJson);
      const embedded=add(stm(data,'/Type /EmbeddedFile /Subtype /application#2Fjson /BoxGridProfile 1'));
      const spec=add('<< /Type /Filespec /F (ho-so-boxgrid.json) /UF (ho-so-boxgrid.json) /Desc (BoxGrid editable profile) /EF << /F '+embedded+' 0 R >> >>');
      attachments=' /Names << /EmbeddedFiles << /Names [(ho-so-boxgrid.json) '+spec+' 0 R] >> >>';
    }
    objects[catalog]='<< /Type /Catalog /Pages '+pages+' 0 R'+attachments+' >>';
    objects[pages]='<< /Type /Pages /Count '+pageRefs.length+' /Kids ['+pageRefs.map(p=>p.page+' 0 R').join(' ')+'] >>';
    for(const {page,content} of pageRefs)objects[page]='<< /Type /Page /Parent '+pages+' 0 R /MediaBox [0 0 '+q(W)+' '+q(H)+'] /CropBox [0 0 '+q(W)+' '+q(H)+'] /Resources << /Font << /N '+N+' 0 R /B '+B+' 0 R >> >> /Contents '+content+' 0 R >>';
    const chunks=[bytes('%PDF-1.4\n'),new Uint8Array([37,226,227,207,211,10])],offsets=[0];let size=chunks.reduce((a,b)=>a+b.length,0);
    for(let i=1;i<objects.length;i++){const v=concat([bytes(i+' 0 obj\n'),str(objects[i]),bytes('\nendobj\n')]);offsets.push(size);chunks.push(v);size+=v.length}
    chunks.push(bytes('xref\n0 '+offsets.length+'\n0000000000 65535 f \n'+offsets.slice(1).map(n=>String(n).padStart(10,'0')+' 00000 n \n').join('')+'trailer\n<< /Root '+catalog+' 0 R /Size '+offsets.length+' >>\nstartxref\n'+size+'\n%%EOF\n'));
    return concat(chunks);
  }
  return {capture,snapshot,hasSnapshot,pdf,filename};
})();
