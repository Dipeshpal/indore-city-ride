import os
import sys
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
 b=p.chromium.launch(channel=os.getenv('RIDE_BROWSER', 'msedge' if sys.platform=='win32' else 'chromium'),args=['--enable-unsafe-swiftshader'])
 t=b.new_page(viewport={'width':1000,'height':620})
 t.on('pageerror',lambda e: print(e,e.stack))
 t.goto('http://127.0.0.1:5185')
 t.wait_for_function('document.querySelector("#street").textContent.includes("Rajwada")',timeout=15000)
 for k in ['home','market','regal','palasia']:
  t.select_option('#jump',k)
  if k=='market':t.click('#view')
  t.wait_for_timeout(350)
  t.screenshot(path=k+'.jpg')
 t.click('#map');t.wait_for_timeout(400);t.screenshot(path='overview.jpg')

 t.click('#map')
 t.set_viewport_size({'width':390,'height':844})
 t.click('#menu')
 t.select_option('#jump','home')
 t.wait_for_timeout(500)
 t.screenshot(path='mobile.jpg')
 # The page must follow a phone turned upright, with the controls on top.
 c=b.new_context(**p.devices['Pixel 7 landscape']);t=c.new_page()
 t.goto('http://127.0.0.1:5185');t.tap('#installLater',timeout=60000)
 t.set_viewport_size({'width':412,'height':780});t.wait_for_timeout(1500)
 assert t.evaluate('[innerWidth,document.body.lastElementChild.clientWidth]')==[412,412]
 for id in ['menu','bike','bell']:
  assert t.evaluate("id=>{const e=document.getElementById(id);return !e.offsetParent&&getComputedStyle(e).display==='none'||e.getBoundingClientRect().right<=412}",id),id
 for k in 'adw':
  assert t.evaluate("k=>{const e=document.querySelector(`#touch [data-k=\"${k}\"]`),r=e.getBoundingClientRect();return document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)===e}",k),k
 print('Phone layout passed')
