const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),cp=require('node:child_process');
const ctx=vm.createContext({console,assert,TextEncoder,Uint8Array,Blob,atob,Intl,localStorage:{getItem(){return null},setItem(){}},document:{querySelector(){return null}}});
for(const f of ['templates.js','pro-engine.js','pro-export.js','technical-fonts.js','technical-pdf.js','pro-ui.js','paper-cost-engine.js','integrated-cost.js'])vm.runInContext(fs.readFileSync('dist/'+f,'utf8'),ctx,{filename:f});
const pdf=vm.runInContext(String.raw`(()=>{
 const cfg={...IntegratedCost.base,ramFullSize:false,source:'roll',rollStock:'860',rollTrim:0,rollFullWidth:true,rollLoss:0,cartonPrice:16000};
 const settings={...Pro.fresh('cai'),w:100,d:50,h:100,gsm:400,paperCutW:420,paperCutH:570,paperRotate:false};
 const original=Pro.calc(settings);
 const visible={CUT:true,CREASE:true,MARK:true,DIM:true,BOARD:true,FLUTE:true};
 const r=Pro.calc(settings);IntegratedCost.prepare(r,cfg);assert(r.costContext.active,r.costContext.error);
 proSelectedStock={};restoreStockChoices(r);let f=stockChoice(r,'main'),actual=actualProduction(r);
 assert.equal(f.pieceW,430);assert.equal(actual.pp.cw,430);assert.equal(actual.pp.ch,570);
 assert.equal(actual.l.w,original.l.w);assert.equal(actual.l.h,original.l.h);
 const normalize=(r,type)=>r.paths.filter(a=>a.type===type).map(a=>a.cmd.map(c=>c.map((v,i)=>i===0?v:Math.round((v-(i%2?(r.pp.cw-r.l.w)/2:r.pp.topMargin))*1e5)/1e5)));
 const same=(a,b,k)=>{const x=normalize(a,k),y=normalize(b,k);assert.equal(x.length,y.length);x.forEach((z,i)=>{assert.equal(z.length,y[i].length);z.forEach((c,j)=>{assert.equal(c[0],y[i][j][0]);c.slice(1).forEach((v,t)=>assert(Math.abs(v-y[i][j][t+1])<.00003))})})};
 for(const k of ['CUT','CREASE','MARK'])same(actual,original,k);
 assert(actual.notes.some(n=>n.text.includes('430 × 570 mm')&&n.text.includes('CUỘN 860')));
 assert(!actual.notes.some(n=>n.text.includes('420 × 570 mm')));
 const noDims={CUT:true,CREASE:true,DIM:false,FLUTE:false};
 assert(Pro.svg(actual,noDims,false,true).includes('width="430mm" height="570mm"'));
 const drawing=ProExport.pdf(actual,noDims,'HT001_100x50x100');
 const box=drawing.match(/\/TrimBox \[([^\]]+)\]/)[1].split(' ').map(Number);assert(Math.abs((box[2]-box[0])*25.4/72-430)<.001);
 assert(ProExport.jsx(actual,visible).includes('"w":430,"h":570'));
 const stock=stockSnapshot(r,'main'),record={id:'actual',code:'HT001_100x50x100',type:Pro.label.cai,w:r.l.w,h:r.l.h,pro:r.p,proResolved:r.p,productDimensions:[100,50,100],production:{actualSheet:true,count:r.p.count,rows:r.l.rows,cols:r.l.cols,quantity:r.p.qty,printSheets:r.printSheets,printWidth:actual.pp.cw,printHeight:actual.pp.ch,main:stock},costPlan:IntegratedCost.snapshot(r,f,null)};
 const s=TechnicalSheet.capture(record);assert.equal(s.printWidth,430);assert.equal(s.diagram.width,430);assert.equal(s.paperStock.pieceW,430);assert.equal(s.costPlan.selected.main.pieceWidth,430);
 let saved=Pro.fromRecord(record);assert.deepEqual(saved.paths,actual.paths);assert.equal(saved.pp.cw,430);
 const trimmed=Pro.calc(settings);IntegratedCost.prepare(trimmed,{...cfg,rollTrim:5});proSelectedStock={};restoreStockChoices(trimmed);assert.equal(actualProduction(trimmed).pp.cw,425);
 const lam=Pro.calc({...settings,wave:true,waveGsm:450,flute:'E'});IntegratedCost.prepare(lam,{...cfg,source:'both'});
 assert(lam.costContext.active,lam.costContext.error);
 proSelectedStock={};restoreStockChoices(lam);
 const roll=lam.pp.fits.findIndex(f=>f.source==='roll');assert(roll>=0);
 chooseStock(lam,'main',String(roll));let lf=stockChoice(lam,'main'),lw=stockChoice(lam,'wave'),la=actualProduction(lam);
 assert.equal(lam.pp.wave.cw,lf.pieceW-6);assert.equal(la.pp.wave.cw,lf.pieceW-6);
 const q=IntegratedCost.snapshot(lam,lf,lw);assert(q);assert.equal(q.selected.wave.pieceWidth,lf.pieceW-6);assert(q.tiers.every(t=>t.bestUnit<=t.unit+1e-6));
 let ram=lam.pp.fits.findIndex(f=>f.source==='ram');assert(ram>=0);chooseStock(lam,'main',String(ram));assert.equal(actualProduction(lam).pp.cw,420);assert.equal(lam.pp.wave.cw,414);
 // Rotation changes the vertical dimension, and the bottom margin and gripper
 // are recomputed at the same scale; the outlines and dimensions remain intact.
 const rot=Pro.calc({...settings,paperRotate:true});IntegratedCost.prepare(rot,{...cfg,rollStock:'1200'});let rf=rot.pp.fits.find(f=>f.cut.rot);assert(rf);let ra=Pro.production(rot,rf,null);assert.equal(ra.pp.ch,rf.pieceH);assert.equal(ra.pp.cw,rf.pieceW);same(ra,rot,'CUT');
 // The day model's separate paper planning engine also honors physical sheet.
 const day=Pro.calc({...Pro.fresh('day'),gsm:350});IntegratedCost.prepare(day,{...cfg,rollStock:'860;1000;1200;1400'});assert(day.costContext.active,day.costContext.error);const da=Pro.production(day,day.pp.best,null);assert.equal(da.pp.cw,day.pp.best.pieceW);assert.equal(da.pp.ch,day.pp.best.pieceH);same(da,day,'CUT');
 return TechnicalSheet.pdf(record);
})()`,ctx);
fs.writeFileSync('/tmp/boxgrid-actual-sheet.pdf',Buffer.from(pdf));
const txt=cp.execFileSync('pdftotext',['-layout','/tmp/boxgrid-actual-sheet.pdf','-'],{encoding:'utf8'});
assert(txt.includes('430 × 570'));assert(!txt.includes('420 × 570'));assert(!/khổ yêu cầu/i.test(txt));
console.log('Verified selected actual sheet in CAD, 1:1 PDF TrimBox, SVG/JSX, technical sheet, saved records, trim changes, rotation, laminated wave size, ranking and RAM reset.');
