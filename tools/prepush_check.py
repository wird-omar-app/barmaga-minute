#!/usr/bin/env python3
"""حارس قبل الـpush: يرفض لو الكوميت مش شايل نفس البايتات اللي media.json/version.json بيعلنوها.

بيتأكد من حاجتين لكل ملف اتغيّر في الكوميت:
  1. مفيش عليه علامة skip-worktree/assume-unchanged في الـindex.
  2. لو الملف في media.json: حجمه وهاشه في الكوميت = اللي المانيفست بيقوله.
     ولو barmaga.apk: حجمه وهاشه = اللي version.json بيقوله.
"""
import hashlib, json, subprocess, sys

OWNER = 'wird-omar-app'
REPO = 'barmaga-minute'

def git(*a, **kw):
    return subprocess.run(['git'] + list(a), capture_output=True, text=True, **kw)

def blob_sha(path, rev='HEAD'):
    p = subprocess.run(['git', 'cat-file', 'blob', rev + ':' + path], capture_output=True)
    if p.returncode != 0:
        return None, None
    return hashlib.sha256(p.stdout).hexdigest(), len(p.stdout)

def show_json(path, rev='HEAD'):
    p = git('show', rev + ':' + path)
    if p.returncode != 0:
        return None
    try:
        return json.loads(p.stdout)
    except Exception:
        return None

def main():
    rev = sys.argv[1] if len(sys.argv) > 1 else 'HEAD'
    changed = git('diff-tree', '-r', '--no-commit-id', '--name-only', rev).stdout.split()
    changed = [c for c in changed if c]
    if not changed:
        print('prepush: لا يوجد تغيير'); return 0
    problems = []

    ls = git('ls-files', '-v', *changed).stdout.splitlines()
    for line in ls:
        if line and not line.startswith('H '):
            problems.append('علامة git غريبة (مش H) على: ' + line[2:])

    man = show_json('media.json', rev) or {}
    want = {}
    for pk in man.get('packs', []):
        for f in pk.get('files', []):
            want[f['p']] = f

    # كل مدخل اتغيّر في المانيفست لازم البايتات بتاعته في نفس الكوميت تكون هي هي.
    # (مش بنبص على "الملفات المتغيّرة" بس: الباج الأصلي كان البايتات ما اتغيّرتش في الكوميت
    #  خالص، فالملف مكانش ظاهر في القائمة أصلاً.)
    prev = {}
    pv = git('show', rev + '^:media.json')
    if pv.returncode == 0:
        try:
            for pk in json.loads(pv.stdout).get('packs', []):
                for f in pk.get('files', []):
                    prev[f['p']] = f
        except Exception:
            prev = {}
    targets = [p for p, e in want.items()
               if (prev.get(p, {}).get('s') != e.get('s')
                   or prev.get(p, {}).get('h') != e.get('h')
                   or (prev.get(p, {}).get('u') or '') != (e.get('u') or ''))]
    for c in changed:                      # وأي ملف media اتغيّر في الكوميت نفسه
        if c in want and c not in targets:
            targets.append(c)
    for path in targets:
        e = want[path]
        url = (e.get('u') or '').strip()
        h, s = blob_sha(path, rev)
        if url:
            # ملف على Release مش في الريبو: نتأكد من شكل الرابط والمدخلات، ونرفض التعارض
            pat = 'https://github.com/%s/%s/releases/download/' % (OWNER, REPO)
            if not url.startswith(pat):
                problems.append('%s: الرابط %s مش على شكل release للريبو' % (path, url))
            if not e.get('s') or not e.get('h'):
                problems.append('%s: مدخل على release من غير s/h' % path)
            if h is not None and (s != e.get('s') or h != e.get('h')):
                # بلوب موجود ومختلف عن المعلن: تعارض حقيقي
                problems.append('%s: موجود في الريبو بنسخة مختلفة عن المعلن (u + بلوب متعارض)' % path)
            continue
        if h is None:
            problems.append('media.json فيه %s بس الملف مش في الكوميت' % path); continue
        if s != e.get('s'):
            problems.append('%s: الحجم في الكوميت %d والمعلن في media.json %s' % (path, s, e.get('s')))
        elif h != e.get('h'):
            problems.append('%s: الهاش في الكوميت %s والمعلن في media.json %s' % (path, h[:16] + '…', str(e.get('h'))[:16] + '…'))

    if 'barmaga.apk' in changed:
        ver = show_json('version.json', rev) or {}
        h, s = blob_sha('barmaga.apk', rev)
        if h is None:
            problems.append('version.json موجود بس barmaga.apk مش في الكوميت')
        else:
            if s != ver.get('size'):
                problems.append('barmaga.apk: الحجم في الكوميت %d والمعلن %s' % (s, ver.get('size')))
            elif h != ver.get('sha256'):
                problems.append('barmaga.apk: الهاش في الكوميت مش مطابق لـversion.json')

    if problems:
        print('prepush: مرفوض — الكوميت مش متسق:', file=sys.stderr)
        for p in problems:
            print('  - ' + p, file=sys.stderr)
        return 1
    print('prepush: تمام — %d ملف متغيّر، %d مدخل في المانيفست اتأكد' % (len(changed), len(targets)))
    return 0

if __name__ == '__main__':
    sys.exit(main())
