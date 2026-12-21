const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),cp=require('node:child_process');
const ctx=vm.createContext({console,TextEncoder,Uint8Array,Blob,atob,Intl,localStorage:{getItem(){return null},setItem(){}},document:{querySelector(){return null}},assert});
for(const f of ['templates.js','pro-engine.js','pro-export.js','technical-fonts.js','technical-pdf.js','pro-ui.js','paper-cost-engine.js','integrated-cost.js'])vm.runInContext(fs.readFileSync('dist/'+f,'utf8'),ctx,{filename:f});
const out=vm.runInContext(`(()=>{
 const r=Pro.calc({...Pro.fresh('cai'),w:100,d:50,h:100,material:0,wave:true,flute:'E',waveDir:0,gsm:400,waveGsm:450,count:2,qty:10000});
 const original={w:r.pp.cw,h:r.pp.ch,n:r.printSheets,shape:r.l.w};
 const cfg={...IntegratedCost.base,cartonPrice:16000,source:'both',makeReady:25,ramPrice:28000,rollPrice:20000,wholeRam:true};
 IntegratedCost.prepare(r,cfg);
 assert(r.costContext.active,r.costContext.error);
 assert.equal(r.pp.cw,original.w);assert.equal(r.pp.ch,original.h);assert.equal(r.l.w,original.shape);assert.equal(r.printSheets,original.n+25);
 assert(r.pp.fits.some(f=>f.source==='roll'));assert(r.pp.wave.fits.every(f=>f.source==='ram'));
 assert(r.pp.best.cost.total<=r.pp.fits.at(-1).cost.total);
 proSelectedStock={};restoreStockChoices(r);const ridx=r.pp.fits.findIndex(x=>x.source==='roll');chooseStock(r,'main',String(ridx));const main=stockChoice(r,'main'),wave=stockChoice(r,'wave');
 assert.equal(main.source,'roll');const chosen={...proSelectedStock};restoreStockChoices(r);assert.equal(stockChoice(r,'main').costId,chosen.main.costId);
 const cost=IntegratedCost.snapshot(r,main,wave);assert(cost.selected.main.meters>0);assert(cost.selected.wave.kg>0);assert.equal(cost.tiers.find(x=>x.qty===r.p.qty).total,cost.selected.total);
 assert.equal(cost.selected.total,cost.selected.paper+cost.selected.sheeting+cost.selected.plate+cost.selected.finishing+cost.selected.die);
 assert(cost.tiers.every(x=>x.bestUnit<=x.unit+1e-7));assert.equal(cost.selected.printSheets,r.printSheets);assert.equal(cost.selected.main.bought,Math.ceil(r.printSheets/main.count));
 const a=stockSnapshot(r,'main'),b=stockSnapshot(r,'wave');assert(a.source==='roll');assert(a.diagram.pieces.length===a.count);assert.equal(a.weightKg,cost.selected.main.kg);assert.equal(b.weightKg,cost.selected.wave.kg);
 const rec={id:'cost',code:'HT001_100x50x100',type:Pro.label.cai,w:r.l.w,h:r.l.h,pro:r.p,proResolved:r.p,productDimensions:[100,50,100],selectedStock:chosen,production:{count:r.p.count,rows:r.l.rows,cols:r.l.cols,quantity:r.p.qty,printSheets:r.printSheets,printWidth:r.pp.cw,printHeight:r.pp.ch,main:a,wave:b}};
 IntegratedCost.addToRecord(r,rec,main,wave);rec.technicalSheet=TechnicalSheet.capture(rec);
 assert(rec.technicalSheet.costPlan);assert.equal(rec.technicalSheet.paperStock.w,main.w);assert.equal(rec.technicalSheet.stockRows[0].meters,cost.selected.main.meters);
 const keep=JSON.stringify(rec.technicalSheet.costPlan);IntegratedCost.set({...cfg,rollPrice:99000},false);assert.equal(JSON.stringify(TechnicalSheet.snapshot(rec).costPlan),keep);
 // Direct carton half yields two pieces per product and never rolls.
 const half=Pro.calc({...Pro.fresh('carton'),cartonHalf:true,material:2,w:200,d:100,h:100,waveGsm:450,qty:1001,count:2});
 IntegratedCost.prepare(half,{...cfg,makeReady:0,source:'roll'});
 assert(half.costContext.active,half.costContext.error);assert(half.pp.fits.every(x=>x.source==='ram'));const h=IntegratedCost.snapshot(half,half.pp.best,null);assert(h.selected.main.known);assert.equal(h.selected.printSheets,Math.ceil(Math.ceil(1001*2/half.p.count)*(1+half.p.waste/100)));
 const no=Pro.calc({...r.p,waveGsm:0});IntegratedCost.prepare(no,cfg);assert.equal(IntegratedCost.snapshot(no,no.pp.best,no.pp.wave.best),null);
 // RAM quantity is real whole-ream purchase; can opt out of costing without changing CAD.
 const ram=Pro.calc({...r.p,wave:false});IntegratedCost.prepare(ram,{...cfg,source:'ram'});assert.equal(ram.pp.best.cost.bought%cfg.ramSize,0);
 return TechnicalSheet.pdf(rec);
})()`,ctx);
const f='/tmp/boxgrid-integrated-cost.pdf';fs.writeFileSync(f,Buffer.from(out));const info=cp.execFileSync('pdfinfo',[f],{encoding:'utf8'});assert(/Pages:\s+2\b/.test(info)&&info.includes('(A4)'));
const t=cp.execFileSync('pdftotext',['-layout',f,'-'],{encoding:'utf8'});for(const v of ['DỰ TOÁN GIÁ THÀNH','GIÁ THEO MỨC SỐ LƯỢNG','Đ/SP tối ưu','Cuộn','Carton','PHIẾU THÔNG SỐ SẢN XUẤT'])assert(t.includes(v),v);
console.log('Integrated cost: CAD dimensions unchanged, roll/ram, whole ream, combined laminated/half carton, tier ranking, selected stock archive and 2-page A4 verified.');
