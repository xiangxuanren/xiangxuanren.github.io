// Six coves, each with a different sequence of emergent stones. Local X follows
// the shore, local Z points seaward. The narrow gaps through each formation let
// the water reach the foot of the original island cliff.
const islandShore=(()=>{
  const T=THREE, land=panoramaLand, TAU=Math.PI*2;
  const pigments = ['#a98473','#c69675','#dab07d','#d89670','#9e9b8a','#d5ae8a','#e5c28e'].map(c=>new T.Color(c));
  const coolStone=new T.Color('#7b9497'), warmCut=new T.Color('#e4bf90');
  const foamTones=['#b8ccc1','#d4d9bf','#9ebfbb'].map(c=>new T.Color(c));
  const stemTone=new T.Color('#a69062'),leafTone=new T.Color('#8a9e75'),seedTone=new T.Color('#b19a6a');
  const ink=new T.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:.94,side:T.DoubleSide});
  const v=(x,y,z)=>new T.Vector3(x,y,z);
  function generator(seed){
    let n=seed>>>0;
    return ()=>{n=(Math.imul(1664525,n)+1013904223)>>>0;return n/4294967296;};
  }
  // One angular cross section is repeated through the bedding planes. Breaks
  // in consecutive strata occur along a common fault rather than as stacked hats.
  function stone(batch,x,z,width,depth,h,fault,seed){
    const rnd=generator(seed), sides=12+seed%4, phase=rnd()*TAU;
    const p=Array.from({length:sides},(_,i)=>{
      const a=TAU*(i+.26*(rnd()-.5))/sides;
      const rad=.86+.16*rnd()+.12*Math.cos(2*a+phase);
      return [Math.cos(a)*rad,Math.sin(a)*rad];
    });
    const base=-.19, planeX=.14+.06*rnd(),planeZ=.065*(rnd()-.5), turn=fault;
    const cs=Math.cos(turn),sn=Math.sin(turn),shift=(rnd()-.5)*.22;
    const ledges=[[-.06,.86],[.24,1.025],[.36,1.017],[.37,.983],[.60,.976],[.637,.997],[.655,.928],[.82,.89],[.94,.79],[1,.66]];
    function at(row,i){
      const [level,rad]=ledges[row],[a,b]=p[i];
      const lean=level*(shift+.025*Math.sin(phase+b*3));
      const s=rad*(1+.037*Math.sin(2.8*a+2*b+phase)*Math.sin(level*Math.PI));
      const xx=width*(a*s+lean),zz=depth*(b*s-level*.045);
      const y=base+(h-base)*level+(planeX*a+planeZ*b)*h*(.46+.54*Math.min(1,level+.15));
      return v(x+xx*cs-zz*sn,y,z+xx*sn+zz*cs);
    }
    const cuts=[0,1,2,1,3,5,3,2,6];
    for(let row=0;row<ledges.length-1;row++){
      for(let i=0;i<sides;i++){
        const k=(i+1)%sides,[a,b]=p[i];
        const patch=.5+.5*Math.sin(a*2.1-b*2.65+phase);
        const shade=pigments[cuts[row]].clone().lerp(coolStone,Math.max(0,.67*(.7-.63*a)*patch*(1-row*.065)));
        // A wedge of pale sandstone thins out behind the rose-coloured face.
        if(row===5)shade.lerp(warmCut,.75*Math.max(0,1.15-1.3*a));
        shade.multiplyScalar(.955+.05*rnd());
        batch.quad(at(row,i),at(row+1,i),at(row+1,k),at(row,k),shade);
      }
    }
    const cap=ledges.length-1;
    const mid=v(x+shift*width*cs,h+.017*h,z+shift*width*sn);
    for(let i=0;i<sides;i++){
      const next=(i+1)%sides,edge=at(cap,i),ne=at(cap,next);
      const shade=pigments[6].clone().lerp(pigments[5],.28+.16*p[i][1]);
      batch.tri(edge,mid,ne,shade);
      batch.tri(at(0,next),v(x,base-.11,z),at(0,i),pigments[0]);
    }
  }
  function surfLine(batch,cx,cz,rx,rz,start,arc,turn,width,tone){
    const samples=27,c=Math.cos(turn),s=Math.sin(turn);
    let previous;
    for(let i=0;i<=samples;i++){
      const f=i/samples,a=start+arc*f;
      const w=width*Math.sin(Math.PI*f)**.67;
      const pulse=1+.026*Math.sin(3*a+.6)+.018*Math.cos(5*a);
      function pt(rad){
        const x=(rx*pulse+rad)*Math.cos(a),z=(rz*pulse+rad)*Math.sin(a);
        return v(cx+x*c-z*s,.027+.0014*Math.sin(a*2),cz+x*s+z*c);
      }
      const pair=[pt(-w),pt(w)];
      if(previous)batch.quad(previous[0],pair[0],pair[1],previous[1],tone);
      previous=pair;
    }
  }
  function buffer(){
    const position=[],indices=[],colors=[];
    function vertex(p,c){position.push(p.x,p.y,p.z);colors.push(c.r,c.g,c.b);}
    return {
      tri(a,b,c,col){const i=position.length/3;[a,b,c].forEach(p=>vertex(p,col));indices.push(i,i+1,i+2);},
      quad(a,b,c,d,col){const i=position.length/3;[a,b,c,d].forEach(p=>vertex(p,col));indices.push(i,i+1,i+2,i,i+2,i+3);},
      emit(group,name){
        if(!indices.length)return;
        const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(position,3));
        g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setIndex(indices);g.computeVertexNormals();
        const item=new T.Mesh(g,ink);item.name=name;item.castShadow=item.receiveShadow=true;group.add(item);
      }
    };
  }
  function reedTuft(batch,anchor,seed){
    const rnd=generator(seed),stemRadius=.008;
    for(let i=0;i<9;i++){
      const a=i*2.39+rnd()*.48,d=.11+.13*rnd(),height=.24+.27*rnd();
      const base=anchor.clone().add(v(.075*Math.cos(a),0,.072*Math.sin(a)));
      const axis=v(Math.cos(a),0,Math.sin(a)),cross=v(-axis.z,0,axis.x);
      const side=.011+.011*rnd();
      const center=f=>base.clone().addScaledVector(axis,d*f**1.7).add(v(.052*f*f,height*f*(1-.14*f),-.018*f));
      let previous;
      for(let j=0;j<=7;j++){
        const f=j/7,w=Math.max(.0008,side*Math.sin(Math.PI*f**.78));
        const pt=center(f),left=pt.clone().addScaledVector(cross,-w),right=pt.clone().addScaledVector(cross,w);
        const rib=pt.clone().addScaledVector(axis,.29*w);
        const shade=leafTone.clone().lerp(stemTone,.24+.42*f);
        if(previous){batch.quad(previous[0],left,rib,previous[1],shade);batch.quad(previous[1],rib,right,previous[2],shade.clone().multiplyScalar(1.06));}
        previous=[left,rib,right];
      }
      if(i%3===0){
        const tip=center(1),foot=center(.66),dir=tip.clone().sub(foot).normalize(),ring=[];
        for(let j=0;j<6;j++)ring.push(tip.clone().addScaledVector(axis,stemRadius*1.8*Math.cos(j*TAU/6)).addScaledVector(cross,stemRadius*1.5*Math.sin(j*TAU/6)));
        const apex=tip.clone().addScaledVector(dir,.079),bottom=tip.clone().addScaledVector(dir,-.049);
        for(let j=0;j<6;j++){const k=(j+1)%6;batch.tri(ring[j],ring[k],apex,seedTone);batch.tri(ring[k],ring[j],bottom,seedTone);}
      }
    }
  }
  function add(group){
    // The long south-west inlet is deliberately left open for the river and ferry.
    const coves=[
      {a:.20,w:1.14,h:1.07,d:.25,seed:178,reed:true},
      {a:1.12,w:.91,h:.71,d:.51,seed:333,reed:false},
      {a:2.64,w:1.23,h:.88,d:.22,seed:617,reed:true},
      {a:3.37,w:.72,h:.62,d:.53,seed:284,reed:false},
      {a:4.44,w:.99,h:1.13,d:.13,seed:565,reed:true},
      {a:5.26,w:.78,h:.67,d:.42,seed:721,reed:false}
    ];
    const reeds=buffer();
    for(const {a,w,h,d,seed,reed} of coves){
      const point=land.coast(a),next=land.coast(a+.002),prev=land.coast(a-.002);
      const tangent=next.sub(prev).normalize(),seaward=v(tangent.z,0,-tangent.x);
      const orientation=new T.Group();
      orientation.position.copy(point);orientation.position.y=land.oceanFloor(point.x,point.z);
      orientation.rotation.y=Math.atan2(seaward.x,seaward.z);group.add(orientation);
      const survey=land.nearRiver(point.x,point.z);
      if(survey.distance<survey.width*2.35)continue;
      const rock=buffer(),wash=buffer(),rnd=generator(seed);
      const placements=[
        [-.07*w,d-.03,.55*w,.49*w,h,.17],
        [-.53*w,d+.22,.40*w,.31*w,.63*h,-.22],
        [.38*w,d+.40,.34*w,.24*w,.38*h,.09],
        [-.76*w,d+.58,.215*w,.16*w,.24*h,-.35]
      ];
      if(seed%2)placements.push([.89*w,d+.57,.29*w,.19*w,.32*h,-.47]);
      for(const [x,z,rx,rz,rise,slant] of placements){
        stone(rock,x,z,rx,rz,rise,slant+rnd()*.24,seed+Math.floor(rnd()*157));
      }
      for(let j=1;j<placements.length;j++){
        const [x,z,rx,rz,,slant]=placements[j];
        surfLine(wash,x,z,rx*1.14,rz*1.26,.16+rnd()*.30,2.43+rnd()*.58,slant,.015+.008*rnd(),foamTones[(seed+j)%3]);
        if(j===2)surfLine(wash,x+.025,z+.018,rx*1.38,rz*1.66,.36,1.79,slant,.009,foamTones[0]);
      }
      rock.emit(orientation,'Bedded coastal outcrop');wash.emit(orientation,'Broken foam around the rock feet');
      if(reed){
        for(let j=0;j<3;j++){
          const p=land.coast(a+[-.041,.0,.067][j],.951+.014*(j%2));
          const at=land.ground(p.x,p.z);
          if(at.y>land.SEA+.26&&land.nearRiver(p.x,p.z).distance>1.38)reedTuft(reeds,at,seed+j*11);
        }
      }
    }
    reeds.emit(group,'Wind-combed shoreline reeds');
  }
  return {add};
})();
