// All scenery encircles the camera. Sky colour depends on direction and the sea
// and island silhouettes continue through a complete revolution.
const panoramaAir=(()=>{
  const T=THREE,TAU=Math.PI*2,v=(x,y,z)=>new T.Vector3(x,y,z);
  const skyDirection=v(.145,-.004,-.99).normalize();
  function atmosphere(scene,clock,dusk){
    scene.fog=new T.Fog('#e5d1b5',24,70);
    const dome=new T.Mesh(new T.SphereGeometry(123,48,30),new T.ShaderMaterial({
      uniforms:{time:clock,night:dusk,sunDir:{value:skyDirection}},side:T.BackSide,depthWrite:false,fog:false,
      vertexShader:`varying vec3 direction;void main(){direction=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader:`varying vec3 direction;uniform float time,night;uniform vec3 sunDir;
        float pigment(vec3 p){return sin(p.x+sin(p.z*1.71))*cos(p.z*.87+p.y+.56*sin(p.x*1.9));}
        void main(){
          vec3 d=normalize(direction);
          vec2 wind=vec2(cos(time*.016),sin(time*.016));
          float altitude=smoothstep(-.246,.088,d.y);
          float west=.5+.5*dot(d.xz,vec2(-.8,.6));
          vec3 horizon=mix(vec3(.995,.815,.63),vec3(.988,.785,.708),west);
          vec3 crown=mix(vec3(.38,.674,.792),vec3(.45,.596,.82),west*.90);
          vec3 paper=mix(horizon,crown,altitude);
          float teal=sin(2.9*d.x+.86*d.z+.3)*.5+.5;
          paper=mix(paper,vec3(.48,.776,.793),teal*altitude*.44);
          // Pigments drift along the sweep of the sky, with a warm edge on
          // their lower faces. They continue cleanly around the sky sphere.
          vec3 brush=d*vec3(6.2,10.,6.2)+vec3(wind.x*.17,0.,wind.y*.17);
          float warping=pigment(brush*.62)*.61+pigment(brush*1.29+.8)*.28+pigment(brush*2.87)*.11;
          float arc=d.y*23.+1.3*d.z+2.9*d.x*d.z+2.35*warping;
          float airbrush=.5+.5*cos(arc);
          float broken=smoothstep(-.52,.74,pigment(brush*.51+.76)+.3*pigment(brush*1.41));
          float veil=pow(max(.00001,airbrush),3.8)*(.19+.54*broken);
          paper=mix(paper,mix(vec3(.79,.77,.85),vec3(.985,.861,.762),west),veil*.86);
          float thin=pow(max(.00001,.5+.5*cos(arc*1.07+.90)),17.);
          paper+=thin*broken*vec3(.039,.033,.021);
          float skip=pigment(brush*3.2+vec3(warping,0.,0.));
          float bristle=sin(d.y*149.+8.*warping+d.x*21.+3.3*skip);
          paper+=vec3(.012,.010,.007)*(bristle*.7+skip*.6);
          // Wide, translucent scumbles follow curved wind shear. They thin out
          // over the middle sky, leaving breathing room around the whale.
          float bearing=atan(d.x,-d.z);
          float bank1=.049+.057*sin(2.*bearing+.53)+.029*cos(3.*bearing-.81)+.016*warping;
          float wide=.023+.012*sin(3.*bearing-.12);
          float v=(d.y-bank1)/wide;
          float ends=smoothstep(-.53,.80,cos(bearing*3.-.10))*.69+.05;
          float plume=smoothstep(-1.07,-.70,v)*(1.-smoothstep(.02,1.12,v))*ends;
          paper=mix(paper,mix(vec3(.61,.58,.81),vec3(.69,.80,.87),.5+.5*cos(bearing*2.+1.)),plume*.80);
          float glaze=smoothstep(-.52,-.32,v)*(1.-smoothstep(.05,.61,v))*ends;
          paper=mix(paper,vec3(.995,.889,.767),glaze*.69);
          float bank2=-.071+.029*sin(2.*bearing-1.3)+.048*cos(bearing*3.+.94)+.009*warping;
          float sub=(d.y-bank2)/(.014+.005*cos(bearing*3.));
          float gap=smoothstep(-.24,.87,cos(bearing*4.+1.4));
          paper=mix(paper,vec3(.92,.73,.76),gap*.37*exp(-1.4*abs(sub+.33)));
          paper=mix(paper,vec3(1.,.908,.753),gap*.71*exp(-1.7*abs(sub-.29)));
          float sun=max(0.,dot(d,sunDir));
          vec2 uv=vec2(dot(d,normalize(cross(sunDir,vec3(0.,1.,0.)))),d.y-sunDir.y);
          float r=length(uv);
          float lit=pow(sun,23.);
          paper=mix(paper,vec3(1.,.836,.596),lit*.67);
          // A pair of unequal, open brushstrokes catches the rim of the sun.
          // Their falloff in X keeps them from reading as concentric rings.
          float blade1=exp(-abs(uv.y+.049-4.85*uv.x*uv.x+.21*uv.x)*84.)*exp(-17.*abs(uv.x+.062));
          float blade2=exp(-abs(uv.y+.064-2.36*uv.x*uv.x+.10*uv.x)*125.)*exp(-12.*abs(uv.x-.112));
          float warm=clamp((blade1*.76+blade2*.57)*smoothstep(.916,.985,sun),0.,1.);
          paper=mix(paper,vec3(1.,.934,.731),warm);
          paper=mix(paper,vec3(1.,.891,.565),.44*exp(-20.*max(r-.041,0.))*lit);
          float edge=r+.00033*pigment(d*190.);
          float disc=(1.-smoothstep(.042,.0432,edge))*smoothstep(.995,.998,sun);
          vec3 sunlight=mix(vec3(.989,.453,.192),vec3(1.,.816,.315),smoothstep(-.046,.044,.94*uv.x-.77*uv.y));
          sunlight+=.031*vec3(1.,.72,.25)*smoothstep(.035,.043,r);
          paper=mix(paper,sunlight,disc);
          vec3 evening=mix(vec3(.87,.65,.65),vec3(.24,.29,.49),smoothstep(-.22,.12,d.y));
          paper=mix(paper,evening,night*(.43+.38*smoothstep(-.20,.12,d.y)));
          gl_FragColor=vec4(pow(max(paper,vec3(0.)),vec3(2.2)),1.);
          #include <colorspace_fragment>
        }`}));
    dome.renderOrder=-10;scene.add(dome);
    driftingBanks(scene,clock,dusk);windStitches(scene,clock,dusk);
    const positions=[],indices=[];
    for(let i=0;i<=62;i++)for(let j=0;j<=150;j++){
      const r=99*(i/62)**1.18,a=j/150*TAU,x=r*Math.cos(a),z=r*Math.sin(a);
      positions.push(x,panoramaLand.oceanFloor(x,z),z);
      if(i&&j){const k=i*151+j;indices.push(k-152,k-151,k,k-152,k,k-1);}
    }
    const oceanGeo=new T.BufferGeometry();oceanGeo.setAttribute('position',new T.Float32BufferAttribute(positions,3));oceanGeo.setIndex(indices);
    const sea=new T.Mesh(oceanGeo,new T.ShaderMaterial({
      uniforms:{time:clock,night:dusk},depthWrite:true,side:T.DoubleSide,
      vertexShader:`varying vec3 seaPoint;void main(){vec4 p=modelMatrix*vec4(position,1.);seaPoint=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`,
      fragmentShader:`varying vec3 seaPoint;uniform float time,night;
        void main(){
          vec2 p=seaPoint.xz;float dist=length(p);
          float ripple=sin(p.x*1.7+p.y*6.7+sin(p.y*1.8+p.x)*.76+time*.79);
          float thread=pow(.5+.5*ripple,33.)*pow(.5+.5*sin(p.x*4.3-p.y+time*.29),9.);
          float band=.5+.5*sin(p.y*.83+p.x*.33+sin(p.x*.76));
          vec3 near=mix(vec3(.081,.28,.38),vec3(.20,.48,.49),band*.58);
          vec3 sea=mix(near,vec3(.67,.78,.72),smoothstep(9.,40.,dist));
          // Shoal colour, the deeper band beneath the headland and sparse
          // breakwater crests follow the same polar coast as the terrain.
          float angle=atan(p.y/5.67,p.x/8.18);
          float rad=1.+.052*sin(3.*angle+.70)+.047*cos(5.*angle+.31)+.018*sin(8.*angle-.32);
          float shore=length(vec2(p.x/8.18,p.y/5.67))/rad-1.;
          float sand=exp(-max(0.,shore)*13.);
          sea=mix(sea,vec3(.25,.55,.49),sand*.85);
          sea*=1.-.22*exp(-abs(shore-.015)*41.);
          float surf=shore*84.+.42*sin(angle*23.)+time*.54;
          float foam=pow(.5+.5*cos(surf),20.)*smoothstep(-.2,.8,sin(angle*7.+shore*18.)+.49*sin(angle*19.));
          sea+=vec3(.25,.28,.19)*foam*exp(-abs(shore-.088)*19.);
          sea+=thread*vec3(.105,.095,.062)*(1.-smoothstep(15.,70.,dist))*.84;
          sea=mix(sea,vec3(.86,.78,.63),smoothstep(26.,79.,dist)*.79);
          sea=mix(sea,sea*vec3(.70,.72,.87),night*.32);
          gl_FragColor=vec4(sea,1.);
          #include <colorspace_fragment>
        }`}));
    scene.add(sea);
    // Low, distant arches of land have a source of light on every bearing.
    const verts=[],colors=[],idx=[];
    for(let island=0;island<16;island++){
      const a=island/16*TAU+.12*Math.sin(island*7.8),
        dist=29+9*(.5+.5*Math.sin(island*13.3)),cx=Math.sin(a)*dist,cz=Math.cos(a)*dist,
        rx=3.6+3.9*(.5+.5*Math.sin(island*5.7)),rz=2.1+1.8*(.5+.5*Math.cos(island*7.5));
      const start=verts.length/3;
      for(let k=0;k<8;k++)for(let j=0;j<=40;j++){
        const ang=j/40*TAU,ring=k/7,shape=(1+.14*Math.sin(ang*3.0+island)+.10*Math.cos(ang*5.0-island)),r=ring*shape;
        const x=cx+rx*r*Math.cos(ang),z=cz+rz*r*Math.sin(ang);
        const y=panoramaLand.oceanFloor(x,z)-.24+(1-ring**1.25)*(1.08+1.94*Math.sin(island*2.4)**2+1.78*Math.sin(ang+island)*ring+1.12*Math.sin(ang*3.+island)*ring)+.46*Math.sin(3*ang+island)*ring*(1-ring);
        verts.push(x,y,z);
        const col=new T.Color(island%3===0?'#8d9eab':island%3===1?'#a6a4b1':'#8ca6a3').lerp(new T.Color('#d9c6a5'),ring*.66);
        colors.push(col.r,col.g,col.b);
        if(k&&j){const q=start+k*41+j;idx.push(q-42,q-41,q,q-42,q,q-1);}
      }
    }
    const far=panoramaLand.surface(scene,verts,idx,colors);far.castShadow=far.receiveShadow=false;
  }
  function sweep(group,points,widths,thickness,swatches,twist=0){
    const path=new T.CatmullRomCurve3(points.map(p=>v(...p))),verts=[],cols=[],ix=[],steps=44,sides=18;
    const c=swatches.map(s=>new T.Color(s)),tan=new T.Vector3();
    for(let i=0;i<=steps;i++){
      const u=i/steps,pt=path.getPoint(u);path.getTangent(u,tan);
      const s=u*(widths.length-1),k=Math.min(widths.length-2,Math.floor(s)),w=Math.max(.003,T.MathUtils.lerp(widths[k],widths[k+1],s-k));
      const localZ=v(0,0,1).addScaledVector(tan,-tan.z).normalize();
      const localY=new T.Vector3().crossVectors(localZ,tan).normalize();
      const tilt=twist*Math.sin(u*Math.PI)+.14*Math.sin(u*TAU);
      for(let j=0;j<=sides;j++){
        const phi=j/sides*TAU,cy=Math.cos(phi),cz=Math.sin(phi),h=w*cy,b=w*thickness*cz;
        const p=pt.clone().addScaledVector(localY,h*Math.cos(tilt)-b*Math.sin(tilt)).addScaledVector(localZ,b*Math.cos(tilt)+h*Math.sin(tilt));
        verts.push(p.x,p.y,p.z);
        const color=c[0].clone().lerp(c[1],T.MathUtils.smoothstep(-cy+.91*cz,-.74,.75)).lerp(c[2],Math.pow(Math.abs(cz),8)*.22);
        color.multiplyScalar(.982+.025*Math.sin(u*12+cz*4));cols.push(color.r,color.g,color.b);
        if(i&&j){const q=i*(sides+1)+j;ix.push(q-sides-2,q-sides-1,q,q-sides-2,q,q-1);}
      }
    }
    return panoramaLand.surface(group,verts,ix,cols);
  }
  // Loft a flattened, cambered brushstroke through space. Its broad face turns
  // toward the light, with a contrasting painted edge exposed on the fold.
  function feather(points,widths,depth,twist,inks){
    const path=new T.CatmullRomCurve3(points.map(a=>v(...a)),false,'centripetal');
    const pigment=inks.map(c=>new T.Color(c)),pos=[],colors=[],indices=[];
    const rows=48,sides=14,k=widths.length-1;
    for(let i=0;i<=rows;i++){
      const u=i/rows,p=path.getPoint(u),tangent=path.getTangent(u);
      const z=v(0,0,1).addScaledVector(tangent,-tangent.z).normalize();
      const y=new T.Vector3().crossVectors(z,tangent).normalize();
      const j=Math.min(k-1,Math.floor(u*k)),f=T.MathUtils.smootherstep(u*k-j,0,1);
      const w=Math.max(.0007,T.MathUtils.lerp(widths[j],widths[j+1],f));
      const roll=twist*(u-.31)+.18*Math.sin(u*TAU),cs=Math.cos(roll),sn=Math.sin(roll);
      for(let n=0;n<=sides;n++){
        const phi=n/sides*TAU,cy=Math.cos(phi),cz=Math.sin(phi);
        const b=w*cy,h=w*depth*(cz*(.77+.24*cy)+.36*(1.-cy*cy));
        const pt=p.clone().addScaledVector(y,b*cs-h*sn).addScaledVector(z,h*cs+b*sn);
        pos.push(pt.x,pt.y,pt.z);
        const rim=cy+.16*Math.sin(u*5.0+.16*cz)+.19*cz;
        const c=pigment[0].clone().lerp(pigment[1],T.MathUtils.smoothstep(rim,-.91,.36))
          .lerp(pigment[2],T.MathUtils.smoothstep(rim,.12,.98));
        const glint=Math.exp(-((rim-.19)**2)/.015)*Math.sin(u*Math.PI)**.65;
        const lowerFold=T.MathUtils.smoothstep(-.49-rim,-.12,.21);
        c.lerp(pigment[0],lowerFold*.33).lerp(pigment[2],glint*.26);
        c.multiplyScalar(.988+.020*Math.sin(u*14.+cz*3.)+.018*Math.sin(rim*24.+u*3.5)*Math.sin(u*Math.PI));
        colors.push(c.r,c.g,c.b);
        if(i&&n){const q=i*(sides+1)+n;indices.push(q-sides-2,q-sides-1,q,q-sides-2,q,q-1);}
      }
    }
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setIndex(indices);g.computeVertexNormals();return g;
  }
  const bankInks=[
    ['#7c71ad','#dcacbd','#fff0ce'],['#456ab0','#9bbed3','#fff0cb'],
    ['#a270b1','#eba3a3','#ffe8b5'],['#6d9ba5','#add0ce','#fff0c4']
  ];
  function foldingBank(variant,ink,stroke){
    // Each formation has its own silhouette. A broad outer fold shelters
    // thinner strokes on its lee side, where condensed vapour trails away.
    if(variant===0){
      stroke([[-2.85,-.10,0],[-1.78,-.07,.07],[-1.01,.05,.14],[-.37,.47,.05],[.26,.88,-.07],[.93,.91,-.12],[1.47,.59,-.18],[1.66,.25,-.14]],
        [.001,.052,.16,.23,.37,.36,.15,.001],.73,-.48,ink);
      stroke([[-2.57,-.13,.07],[-1.60,-.08,.18],[-.98,-.02,.30],[-.27,.21,.32],[.31,.43,.25],[1.06,.53,.17],[1.47,.37,.06]],
        [.001,.045,.10,.13,.15,.10,.001],.61,.45,[ink[0],ink[1],'#fff0d4']);
      stroke([[-1.31,-.04,-.29],[-.88,.29,-.35],[-.65,.73,-.38],[-.26,.95,-.40],[.21,.95,-.50],[.53,.75,-.53]],
        [.001,.17,.20,.23,.15,.001],1.38,-.54,[ink[0],ink[2],ink[1]]);
    }else if(variant===1){
      stroke([[-2.20,-.08,-.09],[-1.39,-.15,-.09],[-.45,-.06,.02],[.46,.25,.11],[1.18,.75,.05],[1.27,1.17,-.03],[.87,1.48,-.22],[.26,1.46,-.33],[-.17,1.13,-.35]],
        [.001,.054,.12,.19,.25,.29,.30,.16,.001],.66,1.18,ink);
      stroke([[-2.77,-.20,.23],[-1.63,-.14,.27],[-.56,-.10,.33],[.17,.08,.28],[.82,.39,.21],[1.13,.67,.14]],
        [.001,.036,.094,.13,.10,.001],1.02,.30,[ink[0],ink[1],'#fff2c6']);
      stroke([[-.34,-.01,-.12],[.28,.13,-.16],[.94,.56,-.26],[1.08,.97,-.29],[.78,1.13,-.33],[.38,1.14,-.33],[.09,1.01,-.35]],
        [.001,.077,.15,.13,.13,.071,.001],.89,.92,[ink[0],ink[1],ink[2]]);
      stroke([[-1.58,-.08,-.24],[-1.15,.09,-.32],[-.76,.36,-.41],[-.43,.40,-.48],[-.04,.27,-.48]],
        [.001,.11,.15,.13,.001],1.03,-.45,[ink[0],ink[2],ink[1]]);
    }else{
      stroke([[-2.34,-.08,.06],[-1.59,-.24,.12],[-.90,-.06,.04],[-.35,.29,-.02],[.22,.39,-.12],[.85,.36,-.28],[1.58,.05,-.34],[2.0,.007,-.22]],
        [.001,.09,.14,.17,.19,.15,.062,.001],.93,-.42,ink);
      stroke([[-1.47,-.16,.16],[-.67,-.11,.24],[-.03,.04,.25],[.72,.17,.22],[1.43,.10,.14],[2.44,-.07,.06]],
        [.001,.054,.10,.079,.046,.001],.76,.41,[ink[0],ink[1],ink[2]]);
    }
  }
  function driftingBanks(scene,clock,dusk){
    const verts=[],normals=[],colors=[],wind=[],indices=[];
    const p=v(0,0,0),n=v(0,0,0);
    // These sit beyond the island. The lower horizontal plumes pass behind
    // the nearer curled ones when the visitor moves between the four quays.
    const banks=[
      [-.688,35,4.82,2.77,0,1,1], [.47,40,1.91,2.15,2,2,-1], [1.08,30,4.78,2.55,1,0,-1],
      [1.72,44,.88,2.15,2,3,1],[2.34,31,3.72,2.95,0,0,-1],[3.02,42,2.16,2.10,2,1,1],
      [3.64,33,4.44,2.83,1,2,1],[4.41,43,1.15,2.32,2,3,-1],[4.87,33,4.14,2.35,0,1,-1],
      [5.74,51,.42,2.22,2,0,1]
    ];
    for(const [a,r,altitude,size,variant,colour,mirror] of banks){
      const basis=new T.Matrix4().makeRotationY(-a);
      basis.scale(v(size*mirror,size,size));basis.setPosition(Math.sin(a)*r,altitude,-Math.cos(a)*r);
      const normalMatrix=new T.Matrix3().getNormalMatrix(basis);
      const add=(path,w,depth,twist,inks)=>{
        const g=feather(path,w,depth,twist,inks),pos=g.attributes.position,normal=g.attributes.normal,col=g.attributes.color,offset=verts.length/3;
        for(let i=0;i<pos.count;i++){
          p.fromBufferAttribute(pos,i).applyMatrix4(basis);n.fromBufferAttribute(normal,i).applyMatrix3(normalMatrix).normalize();
          verts.push(p.x,p.y,p.z);normals.push(n.x,n.y,n.z);colors.push(col.getX(i),col.getY(i),col.getZ(i));
          wind.push(a,r,size);
        }
        for(let j=0;j<g.index.count;j+=3){
          const i=g.index.getX(j),k=g.index.getX(j+1),l=g.index.getX(j+2);
          indices.push(i+offset,(mirror===1?k:l)+offset,(mirror===1?l:k)+offset);
        }
        g.dispose();
      };
      foldingBank(variant,bankInks[colour],add);
    }
    const g=new T.BufferGeometry();
    for(const [name,array] of [['position',verts],['normal',normals],['color',colors],['wind',wind]])g.setAttribute(name,new T.Float32BufferAttribute(array,3));
    g.setIndex(indices);
    const m=new T.ShaderMaterial({vertexColors:true,side:T.DoubleSide,
      uniforms:{vaporTime:clock,dusk},
      vertexShader:`varying vec3 pigment,litNormal;attribute vec3 wind;uniform float vaporTime;
        void main(){
          float a=wind.x,phase=vaporTime*(.085+wind.z*.008)+wind.x*4.;
          vec3 p=position;p.xz+=vec2(cos(a),sin(a))*(.63*sin(phase)+.17*sin(phase*1.7+.2*position.y));
          p.y+=.11*sin(.12*p.x+.09*p.z+phase)+.055*sin(1.51*phase+a);
          pigment=color;litNormal=normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
        }`,
      fragmentShader:`varying vec3 pigment,litNormal;uniform float dusk;
        void main(){
          float sun=.5+.5*dot(normalize(litNormal),normalize(vec3(-.35,.73,.50)));
          vec3 col=pigment*(.77+.32*sun)+.060*vec3(.53,.66,.81);
          col=mix(col,vec3(.50,.58,.65),.17);
          col=mix(col,col*vec3(.40,.44,.52)+vec3(.038,.021,.08),dusk*.90);
          gl_FragColor=vec4(col,1.);
          #include <colorspace_fragment>
        }`
    });
    const clouds=new T.Mesh(g,m);clouds.name='Wind-folded cirrus and distant cloud banks';scene.add(clouds);
  }
  // Tiny warm flakes lift from the waterfall's rolled edge, then grow longer
  // and thinner as the wind carries them up to Stitch's loose sky thread.
  function windStitches(scene,clock,dusk){
    const brush=feather([[-.22,.04,.005],[-.09,.006,-.016],[.065,.018,.006],[.20,.077,.018]],[.001,.045,.052,.001],1.20,.51,
      ['#d48a41','#f8b24f','#fff1ad']);
    const geo=new T.InstancedBufferGeometry().copy(brush);
    const phases=[.04,.16,.32,.63,.78];
    geo.setAttribute('offset',new T.InstancedBufferAttribute(new Float32Array(phases),1));geo.instanceCount=phases.length;
    const ink=new T.ShaderMaterial({vertexColors:true,side:T.DoubleSide,uniforms:{time:clock,night:dusk},
      vertexShader:`attribute float offset;varying vec3 petal;uniform float time;
        void main(){
          float f=fract(time*.064+offset),t=time*.73+12.*offset;
          vec3 src=vec3(5.36,4.64,-3.38),sink=vec3(2.63,6.02,-3.66);
          vec3 mid=vec3(5.62,6.15,-2.98);
          vec3 p=mix(mix(src,mid,f),mix(mid,sink,f),f);
          p.y+=.05*sin(t+6.*f);p.z+=.10*cos(t+offset*17.);
          float size=smoothstep(0.,.105,f)*(1.-smoothstep(.72,1.,f));
          float turn=mix(.38,-.42,f)+.23*sin(t+f*9.);
          vec3 q=position*size;float cs=cos(turn),sn=sin(turn);
          p+=vec3(q.x*cs-q.y*sn,q.y*cs+q.x*sn,q.z+.13*q.x*sin(t));
          petal=color;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
        }`,
      fragmentShader:`varying vec3 petal;uniform float night;
        void main(){
          gl_FragColor=vec4(petal*(1.-night*.54),1.);
          #include <colorspace_fragment>
        }`
    });
    const flecks=new T.Mesh(geo,ink);flecks.frustumCulled=false;flecks.name='Sunlit folds carried from the waterfall to Stitch';scene.add(flecks);brush.dispose();
  }
  function cloudPier(parent,x,y,z,scale,theme,turn){
    const group=new T.Group();group.name='Folded cloud quay';group.position.set(x,y,z);group.scale.setScalar(scale);group.rotation.y=turn;parent.add(group);
    const ink=bankInks[[0,1,2][theme]];
    const cloud= new T.Group();cloud.position.set(.12,.06,-.16);cloud.scale.set(.83,theme===2?.91:.82,.86);group.add(cloud);
    const silk=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.94});
    const add=(path,w,thickness,roll,swatches)=>{
      const fold=new T.Mesh(feather(path,w,thickness,roll,swatches),silk);
      fold.castShadow=fold.receiveShadow=true;cloud.add(fold);
    };
    foldingBank(theme===2?1:0,ink,add);
    // The lower sleeve is sharply creased: a sliver of coloured paper stays
    // visible below the pale landing from the far side, too.
    add([[-1.83,-.11,-.10],[-1.01,-.15,-.15],[-.07,-.20,.09],[.68,-.12,.10],[1.44,.02,.028]],
      [.001,.060,.105,.067,.001],1.61,-.26,[ink[0],theme===1?'#6294c3':'#c191ab','#fbd4a1']);
    // The village landings occupy the lee of the folds. Their level upper
    // ledge remains continuous with the spring and the elephant's footing.
    sweep(group,[[-1.53,-.02,.02],[-.78,-.08,.02],[.03,-.12,.01],[.82,-.08,0],[1.49,-.005,-.05]],
      [.002,.14,.21,.11,.001],2.9,[ink[2],theme===1?'#3c70ae':'#9582a9',ink[1]]);
    if(theme===2){
      for(let i=0;i<3;i++)sweep(group,[[.37+.25*i,.21+.15*i,.02],[.47+.25*i,.23+.15*i,.02],[.55+.25*i,.29+.15*i,-.02]],
        [.002,.051,.002],2.0,['#ffcc55','#d18239','#ffe6a5']);
    }
    return group;
  }
  function waterfall(scene,start,end,clock){
    const path=new T.CatmullRomCurve3([start,start.clone().add(v(.38,-.28,.13)),v(start.x+.05,(start.y+end.y)/2,start.z+.38),end.clone().add(v(.15,.30,0)),end]);
    const verts=[],colors=[],idx=[],uv=[];
    const blue=new T.Color('#52a6b9'),glint=new T.Color('#d4e9d6');
    for(let i=0;i<=48;i++)for(let j=0;j<=12;j++){
      const t=i/48,q=j/12-.5,pt=path.getPoint(t),width=.30+.37*t+.17*Math.sin(Math.PI*t);
      pt.x+=q*width;pt.z+=.16*Math.sin(q*Math.PI*2+t*3)+.037*Math.sin(q*14+t*4);
      verts.push(pt.x,pt.y,pt.z);uv.push(j/12,t);
      const c=blue.clone().lerp(glint,.28+.42*Math.sin(q*17+t*5)**2);colors.push(c.r,c.g,c.b);
      if(i&&j){const k=i*13+j;idx.push(k-14,k-13,k,k-14,k,k-1);}
    }
    const o=panoramaLand.surface(scene,verts,idx,colors,{roughness:.33});o.castShadow=false;o.geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    o.material.defines={USE_UV:''};
    o.material.onBeforeCompile=sh=>{
      sh.uniforms.flowTime=clock;sh.vertexShader='varying vec2 cascade;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ncascade=uv;');
      sh.fragmentShader='varying vec2 cascade;uniform float flowTime;\n'+sh.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
        float stroke=pow(.5+.5*cos(cascade.x*63.+sin(cascade.y*14.-flowTime*3.)*.72),9.);
        diffuseColor.rgb+=stroke*(.08+.12*pow(.5+.5*sin(38.*cascade.y-flowTime*4.+cascade.x*7.),4.));`);
    };return o;
  }
  return {atmosphere,cloudPier,waterfall,sweep};
})();
