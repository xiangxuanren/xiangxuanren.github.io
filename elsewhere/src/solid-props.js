// The set is built in world metres. Illustration coordinates mark the original
// residents' addresses. They are projected onto horizontal terraces in the scene.
const solidProps = (() => {
  const T=THREE,{mesh,mat,oval,box,line,house,blade}=solidResidents;
  const c={blue:'#294eab',sea:'#4899a9',mint:'#8dbda5',sun:'#f0b644',orange:'#df8054',pink:'#eeb0a1',cream:'#f5dfa4',grass:'#b7cd9b',wood:'#936e55',ivory:'#fff0c9'};
  function group(p){const n=new T.Group();p.add(n);return n;}
  function circleGate(p,x,y,z,s,color) {
    const shape=new T.Shape();shape.moveTo(-1,0);shape.lineTo(-1,.62);
    shape.absarc(0,.62,1,Math.PI,0,true);shape.lineTo(1,0);shape.lineTo(.59,0);
    shape.lineTo(.59,.62);shape.absarc(0,.62,.59,0,Math.PI,false);shape.lineTo(-.59,0);shape.closePath();
    const geo=new T.ExtrudeGeometry(shape,{depth:.37,steps:1,bevelEnabled:true,bevelSegments:2,bevelSize:.024,bevelThickness:.024,curveSegments:16});
    const gate=mesh(p,geo,color,x,y,z);gate.scale.setScalar(s);return gate;
  }
  function tree(p,u,seed=0,tall=false){
    const tr=group(p); const bark='#936941';
    line(tr,bark,[[0,0,0],[-.03*u,.43*u,.01*u],[.06*u,.82*u,0]],.045*u);
    if(tall) {
      for(let j=0;j<3;j++) {
        const crown=oval(tr,['#699d8b','#79ab8f','#a2ba83'][j],.016*u,(.62+j*.2)*u,0,(.20-j*.038)*u,.30*u,(.17-j*.03)*u);
        crown.rotation.z=.045*(j-1);
      }
    } else {
      for(let j=0;j<6;j++){
        const ang=j*2.4+seed,r=(.19+(j%2)*.065)*u,x=Math.cos(ang)*r,z=Math.sin(ang)*r,y=(.58+.06*j)*u;
        line(tr,bark,[[0,.32*u,0],[x*.55,y*.77,z*.55],[x,y,z]],.017*u);
        const leaf=oval(tr,[c.mint,'#83a57b','#b8c97e'][j%3],x,y,z,.18*u,.235*u,.135*u);
        leaf.rotation.z=-.34*Math.cos(ang);
        if(j%2) oval(tr,c.sun,x+.037*u,y-.135*u,z+.093*u,.068*u,.081*u,.065*u);
      }
    }
    return tr;
  }
  function poppy(p){
    const root=group(p), petals=[];
    line(root,'#638767',[[-.16,-.94,0],[-.18,-.64,0],[-.08,-.35,.02],[0,0,0]],.037);
    oval(root,'#7faa7d',-.28,-.55,0,.19,.06,.08).rotation.z=.48;
    for(let j=0;j<6;j++){const h=group(root);h.rotation.y=j*Math.PI/3;
      const pet=blade(h,j%2?'#ec8c68':'#d76752',[[0,0,0],[0,.18,.105],[0,.34,.26],[0,.40,.43]],[.027,.16,.2,.045],.24);
      petals.push(pet);
    }
    oval(root,'#ad7344',0,.039,0,.10,.083,.1);return {root,petals};
  }
  function boat(p){
    const root=group(p);
    const cross=new T.Shape();cross.moveTo(-.98,.18);cross.quadraticCurveTo(0,-.21,1,.18);cross.lineTo(.66,-.23);cross.quadraticCurveTo(0,-.42,-.64,-.23);cross.closePath();
    mesh(root,new T.ExtrudeGeometry(cross,{depth:.44,bevelEnabled:true,bevelSize:.06,bevelThickness:.05,bevelSegments:2,curveSegments:12}), '#c88453',0,0,-.22);
    line(root,c.wood,[[.03,0,0],[.03,1.04,0]],.032);
    const sh=new T.Shape();sh.moveTo(0,0);sh.lineTo(-.74,-.11);sh.quadraticCurveTo(-.46,.22,0,.76);sh.closePath();
    const sail=mesh(root,new T.ExtrudeGeometry(sh,{depth:.035,bevelEnabled:false}),c.cream,0,.26,0);
    return {root,sail};
  }
  function fish(p){
    const root=group(p);const body=oval(root,c.sun,0,0,0,.63,.30,.23);
    const tail=blade(root,c.orange,[[-.42,0,0],[-.65,.006,0],[-.85,.08,0]],[.07,.12,.26],.3);
    for(const z of [-.155,.155])oval(root,'#37475c',.39,.053,z,.045,.046,.035);
    return {root,body,tail};
  }
  function bench(p){
    const root=group(p);
    for(const x of [-.65,.65])for(const z of [-.12,.18])box(root,c.wood,x,.22,z,.09,.44,.09);
    for(let j=0;j<3;j++)box(root,'#cc9b68',0,.46,-.18+j*.15,1.65,.076,.12);
    for(const x of [-.66,.66])box(root,c.wood,x,.66,-.21,.08,.73,.09);
    for(let j=0;j<2;j++)box(root,'#d9af73',0,.78+j*.17,-.21,1.65,.12,.085);
    line(root,'#59777d',[[.96,0,-.16],[.96,1.57,-.16],[.83,1.68,-.16],[.68,1.57,-.16]],.031);
    const globe=oval(root,'#f1bb62',.68,1.38,-.16,.10,.17,.1);return {root,globe};
  }
  function portico(p){
    const root=group(p);house(root,0,0,0,1.37,c.orange);box(root,'#486982',0,-.06,.02,1.40,.13,1.15);
    // Treads lift each visitor off the path and into the warm doorway.
    box(root,'#ba956b',0,-.035,.65,.56,.1,.20);box(root,'#e4c188',0,.024,.55,.48,.1,.19);
    return root;
  }
  function wishEnd(p,kind){
    const root=group(p);
    if(kind==='fruit') root.add(tree(root,1.25,.2));
    if(kind==='book'){
      box(root,'#b7855c',0,.18,0,1.1,.14,.49);
      for(let i=0;i<6;i++)box(root,[c.sea,c.blue,c.orange,c.sun][i%4],(i-2.5)*.125,.49,0,.102,.48+.08*Math.sin(i),.32).rotation.z=(i-2)*.04;
    }
    if(kind==='moon'){
      const m=new T.Shape();m.moveTo(.32,.46);m.bezierCurveTo(-.75,.57,-.74,-.73,.34,-.43);m.bezierCurveTo(-.14,-.35,-.20,.21,.32,.46);
      mesh(root,new T.ExtrudeGeometry(m,{depth:.2,bevelSize:.035,bevelThickness:.025,bevelSegments:2}),c.sun,0,.56,0);
      box(root,c.blue,0,.09,.09,1,.16,.54);
    }
    return root;
  }
  // Bake the stationary village into one vertex-coloured mesh. Animated objects
  // keep their own pivots, while trees and stones do not incur separate draws.
  function bake(root,local=false){
    root.updateWorldMatrix(true,true);
    const inverse=local?root.matrixWorld.clone().invert():new T.Matrix4(), transform=new T.Matrix4();
    const pos=[],norm=[],col=[],v=new T.Vector3(),n=new T.Vector3(),nm=new T.Matrix3();
    root.traverse(o=>{
      if(!o.isMesh)return;
      const g=o.geometry,a=g.attributes.position,b=g.attributes.normal,idx=g.index,paint=o.material.color;
      if(!a||!b||!paint)return;transform.multiplyMatrices(inverse,o.matrixWorld);nm.getNormalMatrix(transform);
      const len=idx?idx.count:a.count;
      for(let j=0;j<len;j++){
        const i=idx?idx.getX(j):j;
        v.fromBufferAttribute(a,i).applyMatrix4(transform);n.fromBufferAttribute(b,i).applyMatrix3(nm).normalize();
        pos.push(v.x,v.y,v.z);norm.push(n.x,n.y,n.z);
        const patina=.98+.024*Math.sin(v.x*.025+v.z*.014)+.009*Math.sin(v.y*.31+v.x*.18);
        col.push(paint.r*patina,paint.g*patina,paint.b*patina);
      }
    });
    const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('normal',new T.Float32BufferAttribute(norm,3));geo.setAttribute('color',new T.Float32BufferAttribute(col,3));
    const done=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,roughness:.94}));
    done.castShadow=done.receiveShadow=true;return done;
  }
  return {bake,circleGate,boat,fish,bench,poppy,portico,wishEnd,tree,c};
})();
