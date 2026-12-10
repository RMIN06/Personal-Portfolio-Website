"""Verify the full-page color wash is tied directly and reversibly to scroll."""
from pathlib import Path
from playwright.sync_api import sync_playwright,expect
from PIL import Image
import io,math
with sync_playwright() as p:
 b=p.chromium.launch(channel='chrome',headless=True,args=['--enable-webgl','--enable-unsafe-swiftshader'])
 page=b.new_page(viewport={'width':1440,'height':820});errors=[]
 page.on('pageerror',lambda e:errors.append(str(e)))
 page.goto('http://localhost:3000',wait_until='domcontentloaded');expect(page.locator('.site-preloader')).to_have_count(0,timeout=60000)
 page.evaluate('document.activeElement?.blur()')
 for w,h in [(1440,820),(390,844)]:
  page.set_viewport_size({'width':w,'height':h});page.wait_for_timeout(250)
  for sid,color in [('about','#e9eadf'),('projects','#171918'),('connect','#d9ff85')]:
   boundary=page.locator('#'+sid+' .color-flow-boundary').evaluate('e=>e.getBoundingClientRect().top+scrollY')
   wash=page.locator('.page-color-wash[data-transition-to="'+color+'"]');circle=wash.locator('circle')
   samples=[]
   for progress in [0,.25,.5,.75,1,.75,.5,.25,0]:
    y=boundary-h*.95+progress*h*.25
    page.evaluate('y=>scrollTo({top:y,behavior:"instant"})',y);page.wait_for_timeout(80)
    actual=float(circle.get_attribute('r'));samples.append(actual)
    if progress==.5:
     initial=actual;page.wait_for_timeout(300);assert abs(float(circle.get_attribute('r'))-initial)<.01,'Continues animating after scroll stops'
     page.screenshot(path=f'.playwright/fill-{sid}-{w}-half.png')
    if progress==1:
     # At completion, a single circle must cover both top corners of the visible previous section.
     bounds=wash.bounding_box();cx=w/2;cy=bounds['y']+bounds['height']
     for x in [0,w]:assert actual>=math.hypot(x-cx,cy),('Incomplete viewport fill',sid,w,actual,cy)
     image=Image.open(io.BytesIO(page.screenshot())).convert('RGB')
     expected=tuple(int(color[i:i+2],16) for i in (1,3,5))
     assert all(abs(a-b)<3 for a,b in zip(image.getpixel((w//2,20)),expected)),(sid,w,image.getpixel((w//2,20)),expected)
     page.screenshot(path=f'.playwright/fill-{sid}-{w}-full.png')
   assert all(samples[i]<samples[i+1] for i in range(4)),samples
   for i in range(4):assert abs(samples[i]-samples[8-i])<8,(sid,w,samples)
   assert samples[0]<1 and samples[-1]<1,samples
   assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
   print('PASS',w,sid,'full viewport fill, paused scroll, exact reverse',flush=True)
 # Resize and navigation clean up portal layers; reduced motion keeps content accessible.
 page.goto('http://localhost:3000/projects/e-dump',wait_until='domcontentloaded');expect(page.locator('.site-preloader')).to_have_count(0,timeout=60000)
 expect(page.locator('.page-color-wash')).to_have_count(1)
 page.emulate_media(reduced_motion='reduce');expect(page.locator('.page-color-wash')).to_have_count(0)
 assert not errors,errors
 print('PASS Route cleanup and reduced-motion path; zero browser errors',flush=True)
 b.close()
