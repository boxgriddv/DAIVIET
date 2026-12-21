const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const ctx=vm.createContext({console,assert});
for(const f of ['templates.js','pro-engine.js'])vm.runInContext(fs.readFileSync('dist/'+f,'utf8'),ctx);
const previews=vm.runInContext(`(()=>{
 const base=Pro.fresh('glue'),eps=1e-6;
 function points(path){let a=[],prev;for(const c of path.cmd){if(c[0]==='C'){for(let i=1;i<=20;i++){let t=i/20,u=1-t;a.push([u*u*u*prev[0]+3*u*u*t*c[1]+3*u*t*t*c[3]+t*t*t*c[5],u*u*u*prev[1]+3*u*t*t*c[4]+3*u*u*t*c[2]+t*t*t*c[6]])}prev=c.slice(5)}else{prev=c.slice(1);a.push(prev)}}return a.filter((v,i)=>!i||Math.hypot(...sub(v,a[i-1]))>eps)}
 const sub=(a,b)=>[a[0]-b[0],a[1]-b[1]],cross=(a,b)=>a[0]*b[1]-a[1]*b[0];
 function intersects(a,b,self=false){for(let i=0;i<a.length;i++)for(let j=self?i+2:0;j<b.length;j++){if(self&&i===0&&j===a.length-1)continue;const p=a[i],u=sub(a[(i+1)%a.length],p),q=b[j],v=sub(b[(j+1)%b.length],q),d=cross(u,v);if(Math.abs(d)<1e-9)continue;const t=cross(sub(q,p),v)/d,s=cross(sub(q,p),u)/d;if(t>eps&&t<1-eps&&s>eps&&s<1-eps)return true}return false}
 function near(a,b){assert(Math.abs(a-b)<1e-5,a+' != '+b)}
 function check(r){
   const cuts=r.paths.filter(x=>x.type==='CUT'&&x.closed).map(points);
   assert.equal(cuts.length,r.p.count);for(let i=0;i<cuts.length;i++){assert(!intersects(cuts[i],cuts[i],true));for(let j=i+1;j<cuts.length;j++)assert(!intersects(cuts[i],cuts[j]),'cut crossing at '+i+'/'+j);}
 }
 for(const [w,d,h] of [[58,58,110],[100,50,100],[50,50,100],[130,80,160],[200,100,250]]){
  for(let turn=0;turn<4;turn++){
   const q={...base,w,d,h,turn,count:2,paperStock:'1500x2000;2000x3000'},r=Pro.calc(q),s=GlueBottom.shape(r.p),g=GlueBottom.geometry(r.p),alt=GlueBottom.geometry(r.p,true),l=r.l;
   assert(l.paired);assert.equal(l.rows*l.cols*2,2);assert.equal(r.printSheets,5150);
   near(l.bw,s.w);near(l.bh,2*(r.p.h+s.depth)+Math.max(s.T,2*r.p.gdDust)+r.p.gap);
   // The bottom profile and the diagonal scores are exactly identical
   // in both variants; only the upper lid and dust positions differ.
   const bottomCmds=g=>g.paths[0].cmd.filter(cmd=>cmd.slice(1).every((v,i)=>i%2===0||v>=s.B-r.p.gdBottomRelief-1e-6));
   assert.deepEqual(bottomCmds(g),bottomCmds(alt));
   assert.deepEqual(g.paths.filter(a=>a.type==='CREASE'&&a.cmd.every(c=>c[2]>=s.B-r.p.gdBottomRelief-1)),alt.paths.filter(a=>a.type==='CREASE'&&a.cmd.every(c=>c[2]>=s.B-r.p.gdBottomRelief-1)));
   const lidCenter=g=>g.paths.filter(x=>x.type==='CREASE'&&x.cmd.every(c=>Math.abs(c[2]-r.p.gdTuck)<eps))[0].cmd.reduce((v,c)=>v+c[1],0)/2;
   near(lidCenter(g),s.x[0]+w/2);near(lidCenter(alt),s.x[2]+w/2);
   for(const geo of [g,alt]){
    assert.equal(geo.radii.filter(x=>x.tag==='Khoét chân đáy').length,6);
    assert.equal(geo.radii.filter(x=>x.tag==='Khoét chân tai gẩy').length,geo===g?2:4);
    for(const a of geo.radii.filter(x=>x.tag.startsWith('Khoét')))near(a.actual,.38);
    const cmds=geo.paths[0].cmd;
    near(cmds.filter(c=>Math.abs(c.at(-1)-(s.B-r.p.gdBottomRelief))<eps&&c[0]==='C').length,3);
    assert(!intersects(points(geo.paths[0]),points(geo.paths[0]),true));
    assert(!intersects(points(geo.bleed),points(geo.bleed),true));
   }
   check(r);
  }
 }
 for(let c of [2,4,6,8,10,12]){let r=Pro.calc({...base,count:c,paperStock:'3000x4000'});assert.equal(r.l.rows*r.l.cols*2,c);check(r);}
 // 4-up: second pair reflected sideways, no offset of seam within each pair.
 for(const turn of [0,1,2,3]){
  let r=Pro.calc({...base,w:58,d:58,h:110,count:4,turn,paperStock:'1500x2000'}),s=GlueBottom.shape(r.p),l=r.l,g=GlueBottom.geometry(r.p);
  near(l.bw,s.w);assert.equal(l.cols,turn%2?1:2);assert.equal(l.rows,turn%2?2:1);
  let crease=g.paths.find(a=>a.type==='CREASE'&&a.cmd.every(c=>Math.abs(c[1]-s.x[0])<eps));
  const map=i=>CaiPlan.transformedPath(crease,r.p,l,i).cmd[0].slice(1),f=map(0),m=map(2);
  if(turn===0)near(f[0]+m[0],l.w);if(turn===1)near(f[1]+m[1],l.h);
  if(turn===2)near(f[0]+m[0],l.w);if(turn===3)near(f[1]+m[1],l.h);
  check(r);
 }
 const c=Pro.calc({...base,count:2,custom:true,rows:2,cols:3,paperStock:'3000x4000'});assert.equal(c.p.count,12);check(c);
 const opt=Pro.calc({...base,count:4,paperStock:'3000x4000'},true);assert.equal(opt.p.count,4);assert.equal(Pro.calc(opt.p).p.count,4);check(opt);
 const single=Pro.calc(base,true);assert.equal(Pro.calc(single.p).p.count,1);
 assert.throws(()=>Pro.calc({...base,count:2,gap:-1}));
 assert.throws(()=>Pro.calc({...base,gdBottomRelief:5,gdBottomSlot:.1}));
 return [1,2,4].map(count=>Pro.svg(Pro.calc({...base,w:58,d:58,h:110,count,paperStock:'1500x2000'}),{CUT:true,CREASE:true,MARK:false,DIM:false,BLEED:false,FLUTE:false,BOARD:false},false,true));
})()`,ctx);
for(let i=0;i<3;i++)fs.writeFileSync('/tmp/boxgrid-ref-layout-'+[1,2,4][i]+'.svg',previews[i]);
console.log('Glue nesting: PDF 1/2/4 alignment and handed pairs, unchanged bottom profile, relief arcs, 4 rotations, 2–12 blanks, custom grid and optimizer passed.');
