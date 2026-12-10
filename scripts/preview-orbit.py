from playwright.sync_api import sync_playwright,expect
from pathlib import Path
Path('.playwright').mkdir(exist_ok=True)
with sync_playwright() as p:
 b=p.chromium.launch(channel='chrome',headless=True,args=['--enable-webgl','--enable-unsafe-swiftshader'])
 page=b.new_page(viewport={'width':1440,'height':820}); errors=[]
 page.on('pageerror',lambda e:errors.append(str(e)))
 page.goto('http://localhost:3001',wait_until='networkidle',timeout=120000)
 expect(page.locator('.site-preloader')).to_have_count(0,timeout=60000)
 page.locator('#skills').scroll_into_view_if_needed();page.wait_for_timeout(3000)
 page.screenshot(path='.playwright/orbit-desktop.png')
 print('Orbit labels',page.locator('.orbit-label').count(), 'errors',errors,flush=True)
 page.locator('.orbit-label').filter(has_text='TypeScript').click(force=True);page.wait_for_timeout(1800)
 page.screenshot(path='.playwright/orbit-detail.png')
 mobile=b.new_page(viewport={'width':390,'height':667},is_mobile=True,has_touch=True)
 mobile.goto('http://localhost:3001',wait_until='networkidle',timeout=120000)
 expect(mobile.locator('.site-preloader')).to_have_count(0,timeout=60000)
 mobile.locator('#skills').scroll_into_view_if_needed();mobile.wait_for_timeout(3000)
 mobile.screenshot(path='.playwright/orbit-mobile.png',full_page=False)
 print('mobile',mobile.locator('.orbit-label').count(),flush=True)
 b.close()
