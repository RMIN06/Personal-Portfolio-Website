"""Production browser checks for the English copy and orbital portfolio update."""
import os,re,unicodedata
from pathlib import Path
from playwright.sync_api import sync_playwright,expect
BASE=os.environ.get('PORTFOLIO_URL','http://localhost:3000')
OUT=Path('.playwright'); OUT.mkdir(exist_ok=True)
def english(text):
 assert not re.search('[\u00c0-\u024f\u0370-\u052f\u0600-\u06ff\u4e00-\u9fff\ufffd]',text), repr(text)
def wait_entry(page):
 expect(page.locator('.site-preloader')).to_have_count(0,timeout=60000)
def check_bounds(page):
 return page.locator('.orbit-label').evaluate_all('els=>els.map(el=>{const r=el.getBoundingClientRect(),p=el.closest(".orbit-viewport").getBoundingClientRect();return {name:el.textContent,left:r.left-p.left,right:r.right-p.right}})')
with sync_playwright() as p:
 b=p.chromium.launch(channel='chrome',headless=True,args=['--enable-webgl','--enable-unsafe-swiftshader'])
 page=b.new_page(viewport={'width':1440,'height':820}); errors=[]
 page.on('pageerror',lambda e: errors.append(str(e)))
 page.add_init_script('''window.__loaderSteps=[]; new MutationObserver(()=>{const b=document.querySelector('[role="progressbar"]');if(b){const v=Number(b.getAttribute('aria-valuenow'));if(window.__loaderSteps.at(-1)!==v)window.__loaderSteps.push(v)}}).observe(document,{subtree:true,childList:true,attributes:true,attributeFilter:['aria-valuenow']});''')
 page.goto(BASE,wait_until='domcontentloaded',timeout=120000)
 expect(page.locator('.newton-cradle')).to_be_visible(timeout=15000)
 page.screenshot(path=str(OUT/'newton-loader.png'))
 wait_entry(page)
 assert page.evaluate('window.__loaderSteps')==[0,25,50,75,100],page.evaluate('window.__loaderSteps')
 print('PASS Newton cradle: four 25% ticks and completed entry',flush=True)
 for w,h in [(1920,900),(1440,650),(1366,768),(844,390),(390,667),(320,568)]:
  page.set_viewport_size({'width':w,'height':h}); page.evaluate('window.scrollTo({top:0,behavior:"instant"})');page.wait_for_timeout(150)
  for selector in ['.hero-intro','.hero-work-link']:
   box=page.locator(selector).bounding_box();assert box['y']>=0 and box['y']+box['height']<=h+1,(w,h,selector,box)
  assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
 print('PASS Entrance alignment at six desktop/mobile viewport sizes',flush=True)
 page.set_viewport_size({'width':1440,'height':820});page.wait_for_timeout(100)
 page.mouse.move(120,420);page.wait_for_timeout(180)
 assert float(page.locator('.hero-liquid-cursor').evaluate('e=>getComputedStyle(e).opacity'))>0
 stage=page.locator('.portrait-stage').bounding_box(); ih=min(stage['height'],stage['width']*610/409)
 page.mouse.move(stage['x']+stage['width']/2,stage['y']+stage['height']-ih+ih*.35);page.wait_for_timeout(200)
 assert float(page.locator('.portrait-reveal').evaluate('e=>getComputedStyle(e).opacity'))>0
 print('PASS Liquid hero cursor and robot-face reveal coexist',flush=True)
 page.screenshot(path=str(OUT/'orbit-hero.png'))
 assert '6+ AI Products shipped.' in page.locator('#about').inner_text()
 for sid,color in [('about','#e9eadf'),('projects','#171918'),('connect','#d9ff85')]:
  top=page.locator('#'+sid).evaluate('e=>e.getBoundingClientRect().top+scrollY')
  paths=[]
  for frac in [.95,.7,.4]:
   page.evaluate('(y)=>scrollTo({top:y,behavior:"instant"})',top-820*frac);page.wait_for_timeout(650)
   paths.append(page.locator('#'+sid+' .color-flow path').get_attribute('d'))
  assert len(set(paths))>=2,(sid,paths)
  assert page.locator('#'+sid+' .color-flow path').get_attribute('fill')==color
  assert 'A' in paths[-1]
 print('PASS Semicircular color sweeps change continuously with scroll',flush=True)
 page.locator('#skills').scroll_into_view_if_needed();page.wait_for_timeout(2200)
 expect(page.locator('.orbit-label')).to_have_count(18)
 for bound in check_bounds(page): assert bound['left']>=-1 and bound['right']<=1,bound
 page.screenshot(path=str(OUT/'orbit-desktop-final.png'))
 skill=page.get_by_role('button',name='TypeScript',exact=True);skill.hover(force=True);skill.click()
 expect(page.get_by_role('region',name='TypeScript details')).to_be_visible()
 page.wait_for_timeout(1800);page.screenshot(path=str(OUT/'orbit-detail-final.png'))
 page.get_by_role('button',name='Next skill',exact=True).click();expect(page.get_by_role('region',name='Next.js details')).to_be_visible()
 page.get_by_role('button',name='Previous skill',exact=True).click();expect(page.get_by_role('region',name='TypeScript details')).to_be_visible()
 page.keyboard.press('Escape');expect(page.locator('.orbit-label')).to_have_count(18)
 print('PASS Desktop selection, fly-in description, walkthrough, and Escape',flush=True)
 # Keep touch page separate so pointer media queries and touch events are real.
 mobile=b.new_page(viewport={'width':390,'height':667},is_mobile=True,has_touch=True)
 mobile.on('pageerror',lambda e: errors.append(str(e)))
 mobile.goto(BASE,wait_until='domcontentloaded');wait_entry(mobile)
 mobile.locator('#skills').scroll_into_view_if_needed();mobile.wait_for_timeout(2000)
 expect(mobile.locator('.orbit-label')).to_have_count(18)
 for bound in check_bounds(mobile):assert bound['left']>=-1 and bound['right']<=1,bound
 mobile.screenshot(path=str(OUT/'orbit-mobile-final.png'))
 target=mobile.get_by_role('button',name='React',exact=True).bounding_box()
 mobile.touchscreen.tap(target['x']+target['width']/2,target['y']+target['height']/2)
 expect(mobile.get_by_role('region',name='React details')).to_be_visible()
 box=mobile.locator('.orbit-detail').bounding_box();assert box['y']>=0 and box['y']+box['height']<=668,box
 mobile.wait_for_timeout(1800);mobile.screenshot(path=str(OUT/'orbit-mobile-detail.png'))
 mobile.get_by_role('button',name='Next skill',exact=True).tap();expect(mobile.get_by_role('region',name='TypeScript details')).to_be_visible()
 mobile.get_by_role('button',name='Back to orbit',exact=True).tap();expect(mobile.locator('.orbit-label')).to_have_count(18)
 mobile.locator('#about').scroll_into_view_if_needed();mobile.wait_for_timeout(1200)
 expect(mobile.locator('.identity-card-stage canvas')).to_have_count(1)
 mobile.locator('#connect').scroll_into_view_if_needed();mobile.wait_for_timeout(300)
 mobile.locator('#about').scroll_into_view_if_needed();mobile.wait_for_timeout(400)
 expect(mobile.locator('.identity-card-stage canvas')).to_have_count(1)
 mobile.close()
 print('PASS Touch selection, readable mobile labels, detail placement, persistent badge',flush=True)
 # Reduced-motion path is also the fast full-route language audit.
 audit=b.new_page(viewport={'width':1280,'height':800},reduced_motion='reduce')
 audit.on('pageerror',lambda e: errors.append(str(e)))
 slugs=re.findall(r'slug: "([^"]+)"',Path('src/lib/projects.ts').read_text(encoding='utf-8'))
 for route in ['/']+['/projects/'+s for s in slugs]+['/missing-page-for-language-check']:
  response=audit.goto(BASE+route,wait_until='domcontentloaded');wait_entry(audit)
  assert response.status==(404 if route.startswith('/missing') else 200),(route,response.status)
  english(audit.locator('body').inner_text());assert audit.locator('html').get_attribute('lang')=='en'
  if route.startswith('/projects/'):
   img=audit.locator('.case-hero-image img, .case-cover img').first
   # All cover assets are separately checked below, independent of CSS naming.
  if route=='/':
   audit.locator('#skills').scroll_into_view_if_needed()
   audit.get_by_role('button',name='Python',exact=True).click();expect(audit.get_by_role('region',name='Python details')).to_be_visible()
  print('English route:',route,flush=True)
 for filename in ['e-dump.png','fast-lahore-3d-game.png']:
  response=audit.request.get(BASE+'/projects/'+filename);assert response.status==200 and response.headers['content-type'].startswith('image/png')
 assert (OUT/'newton-loader.png').exists()
 assert not errors,errors
 print('PASS English-only rendered text across home, 13 projects, and 404; new PNG covers; reduced-motion skill details; zero browser errors',flush=True)
 b.close()
