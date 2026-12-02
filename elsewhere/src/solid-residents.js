// Resident geometry stays in local units. X follows the painted portrait, Y is up
// and Z runs through the body, so the world and portrait can share the same model.
const solidResidents = (() => {
  const T = THREE, palette = new Map();
  const ball = new T.SphereGeometry(1, 24, 16), block = new T.BoxGeometry(1, 1, 1);
  const roofShape=new T.Shape();
  roofShape.moveTo(-.51,0);roofShape.lineTo(0,.46);roofShape.lineTo(.51,0);roofShape.closePath();
  const roofGeometry=new T.ExtrudeGeometry(roofShape,{depth:.86,bevelSize:.026,bevelThickness:.025,bevelSegments:2});
  roofGeometry.translate(0,0,-.43);
  let whalePaint,grain;
  function mat(color) {
    if (!palette.has(color)) palette.set(color, new T.MeshStandardMaterial({color,roughness:.88,metalness:0}));
    return palette.get(color);
  }
  function mesh(parent, geo, material, x=0, y=0, z=0) {
    const node = new T.Mesh(geo, typeof material === 'string' ? mat(material) : material);
    node.position.set(x,y,z); node.castShadow = node.receiveShadow = true;
    parent.add(node); return node;
  }
  function oval(p,c,x,y,z,rx,ry,rz) {
    const o = mesh(p,ball,c,x,y,z); o.scale.set(rx,ry,rz); return o;
  }
  function box(p,c,x,y,z,w,h,d) {
    const o = mesh(p,block,c,x,y,z); o.scale.set(w,h,d); return o;
  }
  function line(p,c,points,r) {
    const spline=new T.CatmullRomCurve3(points.map(v=>new T.Vector3(...v)));
    return mesh(p,new T.TubeGeometry(spline,Math.max(7,points.length*3),r,6,false),c);
  }
  function windowArch(parent,x,y,z,w,h,color) {
    const arch=new T.Shape();arch.moveTo(-w/2,0);arch.lineTo(w/2,0);arch.lineTo(w/2,h*.66);
    arch.bezierCurveTo(w/2,h*1.10,-w/2,h*1.10,-w/2,h*.66);arch.closePath();
    return mesh(parent,new T.ExtrudeGeometry(arch,{depth:w*.10,bevelEnabled:false,curveSegments:7}),color,x,y,z);
  }
  function house(p,x,y,z,u,roof='#d75f40') {
    const h=new T.Group(); h.position.set(x,y,z); h.scale.setScalar(u); p.add(h);
    box(h,'#ffe3a2',0,.28,0,.75,.57,.68);
    mesh(h,roofGeometry,roof,0,.57,0);
    box(h,'#bd7652',.24,.94,-.17,.12,.28,.13);
    windowArch(h,-.09,.0,.346,.17,.39,'#345782');
    windowArch(h,.18,.24,.347,.12,.19,'#dfae62');
    box(h,'#f3b355',.19,.34,.354,.14,.14,.026);
    box(h,'#6997a0',.381,.33,-.02,.02,.19,.17);
    box(h,'#d5ac79',0,.035,.0,.79,.068,.71);
    box(h,'#efc082',0,.56,.345,.79,.05,.06);
    for(const side of [-1,1]){
      line(h,'#bd6a49',[[.5*side,.566,-.455],[.50*side,.567,.455]],.018);
      for(let j=1;j<5;j++){
        const xx=.102*j*side, yy=1.047-Math.abs(xx)*.91;
        line(h,'#d97e55',[[xx,yy,-.425],[xx,yy+.005,.0],[xx,yy,.425]],.009);
      }
    }
    box(h,'#dab18a',0,.09,.40,.35,.055,.15);
    const baked=solidProps.bake(h,true);h.clear();h.add(baked);
    return h;
  }
  function blade(p,color,points,widths,thick) {
    const path=new T.CatmullRomCurve3(points.map(v=>new T.Vector3(...v)));
    const pp=[],ix=[], n=24, around=10, tan=new T.Vector3(), across=new T.Vector3();
    for(let i=0;i<=n;i++){
      const u=i/n, center=path.getPoint(u); path.getTangent(u,tan);
      across.set(-tan.y,tan.x,0).normalize();
      const s=u*(widths.length-1), k=Math.min(widths.length-2,Math.floor(s));
      const w=Math.max(.001,T.MathUtils.lerp(widths[k],widths[k+1],s-k));
      for(let j=0;j<=around;j++){
        const a=j/around*Math.PI*2;
        pp.push(center.x+across.x*w*Math.cos(a),center.y+across.y*w*Math.cos(a),center.z+w*thick*Math.sin(a));
        if(i&&j){const q=i*(around+1)+j;ix.push(q-around-2,q-around-1,q,q-around-2,q,q-1);}
      }
    }
    const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pp,3));
    geo.setIndex(ix);geo.computeVertexNormals(); const m=mat(color).clone();m.side=T.DoubleSide;
    return mesh(p,geo,m);
  }
  function whale() {
    const root=new T.Group(), body=new T.Group(), tail=new T.Group();root.add(body);body.add(tail);
    // Swept hull with a full belly, a tapering peduncle and wraparound paint.
    const sections=[[-.49,.045,.012,.012],[-.44,.038,.096,.123],[-.32,-.008,.16,.182],[-.14,-.05,.195,.199],[.04,-.073,.162,.184],[.22,-.033,.099,.131],[.32,.042,.052,.075],[.352,.13,.023,.033]];
    const axis=new T.CatmullRomCurve3(sections.map(([x,y])=>new T.Vector3(x,y,0)));
    const radii=new T.CatmullRomCurve3(sections.map((a,i)=>new T.Vector3(i,a[2],a[3])));
    const pp=[],uv=[],ix=[],rows=54,cols=64;
    for(let i=0;i<=rows;i++){
      const u=i/rows,c=axis.getPoint(u),r=radii.getPoint(u);
      for(let j=0;j<=cols;j++){
        const a=j/cols*Math.PI*2, co=Math.cos(a), si=Math.sin(a);
        const y=c.y+co*r.y, z=si*r.z;
        pp.push(c.x,y,z);
        uv.push(u,1-j/cols);
        if(i&&j){const q=i*(cols+1)+j;ix.push(q-cols-2,q-cols-1,q,q-cols-2,q,q-1);}
      }
    }
    const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pp,3));
    geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(ix);geo.computeVertexNormals();
    mesh(body,geo,new T.MeshStandardMaterial({map:whalePaint,roughness:.88,roughnessMap:grain,bumpMap:grain,bumpScale:.00036,side:T.DoubleSide}));
    tail.position.set(.337,.083,0);
    blade(tail,'#1b4cc4',[[0,0,0],[.021,.074,0],[.014,.144,0]], [.018,.032,.009],1);
    blade(tail,'#265dda',[[.015,.10,0],[-.035,.164,.006],[-.103,.235,-.013],[-.119,.287,-.022]],[.007,.053,.043,.001],.46);
    blade(tail,'#1744c3',[[.015,.10,.002],[.08,.14,.032],[.128,.201,.04],[.143,.25,.019]],[.008,.052,.041,.001],.48);
    const fins=[];
    for(const side of [-1,1]) {
      const fin=new T.Group(); fin.position.set(-.091,.031,side*.146);body.add(fin);fins.push(fin);
      blade(fin,'#244ec4',[[0,0,0],[.039,-.084,side*.092],[.13,-.149,side*.15],[.232,-.156,side*.180]],[.027,.063,.044,.001],.51);
      // A raised crescent follows the curvature of the cheek on either side.
      const lid=[],faces=[];
      for(let j=0;j<=28;j++){
        const f=j/28,where=.204+.174*f,center=axis.getPoint(where),r=radii.getPoint(where);
        for(const edge of [0,1]){
          const bow=Math.sin(Math.PI*f),angle=.96+.23*bow+.143*bow*edge;
          lid.push(center.x,center.y+Math.cos(angle)*r.y*1.028,side*Math.sin(angle)*r.z*1.031);
        }
        if(j)faces.push(j*2-2,j*2,j*2-1,j*2-1,j*2,j*2+1);
      }
      const eye=new T.BufferGeometry();eye.setAttribute('position',new T.Float32BufferAttribute(lid,3));
      eye.setIndex(faces);eye.computeVertexNormals();
      mesh(body,eye,new T.MeshStandardMaterial({color:'#ffe2a0',emissive:'#6d5021',emissiveIntensity:.24,side:T.DoubleSide,roughness:.88}));
    }
    const tower=new T.Group();body.add(tower);tower.position.set(-.207,.149,-.052);
    box(tower,'#f4cd86',0,.085,0,.055,.17,.06);
    windowArch(tower,0,.094,.03,.020,.046,'#284884');
    const bellRoof=mesh(tower,new T.ConeGeometry(.050,.095,4),'#ce5739',0,.210,0);
    bellRoof.rotation.y=Math.PI/4;
    const vane=new T.Group();tower.add(vane);vane.position.y=.259;
    line(vane,'#aa803e',[[0,-.006,0],[0,.043,0]],.0024);
    blade(vane,'#ebbe51',[[0,.03,0],[.012,.032,0],[.031,.028,0]],[.007,.007,.001],.28);
    house(body,-.221,.138,.026,.112);house(body,-.112,.141,.015,.113,'#dc823f');
    house(body,-.326,.13,.012,.095,'#ec982f');
    line(body,'#795d3b',[[-.045,.08,0],[-.055,.184,0],[-.015,.271,-.006],[.015,.318,-.015]],.008);
    for(let j=0;j<7;j++) {
      const x=-.045+.012*j,y=.176+.019*j,sd=j%2?1:-1;
      oval(body,j%3?'#62864b':'#93a254',x+sd*.025,y,sd*.018,.036,.016,.022).rotation.z=sd*.6;
      if(j%2===0) oval(body,'#e9ab27',x+sd*.048,y-.022,sd*.02,.018,.022,.018);
    }
    return {root,pose(f){const s=Math.sin(f*Math.PI*2);
      tail.rotation.set(.18*s,-.41*s,.17*s); fins.forEach((fin,j)=>fin.rotation.set((j?1:-1)*(.23+.39*s),s*.16,.12*s));
      body.rotation.x=.045*s;vane.rotation.y=s*.82; }};
  }
  function make(key){
    if(key==='getok')return whale();
    if(key==='litefusion')return porchSculpture.make();
    return roundResidents.make(key);
  }
  return {make,mat,mesh,oval,box,line,house,blade,setPaint(hull,fiber){whalePaint=hull;grain=fiber;}};
})();
