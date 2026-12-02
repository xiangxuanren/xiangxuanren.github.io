// Elsewhere's buildings and trees stand on the XZ plane. All ornament is geometry:
// the eaves, open galleries, folded foliage and underside of a span survive an orbit.
const islandCraft = (() => {
  const T = THREE, tau = 2 * Math.PI;
  const D = new Map(), M = new Map();
  const palette = {
    cream: '#eed097', apricot: '#dfa877', butter: '#f2d998',
    tile: '#b95840', coral: '#d47b56', redTile: '#ad513d', tileShade: '#974d43',
    sea: '#658f91', teal: '#548787', deep: '#365d72', plum: '#685764',
    oak: '#a67751', chestnut: '#86634f', gold: '#d9aa5e', brass: '#b58c59',
    cypress: '#528774', leaf: '#7ba284', sage: '#99b294', olive: '#809671'
  };
  function cached(cache, key, factory) {
    if (!cache.has(key)) cache.set(key, factory());
    return cache.get(key);
  }
  function material(color) {
    return cached(M, color, () => new T.MeshStandardMaterial({
      color, roughness: .9, metalness: 0
    }));
  }
  function solid(parent, geometry, color, x=0,y=0,z=0) {
    const m = new T.Mesh(geometry, material(color));
    m.position.set(x,y,z); m.castShadow=m.receiveShadow=true;parent.add(m);return m;
  }
  function box(p,color,x,y,z,w,h,d) {
    const geo=cached(D,'box',()=>new T.BoxGeometry(1,1,1));
    const b=solid(p,geo,color,x,y,z);b.scale.set(w,h,d);return b;
  }
  function revolved(contour, segments=12) {
    return new T.LatheGeometry(contour.map(([r,y])=>new T.Vector2(r,y)),segments);
  }
  function pillar(p,color,x,y,z,r,h,top=1,n=10) {
    const geo=cached(D,'pillar-'+top+'-'+n,()=>new T.CylinderGeometry(top,1,1,n));
    const m=solid(p,geo,color,x,y+h/2,z);m.scale.set(r,h,r);return m;
  }
  function orb(p,color,x,y,z,rx,ry,rz) {
    const m=solid(p,cached(D,'orb',()=>new T.SphereGeometry(1,10,7)),color,x,y,z);
    m.scale.set(rx,ry,rz);return m;
  }
  function rod(p,color,start,end,r,top=1) {
    const a=new T.Vector3(...start), b=new T.Vector3(...end),direction=b.sub(a),len=direction.length();
    const m=pillar(p,color,0,-.5,0,r,1,top,7);
    m.scale.y=len;m.position.copy(a).addScaledVector(direction,.5);
    m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),direction.normalize());return m;
  }
  function relief(p,color,points,thickness,x=0,y=0,z=0) {
    const shape=new T.Shape(); shape.moveTo(...points[0]);
    for (const pt of points.slice(1))shape.lineTo(...pt);
    shape.closePath();
    return solid(p,new T.ExtrudeGeometry(shape,{depth:thickness,bevelEnabled:false}),color,x,y,z);
  }
  function opening(p,x,y,w,h,style) {
    const isDoor=style==='door', shade=isDoor?'#53667b':'#537c85';
    const key='arch-'+w+'-'+h;
    const geo=cached(D,key,()=>{
      const shape=new T.Shape(), r=w*.5, rise=h-r;
      shape.moveTo(-r,0);shape.lineTo(r,0);shape.lineTo(r,rise);
      shape.absarc(0,rise,r,0,Math.PI,false);shape.closePath();
      return new T.ExtrudeGeometry(shape,{depth:.012,bevelEnabled:false,curveSegments:6});
    });
    solid(p,geo,shade,x,y,.002);
    if(isDoor){
      for(const side of [-1,1])box(p,palette.cream,x+side*(w+.036)/2,y+(h-w*.46)/2,.018,.028,h-w*.46,.03);
      orb(p,palette.gold,x+w*.23,y+h*.36,.032,.017,.015,.010);
      for(let i=0;i<5;i++){
        const a=(i+.5)*Math.PI/5,r=w*.5+.013;
        const stone=box(p,i%2?palette.butter:palette.cream,x+r*Math.cos(a),y+h-w*.5+r*Math.sin(a),.02,r*.56,.032,.037);stone.rotation.z=a-Math.PI/2;
      }
      box(p,'#cfab82',x,y+.014,.037,w+.07,.025,.1);
    }else{
      box(p,'#d9bc8e',x,y+h*.35,.021,w*.92,.012,.019);
      box(p,'#d9bc8e',x,y+h*.43,.021,.011,h*.81,.019);
      box(p,'#f5d598',x,y+.013,.025,w+.044,.03,.067);
      for(const side of [-1,1]){
        const hinge=new T.Group();p.add(hinge);hinge.position.set(x+side*w*.56,y,.012);hinge.rotation.y=side*.34;
        box(hinge,palette.sea,side*.032,h*.39,0,.065,h*.72,.018);
        for(let j=0;j<3;j++)box(hinge,'#729999',side*.032,h*(.19+j*.17),.01,.057,.011,.012);
      }
    }
  }
  function wallFace(p,x,z,rotation) {
    const face=new T.Group();p.add(face);face.position.set(x,0,z);face.rotation.y=rotation;return face;
  }
  function roof(p,y,width,depth,rise,color) {
    // A solid, pitched roof runs along Z. A separate, small fillet rounds its ridge.
    const r=relief(p,color,[[-width/2,0],[-width/2,.035],[0,rise+.035],[width/2,.035],[width/2,0],[0,rise-.022]],depth,0,y,-depth/2);
    for(const side of [-1,1]){
      const run=width*.5;
      for(let j=1;j<=4;j++){
        const q=j/5,xx=side*run*q,yy=y+rise*(1-q)+.036;
        rod(p,j%2?'#d18363':'#bf7057',[xx,yy,-depth*.5],[xx,yy,depth*.5],.009);
      }
      for(let row=0;row<4;row++){
        const t=(row+.33)/4.7, stepx=run*.095,steph=rise*.095;
        for(let j=0;j<3;j++){
          const z=(-.36+j*.30+(row%2)*.11)*depth;
          const xx=side*run*t, yy=y+rise*(1-t)+.038;
          rod(p,'#cc8062',[xx,yy,z],[xx+side*stepx,yy-steph,z],.0058);
        }
      }
      box(p,palette.tileShade,side*width*.49,y+.008,0,.039,.035,depth);
    }
    rod(p,palette.coral,[0,y+rise+.043,-depth*.517],[0,y+rise+.043,depth*.517],.022);
    return r;
  }
  function cottage(style=0) {
    const root=new T.Group();
    const kind=Number.isFinite(+style)?Math.abs(+style|0)%3:({tower:2,harbor:1}[style]??0);
    const width=[.76,.84,.67][kind], depth=[.70,.67,.72][kind], wallH=[.62,.55,.73][kind], rise=[.34,.31,.30][kind];
    box(root,'#c39977',0,.05,0,width+.034,.1,depth+.03);
    solid(root,cached(D,'house-'+kind,()=>{
      const sh=new T.Shape();sh.moveTo(-width/2,0);sh.lineTo(width/2,0);sh.lineTo(width/2,wallH);sh.lineTo(0,wallH+rise);sh.lineTo(-width/2,wallH);sh.closePath();
      return new T.ExtrudeGeometry(sh,{depth,bevelEnabled:false});
    }),[palette.cream,palette.apricot,palette.butter][kind],0,.07,-depth/2);
    roof(root,wallH+.07,width+.128,depth+.12,rise+.025,[palette.tile,palette.redTile,palette.coral][kind]);
    const front=wallFace(root,0,depth/2,0),back=wallFace(root,0,-depth/2,Math.PI);
    opening(front,-width*.18,.075,.145,.31,'door');opening(front,width*.23,.214,.125,.162);
    opening(back,-width*.19,.23,.118,.166);opening(back,width*.21,.211,.118,.155);
    // Faceted cornerstones are laid across both adjoining faces. Each gable
    // has a recessed wheel window and a timber strip under its overhang.
    for(const side of [-1,1]){
      for(const dir of [-1,1]){
        for(let j=0;j<3;j++){
          box(root,j%2?'#dfb48b':'#e7c397',side*(width*.5-.026),.153+j*.106,dir*(depth*.5-.017),j%2?.092:.065,.045,j%2?.047:.069);
        }
        rod(root,'#d2a174',[0,wallH+rise+.045,dir*(depth*.5+.003)],[side*(width*.5-.014),wallH+.065,dir*(depth*.5+.003)],.014);
      }
    }
    const cellar=wallFace(root,-width/2,0,-Math.PI/2),shop=wallFace(root,width/2,0,Math.PI/2);
    opening(cellar,0,.196,.13,.178);opening(shop,kind===1?-.13:0,.219,.131,.17);
    const ventY=wallH+.095;
    for(const face of [front,back]){
      orb(face,'#e7bd88',0,ventY+.042,.013,.067,.069,.018);
      orb(face,palette.deep,0,ventY+.042,.029,.045,.047,.010);
      box(face,palette.cream,0,ventY+.042,.041,.010,.080,.005);
    }
    if(kind!==2){
      for(const [side,h] of [[1,.128],[-1,.105]]){
        const x=side*width*.40,z=depth*.50+.082;
        pillar(root,side===1?'#c18365':'#cb926d',x,0,z,.046,h,.147/.092);
        pillar(root,'#ab745b',x,h-.018,z,.080,.027,.98);
        for(let j=0;j<5;j++){
          const a=j*tau/5+.21;
          leafBlade(root,j%2?palette.sage:palette.leaf,[[x,h,z],[x+.049*Math.cos(a),h+.10+(j%2)*.03,z+.055*Math.sin(a)]],.036);
        }
      }
    }
    const chimneyX=width*.28, chimneyZ=-depth*.21,chimneyBase=wallH+.10+rise*.43;
    box(root,'#b97962',chimneyX,chimneyBase+.099,chimneyZ,.095,.232,.099);
    box(root,'#c78b70',chimneyX,chimneyBase+.218,chimneyZ,.125,.044,.125);
    box(root,'#715c59',chimneyX,chimneyBase+.243,chimneyZ,.074,.008,.076);
    if(kind===1) {
      const awning=wallFace(root,width/2,0,Math.PI/2);
      for(let j=0;j<6;j++){
        const b=box(awning,j%2?palette.butter:palette.sea,(j-2.5)*.067,.471,.076,.067,.025,.19);b.rotation.x=.24;
      }
      for(const x of [-.167,.167])rod(awning,'#987b60',[x,.33,.019],[x,.453,.153],.010);
    }else if(kind===2){
      const tx=-.245,tz=-.18;
      box(root,'#e5bb81',tx,.754,tz,.186,.68,.20);
      const bell=wallFace(root,tx,tz+.104,0);opening(bell,0,.91,.085,.14,'bell');
      pillar(root,palette.redTile,tx,1.07,tz,.18,.286,0,4).rotation.y=Math.PI/4;
      pillar(root,palette.gold,tx,1.35,tz,.011,.045,.7);
    }else{
      box(front,'#ad8461',width*.24,.216,.045,.197,.056,.085);
      for(let j=0;j<5;j++)orb(front,j%2?'#c87c60':'#8ba480',width*.24+(j-2)*.033,.251+.011*(j%2),.054,.028,.024,.023);
    }
    return root;
  }
  function bridge(length=2,width=.48,archHeight=.22) {
    const root=new T.Group(), h=Math.max(.05,archHeight), span=Math.max(.25,length),w=Math.max(.12,width);
    const railH=Math.min(.235,w*.49),thick=Math.min(.078,w*.14),steps=Math.max(10,Math.min(30,Math.ceil(span/.13)));
    const y=t=>.028+h*4*t*(1-t), x=t=>(t-.5)*span, pz=w*.465;
    for(let i=0;i<steps;i++){
      const a=i/steps,b=(i+1)/steps;
      const dx=span/steps,dy=y(b)-y(a);
      const plank=box(root,i%5===0?'#c99570':'#d6aa7b',(x(a)+x(b))/2,(y(a)+y(b))/2-thick*.5,0,Math.hypot(dx,dy)*.981,thick,w);
      plank.rotation.z=Math.atan2(dy,dx);
    }
    for(const side of [-1,1]){
      const z=side*(w*.5-.025);
      const arch=[];
      for(let j=0;j<=18;j++){const t=j/18;arch.push([x(t),y(t)-thick*.45]);}
      for(let j=18;j>=0;j--){const t=j/18;arch.push([x(t),y(t)-thick-.036-.058*(1-Math.sin(t*Math.PI))]);}
      relief(root,'#a77b5c',arch,.048,0,0,z-.024);
      const stretches=Math.max(4,Math.min(8,Math.round(span/.36)));
      for(let j=0;j<=stretches;j++){
        const t=j/stretches,xx=x(t)*.968,yy=y(t);
        box(root,palette.chestnut,xx,yy+railH*.48,z,.036,railH,.04);
        orb(root,palette.gold,xx,yy+railH+.012,z,.026,.029,.026);
        if(j<stretches){
          const q=(j+1)/stretches,nx=x(q)*.968;
          const mid=(q+t)/2;
          for(const [rh,rr,tone] of [[.99,.016,'#b98d5f'],[.45,.008,'#c29a70']]){
            const a=[xx,yy+railH*rh,z],b=[x(mid)*.968,y(mid)+railH*rh,z],c=[nx,y(q)+railH*rh,z];
            rod(root,tone,a,b,rr);rod(root,tone,b,c,rr);
          }
        }
      }
      for(const sign of [-1,1]){
        const xx=sign*span*.455;
        box(root,'#c3a181',xx,-.03,z,Math.min(.18,span*.09),.13,.12);
      }
    }
    for(const t of [.1,.32,.5,.68,.9])box(root,'#a67957',x(t),y(t)-thick-.033,0,.054,.052,w*1.06);
    return root;
  }
  function rand(seed) {
    let s=(Math.round(Number(seed)||0)*2654435761+2023)>>>0;
    return ()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296;};
  }
  // A lobed, tapered crown with a slight lean. Colour travels up individual
  // ribs rather than across horizontal cones.
  function crown(p,geometryKey,profile,color,variation=.07) {
    const g=cached(D,geometryKey,()=>{
      const pos=[],ind=[],colors=[],sides=11;
      for(let j=0;j<profile.length;j++){
        const [r,y,dx,dz]=profile[j];
        for(let k=0;k<sides;k++){
          const a=k*tau/sides,rad=Math.max(.001,r*(1+.077*Math.sin(3*a+j*.59)+.036*Math.cos(5*a-j*.43)));
          pos.push(dx+rad*Math.cos(a),y,dz+rad*Math.sin(a));
          const f=.92+variation*Math.sin(a*2+j*.37)+.087*j/(profile.length-1);
          colors.push(f*(.979+.022*j/profile.length),f,f*.988);
          if(j){const b=j*sides+k,nb=j*sides+(k+1)%sides;ind.push(b-sides,b,nb-sides,nb-sides,b,nb);}
        }
      }
      const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.setIndex(ind);geo.computeVertexNormals();return geo;
    });
    const m=solid(p,g,color);
    m.material=cached(M,'leaf:'+color,()=>new T.MeshStandardMaterial({color,vertexColors:true,roughness:.93}));
    return m;
  }
  function cypress(seed=0) {
    const root=new T.Group(),r=rand(seed);
    pillar(root,palette.chestnut,0,0,0,.064,.69,.53,8);
    const leaf=[palette.cypress,palette.leaf,'#62938a',palette.olive][Math.floor(r()*4)];
    const shape=[[.01,.18,0,0],[.14,.29,.0,0],[.202,.48,-.018,.023],[.219,.72,-.036,.004],[.168,.94,-.013,-.011],[.118,1.18,.012,-.013],[.066,1.4,.044,-.018],[.012,1.60,.047,0],[.001,1.68,.062,.015]];
    const body=crown(root,'cypress-main',shape,leaf);body.rotation.y=r()*tau;
    const sideShape=[[.03,0,0,0],[.095,.07,.01,0],[.105,.21,.018,.013],[.055,.42,.054,.015],[.002,.56,.067,0]];
    for(let i=0;i<3;i++){
      const a=i*tau/3+r()*.62,off=.124;
      const tuft=crown(root,'cypress-finger',sideShape,i%2?'#729a7e':'#629482',.05);
      tuft.position.set(off*Math.cos(a),.29+r()*.34,off*Math.sin(a));tuft.rotation.y=-a;
    }
    root.rotation.y=r()*tau;return root;
  }
  function orchardTree(seed=0) {
    const root=new T.Group(),r=rand(seed);
    rod(root,palette.chestnut,[0,0,0],[-.073,.53,.025],.071,.69);
    rod(root,palette.chestnut,[-.073,.49,.025],[.036,.93,.01],.049,.53);
    const crownShape=[[.015,-.18,0,0],[.18,-.13,-.014,0],[.265,.015,-.010,.015],[.23,.16,.014,-.011],[.128,.254,.023,-.013],[.005,.29,.04,0]];
    for(let i=0;i<8;i++){
      const a=i*2.39996+r()*.35,rr=.35*(1-.57*i/8),x=Math.cos(a)*rr,z=Math.sin(a)*rr,y=.77+.061*i;
      const foot=[-.044,.46+.025*i,.019],bend=[x*.75,y-.17,z*.69];
      rod(root,palette.chestnut,foot,bend,.031,.65);rod(root,palette.chestnut,bend,[x,y,z],.021,.41);
      const leaf=crown(root,'orchard-lobe',crownShape,[palette.olive,'#93aa78',palette.leaf,'#a9b681'][i%4]);
      for(let j=0;j<3;j++){
        const q=a+(j-1)*.32,xx=x+.134*Math.cos(q),zz=z+.134*Math.sin(q);
        leafBlade(root,j%2?'#9fb48b':'#7da082',[[xx,y-.015,zz],[xx+.113*Math.cos(q),y+.046+j*.034,zz+.113*Math.sin(q)]],.084);
      }
      leaf.position.set(x,y,z);leaf.scale.setScalar(.78+.28*r());leaf.rotation.y=a;
      for(let j=0;j<2;j++){
        const q=a+j*.98,xx=x+.14*Math.cos(q),zz=z+.14*Math.sin(q);
        rod(root,'#97884a',[xx,y-.02,zz],[xx+.007,y-.106,zz],.006);
        orb(root,j%2? '#e5ad43':'#e9bc55',xx+.007,y-.146,zz,.05,.058,.049);
      }
    }
    return root;
  }
  function leafBlade(p,color,path,width){
    // Four longitudinal ribs wrap the leaf and close its pointed tip.
    const g=cached(D,'foldleaf',()=>{
      const vertices=[0,0,0,-.48,.36,.06,.0,.52,.16,.47,.40,.01,-.29,.65,.03,.26,.71,-.01,.015,1,0,0,.5,-.04];
      const idx=[0,2,1,0,3,2,1,2,4,4,2,6,2,5,6,2,3,5,0,1,7,0,7,3,3,7,5,1,4,7,4,6,7,7,6,5];
      const f=new T.BufferGeometry();f.setAttribute('position',new T.Float32BufferAttribute(vertices,3));f.setIndex(idx);f.computeVertexNormals();return f;
    });
    const a=new T.Vector3(...path[0]),b=new T.Vector3(...path[1]),dir=b.sub(a);
    const m=solid(p,g,color);m.position.copy(a);m.scale.set(width,dir.length(),width*.67);
    m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),dir.normalize());return m;
  }
  function petalForm() {
    // Curled poppy cups grow outwards from a tight keel. Their scalloped outer
    // rims turn back slightly and the reverse side has a matching curved face.
    const pos=[],indices=[],colors=[],rows=6,cols=8;
    for(let face=0;face<2;face++)for(let j=0;j<=rows;j++){
      const t=j/rows, half=.004+.056*Math.sin(Math.min(1,t*.88)*Math.PI*.77);
      for(let i=0;i<=cols;i++){
        const w=2*i/cols-1, edge=w*w, lobe=1-.14*Math.cos(w*Math.PI*1.75)*t*t;
        pos.push(w*half,.015*t+.054*t*t+.023*edge*t-.011*t*t*t-Math.cos(w*Math.PI)*.009*t-face*.004,(.018+.070*t)*lobe);
        const f=.83+.18*t+.035*Math.cos(w*6+t*4);colors.push(f,.98*f,.94*f);
        const k=pos.length/3-1;
        if(i&&j){
          if(!face)indices.push(k-cols-2,k-1,k,k-cols-2,k,k-cols-1);
          else indices.push(k-cols-2,k,k-1,k-cols-2,k-cols-1,k);
        }
      }
    }
    const n=(rows+1)*(cols+1),edge=[];
    for(let i=0;i<=cols;i++)edge.push(i);
    for(let j=1;j<=rows;j++)edge.push(j*(cols+1)+cols);
    for(let i=cols-1;i>=0;i--)edge.push(rows*(cols+1)+i);
    for(let j=rows-1;j>0;j--)edge.push(j*(cols+1));
    edge.forEach((a,i)=>{const b=edge[(i+1)%edge.length];indices.push(a,b,n+b,a,n+b,n+a);});
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setIndex(indices);g.computeVertexNormals();return g;
  }
  function flowers(seed=0){
    const root=new T.Group(),r=rand(seed);const blossom=['#d77b61','#ebad5d','#db9478'];
    for(let i=0;i<5;i++){
      const a=i*2.399+r()*.42,rr=.028+Math.sqrt(r())*.16,x=rr*Math.cos(a),z=rr*Math.sin(a),h=.23+.16*r();
      const end=[x+.064*Math.cos(a),h,z+.040*Math.sin(a)];
      rod(root,palette.olive,[x,0,z],end,.007,.55);
      leafBlade(root,palette.leaf,[[x,h*.2,z],[x+.10*Math.cos(a),h*.66,z+.10*Math.sin(a)]],.064);
      leafBlade(root,palette.olive,[[x,h*.12,z],[x-.085*Math.cos(a+.4),h*.53,z-.078*Math.sin(a+.4)]],.052);
      for(let j=0;j<5;j++){
        const angle=j*tau/5+i*.28;
        const color=blossom[(i+Math.abs(seed|0))%3];
        const petal=solid(root,cached(D,'petal',petalForm),color,end[0],end[1],end[2]);
        petal.material=cached(M,'petal:'+color,()=>new T.MeshStandardMaterial({color,vertexColors:true,roughness:.91,side:T.DoubleSide}));
        petal.rotation.y=angle;petal.rotateZ(.055*Math.sin(j*3+i));
      }
      orb(root,'#a77548',end[0],end[1]+.014,end[2],.024,.017,.024);
      orb(root,'#ecc16e',end[0],end[1]+.025,end[2],.015,.012,.015);
    }
    return root;
  }
  function gazebo(){
    const root=new T.Group(),n=8;
    pillar(root,'#c69b77',0,0,0,.63,.07,1,n);
    pillar(root,'#e4bf8c',0,.066,0,.596,.084,1,n);
    pillar(root,'#efcd9c',0,.15,0,.523,.023,1,n);
    for(let j=0;j<n;j++){
      const a=tau*j/n+Math.PI/8,x=.476*Math.cos(a),z=.476*Math.sin(a);
      pillar(root,'#d4a972',x,.172,z,.039,.73,.82);
      pillar(root,palette.butter,x,.166,z,.058,.072,.88);
      pillar(root,palette.butter,x,.842,z,.052,.065,1.14);
      const b=a+tau/n,xx=.476*Math.cos(b),zz=.476*Math.sin(b);
      if(j!==0&&j!==4)rod(root,palette.brass,[x,.407,z],[xx,.407,zz],.018);
      const m=[(x+xx)/2,.883,(z+zz)/2];rod(root,'#d4b482',[x,.69,z],m,.019);rod(root,'#d4b482',[xx,.69,zz],m,.019);
    }
    pillar(root,'#b9875e',0,.896,0,.622,.063,.972,8);
    const geo=cached(D,'gazebo-roof',()=>revolved([[.002,0],[.64,0],[.678,.027],[.554,.103],[.374,.211],[.208,.366],[.095,.454],[.049,.478],[.0,.49]],8));
    solid(root,geo,'#82a199',0,.94,0);
    for(let i=0;i<8;i++){
      const a=i*tau/8,cs=Math.sin(a),sn=Math.cos(a),pts=[[.674,.97],[.544,1.049],[.371,1.154],[.203,1.31],[.088,1.397]];
      for(let j=1;j<pts.length;j++)rod(root,'#c7ac71',[cs*pts[j-1][0],pts[j-1][1],sn*pts[j-1][0]],[cs*pts[j][0],pts[j][1],sn*pts[j][0]],.009);
    }
    pillar(root,palette.brass,0,1.41,0,.026,.085,.53);orb(root,palette.gold,0,1.499,0,.031,.039,.031);
    return root;
  }
  function lantern(){
    const root=new T.Group();pillar(root,palette.chestnut,0,0,0,.071,.063,.82);
    pillar(root,'#817568',0,.055,0,.034,.62,.71,8);
    pillar(root,palette.brass,0,.665,0,.098,.041,.92,6);
    pillar(root,'#f2cb7e',0,.705,0,.075,.169,1.29,6);
    for(let j=0;j<6;j++){
      const a=tau*j/6;rod(root,'#9a8061',[.076*Math.sin(a),.705,.076*Math.cos(a)],[.099*Math.sin(a),.875,.099*Math.cos(a)],.007);
    }
    pillar(root,'#808a85',0,.866,0,.126,.09,.16,6);
    orb(root,palette.brass,0,.965,0,.023,.035,.023);
    return root;
  }
  function cloudDock(){
    const root=new T.Group();
    // Two inverted braces leave the jetty open underneath.
    for(const z of [-.27,.27]){
      box(root,'#b38c66',0,.16,z,1.62,.075,.088);
      for(const sign of [-1,1])rod(root,'#af8361',[sign*.27,.035,z],[sign*.69,.18,z],.045);
    }
    for(let j=0;j<13;j++)box(root,j%4?'#d5b58c':'#e3c797',(j-6)*.126,.216,0,.121,.057,.768);
    for(const side of [-1,1]){
      for(let j=-1;j<=1;j++) {
        const x=j*.72,z=side*.351;
        box(root,'#a88460',x,.395,z,.051,.36,.051);
        orb(root,palette.gold,x,.585,z,.044,.05,.044);
        if(j<1){
          const a=[x,.524,z],m=[x+.36,.472,z],b=[x+.72,.524,z];
          rod(root,'#c6a569',a,m,.013);rod(root,'#c6a569',m,b,.013);
        }
      }
    }
    return root;
  }
  return {bridge,cottage,cypress,orchardTree,flowers,gazebo,lantern,cloudDock};
})();
