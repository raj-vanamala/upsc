import json,sys
subj,u=sys.argv[1],sys.argv[2]
d=json.load(open(f'data/prelims/{subj}.json',encoding='utf-8'))
for q in d:
    if q['qid'].split('-')[1]!='U'+u or q['exam']!='UPSC CSE': continue
    print(f"## {q['qid']} [{q['year']}] {q['theme']} | ans={q['answer']} | {q['pattern']['qtype']}{' | REVIEW' if q['needsReview'] else ''}")
    print(q['stem'])
    for k,v in q['options'].items(): print(f"  ({k}) {v}")
    print("  EXP:", q['explanation'][:int(__import__('os').environ.get('EXPLEN','260'))].replace('\n',' '))
