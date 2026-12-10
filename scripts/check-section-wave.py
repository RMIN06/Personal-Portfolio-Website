"""A boundary wave must preserve reading space and stay directly reversible."""
import math,re
from playwright.sync_api import sync_playwright,expect
with sync_playwright() as p:
 b=p.chromium.launch(channel='chrome',headless=True,args=['--enable-webgl','--enable-unsafe-swiftshader'])
 page=b.new_page(viewport={'width':1440,'height':820});errors=[]
 page.on('pageerror',lambda e:errors.append(str(e)))
 page.goto('http://localhost:3000',wait_until='domcontentloaded');expect(page.locator('.site-preloader')).to_have_count(0,timeout=60000)
 expect(page.locator('.page-color-wash')).to_have_count(0)
 page.evaluate('document.activeElement?.blur()')
 for w,h in [(1440,820),(390,844)]:
  page.set_viewport_size({'width':w,'height':h});page.wait_for_timeout(250)
  for sid,content in [('about','.identity-card-stage'),('projects','.work-heading'),('connect','.contact-heading')]:
   section=page.locator('#'+sid);wave=section.locator('.section-wave');shape=wave.locator('path')
   boundary=section.evaluate('e=>e.getBoundingClientRect().top+scrollY')
   waveheight=wave.bounding_box()['height'];assert waveheight<h*.12
   padding=section.evaluate('e=>parseFloat(getComputedStyle(e).paddingTop)');assert padding<=waveheight+66
   samples=[]
   for progress in [0,.25,.5,.75,1,.75,.5,.25,0]:
    page.evaluate('y=>scrollTo({top:y,behavior:"instant"})',boundary-h+progress*h*.85);page.wait_for_timeout(80)
    value=shape.get_attribute('d');samples.append(value)
    if progress==.5:
     page.wait_for_timeout(300);assert shape.get_attribute('d')==value,'Animation moved while scroll stopped'
     # Both sections share this screen; the only transition layer is a narrow boundary strip.
     bounds=wave.bounding_box();assert bounds['height']<100 and bounds['y']>h*.4
     page.screenshot(path=f'.playwright/wave-{sid}-{w}-mid.png')
    if progress==1:
     bounds=section.locator(content).bounding_box();assert bounds['y']<h*.5,(sid,w,bounds)
     page.screenshot(path=f'.playwright/wave-{sid}-{w}-end.png')
   assert len(set(samples[:5]))==5
   for i in range(4):
    a=list(map(float,re.findall(r'-?\d+\.?\d*',samples[i])));z=list(map(float,re.findall(r'-?\d+\.?\d*',samples[8-i])))
    assert max(abs(x-y) for x,y in zip(a,z))<1
   assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
   print('PASS',w,sid,'85% viewport scroll range; compact boundary; content visible; stops and reverses',flush=True)
 page.emulate_media(reduced_motion='reduce');page.wait_for_timeout(150)
 expect(page.locator('.section-wave')).to_have_count(3)
 assert not errors,errors
 print('PASS Reduced motion; zero browser errors',flush=True)
 b.close()
