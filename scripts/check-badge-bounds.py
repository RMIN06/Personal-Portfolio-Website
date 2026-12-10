from pathlib import Path
from playwright.sync_api import sync_playwright,expect
from PIL import Image
out=Path('.playwright')
with sync_playwright() as p:
    browser=p.chromium.launch(channel='chrome',headless=True,args=['--enable-webgl','--enable-unsafe-swiftshader'])
    for width,height in [(1440,820),(390,667)]:
        page=browser.new_page(viewport={'width':width,'height':height},reduced_motion='reduce')
        errors=[]
        page.on('pageerror',lambda error:errors.append(str(error)))
        page.goto('http://localhost:3000',wait_until='domcontentloaded')
        expect(page.locator('.site-preloader')).to_have_count(0,timeout=30000)
        page.get_by_role('button',name='Enable motion effects').click()
        page.locator('#about').scroll_into_view_if_needed()
        target=page.locator('[data-grab-badge]')
        expect(target).to_be_visible(timeout=30000)
        page.wait_for_timeout(500)
        for x,y in [(8,8),(width-8,height-8)]:
            box=target.bounding_box()
            page.mouse.move(box['x']+box['width']/2,box['y']+box['height']/2)
            page.mouse.down()
            page.mouse.move(x,y,steps=15)
            page.wait_for_timeout(300)
            path=out/f'badge-bound-{width}-{x}.png'
            page.locator('.identity-physics canvas').screenshot(path=str(path))
            page.mouse.up()
            page.wait_for_timeout(500)
            image=Image.open(path).convert('RGB');pixels=image.load()
            left=sum(max(pixels[0,py])<100 for py in range(image.height))
            right=sum(max(pixels[image.width-1,py])<100 for py in range(image.height))
            bottom=sum(max(pixels[px,image.height-1])<100 for px in range(image.width))
            assert max(left,right,bottom)<5,(width,x,left,right,bottom)
        assert not errors,errors
        print(f'Extreme badge pulls remain inside canvas: {width}px passed',flush=True)
        page.close()
    browser.close()
