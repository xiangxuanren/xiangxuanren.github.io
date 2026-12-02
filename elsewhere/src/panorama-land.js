// Y is true elevation. The river, paths, bridges and residents all use this survey.
const panoramaLand=(()=>{
  const T=THREE,TAU=Math.PI*2,SEA=-1.28;
  const ease=(a,b,x)=>T.MathUtils.smoothstep(x,a,b),mix=T.MathUtils.lerp;
  const v=(x,y,z)=>new T.Vector3(x,y,z);
  const centerline=new T.CatmullRomCurve3([[4.61,-3.22],[4.28,-2.25],[3.32,-1.27],[3.02,-.18],[2.26,.82],[.75,1.66],[-.85,2.16],[-2.40,3.02],[-3.18,4.07],[-3.80,5.12],[-4.14,6.55]].map(([x,z])=>v(x,0,z)));
  const course=centerline.getSpacedPoints(150);
  const wetY=s=>Math.max(SEA+.003,1.0-.25*s-.36*ease(.18,.25,s)-.39*ease(.47,.56,s)-1.37*ease(.716,.916,s));
  const halfWidth=s=>.37+.22*Math.sin(Math.PI*s*.87)+.39*Math.pow(s,3)+.33*Math.exp(-Math.pow(s/.064,2));
  function nearRiver(x,z){
    let nearest=Infinity,which=0;
    for(let i=0;i<course.length;i++){const p=course[i],d=(p.x-x)**2+(p.z-z)**2;if(d<nearest){nearest=d;which=i;}}
    const s=which/(course.length-1);return {distance:Math.sqrt(nearest),s,water:wetY(s),width:halfWidth(s)};
  }
  function radius(a){return 1+.052*Math.sin(3*a+.70)+.047*Math.cos(5*a+.31)+.018*Math.sin(8*a-.32);}
  function coast(a,f=1){const r=radius(a)*f;return v(8.18*r*Math.cos(a),0,5.67*r*Math.sin(a));}
  function inside(x,z){const a=Math.atan2(z/5.67,x/8.18);return Math.hypot(x/8.18,z/5.67)/radius(a);}
  const hill=(x,z,a,b,rx,rz)=>Math.exp(-(((x-a)/rx)**2+((z-b)/rz)**2));
  function height(x,z,river=nearRiver(x,z)){
    const radial=inside(x,z);
    let y=.57+1.80*hill(x,z,-2.9,-2.9,3.18,2.32)+.81*hill(x,z,4.4,-3.24,2.9,2.02)
      +.53*hill(x,z,4.77,1.85,2.32,2.24)+.37*hill(x,z,-5.66,1.6,2.31,2.5)
      +.14*Math.sin(x*.81+z*.79)+.11*Math.cos(x*.53-z*.77);
    const court=Math.hypot((x+1.54)/2.02,(z+.25)/1.53);
    y=mix(1.52,y,ease(.78,1.28,court));
    const fold=Math.hypot((x+4.7)/2.50,(z+1.63)/2.13);
    y+=.47*(1-ease(.80,1,fold))+.19*(1-ease(1.06,1.18,fold));
    const orchard=Math.hypot((x-4.6)/2.5,(z-2.08)/2.04);
    y+=.31*(1-ease(.77,.96,orchard))+.15*(1-ease(1.04,1.15,orchard));
    const inlet=Math.atan2(z/5.67,x/8.18);
    const lowShore=.5+.5*Math.cos(inlet*3-.48);
    y-=(.24+1.07*lowShore**4)*ease(.87,1.02,radial);
    const beach=.16+.43*(.5+.5*Math.sin(Math.atan2(z,x)*2-.45));
    y-=ease(.79,1.02,radial)*beach;
    const cut=mix(river.water-.32,river.water+.075,ease(.12,1.13,river.distance/river.width));
    return mix(Math.min(y,cut),y,ease(.72,1.88,river.distance/river.width));
  }
  const oceanFloor=(x,z)=>SEA-.0079*Math.max(0,Math.hypot(x,z)-11)**2;
  const ground=(x,z)=>v(x,height(x,z),z);
  function riverAt(s,side=0){
    s=T.MathUtils.clamp(s,0,1);const a=centerline.getPointAt(s),n=centerline.getTangentAt(s);
    return v(a.x-n.z*side*halfWidth(s),wetY(s),a.z+n.x*side*halfWidth(s));
  }
  function surface(parent,vertices,indices,colors,options={}){
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
    if(colors)g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    g.setIndex(indices);g.computeVertexNormals();
    const m=new T.MeshStandardMaterial({vertexColors:!!colors,side:T.DoubleSide,roughness:.89,metalness:0,...options});
    const o=new T.Mesh(g,m);o.castShadow=o.receiveShadow=true;parent.add(o);return o;
  }
  const colors=Object.fromEntries(Object.entries({
    meadow:'#93bb76',fern:'#497f63',mint:'#83b99a',sage:'#53a493',olive:'#a4ae62',
    jade:'#269788',cove:'#64b5a7',flax:'#ead073',lemon:'#edbc64',ochre:'#cb8a50',
    clay:'#d47c56',coral:'#ec8056',red:'#cf614d',sand:'#f3d49c',cream:'#fff0be',
    lavender:'#a598be',iris:'#7488ad',rose:'#cb98a7',shale:'#667da5',
    river:'#38639d',teal:'#289eaa',lapis:'#264d98',surf:'#beccad'
  }).map(([k,c])=>[k,new T.Color(c)]));

  // The regional washes have broad, identifiable contours. The undulation of
  // each edge follows its own hillside and carries through to the cliff strata.
  const districts=[
    [-4.9,-2.2,4.1,2.1,-.38,'olive'],[-5.8,.7,2.8,2.05,.35,'flax'],
    [-2.9,-3.75,4.28,1.49,.10,'iris'],[.25,-3.5,3.1,1.32,-.28,'lavender'],
    [3.55,-2.60,2.63,1.35,-.43,'jade'],[6.37,-.44,1.61,2.50,.46,'olive'],
    [4.72,1.99,2.67,1.40,-.21,'mint'],[3.43,3.72,2.54,1.20,-.24,'coral'],
    [.47,4.50,2.50,.99,.14,'flax'],[-5.70,3.38,2.22,.87,.27,'coral'],
    [-2.00,1.05,2.50,.77,-.28,'mint'],[-.10,-.83,2.84,1.13,-.41,'flax']
  ].map(([x,z,rx,rz,angle,tint])=>({x,z,rx,rz,cs:Math.cos(angle),sn:Math.sin(angle),color:colors[tint]}));

  function pigment(x,y,z,radial,r){
    const brush=Math.sin(x*1.13+z*.58)+.38*Math.sin(z*2.02-x*.78);
    const paint=colors.meadow.clone().lerp(colors.sage,.25+.13*brush);
    for(const f of districts){
      const dx=x-f.x,dz=z-f.z;
      const u=(dx*f.cs+dz*f.sn)/f.rx,w=(dz*f.cs-dx*f.sn)/f.rz;
      const edge=Math.hypot(u,w)+.064*Math.sin(u*3.7-w*2.1)+.025*brush;
      paint.lerp(f.color,(1-ease(.74,1.12,edge))*.94);
    }
    // Riparian plants are the strongest green on the island. A band of mineral
    // blue above the water sits under the bright fringe of the reeds.
    const bank=r.distance/r.width;
    paint.lerp(colors.fern,(1-ease(1.38,1.96,bank))*.77);
    paint.lerp(colors.jade,(1-ease(1.18,1.54,bank))*.79);
    paint.lerp(colors.shale,(1-ease(.73,1.18,bank))*.72);
    // Leave grass on a rocky promontory; exposed sand belongs to a low cove.
    const a=Math.atan2(z/5.67,x/8.18),low=(1-ease(-.35,.70,y));
    const beach=ease(.84,1,radial)*(.29+.66*low);
    paint.lerp(colors.sand,beach);
    const exposed=ease(.84,1,radial)*ease(.05,.85,y);
    const red=.5+.5*Math.cos(a*3-.70);
    paint.lerp(colors.clay,exposed*(.17+.55*red));
    paint.lerp(colors.iris,exposed*.35*(1-red));
    // Sweeping faces of exposed marl connect the high bank to the sea. A
    // lens tapers through both sides of its headland rather than girdling the
    // entire island. Narrow seams of limestone catch the top of each outcrop.
    const outcrop=.5+.5*Math.sin(a*3.14+.66*Math.sin(a*5)+.25);
    const slice=radial+.068*Math.sin(3*a-.94)+.046*Math.sin(5*a+1.13)+.027*y;
    const passage=ease(.69,.83,radial)*ease(.25,.70,outcrop);
    const flank=ease(.79,.825,slice)*(1-ease(.925,.973,slice));
    const ledge=ease(.79,.808,slice)*(1-ease(.814,.835,slice));
    const marl=colors.iris.clone().lerp(colors.cove,.46+.32*Math.cos(a*5-.60));
    const bed=ease(.842,.852,slice)*(1-ease(.877,.897,slice));
    marl.lerp(colors.river,.38*bed);
    paint.lerp(marl,passage*flank*.83);
    paint.lerp(colors.flax,passage*ledge*.76);
    const sandstone=ease(.93,.958,slice)*(1-ease(.997,1.024,slice));
    paint.lerp(colors.coral,sandstone*(.25+.55*ease(.16,.70,1-outcrop)));
    const terrace=Math.hypot((x+4.7)/2.50,(z+1.63)/2.13);
    paint.lerp(colors.ochre,.52*Math.exp(-((terrace-.91)**2)/.006));
    return paint.multiplyScalar(1+.026*Math.sin(x*3.2+z*.85+brush)+.017*Math.sin(x*1.78-z*3.25));
  }
  function tooth(material,grain){
    if(!grain)return;
    material.onBeforeCompile=shader=>{
      shader.uniforms.paperInk={value:grain};
      shader.vertexShader='varying vec3 pigmentPosition;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\npigmentPosition=position;');
      shader.fragmentShader='varying vec3 pigmentPosition; uniform sampler2D paperInk;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
          vec2 sheet=pigmentPosition.xz*.26+pigmentPosition.y*vec2(.29,.22);
          float grain=texture2D(paperInk,sheet).r;
          vec3 p=pigmentPosition;
          float sweep=p.z*.81+p.x*.27+.52*sin(p.x*.83)+.17*sin(p.z*1.48)+p.y*.65;
          float striation=sin(sweep*54.+.76*sin(p.x*4.2+p.z*1.2)+.27*sin(p.z*7.3));
          float strokes=smoothstep(.65,.94,striation)*smoothstep(.30,.82,.5+.5*sin(p.x*5.1+p.z*1.9+2.*sin(sweep*13.)));
          float edge=sin(sweep*29.+.68*sin(p.x*1.9+p.z*.9));
          diffuseColor.rgb*=.86+.15*grain+.022*edge;
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.87,.69,.36),.073*strokes);
          float darkStroke=smoothstep(.77,.98,-striation)*smoothstep(.34,.91,.5+.5*cos(p.x*5.7+p.z*1.5+sweep*6.));
          diffuseColor.rgb*=1.-.066*darkStroke;
        `);
    };
  }
  function sculpt(scene,grain){
    const vertices=[],indices=[],paint=[],rings=57,segments=176;
    function vertex(x,y,z,col){vertices.push(x,y,z);paint.push(col.r,col.g,col.b);}
    for(let j=0;j<=rings;j++)for(let i=0;i<=segments;i++){
      const f=Math.max(.0002,j/rings),a=i/segments*TAU,p=coast(a,f),r=nearRiver(p.x,p.z);
      const y=height(p.x,p.z,r);vertex(p.x,y,p.z,pigment(p.x,y,p.z,f,r));
      if(i&&j){const k=j*(segments+1)+i;indices.push(k-segments-2,k-segments-1,k,k-segments-2,k,k-1);}
    }
    const strata=[
      ['#e3ac71','#a2a883'],['#da8b62','#84a7a0'],['#dc7854','#598e9e'],
      ['#f4bc76','#8bb1aa'],['#d69366','#8293a8'],['#bc7059','#5e79a0'],
      ['#df9b74','#748da7'],['#d6ae85','#94b1af'],['#b28374','#638698'],
      ['#997977','#65878f']
    ].map(pair=>pair.map(c=>new T.Color(c)));
    strata.forEach(([warm,cool],row)=>{
      const f=(row+1)/strata.length;
      for(let i=0;i<=segments;i++){
        const a=i/segments*TAU,p=coast(a),top=height(p.x,p.z),under=SEA-.54+.10*Math.sin(a*7);
        const bedding=Math.sin(f*Math.PI);
        const fault=.027*Math.sin(a*11+f*.82)+.016*Math.sin(a*25-f*3)+.009*Math.cos(a*42+f*2.7);
        const shoulder=1+.022*bedding-.071*f*f+(fault+.017*(row%3===0?1:-.4))*bedding;
        const y=mix(top,under,f)+(.19*Math.sin(a*5.0+f*2.1)+.084*Math.cos(a*11-f*2.4))*bedding;
        // Broad lenses of blue marl rise through sandstone and disappear below
        // the waterline. Their diagonal intersections are visible round the cape.
        const mineral=.5+.5*Math.cos(a*3-.28+f*1.43+.38*Math.sin(a*6));
        const col=warm.clone().lerp(cool,ease(.20,.71,mineral)*(.65+.32*f));
        col.multiplyScalar(1+.038*Math.sin(a*12+f*1.9)+.025*Math.cos(a*26-f*3));
        vertex(p.x*shoulder,y,p.z*shoulder,col);
        if(i){const k=(rings+1+row)*(segments+1)+i;indices.push(k-segments-2,k-segments-1,k,k-segments-2,k,k-1);}
      }
    });
    // Sheltered coves spread into sand aprons. Bedrock headlands still fall
    // directly into deep water between them.
    for(const [centre,span,reach] of [[.71,.45,.10],[1.58,.36,.073],[2.25,.32,.064],[-1.25,.38,.082],[3.07,.33,.095]]){
      const off=vertices.length/3,M=30;
      for(let j=0;j<=6;j++)for(let i=0;i<=M;i++){
        const u=i/M,t=j/6,angle=centre+(u-.5)*span*2,shape=Math.sin(u*Math.PI)**.80;
        const base=coast(angle),p=coast(angle,.993+reach*shape*t);
        const wet=mix(SEA+.27*shape,SEA-.14,t**1.35);
        const y=Math.min(height(base.x,base.z)-.03,wet);
        const pigment=colors.sand.clone().lerp(colors.sage,.32*t).multiplyScalar(.97+.026*Math.sin(u*24));
        vertex(p.x,y,p.z,pigment);
        if(i&&j){const q=off+j*(M+1)+i;indices.push(q-M-2,q-M-1,q,q-M-2,q,q-1);}
      }
    }
    const land=surface(scene,vertices,indices,paint);land.name='Island terrain and coastal strata';tooth(land.material,grain);
  }
  function river(scene,clock){
    const verts=[],cols=[],idx=[],uv=[],n=160,across=16;
    for(let i=0;i<=n;i++)for(let j=0;j<=across;j++){
      const s=i/n,q=2*j/across-1,p=riverAt(s,q);
      verts.push(p.x,p.y+.018,p.z);uv.push(q,s);
      const deep=.13*Math.sin(s*21+.7)+.12*Math.cos(s*13-q);
      const channel=Math.min(1,Math.abs(q+deep));
      const color=colors.lapis.clone().lerp(colors.river,.37*(1-channel));
      color.lerp(colors.teal,ease(.22,.94,channel)*.88+.09*ease(.72,.9,s));
      color.lerp(colors.surf,.51*ease(.84,1,channel));
      cols.push(color.r,color.g,color.b);
      if(i&&j){const k=i*(across+1)+j;idx.push(k-across-2,k-1,k,k-across-2,k,k-across-1);}
    }
    const water=surface(scene,verts,idx,cols,{roughness:.40,metalness:.03,transparent:true,depthWrite:false});water.castShadow=false;water.name='Spring and continuous tidal river';
    water.geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    water.material.onBeforeCompile=sh=>{
      sh.uniforms.islandTime=clock;sh.vertexShader='varying vec2 flow;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nflow=uv;');
      sh.fragmentShader='varying vec2 flow;uniform float islandTime;\n'+sh.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
        float blade=flow.x+.105*sin(flow.y*21.+islandTime*.21)+.048*sin(flow.y*41.-islandTime*.35);
        float fillet=pow(.5+.5*cos(blade*18.+flow.y*19.),19.);
        float sun=.5+.5*sin(flow.y*42.-islandTime*.91+2.8*flow.x);
        float wick=fillet*smoothstep(.33,.84,sun);
        float eddy=pow(.5+.5*cos(flow.y*144.-islandTime*2.0+.63*sin(flow.x*9.+flow.y*30.)),22.)*
                   smoothstep(.14,.91,.5+.5*sin(flow.y*44.+flow.x*9.+islandTime*.33));
        diffuseColor.a*=(1.-smoothstep(.877,.990,flow.y))*(1.-smoothstep(.94,1.,abs(flow.x)));
        diffuseColor.rgb+=vec3(.20,.22,.10)*wick+vec3(.09,.13,.115)*eddy;
      `);
    };water.material.defines={USE_UV:''};
  }
  function road(scene,nodes,width=.195){
    const spline=new T.CatmullRomCurve3(nodes.map(([x,z])=>v(x,0,z))),verts=[],cols=[],idx=[];
    const n=55;
    for(let i=0;i<=n;i++)for(let j=0;j<5;j++){
      const t=i/n,p=spline.getPoint(t),tan=spline.getTangent(t);
      const w=width*(j/2-1)*(1+.045*Math.sin(12*t));
      p.x-=tan.z*w;p.z+=tan.x*w;p.y=height(p.x,p.z)+.029+.010*Math.sin(j*Math.PI/4);
      verts.push(p.x,p.y,p.z);
      const c=(j===0||j===4?colors.ochre:colors.cream).clone().multiplyScalar(.98+.026*Math.sin(t*23));cols.push(c.r,c.g,c.b);
      if(i&&j){const k=i*5+j;idx.push(k-6,k-1,k,k-6,k,k-5);}
    }
    const o=surface(scene,verts,idx,cols);o.castShadow=false;
  }
  // Each field has its own boundary and planting. The upper end of a terrace
  // bends before the lower end, as the rows wrap around the shoulder of a hill.
  function terraces(scene,clock){
    const verts=[],cols=[],idx=[],garden=islandGardens.build(scene,clock);
    const parcels=[
      {kind:'poppy',pts:[[-.96,5.0],[.42,4.74],[2.05,4.48],[3.66,4.02],[4.45,3.68]],w:.55,rows:7,inks:['#82a37b','#aa9d68','#c88d68'],bloom:.89},
      {kind:'salvia',pts:[[4.25,3.66],[5.12,3.28],[6.21,2.78],[6.83,2.29]],w:.49,rows:6,inks:['#6e9b8c','#899db0','#ba9bab'],bloom:.79},
      {kind:'flax',pts:[[-6.16,2.77],[-5.54,2.81],[-4.91,3.10],[-4.49,3.31]],w:.36,rows:5,inks:['#93a06d','#c99c53','#d7b562'],bloom:.78},
      {kind:'salvia',pts:[[-6.36,-1.70],[-5.83,-2.59],[-4.96,-3.2],[-4.35,-3.65]],w:.35,rows:5,inks:['#577e77','#8d9a8c','#9d8aa7'],bloom:.70},
      {kind:'flax',pts:[[-2.20,-4.43],[-1.03,-4.64],[.44,-4.61],[1.57,-4.40],[2.57,-4.09]],w:.34,rows:5,inks:['#a69565','#c5ab65','#d9ba76'],bloom:.73},
      {kind:'poppy',pts:[[5.29,-3.44],[6.12,-2.67],[6.75,-1.82],[7.10,-.91]],w:.39,rows:5,inks:['#859567','#c19a6c','#ce8e6a'],bloom:.73}
    ];
    for(const [id,f] of parcels.entries()){
      const curve=new T.CatmullRomCurve3(f.pts.map(([x,z])=>v(x,0,z)));
      const shades=f.inks.map(c=>new T.Color(c)),sections=48;
      const length=curve.getLength(),spacing=f.kind==='flax'?.16:.235;
      const count=Math.max(7,Math.round(length/spacing));
      function onField(u,vv){
        const warp=.057*Math.sin(Math.PI*u*1.7+id+.2*vv)+.042*Math.sin(u*Math.PI*3.4+id*.7);
        const turn=T.MathUtils.clamp(u+.045*vv*(.5+.5*Math.cos(Math.PI*u)),0,1);
        const pt=curve.getPoint(turn),t=curve.getTangent(turn);
        // The row ends form short headlands and do not all meet at a point.
        const head=.32+.68*(Math.sin(u*Math.PI)**.34);
        const off=vv*f.w*head+warp;
        return [pt.x-t.z*off,pt.z+t.x*off];
      }
      for(let row=0;row<f.rows;row++){
        const base=verts.length/3;
        const tone=shades[1].clone().lerp(shades[2],.27+.21*Math.sin(row*1.83+id));
        for(let j=0;j<=sections;j++)for(let k=0;k<4;k++){
          const u=j/sections,vv=2*(row+k/3)/f.rows-1,[x,z]=onField(u,vv);
          const ridge=k===1||k===2;
          const rise=(ridge?.027:.013)*Math.min(1,(j+.4)/2,(sections-j+.4)/2);
          verts.push(x,height(x,z)+rise,z);
          const color=(ridge?tone:shades[0]).clone().multiplyScalar(.979+.032*Math.sin(j*.23+row*.94));
          const verge=Math.min(1,Math.min(j,sections-j)/4+.12)*(1-.60*(Math.abs(vv)**6));
          if(verge<.999){
            const r=nearRiver(x,z);
            color.lerp(pigment(x,verts[verts.length-2]-rise,z,inside(x,z),r),1-verge);
          }
          cols.push(color.r,color.g,color.b);
          if(j&&k){
            const q=base+j*4+k;
            if(inside(x,z)<.987)idx.push(q-5,q-4,q,q-5,q,q-1);
          }
        }
        // Plant in drifts across the furrows, with pockets of bare soil and a
        // grassy headland. Repetition comes from the crop, not a scatter noise.
        for(let j=1;j<count;j++){
          if((row+j)%2===0&&f.kind!=='flax')continue;
          const u=(j+.18*Math.sin(row*1.51)+.13*Math.sin(j*.86+row))/count;
          const cross=2*(row+.50+.13*Math.cos(j*1.73+row))/f.rows-1;
          const [x,z]=onField(u,cross);
          if(inside(x,z)>.976)continue;
          const drift=Math.sin(u*8.3+id+.35*row)*.55+Math.cos(u*19.1+cross*2.4)*.34+.18*Math.sin(cross*3+id);
          if(drift<-.52)continue;
          const seed=1+id*379+row*40+j;
          const size=f.bloom*(.81+.24*Math.sin(seed*4.12)**2+.11*drift);
          garden.clump(x,z,f.kind,size,seed);
        }
      }
    }
    const crop=surface(scene,verts,idx,cols);crop.name='Planted headlands and curved furrows';crop.castShadow=false;
    garden.finish();
  }
  function bridgeSite(s){
    const mid=riverAt(s),tangent=centerline.getTangentAt(s),dir=v(-tangent.z,0,tangent.x).normalize();
    const half=halfWidth(s)*1.86;
    const a=mid.clone().addScaledVector(dir,-half),b=mid.clone().addScaledVector(dir,half);
    const ya=height(a.x,a.z),yb=height(b.x,b.z);a.y=ya+.035;b.y=yb+.035;
    return {a,b,point:a.clone().lerp(b,.5),width:.50};
  }
  const bridges=[bridgeSite(.378),bridgeSite(.715)];
  function addRoads(scene){
    const b=bridges;
    function lane(...xs){road(scene,xs);}
    lane([-6.3,-.24],[-5.05,-.75],[-4.15,-1.88],[-3.32,-2.20],[-2.30,-1.16],[-1.40,-.22],[-.12,.05],[b[0].b.x,b[0].b.z]);
    lane([b[0].a.x,b[0].a.z],[4.5,.20],[5.21,1.40],[4.48,2.76],[3.02,3.41],[1.39,3.75]);
    lane([-1.40,-.22],[-2.51,.46],[-3.28,1.28],[b[1].b.x,b[1].b.z]);
    lane([b[1].a.x,b[1].a.z],[-.78,3.73],[.36,3.99],[1.39,3.75]);
    road(scene,[[-3.32,-2.20],[-2.40,-3.08],[-1.6,-3.67],[-.55,-3.79],[.48,-3.7],[1.65,-3.43],[2.41,-2.52]],.135);
    lane([4.50,.20],[5.26,-.93],[5.51,-1.95],[5.08,-3.12]);
  }
  return {SEA,oceanFloor,ground,height,nearRiver,riverAt,coast,inside,roads:addRoads,terraces,bridges,sculpt,river,surface,tooth};
})();
