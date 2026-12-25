const solidWorld=(()=>{
  const T=window.THREE,canvas=$('three-world');
  if(!T)return {ready:false};
  let renderer;
  try{renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'});}
  catch{return {ready:false};}
  renderer.outputColorSpace=T.SRGBColorSpace;renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(39,1,.12,300);
  const hemi=new T.HemisphereLight('#fff8e6','#b7a8bd',1.48),
    keyLight=new T.DirectionalLight('#fff0d4',1.88),bounce=new T.DirectionalLight('#cbe6ed',.58);
  keyLight.position.set(-9,17,8);bounce.position.set(8,6,-4);
  const warmPaper=new T.Color('#fff8e6'),eveningPaper=new T.Color('#cfcee9'),daySun=new T.Color('#fff0cf'),eveningSun=new T.Color('#ffdfbd'),reflectedTint=new T.Color();
  keyLight.castShadow=true;keyLight.shadow.mapSize.set(1536,1536);
  Object.assign(keyLight.shadow.camera,{left:-12,right:12,top:12,bottom:-12,near:1,far:46});keyLight.shadow.camera.updateProjectionMatrix();
  keyLight.shadow.bias=-.00020;keyLight.shadow.normalBias=.009;scene.add(hemi,keyLight,keyLight.target,bounce);
  const residents3D=new Map(),stations=new Map(),cast=new T.Group(),stage=new T.Group();
  scene.add(stage,cast);
  const land=panoramaLand,addresses3D=islandVillage.addresses,home=islandVillage.home;
  const v=(x,y,z)=>new T.Vector3(x,y,z),TAU=Math.PI*2;
  let ready=false,island,fishState=null,W=0,H=0,lastPaint=0,viewFrame=0,azimuth=.16,azimuthGoal=.16,bearing=0,focusMix=0,focusGoal=0,focusKey='';
  const views=['Harbour','Orchard','High town','West bank'],narrow=matchMedia('(max-width: 700px)'),desktop=matchMedia('(min-width: 920px)');
  const toward=v(0,0,1),right=v(1,0,0),up=v(0,1,0),aim=v(0,1.76,0),focusPoint=v(0,0,0),proj=v(0,0,0);
  const shadows=[],shadowMatrix=new T.Object3D();
  const tile=document.createElement('canvas');tile.width=tile.height=72;
  const ink=tile.getContext('2d'),gradient=ink.createRadialGradient(36,36,0,36,36,35);
  gradient.addColorStop(0,'rgba(71,52,67,.45)');gradient.addColorStop(.35,'rgba(75,53,63,.29)');gradient.addColorStop(1,'rgba(75,53,63,0)');ink.fillStyle=gradient;ink.fillRect(0,0,72,72);
  const contact=new T.InstancedMesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:new T.CanvasTexture(tile),transparent:true,depthWrite:false,side:T.DoubleSide}),people.length);
  contact.frustumCulled=false;contact.instanceMatrix.setUsage(T.DynamicDrawUsage);scene.add(contact);shadowMatrix.rotation.x=-Math.PI/2;
  const path=(a,b,f,loft=0)=>a.clone().lerp(b,f).addScaledVector(upAxis,4*f*(1-f)*loft);
  const upAxis=v(0,1,0),seaRoles=new Set(['ship','untrack','agentworld']),airRoles=new Set(['getok','pixelpilot','radar','sparsepp']);
  const destinations=[0,2,1];
  const signRoom=solidProps.portico(stage),seat=solidProps.bench(stage),plant=solidProps.poppy(stage),boat=solidProps.boat(stage);
  const endings=addresses.map(a=>solidProps.wishEnd(stage,a.symbol)),school=Array.from({length:16},()=>solidProps.fish(stage));
  const petal=solidResidents.blade(stage,'#df795b',[[-.85,.13,-.02],[-.4,0,.03],[.13,-.045,0],[.85,.19,-.04]],[.007,.24,.19,.001],.80);
  const watering=new T.Group();stage.add(watering);
  panoramaAir.sweep(watering,[[-.58,-.01,.02],[-.23,.10,.04],[.03,.19,-.03],[.31,.08,-.09],[.61,.01,0]],[.006,.22,.24,.16,.005],.82,['#fff0d4','#adc3cd','#dfd1c4'],.16);
  const drops=Array.from({length:9},()=>solidResidents.oval(stage,'#8fc7ca',0,0,0,.017,.056,.017));
  const star=solidResidents.oval(stage,'#ffcb69',0,0,0,.061,.070,.061),stones=Array.from({length:3},(_,i)=>solidResidents.oval(stage,['#dfb66e','#93b29a','#c38972'][i],0,0,0,.16,.06,.11));
  let trackRoom,trackSeat,trackDock,trackFlower;
  const contour=[];
  for(let i=0;i<52;i++){const p=land.coast(i/52*TAU,1.045);contour.push(v(p.x,land.SEA,p.z),v(p.x,land.height(p.x,p.z),p.z));}
  for(const key of Object.keys(addresses3D)){const p=home(key),s=addresses3D[key][3];contour.push(p.clone().add(v(-s*.58,s*.51,0)),p.clone().add(v(s*.58,-s*.22,0)));}
  function worldToScreen(position){proj.copy(position).project(camera);return [(proj.x+1)*width/2,(1-proj.y)*height/2,proj.z];}
  function attach(id,position){const [x,y]=worldToScreen(position),el=$(id);el.style.left=x+'px';el.style.top=y+'px';return [x,y];}
  function cameraPose(){
    const aspect=width/height,tilt=narrow.matches?.51:.345;
    toward.set(Math.sin(azimuth)*Math.cos(tilt),Math.sin(tilt),Math.cos(azimuth)*Math.cos(tilt));
    right.set(Math.cos(azimuth),0,-Math.sin(azimuth));up.crossVectors(toward,right).normalize();
    aim.set(0,2.16,0);
    let distance=0;
    const tan=Math.tan(camera.fov*Math.PI/360);
    for(const p of contour){
      proj.copy(p).sub(aim);
      distance=Math.max(distance,proj.dot(toward)+Math.max(Math.abs(proj.dot(right))/(tan*aspect*.950),Math.abs(proj.dot(up))/(tan*.903)));
    }
    if(focusMix>0&&residents3D.has(focusKey)&&desktop.matches){
      const resident=residents3D.get(focusKey),widthOf=addresses3D[focusKey][3],isLeft=document.body.classList.contains('dossier-left');
      const closeDist=7+widthOf*1.85;
      focusPoint.copy(resident.root.position).addScaledVector(right,(isLeft?-1:1)*tan*closeDist*aspect*.32);
      aim.lerp(focusPoint,focusMix);distance=T.MathUtils.lerp(distance,closeDist,focusMix);
    }
    camera.position.copy(aim).addScaledVector(toward,distance);
    camera.lookAt(aim);camera.updateMatrixWorld();
  }
  function resize(){
    if(W===width&&H===height)return;W=width;H=height;
    document.body.style.setProperty('--register-width',world.getBoundingClientRect().left+'px');
    renderer.setPixelRatio(Math.min(devicePixelRatio||1,W<640?1.5:1.65));renderer.setSize(W,H,false);
    camera.aspect=W/H;
    // A tall display needs a wider vertical lens to keep the same distance
    // from the harbour. Moving the camera out would wash out the island in fog.
    const halfAngle=Math.tan(39*Math.PI/360);
    camera.fov=2*Math.atan(halfAngle*Math.max(1,1.16/camera.aspect))*180/Math.PI;
    camera.updateProjectionMatrix();
    $('paper-stage').style.removeProperty('transform');
  }
  function sailView(delta){
    bearing=(bearing+delta+views.length)%views.length;azimuthGoal+=delta*TAU/views.length;
    $('bearing-name').textContent=views[bearing];$('bearing-name').setAttribute('aria-label','Current viewpoint. '+views[bearing]);
    steer();
  }
  function steer(){
    cancelAnimationFrame(viewFrame);viewFrame=0;
    const still=paused||media.matches;
    if(still){azimuth=azimuthGoal;focusMix=focusGoal;}
    if(ready)render();
    // The regular animation loop already eases the camera while town is live.
    // A modal pauses that loop, so it needs its own brief camera transition.
    if(!still&&$('profile').open&&!document.hidden&&(Math.abs(azimuthGoal-azimuth)>.001||Math.abs(focusGoal-focusMix)>.001))viewFrame=requestAnimationFrame(steer);
  }
  $('look-around').onclick=()=>sailView(1);$('look-back').onclick=()=>sailView(-1);
  $('view-dial').onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();sailView(e.key==='ArrowLeft'?-1:1);}};
  function surveyModel(k){
    const model=solidResidents.make(k);
    model.pose(residents.get(k)?.phase||0);
    const bounds=new T.Box3().setFromObject(model.root);
    model.foot=model.footY??bounds.min.y;
    model.localBox=bounds;model.root.name=k;return model;
  }
  function floorAt(key,x,z,time){
    if(key==='thinkloc')return addresses3D.thinkloc[1];
    if(key==='cudam')return addresses3D.cudam[1]-.06;
    if(seaRoles.has(key))return land.nearRiver(x,z).water+.033+.026*Math.sin(time*1.25+x);
    return land.height(x,z)+.034;
  }
  function passage(p){
    const porch=land.ground(-.26,.03).add(v(0,.08,0)),stone=home('sparseocc').add(v(.43,.16,0)),
      bridge=land.bridges[1].point.clone().add(v(0,.28,0)),pool=home('agentworld').add(v(-.51,.37,.13));
    const dest=island.docks[destinations[addressIndex]].clone().add(v(.12,.08,.14));
    const start=home('getok');start.x+=.40*Math.sin(t*.33);start.y+=.11*Math.sin(t*.72);start.z+=.32*Math.sin(t*.28);
    const low=pool.clone().add(v(.16,1.65,-.32)),high=dest.clone().add(v(1.03,.57,-.45));
    let whale=path(start,low,step(p,.44,.67),.48);
    if(p>=.72)whale=path(low,high,step(p,.72,.848),.78);
    if(p>=.89)whale=path(high,start,step(p,.89,.99),.53);
    const deck=whale.clone().addScaledVector(v(.092,.137,.021),addresses3D.getok[3]);
    let room=porch;
    for(const [from,to,a,b,lift] of [[porch,stone,.18,.29,.27],[stone,bridge,.29,.40,.18],[bridge,pool,.4,.52,.46],[pool,deck,.57,.69,.25],[deck,dest,.845,.885,.13]]){
      if(p>a)room=path(from,to,step(p,a,b),lift);
    }
    return {whale,room,dest,porch,stone,bridge,pool};
  }
  function begin(){resize();fishState=null;}
  function route(state){fishState=state;}
  function actorPose(a,p,journey,afternoon,petalLocation){
    const k=a.p.key,m=residents3D.get(k),size=addresses3D[k][3];let f=actorPhase(k,p,(t/(8.4+a.i%5*1.62)+a.phase)%1);
    if(k==='thinkloc')f=((t-(a.start??0))/5.6)%1;
    else if(a.start!=null){const u=(t-a.start)/5.6;if(u<1&&k!=='cudam')f=u;else a.start=null;}
    if(k==='untrack')f+=(.52-f)*afternoon.ride;
    m.pose(f);const [dx,dy,roll]=moveRole(k,f),base=home(k);
    let yaw=addresses3D[k][4],loc=base.clone();
    if(k==='getok'){loc.copy(journey.whale);yaw+=Math.sin(t*.37)*.23;}
    else if(airRoles.has(k)){
      loc.x+=dx*size;loc.y-=dy*size;loc.z+=.28*Math.sin(f*TAU);yaw+=Math.sin(f*TAU)*.29;
    }else{
      loc.x+=dx*size;
      if(k==='litefusion'){
        const lap=t*.17-.24;
        loc.x=base.x+.64*Math.sin(lap);loc.z=base.z+.31*(1-Math.cos(lap))-.18;
        yaw=-Math.atan2(.31*Math.sin(lap),.64*Math.cos(lap))-.09;
      }
      if(k==='ship'){loc.copy(land.riverAt(.797+.025*Math.sin(t*.27),.04));yaw+=.14*Math.sin(t*.41);}
      if(k==='untrack'){loc.copy(land.riverAt(.645+.044*Math.sin(t*.36),.16*Math.sin(f*TAU)));}
      loc.y=floorAt(k,loc.x,loc.z,t)-m.foot*size;
      if(k==='vlaworld')loc.y+=Math.max(0,-dy)*size*.79;
      if(k==='untrack'){loc.y-=.13*windowOf(f,.18,.4,.6,.85);loc.lerp(petalLocation.clone().add(v(0,.06-m.foot*size,0)),afternoon.ride);}
    }
    m.root.position.copy(loc);m.root.scale.setScalar(size);
    m.root.rotation.set(airRoles.has(k)?.065*Math.sin(f*TAU):0,yaw,airRoles.has(k)?-roll+.062*Math.sin(f*TAU):0);

    const tool=stations.get(k);if(tool){
      tool.root.position.copy(base);tool.root.position.y=airRoles.has(k)?base.y-.36*size:floorAt(k,base.x,base.z,t)+.012;
      tool.root.scale.setScalar(size*.86);tool.root.rotation.y=yaw;tool.update(f);
    }
    if(!airRoles.has(k)&&!seaRoles.has(k)){
      const sy=floorAt(k,loc.x,loc.z,t)+.007;
      shadowMatrix.position.set(loc.x,sy,loc.z);
      shadowMatrix.scale.set(size*.87,size*.43,1);shadowMatrix.updateMatrix();contact.setMatrixAt(shadows.length,shadowMatrix.matrix);shadows.push(k);
    }
  }
  function hitTargets(){
    for(const [k,m] of residents3D){
      const a=residents.get(k),b=m.localBox,root=m.root;root.updateWorldMatrix(true,false);
      let left=Infinity,top=Infinity,bottom=-Infinity,rightEdge=-Infinity;
      for(const x of [b.min.x,b.max.x])for(const y of [b.min.y,b.max.y])for(const z of [b.min.z,b.max.z]){
        const corner=proj.set(x,y,z).applyMatrix4(root.matrixWorld).project(camera),px=(corner.x+1)*width/2,py=(1-corner.y)*height/2;
        left=Math.min(left,px);rightEdge=Math.max(rightEdge,px);top=Math.min(top,py);bottom=Math.max(bottom,py);
      }
      const cx=(left+rightEdge)/2,cy=(top+bottom)/2,w=Math.max(16,(rightEdge-left)*.82),h=Math.max(16,(bottom-top)*.82);
      Object.assign(a.el.style,{width:w+'px',height:h+'px',transform:'translate3d('+(cx-w/2)+'px,'+(cy-h/2)+'px,0)',zIndex:String(Math.max(1,Math.round(4000-camera.position.distanceTo(root.position)*20)))});
    }
  }
  function riverStory(a){
    const s=a.time,bank=land.riverAt(.804,-1.60),flower=home('occgen').add(v(-.44,.49,.31));
    bank.y=land.height(bank.x,bank.z)+.021;
    const boarding=land.riverAt(.65),petalAt=land.riverAt(.65+.156*step(s,20,28),-.66*step(s,20,28));petalAt.y+=.048;
    seat.root.position.copy(bank);seat.root.rotation.y=-.63;seat.root.scale.setScalar(.48);
    trackSeat=bank;
    plant.root.position.copy(flower);plant.root.scale.setScalar(.48);
    const opening=windowOf(s,6.9,10.75,38,44);
    plant.petals.forEach((e,i)=>{e.rotation.x=-.89+1.11*opening;e.visible=i!==2||s<11.5||s>40;});
    const sail=windowOf(s,10.6,12,37.5,41),unfold=step(s,11.4,17.8);
    petal.visible=sail>.02;if(petal.visible){petal.position.copy(s<18?path(flower,boarding,unfold,1.5):petalAt);petal.scale.setScalar((.24+.33*unfold)*sail);petal.rotation.z=.08*Math.sin(s*1.4);}
    const rain=windowOf(s,.3,1.6,9.8,12.7),tilt=windowOf(s,6.5,7.8,9.9,11.2);
    const tip=home('cudam').addScaledVector(v(.36,.46,.076),addresses3D.cudam[3]),to=flower.clone().add(v(.21,1.41,.04)),cloud=path(tip,to,step(s,1.4,7.1),.75);
    watering.position.copy(cloud);watering.visible=rain>.01;watering.scale.setScalar(.68*rain);watering.rotation.z=.28*tilt;
    drops.forEach((d,i)=>{d.visible=tilt>.025;if(d.visible){const tt=(s*1.16+i*.231)%1;d.position.copy(path(cloud,flower,tt));d.position.x+=.09*Math.sin(i);}});
    star.visible=s>18&&s<25.5;
    if(star.visible)star.position.copy(path(home('radar'),bank.clone().add(v(.42,.74,0)),step(s,18.8,25),.58));
    seat.globe.material=solidResidents.mat(s>23&&s<39?'#ffce63':'#deb789');
    return petalAt;
  }
  function ferryStory(j){
    school.forEach(f=>f.root.visible=false);
    const from=island.boat.clone(),active=fishState?.pilot,sec=fishState?.elapsed||0,guide=active?home(active):from;
    from.y=land.nearRiver(from.x,from.z).water+.068;
    let pos=from;const dest=j.whale.clone().addScaledVector(v(.329,.026,.116),addresses3D.getok[3]);
    const transit=step(sec,3.3,9.3);
    const outbound=guide.clone().sub(from),toWhale=dest.clone().sub(guide),toPort=from.clone().sub(dest);
    let heading=-.63,heel=0;
    if(active){
      if(sec<3.3){pos=path(from,guide,step(sec,.1,2.65),.49);heading=-Math.atan2(outbound.z,outbound.x);}
      else if(sec<9.3){pos=path(guide,dest,transit,1.48);heading=-Math.atan2(toWhale.z,toWhale.x);heel=.12*Math.sin(transit*Math.PI);}
      else{
        const back=step(sec,9.7,14.4);pos=path(dest,from,back,1.04);pos.x+=.74*Math.sin(Math.PI*back);
        const h=-Math.atan2(toPort.z,toPort.x);heading=h+Math.atan2(Math.sin(-.63-h),Math.cos(-.63-h))*step(back,.80,1);
      }
    }
    boat.root.position.copy(pos);boat.root.scale.setScalar(.47);
    boat.root.rotation.set(.045*Math.sin(t*1.7),heading,heel+.05*Math.sin(t*1.21));
    boat.sail.scale.y=active?Math.max(.07,step(sec,2.4,3.4)):.93;
    let n=0;
    function swim(pos,id,beat,yaw){
      const fish=school[n++];if(!fish)return;
      fish.root.visible=true;fish.root.position.copy(pos);fish.root.scale.setScalar(.21);
      fish.root.rotation.set(.09*Math.sin(beat),yaw,.09*Math.cos(beat));
      fish.tail.rotation.y=.48*Math.sin(beat*2.3);fish.body.material=solidResidents.mat(id==='litefusion'?'#f2b642':'#8ec9cb');
    }
    if(active&&sec<9.3)for(let i=1;i<=4;i++){
      const q=transit-i*.059;if(q>0)swim(path(guide,dest,q,1.48).add(v(0,.034*Math.sin(i+t),0)),active,t+i,-Math.atan2(toWhale.z,toWhale.x));
    }
    for(const id of fishState?.arrivals||[])for(let i=0;i<4;i++){
      const a=t*.33-i*.23+(id==='litefusion'?0:Math.PI),radius=addresses3D.getok[3]*.57+.13*i;
      const spot=j.whale.clone().add(v(radius*Math.cos(a),-.17+.23*Math.sin(a*2+.18*i),1.03*Math.sin(a)));
      if(id===active&&sec>=9.3&&sec<12.9)spot.lerp(path(guide,dest,1-(i+1)*.059,1.48),1-step(sec,9.3,12.9));
      swim(spot,id,t+i,-Math.atan2(1.03*Math.cos(a),-radius*Math.sin(a)));
    }
    trackDock=from;
  }
  function draw(p,g,a){
    if(!ready)return;
    const now=performance.now(),dt=lastPaint?Math.min(.10,(now-lastPaint)/1000):.017;lastPaint=now;
    const gain=paused||media.matches?1:1-Math.exp(-dt*5.2);
    azimuth+=(azimuthGoal-azimuth)*gain;focusMix+=(focusGoal-focusMix)*gain;
    const j=passage(p),petalAt=riverStory(a);
    shadows.length=0;
    for(const resident of residents.values())actorPose(resident,p,j,a,petalAt);
    contact.count=shadows.length;contact.instanceMatrix.needsUpdate=true;
    signRoom.position.copy(j.room);signRoom.scale.setScalar(.63);signRoom.rotation.y=-.38+.16*Math.sin(p*TAU);trackRoom=townDay.automaticWish&&p<1?j.porch:j.room;
    const landing=step(p,.865,1);
    endings.forEach((e,i)=>{e.visible=landing>.015&&i===addressIndex;if(e.visible){e.position.copy(j.dest).add(v(.42,0,.28));e.scale.setScalar(.59*landing);}});
    stones.forEach((s,i)=>{const a=j.stone.clone().add(v((i-1)*.25,0,.30+i*.1));a.y=land.height(a.x,a.z)+.039;
      if(p>=.16&&p<.445)a.copy(path(j.porch,j.stone,.25+i*.19,.17));s.position.copy(a);});
    ferryStory(j);cameraPose();hitTargets();
    let [x,y]=attach('addresses',trackRoom);$('addresses').style.setProperty('--door-x',x+'px');$('addresses').style.setProperty('--right-space',width-x+'px');$('addresses').style.top=(y+3)+'px';
    attach('river-seat',trackSeat);attach('ferry-dock',trackDock);
    const sky=window.elsewhereSkyLight,night=Number(world.style.getPropertyValue('--concert-dusk'))||0;
    hemi.color.copy(warmPaper).lerp(eveningPaper,night);hemi.intensity=1.48-night*.30;
    keyLight.color.copy(daySun).lerp(eveningSun,night);
    bounce.color.set('#b9d8ee');if(sky)bounce.color.lerp(reflectedTint.set(sky.color),sky.amount*.55);
    keyLight.intensity=1.93-night*.31;bounce.intensity=.65+(sky?.amount||0)*.55;
    island.update(t,night);renderer.render(scene,camera);
  }
  // The dossier camera turns around the same sculpture seen in town.
  let viewer,portraitScene,portraitCam,inspected=null,turn=0,rot=0,raf=0,last=0,phase=0,portraitTime=0;
  const holder=$('model-portrait'),turnButton=$('turn-resident');
  turnButton.onclick=()=>{turn+=Math.PI/2;if(paused||media.matches){rot=turn;paintPortrait(performance.now());}};
  function paintPortrait(now){
    cancelAnimationFrame(raf);raf=0;if(!$('profile').open||!inspected)return;
    const w=holder.clientWidth,ht=holder.clientHeight;if(!w||!ht)return;
    const dt=last&&!document.hidden?Math.min((now-last)/1000,.3):0;last=now;
    if(!paused){portraitTime+=dt;phase=(phase+dt*inspected.tempo)%1;}
    rot+=(turn-rot)*(1-Math.exp(-dt*7.5));
    const aspect=w/ht,size=Math.max(.32,inspected.aspect*.61,inspected.span*.56/aspect);
    Object.assign(portraitCam,{left:-size*aspect,right:size*aspect,top:size,bottom:-size});portraitCam.updateProjectionMatrix();
    if(viewer.domElement.width!==Math.floor(w*viewer.getPixelRatio())||viewer.domElement.height!==Math.floor(ht*viewer.getPixelRatio()))viewer.setSize(w,ht,false);
    // A slow three-quarter turn shows the far side while the work stays in view.
    const reveal=paused?0:.36*Math.sin(portraitTime*.40)*Math.min(1,portraitTime/1.5);
    inspected.model.root.rotation.y=rot+reveal;inspected.model.pose(phase);
    viewer.render(portraitScene,portraitCam);
    if(!paused&&!document.hidden)raf=requestAnimationFrame(paintPortrait);
  }
  function refreshPortrait(){
    last=0;if($('profile').open&&inspected)paintPortrait(performance.now());
  }
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)refreshPortrait();});
  media.addEventListener('change',()=>requestAnimationFrame(refreshPortrait));
  const portraits=new Map();
  function inspect(key,from){
    if(!viewer){
      try{viewer=new T.WebGLRenderer({canvas:holder,alpha:true,antialias:true});}catch{return;}
      viewer.setPixelRatio(Math.min(devicePixelRatio||1,1.6));viewer.outputColorSpace=T.SRGBColorSpace;
      portraitScene=new T.Scene();portraitCam=new T.OrthographicCamera(-1,1,1,-1,.01,10);
      portraitCam.position.set(.15,.76,2.55);portraitCam.lookAt(0,0,0);
      portraitScene.add(new T.HemisphereLight(0xfffaf0,0xf2d4bd,1.65));
      const spot=new T.DirectionalLight(0xfff2d9,2);spot.position.set(-2,3,4);portraitScene.add(spot);
      const rim=new T.DirectionalLight(0xe3efff,.9);rim.position.set(2,2,-2);portraitScene.add(rim);
      new ResizeObserver(()=>{if($('profile').open)paintPortrait(performance.now());}).observe(holder);
    }
    document.body.classList.toggle('dossier-left',worldToScreen(residents3D.get(key).root.position)[0]>width*.65);
    focusKey=key;focusGoal=1;steer();
    if(inspected)portraitScene.remove(inspected.model.root);
    if(!portraits.has(key)){
      const model=surveyModel(key),framing=new T.Group(),work=portraitWork.make(key,model.foot);
      const local=new T.Group();local.add(model.root,work.root);framing.add(local);
      work.update(.35);
      const bounds=new T.Box3().setFromObject(local),extent=bounds.getSize(new T.Vector3());
      local.position.sub(bounds.getCenter(new T.Vector3()));
      portraits.set(key,{model:{root:framing,pose(f){model.pose(f);work.update(f);}},
        tempo:1/(6.5+residents.get(key).i%4*.73),aspect:extent.y+extent.z*.19,span:Math.hypot(extent.x,extent.z)});
    }
    inspected=portraits.get(key);portraitScene.add(inspected.model.root);
    $('portrait').classList.add('has-solid');holder.hidden=turnButton.hidden=false;
    rot=turn=key==='getok'?-.32:-.26;last=0;phase=.035;portraitTime=0;
    paintPortrait(performance.now());
    if(!paused&&!media.matches&&from){
      const b=holder.getBoundingClientRect(),scale=Math.min(.9,Math.max(.16,from.width/b.width));
      const x=from.left+from.width/2-b.left-b.width/2,y=from.top+from.height/2-b.top-b.height/2;
      holder.animate([{transform:'translate('+x+'px,'+y+'px) scale('+scale+')'},{transform:'none'}],{duration:560,easing:'cubic-bezier(.18,.74,.22,1)'});
    }
  }
  $('profile').addEventListener('close',()=>{cancelAnimationFrame(raf);raf=0;focusGoal=0;steer();});

  let pending=true;
  function fallback(){
    pending=false;
    ready=false;canvas.hidden=true;world.classList.remove('solid-view','panoramic');
    $('portrait').classList.remove('has-solid');holder.hidden=turnButton.hidden=$('view-dial').hidden=true;
    for(const id of ['ferry-dock','river-seat']){const el=$(id);el.style.removeProperty('left');el.style.removeProperty('top');}sizeCast();
  }
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();fallback();});
  const loader=new T.TextureLoader();
  async function initialize(){
    // A stalled texture request must not maroon visitors in the sky.
    const textures=Promise.all([loader.loadAsync(art['whale-paint']),loader.loadAsync(art['paper-grain']),porchSculpture.prepare(loader,art['porch-finish'])]);
    let timer;
    const stalled=new Promise((_,reject)=>{
      timer=setTimeout(()=>reject(new Error('The 3D textures took too long.')),9000);
    });
    const [hull,grain]=await Promise.race([textures,stalled]).finally(()=>clearTimeout(timer));
    hull.colorSpace=T.SRGBColorSpace;solidResidents.setPaint(hull,grain);
    // Yield to the browser between batches, including on Safari.
    const breathe = () => window.scheduler?.yield?.() ?? new Promise(resolve=>setTimeout(resolve,0));
    await breathe();
    island=await islandVillage.create(scene,grain,breathe);
    await breathe();
    for(const key of Object.keys(addresses3D)){
      await breathe();
      const m=surveyModel(key);residents3D.set(key,m);cast.add(m.root);
      const craft=townCraft.station(key);if(craft.root.children.length){stations.set(key,craft);stage.add(craft.root);}
    }
    await breathe();
    if(!pending)return;
    pending=false;ready=true;canvas.hidden=$('view-dial').hidden=false;world.classList.add('solid-view','panoramic');render();
  }
  const firstFrame=initialize().catch(e=>{console.warn('The painted edition is active.',e);fallback();});
  return {firstFrame,get pending(){return pending;},get ready(){return ready;},draw,begin,route,inspect};
})();
