// Hand tools and small moving objects for the resident portraits.
// The sculptures face along X. Z points towards the illustrated front of each piece.
const portraitWork = (() => {
  const T = THREE, tau = 2 * Math.PI;
  const c = { lapis:'#2e559a', blue:'#4c91b9', water:'#65afad', mint:'#a3c9a1',
    pine:'#527e64', gold:'#ecad41', light:'#ffe5a3', brass:'#b28a51', ochre:'#c88c4b',
    clay:'#d68060', vermilion:'#d5503c', rose:'#df988b', violet:'#9c81ab',
    plum:'#735a81', paper:'#f8daaa', grout:'#956c5a', dark:'#374954' };
  const { mesh, box, line, mat } = solidResidents;
  const ball = new T.SphereGeometry(1,12,8);
  const stone = new T.DodecahedronGeometry(1,0);
  const mix = T.MathUtils.lerp;
  function smooth(a,b,f){return T.MathUtils.smoothstep(f,a,b);}
  function arc(f){return Math.sin(Math.PI*f);}
  function group(parent,x=0,y=0,z=0){
    const g=new T.Group();parent.add(g);g.position.set(x,y,z);return g;
  }
  function bead(parent,color,x,y,z,rx,ry,rz){
    const m=mesh(parent,ball,color,x,y,z);m.scale.set(rx,ry,rz);return m;
  }
  function pebble(parent,color,x,y,z,rx,ry,rz){
    const m=mesh(parent,stone,color,x,y,z);m.scale.set(rx,ry,rz);return m;
  }
  function panel(parent,color,shape,depth){
    const g=new T.ExtrudeGeometry(shape,{depth,bevelEnabled:true,bevelSize:.0016,
      bevelThickness:.0015,bevelSegments:1,curveSegments:8});
    const m=mesh(parent,g,color);m.position.z=-depth/2;return m;
  }
  function rim(parent,color,points,r=.004){return line(parent,color,points,r);}
  function leaf(parent,color,len,width){
    const s=new T.Shape();s.moveTo(0,0);
    s.quadraticCurveTo(len*.34,width,len,.018*len);
    s.quadraticCurveTo(len*.60,-width*.79,0,0);
    return panel(parent,color,s,.0055);
  }
  function pendant(parent,x,y,z,r){
    const g=group(parent,x,y,z),s=new T.Shape();
    for(let j=0;j<8;j++){
      const a=Math.PI/2+j*tau/8, d=j%2?.29*r:r;
      const px=d*Math.cos(a)*(j%2?1:.80), py=d*Math.sin(a);
      if(j)s.lineTo(px,py);else s.moveTo(px,py);
    }
    s.closePath();panel(g,c.gold,s,.011);
    bead(g,c.light,0,0,.009,.014,.014,.005);return g;
  }
  // The sky silk is one flowing silhouette, with a second face for the fold.
  function cloud(parent,x,y,z,scale){
    const g=group(parent,x,y,z);g.scale.setScalar(scale);
    const fold=new T.Shape();fold.moveTo(-.50,.03);
    fold.bezierCurveTo(-.33,.02,-.28,.24,-.12,.22);
    fold.bezierCurveTo(.05,.21,.06,-.02,.20,.05);
    fold.quadraticCurveTo(.30,.12,.48,.075);
    fold.bezierCurveTo(.27,.04,.27,-.13,.04,-.14);
    fold.bezierCurveTo(-.19,-.16,-.31,-.015,-.50,.03);
    panel(g,c.paper,fold,.105);
    const turn=new T.Shape();turn.moveTo(-.44,.029);turn.quadraticCurveTo(-.16,.13,-.012,-.023);
    turn.quadraticCurveTo(.12,-.138,.36,.060);
    turn.bezierCurveTo(.25,-.095,.094,-.18,-.07,-.12);
    turn.quadraticCurveTo(-.26,-.019,-.44,.029);
    const m=panel(g,c.violet,turn,.012);m.position.z=.053;
    rim(g,c.gold,[[-.43,.029,.063],[-.22,.048,.063],[-.04,-.042,.063],[.087,-.088,.063],[.33,.028,.063]],.008);
    return g;
  }
  function fish(parent,body,tailColor,x,y,z,scale){
    const g=group(parent,x,y,z);g.scale.setScalar(scale);
    bead(g,body,.008,0,0,.079,.039,.029);
    const sh=new T.Shape();sh.moveTo(-.045,0);sh.quadraticCurveTo(-.081,.032,-.116,.043);
    sh.quadraticCurveTo(-.097,0,-.115,-.038);sh.closePath();
    const tail=panel(g,tailColor,sh,.009);
    for(const sign of [-1,1])bead(g,c.dark,.056,.008,.018*sign,.006,.006,.004);
    return {root:g,tail};
  }
  function ripple(parent,x,y,z,width,depth,color){
    const p=[];
    for(let j=0;j<23;j++){
      const a=-.50+j/22*5.45;p.push([width*Math.cos(a),0,depth*Math.sin(a)]);
    }
    const g=group(parent,x,y,z);rim(g,color,p,.0045);return g;
  }
  function finder(g){
    const bed=cloud(g,-.535,.085,.015,.30);
    const star=pendant(g,-.57,.20,.022,.060);
    return f=>{
      const a=tau*f,found=smooth(.05,.52,f)*(1-smooth(.78,.98,f));
      bed.position.y=.085+.018*Math.sin(a);bed.rotation.z=.078*Math.sin(a);
      star.position.set(-.55-.035*Math.sin(a),bed.position.y+.076+.090*found,.025+.031*Math.cos(a));
      star.rotation.y=.60*Math.sin(a);star.rotation.z=-.34+.64*found;
    };
  }
  function room(g,foot){
    const h=group(g,.505,foot+.006,.107);h.rotation.y=-.39;
    box(h,c.lapis,0,.010,0,.227,.020,.20);
    box(h,c.paper,0,.023,0,.21,.009,.182);
    const walls=group(h,0,.028,0);
    box(walls,c.paper,0,.061,0,.157,.122,.134);
    const doorway=new T.Shape();doorway.moveTo(-.024,0);doorway.lineTo(.024,0);doorway.lineTo(.024,.053);
    doorway.absarc(0,.053,.024,0,Math.PI,false);doorway.closePath();
    const door=panel(walls,c.lapis,doorway,.002);door.position.z=.068;
    bead(walls,c.gold,.012,.035,.071,.0028,.0028,.002);
    for(const x of [-.079,.079])box(walls,c.water,x,.078,0,.004,.038,.031);
    const roof=group(h),hinges=[];
    for(const s of [-1,1]){
      const hinge=group(roof);hinges.push(hinge);
      box(hinge,s>0?c.clay:c.vermilion,s*.058,0,0,.116,.011,.179);
      for(const z of [-.050,0,.050])box(hinge,c.ochre,s*.058,.006,z,.115,.002,.003);
    }
    return f=>{
      const spread=.5-.5*Math.cos(f*tau);
      walls.scale.y=.16+.84*smooth(.04,.78,spread);
      const pitch=.10+.56*smooth(.20,.99,spread);
      roof.position.y=.028+.122*walls.scale.y+.096*Math.tan(pitch);
      hinges.forEach((part,i)=>part.rotation.z=(i?-1:1)*pitch);
    };
  }
  function harbour(g,foot){
    const stand=group(g,.38,foot+.012,.095);stand.scale.setScalar(1.14);
    pebble(stand,c.water,0,0,0,.046,.016,.044);
    rim(stand,c.brass,[[0,0,0],[.003,.279,0]],.007);
    const flag=group(stand,.002,.24,0);
    leaf(flag,c.vermilion,.135,.038).rotation.z=-.14;
    const pair=[fish(g,c.gold,c.clay,0,0,0,.93),fish(g,c.mint,c.blue,0,0,0,.76)];
    return f=>{
      const a=tau*f;flag.rotation.y=-.3+1.15*Math.sin(a);flag.rotation.z=.23*Math.cos(a);
      pair.forEach((p,i)=>{
        const q=a+i*.84;
        p.root.position.set(.44+.15*Math.sin(q),foot+.141+i*.108+.016*Math.sin(2*q),.10+.103*Math.cos(q));
        p.root.rotation.y=q;p.tail.rotation.y=.31*Math.sin(2*q);
      });
    };
  }
  function fork(g,foot){
    const y=foot+.006,p=group(g,-.11,y,.115);p.scale.set(1.09,1.15,1.65);
    const routes=[[[-.04,0,0],[-.19,.004,0],[-.33,.027,-.055],[-.49,.041,-.075]],
      [[-.19,.004,0],[-.31,.013,.098],[-.38,.007,.145]]];
    rim(p,c.gold,routes[0],.013);rim(p,c.mint,routes[1],.012);
    bead(p,c.water,-.39,.001,.146,.088,.010,.058);
    const cap=group(p,-.50,.040,-.073);cap.scale.setScalar(1.30);box(cap,c.paper,0,.032,0,.057,.058,.046);
    const top=new T.Shape();top.moveTo(-.041,0);top.lineTo(0,.032);top.lineTo(.041,0);top.closePath();
    const r=panel(cap,c.vermilion,top,.06);r.position.set(0,.060,-.027);
    const prints=Array.from({length:5},(_,i)=>bead(p,c.ochre,-.15-.066*i,.012+.007*i,-.015*i+(i%2?.016:0),.018,.004,.010));
    return f=>prints.forEach((m,i)=>{const s=.30+.70*(.5+.5*Math.cos(f*tau-i*.77))**2;m.scale.x=.018*s;m.scale.z=.010*s;});
  }
  function wind(g,foot){
    const bush=group(g,-.32,foot,.070),stems=[];bush.scale.setScalar(1.35);
    for(let i=0;i<3;i++){
      const stem=group(bush,-.050+i*.050,.002,(i-1)*.031),h=.20+(i%2)*.08;
      rim(stem,c.pine,[[0,0,0],[.014,h*.52,0],[.046,h,0]],.005);
      bead(stem,c.ochre,.049,h+.016,0,.015,.038,.012).rotation.z=-.36;
      const l=leaf(stem,i===1?c.pine:c.mint,.140,.036);l.position.set(.009,.07,0);l.rotation.z=1.22;if(i===1){
        const ribbon=leaf(stem,c.clay,.118,.022);ribbon.position.set(.049,h+.025,.002);ribbon.rotation.z=.19;
      }
      stems.push(stem);
    }
    return f=>stems.forEach((p,i)=>p.rotation.z=.19+.25*Math.sin(tau*f-i*.37));
  }
  function needle(g){
    const cushion=cloud(g,.535,-.006,-.026,.32);
    const eye=new T.Mesh(new T.TorusGeometry(.040,.005,6,20),mat(c.brass));
    cushion.add(eye);eye.scale.setScalar(3.1);eye.position.set(-.14,.11,.03);
    return f=>{const a=tau*f;cushion.position.x=.526+.028*Math.cos(a);
      cushion.position.y=-.012+.023*Math.sin(a);cushion.rotation.z=.075*Math.sin(a+.37);};
  }
  function bridge(g,foot){
    const b=group(g,-.307,foot-.004,.036);
    const posts=[-.286,.262];
    for(const x of posts)for(const z of [-.057,.057]){
      box(b,c.ochre,x,-.045,z,.022,.12,.024);
      bead(b,c.gold,x,.019,z,.017,.014,.017);
    }
    for(const z of [-.058,.058])rim(b,z>0?c.blue:c.gold,[[posts[0],.011,z],[-.12,-.009,z],[.09,-.011,z],[posts[1],.011,z]],.008);
    const boards=Array.from({length:7},(_,i)=>{
      const u=i/6,p=group(b,posts[0]+(posts[1]-posts[0])*u,.007-.019*arc(u),0);
      box(p,i%3?c.paper:c.clay,0,.003,0,.065,.012,.13);return p;
    });
    return f=>boards.forEach((p,i)=>p.rotation.x=.63*(.5+.5*Math.cos(f*tau-i*.56))**5);
  }
  function tides(g,foot){
    const buoy=group(g,.56,foot+.033,-.018);
    bead(buoy,c.clay,0,0,0,.052,.048,.047);
    rim(buoy,c.brass,[[0,.020,0],[0,.135,0]],.0055);
    const silk=leaf(buoy,c.mint,.080,.023);silk.position.y=.127;
    const waves=[ripple(g,-.040,foot+.033,.012,.42,.136,c.blue),ripple(g,-.072,foot+.018,-.005,.48,.165,c.mint)];
    return f=>{const a=tau*f;buoy.rotation.z=.135*Math.sin(a+.75);buoy.position.y=foot+.032+.016*Math.sin(a);
      silk.rotation.y=.59*Math.cos(a);waves.forEach((r,i)=>{r.position.x=-.055+.023*Math.sin(a+i);r.scale.z=.91+.09*Math.cos(a+i);});};
  }
  function swimmer(g,foot){
    const swimmer=fish(g,c.gold,c.vermilion,0,0,0,.81);
    const ring=ripple(g,.40,foot-.030,.050,.16,.052,c.water);
    return f=>{const a=tau*f;swimmer.root.position.set(.385+.15*Math.sin(a),foot+.015+.080*(.5+.5*Math.cos(a)),.075+.106*Math.cos(a));
      swimmer.root.rotation.set(0,a,-.22*Math.sin(a));swimmer.tail.rotation.y=.42*Math.sin(3*a);
      ring.scale.setScalar(.72+.26*(.5+.5*Math.sin(a)));};
  }
  // Tapered voussoirs leave a real gap for the wedge the resident is setting.
  function arch(g,x,y,z,scale){
    const a=group(g,x,y,z);a.scale.setScalar(scale);
    const radius=.109,outer=.156,spring=.092;
    const blocks=[];
    for(const s of [-1,1]){
      box(a,c.grout,s*.132,spring*.46,0,.045,spring,.069);
      box(a,c.paper,s*.132,.018,0,.073,.034,.087);
    }
    for(let i=0;i<7;i++){
      const lo=Math.PI*i/7+.016,hi=Math.PI*(i+1)/7-.016,shape=new T.Shape();
      for(let j=0;j<=3;j++){
        const t=mix(lo,hi,j/3),x=outer*Math.cos(t),y=outer*Math.sin(t);
        if(j)shape.lineTo(x,y);else shape.moveTo(x,y);
      }
      for(let j=3;j>=0;j--){const t=mix(lo,hi,j/3);shape.lineTo(radius*Math.cos(t),radius*Math.sin(t));}
      shape.closePath();
      const block=panel(a,i===3?c.gold:[c.rose,c.clay,c.paper][i%3],shape,.076);
      block.position.set(0,spring,-.037);blocks.push(block);
    }
    return {a,wedge:blocks[3],spring};
  }
  function lantern(g,foot){
    const {a}=arch(g,.275,foot-.178,-.056,.93);a.rotation.y=.28;
    const gate=group(a,0,.065,.011);
    const marker=bead(gate,c.gold,0,.022,0,.020,.033,.014);
    const shade=mat(c.light).clone();shade.emissive.set('#efa73f');marker.material=shade;
    box(gate,c.brass,0,.055,0,.044,.012,.027);
    rim(gate,c.brass,[[.065,.075,0],[.032,.10,0],[0,.055,0]],.004);
    return f=>{const a=tau*f;gate.rotation.z=.047*Math.sin(a);shade.emissiveIntensity=.16+.84*(.5-.5*Math.cos(a));};
  }
  function masonry(g,foot){
    const {a,wedge,spring}=arch(g,.447,foot+.006,.088,1.10);a.rotation.y=-.28;
    return f=>{const fit=smooth(.14,.49,f)*(1-smooth(.73,.98,f));
      wedge.position.set(-.077*(1-fit),spring+.124*(1-fit),-.037+.028*(1-fit));
      wedge.rotation.z=.35*(1-fit);};
  }
  function braid(g,foot){
    const loom=group(g,0,foot+.049,.13),paths=[[],[]];
    for(let i=0;i<=20;i++)for(const s of [-1,1]){
      const u=i/20,a=2.5*tau*u, k=s>0?1:0;
      paths[k].push([mix(-.33,.36,u),.025*s*Math.sin(a),.022*s*Math.cos(a)]);
    }
    rim(loom,c.lapis,paths[0],.012);rim(loom,c.gold,paths[1],.012);
    const wheels=[];
    for(const x of [-.35,.38]){
      const w=group(loom,x,0,0);w.rotation.z=Math.PI/2;
      const core=mesh(w,new T.CylinderGeometry(.038,.038,.044,14),c.paper);
      for(const y of [-.024,.024]){const end=mesh(w,new T.CylinderGeometry(.051,.051,.009,14),c.brass);end.position.y=y;}
      rim(core,c.clay,[[0,.016,.041],[.024,.012,.034],[.038,.002,.009]],.006);wheels.push(w);
      box(loom,c.grout,x,-.031,-.018,.026,.051,.030);
    }
    return f=>{wheels.forEach(w=>w.rotation.x=tau*f);};
  }
  function stepping(g,foot){
    const shoal=group(g,.253,foot-.016,.132);
    bead(shoal,c.water,0,0,0,.384,.011,.071);
    const stones=Array.from({length:3},(_,i)=>{
      const m=pebble(shoal,[c.paper,c.ochre,c.mint][i],0,0,0,.08,.031,.056);
      m.rotation.y=.32+i*.75;return m;
    });
    return f=>stones.forEach((s,i)=>{
      const wave=.5-.5*Math.cos(tau*f),laid=smooth(i*.19,i*.19+.38,wave);
      const source=.17+.036*i,target=-.211+.198*i,lift=arc(laid);
      s.position.set(mix(source,target,laid),.024+.075*(1-laid)+.102*lift,.027*lift+(i-1)*.008);
      s.rotation.z=.28*(1-laid)-.20*lift;
    });
  }
  function scouts(g){
    const seeds=[];
    for(let i=0;i<3;i++){
      const s=group(g);seeds.push(s);
      bead(s,i===1?c.blue:c.ochre,0,0,0,.018,.014,.012);
      for(const sign of [-1,1]){
        const wing=leaf(s,i===1?c.mint:c.gold,.065,.021);wing.rotation.set(.27*sign,.26*sign,sign>0?.55:2.66);
      }
    }
    return f=>seeds.forEach((s,i)=>{
      const a=tau*f+i*2.1,r=i===1?.058:.036,dir=i===1?1:-1;
      s.position.set(.453+i*.043+r*Math.sin(a),.215+dir*.108*Math.sin(a-.68),.006+.069*Math.cos(a));s.rotation.y=a;
    });
  }
  function hem(g,foot){
    const patch=group(g,.04,foot+.004,.05);
    const top=new T.Shape();top.moveTo(-.25,.026);
    top.bezierCurveTo(-.13,-.128,.037,-.117,.306,-.003);top.lineTo(.30,-.070);
    top.bezierCurveTo(.011,-.186,-.172,-.190,-.25,-.04);top.closePath();
    panel(patch,c.water,top,.055);
    const stitch=rim(patch,c.vermilion,[[.238,.085,-.009],[.264,.046,.002],[.26,.009,.022],[.226,-.044,.048]],.005);
    const knots=[];
    for(let i=0;i<7;i++){
      const u=i/6,x=-.218+.47*u,y=-.015-.089*arc(u);
      const seam=rim(patch,i%2?c.gold:c.light,[[x,y,.047],[x+.017,y-.020,.052],[x+.026,y-.026,.040]],.006);
      knots.push(seam);
    }
    return f=>{const a=tau*f;patch.rotation.y=.10*Math.sin(a);stitch.rotation.z=.048*Math.sin(a);
      knots.forEach((m,i)=>m.position.y=.020*Math.max(0,Math.sin(a-i*.63))**3);};
  }
  function garden(g,foot){
    const bed=group(g,.468,foot+.004,.139);bed.scale.setScalar(1.12);
    bead(bed,c.ochre,0,-.001,0,.179,.023,.090);
    const buds=[];
    for(let i=0;i<3;i++){
      const b=group(bed,-.095+i*.09,0,(i%2)*.029);buds.push(b);
      rim(b,c.pine,[[0,0,0],[.003,.035,0],[-.009,.073,0]],.0045);
      const l=leaf(b,c.mint,.056,.017);l.position.y=.026;l.rotation.z=.59;
      bead(b,i===1?c.vermilion:c.gold,-.009,.077,0,.018,.028,.019).rotation.z=-.26;
    }
    const drops=Array.from({length:3},()=>bead(bed,c.blue,0,.10,0,.008,.015,.007));
    return f=>{const a=tau*f;buds.forEach((b,i)=>{b.scale.y=.60+.41*(.5-.5*Math.cos(a-i*.43));b.rotation.z=.08*Math.sin(a+i);});
      drops.forEach((d,i)=>{const u=(f+i/3)%1,s=arc(u);d.position.set(.027*i-.031,.29-.197*u*u,.015*i);d.scale.set(.008*s,.015*s,.007*s);});};
  }
  function colors(g,foot){
    const rack=group(g,.473,foot+.070,.075),swatches=[];
    rim(rack,c.brass,[[-.051,-.063,0],[0,-.003,-.026],[.061,-.063,0]],.006);
    const sh=new T.Shape();sh.moveTo(-.022,0);sh.lineTo(-.037,.138);sh.quadraticCurveTo(-.01,.163,.035,.147);sh.lineTo(.019,0);sh.closePath();
    for(const [j,color] of [c.lapis,c.water,c.gold,c.vermilion].entries()){
      const holder=group(rack,0,0,.006*j);swatches.push(holder);
      panel(holder,color,sh,.010);
      box(holder,c.paper,0,.030,.006,.039,.014,.002);
    }
    bead(rack,c.brass,0,.008,.037,.014,.014,.006);
    return f=>swatches.forEach((s,i)=>{s.rotation.z=(i-1.5)*(.23+.29*(.5-.5*Math.cos(tau*f)));});
  }
  // Nibble carries the moving cloud as part of its own articulated model.
  const jobs={thinkloc:()=>()=>{},getok:finder,litefusion:room,agentworld:harbour,vlaworld:fork,occtrans:wind,
    pixelpilot:needle,dualattention:bridge,ship:tides,untrack:swimmer,radar:lantern,
    focusgs:masonry,bikt:braid,sparseocc:stepping,cudam:scouts,sparsepp:hem,occgen:garden,veon:colors};
  function make(key,footY=-.23){
    const root=new T.Group();root.name=key+' at work';
    const update=jobs[key](root,footY);update(.45);return {root,update};
  }
  return {make};
})();
