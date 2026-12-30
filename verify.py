import os
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
 b=p.chromium.launch(channel=os.getenv('RIDE_BROWSER', 'msedge' if sys.platform=='win32' else 'chromium'),args=['--enable-unsafe-swiftshader'])
 t=b.new_page(viewport={'width':1200,'height':720})
 # Software rendering in CI can take over 30 s to answer a click.
 t.set_default_timeout(90000)
 errors=[]
 t.on('pageerror',lambda e:errors.append(str(e)))
 # A missing texture or model renders silently wrong, so fail on any 4xx/5xx.
 t.on('response',lambda r:r.status>=400 and errors.append(f'{r.status} {r.url}'))
 # The radio is on from the start; stations on the internet are not under test.
 t.route('**/*radio-browser.info/**',lambda r:r.abort())
 # Probe the first (base terrain) batch before the GPU releases its CPU arrays.
 js=Path('ride.js').read_text(encoding='utf8').replace('scene.add(mesh);\n}\nflush();',"""
 if(!window.waterCheck) {
   const sample=(x,z)=>new T.Raycaster(new T.Vector3(x,3,z),new T.Vector3(0,-1,0))
     .intersectObject(mesh,false).map(h=>[h.face.materialIndex,h.point.y])
   window.waterCheck=[sample(2224,1382),sample(2251,1376)]
 }
 scene.add(mesh);
 }
 flush();""",1)+"""
 window.stats=()=>[x,z,look,tilt,v,mode]
 window.testRide=()=>{
 const assert=(ok,label)=>{if(!ok)throw Error(label)}
 // Recreate a single stretch without rendering. Either repair type must
 // compress the suspension on contact and settle back to zero afterwards.
 const spring=roadwork([{x:0,z:0,a:20,d:0,l:20,width:6}],()=>{},()=>{})
 let peak=0
 for(let i=0;i<120;i++)for(const side of [-1,1])
   peak=Math.max(peak,spring(i/6,side*1.08,Math.PI/2,10,1/120,true))
 assert(peak>.003&&peak<.06,'suspension reacts within travel')
 assert(spring(9,1.08,Math.PI/2,10,.01,false)===0,'reduced motion disables suspension')
 const a=crowd(37,-45,0,0).filter(o=>!o.parked)
 function color(body){
 const mesh=scene.getObjectByProperty('uuid',body.model)
 const materials=[]
 mesh.traverse(m=>{if(m.material)materials.push(m.material.color.getHex())})
 return materials.join(',')
 }
 const orig=new Map(a.map(o=>[o.id,color(o)]))
 const c=crowd(91,-70,1,0).filter(o=>orig.has(o.id))
 assert(c.length>0&&c.every(o=>color(o)===orig.get(o.id)),'identity while moving')
 const cars=crowd(2420,-420,2,0).filter(o=>!o.walk&&!o.parked)
 assert(cars.some(o=>o.dx>0)&&cars.some(o=>o.dx<0),'both directions')
 const back=crowd(37,-45,3,0).filter(o=>!o.parked)
 assert(back.length===a.length&&back.every(o=>color(o)===orig.get(o.id)),'colors after return')
 assert(contact(back[0].x,back[0].z,back),'moving contact')
 assert(wall(47,-55)&&!rideable(48,-55),'fence')
 assert(rideable(42,-55)&&nearest(42,-55).best>0&&!wall(42,-55),'roadside tile')
 assert(rideable(3180,-580)&&nearest(3180,-580).best>5.25,'open ground')
 assert(!rideable(-10,-46.4),'palace is walk-only')
 assert(!rideable(...water[0][Math.floor(water[0].length/2)]),'river water boundary')
 const [bank,stream]=window.waterCheck
 assert(bank[0]?.[0]===GROUND&&Math.abs(bank[0][1])<.01,'bank at ground level')
 assert(stream[0]?.[0]===WATER&&stream[0][1]<-1&&Math.abs(stream[0][1]-WATER_Y)<.01,'open recessed river')
 assert(!safeCrossing(2251,1376)&&safeCrossing(333,-190),'water blocked and bridge open')
 assert($('gear').value==='16.666667','60 km/h standard speed')
 let speed=0
 for(let i=0;i<600;i++)speed=velocity(speed,1,false,100/3.6,1/60)
 assert(speed*3.6===100,'top speed')
 for(let i=0;i<180;i++)speed=velocity(speed,0,true,100/3.6,1/60)
 assert(speed===0,'braking')
 // Someone in the lane is passed without contact, and a knock is survived.
 const ahead=(o,k)=>[o.x+o.dx*k,o.z+o.dz*k]
 const lane=crowd(1905,-308,4,0).find(o=>!o.walk&&!o.parked)
 const [px,pz]=ahead(lane,14)
 let touched=0,past=0,was=14
 for(let i=0;i<900;i++){
 const o=crowd(px,pz,5+i/30,1/30).find(o=>o.model===lane.model)
 if(!o)break
 const u=(px-o.x)*o.dx+(pz-o.z)*o.dz,s=Math.abs((px-o.x)*o.dz-(pz-o.z)*o.dx)
 if(Math.abs(u)<o.length&&s<o.width)touched++
 if(was>0&&u<=0)past++
 was=u
 }
 assert(!touched&&past,'traffic goes round the rider')
 for(const walk of [true,false]){
 const o=crowd(1905,-308,40,0).find(o=>!o.parked&&o.walk===walk)
 assert(strike(o.x+.1,o.z,[o])?.body===o,'strike')
 crowd.struck(o,o.dz,-o.dx,5)
 assert(crowd.events.at(-1).kind===(walk?'shout':'horn'),'reaction')
 }
 // Sunrise and sunset in Indore on 21 June 2026 are near 05:42 and 19:13.
 for(const [h,up] of [[5.5,false],[6,true],[19,true],[19.5,false]])
 assert(sunAt(Date.UTC(2026,5,21)+(h-5.5)*36e5).height>-.83===up,'sun at '+h)
 // Flyovers: level at both feet or with the deck an arm leaves, high over the squares, kept apart from below.
 for(const deck of overpass.decks){
 const [a,b]=[deck.points[0],deck.points.at(-1)].map(p=>overpass.at(deck,...p)?.h??0)
 assert(Math.abs(a-deck.feet[0])<.1&&Math.abs(b-deck.feet[1])<.1&&deck.total>200,'ramp feet '+deck.name)
 }
 const over=[5248.7,-210.4],up=overpass.find(...over)
 assert(up.h>6,'height over Bengali Square')
 aloft=up.deck
 assert(rideable(...over)&&!rideable(over[0]-5.2,over[1]),'parapet')
 aloft=null
 $('gear').value='27.777778';$('tour').click()
 let frames=0,pause=0
 while(tour&&frames++<12000){
 guide(.02)
 if(!v&&tour)pause++
 assert(!wall(x,z)&&rideable(x,z),'obstruction '+x+' '+z)
 }
 assert(!tour&&Math.abs(x-3254.4)<.01&&pause>200,'tour')
 return [a.length,c.length,cars.length,length,pause]
 }
 window.testRain=()=>{const m=layers[ASPHALT].material,dry=m.roughness;$('weather').value='rain';for(let k=0;k<400;k++)climate.update(cam.position,0,false,k*.05,.05,0);const wet=m.roughness;$('weather').value='clear';for(let k=0;k<400;k++)climate.update(cam.position,0,false,k*.05,.05,0);if(!(wet<dry*.6&&Math.abs(m.roughness-dry)<1e-6))throw Error('rain '+[dry,wet,m.roughness])}
 window.testStamp=(ride)=>{for(let k=0;k<(ride?30:1);k++)stampBook.visit(1220,-215-k)}
 // The same places once their streets have loaded.
 window.testAcross=async()=>{
 const assert=(ok,label)=>{if(!ok)throw Error(label)}
 assert(await arrive(2260,1482),'Old A. B. Road loads')
 assert(inLake(2260,1482)&&rideable(2260,1482),'road over the stream stays open')
 assert(inLake(2265,1455)&&!rideable(2265,1455)&&!walkable(2265,1455),'stream beside the crossing stays blocked')
 assert(await arrive(5250,-215),'Bengali Square loads')
 assert(rideable(5262,-209)&&!wall(5262,-209),'under the flyover')
 let above=0
 for(const o of crowd(5248,-210,clock,0))if(o.deck){above++;assert(Math.abs(overpass.at(o.deck,o.x,o.z).off)<5,'traffic on the deck')}
 assert(above,'traffic uses the flyover')
 assert(await arrive(5480,-1415),'temple loads')
 assert(rideable(5480,-1415)&&!rideable(5456,-1472)&&walkable(5455,-1470.5),'temple hall is walk-only')
 assert(sides.lift(5455,-1470.5)===.48,'temple floor')
 // The hall of Ranjeet Hanuman Temple is for walkers and has a raised floor.
 assert(mandir(-1970,1955)&&!mandir(-1962,2000),'temple hall')
 // Directions over the road graph.
 await way.to('Gandhi Hall',1220,-238,40,()=>[42,-45])
 assert(way.line&&way.goal.name==='Gandhi Hall','directions')
 // The bicycle rides the route by itself.
 {const from=[x,z,yaw,v];[x,z]=[42,-45];way.steer(true)
 for(let k=0;k<900&&way.cruising;k++){pilot(.05,[]);way.update(x,z,k*.05,.05)}
 assert(way.cruising&&way.left<1050&&way.left>300,'auto-ride '+way.left);way.steer(false);[x,z,yaw,v]=from}
 way.stop()
 // The sky lights the city, and the wheels raise dust that settles again.
 assert(scene.environment?.isTexture,'light of the sky')
 {const n=bits.alive();bits.emit('dust',x,0,z);assert(bits.alive()===n+1,'dust');bits.update(clock+9,400,60,airLight);assert(!bits.alive(),'dust settles');bits.update(clock,400,60,airLight)}
 // The auto tour sets off for a landmark by itself and stops with the directions.
 {const from=[x,z,yaw];[x,z]=[42,-45];await tourOn();assert(touring&&way.cruising,'auto tour');way.stop();way.steer(false);touring=null;[x,z,yaw]=from}
 // A delivery starts, and a jump on the map ends it.
 $('deliver').click()
 for(let k=0;k<200&&!way.line;k++)await new Promise(r=>setTimeout(r,20))
 assert(tiffin.job&&way.line,'delivery starts')
 tiffin.update(.1,0,0);tiffin.update(.1,900,0)
 assert(!tiffin.job&&!way.line,'jump ends delivery')
 await way.to('Nehru Stadium',2698,808,6,()=>[3044,-690],{roadside})
 const curb=way.goal?.stop
 await arrive(2698,808)
 way.update(2698,708,0,.01)
 assert(curb && !curb.refine && way.goal.stop===curb && curb.z<866 && curb.b<866 && !wall(curb.x,curb.z,.6) && !wall(curb.a,curb.b,.4),'Nehru roadside handoff')
 way.stop()
 // Every vehicle can be chosen. The auto pulls less and carries passengers for a fare.
 {const from=[x,z],until=async(ok)=>{for(let k=0;k<400&&!ok();k++)await new Promise(r=>setTimeout(r,20))}
 for(const kind of ['scooter','motorbike','auto']){ride.choose(kind);assert(ride.name===kind&&$('vehicle').value===kind,'vehicle '+kind);ride.draw(x,0,z,0,0,0,true)}
 assert(!$('fares').hidden&&$('bell').textContent==='Horn','auto has fares and a horn')
 const rear=scene.getObjectByName('Player rear lights')
 const [left,right,blinkL,blinkR]=rear.children,dim=left.material.color.r
 ride.draw(x,0,z,0,6,.01,true,true,0,false,true,-1)
 assert(left.material.color.r>dim&&right.visible&&blinkL.visible&&!blinkR.visible,'brake and left indicator')
 ride.draw(x,0,z,0,6,.01,true,true,0,false,false,1)
 assert(left.material.color.r===dim&&!blinkL.visible&&blinkR.visible,'release and right indicator')
 ride.draw(x,0,z,0,6,.01,false)
 assert(!rear.visible,'hide lamps in first person')
 assert(velocity(5,1,false,30,.1,ride.now.pull)<velocity(5,1,false,30,.1),'auto pulls less');
 [x,z]=[42,-45];meter.update(x,z,9,0);$('fares').click();await until(()=>meter.job?.there===false)
 Object.assign(meter.job,{stop:[x,z],there:true});meter.update(x,z,0,1);await until(()=>meter.job?.long)
 assert(meter.job.riding&&meter.job.long>300,'passengers board')
 ride.choose('bicycle');assert(!meter.job&&!way.line&&$('fares').hidden,'no fares on the bicycle');[x,z]=from}
 // Boats stay clear of the shore, and the fountain plays after dark.
 const tune=[];crowd.events.length=0
 for(let c=0;c<600;c+=.2){lakeside(300,4550,c,1);for(const e of crowd.events.splice(0))if(e.kind==='flute')tune.push(e.hz)}
 assert(tune.length>900&&new Set(tune).size===6,'fountain tune')
 // Bells ring near a temple and nowhere else.
 {const from=[x,z,clock];let rung=[0,0];[[-1968,1975],[2105,-329]].forEach(([X,Z],i)=>{[x,z]=[X,Z];crowd.events.length=0;for(let c=0;c<60;c+=.5){clock+=.5;ringBells()}rung[i]=crowd.events.filter(e=>e.kind==='temple').length});
 [x,z,clock]=from;nextBell=0;crowd.events.length=0;assert(rung[0]>4&&!rung[1],'temple bells '+rung)}
 // Every arrival spot in the hand-built streets is on open ground.
 for(const [name,[X,Z]] of Object.entries(VIEWS))if(handBuilt(X,Z))assert(rideable(X,Z)&&!wall(X,Z,.3),'arrival at '+name)
 // Festivals: drums and dancers at Rajwada, fireworks after dark.
 crowd.events.length=0
 $('festival').value='gair'
 for(let c=0;c<4;c+=.1)party.run(40,-40,0,c,.1,0)
 assert(party.bodies.length>30&&crowd.events.filter(e=>e.kind==='dhol').length>8,'gair')
 for(const b of party.bodies)assert(nearest(b.x,b.z).best>.4,'dancers keep off the road')
 $('festival').value='diwali';crowd.events.length=0
 for(let c=0;c<30;c+=.1)party.run(2105,-329,1.4,c,.1,1)
 assert(!party.bodies.length&&crowd.events.filter(e=>e.kind==='firework').length>8,'fireworks')
 $('festival').value='sankranti'
 for(let c=0;c<20;c+=.5)party.run(42,-45,0,c,.1,0)
 assert(party.name==='sankranti'&&!party.bodies.length,'kites')
 $('festival').value='none';party.run(2105,-329,1.4,31,.1,1);crowd.events.length=0
 // A postcard is drawn wide, and the window gets its size back.
 {const before=[gl.domElement.width,gl.domElement.height,cam.aspect];card.show(true)
 for(let k=0;k<300&&!$('postcard').querySelector('img').naturalWidth;k++)await new Promise(r=>setTimeout(r,20))
 const made=$('postcard').querySelector('img');assert(made.naturalWidth===1600&&card.open,'postcard')
 card.show(false);assert(!card.open&&before.every((v,i)=>v===[gl.domElement.width,gl.domElement.height,cam.aspect][i]),'window size restored')}
 // Zoo animals and aircraft move without errors.
 animals(2600,1880,5)
 for(let c=0;c<60;c+=.5)assert(dancer(2070,-327,c,.05),'officer dances')
 // Aircraft fly without errors through a whole round.
 for(let c=0;c<400;c+=4)planes(-4900,-700,c)
 // Sarafa's stalls stand only at night, and leave the middle of the street open.
 nightMarket.run(-250,4,0,1)
 assert(nightMarket.bodies.length&&!strike(-250,4,nightMarket.bodies,0),'night market')
 nightMarket.run(-250,4,0,0)
 assert(!nightMarket.bodies.length,'market gone by day')
 // Railway: a train waits at the junction, and gates come down before one passes.
 spawn(...VIEWS['Indore Junction'])
 for(let u=1424;u>=1360;u-=.25)
   assert(rideable(u,132)&&walkable(u,132)&&!wall(u,132,.45),'station passage '+u)
 for(z=-235,x=1350;z<-154;z+=.25){
   settle()
   assert(!aloft&&level===0&&rideable(x,z)&&!wall(x,z,.45),'ground under Shastri '+z)
 }
 for(const span of shastri.decks){
   spawn(...span.points[0])
   let top=0
   for(const point of span.points){
     ;[x,z]=point
     settle()
     assert(aloft===span&&rideable(x,z),'Shastri ramp '+point)
     top=Math.max(top,level)
   }
   assert(top===8&&level<.45,'Shastri deck profile')
 }
 await drop(1367,132)
 settle()
 assert(x===1367&&z===132&&!aloft,'drop on platform 1')
 trains.run(1365,60,725,1)
 assert(trains.bodies.some(o=>o.kind==='train'&&!o.speed),'train at the platform')
 let shut=0
 for(let c=300;c<700&&!shut;c+=2){trains.run(251,-5438,c,5);if(trains.held(249.3,-5443.9))shut=c}
 assert(shut,'level crossing closes')
 spawn()
 return above
 }
 """
 t.route('**/ride.js',lambda r:r.fulfill(body=js,content_type='application/javascript'))
 t.goto('http://127.0.0.1:5185')
 t.wait_for_function('!!window.testRide')
 print(t.evaluate('testRide()'))
 print(t.evaluate('testAcross()'))
 t.evaluate('testRain()')
 # A short ride at a landmark earns a stamp, which outlives a reload; a jump does not.
 stamps=lambda:t.locator('#stamps').text_content()
 t.evaluate("localStorage.removeItem('ride-stamps')")
 t.reload();t.wait_for_function('!!window.testRide');before=stamps()
 t.evaluate('testStamp(false)');assert stamps()==before,'jump earns no stamp'
 t.evaluate('testStamp(true)');assert stamps()!=before,stamps()
 after=stamps();t.reload();t.wait_for_function('!!window.testRide');assert stamps()==after,stamps()
 assert not t.locator('text=Fix a building').count()
 t.select_option('#jump','market')
 assert t.evaluate('stats()[5]')==1,'start in centered chase view'
 t.mouse.move(456,330);t.mouse.down();t.mouse.move(557,356,steps=4)
 assert abs(t.evaluate('stats()[2]'))>.1
 assert t.evaluate('stats()[3]')>.05,'dragging down looks up'
 t.mouse.up()
 assert not t.evaluate('!!document.pointerLockElement'),'a drag leaves the mouse free'
 assert t.locator('#radio').inner_text().startswith('Radio')
 t.keyboard.down('w');t.wait_for_function('stats()[4]>0',timeout=90000)
 assert t.evaluate('stats()[4]')>0
 t.keyboard.up('w');t.keyboard.down('Space');t.wait_for_function('Math.abs(stats()[2])<.06 && stats()[4]===0',timeout=90000)
 print(t.evaluate('stats()'))
 assert abs(t.evaluate('stats()[2]'))<.06 and t.evaluate('stats()[4]')==0
 t.keyboard.up('Space');t.keyboard.press('v')
 assert t.evaluate('stats()[5]')==2,'aerial view follows chase'
 t.locator('#locator').wait_for(state='visible',timeout=15000)
 t.keyboard.press('b')
 t.click('#audio')
 assert t.locator('#audio').inner_text()=='Muted'
 t.click('#audio')
 assert t.locator('#audio').inner_text()=='Sound on'
 assert not errors,errors
 print('Passed')
