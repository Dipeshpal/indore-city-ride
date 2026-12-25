import * as T from './node_modules/three/build/three.module.js'
// Static sculptures. Local +Z faces the street. Emit triangles into the city batch.
// Rounded figures in a frame of their own: ellipsoids, rods and garlands.
// Small or distant figures need fewer sides.
export function sculptor(face,sides=16){
 const sphere=new T.SphereGeometry(1,sides,Math.round(sides*.62)).toNonIndexed()
 const shaft=new T.CylinderGeometry(1,1,1,Math.round(sides*.75)).toNonIndexed()
 const axis=new T.Vector3(0,1,0)
 function model(x,y,z,angle,scale){
 const root=new T.Matrix4().makeRotationY(angle).scale(new T.Vector3(scale,scale,scale)).setPosition(x,y,z)
 function emit(g,c,p,size,rot){
 const m=new T.Matrix4().compose(p,rot,size).premultiply(root),v=g.attributes.position
 const pt=i=>new T.Vector3().fromBufferAttribute(v,i).applyMatrix4(m).toArray()
 for(let i=0;i<v.count;i+=3)face(pt(i),pt(i+1),pt(i+2),c)
 }
 function oval(c,x,y,z,w,h,d,a=0){emit(sphere,c,new T.Vector3(x,y,z),new T.Vector3(w,h,d),new T.Quaternion().setFromAxisAngle(new T.Vector3(0,0,1),a))}
 function rod(c,r,from,to){
 const a=new T.Vector3(...from),b=new T.Vector3(...to)
 emit(shaft,c,a.clone().lerp(b,.5),new T.Vector3(r,a.distanceTo(b),r),new T.Quaternion().setFromUnitVectors(axis,b.clone().sub(a).normalize()))
 }
 function garland(y,w,h,z){
 for(let i=0;i<=28;i++){
 const t=i/14-1
 oval(i%4===0?0xc14319:0xff9919,w*t,y-h*(1-t*t),z+.15*(1-t*t),.048,.047,.049)
 }
 }
 return {oval,rod,garland}
 }
 return model
}
export function monuments({face,block,ring,sign}){
 const stone=0xe9e1cd,shade=0xbeb8aa,ochre=0xdd8124,bronze=0x734329
 const model=sculptor(face)
 // Devi Ahilyabai Holkar, seated beneath the carved chhatri.
 const X=54,Z=-56
 block(X,Z,3.95,3.95,.32,.34,shade)
 block(X,Z,3.62,3.62,.66,.17,stone)
 for(let i=0;i<18;i++)block(X,Z,3.32-i*.052,3.32-i*.052,.83+i*.109,.113,stone)
 block(X,Z,2.97,2.97,2.8,.18,shade)
 block(X,Z,3.2,3.2,2.98,.15,stone)
 block(X,Z,2.12,2.12,3.13,.52,stone)
 sign('देवी अहिल्याबाई होलकर',55.58,1.49,Z,-Math.PI/2,2.38,.46,0x774f32)
 for(const s of [-1,1]){
 ring(X-.83,Z+s*.82,3.13,.092,[[0,1],[3.28,1],[3.31,0]],shade,12)
 }
 ring(X,Z,6.29,2.01,[[0,.99],[.11,1.02],[.27,.98],[.63,.81],[.91,.56],[1.12,.14],[1.28,.08],[1.64,0]],stone,48)
 const seated=model(X,3.66,Z,Math.PI/2,1.55)
 {
 const {oval,rod,garland}=seated
 oval(shade,0,.16,0,.62,.18,.47)
 oval(stone,0,.6,0,.355,.489,.25)
 oval(shade,0,1.106,-.05,.245,.328,.208)
 oval(stone,0,1.12,.088,.181,.245,.161)
 oval(stone,0,1.098,.248,.027,.052,.041)
 for(const s of [-1,1]){
 oval(stone,.325*s,.157,.265,.354,.17,.19,s*.25)
 oval(stone,.186*s,1.025,.079,.06,.296,.126,-s*.17)
 rod(stone,.111,[.244*s,.88,0],[.405*s,.49,.111])
 rod(stone,.091,[.405*s,.49,.111],[.092*s,.5,.363])
 oval(stone,.08*s,.509,.38,.09,.079,.092)
 oval(0x817664,s*.07,1.15,.235,.031,.009,.008)
 for(let j=0;j<5;j++)rod(shade,.009,[s*(.13+j*.033),.38,.246],[s*(.22+j*.047),.13,.441])
 }
 garland(.962,.289,.45,.18)
 for(let i=0;i<24;i++){
 const a=i*Math.PI/12
 oval(stone,1.27*Math.sin(a),1.67,1.27*Math.cos(a),.087,.094,.086)
 }
 }
 // Regal Square, Gandhi bronze with a staff and marigolds.
 ring(1681,-237,.36,3.6,[[0,1],[.22,1],[.23,.88],[.53,.88],[.55,0]],0x962e22,40)
 block(1681,-237,2.75,2.75,.91,1.23,0x57352c)
 block(1681,-237,2.61,2.61,2.14,2.77,ochre)
 const {oval,rod,garland}=model(1681,4.91,-237,-2.14,2.3)
 oval(bronze,0,.93,0,.283,.44,.166)
 oval(bronze,0,.626,.014,.245,.243,.173)
 oval(bronze,.012,1.447,.098,.145,.175,.16)
 oval(bronze,0,1.437,.25,.028,.044,.037)
 for(const s of [-1,1]){
 // Round spectacles and a folded shawl.
 for(let j=0;j<16;j++){
 const a=j*Math.PI/8,b=a+Math.PI/8
 const rim=t=>[s*.061+.047*Math.cos(t),1.47+.044*Math.sin(t),.249]
 rod(0x362924,.005,rim(a),rim(b))
 }
 rod(0x362924,.005,[s*.11,1.47,.249],[s*.145,1.455,.104])
 oval(0x362924,s*.061,1.47,.238,.013,.008,.008)
 oval(bronze,.142*s,1.43,.086,.038,.056,.04)
 rod(bronze,.079,[s*.111,.56,0],[s*.102,.065,.1*s])
 oval(bronze,s*.102,.048,.1*s+.06,.079,.046,.141)
 rod(bronze,.078,[s*.216,1.207,.018],[s*.307,.89,.012])
 rod(bronze,.055,[s*.307,.89,.012],[s*.265,.836+s*.224,.238])
 oval(bronze,s*.265,.836+s*.224,.238,.055,.07,.061)
 }
 rod(0x362924,.005,[-.016,1.47,.25],[.016,1.47,.25])
 for(let j=0;j<5;j++)rod(0x885434,.029,[-.21,1.27-j*.04,.095],[.21,1.05-j*.04,.167])
 rod(0x492d20,.019,[.351,0,.302],[.242,1.405,.22])
 garland(1.33,.186,.6,.14)
 garland(1.29,.205,.938,.16)
}
