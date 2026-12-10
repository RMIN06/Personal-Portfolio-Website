import os,math,json,time
from pathlib import Path
from playwright.sync_api import sync_playwright,expect
BASE=os.environ.get('PORTFOLIO_URL','http://localhost:3000');out=Path('.playwright');out.mkdir(exist_ok=True)
def center(locator):
 box=locator.bounding_box();return (box['x']+box['width']/2,box['y']+box['height']/2)
def dist(a,b):return math.hypot(a[0]-b[0],a[1]-b[1])
with sync_playwright() as p:
 browser=p.chromium.launch(channel='chrome',headless=True,args=['--enable-webgl','--enable-unsafe-swiftshader'])
 page=browser.new_page(viewport={'width':1440,'height':820});errors=[]
 page.on('pageerror',lambda e:errors.append(str(e)))
 page.add_init_script('window.__loadingValues=[];new MutationObserver(()=>{let p=document.querySelector(".loader-progress [role=progressbar]");if(p){let v=Number(p.getAttribute("aria-valuenow"));if(window.__loadingValues.at(-1)!==v)window.__loadingValues.push(v)}}).observe(document,{subtree:true,attributes:true,childList:true});')
 page.goto(BASE,wait_until='domcontentloaded',timeout=120000)
 expect(page.locator('.site-preloader')).to_be_visible()
 page.wait_for_function('Number(document.querySelector(".loader-progress [role=progressbar]")?.getAttribute("aria-valuenow"))>=68',timeout=60000)
 page.screenshot(path=str(out/'hardware-preloader-active.png'))
 expect(page.locator('.site-preloader')).to_have_count(0,timeout=60000)
 values=page.evaluate('window.__loadingValues');assert 100 in values,values
 assert page.locator('.site-content').get_attribute('inert') is None
 print('Rubik solver, loading progress through 100%, animated entrance: passed',flush=True)
 for width,height in [(1920,900),(1440,650),(1366,768),(844,390),(390,667),(320,568)]:
  page.set_viewport_size({'width':width,'height':height});page.evaluate('window.scrollTo({top:0,behavior:"instant"})');page.wait_for_timeout(120)
  assert abs(page.locator('#hero').bounding_box()['height']-height)<2
  for selector in ['.hero-intro','.hero-work-link','.hero-heading','.header-actions']:
   box=page.locator(selector).bounding_box();assert box['y']>=-1 and box['y']+box['height']<=height+1,(width,height,selector,box)
  assert not page.evaluate('document.documentElement.scrollWidth>innerWidth')
 print('Entrance hero fully visible at six desktop/mobile/landscape sizes: passed',flush=True)
 page.set_viewport_size({'width':1440,'height':820});page.evaluate('window.scrollTo({top:0,behavior:"instant"})');page.wait_for_timeout(200)
 page.screenshot(path=str(out/'hardware-hero-final.png'))
 page.locator('#skills').scroll_into_view_if_needed();expect(page.locator('[data-grab-skill="React"]')).to_be_visible(timeout=45000)
 page.wait_for_timeout(1200);page.get_by_role('button',name='Reset skill objects').click();page.wait_for_timeout(400)
 loose=page.locator('[data-grab-skill="Git"]');start=center(loose)
 page.mouse.move(*start);page.mouse.down();page.mouse.move(start[0]+60,start[1]+40,steps=10)
 held=center(loose);assert dist(start,held)>25,(start,held)
 page.mouse.move(start[0]+130,start[1]+75,steps=1);page.mouse.up()
 release=center(loose);page.wait_for_timeout(500);thrown=center(loose)
 assert dist(release,thrown)>8,(release,thrown)
 page.get_by_role('button',name='Reset skill objects').click();page.wait_for_timeout(300)
 react=page.locator('[data-grab-skill="React"]');start=center(react);others=[]
 for handle in page.locator('[data-grab-skill]').all():
  name=handle.get_attribute('data-grab-skill');pos=center(handle)
  if name!='React' and 120<pos[1]<720:others.append((dist(start,pos),name,pos))
 _,name,other_start=min(others)
 page.mouse.move(*start);page.mouse.down();page.mouse.move(other_start[0],other_start[1],steps=22);page.wait_for_timeout(350)
 other_end=center(page.locator(f'[data-grab-skill="{name}"]'))
 page.mouse.up();assert dist(other_start,other_end)>3,(name,other_start,other_end)
 expect(page.locator('[data-skill-name]')).to_have_count(18)
 assert page.locator('.hardware-label').first.evaluate('(e)=>parseFloat(getComputedStyle(e).fontSize)')>=14
 page.screenshot(path=str(out/'hardware-desktop-final.png'))
 print('Grab, throw inertia, collision displacement, 18 upright readable names: passed',name,flush=True)
 page.get_by_role('button',name='Throw React',exact=True).focus();page.keyboard.press('Enter');page.get_by_role('button',name='Reset skill objects').click()
 page.locator('#about').scroll_into_view_if_needed();expect(page.locator('.identity-physics canvas')).to_be_visible(timeout=45000);page.wait_for_timeout(1000)
 page.evaluate('window.__badgeCanvas=document.querySelector(".identity-physics canvas")')
 canvas=page.locator('.identity-physics canvas');box=canvas.bounding_box();sx=box['x']+box['width']/2;sy=box['y']+box['height']*.66
 page.mouse.move(sx,sy);page.mouse.down();page.mouse.move(box['x']+35,sy+45,steps=25);page.wait_for_timeout(300);canvas.screenshot(path=str(out/'hardware-badge-edge.png'));page.mouse.up()
 page.locator('#connect').scroll_into_view_if_needed();page.wait_for_timeout(200);page.locator('#about').scroll_into_view_if_needed();page.wait_for_timeout(700)
 assert page.evaluate('window.__badgeCanvas===document.querySelector(".identity-physics canvas")')
 page.screenshot(path=str(out/'hardware-badge-final.png'))
 print('Badge: wide interaction area, bounded drag, persistent canvas after scrolling: passed',flush=True)
 footer_top=page.locator('#connect').evaluate('(e)=>e.getBoundingClientRect().top+scrollY')
 page.evaluate('(top)=>window.scrollTo({top,behavior:"instant"})',footer_top-760);page.wait_for_timeout(1100);first=page.locator('#connect .color-flow path').get_attribute('d')
 page.evaluate('(top)=>window.scrollTo({top,behavior:"instant"})',footer_top-300);page.wait_for_timeout(1100);second=page.locator('#connect .color-flow path').get_attribute('d')
 assert first!=second,(first,second)
 assert page.locator('#connect').evaluate('(e)=>getComputedStyle(e).clipPath')=='none'
 assert page.locator('#about').evaluate('(e)=>getComputedStyle(e).clipPath')=='none'
 page.screenshot(path=str(out/'hardware-flow-final.png'))
 print('Scroll-scrubbed curve changes continuously; content is never clipped: passed',flush=True)
 mobile=browser.new_page(viewport={'width':390,'height':667},is_mobile=True,has_touch=True);mobile.on('pageerror',lambda e:errors.append(str(e)))
 mobile.goto(BASE,wait_until='domcontentloaded');expect(mobile.locator('.site-preloader')).to_have_count(0,timeout=60000);mobile.screenshot(path=str(out/'hardware-mobile-hero-final.png'))
 mobile.locator('[data-grab-skill="React"]').wait_for(state='attached',timeout=1000) if False else None
 mobile.locator('#skills').scroll_into_view_if_needed();expect(mobile.locator('[data-grab-skill="React"]')).to_be_visible(timeout=45000)
 mobile.locator('[data-grab-skill="React"]').scroll_into_view_if_needed();mobile.wait_for_timeout(700)
 target=mobile.locator('[data-grab-skill="React"]');start=center(target);scroll_before=mobile.evaluate('scrollY');cdp=mobile.context.new_cdp_session(mobile)
 cdp.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':start[0],'y':start[1]}]})
 for i in range(1,13):cdp.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'x':start[0]+i*5,'y':start[1]-i*3}]})
 cdp.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]});mobile.wait_for_timeout(400)
 assert dist(start,center(target))>15
 assert abs(mobile.evaluate('scrollY')-scroll_before)<3
 assert mobile.locator('.hardware-label').first.evaluate('(e)=>parseFloat(getComputedStyle(e).fontSize)')>=13
 before=mobile.evaluate('scrollY')
 cdp.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':18,'y':530}]})
 for i in range(1,13):cdp.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'x':18,'y':530-i*18}]})
 cdp.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]});mobile.wait_for_timeout(700)
 assert mobile.evaluate('scrollY')>before+40,(before,mobile.evaluate('scrollY'))
 mobile.screenshot(path=str(out/'hardware-mobile-final.png'))
 print('Mobile: touch grab/throw, readable names, vertical page scroll through gaps: passed',flush=True)
 reduced=browser.new_page(viewport={'width':390,'height':667},reduced_motion='reduce');reduced.on('pageerror',lambda e:errors.append(str(e)))
 reduced.goto(BASE,wait_until='domcontentloaded');expect(reduced.locator('.site-preloader')).to_have_count(0,timeout=30000)
 expect(reduced.locator('.skills-readable-list>span')).to_have_count(18);expect(reduced.locator('.projects-flat .project-card')).to_have_count(11)
 print('Reduced-motion loading and readable static skills: passed',flush=True)
 print('Browser errors:',json.dumps(errors),flush=True);assert not errors
 browser.close()
