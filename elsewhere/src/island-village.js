const islandVillage=(()=>{
  const T=THREE,land=panoramaLand,TAU=Math.PI*2,v=(x,y,z)=>new T.Vector3(x,y,z);
  // Hmm stands on this floating quay. Keep the floor, rain route and dock together.
  const elephantPerch=v(-4.84,4.07,.04);
  const addresses3D={
    thinkloc:[4.42,4.19,-2.61,2.52,-.31],
    getok:[.21,6.18,1.00,4.16,-.22],litefusion:[-1.71,0,-.10,2.36,-.35],
    agentworld:[4.28,0,-2.45,1.68,-.42],cudam:[elephantPerch.x-.14,elephantPerch.y+.09,elephantPerch.z+.16,2.54,-.22],
    vlaworld:[6.14,0,-.68,1.10,-.38],occtrans:[-3.56,0,-3.29,1.08,.52],
    pixelpilot:[2.86,5.98,-3.46,1.18,-.38],radar:[5.32,3.26,1.28,1.19,-.19],
    sparsepp:[-3.32,3.16,.82,1.04,-.30],dualattention:[1.19,0,2.79,1.17,.25],
    bikt:[-5.56,0,.12,1.15,.10],ship:[0,0,0,1.10,-.07],untrack:[0,0,0,1.21,-.18],
    sparseocc:[-3.91,0,2.02,1.19,.38],occgen:[3.17,0,2.97,1.34,-.31],
    focusgs:[6.43,0,1.51,1.08,-.72],veon:[.74,0,4.15,1.15,.23]
  };
  function home(key){
    const [x,y,z]=addresses3D[key];
    if(key==='ship')return land.riverAt(.797,.04);
    if(key==='untrack')return land.riverAt(.64,-.05);
    return y?v(x,y,z):land.ground(x,z);
  }
  function mesh(p,g,c){const o=new T.Mesh(g,new T.MeshStandardMaterial({color:c,roughness:.87}));p.add(o);o.castShadow=o.receiveShadow=true;return o;}
  function between(p,a,b,r,c){const d=b.clone().sub(a),o=mesh(p,new T.CylinderGeometry(r,r*1.05,d.length(),8),c);o.position.copy(a).lerp(b,.5);o.quaternion.setFromUnitVectors(v(0,1,0),d.normalize());return o;}
  function batch(source,scene){
    const list=[];source.updateMatrixWorld(true);let count=0,elements=0;
    source.traverse(o=>{if(!o.isMesh||!o.geometry.attributes.position)return;const g=o.geometry;list.push(o);count+=g.attributes.position.count;elements+=g.index?.count||g.attributes.position.count;});
    const pos=new Float32Array(count*3),normal=new Float32Array(count*3),col=new Float32Array(count*3),idx=new Uint32Array(elements);
    const pt=v(0,0,0),n=v(0,0,0),nm=new T.Matrix3(),tint=new T.Color();let start=0,k=0;
    for(const o of list){
      const g=o.geometry,a=g.attributes.position,b=g.attributes.normal,vc=g.attributes.color,material=Array.isArray(o.material)?o.material[0]:o.material;
      nm.getNormalMatrix(o.matrixWorld);
      for(let i=0;i<a.count;i++){
        const j=(start+i)*3;pt.fromBufferAttribute(a,i).applyMatrix4(o.matrixWorld).toArray(pos,j);
        if(b)n.fromBufferAttribute(b,i).applyMatrix3(nm).normalize();else n.set(0,1,0);n.toArray(normal,j);
        tint.copy(material.color||new T.Color(1,1,1));if(vc){tint.r*=vc.getX(i);tint.g*=vc.getY(i);tint.b*=vc.getZ(i);}tint.toArray(col,j);
      }
      for(let i=0;i<(g.index?.count||a.count);i++)idx[k++]=start+(g.index?g.index.getX(i):i);
      start+=a.count;
    }
    const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(pos,3));geo.setAttribute('normal',new T.BufferAttribute(normal,3));geo.setAttribute('color',new T.BufferAttribute(col,3));geo.setIndex(new T.BufferAttribute(idx,1));
    const baked=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.90}));baked.castShadow=baked.receiveShadow=true;scene.add(baked);return baked;
  }
  function mosaic(scene){
    const verts=[],cols=[],idx=[],cx=-1.54,cz=-.25;
    const palette=['#ecc595','#f1cb9b','#eac29a','#f5d6a7','#e0b384','#eac098'].map(c=>new T.Color(c));
    for(let row=0;row<9;row++){
      const n=6+row*4;
      for(let j=0;j<n;j++){
        const rad=(row+1)/9,rr=row/9+.0013,offset=(row%2)*.42,idx0=verts.length/3;
        const from=TAU*(j+offset+.013)/n,to=TAU*(j+1+offset-.013)/n;
        const color=palette[(row*7+j*13)%palette.length].clone();
        if(row===7&&j%6===0)color.set('#c99561');
        for(const r of [rr,rad])for(let k=0;k<=4;k++){
          const a=from+(to-from)*k/4,x=cx+1.84*r*Math.cos(a),z=cz+1.16*r*Math.sin(a);
          verts.push(x,land.height(x,z)+.044,z);cols.push(color.r,color.g,color.b);
        }
        for(let k=0;k<4;k++){const q=idx0+k;idx.push(q,q+1,q+5,q+1,q+6,q+5);}
      }
    }
    land.surface(scene,verts,idx,cols).castShadow=false;
  }
  function quay(group){
    const start=land.riverAt(.896,1.35),end=land.riverAt(.932,.14);
    start.y=land.height(start.x,start.z)+.066;end.y=land.riverAt(.932).y+.13;
    const delta=end.clone().sub(start),length=Math.hypot(delta.x,delta.z),nx=delta.z/length,nz=-delta.x/length;
    const yaw=Math.atan2(delta.x,delta.z),count=Math.ceil(length/.092);
    const {box,oval}=solidResidents;
    for(let i=0;i<=count;i++){
      const t=i/count,p=start.clone().lerp(end,t);
      const plank=box(group,i%4?'#cda376':'#ac805f',p.x,p.y,p.z,.42,.042,length/count*.96);
      plank.rotation.y=yaw;
      if(i%4===0||i===count)for(const sign of [-1,1]){
        const x=p.x+nx*.176*sign,z=p.z+nz*.176*sign;
        const foot=Math.min(p.y-.18,land.SEA-.18);
        between(group,v(x,foot,z),v(x,p.y+.14,z),.025,'#99765e');
        oval(group,'#dcb78c',x,p.y+.145,z,.035,.012,.035);
      }
    }
    return end;
  }
  async function architect(scene,breathe){
    const group=new T.Group(),moving=[],docks=[];
    const grass=land.ground;
    function put(obj,p,scale=1,turn=0){obj.position.copy(p);obj.scale.multiplyScalar(scale);obj.rotation.y+=turn;group.add(obj);return obj;}
    // A genuine masonry aqueduct, with open arches all the way through.
    function arcade(){
      const bridge=new T.Group(),count=5,r=.245,w=count*.60;
      const section=new T.Shape();section.moveTo(-w/2,0);section.lineTo(-w/2,.93);section.lineTo(w/2,.93);section.lineTo(w/2,0);
      for(let j=count-1;j>=0;j--){const x=-w/2+(j+.5)*.60;
        section.lineTo(x+r,0);section.lineTo(x+r,.38);section.absarc(x,.38,r,0,Math.PI,false);section.lineTo(x-r,0);}
      section.closePath();
      const wall=mesh(bridge,new T.ExtrudeGeometry(section,{depth:.44,bevelEnabled:true,bevelThickness:.015,bevelSize:.014,bevelSegments:2,curveSegments:11}),'#dbad76');wall.position.z=-.22;
      for(const side of [-1,1]){
        for(let j=0;j<count;j++){
          const x=-w/2+(j+.5)*.60;
          for(let n=0;n<9;n++){
            const a=n/9*Math.PI+.012,b=(n+1)/9*Math.PI-.012,sh=new T.Shape();
            sh.absarc(x,.38,r+.074,a,b,false);sh.absarc(x,.38,r,b,a,true);sh.closePath();
            const wedge=mesh(bridge,new T.ExtrudeGeometry(sh,{depth:.025,bevelEnabled:false,curveSegments:5}),n%3?'#efcc91':'#e5bc83');
            wedge.position.z=side>0?.223:-.248;
          }
        }
        solidResidents.box(bridge,'#eac38c',0,.936,side*.204,w+.10,.075,.08);
      }
      solidResidents.box(bridge,'#d4a171',0,.945,0,w+.10,.074,.52);
      return bridge;
    }
    const creek=land.riverAt(.229),near=land.riverAt(.223);
    put(arcade(),creek.clone().add(v(0,-.14,0)),.96,-Math.atan2(creek.x-near.x,near.z-creek.z));

    await breathe();
    const mid=land.riverAt(.055);const piers=[
      [elephantPerch.x,elephantPerch.y,elephantPerch.z,1.29,0,-.19],[-.66,5.25,-4.35,1.16,1,.13],[4.75,4.18,-3.18,1.20,2,-.35]
    ];
    for(const [x,y,z,s,c,r] of piers){
      panoramaAir.cloudPier(group,x,y,z,s,c,r);
      docks.push(v(x+.22,y-.006,z+.25));
    }
    const waterTop=v(4.82,4.21,-3.05);panoramaAir.waterfall(scene,waterTop,mid,clock);
    if(typeof islandCraft!=='undefined'){
      for(const {a,b,point,width} of land.bridges){
        const span=b.clone().sub(a),len=span.length();
        const bridge=islandCraft.bridge(len,width,.22);bridge.position.copy(point);
        const tangent=span.clone().normalize(),side=v(-tangent.z,0,tangent.x).normalize(),up=new T.Vector3().crossVectors(side,tangent).normalize();
        bridge.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(tangent,up,side));group.add(bridge);
      }
      await breathe();
      const cottages=[
        [-4.78,-2.42,.71,.28,0],[-4.18,-2.91,.59,.00,1],[-3.77,-3.48,.51,.77,2],[-2.93,-3.67,.54,-.28,1],
        [-5.75,-1.1,.61,.56,2],[-5.92,-.35,.43,.77,1],[4.69,-1.18,.50,-.65,1],[5.29,-1.45,.64,-.44,2],
        [5.67,-2.20,.58,-.27,0],[5.50,-2.95,.45,.08,1],[3.70,2.12,.38,-.85,1],[4.06,2.30,.47,-.75,2],[-1.52,-4.12,.53,2.61,2],[-.64,-4.24,.60,2.83,1],[.18,-4.12,.48,-2.82,0],[1.53,-3.84,.43,-2.51,1]];
      for(const [x,z,scale,r,style] of cottages)put(islandCraft.cottage(style),grass(x,z),scale,r);
      put(islandCraft.gazebo(),grass(-.22,-2.78),.67,.2);
      // The upper lane is a separate neighbourhood seen from the far shore.
      for(const [i,x,z] of [[0,-1.90,-4.04],[1,-.20,-4.47],[2,.74,-4.27],[3,2.15,-3.98]]){
        put(islandCraft.orchardTree(41+i),grass(x,z),.43+(i%2)*.08,1.3*i);
        put(islandCraft.flowers(28+i),grass(x+.16,z+.12),.44,2.1*i);
      }
      put(islandCraft.lantern(),grass(-.84,-3.78),.51,2.6);
      for(let j=0;j<piers.length;j++)put(islandCraft.cloudDock(),docks[j].clone().add(v(.65,.005,-.04)),.31,-.27+j*.2);
      await breathe();
      const groves=[
        [-6.26,1.69,1.0],[-5.62,-2.12,.85],[-3.62,-3.92,.93],[-.65,-3.37,.79],[1.06,-2.78,.74],[5.95,-2.53,.82],[5.49,2.42,.70],[1.9,3.68,.72],[-.35,4.49,.54],[-5.22,2.83,.75],[6.45,.17,.63]];
      groves.forEach(([x,z,s],i)=>{
        for(let j=0;j<(i%3===0?4:3);j++){
          const a=j*2.399+i,rad=.34+(j%3)*.20,xx=x+rad*Math.cos(a),zz=z+rad*Math.sin(a);
          if(Object.keys(addresses3D).some(k=>{const [x,y,z]=addresses3D[k];return y===0&&Math.hypot(xx-x,zz-z)<.66;})||land.inside(xx,zz)>.89||land.nearRiver(xx,zz).distance<.99)return;
          put((i+j)%4===0?islandCraft.orchardTree(i+j):islandCraft.cypress(4*i+j),grass(xx,zz),s*(.76+.16*(j%3)),a);
        }
      });
      [[-2.62,-.71],[-2.94,-.57],[-4.3,-1.68],[4.71,-1.88],[4.16,1.99],[2.80,3.40],[2.48,3.61],[.72,4.12],[-4.57,1.42]].forEach(([x,z],i)=>put(islandCraft.flowers(i),grass(x,z),.46+(i%3)*.10,i));
      for(const [x,z] of [[-.49,-.94],[-4.6,-1.7],[4.6,-.67],[.61,3.69]])put(islandCraft.lantern(),grass(x,z),.48,.2);
    }
    const boat=land.riverAt(.935,-.17),dock=quay(group);
    await breathe();
    islandShore.add(group);
    await breathe();
    batch(group,scene);return {docks,boat,dock};
  }
  const clock={value:0},dusk={value:0};
  function passingLight(mesh){
    const mat=mesh.material;
    if(!mat?.isMeshStandardMaterial)return;
    const compile=mat.onBeforeCompile,cacheKey=mat.customProgramCacheKey();
    mat.customProgramCacheKey=()=>cacheKey+'|island-sun';
    mat.onBeforeCompile=function(shader,renderer){
      compile.call(this,shader,renderer);
      shader.uniforms.townClock=clock;shader.uniforms.townEvening=dusk;
      shader.vertexShader='varying float cloudShade; uniform float townClock,townEvening;\n'+shader.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
        vec3 landPoint=(modelMatrix*vec4(transformed,1.)).xyz;
        float cloudWave=sin(landPoint.x*.53+landPoint.z*.31-townClock*.097)+.46*sin(landPoint.z*.83-landPoint.x*.18-townClock*.047);
        cloudShade=smoothstep(.08,1.25,cloudWave)*(1.-smoothstep(2.8,4.4,landPoint.y))*(1.-townEvening*.82);
      `);
      shader.fragmentShader='varying float cloudShade;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
        diffuseColor.rgb*=mix(vec3(1.025,1.012,.994),vec3(.82,.90,1.015),cloudShade);
      `);
    };
  }
  async function create(scene,grain,breathe){
    if(grain){grain.wrapS=grain.wrapT=T.RepeatWrapping;grain.needsUpdate=true;}
    panoramaAir.atmosphere(scene,clock,dusk);
    const landStart=scene.children.length;
    await breathe();
    land.sculpt(scene,grain);
    await breathe();
    land.river(scene,clock);land.terraces(scene,clock);
    await breathe();
    land.roads(scene);mosaic(scene);
    await breathe();
    const place=await architect(scene,breathe);scene.children.slice(landStart).forEach(passingLight);
    return {...place,update(time,evening){clock.value=time;dusk.value=evening;}};
  }
  return {create,home,addresses:addresses3D,batch};
})();
