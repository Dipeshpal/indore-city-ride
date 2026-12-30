// Decorative repairs on mapped streets. Keep them in the asphalt batch and
// use an independent seed so loading them never changes the rest of the city.
export function roadwork(segments, quad, face) {
  let seed = 927;
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const repairs = new Map();
  const cell = (x,z) => Math.floor(x/24)*100 + Math.floor(z/24);
  for (const {x,z,a,d,l,width} of segments) {
    if (l < 14 || width < 4 || Math.hypot(x-40,z+45) > 440) continue;
    const dx = a/l, dz = d/l;
    for (let t = Math.min(l*.45,10+random()*11); t < l-4; t += 24+random()*27) {
      const X = x+dx*t, Z = z+dz*t;
      const radius = Math.hypot(X-40,Z+45);
      if (radius>440 || (radius>95 && Math.sin(X*7+Z*23) < .35)) continue;
      const side = random()<.5 ? -1 : 1;
      const pt = (u,w,h) => [X+dx*u-dz*w,h,Z+dz*u+dx*w];
      const rect = (u,w,r,s,h,c) =>
        quad(pt(u-r,w-s,h),pt(u-r,w+s,h),pt(u+r,w+s,h),pt(u+r,w-s,h),c);
      // Recessed slots along the kerb, away from the riding line.
      const edge = side*(width/2-.4);
      rect(0,edge,.51,.24,.038,0x64615e);
      for (let j=-4;j<=4;j++) rect(j*.1,edge,.029,.19,.041,0x262627);
      const offset = -side*width*.18;
      const lid = random()<.46;
      if (lid) {
        // Cast-iron cover, setting ring and raised ribs.
        for (const [r,h,c] of [[.55,.037,0x676463],[.45,.04,0x242529],[.39,.043,0x565252]]) {
          const rim = i => pt(Math.sin(i*Math.PI/10)*r,offset+Math.cos(i*Math.PI/10)*r,h);
          for (let i=0;i<20;i++) face(pt(0,offset,h),rim(i),rim(i+1),c);
        }
        for(let i=-3;i<=3;i++) rect(.09*i,offset,.014,Math.sqrt(.11-.0081*i*i),.046,0x383739);
      } else {
        const shade = random()<.5 ? 0x787779 : 0x858181;
        const center = pt((random()-.5)*.16,offset,.037);
        const rim = Array.from({length:16},(_,i)=>{
          const angle = i*Math.PI/8, r = .8+random()*.25;
          return pt(1.32*r*Math.sin(angle),offset+.73*r*Math.cos(angle),.037);
        });
        rim.forEach((p,i)=>face(center,p,rim[(i+1)%rim.length],shade));
      }
      const repair = {x:X-dz*offset,z:Z+dx*offset,r:lid ? .45 : .75};
      const cells = new Set();
      for (const i of [-2,2]) for (const j of [-2,2]) cells.add(cell(repair.x+i,repair.z+j));
      for (const key of cells) {
        if (!repairs.has(key)) repairs.set(key,[]);
        repairs.get(key).push(repair);
      }
      // Short irregular tar seams extending away from the repair.
      let u = lid ? .45 : 1.1, w = offset;
      for(let i=0;i<9;i++) {
        const next = u+.1+random()*.25, bend = w+(random()-.5)*.32;
        quad(pt(u,w-.022,.042),pt(u,w+.022,.042),pt(next,bend+.022,.042),pt(next,bend-.022,.042),0x484441);
        u=next; w=bend;
      }
    }
  }
  // Sample the two wheel contacts, then integrate a damped spring in small
  // steps to keep the rebound stable on slower phones.
  let lift=0, rate=0;
  return (x,z,yaw,speed,dt,enabled) => {
    if (!enabled) { lift=rate=0; return 0; }
    let target=0;
    if (Math.hypot(x-40,z+45)<445 && Math.abs(speed)>.1) {
      const sin=Math.sin(yaw), cos=Math.cos(yaw);
      for (const p of repairs.get(cell(x,z)) || []) {
        const a=x-p.x, b=z-p.z;
        if (a*a+b*b>4) continue;
        const along=Math.abs(a*sin-b*cos)-.62, across=a*cos+b*sin;
        target=Math.max(target,1-(along*along+across*across)/(p.r*p.r));
      }
    }
    target *= Math.min(.045, Math.abs(speed)*.009);
    for(let left=Math.min(dt,.1);left>0;left-=1/120) {
      const step=Math.min(left,1/120);
      rate+=((target-lift)*900-rate*32)*step;
      lift+=rate*step;
    }
    return lift;
  };
}
