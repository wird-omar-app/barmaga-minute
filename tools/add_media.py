#!/usr/bin/env python3
"""يضيف/يحدّث ملف في media.json بالحجم والهاش الحقيقيين من الملف على الديسك.

الاستخدام: python3 tools/add_media.py <pack_id> <path> [--replace-in <path_old>]
مثال: python3 tools/add_media.py python media/ep01-deep.mp4
      python3 tools/add_media.py python media/ep01-deep.mp4 --replace-in media/ep1-marked.mp4
"""
import hashlib, json, os, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MAN = os.path.join(ROOT, 'media.json')

def sha(path):
    h = hashlib.sha256()
    with open(path, 'rb') as f:
        for chunk in iter(lambda: f.read(1 << 20), b''):
            h.update(chunk)
    return h.hexdigest()

def main():
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    pack_id, rel = args[0], args[1]
    replace_in = None
    if '--replace-in' in sys.argv:
        replace_in = sys.argv[sys.argv.index('--replace-in') + 1]
    full = os.path.join(ROOT, rel)
    if not os.path.exists(full):
        print('مفيش ملف: ' + full, file=sys.stderr); return 2
    size, h = os.path.getsize(full), sha(full)
    d = json.load(open(MAN, encoding='utf-8'))
    pack = next((p for p in d['packs'] if p['id'] == pack_id), None)
    if pack is None:
        print('مفيش باكج بالاسم ده: ' + pack_id, file=sys.stderr); return 2
    if replace_in:
        for p in d['packs']:
            p['files'] = [f for f in p['files'] if f['p'] != replace_in]
    row = next((f for f in pack['files'] if f['p'] == rel), None)
    if row is None:
        pack['files'].append({'p': rel, 's': size, 'h': h})
        action = 'added'
    else:
        row['s'], row['h'] = size, h
        action = 'updated'
    pack['bytes'] = sum(f['s'] for f in pack['files'])
    json.dump(d, open(MAN, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    print('%s %s/%s: %d بايت · %s' % (action, pack_id, rel, size, h))
    print('pack %s bytes now %d' % (pack_id, pack['bytes']))
    return 0

if __name__ == '__main__':
    sys.exit(main())
