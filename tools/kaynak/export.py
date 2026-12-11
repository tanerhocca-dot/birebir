#!/usr/bin/env python3
"""LGS Kaynak Rehberi verisini (Claude artifact veritabanı dökümü) kaynak/data.json'a çevirir.

Kullanım: python3 tools/kaynak/export.py DOKUM_KLASORU kaynak/data.json
DOKUM_KLASORU içinde koleksiyon başına bir ya da birkaç .txt dosyası olur (satır başına bir JSON:
{"id":..., "data":{...}}): kitaplar*.txt, denemeler*.txt, genel*.txt, setler*.txt, coksatan*.txt,
okuma*.txt ve meta*.txt (meta/bilgi belgesi).
"""
import json, sys, glob, os, datetime

COLS = ['kitaplar', 'denemeler', 'genel', 'setler', 'coksatan', 'okuma']

def rows(path):
    for line in open(path, encoding='utf-8'):
        line = line.strip()
        if not line.startswith('{'):
            continue
        o = json.loads(line)
        if isinstance(o.get('data'), dict):
            yield o.get('id'), o['data']

def main(src, out):
    res = {'v': 1, 'olusturma': datetime.datetime.now().strftime('%Y-%m-%d %H:%M')}
    for c in COLS:
        seen = {}
        for f in sorted(glob.glob(os.path.join(src, c + '*.txt'))):
            for i, d in rows(f):
                if i:
                    seen[i] = d
        res[c] = [{'id': i, 'd': d} for i, d in sorted(seen.items())]
    meta = {}
    for f in glob.glob(os.path.join(src, 'meta*.txt')):
        for _, d in rows(f):
            meta.update(d)
    res['meta'] = meta
    if len(res['kitaplar']) < 50 or len(res['okuma']) < 100:
        sys.exit('Döküm eksik görünüyor; data.json yazılmadı: ' + ', '.join('%s=%d' % (c, len(res[c])) for c in COLS))
    os.makedirs(os.path.dirname(out) or '.', exist_ok=True)
    with open(out, 'w', encoding='utf-8') as fh:
        json.dump(res, fh, ensure_ascii=False, separators=(',', ':'))
    print(out, os.path.getsize(out) // 1024, 'KB ·', ', '.join('%s=%d' % (c, len(res[c])) for c in COLS))

if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2])
