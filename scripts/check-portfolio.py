import json
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

root = Path(__file__).resolve().parents[1]
out = root / '.playwright'
out.mkdir(exist_ok=True)
with sync_playwright() as p:
    browser = p.chromium.launch(channel='chrome', headless=True, args=['--enable-webgl', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
    page = browser.new_page(viewport={'width': 1440, 'height': 1000})
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.goto('http://localhost:3000', wait_until='networkidle', timeout=120000)
    expect(page.locator('.hero-sculpture canvas')).to_be_visible(timeout=45000)
    page.locator('.hero-sculpture').click()
    page.locator('.portrait-stage').hover(position={'x': 260, 'y': 240})
    expect(page.locator('.portrait-reveal')).to_have_css('opacity', '1')
    page.wait_for_timeout(1500)
    page.screenshot(path=str(out / 'desktop-hero-final.png'))
    page.get_by_role('link', name='Explore my work').click()
    page.wait_for_timeout(1200)
    page.get_by_role('button', name='Next project', exact=True).click()
    expect(page.locator('.gallery-count')).to_contain_text('02')
    page.get_by_role('button', name='Previous project', exact=True).click()
    expect(page.locator('.gallery-count')).to_contain_text('01')
    page.locator('.project-stage').focus()
    page.keyboard.press('ArrowRight')
    expect(page.locator('.gallery-count')).to_contain_text('02')
    bounds = page.locator('.project-stage').bounding_box()
    page.mouse.move(bounds['x'] + bounds['width'] / 2, bounds['y'] + bounds['height'] / 2)
    page.mouse.down()
    page.mouse.move(bounds['x'] + bounds['width'] / 2 - 150, bounds['y'] + bounds['height'] / 2, steps=12)
    page.mouse.up()
    assert '02' not in page.locator('.gallery-count').inner_text().split('/')[0], 'Drag must advance the cylinder'
    page.get_by_role('button', name='View as a grid').click()
    expect(page.locator('.projects-flat .project-card')).to_have_count(11)
    page.get_by_role('link', name='Explore UniLens', exact=True).click()
    expect(page).to_have_url('http://localhost:3000/projects/unilens')
    expect(page.get_by_role('heading', name='UniLens.')).to_be_visible()
    page.get_by_role('link', name='Back to work').click()
    expect(page).to_have_url('http://localhost:3000/#projects')
    page.get_by_role('tab', name='Think').click()
    expect(page.get_by_role('tabpanel')).to_contain_text('Python')
    page.get_by_role('tab', name='Connect', exact=False).click()
    expect(page.get_by_role('tabpanel')).to_contain_text('FastAPI')
    page.get_by_role('button', name='Copy email address').click()
    expect(page.locator('.copy-status')).to_contain_text('Copied')
    page.locator('#hero').scroll_into_view_if_needed()
    page.get_by_role('button', name='Reduce motion effects').click()
    expect(page.locator('html')).to_have_attribute('data-motion', 'reduced')
    expect(page.locator('.projects-flat .project-card')).to_have_count(11)
    expect(page.locator('.hero-section canvas')).to_have_count(0)
    print('Desktop: portrait reveal, sculpture, gallery buttons, keyboard, grid, project links, tabs, clipboard, FX toggle passed')

    for width in [320, 390, 768, 1440]:
        page.set_viewport_size({'width': width, 'height': 900})
        for section in ['hero', 'about', 'projects', 'skills', 'connect']:
            page.locator('#' + section).scroll_into_view_if_needed()
            assert not page.evaluate('document.documentElement.scrollWidth > innerWidth'), f'{width}px overflow at {section}'
    print('Responsive: 320px, 390px, 768px, 1440px passed')

    mobile = browser.new_page(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True)
    mobile.on('pageerror', lambda error: errors.append(str(error)))
    mobile.goto('http://localhost:3000', wait_until='networkidle')
    mobile.get_by_role('button', name='Open navigation').click()
    expect(mobile.get_by_role('navigation', name='Mobile navigation')).to_be_visible()
    mobile.get_by_role('navigation', name='Mobile navigation').get_by_role('link', name='Work').click()
    expect(mobile.get_by_role('navigation', name='Mobile navigation')).to_have_count(0)
    mobile.wait_for_timeout(700)
    mobile.get_by_role('button', name='Next project', exact=True).tap()
    expect(mobile.locator('.gallery-count')).to_contain_text('02')
    mobile.locator('.project-card').nth(1).get_by_role('img').wait_for(state='visible')
    mobile.wait_for_function('Array.from(document.querySelectorAll(".project-card img")).filter(i=>i.getBoundingClientRect().top < innerHeight && i.getBoundingClientRect().bottom > 0).every(i=>i.complete && i.naturalWidth > 0)')
    mobile.screenshot(path=str(out / 'mobile-projects-final.png'))
    print('Mobile: menu, anchor navigation, touch project controls, loaded PNGs passed')

    reduced = browser.new_page(viewport={'width': 390, 'height': 844}, reduced_motion='reduce')
    reduced.goto('http://localhost:3000', wait_until='networkidle')
    expect(reduced.locator('.projects-flat .project-card')).to_have_count(11)
    expect(reduced.locator('.hero-section canvas')).to_have_count(0)
    reduced.locator('#about').scroll_into_view_if_needed()
    expect(reduced.locator('.reveal-word').first).to_have_css('opacity', '1')
    print('Reduced motion: static hero, readable About, all 11 projects accessible passed')

    slugs = page.locator('.project-card').evaluate_all('(links) => links.map(a => a.getAttribute("href"))')
    for slug in slugs:
        response = page.goto('http://localhost:3000' + slug, wait_until='domcontentloaded')
        assert response.status == 200, slug
        assert page.locator('.case-title').count() == 1, slug
        image = page.locator('.case-cover img')
        image.wait_for(state='visible')
        image.evaluate('(img) => img.decode()')
        for width in [320, 390]:
            page.set_viewport_size({'width': width, 'height': 844})
            assert not page.evaluate('document.documentElement.scrollWidth > innerWidth'), f'{width}px overflow on {slug}'
    response = page.goto('http://localhost:3000/projects/does-not-exist', wait_until='domcontentloaded')
    assert response.status == 404
    print('Routes: all 11 case studies and PNGs, unknown project 404 passed')
    print('Browser errors:', json.dumps(errors))
    assert not errors
    browser.close()
