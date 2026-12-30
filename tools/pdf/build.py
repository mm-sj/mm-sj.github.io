"""quick/index.html(문서형 포트폴리오)을 받아 A4 인쇄용 HTML 두 벌(제출용·웹 공개용)을 만든다.

사용: PHONE=010-0000-0000 python3 tools/pdf/build.py public/quick/index.html render
PHONE이 없으면 제출용에도 전화번호가 들어가지 않는다. 번호는 공개 레포라 코드에 적지 않는다.
"""
import os, re, sys
from pathlib import Path

SRC, OUT = sys.argv[1], sys.argv[2]
HERE = Path(__file__).parent
PHONE = os.environ.get('PHONE', '')
src = Path(SRC).read_text(encoding='utf-8')
css = (HERE / 'print.css').read_text(encoding='utf-8')
stamp = (HERE / 'stamp.svg').read_text(encoding='utf-8')
SSAFY = 'SSAFY 14TH · AWARD · 2026 · ' * 2
STAMPS = {
    'jabis': ('자율 프로젝트', '우수상', SSAFY),
    'docq': ('공통 프로젝트', '최우수상', SSAFY),
    'wyd': ('특화 프로젝트', '우수상', SSAFY),
    'fridge': ('팀 프로젝트', '우수상', 'LG K-NEWDEAL · AX TRACK · 2026 · ' * 2),
}


def build(phone: str) -> str:
    s = re.sub(r'<script[\s\S]*?</script>', '', src)
    s = re.sub(r'<header class="topbar">[\s\S]*?</header>', '', s)
    s = re.sub(r'<footer>[\s\S]*?</footer>', '', s)
    s = re.sub(r'<span class="ms">[^<]*</span>', '', s)  # 아이콘 폰트는 PDF에서 뺀다
    s = s.replace('../assets/', 'assets/').replace(' loading="lazy"', '')
    s = re.sub(r'<video[^>]*poster="([^"]+)"[^>]*aria-label="([^"]*)"[^>]*></video>', r'<img src="\1" alt="\2">', s)
    contact = '<div class="contact">\n<h1>오창민</h1>' + (f'<span>{phone}</span>' if phone else '') + \
        '<span>dhckdals1104@naver.com</span><a href="https://github.com/mm-sj">github.com/mm-sj</a>' \
        '<a href="https://mm-sj.github.io/"><b>mm-sj.github.io</b></a></div>'
    s = re.sub(r'<div class="contact">[\s\S]*?<span class="toast"[^>]*></span>\s*</div>', lambda m: contact, s, count=1)
    # 버튼 → 주소가 보이는 링크
    s = re.sub(r'<a class="btn[^"]*" href="https://(?:www\.)?([^"]+)"[^>]*><span>([\s\S]*?)</span></a>',
               lambda m: f'<a class="plink" href="https://{m[1]}">{m[2]}<i>{m[1].replace("youtube.com/watch?v=", "youtu.be/")}</i></a>', s)
    for pid, (l1, l2, ring) in STAMPS.items():
        svg = stamp.replace('__ID__', pid).replace('__L1__', l1).replace('__L2__', l2).replace('__RING__', ring)
        s = s.replace(f'id="{pid}">', f'id="{pid}"><span class="stamp">{svg}</span>', 1)
    fonts = ''.join(f'<link rel="stylesheet" href="_fonts/{f}.css">' for f in [
        *(f'ibm-plex-sans-kr/{w}' for w in (400, 500, 600, 700)), 'hahmlet/700', 'ibm-plex-mono/400', 'ibm-plex-mono/500'])
    s = re.sub(r'<link rel="(?:stylesheet|preconnect)"[^>]*>', '', s)
    return s.replace('</head>', fonts + '<style>\n' + css + '\n</style>\n</head>', 1)


Path(OUT, 'print.html').write_text(build(PHONE), encoding='utf-8')
Path(OUT, 'print-web.html').write_text(build(''), encoding='utf-8')
