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
 t.goto('http://127.0.0.1:5185');t.wait_for_function('document.querySelector("#street").textContent.includes("Rajwada")',timeout=60000)
 t.set_viewport_size({'width':412,'height':780});t.wait_for_timeout(1500)
 assert t.evaluate('[innerWidth,document.body.lastElementChild.clientWidth]')==[412,412]
 for id in ['menu','bike','bell']:
  assert t.evaluate("id=>{const e=document.getElementById(id);return !e.offsetParent&&getComputedStyle(e).display==='none'||e.getBoundingClientRect().right<=412}",id),id
 for k in 'adw':
  assert t.evaluate("k=>{const e=document.querySelector(`#touch [data-k=\"${k}\"]`),r=e.getBoundingClientRect();return document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)===e}",k),k
 t.tap('[data-k="w"]')
 assert t.locator('[data-k="w"]').get_attribute('aria-pressed')=='true'
 t.tap('[data-k=" "]')
 assert t.locator('[data-k="w"]').get_attribute('aria-pressed')=='false'
 assert t.locator('[data-k="d"]').bounding_box()['x']<206
 t.tap('#pickControls')
 t.tap('[data-mode="buttons"]')
 assert t.locator('[data-k="d"]').bounding_box()['x']>206
 t.tap('#menu')
 t.tap('#battery')
 assert t.get_attribute('#battery','aria-pressed')=='true'
 t.once('dialog',lambda d:d.dismiss())
 t.select_option('#quality','ultra')
 assert t.input_value('#quality')=='auto'
 t.tap('#inputMode')
 t.tap('[data-mode="right"]')
 assert t.locator('#stick').bounding_box()['x']>206
 t.tap('#pickControls')
 t.tap('[data-mode="joystick"]')
 t.set_viewport_size({'width':780,'height':412})
 t.wait_for_timeout(500)
 assert t.locator('#stick').is_visible() and not t.locator('[data-k="a"]').is_visible()
 r=t.locator('#stick').bounding_box()
 x,y=r['x']+r['width']/2,r['y']+r['height']/2
 t.mouse.move(x,y);t.mouse.down();t.mouse.move(x+30,y)
 assert t.locator('[data-k="w"]').get_attribute('aria-pressed')=='true'
 t.mouse.move(x,y+36)
 assert t.locator('[data-k="w"]').get_attribute('aria-pressed')=='false'
 t.mouse.up()
 t.reload()
 t.wait_for_function('document.querySelector("#street").textContent.includes("Rajwada")',timeout=60000)
 assert t.locator('#stick').bounding_box()['x']<390
 assert t.get_attribute('#battery','aria-pressed')=='true'
 print('Phone layout passed')
