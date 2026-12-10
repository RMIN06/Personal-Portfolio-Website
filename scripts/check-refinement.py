import os
BASE = os.environ.get("PORTFOLIO_URL", "http://localhost:3000")
import hashlib
from pathlib import Path
from PIL import Image
from playwright.sync_api import sync_playwright, expect
out=Path('.playwright'); out.mkdir(exist_ok=True)
with sync_playwright() as p:
    browser=p.chromium.launch(channel='chrome',headless=True,args=['--enable-webgl','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    page=browser.new_page(viewport={'width':1440,'height':1000})
    errors=[]
    page.on('pageerror',lambda error:errors.append(str(error)))
    page.goto(BASE,wait_until='networkidle',timeout=120000)
    assert page.locator('.hero-grid,.hero-topline,.hero-bottom,.floating-code,.section-topline,.discipline-row,.toolkit-layout').count()==0
    assert page.locator('.site-header').evaluate('(e)=>getComputedStyle(e).position')=='absolute'
    initial=page.locator('.role-word').inner_text()
    page.wait_for_function('(initial)=>document.querySelector(".role-word").innerText!==initial',arg=initial)
    assert page.locator('.role-word').evaluate('(e)=>getComputedStyle(e).color')=='rgb(217, 255, 133)'
    box=page.locator('.portrait-stage').bounding_box()
    page.mouse.move(box['x']+box['width']/2,box['y']+box['height']*.35)
    expect(page.locator('.portrait-reveal')).to_have_css('opacity','1')
    assert 'robot' in page.locator('.liquid-portrait image').get_attribute('href')
    page.screenshot(path=str(out/'refined-hero-final.png'))
    print('Clean hero, high-contrast typewriter, robot reveal: passed',flush=True)
    page.locator('#about').scroll_into_view_if_needed()
    expect(page.locator('.identity-physics canvas')).to_be_visible(timeout=45000)
    page.wait_for_timeout(2400)
    card=page.locator('.identity-physics canvas')
    card.screenshot(path=str(out/'card-rest.png'))
    bounds=card.bounding_box()
    page.mouse.move(bounds['x']+bounds['width']/2,bounds['y']+bounds['height']*.7)
    page.mouse.down()
    page.mouse.move(bounds['x']+bounds['width']/2+110,bounds['y']+bounds['height']*.7+25,steps=20)
    page.wait_for_timeout(450)
    card.screenshot(path=str(out/'card-pulled.png'))
    page.mouse.up()
    page.wait_for_timeout(1200)
    card.screenshot(path=str(out/'card-released.png'))
    def centroid(path):
        img=Image.open(path).convert('RGB'); pixels=img.load(); xs=[]
        for y in range(int(img.height*.35),img.height):
            for x in range(img.width):
                r,g,b=pixels[x,y]
                if max(r,g,b)<90: xs.append(x)
        return sum(xs)/max(1,len(xs))
    before=centroid(out/'card-rest.png'); pulled=centroid(out/'card-pulled.png'); released=centroid(out/'card-released.png')
    assert abs(pulled-before)>35, f'Card drag: {before}, {pulled}'
    assert abs(released-pulled)>8, f'Card release physics: {pulled}, {released}'
    assert page.locator('.site-header').bounding_box()['y']<0
    print('Card: pull, rope displacement, release swing; navigation clears sections: passed',before,pulled,released,flush=True)
    page.locator('#projects').scroll_into_view_if_needed()
    page.wait_for_timeout(700)
    page.locator('.project-stage').hover()
    page.mouse.wheel(640,0)
    page.wait_for_function('document.querySelector(".horizontal-project-scroll").scrollLeft>500')
    page.wait_for_timeout(700)
    page.get_by_role('button',name='View as a grid').click()
    expect(page.locator('.projects-flat .project-card')).to_have_count(11)
    page.get_by_role('link',name='Explore UniLens',exact=True).click()
    expect(page).to_have_url(BASE+'/projects/unilens')
    page.get_by_role('link',name='Back to work').click()
    print('Horizontal scroll cylinder, grid, project routes: passed',flush=True)
    page.locator('#skills').scroll_into_view_if_needed()
    expect(page.locator('.skills-canvas canvas')).to_be_visible(timeout=45000)
    page.wait_for_timeout(1800)
    skills=page.locator('.skills-canvas canvas')
    skills.screenshot(path=str(out/'skills-before.png'))
    page.get_by_role('button',name='Spin React',exact=True).focus()
    page.keyboard.press('Enter')
    page.wait_for_timeout(220)
    skills.screenshot(path=str(out/'skills-impulse.png'))
    assert (out/'skills-before.png').read_bytes()!=(out/'skills-impulse.png').read_bytes()
    page.get_by_role('button',name='Reset skill objects').click()
    page.wait_for_timeout(500)
    page.screenshot(path=str(out/'refined-skills-final.png'))
    page.locator('#connect').scroll_into_view_if_needed()
    page.wait_for_timeout(900)
    page.get_by_role('button',name='Copy email address').click()
    expect(page.locator('.copy-status')).to_contain_text('Copied')
    for id in ['about','connect']:
        box=page.locator('#'+id).bounding_box(); assert abs(box['x'])<1 and abs(box['width']-1440)<1
        assert page.locator('#'+id).evaluate('(e)=>getComputedStyle(e).borderRadius')=='0px'
    links=page.locator('a[download]').evaluate_all('(links)=>links.map(a=>a.getAttribute("href"))')
    assert all(link=='/Muhammad_Ibrahim_resume.pdf' for link in links)
    pdf=page.request.get(BASE+'/Muhammad_Ibrahim_resume.pdf')
    assert hashlib.sha256(pdf.body()).digest()==hashlib.sha256(Path('public/Muhammad_Ibrahim_resume.pdf').read_bytes()).digest()
    print('Physical skills, keyboard impulses, reset, full-bleed sections, copy, updated PDF: passed',flush=True)
    page.goto(BASE,wait_until='networkidle')
    page.get_by_role('button',name='Reduce motion effects').click()
    expect(page.locator('.skills-static-grid .static-skill')).to_have_count(18)
    expect(page.locator('.projects-flat .project-card')).to_have_count(11)
    expect(page.locator('.identity-physics canvas,.skills-canvas canvas')).to_have_count(0)
    for width in [320,390,640,768,1440]:
        page.set_viewport_size({'width':width,'height':900})
        for section in ['hero','about','projects','skills','connect']:
            page.locator('#'+section).scroll_into_view_if_needed()
            assert not page.evaluate('document.documentElement.scrollWidth>innerWidth'),f'{width}px overflow at {section}'
    print('Reduced-motion fallback and responsive 320/390/640/768/1440px: passed',flush=True)
    mobile=browser.new_page(viewport={'width':390,'height':844},is_mobile=True,has_touch=True)
    mobile.on('pageerror',lambda error:errors.append(str(error)))
    mobile.goto(BASE,wait_until='networkidle')
    mobile.get_by_role('button',name='Open navigation').tap()
    mobile.get_by_role('navigation',name='Mobile navigation').get_by_role('link',name='Work').tap()
    expect(mobile.get_by_role('navigation',name='Mobile navigation')).to_have_count(0)
    mobile.get_by_role('button',name='Next project').tap()
    mobile.wait_for_function('document.querySelector(".horizontal-project-scroll").scrollLeft>200')
    mobile.locator('#skills').scroll_into_view_if_needed()
    expect(mobile.locator('.skills-canvas canvas')).to_be_visible(timeout=45000)
    mobile.wait_for_timeout(1500)
    mobile.screenshot(path=str(out/'refined-mobile-skills-final.png'))
    print('Mobile menu, project touch controls, 3D skills: passed',flush=True)
    print('Runtime errors:',errors,flush=True)
    assert not errors
    browser.close()
