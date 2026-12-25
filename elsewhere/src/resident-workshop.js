// The residents are small freestanding sculptures. Cross-sections turn with each
// spine, so a curl, leg or folded wing retains its colour and thickness from behind.
const roundResidents=(()=>{
  const T=THREE, TAU=Math.PI*2, V=(x,y,z)=>new T.Vector3(x,y,z);
  const C={blue:'#194ca7',deep:'#243b85',sky:'#359bd0',teal:'#2596a4',jade:'#54a885',
    gold:'#f1af28',sun:'#ffca44',ochre:'#d48b31',red:'#dc503b',rose:'#e88070',coral:'#ef8d50',
    cream:'#ffe7ab',bone:'#f5d4a2',navy:'#262e52',ink:'#503d42',wine:'#713058',plum:'#713b87',
    violet:'#9665aa',lilac:'#caa1c3',leaf:'#8caf46',green:'#6b9849',brass:'#b1874b'};
  // Artwork is sampled along the skin, independent of polygon count. Keeping
  // the pigments in a shared atlas also lets each articulated bone draw once.
  const tileSize=120,tilesAcross=12,atlasSize=tileSize*tilesAcross;
  const texels=new Uint8Array(atlasSize*atlasSize*4);
  const pigmentMap=new T.DataTexture(texels,atlasSize,atlasSize,T.RGBAFormat);
  texels.set([255,255,255,255],0);pigmentMap.colorSpace=T.SRGBColorSpace;
  pigmentMap.minFilter=pigmentMap.magFilter=T.LinearFilter;pigmentMap.needsUpdate=true;
  const material=new T.MeshStandardMaterial({map:pigmentMap,vertexColors:true,side:T.DoubleSide,roughness:.85});
  const atlasSlots=new Map(),inkRgb={};let castingKey='',paintIndex=0;
  for(const [name,value] of Object.entries(C)){const rgb=parseInt(value.slice(1),16);inkRgb[name]=[rgb>>16,(rgb>>8)&255,rgb&255];}
  function pigment(fn){
    const key=castingKey+'-'+paintIndex++;
    if(atlasSlots.has(key))return atlasSlots.get(key);
    const slot=atlasSlots.size+1;if(slot>=tilesAcross**2)throw Error('Resident pigment atlas is full');
    const x0=(slot%tilesAcross)*tileSize,y0=Math.floor(slot/tilesAcross)*tileSize;
    for(let y=0;y<tileSize;y++)for(let x=0;x<tileSize;x++){
      const u=x/(tileSize-1),v=y/(tileSize-1),rgb=inkRgb[fn(u,v)];
      const j=((y0+y)*atlasSize+x0+x)*4;
      const wash=1-.012*(1+Math.sin(u*31+v*17)*Math.sin(v*21-u*4));
      texels[j]=Math.round(rgb[0]*wash);texels[j+1]=Math.round(rgb[1]*wash);texels[j+2]=Math.round(rgb[2]*wash);texels[j+3]=255;
    }
    pigmentMap.needsUpdate=true;
    const offset=[x0+.5,y0+.5];atlasSlots.set(key,offset);return offset;
  }
  function texCoord(uv,tile,u,v){uv.push((tile[0]+u*(tileSize-1))/atlasSize,(tile[1]+v*(tileSize-1))/atlasSize);}
  const swatches=new Map();
  const color=name=>{
    if(!swatches.has(name))swatches.set(name,new T.Color(C[name]||name));
    return swatches.get(name);
  };
  const lerp=T.MathUtils.lerp, step=(x,a,b)=>T.MathUtils.smoothstep(x,a,b);
  function joint(parent,x=0,y=0,z=0){const g=new T.Group(); g.position.set(x,y,z);parent.add(g);return g;}
  function geometry(parent,pos,index,paint,uv){
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(index);g.computeVertexNormals();
    const c=color(paint),data=new Float32Array(pos.length);
    for(let i=0;i<data.length;i+=3)c.toArray(data,i);
    g.setAttribute('color',new T.BufferAttribute(data,3));
    if(!uv)uv=new Float32Array(pos.length/3*2).fill(.5/atlasSize);
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    const m=new T.Mesh(g,material);m.castShadow=m.receiveShadow=true;parent.add(m);return m;
  }
  function sample(values,u){const s=u*(values.length-1),i=Math.min(values.length-2,Math.floor(s));return lerp(values[i],values[i+1],s-i);}
  // Rings stay perpendicular to the local path; Z is the depth axis in the
  // illustrator's profile. Two radii allow fine tips and a broad, supple middle.
  function loft(p,pts,radii,depth,paint,rows=24,sides=18){
    const path=new T.CatmullRomCurve3(pts.map(q=>V(...q)),false,'catmullrom',.40);
    const pos=[],idx=[],tangent=V(0,0,0),across=V(0,0,0),normal=V(0,0,0);
    for(let i=0;i<=rows;i++){
      const u=i/rows,pt=path.getPoint(u);path.getTangent(u,tangent);
      normal.set(0,0,1);if(Math.abs(tangent.z)>.96)normal.set(0,1,0);
      normal.addScaledVector(tangent,-normal.dot(tangent)).normalize();
      across.crossVectors(normal,tangent).normalize();
      const r=Math.max(.00025,sample(radii,u)),d=Math.max(.00025,Array.isArray(depth)?sample(depth,u):r*depth);
      for(let j=0;j<=sides;j++){const a=j/sides*TAU,rr=r*Math.cos(a),dd=d*Math.sin(a);
        pos.push(pt.x+rr*across.x+dd*normal.x,pt.y+rr*across.y+dd*normal.y,pt.z+rr*across.z+dd*normal.z);
        if(i&&j){const k=i*(sides+1)+j;idx.push(k-sides-2,k-sides-1,k,k-sides-2,k,k-1);}
      }
    }
    const tile=typeof paint==='function'?pigment((u,v)=>paint(u,v*TAU)):null,uv=tile?[]:null;
    if(tile)for(let i=0;i<=rows;i++)for(let j=0;j<=sides;j++)texCoord(uv,tile,i/rows,j/sides);
    // Rounded ends close the volume even on a foreshortened muzzle or joint.
    for(const u of [0,1]){
      const last=u*rows*(sides+1),center=path.getPoint(u),t=path.getTangent(u).multiplyScalar(u?1:-1);
      const r=sample(radii,u),d=Array.isArray(depth)?sample(depth,u):r*depth;
      const base=pos.length/3,reach=Math.min(r,d)*.57;
      if(tile){for(let j=0;j<sides;j++)texCoord(uv,tile,u,j/sides);texCoord(uv,tile,u,.25);}
      for(let j=0;j<sides;j++){
        const k=(last+j)*3;
        pos.push(center.x+(pos[k]-center.x)*.72+t.x*reach*.66,center.y+(pos[k+1]-center.y)*.72+t.y*reach*.66,center.z+(pos[k+2]-center.z)*.72+t.z*reach*.66);
      }
      const tip=pos.length/3;pos.push(center.x+t.x*reach,center.y+t.y*reach,center.z+t.z*reach);
      for(let j=0;j<sides;j++){const next=(j+1)%sides;
        if(u)idx.push(last+j,last+next,base+next,last+j,base+next,base+j,base+j,base+next,tip);
        else idx.push(last+next,last+j,base+j,last+next,base+j,base+next,base+next,base+j,tip);
      }
    }
    return geometry(p,pos,idx,tile?'white':paint,uv);
  }
  function hull(p,pts,r,d,colors){
    return loft(p,pts,r,d,(u,a)=>{const v=Math.cos(a),bend=.50*Math.sin(6.2*u-.74);
      const arc=.33*Math.cos(8.3*u-.35)+.15*Math.sin(4.6*u);
      return v<-.34+bend?colors[2]:v>arc&&v<arc+.76&&u<.88?colors[1]:colors[0];},36,28);
  }
  function round(p,x,y,z,rx,ry,rz,paint,tilt=0){
    const o=new T.SphereGeometry(1,16,12);
    const m=geometry(p,Array.from(o.attributes.position.array),Array.from(o.index.array),paint);
    o.dispose();m.scale.set(rx,ry,rz);m.position.set(x,y,z);m.rotation.z=tilt;return m;
  }
  function line(p,pts,r,c){return loft(p,pts,[r,r],1,c,Math.max(6,(pts.length-1)*5),7);}
  function leaf(p,start,mid,tip,w,c,depth=.33){return loft(p,[start,mid,tip],[.002,w,w*.83,.001],depth,c,15,12);}
  function eye(p,x,y,z,size,closed=false){
    for(const side of [-1,1]){
      const s=side,zz=z*s;
      if(closed){line(p,[[x-size,y+size*.16,zz],[x-.10*size,y-.22*size,(z+.004)*s],[x+.83*size,y+size*.31,zz]],size*.145,'ink');}
      else {round(p,x,y,zz,size,size*.65,size*.25,'cream',-.15);
        round(p,x+.25*size,y,zz+s*size*.18,size*.50,size*.50,size*.21,'navy');
        round(p,x+.34*size,y+.18*size,zz+s*size*.34,size*.14,size*.13,size*.09,'cream');}
    }
  }
  function spiral(p,ctx){
    const {x,y,z,r,turn=1.25,thick=.12,paint='gold',reverse=1}=ctx;
    const pts=[],rr=[];
    for(let i=0;i<=17;i++){const f=i/17,a=reverse*(turn*TAU*f+.96);
      const radius=r*lerp(1,.11,f);pts.push([x+radius*Math.cos(a),y+radius*Math.sin(a),z+.025*Math.sin(Math.PI*f)]);
      rr.push(lerp(thick,.009,f));}
    return loft(p,pts,rr,.95,paint,52,16);
  }
  function shell(p,x,y,z,r){
    const pts=[],rr=[],dd=[];
    for(let i=0;i<=20;i++){const u=i/20,a=TAU*(1.19*u+.057),radius=r*(1-.93*u);
      pts.push([x+radius*Math.cos(a),y+radius*Math.sin(a),z+.050*Math.sin(Math.PI*u)]);
      rr.push(r*(.54*(1-u)**.78+.036));dd.push(r*(.67*(1-u)**.66+.035));}
    loft(p,pts,rr,dd,(u,a)=>Math.cos(u*TAU*8.1+a*.57)>.22?'gold':Math.cos(a)<-.6?'ochre':'cream',60,20);
  }
  function leg(p,x,y,z,reach,drop,tone,kick=0){
    const l=joint(p,x,y,z);
    loft(l,[[0,.015,0],[reach*.44,-drop*.40,kick],[reach*.66,-drop*.76,kick*.72],[reach,-drop,kick*.82]],
      [Math.abs(drop)*.16,Math.abs(drop)*.124,Math.abs(drop)*.079,Math.abs(drop)*.049],.92,tone,14,10);
    round(l,reach+.012,-drop,kick*.82,.035,.018,.026,tone==='red'?'red':'ochre');return l;
  }
  function feetWalk(parts,f,amplitude=.31){
    parts.forEach((l,i)=>{const a=f*TAU*2+(i%3===0?0:Math.PI);l.rotation.z=amplitude*Math.sin(a);l.rotation.x=.045*Math.sin(a);});
  }
  function elephant(root){
    const base=joint(root,-.02,.02,0),head=joint(base,.205,.07,0);
    loft(base,[[-.42,.035,0],[-.32,.047,0],[-.14,.047,0],[.065,.043,0],[.23,.07,0]],
      [.018,.21,.253,.212,.086],[.016,.193,.202,.162,.061],(u,a)=>{
        const h=Math.cos(a),outer=((u-.35)/.336)**2+((h-.08)/.89)**2,cut=((u-.535)/.275)**2+((h-.26)/.78)**2;
        if(outer<1&&cut>1)return 'gold';
        if(h<-.43+.28*Math.cos(5.4*u))return 'teal';
        return h>.58-.35*Math.sin(u*5.6)?'sky':u>.54?'blue':'deep';},34,26);
    hull(head,[[-.092,0,0],[-.014,.045,0],[.07,.052,0],[.124,.02,0]],[.095,.155,.143,.070],[.07,.127,.132,.07],['sky','sky','cream']);
    const trunk=joint(head,.082,-.008,0);
    loft(trunk,[[0,.022,0],[.098,-.018,.006],[.187,.029,0],[.240,.126,-.015],[.264,.208,-.022]],
      [.074,.053,.038,.027,.017],1.0,(u,a)=>Math.cos(a)<-.43?'blue':'sky',28,15);
    round(trunk,.262,.211,-.021,.023,.013,.021,'sky',.68);
    const ears=[];
    for(const side of [-1,1]){const e=joint(head,-.067,.075,side*.10);ears.push(e);
      leaf(e,[0,-.062,0],[-.098,.015,.043*side],[-.101,.134,.027*side],.102,'red',.28);
      leaf(e,[-.012,-.051,.012*side],[-.058,-.002,.058*side],[-.072,.074,.063*side],.041,'gold',.31);
      leaf(head,[.072,-.017,.074*side],[.118,-.048,.089*side],[.146,-.028,.091*side],.016,'cream',.82);}
    eye(head,.068,.08,.116,.029);
    const legs=[];for(const x of [-.25,.12])for(const side of [1,-1]){
      const l=joint(base,x,-.091,.100*side);legs.push(l);
      loft(l,[[0,0,0],[-.007,-.085,.012*side],[-.027,-.153,.030*side],[-.033,-.197,.038*side]],
        [.068,.058,.046,.051],1,(u)=>u>.68?'gold':'blue',14,12);
      round(l,-.021,-.192,.038*side,.062,.027,.053,'gold');
    }
    const sprig=joint(base,-.22,.237,-.005);
    line(sprig,[[0,0,0],[.039,.058,0],[.06,.116,.012],[.085,.168,.007]],.006,'brass');
    for(let j=0;j<5;j++){const s=j%2?1:-1,u=.04+j*.022;leaf(sprig,[u*.51,u,0],[u*.54+s*.027,u+.022,.013],[u*.52+s*.056,u+.033,.003],.018,'gold');}
    const tail=joint(base,-.376,.082,0);line(tail,[[0,0,0],[-.052,-.06,-.022],[-.049,-.146,-.036]],.011,'blue');
    leaf(tail,[-.049,-.13,-.036],[-.063,-.153,-.036],[-.077,-.166,-.034],.014,'gold');
    return f=>{const a=f*TAU;feetWalk(legs,f,.27);const lift=.5-.5*Math.cos(a);
      head.rotation.z=.06*lift;trunk.rotation.z=.20*Math.sin(a)-.08;trunk.rotation.y=.19*Math.sin(a+.3);
      ears.forEach((e,i)=>{e.rotation.y=(i?1:-1)*(.12+.23*lift);});sprig.rotation.z=.12*Math.sin(a+.7);tail.rotation.x=.22*Math.sin(a);};
  }
  function seahorse(root){
    const hips=joint(root,-.06,.004,0);
    hull(hips,[[-.042,-.206,0],[-.09,-.085,0],[-.081,.072,0],[-.029,.222,0],[.044,.307,0],[.111,.315,0]],
      [.035,.091,.117,.079,.095,.05],[.028,.077,.093,.065,.068,.04],['teal','sky','gold']);
    const muzzle=joint(hips,.048,.289,0);
    loft(muzzle,[[.003,.009,0],[.071,.013,0],[.15,-.017,0],[.218,-.050,0]],[.05,.048,.024,.018],[.05,.044,.024,.019],'teal');
    eye(hips,.059,.331,.058,.020);
    const tail=joint(hips,-.050,-.176,0);
    loft(tail,[[0,.018,0],[-.055,-.107,0],[-.034,-.206,.005],[.054,-.266,.014],[.146,-.229,.018],[.154,-.150,.011],[.098,-.126,0],[.065,-.161,0],[.087,-.185,0]],
      [.060,.052,.041,.032,.025,.018,.016,.012,.005],1.03,(u,a)=>u<.34||Math.cos(a)<-.8?'gold':'teal',42,14);
    for(let j=0;j<6;j++){const u=j/5,y=.298-u*.44,x=-.026-.105*Math.sin(u*Math.PI*.93);
      leaf(hips,[x,y,0],[x-.055,y+.007,0],[x-.10+.04*u,y+.050,0],.042,'gold',.36);}
    const fins=[];
    for(const s of [-1,1]){
      const g=joint(hips,-.076,.041,s*.066);fins.push(g);
      ['lilac','rose','gold'].forEach((c,i)=>{const y=(i-1)*.095;
        leaf(g,[0,0,0],[-.15,y*.93,.078*s],[-.267-i*.014,y*1.75,.159*s],.062+.012*i,c,.25);});
    }
    return f=>{const a=f*TAU; fins.forEach((q,i)=>q.rotation.y=(i?1:-1)*(.34+.46*Math.sin(a)));tail.rotation.z=.14*Math.sin(a+.5);muzzle.rotation.z=-.11*(.5-.5*Math.cos(a));hips.rotation.y=.1*Math.sin(a);};
  }
  function ant(root){
    const abdomen=joint(root,-.272,.037,0);
    loft(abdomen,[[-.144,-.076,0],[-.143,.016,0],[-.092,.115,0],[.024,.147,0],[.118,.089,0],[.139,-.017,0],[.107,-.071,0]],
      [.041,.071,.079,.083,.079,.073,.045],[.065,.093,.106,.113,.106,.092,.061],(u)=>u>.75?'gold':'deep',32,18);
    loft(root,[[-.18,.014,0],[-.085,.037,0],[.013,.052,0],[.129,.076,0]],[.030,.048,.092,.038],.97,'red');
    const head=joint(root,.164,.103,0);
    loft(head,[[-.059,-.015,0],[.01,.012,0],[.087,.033,0],[.124,.004,0]],[.043,.083,.067,.023],1.16,'coral');
    eye(head,.06,.047,.069,.024);
    const feelers=[];for(const s of [-1,1]){const p=joint(head,.041,.064,s*.043);feelers.push(p);
      line(p,[[0,0,0],[.022,.115,s*.106],[-.019,.176,s*.109]],.0065,'brass');
      round(p,-.019,.175,s*.109,.012,.012,.012,'gold');}
    const bob=joint(head,0,.184,0);round(bob,0,.015,0,.039,.039,.027,'gold');
    for(let i=0;i<8;i++){const a=i/8*TAU;line(bob,[[.05*Math.cos(a),.015+.05*Math.sin(a),0],[.064*Math.cos(a),.015+.064*Math.sin(a),0]],.0038,'gold');}
    const legs=[];for(let i=0;i<3;i++)for(const side of [-1,1]){
      const x=-.16+i*.12,p=joint(root,x,.026,side*.038),d=(i-1)*.12;legs.push(p);
      loft(p,[[0,0,0],[d*.7,-.013,.085*side],[d,-.06,.125*side],[d*1.24+.018,-.175,.167*side],[d*1.24+.053,-.178,.175*side]],
        [.017,.021,.018,.010,.006],.91,(u)=>u<.34?'gold':u<.68?'deep':'cream',18,9);
    }
    return f=>{const a=f*TAU;legs.forEach((p,i)=>{const u=a*2+((i+Math.floor(i/2))%2)*Math.PI;p.rotation.z=.22*Math.sin(u);p.rotation.x=.13*Math.max(0,Math.cos(u));});
      head.rotation.z=-.18*(.5-.5*Math.cos(a));feelers.forEach((g,i)=>g.rotation.z=.18*Math.sin(a+(i?.65:0)));bob.rotation.z=-head.rotation.z;};
  }
  // A closed, lenticular sheet, lofted between the leading and trailing edges.
  // The centre of each face bows out along its own normal.
  function membrane(p,leading,trailing,paint,thickness=.019){
    const make=pts=>new T.CatmullRomCurve3(pts.map(q=>V(...q)),false,'catmullrom',.38);
    const l=make(leading),r=make(trailing),n=16,w=7,pos=[],idx=[],normal=V(),across=V(),centre=V();
    for(let side=0;side<2;side++)for(let i=0;i<=n;i++){
      const u=i/n,a=l.getPoint(u),b=r.getPoint(u);across.subVectors(b,a);
      normal.crossVectors(l.getTangent(u),across).normalize();
      for(let j=0;j<=w;j++){
        const v=j/w;centre.copy(a).lerp(b,v).addScaledVector(normal,(side?-1:1)*thickness*(.1+.9*Math.sin(v*Math.PI))*(.22+.78*Math.sin(u*Math.PI)));
        pos.push(centre.x,centre.y,centre.z);if(i&&j){const k=pos.length/3-1;
          if(!side)idx.push(k-w-2,k-1,k,k-w-2,k,k-w-1);else idx.push(k-w-2,k,k-1,k-w-2,k-w-1,k);}
      }
    }
    const half=(n+1)*(w+1);
    function edge(a,b){idx.push(a,b,b+half,a,b+half,a+half);}
    for(let i=0;i<n;i++){edge(i*(w+1),(i+1)*(w+1));edge((i+1)*(w+1)+w,i*(w+1)+w);}
    for(let j=0;j<w;j++){edge(j+1,j);edge(n*(w+1)+j,n*(w+1)+j+1);}
    let uv=null;
    if(typeof paint==='function'){
      uv=[];for(let side=0;side<2;side++){
        const tile=pigment((u,v)=>paint(u,v,side));
        for(let i=0;i<=n;i++)for(let j=0;j<=w;j++)texCoord(uv,tile,i/n,j/w);
      }
    }
    return geometry(p,pos,idx,uv?'white':paint,uv);
  }
  function hare(p){
    const trunk=joint(p),head=joint(trunk,-.106,.167,0),ears=[],feet=[];
    loft(trunk,[[.127,-.179,0],[.097,-.105,0],[.012,-.033,0],[-.083,.084,0],[-.093,.156,0]],
      [.041,.131,.117,.074,.043],[.032,.093,.089,.065,.044],(u,a)=>{
        const h=Math.cos(a);if(u>.48&&h<-.27-.48*Math.sin(4.6*u))return 'cream';
        return ((u-.36)/.36)**2+((h+.18)/.84)**2<1?'lilac':'plum';},31,26);
    hull(head,[[-.152,-.021,0],[-.089,-.002,0],[-.029,.019,0],[.043,.012,0]],
      [.012,.046,.062,.033],.91,['cream','lilac','cream']);
    round(head,-.146,-.014,0,.011,.008,.016,'plum');eye(head,-.085,.015,.046,.015,true);
    for(const s of [-1,1]){
      const g=joint(head,.003,.056,s*.017);ears.push(g);
      const top=s<0?.273:.160,reach=s<0?.287:.32;
      loft(g,[[0,0,0],[.071,top*.47,s*.015],[.159,top*.87,s*.038],[reach*.83,top,s*.048],[reach,top+.031,s*.045]],
        [.013,.030,.058,.038,.0009],.45,(u,a)=>Math.sin(a)*s>.49&&u>.19&&u<.92?'plum':'violet',27,20);
      const sunX=reach*.64,sunY=top*.91;
      for(const face of [-1,1]){
        const z=s*.043+face*.023;round(g,sunX,sunY,z,.021,.021,.005,'sun');
        for(let j=0;j<8;j++){const a=j/8*TAU;leaf(g,[sunX+.018*Math.cos(a),sunY+.018*Math.sin(a),z],
          [sunX+.026*Math.cos(a),sunY+.026*Math.sin(a),z],[sunX+.033*Math.cos(a),sunY+.033*Math.sin(a),z],.0038,'gold');}
      }
      const fore=joint(trunk,-.072,.034,s*.035);feet.push(fore);
      loft(fore,[[0,0,0],[-.021,-.09,s*.006],[-.054,-.204,s*.012],[-.117,-.222,s*.017]], [.024,.022,.012,.003],.83,'violet',18,12);
      const hind=joint(trunk,.083,-.095,s*.049);feet.push(hind);
      loft(hind,[[.043,.037,0],[.056,-.003,s*.007],[.042,-.065,s*.024],[-.037,-.088,s*.037],[-.091,-.09,s*.044]],
        [.036,.072,.05,.024,.005],.66,(u,a)=>Math.cos(a)>.27?'lilac':'violet',22,16);
    }
    leaf(trunk,[.151,-.10,0],[.215,-.086,0],[.24,-.033,0],.026,'cream',.68);
    return f=>{const a=f*TAU;trunk.rotation.z=.051*Math.sin(a);head.rotation.z=-.08*Math.sin(a+.28);
      ears.forEach((v,i)=>{v.rotation.z=.13*Math.sin(a-.4+i*.73);v.rotation.y=.17*(i?1:-1)*Math.cos(a);});
      feet.forEach((v,i)=>v.rotation.z=(i%2?.085:-.053)*Math.sin(a+(i>1?.38:0)));};
  }
  function crane(p){
    const body=joint(p);hull(body,[[-.159,.022,0],[-.079,.017,0],[.087,.018,0],[.219,.081,0]],
      [.016,.094,.079,.001],.90,['red','coral','cream']);
    const neck=joint(body,-.115,.04,0);
    loft(neck,[[0,0,0],[-.062,.095,0],[-.029,.194,0],[-.077,.273,0],[-.106,.282,0]],[.059,.043,.026,.032,.034],.92,'red');
    round(neck,-.104,.281,0,.052,.036,.037,'red');eye(neck,-.123,.293,.031,.012);
    loft(neck,[[-.142,.281,0],[-.195,.276,0],[-.265,.268,0]],[.012,.011,.001],.95,'ochre',14,10);
    const vane=joint(neck,-.09,.306,0);line(vane,[[0,0,0],[0,.112,0]],.005,'brass');
    line(vane,[[-.064,.069,0],[.069,.069,0]],.006,'gold');leaf(vane,[-.091,.069,0],[-.059,.069,0],[-.041,.069,0],.017,'gold');
    for(const s of [-1,1])leaf(vane,[.04,.066,0],[.056,.073+s*.011,0],[.075,.069+s*.024,0],.008,'gold');
    round(vane,0,.113,0,.009,.009,.009,'gold');
    const wings=[],legs=[];
    for(const s of [-1,1]){
      const g=joint(body,-.038,.04,s*.045);wings.push(g);
      leaf(g,[-.04,0,0],[.055,.015,s*.031],[.218,.077,s*.049],.044,'red',.54);
      leaf(g,[0,.017,s*.019],[.075,.027,s*.046],[.199,.073,s*.053],.018,'coral');
      const k=joint(body,s*.048,-.032,s*.028);legs.push(k);
      line(k,[[0,0,0],[.008,-.115,.003],[.002,-.243,.004]],.0085,'ochre');
      for(const t of [-1,1])line(k,[[.003,-.241,.004],[-.027,-.25,t*.015],[-.055,-.25,t*.03]],.004,'brass');
    }
    return f=>{const a=TAU*f;vane.rotation.y=.76*Math.sin(a);neck.rotation.z=.14*Math.sin(a);legs.forEach((v,i)=>v.rotation.z=.11*Math.sin(a+i*Math.PI));
      wings.forEach((v,i)=>v.rotation.x=(i?1:-1)*(.15+.18*Math.sin(a)));};
  }
  function bird(p,sews){
    const body=joint(p);hull(body,[[-.29,.016,0],[-.11,.018,0],[.051,.005,0],[.176,.067,0],[.197,.089,0]],
      [.010,.062,.094,.083,.027],[.012,.06,.087,.068,.023],sews?['sky','teal','cream']:['blue','deep','cream']);
    round(body,.144,.072,0,.077,.073,.071,sews?'teal':'blue');
    if(!sews)round(body,.185,.056,0,.042,.033,.060,'red');eye(body,.167,.09,.061,.012);
    loft(body,[[.205,.074,0],[.249,.08,0],[sews?.316:.282,.085,0]],[.014,.009,.001],.74,'brass',12,10);
    const wings=[];
    for(const s of [-1,1]){
      const k=joint(body,-.012,.044,s*.047);wings.push(k);
      membrane(k,[[.035,.003,0],[.004,.09,s*.079],[-.065,.16,s*.191],[-.201,.223,s*.345]],
        [[-.091,-.021,0],[-.155,.051,s*.112],[-.166,.122,s*.218],[-.205,.222,s*.343]],
        (u,v)=>{if(u>.83)return 'deep';if(v>.42+.33*Math.cos(4.3*u))return 'blue';
          if(!sews&&u>.29&&u<.58)return v>.23?'red':'gold';return v<.24&&u<.77?'sky':sews?'teal':'blue';},.011);
      for(let j=0;j<3;j++)line(k,[[-.075-j*.028,.033,s*.038],[-.089-j*.031,.088,s*.139],[-.128-j*.027,.14,s*.228]],.0028,'sky');
      leaf(body,[-.131,.018,s*.024],[-.251,.016+s*.031,s*.062],[-.384,-.014+s*.073,s*.124],.023,'deep',.42);
    }
    const tool=joint(body,.264,.083,0);
    if(sews){
      line(tool,[[-.185,0,0],[.214,.011,0]],.0044,'gold');
      const thread=[];for(let i=0;i<=20;i++){const u=i/20,a=u*TAU*.98;thread.push([.137+.073*Math.sin(a)+.054*u,-.06*(1-Math.cos(a))-.069*u,.012+.043*Math.sin(a*.73)]);}
      line(tool,thread,.0034,'red');
    }else for(let i=0;i<3;i++){
      const x=-.51+i*.049;round(body,x,.065+i*.016,.055,.009+i*.003,.009+i*.003,.009+i*.003,'gold');
    }
    return f=>{const a=f*TAU;body.rotation.z=.10*Math.sin(a);wings.forEach((g,i)=>{const s=i?1:-1;
      g.rotation.x=1.24-s*(.03+.57*Math.sin(2*a+(sews?.22:0)));g.rotation.z=.09*Math.cos(2*a);});tool.rotation.z=-.081*Math.sin(a);};
  }
  function fox(p){
    const b=joint(p),h=joint(b,-.216,.084,0),tail=joint(b,.137,.025,0);
    hull(b,[[-.238,.062,0],[-.12,.037,0],[.019,.001,0],[.158,.057,0],[.214,.06,0]],
      [.016,.093,.084,.109,.029],.86,['red','coral','cream']);
    hull(h,[[-.18,-.043,0],[-.095,-.009,0],[-.016,.025,0],[.067,.013,0]],[.006,.058,.083,.023],.88,['coral','red','cream']);
    round(h,-.177,-.04,0,.013,.011,.012,'navy');eye(h,-.077,.022,.054,.014);
    const feet=[],ribbons=[];
    for(const s of [-1,1]){
      leaf(h,[-.014,.059,s*.033],[.004,.111,s*.04],[.031,.159,s*.049],.034,'coral',.53);
      leaf(h,[-.012,.069,s*.049],[.004,.103,s*.057],[.024,.14,s*.061],.013,'wine',.22);
      const a=leg(b,-.145,.005,s*.054,-.165,.128,'red',s*.018),d=leg(b,.153,.012,s*.052,.142,.121,'red',s*.025);feet.push(a,d);
      const r=joint(b,-.089,.089,s*.039);ribbons.push(r);
      membrane(r,[[0,0,0],[.16,.028,s*.04],[.32,.112,s*.065],[.46,.09,s*.104]],
        [[0,-.013,0],[.16,.002,s*.046],[.33,.092,s*.066],[.46,.089,s*.106]],s>0?'sky':'blue',.004);
    }
    loft(tail,[[0,0,0],[.115,.09,.01],[.256,.14,.02],[.338,.205,.016]],
      [.027,.061,.065,.002],.89,(u)=>u>.64?'cream':u>.51?'coral':'red',24,15);
    return f=>{const a=f*TAU;b.rotation.z=.07*Math.sin(a);h.rotation.z=-.064*Math.sin(a);tail.rotation.z=.21*Math.sin(a-.58);
      ribbons.forEach((g,i)=>g.rotation.z=.10*Math.sin(a+i*.7));feet.forEach((g,i)=>g.rotation.z=(i%2?.58:-.44)*Math.cos(a+(i>1?.44:0)));};
  }
  function ship(p){
    const b=joint(p),rig=joint(b,.012,-.013,0);shell(b,-.16,-.03,0,.12);
    hull(b,[[-.31,-.03,0],[-.172,-.101,0],[.017,-.116,0],[.181,-.093,0],[.291,-.017,0]],
      [.003,.042,.054,.038,.004],[.004,.071,.095,.063,.002],['red','ochre','gold']);
    for(const s of [-1,1])line(b,[[-.283,-.043,s*.024],[-.159,-.072,s*.064],[.028,-.077,s*.084],[.17,-.062,s*.06],[.278,-.023,s*.012]],.007,'gold');
    line(rig,[[0,-.069,0],[.026,.282,0]],.009,'brass');
    round(rig,.026,.286,0,.013,.013,.013,'gold');
    const sail=joint(rig),jib=joint(rig);
    membrane(sail,[[.022,.253,.001],[-.038,.171,.012],[-.124,.09,.014],[-.146,.043,0]],
      [[.024,.25,0],[.018,.173,.041],[.012,.089,.045],[.008,.031,0]],(u,v)=>v>.84?'gold':u+v<.43?'red':'coral',.009);
    membrane(jib,[[.037,.205,0],[.105,.144,.018],[.174,.074,.021],[.203,.008,0]],[[.039,.2,0],[.052,.137,.038],[.064,.07,.038],[.078,.012,0]],
      (u,v)=>v>.78?'ochre':'gold',.008);
    return f=>{const a=f*TAU;b.rotation.z=.08*Math.sin(a);b.rotation.x=.09*Math.cos(a);sail.rotation.y=.25*Math.sin(a);jib.rotation.y=.15*Math.sin(a+.65);};
  }
  function bat(p){
    const b=joint(p),wings=[],lamp=joint(b,0,-.095,0);lamp.scale.setScalar(1.40);
    hull(b,[[0,-.102,0],[0,-.037,0],[0,.058,0],[0,.093,0]],
      [.011,.054,.069,.038],[.011,.049,.052,.04],['plum','violet','wine']);
    round(b,0,.096,0,.073,.059,.052,'plum');
    for(const s of [-1,1]){
      leaf(b,[s*.045,.113,0],[s*.065,.146,.002],[s*.065,.193,0],.024,'wine',.62);
      round(b,s*.025,.104,.048,.009,.01,.005,'gold');
      const w=joint(b,s*.051,.037,0);wings.push(w);
      membrane(w,[[0,.015,0],[s*.093,.098,-.016],[s*.231,.17,-.051],[s*.376,.232,-.09]],
        [[0,-.064,.006],[s*.08,-.081,.014],[s*.148,-.047,-.008],[s*.219,-.092,-.043],[s*.277,-.021,-.058],[s*.374,.230,-.092]],
        (u,v)=>v>.67?'wine':u>.46&&u<.68&&v<.49?'ochre':u<.33&&v<.33?'coral':'plum',.012);
      line(w,[[0,.016,0],[s*.093,.098,-.016],[s*.223,.166,-.053],[s*.376,.232,-.09]],.007,'wine');
      line(w,[[s*.09,.092,-.016],[s*.136,.021,.008],[s*.148,-.047,-.008]],.004,'rose');
    }
    line(b,[[-.024,.086,.046],[0,.076,.054],[.024,.087,.046]],.004,'gold');
    line(lamp,[[0,.016,0],[0,-.043,0]],.005,'brass');
    for(const sign of [-1,1])line(lamp,[[0,-.034,0],[sign*.026,-.053,0],[sign*.028,-.083,0]],.0035,'brass');
    loft(lamp,[[0,-.071,0],[0,-.096,0],[0,-.138,0],[0,-.153,0]],[.014,.041,.036,.011],.90,
      (u,a)=>u<.25||u>.8?'brass':Math.cos(a*6)>.79?'ochre':'sun',14,12);
    return f=>{const a=f*TAU;wings.forEach((g,i)=>{const s=i?1:-1;g.rotation.y=s*.45*Math.sin(2*a);g.rotation.z=s*.17*Math.cos(2*a);});
      b.rotation.z=.07*Math.sin(a);lamp.rotation.z=-.19*Math.sin(a-.5);};
  }
  function octopus(p){
    const column=joint(p,.014,-.063,0);
    loft(column,[[0,-.181,0],[0,-.173,0],[0,-.136,0],[0,.044,0],[0,.079,0]],
      [.109,.112,.064,.067,.094],.93,(u,a)=>u>.79||u<.15?'ochre':Math.cos(a*12)>.3?'cream':'bone',27,30);
    for(const s of [-1,1])spiral(column,{x:.075*s,y:.076,z:.031,r:.035,thick:.011,turn:1.13,reverse:s,paint:'gold'});
    const b=joint(p),arms=[];
    hull(b,[[.025,.021,0],[.003,.071,0],[-.043,.124,0],[-.066,.172,0],[-.087,.197,0]],
      [.026,.061,.084,.077,.026],[.026,.066,.076,.067,.026],['red','coral','ochre']);
    eye(b,.024,.092,.058,.016);
    // Each leading point is the end of a different curl. Two arms have a
    // purchase on the pillar while others are reaching overhead or downriver.
    const routes=[
      [[.046,.017,.048],[.126,.066,.073],[.134,.151,.069],[.202,.171,.036],[.214,.107,.031],[.177,.095,.028]],
      [[.056,-.013,.034],[.136,.009,.021],[.186,.04,-.021],[.205,.005,-.027],[.176,-.027,-.013],[.155,-.012,.005]],
      [[.05,-.05,.068],[.131,-.085,.065],[.132,-.139,.044],[.077,-.146,.008],[.055,-.122,.002]],
      [[.012,-.073,.062],[.061,-.137,.056],[.068,-.181,.021],[.035,-.197,.009],[.021,-.173,.006]],
      [[-.044,-.05,.054],[-.091,-.119,.081],[-.064,-.162,.071],[-.026,-.16,.054],[-.026,-.137,.051]],
      [[-.062,-.024,.022],[-.126,-.096,.035],[-.184,-.099,.05],[-.193,-.046,.041],[-.157,-.03,.028],[-.144,-.053,.025]],
      [[-.056,.006,-.012],[-.128,.035,-.026],[-.194,.012,-.032],[-.206,-.031,-.02],[-.166,-.046,-.008]],
      [[.025,.04,-.054],[.065,.095,-.12],[.034,.145,-.156],[-.026,.149,-.14],[-.032,.108,-.129]]
    ];
    for(let i=0;i<routes.length;i++){
      const a=i*TAU/8,g=joint(b,.022+.014*Math.cos(a),.03,.021*Math.sin(a));arms.push(g);
      const pts=[[0,0,0],...routes[i]];
      loft(g,pts,[.031,.027,.022,.014,.009,.0018],.78,(u,ang)=>Math.sin(ang)>.32+.17*Math.sin(u*5)?'coral':'red',29,14);
      for(let j=1;j<4;j++){const at=pts[j];round(g,at[0],at[1]-.008,at[2]+.013,.0048,.0031,.0042,'bone');}
    }
    return f=>{const a=f*TAU;b.rotation.z=.073*Math.sin(a);
      arms.forEach((g,i)=>{const angle=i*TAU/8,u=a+angle*1.7;g.rotation.z=.29*Math.cos(angle)*Math.sin(u);g.rotation.x=-.29*Math.sin(angle)*Math.sin(u);});};
  }
  function eels(p){
    const pair=[];
    for(const s of [-1,1]){
      const b=joint(p);pair.push(b);const pts=[];
      for(let i=0;i<=14;i++){const u=i/14,a=TAU*(1.22*u-.36);
        pts.push([s*((.078+.035*Math.sin(u*Math.PI))*Math.sin(a)+.015*Math.cos(2*a)),-.27+.477*u,s*.065*Math.cos(a)]);}
      loft(b,pts,[.003,.019,.044,.042,.028,.028],.87,(u,a)=>s<0?Math.cos(a)>.34?'sky':'blue':Math.cos(a)>.59?'cream':'gold',37,16);
      const q=pts[pts.length-1],head=joint(b,...q);
      hull(head,[[0,-.029,0],[s*.003,.003,0],[s*.02,.03,0],[s*.068,.04,0]],
        [.019,.036,.034,.013],.81,s<0?['sky','blue','cream']:['gold','ochre','cream']);
      eye(head,s*.023,.036,.024,.009);
      if(s<0)round(head,s*.073,.059,0,.022,.022,.022,'cream');
      for(let j=0;j<3;j++){const pt=pts[4+j*3];leaf(b,[pt[0],pt[1],pt[2]],[pt[0]+s*.027,pt[1]+.015,pt[2]],[pt[0]+s*.04,pt[1]+.041,pt[2]],.013,s<0?'teal':'ochre');}
    }
    return f=>{const a=f*TAU;pair.forEach((g,i)=>{g.rotation.y=.24*Math.sin(a+i*.4);g.rotation.z=(i?1:-1)*.066*Math.cos(a);g.position.y=.009*Math.sin(a+i*Math.PI);});};
  }
  function moth(p){
    const b=joint(p),wings=[],thread=joint(b,.016,-.102,.015);
    loft(b,[[0,-.138,0],[0,-.057,0],[0,.044,0],[0,.092,0]],[.005,.021,.032,.015],.9,'ochre',21,14);
    round(b,0,.096,0,.029,.026,.027,'gold');
    for(const s of [-1,1]){
      line(b,[[s*.013,.11,.005],[s*.031,.154,.014],[s*.064,.177,.01],[s*.09,.166,0]],.0038,'brass');
      const upper=joint(b,s*.014,.037,0),lower=joint(b,s*.013,-.018,.003);wings.push([s,upper,lower]);
      membrane(upper,[[0,0,0],[s*.083,.093,-.023],[s*.188,.15,-.046],[s*.247,.164,-.063],[s*.276,.141,-.08]],
        [[0,-.025,0],[s*.102,-.067,-.003],[s*.215,-.01,-.03],[s*.267,.067,-.061],[s*.276,.139,-.08]],
        (u,v)=>{const rim=u>.83||v<.20;if(rim)return v<.12&&Math.cos(u*TAU*17)>.47?'brass':'gold';
          return v>.80-.22*Math.sin(u*2.8)?'deep':u<.23?'red':v<.48+.16*Math.sin(u*5)?'blue':u>.57&&v<.69?'sky':'ochre';},.013);
      membrane(lower,[[0,.014,0],[s*.105,.044,-.007],[s*.186,.021,-.035],[s*.223,-.049,-.058]],
        [[0,-.027,0],[s*.069,-.149,-.011],[s*.145,-.145,-.027],[s*.222,-.05,-.058]],
        (u,v)=>v>.85?'gold':v<.29?'deep':u>.53?'red':'coral',.013);
      for(let j=0;j<7;j++){const x=.075+j*.024,y=.064+.084*Math.sin((x-.045)*5.95),z=-.022-.19*x;
        line(upper,[[s*x,y,z+.011],[s*x,y-(j%2?.012:.019),z+.013]],.0028,'cream');}
    }
    line(thread,[[0,0,0],[.033,-.082,.019],[.113,-.111,0],[.132,-.075,-.011],[.094,-.065,-.013],[.087,-.117,.016],[.139,-.148,.025]],.0032,'red');
    return f=>{const a=f*TAU;
      wings.forEach(([s,u,l])=>{u.rotation.y=-s*(.23+.44*Math.sin(a*2));l.rotation.y=-s*(.22+.33*Math.sin(a*2-.47));u.rotation.z=s*.048*Math.cos(a*2);});
      thread.rotation.z=.21*Math.sin(a);};
  }
  function snail(group){
    const p=joint(group);p.scale.x=-1;
    const body=joint(p),board=joint(p,.02,-.096,0),neck=joint(body,-.14,-.03,0),bloom=joint(body,.108,.035,0),petals=[],wheels=[];
    hull(board,[[-.259,-.001,0],[-.187,-.018,0],[.081,-.017,0],[.244,.003,0],[.268,.043,0]],
      [.003,.018,.021,.014,.002],[.01,.081,.088,.063,.012],['wine','plum','red']);
    for(const s of [-1,1])for(const x of [-.156,.155]){
      const g=joint(board,x,-.048,s*.065);wheels.push(g);round(g,0,0,0,.033,.033,.016,'red');round(g,.011,.004,s*.015,.007,.007,.003,'gold');
    }
    hull(body,[[-.201,-.063,0],[-.117,-.066,0],[.037,-.058,0],[.213,-.078,0]],[.015,.046,.047,.003],.9,['ochre','gold','cream']);
    shell(body,.012,.037,0,.105);
    loft(neck,[[0,-.044,0],[-.021,-.025,0],[-.041,.007,0],[-.075,.024,0]],[.025,.033,.029,.02],.83,'bone',16,14);
    for(const s of [-1,1]){line(neck,[[-.062,.025,s*.01],[-.072,.055,s*.018],[-.09,.074,s*.03]],.005,'ochre');
      round(neck,-.09,.074,s*.03,.009,.009,.009,'navy');}
    line(bloom,[[0,0,0],[.005,.075,0],[-.021,.14,.009],[-.001,.229,0]],.006,'green');
    leaf(bloom,[-.006,.103,0],[.026,.124,.004],[.077,.151,.01],.021,'leaf',.28);
    leaf(bloom,[-.014,.136,0],[-.049,.151,-.011],[-.088,.184,-.024],.016,'green');
    const crown=joint(bloom,-.001,.228,0);crown.rotation.x=.57;
    for(let i=0;i<6;i++){const g=joint(crown),a=i*TAU/6;g.rotation.y=a;const hinge=joint(g);petals.push(hinge);
      membrane(hinge,[[.002,0,0],[-.035,.011,.024],[-.041,.025,.056],[-.008,.041,.08]],[[.004,0,.002],[.036,.011,.026],[.035,.034,.061],[-.006,.041,.08]],
        (u,v)=>u<.19?'wine':v<.25?'coral':'red',.0029);}
    round(crown,0,.011,0,.02,.014,.02,'ink');
    return f=>{const a=f*TAU;wheels.forEach(g=>g.rotation.z=a*2);neck.rotation.z=.18*Math.sin(a);bloom.rotation.z=.12*Math.sin(a-.61);
      petals.forEach((g,i)=>g.rotation.x=.22*Math.sin(a+i*.15));};
  }
  function chameleon(p){
    const b=joint(p),head=joint(b,.115,.038,0),tail=joint(b,-.136,.009,0),paper=joint(head,.15,-.016,0),legs=[];
    hull(b,[[-.161,.005,0],[-.094,.028,0],[-.004,.029,0],[.085,.016,0],[.178,.022,0]],[.017,.075,.102,.083,.028],.71,['leaf','green','sky']);
    for(let i=0;i<7;i++){const x=-.119+i*.035,y=.081+.051*Math.sin(Math.PI*i/7);leaf(b,[x-.012,y-.011,0],[x,y+.006,0],[x+.008,y+.028,0],.011,'leaf',.74);}
    loft(head,[[-.033,.006,0],[.017,.037,0],[.048,.052,0],[.109,.002,0],[.153,-.008,0]],
      [.031,.078,.079,.035,.008],.75,(u,a)=>Math.cos(a)<-.48?'cream':u<.3?'green':'leaf',23,16);
    for(const s of [-1,1]){
      round(head,.065,.047,s*.047,.031,.028,.019,'gold');round(head,.071,.047,s*.061,.017,.015,.011,'green');
      round(head,.077,.048,s*.068,.008,.009,.004,'navy');
      line(head,[[.079,-.008,s*.028],[.111,-.014,s*.025],[.148,-.006,s*.009]],.003,'ink');
      for(const x of [-.088,.084]){const l=leg(b,x,-.008,s*.047,x>0?.068:-.06,.106,'green',s*.048);legs.push(l);
        for(const t of [-1,1])line(l,[[x>0?.069:-.055,-.106,s*.041],[x>0?.078:-.061,-.111,s*.046+t*.008],[x>0?.094:-.079,-.106,s*.046+t*.018]],.0038,'leaf');}
    }
    loft(tail,[[.018,.008,0],[-.036,-.036,0],[-.11,-.045,0],[-.155,-.003,0],[-.136,.052,0],[-.079,.057,0],[-.062,.021,0],[-.088,.006,0],[-.107,.022,0]],
      [.029,.034,.03,.025,.019,.014,.012,.009,.004],.85,(u)=>u<.57?'green':'sky',31,13);
    line(paper,[[0,0,0],[.047,-.002,0],[.084,.009,0],[.116,.013,0]],.005,'red');
    // The little scroll traces a hairpin in the air; paper has a cream verso.
    const leading=[],trailing=[];for(let i=0;i<=15;i++){const u=i/15,a=u*1.28*TAU,r=.035*(1-.74*u);
      const x=.132+r*Math.cos(a),y=.037+r*Math.sin(a);leading.push([x,y,-.017]);trailing.push([x,y,.017]);}
    membrane(paper,leading,trailing,(u,v,s)=>v<.14||v>.86?'ochre':s?'cream':'gold',.0015);
    return f=>{const a=f*TAU;const reach=.29+.71*step(.5-.5*Math.cos(a),.05,.70);
      paper.scale.x=reach;paper.rotation.z=.12*Math.sin(a);head.rotation.z=.067*Math.sin(a);tail.rotation.z=.12*Math.sin(a-.65);feetWalk(legs,f,.19);};
  }
  // Consolidate the painted parts on each bone, retaining that bone as the
  // animatable unit. A flower petal, ear, or wing still has its own hinge.
  function batchParts(root){
    const bones=[];root.traverse(obj=>{if(obj.isGroup)bones.push(obj);});
    const point=V(),normal=V(),normalMatrix=new T.Matrix3();
    for(const bone of bones){
      const parts=bone.children.filter(obj=>obj.isMesh);if(parts.length<2)continue;
      const pos=[],norm=[],rgb=[],uv=[],idx=[];
      for(const part of parts){
        part.updateMatrix();normalMatrix.getNormalMatrix(part.matrix);
        const g=part.geometry,a=g.attributes,offset=pos.length/3;
        for(let k=0;k<a.position.count;k++){
          point.fromBufferAttribute(a.position,k).applyMatrix4(part.matrix);pos.push(point.x,point.y,point.z);
          normal.fromBufferAttribute(a.normal,k).applyNormalMatrix(normalMatrix);norm.push(normal.x,normal.y,normal.z);
          rgb.push(a.color.getX(k),a.color.getY(k),a.color.getZ(k));uv.push(a.uv.getX(k),a.uv.getY(k));
        }
        if(g.index){for(let k=0;k<g.index.count;k++)idx.push(offset+g.index.getX(k));}
        else for(let k=0;k<a.position.count;k++)idx.push(offset+k);
        bone.remove(part);g.dispose();
      }
      const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
      g.setAttribute('normal',new T.Float32BufferAttribute(norm,3));g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);
      const mesh=new T.Mesh(g,material);mesh.castShadow=mesh.receiveShadow=true;bone.add(mesh);
    }
  }
  // Nibble, a cloud-grazing pony. The grazing arc is hinged at the withers.
  // The tufts disappear at the lips as the muzzle travels down to the cloud.
  function pony(p){
    const oat='#f2ab5c',flax='#ffdc90',milk='#fff2cd',bay='#b73a32',rust='#e85634';
    const neck=joint(p,-.18,.035),tail=joint(p,.235,.056);
    loft(p,[[-.28,.015,0],[-.155,.01,0],[.025,-.005,0],[.157,.016,0],[.285,.028,0]],
      [.05,.151,.14,.159,.064],[.06,.122,.143,.134,.05],oat);
    round(p,.025,-.053,0,.188,.102,.116,flax);
    const legs=[];
    for(const side of [-1,1]){
      for(const front of [-1,1]){
        const x=front*.159+side*.023,leg=joint(p,x,-.035,.074*side);
        legs.push(leg);
        const knee=front===1?.028:-.009;
        loft(leg,[[0,.038,0],[0,-.057,0],[knee,-.148,0],[knee-.012,-.248,0],[knee-.01,-.304,0]],
          [.072,.063,.032,.025,.031],.9,(u,a)=>u>.7+.04*Math.sin(a*3)?'cream':side===1?'coral':'ochre',16,12);
        round(leg,knee-.021,-.31,0,.048,.029,.035,'ink',.05);
      }
      // Woven midnight saddlecloth and a gold diamond clasp.
      round(p,.026,.062,side*.105,.118,.111,.047,'deep');
      round(p,.026,.073,side*.11,.107,.105,.046,'teal');
      for(const d of [-1,1])round(p,.025,.033,.157*side,.014,.04,.006,'sun',d*.79);
      round(p,.025,.033,.161*side,.012,.012,.006,milk);
      for(const dx of [-1,1])round(p,.025+dx*.065,.038,.147*side,.009,.009,.008,milk);
    }
    round(p,.024,.144,0,.12,.032,.128,'deep');
    line(p,[[-.072,.158,.106],[.016,.161,.124],[.107,.157,.106]],.009,'gold');
    for(let i=0;i<3;i++){
      const y=.053*i;
      loft(tail,[[0,.018,0],[.082,.048-y*.45,0],[.15,.02-y,0],[.236,-.03-y*1.15,0],[.316-i*.024,.036-y*1.55,0]],
        [.036,.052,.044,.03,.001],.86,[rust,bay,'coral'][i],19,12);
    }
    loft(neck,[[.046,-.065,0],[-.01,.043,0],[-.031,.158,0],[-.092,.255,0],[-.162,.252,0]],
      [.088,.124,.101,.09,.052],.85,oat);
    // A scalloped flame mane, a forelock and two pointed ears.
    for(let i=0;i<5;i++){
      const x=-.115+.031*i,y=.28-.05*i;
      loft(neck,[[x,y,0],[x+.064,y+.028,0],[x+.124,y+.017,0],[x+.187,y+.039,0]],
        [.037,.052,.036,.001],1.14,i%2?bay:rust,16,12);
    }
    for(const s of [-1,1]){
      const z=s*.051;
      leaf(neck,[-.135,.28,z],[-.119,.354,z*1.18],[-.086,.411,z*1.4],.029,oat,.64);
      leaf(neck,[-.138,.313,z*1.22],[-.121,.348,z*1.52],[-.098,.39,z*1.53],.014,bay);
    }
    round(neck,-.163,.223,0,.12,.116,.105,oat,.25);
    loft(neck,[[-.151,.236,0],[-.228,.204,0],[-.293,.159,0],[-.314,.154,0]],[.085,.088,.065,.055],.92,flax);
    round(neck,-.311,.15,0,.074,.067,.075,milk);
    const jaw=joint(neck,-.235,.116);
    round(jaw,-.059,-.015,0,.065,.027,.053,flax,.25);
    for(const s of [-1,1]){
      round(neck,-.341,.164,s*.063,.012,.009,.006,'ink',.65);
      round(neck,-.212,.233,s*.093,.015,.022,.009,'navy');
      round(neck,-.216,.241,s*.101,.005,.005,.003,milk);
      round(neck,-.17,.175,s*.096,.028,.014,.006,'rose',.14);
    }
    loft(neck,[[-.11,.302,0],[-.175,.329,.01],[-.245,.318,.035],[-.296,.259,.056]],
      [.028,.045,.037,.001],1.5,rust,16,12);
    line(neck,[[-.264,.288,.072],[-.218,.324,.08],[-.17,.34,.065]],.006,'gold');
    const mist=joint(p,-.607,-.123),crumbs=[];
    for(const [x,y,z,r] of [[-.028,0,0,.087],[.051,-.012,0,.054],[-.114,-.01,.003,.049],[-.077,.04,0,.053]]){
      round(mist,x,y,z,r*1.32,r*.90,r,'#fffae4');
    }
    loft(mist,[[-.206,.009,0],[-.113,-.04,0],[-.03,-.056,0],[.113,-.023,0]],[.001,.026,.028,.001],2,'#b1cee3');
    for(let j=0;j<3;j++){
      const tuft=joint(p);round(tuft,0,0,0,.030,.027,.024,milk);crumbs.push(tuft);
    }
    return f=>{
      const a=f*TAU,lower=step(f,.09,.33)-step(f,.61,.82),bite=step(f,.31,.38)-step(f,.54,.62);
      const chew=Math.sin(a*12)*bite;
      neck.rotation.z=.64*lower+.042*Math.sin(a)+.026*chew;
      jaw.rotation.z=.10+.20*chew;
      tail.rotation.z=.15*Math.sin(2*a)+.13*lower;
      tail.rotation.y=.32*Math.sin(a);
      legs[3].rotation.z=-.43*lower;
      legs[3].position.y=-.035+.051*lower;
      const eaten=step(f,.32,.58),fresh=step(f,.67,.94),size=1-.84*eaten+.84*fresh;
      mist.position.x=-.607-.062*(1-lower)+.06*eaten-.06*fresh-.15*Math.sin(fresh*Math.PI);
      mist.position.y=-.128+.019*Math.sin(a*2);
      mist.scale.setScalar(size);
      crumbs.forEach((c,i)=>{
        const u=step(f,.32+.066*i,.45+.066*i);
        c.position.set(-.603+.083*u,-.12-.038*u+.039*Math.sin(Math.PI*u),.046);
        c.scale.setScalar(Math.max(.001,Math.sin(Math.PI*u)));
      });
    };
  }
  const cast={thinkloc:pony,agentworld:seahorse,vlaworld:hare,occtrans:crane,pixelpilot:p=>bird(p,true),dualattention:fox,
    ship,untrack:p=>bird(p,false),radar:bat,focusgs:octopus,bikt:eels,sparseocc:ant,cudam:elephant,sparsepp:moth,occgen:snail,veon:chameleon};
  function make(key){
    castingKey=key;paintIndex=0;
    const root=new T.Group(),sculpt=joint(root),pose=cast[key](sculpt);batchParts(sculpt);
    const box=new T.Box3().setFromObject(sculpt),centre=box.getCenter(V()),size=box.getSize(V());
    const scale=1/size.x;sculpt.scale.setScalar(scale);sculpt.position.copy(centre).multiplyScalar(-scale);
    root.name=key+' sculpture';return {root,pose,footY:(box.min.y-centre.y)*scale};
  }
  return {make};
})();
