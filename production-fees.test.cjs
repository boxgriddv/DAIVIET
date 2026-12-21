const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),cp=require('node:child_process');
const store=new Map([['boxgrid-integrated-cost-v1',JSON.stringify({plateK4:800000,plateK2:1400000,plateTK:2400000,plateSK:3800000,finSheet:1000,finBox:200,dieCost:120000,priceMode:'supplier'})]]);
const ctx=vm.createContext({console,assert,TextEncoder,Uint8Array,Blob,atob,Intl,localStorage:{getItem:k=>store.get(k)||null,setItem:(k,v)=>store.set(k,v)},document:{querySelector(){return null}}});
for(const f of ['templates.js','pro-engine.js','pro-export.js','technical-fonts.js','technical-pdf.js','pro-ui.js','paper-cost-engine.js','integrated-cost.js'])vm.runInContext(fs.readFileSync('dist/'+f,'utf8'),ctx,{filename:f});
const pdf=vm.runInContext(`(()=>{
 const config=IntegratedCost.config;
 assert.equal(config.offsetFee,0);assert.equal(config.dieCost,120000);
 assert(!('plateK4' in config));assert(!('finSheet' in config));assert(!('finBox' in config));
 const q={...Pro.fresh('cai'),w:100,d:50,h:100,material:0,gsm:400,count:2,qty:1234,wave:false};
 const cfg={...IntegratedCost.base,priceMode:'supplier',source:'both',allowEstimates:true,tiers:'100;200;300;400;500;600;700;800',dieCost:123456,
 offsetFee:120,flexoFee:30,filmFee:40,laminationFee:20,foilFee:5,diecutFee:80,laminationLabor:15};
 const calc=(p,c)=>{const r=Pro.calc(p);IntegratedCost.prepare(r,c);assert(r.costContext.active,r.costContext.error);return r};
 const r=calc(q,cfg),f=r.pp.best,s=IntegratedCost.snapshot(r,f,null);
 assert(s);assert.equal(s.selected.productionUnit,310);assert.equal(s.selected.productionTotal,310*1234);
 assert.equal(s.selected.productionFees.length,7);assert.equal(s.selected.plate,150*1234);assert.equal(s.selected.finishing,160*1234);
 assert.equal(s.selected.total,s.selected.paper+s.selected.sheeting+310*1234+123456);
 assert.equal(s.selected.unit,s.selected.total/1234);
 assert.equal(s.tiers.length,9);
 assert(s.tiers.every(t=>t.productionUnit===310&&t.productionTotal===t.qty*310&&t.bestUnit<=t.unit+1e-6));
 const z=calc(q,{...cfg,offsetFee:0,flexoFee:0,filmFee:0,laminationFee:0,foilFee:0,diecutFee:0,laminationLabor:0,plateK4:999999,plateK2:999999,finSheet:99999,finBox:99999});
 const zz=IntegratedCost.snapshot(z,z.pp.best,null);assert.equal(zz.selected.total,zz.selected.paper+zz.selected.sheeting+123456);assert.equal(s.mainName,zz.mainName);
 // Actual purchased sheets or waste do not increase the user-entered fee per completed product.
 const half=calc({...Pro.fresh('carton'),material:2,cartonHalf:true,w:200,d:100,h:100,waveGsm:450,qty:1001,count:2},{...cfg,cartonPrice:18000,makeReady:30});
 const h=IntegratedCost.snapshot(half,half.pp.best,null);
 assert.equal(h.selected.productionTotal,310*1001);assert.equal(h.selected.die,123456);
 const invalid=Pro.calc(q);IntegratedCost.prepare(invalid,{...cfg,filmFee:-1});assert(!invalid.costContext.active);
 IntegratedCost.set(cfg);assert.equal(IntegratedCost.config.offsetFee,120);
 proSelectedStock={};restoreStockChoices(r);const a=actualProduction(r),st=stockSnapshot(r,'main');
 const rec={id:'fees',code:'HT001_100x50x100',w:r.l.w,h:r.l.h,type:Pro.label.cai,pro:r.p,proResolved:r.p,productDimensions:[100,50,100],production:{actualSheet:true,count:r.p.count,rows:r.l.rows,cols:r.l.cols,quantity:r.p.qty,printSheets:r.printSheets,printWidth:a.pp.cw,printHeight:a.pp.ch,main:st},costPlan:s};
 rec.technicalSheet=TechnicalSheet.capture(rec);IntegratedCost.set({...cfg,offsetFee:900});assert.equal(TechnicalSheet.snapshot(rec).costPlan.selected.productionUnit,310);
 IntegratedCost.restore(rec);assert.equal(IntegratedCost.config.offsetFee,120);
 return TechnicalSheet.pdf(rec);
})()`,ctx);
const file='/tmp/boxgrid-production-fees.pdf';fs.writeFileSync(file,Buffer.from(pdf));
const info=cp.execFileSync('pdfinfo',[file],{encoding:'utf8'});assert(/Pages:\s+2\b/.test(info));
const text=cp.execFileSync('pdftotext',['-layout',file,'-'],{encoding:'utf8'});
for(const term of ['In offset','In flexo','Cán màng','Bồi','Ép nhũ','Công bế','Công bồi giấy','Khuôn bế','120 đ/SP','GIÁ THEO MỨC SỐ LƯỢNG ĐƠN HÀNG','DỰ TOÁN NỘI BỘ'])assert(text.includes(term),term);
assert(!text.includes('Bản in ·'));assert(!text.includes('Gia công'));
console.log('Production fees: 7 per-product rates, no legacy plate or generic finishing charges, fixed die once per lot, 9 tiers, half carton, validation, saved records and 2-page A4.');
