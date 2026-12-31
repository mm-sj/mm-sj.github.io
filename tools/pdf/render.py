"""print.html → 제출용 PDF, print-web.html → 웹 공개용 PDF. 사용: render.py 제출용.pdf 웹용.pdf render"""
import subprocess, sys, time
from playwright.sync_api import sync_playwright

root = sys.argv[3] if len(sys.argv) > 3 else 'render'
FOOT = ('<div style="width:100%;margin:0 15mm;padding-top:5px;border-top:0.5px solid #d8d4cc;display:flex;justify-content:space-between;'
        'font:10px \'Noto Sans CJK KR\',\'Noto Sans KR\',sans-serif;color:#8a857d"><span>오창민 · 프론트엔드</span>'
        '<span><span class="pageNumber"></span> / <span class="totalPages"></span></span></div>')
srv = subprocess.Popen([sys.executable, '-m', 'http.server', '4310', '-d', root], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
time.sleep(1)
try:
    with sync_playwright() as p:
        try:
            b = p.chromium.launch()
        except Exception:
            b = p.chromium.launch(channel='chrome')
        for src, out in [('print.html', sys.argv[1]), ('print-web.html', sys.argv[2])]:
            pg = b.new_page()
            pg.goto(f'http://localhost:4310/{src}', wait_until='networkidle')
            pg.evaluate('document.fonts.ready')
            pg.wait_for_timeout(500)
            pg.pdf(path=out, format='A4', print_background=True, prefer_css_page_size=True,
                   display_header_footer=True, header_template='<span></span>', footer_template=FOOT)
            pg.close()
        b.close()
finally:
    srv.terminate()
