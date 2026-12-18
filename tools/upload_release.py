#!/usr/bin/env python3
"""يرفع فيديوهات كـRelease assets ويرجّع مدخلات media.json جاهزة.

محتاج توكن GitHub بصلاحية Contents: write في GITHUB_TOKEN أو GH_TOKEN.

الاستخدام:
  python3 tools/upload_release.py --tag deep-lessons --title "Deep lessons" \
      --asset media/ep04-deep.mp4 --asset /downloads/l5.mp4=ep05-deep.mp4 [--dry-run]

آمن إنه يتشغّل تاني (idempotent):
  • لو الـrelease بالتاج ده موجود بيستخدمه، مش بيعمل واحد جديد.
  • لو الـasset بنفس الاسم موجود بنفس الحجم ونفس الهاش (من ملف الحالة) بيتخطّاه.
  • لو موجود بحجم/هاش مختلف بيتمسح ويترفع من جديد.
  • كل ملف خلص بيتكتب في .release_state.json عشان إعادة التشغيل تتخطاه.

TODO (متعمّد، مش منسي): الملف بيتقرأ كله في الرام قبل الرفع. ١٧–٢٠ ميجا مش مشكلة،
لكن لو جيت لملف ٢٠٠+ ميجا لازم يتحوّل لرفع streamed بـhttp.client.
"""
import hashlib, json, os, sys, time, urllib.error, urllib.parse, urllib.request

OWNER = 'wird-omar-app'
REPO = 'barmaga-minute'
API = 'https://api.github.com'
STATE = '.release_state.json'
TRIES = 3


def token():
    return os.environ.get('GITHUB_TOKEN') or os.environ.get('GH_TOKEN') or ''


def sha256(path):
    h = hashlib.sha256()
    with open(path, 'rb') as f:
        for chunk in iter(lambda: f.read(1 << 20), b''):
            h.update(chunk)
    return h.hexdigest()


def api(method, url, data=None, ctype='application/json', ok404=False):
    """طلب للـAPI بـ٣ محاولات وbackoff. 4xx (غير 404 المسموح) بترمي فوراً."""
    last = None
    for attempt in range(TRIES):
        body = None if data is None else (data if isinstance(data, bytes) else json.dumps(data).encode())
        req = urllib.request.Request(url, data=body, method=method)
        req.add_header('Authorization', 'Bearer ' + token())
        req.add_header('Accept', 'application/vnd.github+json')
        req.add_header('X-GitHub-Api-Version', '2022-11-28')
        if body is not None:
            req.add_header('Content-Type', ctype)
        try:
            with urllib.request.urlopen(req, timeout=300) as r:
                raw = r.read()
                return r.status, (json.loads(raw) if raw else {})
        except urllib.error.HTTPError as e:
            detail = e.read().decode('utf-8', 'replace')[:300]
            if e.code == 404 and ok404:
                return 404, {}
            if 400 <= e.code < 500:
                raise RuntimeError('%s %s -> HTTP %d: %s' % (method, url, e.code, detail))
            last = 'HTTP %d: %s' % (e.code, detail)
        except Exception as e:
            last = str(e)
        if attempt < TRIES - 1:
            time.sleep(2 * (attempt + 1))
    raise RuntimeError('%s %s فشل بعد %d محاولات: %s' % (method, url, TRIES, last))


def load_state():
    try:
        return json.load(open(STATE, encoding='utf-8'))
    except Exception:
        return {}


def save_state(st):
    try:
        json.dump(st, open(STATE, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    except Exception:
        pass


def main():
    dry = '--dry-run' in sys.argv
    args = sys.argv[1:]
    tag = title = None
    specs = []
    i = 0
    while i < len(args):
        a = args[i]
        if a == '--tag':
            tag = args[i + 1]; i += 2
        elif a == '--title':
            title = args[i + 1]; i += 2
        elif a == '--asset':
            specs.append(args[i + 1]); i += 2
        else:
            i += 1
    if not tag or not specs:
        print('لازم --tag و--asset واحد على الأقل', file=sys.stderr)
        return 2
    title = title or tag

    plan = []
    for spec in specs:
        if '=' in spec:
            path, name = spec.rsplit('=', 1)
        else:
            path, name = spec, ''
        if not os.path.exists(path):
            print('مفيش ملف: ' + path, file=sys.stderr)
            return 2
        plan.append({'path': path, 'name': name or os.path.basename(path),
                     'size': os.path.getsize(path), 'sha256': sha256(path)})

    def entry(p):
        return {'p': 'media/' + p['name'], 's': p['size'], 'h': p['sha256'],
                'u': 'https://github.com/%s/%s/releases/download/%s/%s' % (OWNER, REPO, tag, urllib.parse.quote(p['name']))}

    if dry:
        print('POST %s/repos/%s/%s/releases' % (API, OWNER, REPO))
        print('  {"tag_name": "%s", "name": "%s", "draft": false, "prerelease": false}' % (tag, title))
        print('GET  %s/repos/%s/%s/releases/tags/%s   (لو موجود نستخدمه)' % (API, OWNER, REPO, tag))
        for n, p in enumerate(plan, 1):
            print('[%d/%d] %s  %d B' % (n, len(plan), p['name'], p['size']))
            print('   POST https://uploads.github.com/repos/%s/%s/releases/{id}/assets?name=%s  (video/mp4)' % (OWNER, REPO, p['name']))
        print(json.dumps([entry(p) for p in plan], ensure_ascii=False, indent=1))
        print('(dry-run: مفيش أي request اتبعت)')
        return 0

    if not token():
        print('مفيش GITHUB_TOKEN/GH_TOKEN — استخدم --dry-run أو حط التوكن.', file=sys.stderr)
        return 3

    st = load_state()
    done = st.setdefault(tag, {})

    code, rel = api('GET', '%s/repos/%s/%s/releases/tags/%s' % (API, OWNER, REPO, tag), ok404=True)
    if code == 200:
        print('release %s موجود (%s) — بنستخدمه' % (tag, rel.get('html_url')))
    else:
        code, rel = api('POST', '%s/repos/%s/%s/releases' % (API, OWNER, REPO),
                        {'tag_name': tag, 'name': title, 'draft': False, 'prerelease': False})
        print('release %s اتعمل: %s' % (tag, rel.get('html_url')))
    release_id = rel['id']
    upload_url = rel['upload_url'].split('{')[0]

    _, assets = api('GET', '%s/repos/%s/%s/releases/%d/assets?per_page=100' % (API, OWNER, REPO, release_id))
    existing = {a['name']: a for a in (assets or [])}

    out = []
    total = len(plan)
    for n, p in enumerate(plan, 1):
        t0 = time.time()
        prev = done.get(p['name'])
        if prev and prev.get('size') == p['size'] and prev.get('sha256') == p['sha256']:
            print('[%d/%d] %s متخطّى (خلص قبل كده)' % (n, total, p['name']))
            out.append(entry(p))
            continue
        cur = existing.get(p['name'])
        if cur is not None:
            if cur.get('size') == p['size']:
                print('[%d/%d] %s موجود بنفس الحجم — مسح ورفع (الهاش مش متأكد منه)' % (n, total, p['name']))
            api('DELETE', '%s/repos/%s/%s/releases/assets/%d' % (API, OWNER, REPO, cur['id']))
        with open(p['path'], 'rb') as f:
            data = f.read()
        code, asset = api('POST', '%s?name=%s' % (upload_url, urllib.parse.quote(p['name'])), data, ctype='video/mp4')
        done[p['name']] = {'size': p['size'], 'sha256': p['sha256'], 'asset_id': asset.get('id')}
        save_state(st)
        print('[%d/%d] %s %.1fMB ok (%ds)' % (n, total, p['name'], p['size'] / 1048576, int(time.time() - t0)))
        out.append(entry(p))

    print(json.dumps(out, ensure_ascii=False, indent=1))
    return 0


if __name__ == '__main__':
    sys.exit(main())
