# 묶음 파일(한 줄에 slug 하나)의 페이지 목록과 지역·단지 사실을 찍는다 — python -I scripts/batch_facts.py <묶음 파일>
import json, sys, os
sys.stdout.reconfigure(encoding='utf-8')
slugs = [x.strip() for x in open(sys.argv[1], encoding='utf-8') if x.strip()]
P = {p['slug']: p for p in json.load(open('data/site-pages.json', encoding='utf-8'))['pages']}
PL = json.load(open('data/places.json', encoding='utf-8'))['places']
seen = set()
for s in slugs:
    p = P[s]
    if p['place'] not in seen:
        seen.add(p['place']); print('## 사실', json.dumps(PL[p['place']], ensure_ascii=False))
    print(p['kw'], '|', s, '|', p['word'], '|', p['service'], '| 이미 있음' if os.path.exists(f'content/pages/{s}.json') else '')
