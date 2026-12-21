// Tangent relief at a nominal score intersection. Circle stays entirely on
// the flap side, with an explicit anchor at the crease (cf. cai root).
const ScoreRoot=(()=>{
 const eps=1e-7, same=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])<eps;
 function arc(prev,p,next,R,dir){
  const P=[prev[0]-p[0],dir*(prev[1]-p[1])],Q=[next[0]-p[0],dir*(next[1]-p[1])];
  if(!(R>0)||same(prev,p)||same(next,p)||Math.abs(P[0]*Q[1]-P[1]*Q[0])<eps)return null;
  const left=P[0]<Q[0]?P:Q,right=left===P?Q:P;
  if(left[0]>eps||right[0]<-eps||right[0]-left[0]<eps)return null;
  for(let r=R;r>=R/32;r*=.8){
   // Where either edge is vertical preserve it, matching the cài 2 đầu.
   if(Math.min(Math.hypot(...P),Math.hypot(...Q))<2*r)continue;
   const cx=Math.abs(left[0])<eps?r:Math.abs(right[0])<eps?-r:0,cy=r;
   function tan(A,sg){let u=A[0]-cx,v=A[1]-cy,z=u*u+v*v;if(z<=r*r+eps)return null;
    let k=r*r/z,m=r*Math.sqrt(z-r*r)/z;
    const t=[[cx+k*u-m*v,cy+k*v+m*u],[cx+k*u+m*v,cy+k*v-m*u]];
    const B=t.sort((a,b)=>sg*(b[0]-a[0]))[0];
    let angle=Math.atan2(B[1]-cy,B[0]-cx);
    if(sg<0&&angle> -Math.PI/2)angle-=2*Math.PI;
    if(sg>0&&angle< -Math.PI/2)angle+=2*Math.PI;
    if(sg<0&&angle< -1.5*Math.PI-eps||sg>0&&angle>Math.PI/2+eps)return null;
    return angle;
   }
   const a=tan(left,-1),b=tan(right,1);
   if(a===null||b===null||a> -Math.PI/2+eps||b< -Math.PI/2-eps||b-a>Math.PI+1e-6)continue;
   let A=[cx+r*Math.cos(a),cy+r*Math.sin(a)],B=[cx+r*Math.cos(b),cy+r*Math.sin(b)];
   if((A[0]-left[0])*(-Math.sin(a))+(A[1]-left[1])*Math.cos(a)<eps||
      (right[0]-B[0])*(-Math.sin(b))+(right[1]-B[1])*Math.cos(b)<eps)continue;
   let angles=[a];for(const end of [-Math.PI/2,b]){let start=angles.at(-1),n=Math.ceil(Math.abs(end-start)/(Math.PI/2));for(let j=1;j<=n;j++)angles.push(start+(end-start)*j/n);}
   const xy=(u,v)=>[p[0]+u,p[1]+dir*v],nodes=angles.map((z,i)=>{
    const x=cx+r*Math.cos(z),y=cy+r*Math.sin(z),h0=i?4*r/3*Math.tan((z-angles[i-1])/4):0,h1=i<angles.length-1?4*r/3*Math.tan((angles[i+1]-z)/4):0;
    return [...xy(x,y),...xy(x+h0*Math.sin(z),y-h0*Math.cos(z)),...xy(x-h1*Math.sin(z),y+h1*Math.cos(z))];
   });
   if(left!==P)nodes.reverse().forEach(n=>{[n[2],n[4]]=[n[4],n[2]];[n[3],n[5]]=[n[5],n[3]]});
   return {nodes,r,apex:xy(cx,0)};
  }
  return null;
 }
 const inStraight=n=>n.length<6||same(n,n.slice(2,4)),outStraight=n=>n.length<6||same(n,n.slice(4,6));
 // Outer glue/side corners do not always admit a crease-tangent circle;
 // there use a conventional tangent fillet, constrained to the two edges.
 function edgeArc(prev,p,next,R){
  let A=[p[0]-prev[0],p[1]-prev[1]],B=[next[0]-p[0],next[1]-p[1]],l=Math.hypot(...A),m=Math.hypot(...B);
  if(l<eps||m<eps)return null;A=A.map(x=>x/l);B=B.map(x=>x/m);
  const z=Math.atan2(A[0]*B[1]-A[1]*B[0],A[0]*B[0]+A[1]*B[1]),f=Math.tan(Math.abs(z)/2);if(f<eps||f>1e5)return null;
  const r=Math.min(R,.45*Math.min(l,m)/f),d=r*f,sg=Math.sign(z),a=[p[0]-d*A[0],p[1]-d*A[1]],b=[p[0]+d*B[0],p[1]+d*B[1]],c=[a[0]-sg*r*A[1],a[1]+sg*r*A[0]],start=Math.atan2(a[1]-c[1],a[0]-c[0]),count=Math.ceil(Math.abs(z)/(Math.PI/2)),step=z/count,k=4*r/3*Math.tan(step/4);
  const nodes=Array.from({length:count+1},(_,i)=>{let t=start+i*step,x=c[0]+r*Math.cos(t),y=c[1]+r*Math.sin(t);if(i===0)[x,y]=a;if(i===count)[x,y]=b;let h0=i?k:0,h1=i<count?k:0;return [x,y,x+h0*Math.sin(t),y-h0*Math.cos(t),x-h1*Math.sin(t),y+h1*Math.cos(t)]});
  return {nodes,r,apex:null};
 }
 function apply(nodes,targets){
  let out=nodes.map(n=>n.slice()),radii=[],reduced=[];
  for(const t of targets){if(!(t.r>0))continue;const i=out.findIndex(n=>same(n,t.p));if(i<0)continue;
   const p=out[i],pv=out[(i+out.length-1)%out.length],nx=out[(i+1)%out.length];
   if(!inStraight(p)||!outStraight(p)||!outStraight(pv)||!inStraight(nx))continue;
   if(Math.abs((pv[0]-p[0])*(nx[1]-p[1])-(pv[1]-p[1])*(nx[0]-p[0]))<eps)continue;
   const short=Math.min(Math.hypot(pv[0]-p[0],pv[1]-p[1]),Math.hypot(nx[0]-p[0],nx[1]-p[1]))<3*t.r;
   const a=(!short&&arc(pv,p,nx,t.r,t.dir))||edgeArc(pv,p,nx,t.r);
   if(!a){reduced.push(t.tag+' — giữ góc gốc');continue;}
   out.splice(i,1,...a.nodes);radii.push({tag:t.tag,requested:t.r,actual:a.r,apex:a.apex});
   if(a.r<t.r-.005)reduced.push(t.tag+' '+t.r+'→'+Math.round(a.r*100)/100+' mm');
  }
  return {nodes:out,radii,reduced};
 }
 function commands(nodes){const cmd=[['M',...nodes[0].slice(0,2)]];for(let i=1;i<=nodes.length;i++){const p=nodes[i-1],q=nodes[i%nodes.length];cmd.push(outStraight(p)&&inStraight(q)?['L',...q.slice(0,2)]:['C',...(p.length>2?p.slice(4,6):p.slice(0,2)),...(q.length>2?q.slice(2,4):q.slice(0,2)),...q.slice(0,2)]);}return cmd;}
 function fromCommands(cmd){let out=[];for(const c of cmd){let p=c.slice(-2);if(c[0]==='C'){const a=out.at(-1);a[4]=c[1];a[5]=c[2];out.push([...p,c[3],c[4],...p]);}else out.push([...p,...p,...p]);}if(same(out[0],out.at(-1))){const last=out.pop();out[0][2]=last[2];out[0][3]=last[3];}return out;}
 return {arc,apply,commands,fromCommands};
})();
/* Port of the pure vector geometry supplied by Bách Hiền Sports in CAI 2 DAU.jsx and DAY CHEO.jsx.
   Illustrator-specific APIs and file operations are intentionally excluded. */
const BhsTemplates=(()=>{
function buildGeometry(p) {
    var W=p.w,D=p.d,H=p.h,t=p.t,G=p.g,T=p.tuck,R=p.radius,K=p.inset,S=p.step,Q=p.slit;
    // Shorten only the free-edge panel that overlaps the glue flap.
    // Paper thickness t remains the allowance for the other flap details.
    var a=0,b=D-p.glueTrim,c=b+W,d=c+D,e=d+W,f=e+G;
    var dimSize=p.dimSize||8, dimScale=Math.max(1,dimSize/8);
    var top=-D-T, bottom=H+D+T, out={paths:[],texts:[],bounds:p.dims?[-10,top-10,f+64*dimScale,bottom+32*dimScale]:[-10,top-10,f+10,bottom+10]};
    function M(x,y){return ['M',x,y];} function L(x,y){return ['L',x,y];}
    function C(x1,y1,x2,y2,x,y){return ['C',x1,y1,x2,y2,x,y];}
    function path(type,cmd,closed){out.paths.push({type:type,cmd:cmd,closed:!!closed});}
    function line(type,x1,y1,x2,y2){if(Math.abs(x1-x2)+Math.abs(y1-y2)>0.00001)path(type,[M(x1,y1),L(x2,y2)],false);}
    function txt(x,y,s,size,align){out.texts.push({x:x,y:y,s:s,size:size,align:align||'center'});}
    function n(v){return v.toFixed(2)+' mm';}
    function end(q){return [q[q.length-2],q[q.length-1]];}
    function reverse(seq){var z=end(seq[seq.length-1]),r=[M(z[0],z[1])],i,pt,q;for(i=seq.length-1;i>0;i--){q=seq[i];pt=end(seq[i-1]);r.push(q[0]==='C'?C(q[3],q[4],q[1],q[2],pt[0],pt[1]):L(pt[0],pt[1]));}return r;}
    // Tai gay from the PDF: asymmetric bevel, rounded outer corner, 22 mm at D=50.
    function taiGay(l,r,y,dir,mirror){
        // Absolute lock dimensions in mm; the remaining profile scales to fit.
        var w=r-l, z=p.taiGay, A=p.gayRise, B=p.gayInset, E=p.gayOppRise, F=p.gayOppInset;
        var x2=B+(w-B-F)*(5.901-3.486)/(45.5-3.486),
            x3=B+(w-B-F)*(6.506-3.486)/(45.5-3.486),
            x4=B+(w-B-F)*(8.54-3.486)/(45.5-3.486),
            x5=B+(w-B-F)*(10.865-3.486)/(45.5-3.486),
            x6=B+(w-B-F)*(43.98-3.486)/(45.5-3.486);
        var ax=function(v){return l+v;}, ay=function(v){return y+dir*v;};
        var yy=function(v){return A+(z-A)*(v-6)/16;};
        var seq=[M(l,y),L(l,ay(A)),L(ax(B),ay(yy(9.239))),L(ax(x2),ay(yy(18.197))),C(ax(x3),ay(yy(20.44)),ax(x4),ay(z),ax(x5),ay(z)),L(ax(x6),ay(z)),L(r-F,ay(E)),L(r,y)];
        if(mirror){var j,k;for(j=0;j<seq.length;j++)for(k=1;k<seq[j].length;k+=2)seq[j][k]=l+r-seq[j][k];seq=reverse(seq);}
        return seq;
    }
    // Main flap: width W, tuck W-2t; true cubic quarter-circle corners.
    function lid(l,r,root,dir){var y=(dir<0?0:H)+dir*D, tip=y+dir*T, lr=l+t, rr=r-t, k=0.552284749831;
        return [M(l,root),L(l,y),L(lr,y),L(lr,tip-dir*R),C(lr,tip-dir*R+dir*k*R,lr+R-k*R,tip,lr+R,tip),L(rr-R,tip),C(rr-R+k*R,tip,rr,tip-dir*R+dir*k*R,rr,tip-dir*R),L(rr,y),L(r,y),L(r,root)];
    }
    function lock(l,r,dir){var y=(dir<0?0:H)+dir*D, z=y-dir*S;
        path('CUT',[M(l+t,y),L(l+K,y),L(l+K,z),L(l+K,z-dir*Q)],false);
        path('CUT',[M(r-t,y),L(r-K,y),L(r-K,z),L(r-K,z-dir*Q)],false);
        line('CREASE',l+K,z,r-K,z);
    }
    // One closed outer cutting contour, no duplicated panel edges.
    var outer=[M(a,t)];
    function append(seq){var j;for(j=1;j<seq.length;j++)outer.push(seq[j]);}
    append(taiGay(a,b,t,-1,false));append(lid(b,c,t,-1));append(taiGay(c,d-t,t,-1,true));
    outer.push(L(e,t));var v=Math.min(G/3, H/4);outer.push(L(f,t+v),L(f,H-v),L(e,H));
    append(reverse(lid(d,e,H,1)));outer.push(L(d,H-t));
    append(reverse(taiGay(c+t,d,H-t,1,false)));outer.push(L(b-t,H-t));
    append(reverse(taiGay(a,b-t,H-t,1,true)));
    // R1 root fillets: reference the actual horizontal crease axis, not
    // the virtual sharp intersection. The arc stays on the flap side.
    // Retain the vertical lid edge and the far endpoint of the bevel.
    function filletRoot(x,y,R){
        var i,j,prev,next,v,ux,uy,vx,vy;
        function same(pt,xx,yy){return Math.abs(pt[0]-xx)<1e-7 && Math.abs(pt[1]-yy)<1e-7;}
        for(i=1;i<outer.length-1;i++)if(same(end(outer[i]),x,y))break;
        if(i>=outer.length-1)throw new Error('Không tìm thấy góc chân nắp cần bo R1.');
        if(outer[i][0]!=='L'||outer[i+1][0]!=='L')throw new Error('Góc R1 phải nằm giữa hai đoạn thẳng.');
        // Merge collinear straight nodes only (including the stagger node).
        for(j=i-1;j>0;j--){
            if(outer[j][0]!=='L')break;
            prev=end(outer[j-1]);v=end(outer[j]);
            ux=v[0]-prev[0];uy=v[1]-prev[1];vx=x-v[0];vy=y-v[1];
            if(Math.abs(ux*vy-uy*vx)>1e-7||ux*vx+uy*vy<0)break;
            outer.splice(j,1);i--;
        }
        for(j=i+1;j<outer.length-1;j++){
            if(outer[j][0]!=='L'||outer[j+1][0]!=='L')break;
            v=end(outer[j]);next=end(outer[j+1]);
            ux=v[0]-x;uy=v[1]-y;vx=next[0]-v[0];vy=next[1]-v[1];
            if(Math.abs(ux*vy-uy*vx)>1e-7||ux*vx+uy*vy<0)break;
            outer.splice(j,1);j--;
        }
        prev=end(outer[i-1]);next=end(outer[i+1]);
        var verticalFirst=Math.abs(prev[0]-x)<1e-7;
        var V=verticalFirst?prev:next,P=verticalFirst?next:prev;
        if(Math.abs(V[0]-x)>1e-7||Math.abs(P[0]-x)<1e-7)throw new Error('Không xác định được cạnh đứng tại góc R1.');
        var sx=P[0]>x?1:-1,sy=V[1]>y?1:-1;
        var pu=sx*(P[0]-x),pv=sy*(P[1]-y),cv=R,tu,tv;
        if(pu<=R+1e-7)throw new Error('Ngạch/vát quá hẹp để bo R1 sát gân cấn.');
        if(pv>=0){
            // Circle tangent to both the vertical edge and the crease v=0.
            // Choose the lower tangent from the fixed bevel endpoint.
            var du=pu-R,dv=pv-R,ll=du*du+dv*dv;
            if(ll<=R*R+1e-7)throw new Error('Ngạch/vát quá ngắn để bo R1 sát gân cấn.');
            var h=R*Math.sqrt(ll-R*R)/ll,baseU=R+R*R*du/ll,baseV=R+R*R*dv/ll;
            tu=baseU+h*dv;tv=baseV-h*du;
            if(tu<R-1e-7)throw new Error('Ngạch/vát không đủ khoảng trống để cung R1 chạm gân cấn.');
        }else{
            // Glue-side root: the existing bevel heads into the body side.
            // Its tangent endpoint is on v=0; keep it tangent without
            // letting the rounded part itself cross the crease.
            var lo=0,hi=R,mid,m,iter;
            for(iter=0;iter<60;iter++){
                mid=(lo+hi)/2;m=pv/(pu-mid);
                if(mid<R+R*m/Math.sqrt(1+m*m))lo=mid;else hi=mid;
            }
            tu=(lo+hi)/2;tv=0;m=pv/(pu-tu);cv=R/Math.sqrt(1+m*m);
        }
        if(sy*(V[1]-y)<=cv+1e-7)throw new Error('Cạnh nắp quá ngắn để bo R1.');
        function xy(u,v){return [x+sx*u,y+sy*v];}
        var ang=Math.atan2(tv-cv,tu-R);if(ang<0)ang+=2*Math.PI;
        if(ang<=Math.PI||ang>=2*Math.PI)throw new Error('Cung R1 không hợp lệ.');
        // Split at v=0 when the arc reaches its low point there. This
        // creates an exact anchor on the crease and keeps cubic arcs <=90°.
        var angles=[Math.PI];if(ang>1.5*Math.PI+1e-9)angles.push(1.5*Math.PI);angles.push(ang);
        var seq=[M(x,y+sy*cv)],ii,a0,a1,k0,A,B,U,Z;
        for(ii=1;ii<angles.length;ii++){
            a0=angles[ii-1];a1=angles[ii];k0=4*R/3*Math.tan((a1-a0)/4);
            A=[R+R*Math.cos(a0),cv+R*Math.sin(a0)];B=[R+R*Math.cos(a1),cv+R*Math.sin(a1)];
            if(ii===angles.length-1)B=[tu,tv];
            U=xy(A[0]-k0*Math.sin(a0),A[1]+k0*Math.cos(a0));Z=xy(B[0]+k0*Math.sin(a1),B[1]-k0*Math.cos(a1));B=xy(B[0],B[1]);
            seq.push(C(U[0],U[1],Z[0],Z[1],B[0],B[1]));
        }
        if(!verticalFirst)seq=reverse(seq);
        seq[0][0]='L';
        var args=[i,1];for(ii=0;ii<seq.length;ii++)args.push(seq[ii]);
        outer.splice.apply(outer,args);
    }
    // A fixed R1 cannot fit every free-form parameter combination. Keep the
    // original corner instead of silently changing the user's dimensions.
    function tryRoot(x,y){var backup=outer.map(function(q){return q.slice()});try{filletRoot(x,y,1)}catch(e){outer=backup;out.rootFilletFallback=true}}
    tryRoot(b,t);tryRoot(c,t);tryRoot(d,H-t);tryRoot(e,H);
    path('CUT',outer,true);
    // Three body creases, glue seam, 2 main flap hinges and 4 tai gay hinges.
    line('CREASE',b,t,b,H-t);line('CREASE',c,t,c,H-t);line('CREASE',d,t,d,H-t);line('CREASE',e,t,e,H);
    line('CREASE',b,0,c,0);line('CREASE',d,H,e,H);
    line('CREASE',a,t,b,t);line('CREASE',c,t,d-t,t);
    line('CREASE',a,H-t,b-t,H-t);line('CREASE',c+t,H-t,d,H-t);
    lock(b,c,-1);lock(d,e,1);
    // 18 crop marks: project the original registration axes outward to
    // the rectangular outer bounds of the finished cutting contour.
    // Fixed 2 mm clearance and 3 mm length; never inside the die/bleed.
    if(p.crop){
        var gap=2, len=3, xs=[a,b,c,d,e], ys=[-D,0,H,H+D], i;
        for(i=0;i<xs.length;i++){
            line('MARK',xs[i],top-gap,xs[i],top-gap-len);
            line('MARK',xs[i],bottom+gap,xs[i],bottom+gap+len);
        }
        for(i=0;i<ys.length;i++){
            line('MARK',a-gap,ys[i],a-gap-len,ys[i]);
            line('MARK',f+gap,ys[i],f+gap+len,ys[i]);
        }
    }
    if(p.dims){
        function tick(x,y){line('DIM',x-1,y+1,x+1,y-1);}
        // The 180-degree output transform maps model bottom/right to visual top/left.
        // Keep only these two chains. Text remains upright in document coordinates.
        var edges=[a,b,c,d,e,f], levels=[top,-D,0,H,H+D,bottom], j;
        function hdimBelow(l,r,y,s){line('DIM',l,y,r,y);tick(l,y);tick(r,y);txt((l+r)/2,y+2*dimScale,s,dimSize);}
        function vdimRight(u,vv,x,s){line('DIM',x,u,x,vv);tick(x,u);tick(x,vv);txt(x+2*dimScale,(u+vv)/2-dimSize/8,s,dimSize,'right');}
        var by=bottom+10*dimScale, by2=bottom+22*dimScale, rx=f+17*dimScale, rx2=f+44*dimScale;
        for(j=0;j<edges.length;j++){
            line('DIM',edges[j],p.crop?bottom+7:bottom+3,edges[j],by+2);
            if(j<edges.length-1)hdimBelow(edges[j],edges[j+1],by,n(edges[j+1]-edges[j]));
        }
        line('DIM',a,by+2,a,by2+2);line('DIM',f,by+2,f,by2+2);hdimBelow(a,f,by2,n(f-a));
        for(j=0;j<levels.length;j++){
            line('DIM',f+7,levels[j],rx+2,levels[j]);
            if(j<levels.length-1)vdimRight(levels[j],levels[j+1],rx,n(levels[j+1]-levels[j]));
        }
        line('DIM',rx+2,top,rx2+2,top);line('DIM',rx+2,bottom,rx2+2,bottom);vdimRight(top,bottom,rx2,n(bottom-top));


    }
    return out;
}

    function bottom(o) {
        var half=o.W/2, mode=o.bottomProfile, t=Math.max(0,Math.min(1,o.L/o.W-1));
        if(mode===1)t=1; if(mode===2)t=0;
        var G=o.W*(mode===3?o.bottomGPercent/100:(0.30+0.20*t));
        var E=o.bottomEAuto?o.W*(mode===3?o.bottomECPercent/100:0.32):o.bottomEMm;
        // One physical radius in mm, independent of the box size or profile.
        var slope=0.25+(0.5744-0.25)*t, hook=o.bottomRadiusMm, male=hook;
        var D=half+E, S=G+E, norm=Math.sqrt(1+slope*slope), theta=Math.acos(-slope/norm);
        // Circular fillet tangent to the horizontal tip and the sloped edge.
        var trim=hook*Math.tan(theta/2), dy=trim/norm, span=trim-slope*dy;
        var h1=4/3*hook*Math.tan(theta/4), h2=h1/norm, reach=slope*E;
        return {half:half,G:G,E:E,R:hook,M:male,D:D,S:S,F:G-o.bottomClearance/2,slope:slope,norm:norm,theta:theta,trim:trim,reach:reach,t:t,dy:dy,span:span,h1:h1,h2:h2};
    }
    function size(o) {
        var D=bottom(o).D, dust=o.dustAuto?o.W*0.46:o.dustDepth, lid=o.W+o.T;
        var sep=o.H+Math.max(lid,2*dust)+o.gap;
        return {w:2*o.L+2*o.W-o.C+o.G, h:o.two?2*D+sep+o.H:D+o.H+Math.max(lid,dust-o.C), D:D, dust:dust, lid:lid, sep:sep};
    }
    // Hinh hoc tach khoi Illustrator de co the kiem tra doc lap.
    // Moi nut: [x,y] hoac [x,y,inX,inY,outX,outY].
    function geometry(o, outlines) {
        var s=size(o), data=[], bat=0;
        function path(type, nodes, transform) {
            var a=[]; for(var i=0;i<nodes.length;i++) {var n=nodes[i], p=transform(n[0],n[1]); if(n.length>2){var l=transform(n[2],n[3]),r=transform(n[4],n[5]);p=p.concat(l,r);}a.push(p);} data.push({type:type,nodes:a,bat:bat});
        }
        function one(second) {
            bat=second?1:0;
            var bottomEdges=[], topEdges=[], glueEdge=null, perimeter=new Set(), firstIndex=data.length;
            var base=second?s.D+s.sep+o.H:s.D;
            var sign=second?-1:1;
            var widths=[o.W-o.C,o.L,o.W,o.L], x=[0], i;
            for(i=0;i<4;i++) x.push(x[i]+widths[i]);
            var kinds=second?['sideR','male','sideL','female']:['sideL','female','sideR','male'];
            var lidIndex=second?1:3;
            var h=[]; for(i=0;i<4;i++) h.push(i===lidIndex?o.H:o.H-o.C);
            function global(u,v){return [u,base+sign*v];}
            function local(x0,y0,dir,mirror,w){return function(u,v){return global(x0+(mirror?w-u:u),y0+dir*v);};}
            function line(type,a,b){if(Math.abs(a[0]-b[0])+Math.abs(a[1]-b[1])>0.00001)path(type,[a,b],global);}
            function shape(type,a,t){path(type,a,t);}
            // Day cai: Theo PDF: vai dung khoa duong C/2; vai ngang G; tai phu ngang C/2, dung G; E doc lap.
            var btm=bottom(o), q=btm.half, qx=btm.G, D=btm.D, E=btm.E, S=btm.S, r=btm.M, k=0.5522847498;
            // Circular fillet between horizontal tip and sloped locking edge.
            function hookNodes(sh,baseY){
                var top=baseY+E, m=btm.slope, R=btm.R;
                var vx=sh+m*E, ax=vx-btm.trim;
                if(R===0)return [[vx,top],[sh,baseY]];
                // Split the circular arc into <=90-degree cubic Bezier segments.
                var cy=top-R, count=Math.ceil(btm.theta/(Math.PI/2)), step=btm.theta/count;
                var h=4/3*R*Math.tan(step/4), pts=[];
                for(var j=0;j<=count;j++){
                    var ang=Math.PI/2-j*step, x=ax+R*Math.cos(ang), y=cy+R*Math.sin(ang);
                    var tx=Math.sin(ang), ty=-Math.cos(ang);
                    pts.push([x,y,j?x-h*tx:x,j?y-h*ty:y,j<count?x+h*tx:x,j<count?y+h*ty:y]);
                }
                pts.push([sh,baseY]);return pts;
            }
            function reverseMirror(nodes,w){
                var a=[];for(var j=nodes.length-1;j>=0;j--){var p=nodes[j];a.push(p.length>2?[w-p[0],p[1],w-p[4],p[5],w-p[2],p[3]]:[w-p[0],p[1]]);}return a;
            }
            function lockSide(w,mirror,x0){
                var t=local(x0,0,-1,mirror,w), sh=w-q;
                shape('CUT',[[0,0],[0,S]].concat(hookNodes(sh,qx),[[w,0]]),t);
            }
            function male(w,x0){
                var t=local(x0,0,-1,false,w), m=qx;
                shape('CUT',[[0,0],[m,q],[m,D-r,m,D-r,m,D-r+k*r],[m+r,D,m+r-k*r,D,m+r,D],
                    [w-m-r,D,w-m-r,D,w-m-r+k*r,D],[w-m,D-r,w-m,D-r+k*r,w-m,D-r],[w-m,q],[w,0]],t);
            }
            function female(w,x0){
                var t=local(x0,0,-1,false,w), f=btm.F, a=hookNodes(f,q);
                shape('CUT',[[0,0],[0,D]].concat(a,reverseMirror(a,w),[[w,D],[w,0]]),t);
            }
            for(i=0;i<4;i++) {
                line('CREASE',[x[i],0],[x[i+1],0]);
                if(kinds[i]==='sideL')lockSide(widths[i],false,x[i]);
                else if(kinds[i]==='sideR')lockSide(widths[i],true,x[i]);
                else if(kinds[i]==='male')male(widths[i],x[i]);
                else female(widths[i],x[i]);
                bottomEdges.push(data[data.length-1].nodes);perimeter.add(data[data.length-1]);
            }
            // Than hop: khong ve lai canh chung, tranh dao cat trung.
            line('CUT',[0,0],[0,h[0]]);perimeter.add(data[data.length-1]);
            for(i=1;i<4;i++) {
                line('CREASE',[x[i],0],[x[i],Math.min(h[i-1],h[i])]);
                if(h[i-1]!==h[i]){line('CUT',[x[i],Math.min(h[i-1],h[i])],[x[i],Math.max(h[i-1],h[i])]);perimeter.add(data[data.length-1]);}
            }
            // Mep dan keo ben phai, goc vat nhu PDF.
            var end=x[4], gh=h[3], bevel=Math.min(o.G/2,gh/3);
            line('CREASE',[end,0],[end,gh]);
            shape('CUT',[[end,0],[end+o.G,bevel],[end+o.G,gh-bevel],[end,gh]],global);
            glueEdge=data[data.length-1].nodes;perimeter.add(data[data.length-1]);
            function dustFlap(i,mirror){
                var w=widths[i], c=o.C, u=w-c, d=s.dust;
                var t=local(x[i],h[i],1,mirror,w);
                // Circular fillet at the top/sloping edge. R is a real radius.
                var vx=u-o.dustBevel, vy=o.dustShoulder+o.dustRise;
                var cx=u-o.dustTaper, cy=d, dx=vx-cx, dy=vy-cy;
                var len=Math.sqrt(dx*dx+dy*dy), ux=dx/len, uy=dy/len;
                var turn=Math.acos(ux), R=o.dustRadius, trim=R*Math.tan(turn/2);
                var a=cx-trim, bx=cx+ux*trim, by=cy+uy*trim, handle=4/3*R*Math.tan(turn/4);
                var nodes=[[0,0],[o.dustToe,o.dustToeH],[o.dustTop,d]];
                if(R>0){nodes.push([a,d,a,d,a+handle,d]);nodes.push([bx,by,bx-ux*handle,by-uy*handle,bx,by]);}
                else nodes.push([cx,d]);
                nodes.push([vx,vy],[u,o.dustShoulder],[u,0]);if(c>0)nodes.push([w,0]);
                shape('CUT',nodes,t);
                var f=mirror?[x[i]+c,x[i+1]]:[x[i],x[i+1]-c];
                line('CREASE',[f[0],h[i]],[f[1],h[i]]);
            }
            function lid(i){
                var w=widths[i], c=o.lock?o.lockInset:o.C, T=o.T, W=o.W, rr=o.lidRadius, step=o.lock?o.lockStep:0, root=W, z=W+T-rr, lockY=W-step;
                var t=local(x[i],h[i],1,false,w);
                line('CREASE',[x[i],h[i]],[x[i+1],h[i]]);
                var nodes=[[0,0],[0,root]];if(c>0)nodes.push([c,root]);
                if(rr>0){nodes.push([c,z,c,z,c,z+k*rr],[c+rr,W+T,c+rr-k*rr,W+T,c+rr,W+T],
                    [w-c-rr,W+T,w-c-rr,W+T,w-c-rr+k*rr,W+T],[w-c,z,w-c,z+k*rr,w-c,z]);}
                else nodes.push([c,W+T],[w-c,W+T]);
                nodes.push([w-c,root]);if(c>0)nodes.push([w,root]);nodes.push([w,0]);
                shape('CUT',nodes,t);
                // V27: Keep ALL cut paths and L-shaped shoulders at nominal W.
                // Move only the center horizontal crease toward the lid body.
                if(o.lock){var notch=o.lockPos;
                    shape('CUT',[[c,root],[notch,root],[notch,W-o.lockDepth]],t);
                    shape('CUT',[[w-c,root],[w-notch,root],[w-notch,W-o.lockDepth]],t);
                    shape('CREASE',[[notch,lockY],[w-notch,lockY]],t);
                }else shape('CREASE',[[c,W],[w-c,W]],t);
            }
            function front(i){
                line('CUT',[x[i],h[i]],[x[i+1],h[i]]);
            }
            for(i=0;i<4;i++) {
                var first=data.length;
                if(i===lidIndex)lid(i);
                else if(i===0 || i===2) dustFlap(i,second?i===0:i===2);
                else front(i);
                for(var z=first;z<data.length;z++){if(data[z].type==='CUT'){topEdges.push(data[z].nodes);perimeter.add(data[z]);break;}}
            }
            var raw=assembleOutline(bottomEdges,glueEdge,topEdges),targets=[];
            for(var node of raw){
                if(Math.abs(node[1]-base)<1e-7)targets.push({p:node.slice(0,2),r:o.dayRootR??.5,dir:-sign,tag:'Chân đáy'});
                else if(h.some(y=>Math.abs(node[1]-(base+sign*y))<1e-7))targets.push({p:node.slice(0,2),r:o.dayTopRootR??.65,dir:sign,tag:'Chân nắp / tai gẩy'});
            }
            var rounded=ScoreRoot.apply(raw,targets);
            // One continuous knife, with independent lock slits preserved.
            for(var z=data.length-1;z>=firstIndex;z--)if(perimeter.has(data[z]))data.splice(z,1);
            data.push({type:'CUT',nodes:rounded.nodes,closed:true,bat:bat});
            if(outlines)outlines.push({type:'BLEED',nodes:rounded.nodes,bat:bat});
            (data.rootWarnings??=[]).push(...rounded.reduced);
            (data.rootRadii??=[]).push(...rounded.radii);
        }
        one(false); if(o.two)one(true); return data;
    }

const types=['Hộp cài 2 đầu','Hộp đáy chéo'];
const canonical=t=>({'Hộp cài 2 đầu (so le)':types[0],'Hộp cài khóa đáy chéo':types[1]}[t]||t);
const caiFields=[
 ['w','Dài hộp (W)',100],['d','Rộng hộp (D)',50],['h','Cao hộp (H)',100],
 ['t','Độ dày / cấn so le',0.5],['glueTrim','Bù trừ mép ghép',0.5],['g','Mép dán keo',12],
 ['tuck','Chiều cao tai cài',13],['radius','Bán kính tai cài',9],['inset','Vị trí khóa',7],['step','Hạ gân (0 = tự động)',0],['slit','Chiều sâu khe khóa',4.1],
 ['gayRise','Cao bậc ngạch khóa',6],['gayInset','Rộng ngạch khóa',3.5],['gayOppRise','Cao vát đối diện',4],['gayOppInset','Rộng vát đối diện',4]
];
const dayFields=[
 ['L','Dài hộp (L)',100],['W','Rộng hộp (W)',50],['H','Cao hộp (H)',100],
 ['G','Mép dán keo',12],['C','Bù trừ / khe hở',0.5],['T','Chiều cao tai cài',10],
 ['lidRadius','R bo góc nắp',7],['lockInset','Tai cài thụt mỗi bên',0.3],['lockPos','Chiều ngang khóa L',5],['lockDepth','Chiều sâu khe khóa',3.5],['lockStep','Hạ gân ngang',0.7],
 ['dustDepth','Chiều cao tai gẩy',23],['dustToe','Vát chân ngang',3],['dustToeH','Vát chân cao',3],['dustTop','Thụt mép đầu tai',4.5],['dustRadius','R bo tai gẩy',6],['dustTaper','Vát sườn đầu tai',10],['dustShoulder','Cao vai chân tai',4.5],['dustBevel','Vát vai ngang',2.5],['dustRise','Vát vai cao',3.5],
 ['bottomGPercent','G / C (%)',50],['bottomECPercent','E / C (%)',32],['bottomEMm','Mấu đáy E',16],['bottomRadiusMm','R bo đáy cố định',5],['bottomClearance','Độ hở miệng khóa',0],['dayRootR','R bo chân đáy (mm)',0.5],['dayTopRootR','R bo chân nắp / tai gẩy (mm)',0.65]
];
const isTemplate=t=>types.includes(canonical(t)), fields=t=>canonical(t)===types[0]?caiFields:dayFields;
function fresh(t){t=canonical(t);return {...Object.fromEntries(fields(t).map(([k,l,v])=>[k,v])),rotate180:false,dash:true,...(t===types[1]?{lock:true,dustAuto:true,bottomEAuto:false,bottomProfile:0}: {})}}
function fail(msg){throw new Error(msg)}
function validate(t,p,free=false){t=canonical(t);
 if(free){
  for(const [k] of fields(t))if(!Number.isFinite(p[k]))fail('Thông số '+k+' không hợp lệ.');
  const dims=t===types[0]?[p.w,p.d,p.h]:[p.L,p.W,p.H];if(!dims.every(x=>x>0))fail('Kích thước hộp phải dương.');
  if(t===types[0]){p.taiGay=p.d*.44;if(p.step===0)p.step=p.t+.2;}
  return;
 }
 for(const [k] of fields(t))if(!Number.isFinite(p[k])||p[k]<0||p[k]>100000)fail('Thông số '+k+' không hợp lệ.');
 if(t===types[0]){
  p.taiGay=p.d*.44;if(p.step===0)p.step=p.t+.2;
  if(p.glueTrim>=p.d/4)fail('Bù trừ mép ghép phải nhỏ hơn 1/4 chiều rộng hộp.');
  if(p.w<15||p.d<10||p.h<10||p.t<=0||p.t>=Math.min(p.d/4,p.h/4)||p.g<3||p.tuck<=0||p.radius<=0||p.radius>p.tuck||2*p.radius>=p.w-2*p.t||p.inset<=p.t||2*p.inset>=p.w||p.step<=0||p.slit<=0||p.step+p.slit>=p.d)fail('Kiểm tra độ dày, kích thước hộp, tai dán, bán kính và khóa cài.');
  if(p.gayRise<=0||p.gayOppRise<=0||p.gayRise>=p.taiGay||p.gayOppRise>=p.taiGay||p.gayInset<=0||p.gayOppInset<=0||p.gayInset+p.gayOppInset>=Math.min(p.d-p.glueTrim-p.t,p.d-p.t))fail('Khóa tai gẩy không phù hợp với chiều rộng hộp.');
 }else{
  const o=p;if(o.L<=0||o.W<=0||o.H<=0||o.C>2||o.G<3||o.G>o.H-2||o.T<7)fail('Kiểm tra kích thước hộp, mép dán, bù trừ (0–2), tai nắp (≥7).');
  const b=bottom(o),q=b.half,qx=b.G,f=b.F,sw=o.W-o.C;
  if(b.R<=0||qx<=0||qx>q||b.E<2||f<=1||sw<=q||b.dy>b.E||b.M>b.E||(sw-q)+b.reach-b.trim<=0||f+b.reach-b.trim<=0||2*(qx+b.M)>=o.L-1||2*(f+b.reach)>=o.L-.2||b.reach>=q-.2)fail('Khóa đáy: G, E hoặc R không phù hợp. Điều chỉnh thông số bo góc.');
  if(o.lidRadius>Math.min(o.T,(o.L-2*(o.lock?o.lockInset:o.C))/2))fail('Bán kính nắp vượt chiều cao hoặc nửa bề rộng tai cài.');
  if(o.lock&&(o.lockInset>o.L/8||o.lockPos<=o.lockInset||o.lockPos>=o.L/2-1||o.lockDepth<.5||o.lockDepth>=o.W-2||o.lockStep>o.lockDepth))fail('Kiểm tra thông số khóa nắp.');
  const d=o.dustAuto?o.W*.46:o.dustDepth,u=o.W-2*o.C,ddx=o.dustTaper-o.dustBevel,ddy=d-o.dustShoulder-o.dustRise,dl=Math.hypot(ddx,ddy),tr=o.dustRadius*Math.tan(Math.acos(ddx/dl)/2);
  if(d<=0||o.dustToeH>=d||o.dustShoulder+o.dustRise>=d||o.dustTop<o.dustToe||o.dustTaper<o.dustBevel||o.dustTop+o.dustTaper>=u-1||tr>=Math.min(u-o.dustTop-o.dustTaper,dl))fail('Tai gẩy: kiểm tra chiều cao, vát chân, vai và bán kính.');
 }
}
function make(t,params){t=canonical(t);
 const p={...fresh(t),...params};validate(t,p,true);let w,h,paths,transform='';
 const n=x=>{if(!Number.isFinite(x))fail('Tọa độ khuôn không hợp lệ.');return String(Math.round(x*1e6)/1e6)};
 if(t===types[0]){
  p.crop=p.dims=false;const g=buildGeometry(p);w=2*p.w+2*p.d-p.glueTrim+p.g;h=p.h+2*(p.d+p.tuck);
  paths=g.paths.map(a=>({type:a.type,d:a.cmd.map(q=>q[0]+q.slice(1).map(n).join(' ')).join(' ')+(a.closed?' Z':'')}));
  transform='translate(0 '+n(p.d+p.tuck)+')';
 }else{
  p.two=false;p.gap=4;const s=size(p);w=s.w;h=s.h;
  paths=geometry(p).map(a=>{const nodes=a.nodes;let d='M'+nodes[0].slice(0,2).map(n).join(' ');for(let i=1;i<nodes.length;i++){const prev=nodes[i-1],cur=nodes[i],r=prev.length>2?prev.slice(4,6):prev.slice(0,2),l=cur.length>2?cur.slice(2,4):cur.slice(0,2);d+=' '+(r[0]===prev[0]&&r[1]===prev[1]&&l[0]===cur[0]&&l[1]===cur[1]?'L'+cur.slice(0,2).map(n).join(' '):'C'+[...r,...l,...cur.slice(0,2)].map(n).join(' '));}return {type:a.type,d:d+(a.closed?' '+ScoreRoot.commands(nodes).at(-1).join(' ')+' Z':'')}});
 }
 if(!(w>0&&h>0&&Number.isFinite(w*h)))fail('Khổ khuôn không hợp lệ.');
 const layer=(type,color)=>'<g id="'+type+'" fill="none" stroke="'+color+'" stroke-width=".35" stroke-linejoin="round"'+(type==='CREASE'&&p.dash?' stroke-dasharray="3 2"':'')+'>'+paths.filter(a=>a.type===type).map(a=>'<path d="'+a.d+'"/>').join('')+'</g>';
 let svg='<svg xmlns="http://www.w3.org/2000/svg" width="'+n(w)+'mm" height="'+n(h)+'mm" viewBox="0 0 '+n(w)+' '+n(h)+'"><g'+(p.rotate180?' transform="translate('+n(w)+' '+n(h)+') rotate(180)"':'')+'><g'+(transform?' transform="'+transform+'"':'')+'>'+layer('CUT','#dc3434')+layer('CREASE','#155bb3')+'</g></g></svg>';
 return {w,h,svg};
}
    function assembleOutline(bottomEdges, glueEdge, topEdges){
        var out=[], EPS=1e-7;
        function same(a,b){return Math.abs(a[0]-b[0])<EPS&&Math.abs(a[1]-b[1])<EPS;}
        function full(n){return n.length>2?n.slice(0):[n[0],n[1],n[0],n[1],n[0],n[1]];}
        function straightIn(n){return same(n,[n[2],n[3]]);}
        function straightOut(n){return same(n,[n[4],n[5]]);}
        function push(n){
            n=full(n);var len=out.length;
            if(len&&same(out[len-1],n)){out[len-1][4]=n[4];out[len-1][5]=n[5];}
            else out.push(n);
            while(out.length>=3){
                var l=out.length,a=out[l-3],b=out[l-2],c=out[l-1];
                if(!straightOut(a)||!straightIn(b)||!straightOut(b)||!straightIn(c))break;
                var cross=(b[0]-a[0])*(c[1]-b[1])-(b[1]-a[1])*(c[0]-b[0]);
                if(Math.abs(cross)>EPS)break;
                out.splice(l-2,1);
                if(same(a,c)){a[4]=c[4];a[5]=c[5];out.pop();}
            }
        }
        function append(nodes,leftToRight){
            var reverse=(nodes[0][0]>nodes[nodes.length-1][0])===leftToRight;
            for(var j=0;j<nodes.length;j++){
                var n=full(nodes[reverse?nodes.length-1-j:j]);
                if(reverse)n=[n[0],n[1],n[4],n[5],n[2],n[3]];
                push(n);
            }
        }
        for(var i=0;i<bottomEdges.length;i++)append(bottomEdges[i],true);
        // Glue flap starts at the bottom hinge and ends at the top hinge.
        for(var g=0;g<glueEdge.length;g++)push(glueEdge[g]);
        for(i=topEdges.length-1;i>=0;i--)append(topEdges[i],false);
        if(out.length>1&&same(out[0],out[out.length-1])){var last=out.pop();out[0][2]=last[2];out[0][3]=last[3];}
        if(out.length<3)throw Error('Không tạo được biên dạng khép kín cho bleed.');
        return out;
    }

return {types,canonical,isTemplate,fields,fresh,make,validate,buildGeometry,geometry,bottom,size};
})();
if(typeof module!=='undefined')module.exports=BhsTemplates;
