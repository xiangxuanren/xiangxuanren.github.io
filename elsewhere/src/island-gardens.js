// Low planted rows and the cape's larger folded leaves share a single mesh.
// The wind weight is zero at every root and only the free tip of a leaf bends.
const islandGardens=(()=>{
  const T=THREE,TAU=Math.PI*2;
  const palette={
    jade:'#358e75',leaf:'#669c69',mint:'#9bbd7d',tea:'#496f64',gold:'#efbc4f',
    straw:'#e7c873',wheat:'#d39847',honey:'#a97641',coral:'#e96547',orange:'#eb8947',
    poppy:'#d6493c',mulberry:'#793e63',iris:'#746eac',violet:'#9687bf',
    lilac:'#bb9ac3',petal:'#f7c98f',cream:'#f8daa1',sedge:'#749b79'
  };
  const ink=Object.fromEntries(Object.entries(palette).map(([n,c])=>[n,new T.Color(c)]));
  function build(scene,clock){
    const points=[],tones=[],indices=[],wind=[];
    function vertex(x,y,z,c,w=0){
      points.push(x,y,z);tones.push(c.r,c.g,c.b);wind.push(w);
      return wind.length-1;
    }
    function quad(a,b,c,d){indices.push(a,b,d,b,c,d);}
    // One fluted blade, folded about its midrib. The transition through depth is
    // visible even from its narrow edge: leaf tips twist rather than face a camera.
    function blade(x,y,z,angle,length,width,lean,colors,twist){
      const a=ink[colors[0]],b=ink[colors[1]],base=wind.length,steps=5;
      const tint=new T.Color();
      for(let j=0;j<=steps;j++){
        const t=j/steps,bend=t*t,spin=angle+t*twist;
        const dx=Math.cos(spin),dz=Math.sin(spin);
        const breadth=width*(Math.sin(Math.PI*t**.91)**.74+.022);
        const offset=length*(.07*t+lean*bend),rise=length*(t-.21*lean*t**3);
        for(let i=-1;i<=1;i++){
          const ridge=i===0?breadth*.36:0;
          tint.copy(a).lerp(b,.18+.66*t+.13*i);
          vertex(x+dx*(offset+ridge)-dz*i*breadth,y+rise-i*breadth*.11,
                 z+dz*(offset+ridge)+dx*i*breadth,tint,bend*length);
        }
        if(j)for(let i=0;i<2;i++){const k=base+j*3+i;quad(k-3,k-2,k+1,k);}
      }
    }
    function stalk(x,y,z,dx,dz,h,size){
      const base=wind.length;
      for(let j=0;j<2;j++)for(let k=0;k<3;k++){
        const a=k/3*TAU,r=size*(1-j*.5);
        vertex(x+j*dx+Math.cos(a)*r,y+h*j,z+j*dz+Math.sin(a)*r,ink.sedge,j*h*.65);
      }
      for(let j=0;j<3;j++)quad(base+j,base+(j+1)%3,base+3+(j+1)%3,base+3+j);
    }
    // Four cupped poppy petals, with a deep throat and light reaching their rim.
    function flower(x,y,z,h,angle,open,tint){
      const dx=h*.22*Math.cos(angle),dz=h*.22*Math.sin(angle),rad=h*open;
      stalk(x,y,z,dx,dz,h,.007);
      const cx=x+dx,cz=z+dz,cy=y+h-.026;
      for(let k=0;k<4;k++){
        const mid=angle+k*TAU/4,base=wind.length;
        for(let j=0;j<=2;j++)for(let i=0;i<4;i++){
          const t=j/2,q=i/3-.5,a=mid+q*(1.27+.67*t),side=Math.abs(q)*2;
          const reach=rad*(.13+.89*t)*(1-.17*side*side);
          const py=cy+rad*(.11+.51*t+.21*t*t+side*.19*t);
          const c=j===0?ink.mulberry:j===1?ink[tint[0]]:ink[tint[1]];
          vertex(cx+Math.cos(a)*reach,py,cz+Math.sin(a)*reach,c,h*(.65+.09*t));
          if(j&&i){const b=base+j*4+i;quad(b-5,b-4,b,b-1);}
        }
      }
      const m=vertex(cx,cy+rad*.2,cz,ink.honey,h*.65);
      for(let i=0;i<=6;i++){
        const a=i/6*TAU;
        vertex(cx+.19*rad*Math.cos(a),cy+.15*rad,cz+.19*rad*Math.sin(a),ink.mulberry,h*.65);
        if(i)indices.push(m,m+i,m+i+1);
      }
    }
    function ear(x,y,z,h,angle,kind){
      const dx=Math.cos(angle)*h*.17,dz=Math.sin(angle)*h*.17;
      stalk(x,y,z,dx*.72,dz*.72,h*.78,.0055);
      const base=wind.length,slender=kind==='flax',n=slender?4:7,sides=5;
      for(let j=0;j<=n;j++){
        const t=j/n,rad=h*(slender?.105:.12)*(Math.sin(Math.PI*t)**.65+.018)*(slender?1:(j%2?.78:1.12));
        for(let i=0;i<sides;i++){
          const a=i*TAU/sides+j*.27;
          const c=slender?(i%3===0?ink.gold:ink.straw):(j>=n-2?ink.lilac:i%3===0?ink.violet:ink.iris);
          vertex(x+dx*(.68+.32*t)+rad*Math.cos(a),y+h*(.65+.38*t),
                 z+dz*(.68+.32*t)+rad*Math.sin(a),c,h*(.55+t*.34));
          if(j){const k=base+j*sides+i,k2=base+j*sides+(i+1)%sides;quad(k-sides,k2-sides,k2,k);}
        }
      }
    }
    function clump(x,z,kind,scale,seed){
      const y=panoramaLand.height(x,z)+.024;
      const r=(i)=>{const v=Math.sin(i*127.1+seed*283.3)*43758.5453;return v-Math.floor(v);};
      const a=r(1)*TAU;
      for(let i=0;i<3;i++){
        const dir=a+2.39*i;
        blade(x,y,z,dir,(.14+.065*r(i+2))*scale,.024*scale,.60+.5*r(i+8),
          kind==='flax'?['wheat','straw']:['tea','mint'],(r(i+10)-.5)*.75);
      }
      for(let i=0;i<(kind==='poppy'?2:3);i++){
        const dir=a+2.40*i,h=(.20+r(i+19)*.115)*scale;
        const sx=x+.025*scale*Math.cos(dir),sz=z+.025*scale*Math.sin(dir);
        if(kind==='poppy')flower(sx,y,sz,h,dir,.26+.080*r(i+62),i?['coral','orange']:['poppy','coral']);
        else ear(sx,y,sz,h,dir,kind);
      }
    }
    function cape(x,z,angle,scale,themes){
      const y=panoramaLand.height(x,z)+.014;
      for(let j=0;j<5;j++){
        const spread=(j-2)*.60,a=angle+spread;
        const h=(.32+.28*(1-Math.abs(j-2)/3))*scale;
        blade(x+.032*j*Math.cos(a),y,z+.032*j*Math.sin(a),a,h,.15*scale,
              .55+.40*Math.abs(j-2),themes[j%themes.length],-.38+.22*j);
      }
    }
    return {
      clump,
      finish(){
        // Small, repeated native plants gather into a few legible stands.
        // Along the exposed capes, broad coastal flax folds into a paper fan.
        const patches=[
          [-6.04,1.87,.75,.32,.03,'flax'],[-5.44,3.53,.67,.23,-.17,'poppy'],
          [5.47,3.25,.80,.31,-.43,'salvia'],[-.62,-4.83,.68,.22,.19,'salvia'],
          [-1.32,4.64,.69,.22,.32,'flax'],[5.53,-3.20,.55,.22,1.02,'poppy']
        ];
        for(let k=0;k<patches.length;k++){
          const [cx,cz,rx,rz,turn,kind]=patches[k];
          for(let j=0;j<19;j++){
            const theta=j*2.39996,r=Math.sqrt((j+.36)/19);
            const lx=rx*r*Math.cos(theta),lz=rz*r*Math.sin(theta);
            const x=cx+lx*Math.cos(turn)-lz*Math.sin(turn),z=cz+lx*Math.sin(turn)+lz*Math.cos(turn);
            if(panoramaLand.inside(x,z)>.962)continue;
            clump(x,z,kind,(.52+.22*Math.cos(j*1.34)**2)*(1-.19*r),81*k+j+927);
          }
        }
        // Irises and rushes occupy short, moist reaches above the waterline.
        for(const [from,to,bank] of [[.105,.16,-1],[.304,.34,1],[.46,.53,1],[.603,.660,-1],[.83,.876,1]]){
          for(let j=0;j<18;j++){
            const s=from+(to-from)*j/17,pt=panoramaLand.riverAt(s,bank*(1.03+.09*Math.sin(j*2.30)));
            const y=panoramaLand.height(pt.x,pt.z);
            if(y<pt.y-.055||panoramaLand.inside(pt.x,pt.z)>.985)continue;
            for(let n=0;n<4;n++){
              const a=j*1.7+n*2.38;
              blade(pt.x,y,pt.z,a,.15+.10*Math.cos(a*.57)**2,.016,.55+.29*Math.sin(a),
                    n===2?['jade','straw']:['tea','mint'],.12*Math.cos(a));
            }
          }
        }
        for(const [x,z,a,s,t] of [
          [-5.54,3.50,.91,1.03,[['coral','petal'],['wheat','gold'],['leaf','mint']]],
          [-5.83,3.46,1.28,.74,[['jade','mint'],['orange','gold']]],
          [2.16,4.72,.65,.93,[['jade','mint'],['coral','orange'],['gold','petal']]],
          [2.44,4.63,.86,.64,[['coral','gold'],['wheat','straw']]],
          [6.88,-.26,-.21,.78,[['iris','lilac'],['jade','mint'],['wheat','gold']]],
          [-.40,-4.81,-1.68,.92,[['jade','mint'],['iris','lilac'],['wheat','straw']]],
          [-6.72,-1.91,-2.74,.68,[['gold','cream'],['coral','orange']]]
        ]){
          if(panoramaLand.inside(x,z)<.988)cape(x,z,a,s,t);
        }
        const mesh=panoramaLand.surface(scene,points,indices,tones,{roughness:.90});
        mesh.name='Poppy cups, flax capes, meadow salvia and wheat heads';
        mesh.castShadow=false;
        mesh.geometry.setAttribute('windWeight',new T.Float32BufferAttribute(wind,1));
        if(clock){
          mesh.material.onBeforeCompile=sh=>{
            sh.uniforms.gardenHour=clock;
            sh.vertexShader='attribute float windWeight;uniform float gardenHour;\n'+sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
              float wind=sin(gardenHour*.78+position.x*.69+position.z*.42)
                        +.44*sin(gardenHour*1.16+position.z*1.32);
              transformed.x+=windWeight*.067*wind;
              transformed.z+=windWeight*.033*cos(gardenHour*.66+position.x*.94);`);
          };
        }
      }
    };
  }
  return {build};
})();
