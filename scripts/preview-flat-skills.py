from playwright.sync_api import sync_playwright,expect
with sync_playwright() as p:
 b=p.chromium.launch(channel='chrome',headless=True,args=['--enable-webgl','--enable-unsafe-swiftshader'])
 page=b.new_page(viewport={'width':1440,'height':820})
 page.goto('http://localhost:3000',wait_until='domcontentloaded');expect(page.locator('.site-preloader')).to_have_count(0,timeout=60000)
 for w,h in [(1440,820),(390,844),(320,667)]:
  page.set_viewport_size({'width':w,'height':h});page.locator('#skills').scroll_into_view_if_needed();page.wait_for_timeout(300)
  print(w,page.locator('.flat-skill').evaluate_all('els=>els.map(e=>{const b=e.getBoundingClientRect();return {text:e.textContent,left:b.left,right:b.right}}).filter(r=>r.left<0||r.right>innerWidth)'),flush=True)
  page.locator('#skills').screenshot(path=f'.playwright/flat-skills-{w}.png')
  print('Overlaps',page.locator('.flat-skill,.flat-orbit-core').evaluate_all('els=>{let out=[];for(let i=0;i<els.length;i++)for(let j=i+1;j<els.length;j++){let a=els[i].getBoundingClientRect(),b=els[j].getBoundingClientRect();if(a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top)out.push([els[i].textContent,els[j].textContent])}return out}'),flush=True)
 page.set_viewport_size({'width':390,'height':844});page.locator('#skills').scroll_into_view_if_needed()
 page.get_by_role('button',name='TypeScript',exact=True).click();page.locator('#skills').screenshot(path='.playwright/flat-skills-description.png')
 b.close()
