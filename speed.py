import os
from playwright.sync_api import sync_playwright
import sys
with sync_playwright() as p:
 b=p.chromium.launch(channel=os.getenv('RIDE_BROWSER', 'msedge' if sys.platform=='win32' else 'chromium'),args=['--enable-unsafe-swiftshader'])
 t=b.new_page(viewport={'width':640,'height':400})
 errors=[]
 t.on('pageerror',lambda e:errors.append(str(e)))
 t.goto(sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:5185/')
 t.wait_for_function('document.querySelector("#street")?.innerText.includes("Rajwada")')
 assert t.locator('#gear').input_value()=='27.777778'
 t.select_option('#jump','bridge')
 t.keyboard.down('w')
 try:
  t.wait_for_function('document.querySelector("#speed").innerText==="100"',timeout=180000)
  print('Reached 100 km/h with W')
 finally:
  print(t.locator('body').inner_text().encode('ascii','replace').decode()[:360],errors)
  t.keyboard.up('w')
 t.keyboard.down("Space")
 t.wait_for_function('document.querySelector("#speed").innerText==="0"',timeout=90000)
 assert not errors
