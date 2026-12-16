# -*- coding: utf-8 -*-
"""مولّد فيديو المستويات: شرائح HTML مصوّرة + صوت edge-tts + تجميع ffmpeg.

  python3 mkvideo.py ai 709            # مستوى واحد
  python3 mkvideo.py ai 709-713        # مجموعة
"""
import asyncio
import os
import subprocess
import sys
import tempfile
import time

SRC = os.path.dirname(os.path.abspath(__file__))
os.environ.setdefault('BM_OUT', '/tmp/scratch')
sys.path.insert(0, SRC)
from nd_index import COURSES  # noqa: E402
try:
    from nd_code import CODE
except Exception:
    CODE = {}

VOICE = 'ar-EG-ShakirNeural'
RATE = '+0%'
W, H = 1280, 720
FONT = 'file://' + os.path.join(SRC, 'fonts', 'PlexSansArabic-600.ttf')
FONT_B = 'file://' + os.path.join(SRC, 'fonts', 'PlexSansArabic-700.ttf')
MONO = os.path.join(SRC, 'fonts', 'PlexMono-400.ttf')
CHROME = 'google-chrome-stable'
INTRO = '/tmp/intro.mp4'

AR = '\u0660\u0661\u0662\u0663\u0664\u0665\u0666\u0667\u0668\u0669'


def ar(n):
    return ''.join(AR[int(d)] for d in str(n))


def esc(s):
    return (s.replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;'))


CSS = """
@font-face{font-family:Ar;src:url('%s');font-weight:600}
@font-face{font-family:Ar;src:url('%s');font-weight:700}
*{margin:0;padding:0;box-sizing:border-box}
body{width:%dpx;font-family:Ar,sans-serif;direction:rtl;background:#05070f}
.slide{width:%dpx;height:%dpx;position:relative;overflow:hidden;
 background:radial-gradient(120%% 90%% at 78%% 12%%,#16305e 0%%,#0a1330 45%%,#05070f 100%%);color:#eef2ff}
.badge{position:absolute;top:26px;left:26px;border:2px solid #d8a53a;border-radius:12px;
 padding:8px 16px;color:#e8c777;font-weight:700;font-size:26px;background:rgba(6,10,24,.55)}
.chip{position:absolute;top:30px;right:30px;color:#9fb0d0;font-size:22px;
 border:1px solid rgba(255,255,255,.22);border-radius:999px;padding:6px 16px}
.wrap{position:absolute;right:90px;left:90px;top:150px}
h1{font-size:52px;line-height:1.35;font-weight:700;color:#fff;margin-bottom:26px}
ul{list-style:none}
li{font-size:31px;line-height:1.6;margin:14px 0;padding-right:30px;position:relative;color:#dde5f7}
li:before{content:'';position:absolute;right:0;top:18px;width:12px;height:12px;border-radius:50%%;background:#d8a53a}
.lede{font-size:34px;line-height:1.75;color:#cfd9ef}
.pill{display:inline-block;margin-top:26px;border:2px solid #d8a53a;color:#e8c777;
 border-radius:10px;padding:10px 20px;font-size:24px}
.code{margin-top:10px;background:#0b1020;border:1px solid #26304d;border-radius:10px;
 padding:22px 26px;direction:ltr;text-align:left;font-family:mono;font-size:26px;line-height:1.6;
 color:#c9e6ff;min-height:250px}
.foot{position:absolute;bottom:26px;left:0;right:0;text-align:center;color:#5f6f92;font-size:20px;letter-spacing:2px}
"""


def slide_html(head, lines=None, lede=None, pill=None, level=None, total=None, codebox=False):
    b = ['<div class="badge">برمجة في دقيقة</div>']
    if level is not None:
        b.append('<div class="chip">المستوى %s من %s</div>' % (ar(level), ar(total)))
    b.append('<div class="wrap"><h1>%s</h1>' % esc(head))
    if lede:
        b.append('<p class="lede">%s</p>' % esc(lede))
    if lines:
        b.append('<ul>%s</ul>' % ''.join('<li>%s</li>' % esc(x) for x in lines))
    if codebox:
        b.append('<div class="code" id="code"></div>')
    if pill:
        b.append('<div class="pill">%s</div>' % esc(pill))
    b.append('</div><div class="foot">OMAR HANI</div>')
    return '<div class="slide">%s</div>' % ''.join(b)


def page(blocks):
    return ('<!doctype html><html dir="rtl"><head><meta charset="utf-8"><style>%s</style></head><body>%s</body></html>'
            % (CSS % (FONT, FONT_B, W, W, H), ''.join(blocks)))


def shoot(html, outdir, count):
    """صورة واحدة طويلة فيها كل الشرائح، وبعدها نقصّها."""
    with tempfile.NamedTemporaryFile('w', suffix='.html', delete=False, encoding='utf-8') as f:
        f.write(html)
        p = f.name
    tall = os.path.join(outdir, 'all.png')
    subprocess.run([CHROME, '--headless=new', '--disable-gpu', '--no-sandbox', '--hide-scrollbars',
                    '--force-device-scale-factor=1', '--window-size=%d,%d' % (W, H * count),
                    '--virtual-time-budget=2500', '--screenshot=' + tall, 'file://' + p],
                   check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    os.unlink(p)
    from PIL import Image
    im = Image.open(tall)
    outs = []
    for i in range(count):
        crop = im.crop((0, i * H, W, (i + 1) * H))
        o = os.path.join(outdir, 's%02d.png' % i)
        crop.save(o)
        outs.append(o)
    os.unlink(tall)
    return outs


def tts(text, out_mp3):
    import edge_tts
    if os.path.exists(out_mp3) and os.path.getsize(out_mp3) > 2000:
        return out_mp3

    async def run():
        await edge_tts.Communicate(text, VOICE, rate=RATE).save(out_mp3)

    last = None
    for attempt in range(6):
        try:
            asyncio.run(run())
            if os.path.getsize(out_mp3) > 2000:
                return out_mp3
        except Exception as e:
            last = e
        time.sleep(2 + attempt * 3)
    raise RuntimeError('tts failed: %s' % last)


def dur(path):
    out = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration',
                          '-of', 'csv=p=0', path], capture_output=True, text=True).stdout.strip()
    return float(out or 0)


def trim(text, n):
    words = str(text).split()
    if len(words) <= n:
        return text
    return ' '.join(words[:n]).rstrip('،,') + '…'


def code_frames(bg_png, lines, outdir, seconds, fps=6):
    """بيكتب الكود حرف حرف على خلفية الشريحة — إطار بإطار.
    الصندوق على قد الكود، والكتابة بتكبر جواه."""
    from PIL import Image, ImageDraw, ImageFont
    base = Image.open(bg_png).convert('RGB')
    font = ImageFont.truetype(MONO, 26)
    text = '\n'.join(lines)
    total = len(text)
    nframes = max(int(seconds * fps), 12)
    x0, y0 = 106, 262
    lh = 42
    frames_dir = os.path.join(outdir, 'frames')
    os.makedirs(frames_dir, exist_ok=True)
    for i in range(nframes):
        k = min(total, int(total * (i + 1) / nframes))
        img = base.copy()
        dd = ImageDraw.Draw(img)
        shown = text[:k].split('\n')
        box = (78, y0 - 26, 1202, y0 + max(1, len(shown)) * lh + 20)
        dd.rounded_rectangle(box, radius=14, fill=(11, 16, 32), outline=(38, 48, 77), width=2)
        for li, line in enumerate(shown):
            dd.text((x0, y0 + li * lh), line, font=font, fill=(201, 230, 255))
        last_line = shown[-1] if shown else ''
        cx = x0 + int(len(last_line) * 15.6) + 2
        cy = y0 + (len(shown) - 1) * lh
        dd.rectangle([cx, cy, cx + 11, cy + 30], fill=(216, 165, 58))
        img.save(os.path.join(frames_dir, 'f%04d.png' % i), compress_level=1)
    return frames_dir, nframes, fps


def slides_for(L, idx, total):
    out = [{'kind': 'text', 'head': L['title'], 'lede': L['lede'], 'nar': L['lede']}]
    code = CODE.get(L['n'])
    if code:
        out.append({'kind': 'code', 'head': 'الكود', 'code': code,
                    'nar': 'الكود ده هو اللي هتكتبه في المستوى ده. ' + trim(' '.join(code), 30)})
    for s in L['secs']:
        bullets = [trim(b, 11) for b in s['ul'][:3]]
        if not bullets:
            bullets = [trim(p, 12) for p in s['p'][:2]]
        out.append({'kind': 'text', 'head': s['h'], 'lines': bullets,
                    'nar': trim(' '.join(s['p'][:2]) if s['p'] else s['h'], 55)})
    out.append({'kind': 'text', 'head': 'المطلوب منك', 'pill': trim(L['ex'], 18),
                'nar': 'المطلوب منك: ' + trim(L['ex'], 40)})
    for s in out:
        s['level'] = idx
        s['total'] = total
    return out



def tts_many(texts, paths):
    """كل الشرائح بصوت واحد بالتوازي (أسرع بكتير)."""
    import edge_tts
    todo = [(t, p) for t, p in zip(texts, paths)
            if not (os.path.exists(p) and os.path.getsize(p) > 2000)]
    if not todo:
        return paths

    async def one(t, p):
        for attempt in range(6):
            try:
                await edge_tts.Communicate(t, VOICE, rate=RATE).save(p)
                if os.path.getsize(p) > 2000:
                    return
            except Exception:
                pass
            await asyncio.sleep(2 + attempt * 3)
        raise RuntimeError('tts failed: %s' % p[:40])

    async def all_():
        await asyncio.gather(*[one(t, p) for t, p in todo])

    asyncio.run(all_())
    return paths


def build(course, n, outroot):
    C = [c for c in COURSES if c['id'] == course][0]
    L = [x for x in C['lessons'] if x['n'] == n][0]
    idx = n - C['first'] + 1
    total = len(C['lessons'])
    outdir = os.path.join(outroot, '%s-%d' % (course, n))
    os.makedirs(outdir, exist_ok=True)
    slides = slides_for(L, idx, total)
    htmls = []
    for s in slides:
        htmls.append(slide_html(s['head'], s.get('lines'), s.get('lede'), s.get('pill'),
                                s['level'], s['total'], codebox=False))
    want = [os.path.join(outdir, 's%02d.png' % i) for i in range(len(slides))]
    src_m = max([os.path.getmtime(os.path.join(SRC, f)) for f in os.listdir(SRC)
                 if f.startswith('nd_') or f in ('newdata.py', 'fix_data.py')] or [0])
    if all(os.path.exists(x) and os.path.getmtime(x) > src_m for x in want):
        pngs = want
    else:
        pngs = shoot(page(htmls), outdir, len(slides))
    mp3s = [os.path.join(outdir, 's%02d.mp3' % i) for i in range(len(slides))]
    vdir = os.environ.get('BM_VOICE', '')
    if vdir:
        # صوت معتمد خارجي: <BM_VOICE>/<lesson>/sNN.wav لكل شريحة — ممنوع الرجوع لـedge-tts
        slug = C['file'](n).replace('.html', '')   # مثال: ai-01
        for i in range(len(slides)):
            w = None
            for folder in (slug, '%s-%d' % (course, n)):
                cand = os.path.join(vdir, folder, 's%02d.wav' % i)
                if os.path.exists(cand) and os.path.getsize(cand) > 1000:
                    w = cand
                    break
            if not w:
                raise RuntimeError('صوت ناقص: %s شريحة %d' % (slug, i))
            mp3s[i] = w
    else:
        tts_many([s['nar'] for s in slides], mp3s)
    jobs = []
    for i, s in enumerate(slides):
        mp3 = mp3s[i]
        d = max(dur(mp3) + 0.3, 1.0)
        seg = os.path.join(outdir, 's%02d.mp4' % i)
        if (os.path.exists(seg) and os.path.getsize(seg) > 20000
                and os.path.getmtime(seg) >= os.path.getmtime(pngs[i])
                and os.path.getmtime(seg) >= os.path.getmtime(mp3)):
            continue
        jobs.append((i, s, mp3, d, seg, pngs[i]))

    from concurrent.futures import ThreadPoolExecutor

    def make(job):
        i, s, mp3, d, seg, png = job
        if s['kind'] == 'code':
            fdir, nf, fps = code_frames(png, s['code'], outdir, d)
            subprocess.run(['ffmpeg', '-v', 'error', '-y', '-framerate', str(fps), '-i',
                            os.path.join(fdir, 'f%04d.png'), '-i', mp3, '-t', '%.2f' % d,
                            '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '23',
                            '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '96k', '-ar', '44100',
                            '-ac', '2', '-af', 'apad', seg], check=True)
        else:
            subprocess.run(['ffmpeg', '-v', 'error', '-y', '-loop', '1', '-i', png, '-i', mp3,
                            '-t', '%.2f' % d, '-r', '25', '-c:v', 'libx264', '-preset', 'ultrafast',
                            '-tune', 'stillimage', '-crf', '24', '-pix_fmt', 'yuv420p',
                            '-c:a', 'aac', '-b:a', '96k',
                            '-ar', '44100', '-ac', '2', '-af', 'apad', seg], check=True)
        return seg

    with ThreadPoolExecutor(max_workers=2) as ex:
        list(ex.map(make, jobs))
    segs = [os.path.join(outdir, 's%02d.mp4' % i) for i in range(len(slides))]
    listf = os.path.join(outdir, 'list.txt')
    with open(listf, 'w') as f:
        f.write("file '%s'\n" % INTRO)
        for x in segs:
            f.write("file '%s'\n" % x)
    clean = os.path.join(outdir, 'clean.mp4')
    # الأول بلا إعادة ترميز (أسرع بكتير) — ولو فشل نعيد الترميز
    r = subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', listf,
                        '-c', 'copy', '-movflags', '+faststart', clean], capture_output=True)
    if r.returncode != 0 or not os.path.exists(clean) or dur(clean) < 20:
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', listf,
                        '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '23', '-pix_fmt', 'yuv420p',
                        '-r', '25', '-c:a', 'aac', '-b:a', '96k', '-ar', '44100', '-ac', '2',
                        '-movflags', '+faststart', clean], check=True)
    return clean, len(slides)


def main():
    course, rng = sys.argv[1], sys.argv[2]
    nums = (list(range(int(rng.split('-')[0]), int(rng.split('-')[1]) + 1))
            if '-' in rng else [int(rng)])
    outroot = os.environ.get('OUTDIR', '/tmp/vid')
    for n in nums:
        clean, k = build(course, n, outroot)
        print('%s %d: %d slides, %.1fs, %.2fMB' % (course, n, k, dur(clean),
                                                   os.path.getsize(clean) / 1e6))


if __name__ == '__main__':
    main()
