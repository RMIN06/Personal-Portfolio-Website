from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
output = root / '.playwright'
output.mkdir(exist_ok=True)
with sync_playwright() as p:
    browser = p.chromium.launch(channel='chrome', headless=True, args=['--enable-webgl', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
    page = browser.new_page(viewport={'width': 1440, 'height': 1000}, device_scale_factor=1)
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.goto('http://localhost:3000', wait_until='networkidle', timeout=120000)
    page.wait_for_timeout(2400)
    page.screenshot(path=str(output / 'desktop-hero.png'))
    page.locator('#about').scroll_into_view_if_needed()
    page.wait_for_timeout(1400)
    page.screenshot(path=str(output / 'desktop-about.png'))
    page.locator('#projects').scroll_into_view_if_needed()
    page.wait_for_timeout(1400)
    page.screenshot(path=str(output / 'desktop-projects.png'))
    page.locator('#skills').scroll_into_view_if_needed()
    page.wait_for_timeout(600)
    page.screenshot(path=str(output / 'desktop-toolkit.png'))
    page.locator('#connect').scroll_into_view_if_needed()
    page.screenshot(path=str(output / 'desktop-contact.png'))
    print('Desktop:', page.title(), 'overflow:', page.evaluate('document.documentElement.scrollWidth > innerWidth'))
    mobile = browser.new_page(viewport={'width': 390, 'height': 844}, device_scale_factor=1, is_mobile=True, has_touch=True)
    mobile.on('pageerror', lambda error: errors.append(str(error)))
    mobile.goto('http://localhost:3000', wait_until='networkidle', timeout=120000)
    mobile.wait_for_timeout(2000)
    mobile.screenshot(path=str(output / 'mobile-hero.png'), full_page=True)
    print('Mobile overflow:', mobile.evaluate('document.documentElement.scrollWidth > innerWidth'))
    mobile.goto('http://localhost:3000/projects/pocket-campus', wait_until='networkidle', timeout=120000)
    mobile.screenshot(path=str(output / 'mobile-project.png'), full_page=True)
    print('Errors:', errors)
    browser.close()
