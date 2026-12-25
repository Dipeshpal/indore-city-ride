import os
import sys
from playwright.sync_api import sync_playwright
from pathlib import Path
with sync_playwright() as p:
 b=p.chromium.launch(channel=os.getenv('RIDE_BROWSER', 'msedge' if sys.platform=='win32' else 'chromium'),args=['--enable-unsafe-swiftshader'])
 t=b.new_page()
 js=Path("ride.js").read_text(encoding="utf8")+"""
 window.cityAreas=cityMap.areas
 window.underDecks=overpass.decks.map(({name,points})=>[...points[points.length>>1],name])
 window.travel=async(X,Z)=>{await drop(X,Z);return [x,z]}
 window.settled=()=>!waiting.length&&[...streamed].every(([,t])=>t.ready&&t.blocks.every(k=>k.meshes||Math.hypot(x-k.x,z-k.z)-50>CLOSE))
 window.kerbs=(X,Z)=>{let n=0;for(let i=-60;i<=60;i++)for(let j=-60;j<=60;j++)n+=sides.lift(X+i,Z+j)>0;return n}
 window.audit=()=>{
 const issues=[]
 for(const {x,z,a,d,l,width,name} of allRoads()){
 if(width<4)continue
 let edge=Infinity,hit=null,n=0
 for(let k=0;k<=l;k+=.35){
 const u=x+k*a/l,w=z+k*d/l
 if(!inBounds(u,w))continue
 for(let j=-width/2+.2;j<=width/2;j+=.35){
 const X=u+j*d/l,Z=w-j*a/l
 if(wall(X,Z,.23)){
 if(Math.abs(j)<edge){edge=Math.abs(j);hit=[Math.round(X),Math.round(Z)]}
 n++
 }
 }
 }
 if(hit)issues.push([name,width,+edge.toFixed(1),hit,n])
 }
 return issues.sort((a,b)=>a[2]-b[2])
 }
 """
 t.route('**/ride.js',lambda r:r.fulfill(body=js,content_type='application/javascript'))
 t.goto('http://127.0.0.1:5185')
 t.wait_for_function('!!window.audit')
 r=t.evaluate('audit()')
 print(len(r),r[:45])

 assert not r, r[:10]
 # The same check with balconies, shops, poles and trees of streamed districts.
 for area in (lambda a:a+t.evaluate('underDecks') if os.getenv('AUDIT_ALL') else a[:3]+a[3::3])(t.evaluate('cityAreas')):
  x,z=t.evaluate('([x,z])=>travel(x,z)',area[:2])
  assert abs(x-area[0])+abs(z-area[1])<600,(area,x,z)
  t.wait_for_function('settled()',timeout=120000)
  r=t.evaluate('audit()')
  print(area[2],len(r),r[:3])
  assert not r, r[:10]
  if area[2]=='Vijay Nagar':assert t.evaluate('([x,z])=>kerbs(x,z)',area[:2])>200,'no footpaths'
