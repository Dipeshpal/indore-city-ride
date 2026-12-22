import os
import sys
from playwright.sync_api import sync_playwright
from pathlib import Path
with sync_playwright() as p:
 b=p.chromium.launch(channel=os.getenv('RIDE_BROWSER', 'msedge' if sys.platform=='win32' else 'chromium'),args=['--enable-unsafe-swiftshader'])
 t=b.new_page()
 js=Path("ride.js").read_text(encoding="utf8")+"""
 window.audit=()=>{
 const issues=[]
 for(const {x,z,a,d,l,width,name} of segments){
 if(width<4)continue
 let edge=Infinity,hit=null,n=0
 for(let k=0;k<=l;k+=.35){
 const u=x+k*a/l,w=z+k*d/l
 if(u < -600 || u>4170 || w < -1250 || w>435)continue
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
