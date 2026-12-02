// Porch's sides are lofted through stations measured on the original illustration.
// The gold leaves on the flanks, head, feet and underside are separate working surfaces.
const porchSculpture = (() => {
  const T = THREE, inv = 1 / 414, footY = -.22, tau = Math.PI * 2;
  const X = pixel => (pixel - 225) * inv;
  const Y = pixel => footY + (244 - pixel) * inv;
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  let finish;
  async function prepare(loader, url) {
    finish = await loader.loadAsync(url);
    finish.colorSpace = T.SRGBColorSpace;
    finish.anisotropy = 4;
  }
  const material = (color, colors = false) => new T.MeshStandardMaterial({
    color, vertexColors: colors, roughness: .84, metalness: 0, side: T.DoubleSide
  });
  const mix = (a,b,u) => a.clone().lerp(b,clamp(u));
  const amber = new T.Color('#ee9934'), tangerine = new T.Color('#e67a29');
  const amberLight = new T.Color('#f7b648'), sienna = new T.Color('#bc5627');

  // Shape-preserving cubic interpolation keeps a broad shell broad, with a
  // shallow lip and a continuous tangent where the raised neck leaves the body.
  function stations(rows) {
    const tangents = rows.map((r,i) => r.map((_,j) => {
      const a=rows[Math.max(0,i-1)], b=rows[Math.min(rows.length-1,i+1)];
      if (i===0 || i===rows.length-1) return (b[j]-a[j])/(b[0]-a[0]);
      const prev=(r[j]-a[j])/(r[0]-a[0]), next=(b[j]-r[j])/(b[0]-r[0]);
      return prev*next>0 ? 2*prev*next/(prev+next) : 0;
    }));
    return x => {
      let i=0; while(i<rows.length-2 && x>rows[i+1][0]) i++;
      const a=rows[i], b=rows[i+1], span=b[0]-a[0], t=clamp((x-a[0])/span);
      const t2=t*t,t3=t2*t;
      return a.slice(1).map((y,j) => (2*t3-3*t2+1)*y +
        (t3-2*t2+t)*span*tangents[i][j+1]+(-2*t3+3*t2)*b[j+1]+
        (t3-t2)*span*tangents[i+1][j+1]);
    };
  }
  function loft(rows,sides,sample,reverse=false) {
    const p=[],col=[],uv=[],ix=[];
    for(let i=0;i<=rows;i++)for(let j=0;j<=sides;j++) {
      const s=sample(i/rows,j/sides);
      p.push(s.x,s.y,s.z); uv.push(i/rows,1-j/sides);
      if(s.color) col.push(s.color.r,s.color.g,s.color.b);
      if(i && j){
        const q=i*(sides+1)+j, a=q-sides-2, b=q-sides-1;
        if(reverse)ix.push(a,q,b,a,q-1,q);else ix.push(a,b,q,a,q,q-1);
      }
    }
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(p,3));
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    if(col.length)g.setAttribute('color',new T.Float32BufferAttribute(col,3));
    g.setIndex(ix);g.computeVertexNormals();
    return g;
  }
  function mesh(parent,g,m){
    const o=new T.Mesh(g,m);o.castShadow=o.receiveShadow=true;parent.add(o);return o;
  }

  const shellAt=stations([
    [20,184,185,.15],[35,173,193,11],[51,152,199,29],[67,120,202,51],
    [86,94,205,65],[105,75,209,75],[129,59,212,81],[155,48,213,85],
    [183,42,212,86],[208,39,207,83],[225,41,205,80],[247,48,201,75],
    [267,63,195,65],[289,88,184,53],[309,119,168,39],[324,139,153,20],[331,146,147,.15]
  ]);
  function shellPoint(px,angle) {
    const [roof,rim,width]=shellAt(px),c=Math.cos(angle),s=Math.sin(angle);
    const lower=3.7+2.8*Math.sin(Math.PI*(px-20)/311);
    const py=c>=0?rim-(rim-roof)*c:rim-lower*c;
    // The thin return under the flared eave immediately tapers toward the belly.
    const taper=c<0?1-.073*Math.pow(-c,.6):1;
    const ridge=1+.016*Math.exp(-Math.pow((Math.abs(c)-.06)/.11,2));
    return {x:X(px),y:Y(py),z:s*width*taper*ridge*inv};
  }
  function shell(parent) {
    const g=loft(88,84,(u,v)=>shellPoint(20+311*u,tau*v));
    const m=material(finish?'#ffffff':'#2852a6'); if(finish)m.map=finish;
    m.roughness=.88;mesh(parent,g,m);
  }
  function flap(parent,side) {
    const h=new T.Group();parent.add(h);
    const anchorZ=shellPoint(221,Math.acos(.31)).z+.0018;
    h.position.set(X(221),Y(151),side*anchorZ);
    function cubic(a,b,c,d,u){const s=1-u;return s*s*s*a+3*s*s*u*b+3*s*u*u*c+u*u*u*d;}
    const pos=[],cols=[],ix=[],n=28,m=13;
    for(let skin=0;skin<2;skin++)for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){
      const u=i/n,v=j/m,w=1-v;
      const xt=cubic(221,263,320,352,u),xb=cubic(221,250,267,282,u);
      const yt=cubic(151,132,142,200,u),yb=cubic(151,161,190,211,u);
      const x=xt*w+xb*v,y=yt*w+yb*v+4.6*u*u*Math.sin(Math.PI*v);
      const z=anchorZ+.029*Math.sin(Math.PI*u)-u*u*(.076*w+.014*v)+
        .012*u*Math.sin(Math.PI*v)-.0030*skin;
      pos.push((x-221)*inv,(151-y)*inv,side*(z-anchorZ));
      const c=mix(new T.Color('#ffd056'),new T.Color('#eda226'),.23+.58*u+.11*v);
      c.multiplyScalar(skin?.70:.98+.026*Math.cos((v+u*.35)*Math.PI));
      cols.push(c.r,c.g,c.b);
      if(i&&j){const q=skin*(n+1)*(m+1)+i*(m+1)+j;
        const a=q-m-2,b=q-m-1;if((side>0)!==!!skin)ix.push(a,q,b,a,q-1,q);else ix.push(a,b,q,a,q,q-1);
      }
    }
    const N=(n+1)*(m+1);
    function edge(a,b){ix.push(a,b,b+N,a,b+N,a+N);}
    for(let i=0;i<n;i++){edge(i*(m+1),(i+1)*(m+1));edge((i+1)*(m+1)+m,i*(m+1)+m);}
    for(let j=0;j<m;j++)edge(n*(m+1)+j,n*(m+1)+j+1);
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    g.setAttribute('color',new T.Float32BufferAttribute(cols,3));g.setIndex(ix);g.computeVertexNormals();
    mesh(h,g,material('#fff',true));
    // One domed brass brad fastens the leaf, exactly where the colours meet.
    const pin=loft(14,24,(u,v)=>{
      const a=tau*v,r=.015*Math.sin(u*Math.PI);
      return {x:Math.cos(a)*r,y:Math.sin(a)*r,z:side*(.001-.007*Math.cos(Math.PI*u))};
    });
    mesh(h,pin,material('#edac36'));
    return h;
  }

  const neckAt=stations([
    [245,159,200,19],[266,146,205,34],[292,134,197,37],[313,138,189,31],
    [333,142,184,24],[348,138,177,19],[357,132,168,18],[367,118,157,19],
    [379,106,148,22],[391,101,143,23],[403,99.6,139,23],[414,101.5,136,21],
    [424,106,132.3,16],[430,113.4,128,9],[432,120.2,120.45,.07]
  ]);
  function headPoint(x,py,side,pad=0) {
    const [top,bottom,w]=neckAt(x),c=1-2*(py-top)/(bottom-top);
    return [X(x),Y(py),side*(Math.sqrt(Math.max(0,1-c*c))*w*inv+pad)];
  }
  function neck(parent) {
    const g=loft(80,54,(u,v)=>{
      const x=245+187*u,[top,bottom,rad]=neckAt(x);
      const a=tau*v,c=Math.cos(a),s=Math.sin(a);
      const cheek=clamp((x-320)/68);
      const color=mix(sienna,tangerine,.35+.65*cheek);
      color.lerp(amber,.31+.22*Math.max(0,c));
      // A warm, clean lower jaw curves continuously into the throat.
      const lowerJaw=T.MathUtils.smoothstep(x,338,385)*(1-T.MathUtils.smoothstep(c,-.38,-.01));
      color.lerp(new T.Color('#ffcc77'),.92*lowerJaw);
      return {x:X(x),y:Y((bottom+top-(bottom-top)*c)*.5),z:rad*s*inv,color};
    });
    const skeletonRoot=new T.Bone(),throat=new T.Bone(),head=new T.Bone();
    throat.position.set(X(328),Y(164),0);skeletonRoot.add(throat);
    head.position.set((374-328)*inv,(164-132)*inv,0);throat.add(head);
    const p=g.attributes.position,si=[],sw=[];
    for(let i=0;i<p.count;i++){
      const px=p.getX(i)/inv+225;
      const j=T.MathUtils.smoothstep(px,298,344),k=T.MathUtils.smoothstep(px,354,385);
      si.push(0,1,2,0);sw.push(1-j,j*(1-k),j*k,0);
    }
    g.setAttribute('skinIndex',new T.Uint16BufferAttribute(si,4));g.setAttribute('skinWeight',new T.Float32BufferAttribute(sw,4));
    const body=new T.SkinnedMesh(g,material('#fff',true));body.castShadow=body.receiveShadow=true;body.frustumCulled=false;
    parent.add(body);body.add(skeletonRoot);body.bind(new T.Skeleton([skeletonRoot,throat,head]));
    const eyes=material('#513221'),darkLip=material('#c57535');
    for(const side of [-1,1]){
      function mark(x0,x1,shape,brush,paint,pad) {
        const pp=[],ii=[];
        for(let i=0;i<=21;i++){
          const u=i/21,x=x0+(x1-x0)*u,center=shape(u),w=brush(u);
          for(const sign of [-1,1]){
            const pt=headPoint(x,center+w*sign,side,pad);
            pp.push(pt[0]-X(374),pt[1]-Y(132),pt[2]);
          }
          if(i){const q=i*2;ii.push(q-2,q-1,q,q,q-1,q+1);}
        }
        const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pp,3));g.setIndex(ii);g.computeVertexNormals();mesh(head,g,paint);
      }
      mark(400.9,414.4,u=>118.3-4.6*Math.sin(Math.PI*u)-.65*u,u=>.16+1.34*Math.sin(Math.PI*u)**.72,eyes,.0009);
      mark(410.5,427.1,u=>134.8-3.8*u+.7*Math.sin(Math.PI*u),u=>.07+.30*Math.sin(Math.PI*u),darkLip,.00070);
    }
    return {throat,head};
  }

  function limb(parent,front,side) {
    // Wide toes, a low heel and a narrow ankle. The knee starts underneath the lip.
    const px=front?(side===1?241:301):(side===1?64:117);
    const restZ=side*(front?.095:.075);
    const dims=stations([
      [0,.040,.036,-.025],[.008,.052,.046,-.024],[.026,.054,.048,-.022],
      [.047,.049,.044,-.016],[.074,.044,.039,-.009],
      [.11,.043,.043,.003],[.15,.047,.047,.014],[.185,.041,.041,.022],[.198,.004,.005,.023]
    ]);
    const gg=loft(26,40,(u,v)=>{
      const h=u*.198,[len,w,shift]=dims(h),angle=v*tau,c=Math.cos(angle),s=Math.sin(angle);
      // Two broad ochre toe pads rise from the sole and bulge gently out
      // of the surface. The shoulders tuck inside the shell before branching.
      const radial=(azimuth)=>Math.atan2(Math.sin(angle-azimuth),Math.cos(angle-azimuth));
      const toeDistance=Math.min(...[-.65,.51].map(offset=>Math.hypot(
        radial(side*(Math.PI*.5+offset))/.58,(h-.002)/.032)));
      const pad=1-T.MathUtils.smoothstep(toeDistance,.70,1.07);
      const swell=.007*Math.max(0,1-toeDistance*toeDistance);
      const stance=side===1?shift*1.43:-shift*.86;
      const xx=X(px)+stance+(front?0:-.006+.042*T.MathUtils.smoothstep(u,.18,.86))+c*(len+swell);
      const zz=restZ+side*(.038*(1-u)-.066*u+.006*Math.sin(Math.PI*u))+(w+swell)*s;
      const colour=mix(sienna,tangerine,.48+.32*(c*.5+.5)+.15*(side*s*.5+.5));
      colour.lerp(new T.Color('#ffc344'),.94*pad);
      return {x:xx,y:footY+h,z:zz,color:colour};
    },true);
    // Close the footprint. From below the toe pads are darker mineral ochre.
    const p=gg.attributes.position,col=gg.attributes.color;
    const plate=[],plateColor=[],plateIx=[],steps=40;
    const center=[X(px)+(side===1?-.035:.020),footY,restZ+side*.038];plate.push(...center);plateColor.push(.50,.235,.055);
    for(let i=0;i<=steps;i++){
      plate.push(p.getX(i),footY,p.getZ(i));
      plateColor.push(col.getX(i)*.75,col.getY(i)*.75,col.getZ(i)*.75);
      if(i)plateIx.push(0,i+1,i);
    }
    const sole=new T.BufferGeometry();sole.setAttribute('position',new T.Float32BufferAttribute(plate,3));sole.setAttribute('color',new T.Float32BufferAttribute(plateColor,3));sole.setIndex(plateIx);sole.computeVertexNormals();
    function morph(g){
      const advance=[],lift=[],roll=[]; const a=g.attributes.position;
      for(let i=0;i<a.count;i++){
        const u=clamp((a.getY(i)-footY)/.198),plant=1-T.MathUtils.smoothstep(u,.02,1);
        advance.push(.041*plant,.004*Math.sin(Math.PI*u),0);
        lift.push(-.009*plant,.039*plant,side*.005*plant);
        roll.push(0,clamp((a.getX(i)-center[0])/.060,-1,1)*.008*plant,0);
      }
      g.morphTargetsRelative=true;g.morphAttributes.position=[advance,lift,roll].map(m=>new T.Float32BufferAttribute(m,3));
      return mesh(parent,g,material('#fff',true));
    }
    return [morph(gg),morph(sole)];
  }
  function make() {
    const root=new T.Group(),body=new T.Group();root.add(body);
    shell(body);const panels=[flap(body,1),flap(body,-1)],face=neck(body);
    const feet=[];
    for(const front of [false,true])for(const side of [1,-1])feet.push(limb(root,front,side));
    return {root,footY,pose(f){
      const t=f*tau;
      const walk=.16+.84*(.5+.5*Math.cos(t+.38))**1.6;
      feet.forEach((surfaces,i)=>{
        // At least one diagonal is planted throughout the stride. No whole-body bob.
        const a=t*2+([0,Math.PI,Math.PI+.25,.25][i]),s=Math.sin(a);
        for(const o of surfaces){
          o.morphTargetInfluences[0]=Math.sin(a-.18)*walk;
          o.morphTargetInfluences[1]=Math.max(0,s)**1.7*walk;
          o.morphTargetInfluences[2]=Math.max(0,s)*Math.cos(a)*walk;
        }
      });
      body.rotation.z=.0095*Math.sin(t*2)*walk;
      body.position.y=.0018*Math.sin(t*4)*walk;
      face.throat.rotation.z=.032*Math.sin(t+.35);
      face.throat.rotation.y=.060*Math.sin(t-.64);
      face.head.rotation.z=.045*(.5+.5*Math.sin(t-1.2));
      face.head.rotation.y=.097*Math.sin(t-.35);
      const open=.5-.5*Math.cos(t);
      panels.forEach((p,i)=>{p.rotation.x=(i===0?-1:1)*(.018+.13*open**2);});
    }};
  }
  return {prepare,make};
})();
