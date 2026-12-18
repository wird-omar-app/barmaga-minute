#!/usr/bin/env python3
"""يتأكد من النشر بعد الـpush: ينزّل كل ملف اتغيّر في الكوميت من الموقع
ويقارن الحجم والـsha256 باللي media.json / version.json بيعلنوه.

الاستخدام: python3 tools/verify_deploy.py [commit] [--wait ثواني]
يفشل (exit 1) لو أي ملف مش مطابق.
"""
import hashlib, json, sys, time, urllib.request

BASE = 'https://wird-omar-app.github.io/barmaga-minute/'

def fetch(path, tries=1, pause=5):
    url = path if path.startswith('http') else BASE + path
    last = None
    for i in range(tries):
        try:
            req = urllib.request.Request(url + ('?cb=%d' % time.time() if '?' not in url else ''),
                                         headers={'Cache-Control': 'no-cache', 'User-Agent': 'verify_deploy'})
            with urllib.request.urlopen(req, timeout=90) as r:
                return r.read()
        except Exception as e:
            last = e
            time.sleep(pause)
    raise RuntimeError('فشل تنزيل %s: %s' % (url, last))

def main():
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    wait = 0
    for a in sys.argv[1:]:
        if a.startswith('--wait'):
            wait = int(a.split('=', 1)[1]) if '=' in a else 180
    rev = args[0] if args else 'HEAD'
    import subprocess
    changed = subprocess.run(['git', 'diff-tree', '-r', '--no-commit-id', '--name-only', rev],
                             capture_output=True, text=True).stdout.split()
    local_media = json.loads(subprocess.run(['git', 'show', rev + ':media.json'],
                                            capture_output=True, text=True).stdout or '{}')
    want = {}
    for pk in local_media.get('packs', []):
        for f in pk.get('files', []):
            want[f['p']] = f

    # استنى لحد ما الموقع يقدّم نفس media.json اللي في الكوميت
    deadline = time.time() + wait
    local_bytes = subprocess.run(['git', 'show', rev + ':media.json'], capture_output=True).stdout
    while True:
        try:
            served = fetch('media.json')
            if served.strip() == local_bytes.strip():
                print('media.json: مطابق للكوميت'); break
        except Exception as e:
            print('media.json: ' + str(e))
        if time.time() > deadline:
            print('media.json: لسه مش مطابق بعد %ds' % wait); served = None; break
        time.sleep(15)

    # المدخلات اللي اتغيّر حجمها/هاشها/رابطها في المانيفست لازم تتحقق كمان،
    # حتى لو مسار الملف نفسه مش من ضمن الملفات المتغيّرة في الكوميت.
    prev = {}
    pv = subprocess.run(['git', 'show', rev + '^:media.json'], capture_output=True, text=True)
    if pv.returncode == 0:
        try:
            for pk in json.loads(pv.stdout).get('packs', []):
                for f in pk.get('files', []):
                    prev[f['p']] = f
        except Exception:
            prev = {}
    targets = [c for c in changed if c in want]
    for pth, e in want.items():
        o = prev.get(pth, {})
        if (o.get('s') != e.get('s') or o.get('h') != e.get('h')
                or (o.get('u') or '') != (e.get('u') or '')) and pth not in targets:
            targets.append(pth)

    bad = []
    if served is None:
        bad.append('media.json')
    for path in targets:
        if path in want:
            e = want[path]
            data = fetch((e.get('u') or '').strip() or path, tries=3, pause=10)
            h = hashlib.sha256(data).hexdigest()
            ok = (len(data) == e.get('s') and h == e.get('h'))
            print('%s %s: %d بايت · %s' % ('PASS' if ok else 'FAIL', path, len(data), h))
            if not ok:
                bad.append(path)
    if 'barmaga.apk' in changed:
        vlocal = json.loads(subprocess.run(['git', 'show', rev + ':version.json'],
                                           capture_output=True, text=True).stdout)
        vserved = json.loads(fetch('version.json', tries=3, pause=10))
        ok = all(vserved.get(k) == vlocal.get(k) for k in ('versionCode', 'versionName', 'size', 'sha256'))
        print('%s version.json: %s / %s' % ('PASS' if ok else 'FAIL', vserved.get('versionCode'), vserved.get('versionName')))
        if not ok:
            bad.append('version.json')
        data = fetch('barmaga.apk', tries=3, pause=10)
        h = hashlib.sha256(data).hexdigest()
        ok = (len(data) == vlocal.get('size') and h == vlocal.get('sha256'))
        print('%s barmaga.apk: %d بايت · %s' % ('PASS' if ok else 'FAIL', len(data), h))
        if not ok:
            bad.append('barmaga.apk')

    if bad:
        print('FAILED: ' + ', '.join(bad))
        return 1
    print('ALL PASS')
    return 0

if __name__ == '__main__':
    sys.exit(main())
