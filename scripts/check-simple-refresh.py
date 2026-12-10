"""Targeted checks for sourced covers, the 2D skill map, and portrait compositing."""
from pathlib import Path
import io,json,re
from PIL import Image,ImageChops
from playwright.sync_api import sync_playwright,expect
BASE='http://localhost:3000'
with sync_playwright() as p:
 b=p.chromium.launch(channel='chrome',headless=True,args=['--enable-webgl','--enable-unsafe-swiftshader'])
 page=b.new_page(viewport={'width':1440,'height':820});errors=[]
 page.on('pageerror',lambda e:errors.append(str(e)))
 page.goto(BASE,wait_until='domcontentloaded');expect(page.locator('.site-preloader')).to_have_count(0,timeout=60000)
 page.evaluate('document.activeElement?.blur()')
 stage=page.locator('.portrait-stage').bounding_box();ih=min(stage['height'],stage['width']*610/409)
 cx=stage['x']+stage['width']/2;cy=stage['y']+stage['height']-ih+ih*.35
 page.mouse.move(cx,cy);page.wait_for_timeout(400)
 assert float(page.locator('.portrait-reveal').evaluate('e=>getComputedStyle(e).opacity'))>0
 assert int(page.locator('.hero-liquid-cursor').evaluate('e=>getComputedStyle(e).zIndex'))<int(page.locator('.portrait-stage').evaluate('e=>getComputedStyle(e).zIndex'))
 assert page.locator('.liquid-portrait image').get_attribute('clip-path')
 page.evaluate('document.querySelectorAll("svg").forEach(s=>s.pauseAnimations?.())')
 crop={'x':cx-20,'y':cy-20,'width':40,'height':40}
 first=Image.open(io.BytesIO(page.screenshot(clip=crop)))
 page.locator('.hero-liquid-cursor').evaluate('e=>e.style.visibility="hidden"')
 second=Image.open(io.BytesIO(page.screenshot(clip=crop)))
 assert ImageChops.difference(first,second).getbbox() is None,'Colored liquid altered face pixels'
 page.locator('.hero-liquid-cursor').evaluate('e=>e.style.visibility="visible"')
 page.screenshot(path='.playwright/face-reveal-untinted.png')
 page.mouse.move(130,400);page.wait_for_timeout(400)
 assert float(page.locator('.hero-liquid-cursor').evaluate('e=>getComputedStyle(e).opacity'))>0
 page.screenshot(path='.playwright/background-liquid-retained.png')
 print('PASS Untinted robot face: pixel-identical with colored background layer on/off; background liquid retained',flush=True)
 for w,h in [(1440,820),(768,900),(390,844),(320,667)]:
  page.set_viewport_size({'width':w,'height':h});page.locator('.flat-orbit').scroll_into_view_if_needed();page.wait_for_timeout(100)
  expect(page.get_by_role('heading',name='Skills',exact=True)).to_have_count(1)
  expect(page.locator('.flat-skill')).to_have_count(18);expect(page.locator('#skills canvas')).to_have_count(0)
  assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
  overlaps=page.locator('.flat-skill,.flat-orbit-core').evaluate_all('els=>{let out=[];for(let i=0;i<els.length;i++){let a=els[i].getBoundingClientRect();if(a.left<0||a.right>innerWidth)out.push(els[i].textContent);for(let j=i+1;j<els.length;j++){let b=els[j].getBoundingClientRect();if(a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top)out.push([els[i].textContent,els[j].textContent])}}return out}')
  assert not overlaps,(w,overlaps)
  target=page.get_by_role('button',name='React',exact=True);target.scroll_into_view_if_needed();before=page.evaluate('scrollY');shape=page.locator('.flat-orbit').bounding_box()
  target.click();expect(page.get_by_role('region',name='React details')).to_have_count(1)
  after=page.evaluate('scrollY');assert abs(before-after)<1,(w,before,after)
  assert page.locator('.flat-orbit').bounding_box()==shape
  assert page.locator('.flat-skill-detail').evaluate('e=>getComputedStyle(e).position')=='relative'
  assert page.url==BASE+'/'
  page.locator('.flat-skill-detail').focus();page.keyboard.press('Escape');expect(page.locator('.flat-skill-detail')).to_have_count(0)
 print('PASS 2D skills: 18 readable names, no clipping/overlaps at 4 widths, inline descriptions without camera or page movement',flush=True)
 mobile=b.new_page(viewport={'width':390,'height':844},is_mobile=True,has_touch=True,reduced_motion='reduce')
 mobile.on('pageerror',lambda e:errors.append(str(e)))
 mobile.goto(BASE);expect(mobile.locator('.site-preloader')).to_have_count(0,timeout=60000)
 mobile.get_by_role('button',name='Python',exact=True).tap();expect(mobile.get_by_role('region',name='Python details')).to_have_count(1)
 mobile.get_by_role('button',name='Next skill',exact=True).tap();expect(mobile.get_by_role('region',name='LangChain details')).to_have_count(1)
 mobile.get_by_role('button',name='Back to orbit',exact=True).tap();expect(mobile.locator('.flat-skill-detail')).to_have_count(0)
 mobile.close();print('PASS Touch selection, inline next/previous controls, reduced-motion experience',flush=True)
 audit=b.new_page(reduced_motion='reduce');audit.on('pageerror',lambda e:errors.append(str(e)))
 rows=json.loads(Path('public/projects/image-credits.json').read_text())
 assert len(rows)==13 and len({r['asset'] for r in rows})==13
 for row in rows:
  response=audit.goto(BASE+'/projects/'+row['slug'],wait_until='domcontentloaded');assert response.status==200
  expect(audit.locator('.site-preloader')).to_have_count(0,timeout=60000)
  image=audit.locator('.case-cover img');expect(image).to_be_visible()
  image.evaluate('e=>e.decode()');assert image.evaluate('e=>e.naturalWidth')>0
  assert row['asset'] in image.get_attribute('src') or row['asset'].replace('/','%2F') in image.get_attribute('src')
  assert not re.search('[\u00c0-\u024f\u0600-\u06ff\ufffd]',audit.locator('body').inner_text())
  local=Image.open(Path('public')/row['asset'].lstrip('/'));assert local.width>=1000
  print('PASS Cover',row['slug'],flush=True)
 assert not errors,errors
 print('PASS All 13 sourced covers load on case studies; English remains clean; zero browser errors',flush=True)
 b.close()
