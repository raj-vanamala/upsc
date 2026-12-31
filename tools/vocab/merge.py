# python -I tools/vocab/merge.py  -> public/data/vocab.json  (validates types, unit ids, duplicates)
import json, sys, os
sys.stdout.reconfigure(encoding='utf-8')
TYPES = {'concept','law','case','report','scheme','body','person','event','data','word'}
syl = json.load(open('data/syllabus.json', encoding='utf8'))
out, bad = {}, 0
for p in ['GS1','GS2','GS3','GS4','ESSAY','PSIR1','PSIR2']:
    f = f'tools/vocab/{p}.json'
    if not os.path.exists(f): print(p, 'MISSING'); continue
    d = json.load(open(f, encoding='utf8'))['terms']
    fw = f'tools/vocab/{p}_words.json'   # word-power list (type 'word')
    if os.path.exists(fw): d = d + json.load(open(fw, encoding='utf8'))['terms']
    ids = {u['id'] for s in syl[p]['subjects'] for u in s['units']}
    seen, rows, per = set(), [], {}
    for t in d:
        k = t['t'].strip().lower()
        if t['u'] not in ids or t['k'] not in TYPES or not t['m'].strip() or k in seen:
            bad += 1; print(' skip', p, t.get('u'), t.get('k'), t.get('t')); continue
        seen.add(k); per[t['u']] = per.get(t['u'], 0) + 1
        rows.append([t['t'].strip(), t['k'], t['m'].strip(), t.get('e', '').strip(), t['u']])
    out[p] = rows
    print(p, len(rows), 'terms;', len(per), 'of', len(ids), 'units covered')
json.dump(out, open('public/data/vocab.json', 'w', encoding='utf8'), ensure_ascii=False, separators=(',', ':'))
print('total', sum(len(v) for v in out.values()), 'skipped', bad, 'bytes', os.path.getsize('public/data/vocab.json'))
