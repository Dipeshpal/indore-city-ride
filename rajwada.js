// Original street elevations. Survey viewpoints and limits are in RAJWADA.md.
export function rajwada({block, ring, face, sign, place}) {
  const wood = 0x593526, dark = 0x35201d, plaster = 0xf2d6a0;
  const brass = 0xc78c4a, ledge = 0xe3c188, stone = 0x857468;
  const glass = 0x415564, iron = 0x322f31;
  function panel(a,b,c,d,color) {
    face(a,b,c,color);
    face(a,c,d,color);
  }
  function trim(x,y,z,w,h,r,color,sides=6) {
    const p = (i, inset) => {
      const a = i * 2 * Math.PI / sides;
      return [x+(w-inset)*Math.cos(a),y+(h-inset)*Math.sin(a),z];
    };
    for(let i=0;i<sides;i++)
      panel(p(i,0),p(i+1,0),p(i+1,r),p(i,r),color);
  }
  function awning(width, height, a, b) {
    for(let i=0;i<16;i++) {
      const u=(i/16-.5)*width, v=u+width/16, color=i%2?a:b;
      panel([u,height,.31],[v,height,.31],[v,height-.28,1.51],[u,height-.28,1.51],color);
      panel([u,height-.28,1.51],[v,height-.28,1.51],[v,height-.44,1.51],[u,height-.44,1.51],color);
    }
  }
  // Gopal Mandir Road, south elevation. Stone plinth and projecting teak bays.
  place(-39,-3.8,Math.PI,()=>{
    block(0,-1.5,44,3,0,9.65,plaster);
    block(0,.09,44,.28,0,1.18,stone);
    for(const y of [1.15,4.15,7.13,9.62]){
      block(0,.33,44,.74,y,.19,y===1.15?stone:wood);
      block(0,.41,44,.83,y+.19,.07,ledge);
      if(y>2)for(let i=-65;i<=65;i++)
        block(i/3,.36,.11,.63,y-.14,.14,wood);
    }
    for(let i=-9;i<=9;i++){
      const x=i*2.3;
      for(const y of [1.4,4.4,7.4]){
        const h=y>7?2.08:2.68;
        block(x-1.08,.16,.16,.35,y,h,wood);
        block(x,.13,2.3,.31,y+h-.21,.22,wood);
        for(const side of [-1,1]){
          const corner=x+side;
          const point=t=>[corner-side*.55*(1-Math.cos(t)),y+h-.76+.58*Math.sin(t),.32];
          for(let k=0;k<6;k++)
            face([corner,y+h-.18,.32],point(k*Math.PI/12),point((k+1)*Math.PI/12),wood);
        }
        if(y<2){
          const w=i===-4?1.76:1.13;
          block(x,.055,w,.12,y,2.04,dark);
          for(const d of [-1,1])for(const dy of [.08,1.03])
            block(x+d*w*.24,.13,w*.43,.06,y+dy,.87,wood);
          block(x,.08,w,.1,y+2.07,.34,iron);
        }else{
          block(x,.05,1.24,.15,y+.1,1.49,wood);
          block(x,.14,1.09,.05,y+.16,1.34,glass);
          for(let j=-3;j<=3;j++)
            block(x+j*.139,.2,j?.027:.072,.055,y+.16,1.34,dark);
        }
      }
    }
    for(let i=0;i<6;i++)block(-9.2,.37+(5-i)*.19,2.48,.21,0,.22*(i+1),stone);
  });
  // Opposite palace boundary, with two-tone masonry and slit vents.
  block(-41,-15.2,58,2,0,8.2,plaster);
  block(-41,-14.2,58,.16,0,3.25,0x776b61);
  for(const y of [4.6,8.2])block(-41,-14.1,58,.36,y,.18,ledge);
  for(let x=-68;x<-13;x+=4){
    block(x,-14.06,.56,.31,3.81,.56,ledge);
    block(x,-13.89,.32,.08,3.91,.32,dark);
  }
  for(const z of [-11.3,-4.92]){
    for(let i=0;i<54;i++)block(-67+i,z,1,.22,0,.13,i%2?0xffffff:0x151515);
    for(let x=-64;x<-15;x+=12){
      const base=z<-8?-12.1:-4.57;
      ring(x,base,.04,.086,[[0,1.8],[.31,1.8],[.46,1],[3.45,.62],[3.85,3.2],[3.94,3.2],[3.98,0]],wood,10);
      ring(x,base,3.69,.2,[[0,0],[.14,1.1],[.18,1.1]],0xffdf99,10);
    }
  }

  // East side of the square. Keep the existing shop volumes and lower signs.
  const east = Math.PI/2;
  place(95.8,-69.5,east,()=>{
    block(0,.87,4.25,.17,3.76,8.92,glass);
    for(let j=0;j<3;j++){
      block(0,.99,4.28,.12,3.76+j*3,.21,0xc5c2b8);
      block(0,.99,.055,.13,3.76+j*3,3,0xe7ddd2);
    }
    for(const side of [-1,1])block(side*2,.97,.29,.23,3.68,9.1,0xb48573);
    block(0,1,4.35,1.15,12.79,.21,wood);
    block(0,1.08,3.48,.18,11.7,.75,0xe1dbd6);
    panel([.92,11.7,1.19],[1.72,11.7,1.19],[-.66,8.04,1.19],[-1.53,8.04,1.19],0xe1dbd6);
  });
  sign("AASRA",94.53,7.64,-69.5,east,3.72,.97,0x735b5a);
  sign("FASHION STREET",95.16,3.2,-69.5,east,4.37,1,0x947143);
  place(95.8,-74.6,east,()=>awning(5.65,2.94,0xb8a38a,0xc9b79a));
  place(95.8,-80.5,east,()=>awning(5.84,2.95,0xbc4941,0xddd1c1));
  // Cables obscure the first word; reproduce only the readable lettering.
  sign("ज्वेलर्स & कलेक्शन",95.19,3.2,-65.1,east,4.25,1.02,0xb08243);
  place(95.8,-65.1,east,()=>{
    awning(3.97,2.48,0xa54439,0xe4dcc1);
    for(let i=-8;i<=8;i++){
      block(i*.21,.37,.03,.055,.48,.91,iron);
      if(i%2===0)trim(i*.21,1.04,.41,.1,.13,.018,brass,10);
    }
    block(0,.37,3.45,.08,1.37,.06,iron);
  });
  // The rose-coloured building south of the thali board has circular openings.
  place(96.8,-41.6,east,()=>{
    for(let i=0;i<3;i++){
      const y=5.22+3.1*i;
      block(0,.88,4.65,.22,y-1.55,3.09,0xd49683);
      for(let j=0;j<28;j++){
        const pt=t=>[1.29*Math.cos(t),y+1.29*Math.sin(t),1.01];
        face([0,y,1.01],pt(j*Math.PI/14),pt((j+1)*Math.PI/14),dark);
      }
      trim(0,y,1.04,1.39,1.39,.1,0xf0c6a4,28);
      for(let k=-5;k<=5;k++)
        block(k*.19,1.06,.045,.05,y-Math.sqrt(1.29**2-(k*.19)**2),Math.sqrt(1.29**2-(k*.19)**2)-.42,ledge);
      block(0,1.08,2.46,.07,y-.45,.07,iron);
    }
  });
  // North side, above the cold drinks and textile counters.
  place(60,-104,0,()=>{
    for(let i=0;i<3;i++){
      const y=8.28+i*3.1;
      block(0,.82,7.6,.15,y-1.5,3,0xd9bc99);
      block(0,.94,7.65,.3,y+1.43,.14,wood);
      for(const x of [-1.73,1.73]){
        block(x,.95,1.81,.2,y-.83,1.56,glass);
        block(x,1.09,.06,.06,y-.83,1.56,plaster);
        block(x,1.09,1.81,.06,y+.28,.06,plaster);
      }
      trim(-1.73,y,1.12,1.67,1.62,.16,wood);
      trim(-1.73,y,1.13,1.47,1.43,.08,0xffedcc);
      for(let k=-4;k<=4;k++)block(1.73+k*.25,1.16,.09,.09,y-1.22,.49,0x436557);
      block(1.73,1.16,2.35,.2,y-.74,.1,plaster);
    }
  });
  place(67.3,-104,0,()=>{
    awning(6.11,2.78,0xd35d49,0xf3dfb7);
    for(let k=-2;k<=2;k++)
      block(k*1.39,.83,.38,.67,3.73,12.46,k%2?0xae7760:0xcab49c);
  });
  sign("Indo Thai",67.3,8.2,-102.78,0,6.18,1.27,0x2a5884);
  // Bakshi Gali west frontage, looking southwest from the MG Marg junction.
  const angle=-Math.PI/2-Math.atan2(19,30.8);
  for(const [x,z,w,label,c,board] of [
    [115.1,-97.5,6,"वैभव श्री",0xdfd7c9,0x9b493c],
    [118,-92.8,5,"नवीन होजरी",0x9d8869,0x39687b],
    [120.4,-88.9,4,"शॉल ही शॉल",0x988875,0x44312a],
  ]){
    place(x,z,angle,()=>{
      block(0,-1.75,w,3.5,0,11.75,c);
      block(0,.08,w-.35,.23,.16,2.7,0x958574);
      for(let k=0;k<17;k++)block(0,.21,w-.35,.035,.28+k*.15,.025,0x564d44);
      for(const y of [4.43,7.63]){
        for(const side of [-1,1]){
          block(side*w*.23,.12,w*.33,.29,y,1.86,glass);
          block(side*w*.23,.28,.09,.09,y,1.86,iron);
          block(side*w*.23,.29,w*.41,.71,y+1.86,.11,stone);
        }
      }
      block(0,.11,w,.53,11.71,.16,brass);
    });
    sign(label,x-.37*Math.sin(angle),3.28,z+.37*Math.cos(angle),angle,w-.15,1.13,board);
  }
}
