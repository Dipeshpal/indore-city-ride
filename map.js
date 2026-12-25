export function mapControls(canvas,position,drop,render,releaseControls,limits){
 const $=id=>document.getElementById(id)
 const state={open:false,x:0,z:0,scale:1}
 const pts=new Map()
 let moved=false,prev,origin
 const clamp=(n,a,b)=>Math.max(a,Math.min(n,b))
 function draw(){
 state.x=clamp(state.x,...limits.x)
 state.z=clamp(state.z,...limits.z)
 render()
 }
 function center(){
 const [x,z]=position()
 state.x=x;state.z=z;state.scale=2.5;draw()
 }
 function fit(){
 state.x=1092;state.z=-46
 state.scale=Math.min(canvas.clientWidth*2/6600,canvas.clientHeight*2/4400)
 draw()
 }
 // Everywhere a rider can go, for picking a destination.
 function city(){
 const [[a,b],[c,d]]=limits.places
 state.x=(a+b)/2;state.z=(c+d)/2
 // Keep the pins clear of the help line and the buttons.
 state.scale=Math.min(canvas.clientWidth*2/(b-a),(canvas.clientHeight-90)*2/(d-c))
 draw()
 }
 function toggle(open,choosing=false){
 releaseControls()
 state.open=open
 $('maphelp').textContent=choosing?'Tap a place to go there · Drag to pan · Pinch or scroll to zoom':'Tap to ride here · Drag to pan · Pinch or scroll to zoom'
 document.body.classList.toggle('mapping',open)
 canvas.classList.toggle('large',open)
 pts.clear()
 if(open){
 if(choosing)city()
 else if(innerWidth<750)center()
 else fit()
 }else draw()
 }
 function zoom(by,X=0,Y=0){
 const old=state.scale
 state.scale=clamp(old*by,.02,18)
 state.x+=X*(1/old-1/state.scale)
 state.z+=Y*(1/old-1/state.scale)
 draw()
 }
 const point=e=>{
 const b=canvas.getBoundingClientRect()
 return [(e.clientX-b.left-b.width/2)*2,(e.clientY-b.top-b.height/2)*2]
 }
 function gesture(){
 const [a,b]=[...pts.values()]
 if(!b)return [...a,0]
 return [(a[0]+b[0])/2,(a[1]+b[1])/2,Math.hypot(a[0]-b[0],a[1]-b[1])]
 }
 canvas.onpointerdown=e=>{
 if(e.button!==0)return
 canvas.setPointerCapture(e.pointerId)
 pts.set(e.pointerId,point(e))
 moved=pts.size>1
 prev=origin=gesture()
 }
 canvas.onpointermove=e=>{
 if(!pts.has(e.pointerId))return
 pts.set(e.pointerId,point(e))
 const now=gesture()
 if(!moved&&Math.hypot(now[0]-origin[0],now[1]-origin[1])<10)return
 moved=true
 if(!state.open)return
 state.x+=(prev[0]-now[0])/state.scale;state.z+=(prev[1]-now[1])/state.scale
 if(prev[2]&&now[2])zoom(now[2]/prev[2],now[0],now[1]);else draw()
 prev=now
 }
 canvas.onpointerup=e=>{
 if(!pts.delete(e.pointerId))return
 if(pts.size){prev=gesture();moved=true;return}
 if(moved)return
 if(!state.open)return toggle(true)
 const [X,Z]=point(e)
 // Snap to a labelled place when the tap lands near its dot.
 const pin=(state.pins||[]).map(p=>[Math.hypot(p[0]-X,p[1]-Z),p]).filter(([d])=>d<44).sort((a,b)=>a[0]-b[0])[0]
 if(pin)drop(pin[1][2],pin[1][3]);else drop(state.x+X/state.scale,state.z+Z/state.scale)
 toggle(false)
 }
 canvas.onpointercancel=()=>{pts.clear();moved=true}
 canvas.onwheel=e=>{
 e.preventDefault()
 if(!state.open){toggle(true);center();return}
 zoom(Math.exp(-clamp(e.deltaY,-250,250)*.003),...point(e))
 }
 $('plus').onclick=()=>zoom(1.55)
 $('minus').onclick=()=>zoom(1/1.55)
 $('locate').onclick=center
 $('fit').onclick=fit
 $('closeMap').onclick=()=>toggle(false)
 $('openMap').onclick=()=>toggle(true)
 window.addEventListener('keydown',e=>{
 if(!e.repeat&&e.key.toLowerCase()==='m')toggle(!state.open)
 if(!state.open)return
 if(e.key==='Escape')toggle(false)
 if(e.key==='+'||e.key==='=')zoom(1.55)
 if(e.key==='-')zoom(1/1.55)
 })
 state.choose=()=>toggle(true,true)
 return state
}
