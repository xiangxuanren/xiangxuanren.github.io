// The same tools follow the same working gestures as the illustrated edition.
const townCraft=(()=>{
  const T=THREE,{mesh,line,box,oval,blade}=solidResidents;
  const ink=['#496b86','#e2b966','#91b7a6','#d7987c'];
  function strand(p,color,points,r){return line(p,color,points,r);}
  function cord(p,c,kind,j){
    const pts=[];
    for(let i=0;i<=23;i++){
      const t=i/23,a=t*(kind==='bikt'?11:5)+j*Math.PI;
      pts.push([-.49+t*.99,.06*Math.sin(a)+.028*j,.06*Math.cos(a)+j*.03]);
    }
    return strand(p,c,pts,.008);
  }
  function station(key){
    const root=new T.Group(),pieces=[];let animate=()=>{};
    if(['pixelpilot','dualattention','sparsepp','bikt'].includes(key)){
      const two=['bikt','dualattention'].includes(key);
      pieces.push(cord(root,key==='dualattention'?'#476b99':'#e8c678',key,0));
      if(two)pieces.push(cord(root,'#d1a254',key,1));
      const spool=new T.Group();root.add(spool);
      for(const x of [-.045,.045])oval(spool,'#c39461',x,0,0,.018,.068,.068);
      oval(spool,'#e9c987',0,0,0,.047,.048,.048);
      animate=(f,c)=>{pieces.forEach((o,j)=>{o.scale.x=.63+.37*c.open;o.rotation.x=.26*Math.sin(2*Math.PI*f+j);});
        spool.position.set(-.49+.98*(.55+.44*Math.sin(f*tau)),.04,.012);spool.rotation.x=f*8;};
    }
    if(key==='occtrans'){
      strand(root,'#a3784c',[[.36,0,0],[.36,.40,0]],.012);
      const vane=new T.Group();root.add(vane);vane.position.set(.36,.38,0);
      blade(vane,'#da9665',[[-.07,0,0],[.04,.01,0],[.19,0,0]],[.009,.029,.053],.20);
      oval(vane,'#e7ba66',0,.017,0,.025,.025,.025);animate=(f)=>{vane.rotation.y=f*tau;};
    }
    if(key==='agentworld'){
      for(let j=0;j<3;j++){
        const flag=new T.Group();root.add(flag);flag.position.set(.15+j*.14,.01,-.035*j);
        strand(flag,'#aa8a5c',[[0,0,0],[0,.165,0]],.008);
        blade(flag,ink[(j+1)%4],[[0,.144,0],[.065,.155,.018],[.134,.141,0]],[.023,.028,.002],.30);pieces.push(flag);
      }
      animate=(f,c)=>pieces.forEach((e,j)=>{e.rotation.z=-.5*c.open;e.rotation.y=.5*Math.sin(f*tau-j*.41);});
    }
    if(key==='focusgs'){
      const arch=solidProps.circleGate(root,.32,0,0,.186,'#c49276');arch.rotation.y=.24;
      const stone=box(root,'#e2b665',.32,.335,.04,.052,.070,.068);
      animate=(f,c)=>{stone.position.y=.335+.12*(1-c.place);stone.rotation.z=(1-c.place)*.24;};
    }
    if(key==='veon'){
      const hinge=new T.Group();root.add(hinge);hinge.position.set(.16,.04,.025);
      for(let j=0;j<3;j++){
        const swatch=box(hinge,ink[(j+1)%4],0,0,0,.086,.21,.012);pieces.push(swatch);
      }
      oval(hinge,'#c09955',0,-.062,.023,.017,.017,.012);
      animate=(f,c)=>pieces.forEach((e,j)=>{e.rotation.z=(j-1)*(.14+.52*c.unroll);e.position.x=.059*(j-1)*c.unroll;e.position.z=.014*j;});
    }
    if(key==='vlaworld'){
      const dots=[];
      for(let j=0;j<7;j++)for(const side of [-1,1]){
        const a=j/6;dots.push(oval(root,side>0?'#dfb266':'#c9d8b6',-.33+a*.74,0,side*.10*Math.sin(a*Math.PI),.022,.013,.02));
      }
      animate=(f,c)=>dots.forEach((e,i)=>{e.scale.y=.010+.015*Math.max(0,Math.cos(f*tau-i*.48));});
    }
    if(key==='ship'||key==='untrack'){
      for(let j=0;j<2;j++){
        const pts=[];for(let i=0;i<=24;i++){const a=.29+i/24*Math.PI*1.7;pts.push([.41*Math.cos(a),0,.135*Math.sin(a)]);}
        pieces.push(strand(root,j?'#e9d28d':'#b0d4c9',pts,.009));
      }
      animate=(f)=>pieces.forEach((o,j)=>{const u=(f+j*.5)%1;o.scale.setScalar(.36+.81*u);o.position.x=.105*u;});
    }
    if(key==='cudam'){
      const seed=new T.Group();root.add(seed);
      oval(seed,'#cd8f44',0,0,0,.025,.019,.028);
      blade(seed,'#eac373',[[0,0,0],[.047,.004,.02],[.093,.032,.015]],[.01,.022,.002],.33);
      blade(seed,'#dfae5f',[[0,0,0],[-.03,.014,-.02],[-.072,.041,-.013]],[.01,.019,.002],.34);
      animate=(f,c)=>{seed.position.set(.45+.13*c.release,.48+.12*Math.sin(f*tau),.06);seed.rotation.y=f*tau;};
    }
    return {root,update(f){animate(f,residentRig.channels(f));}};
  }
  return {station};
})();
