# Codex 1차 지적 처리(N3). 기본: "부적절" 지적은 삭제, "누락" 지적은 ADD 에 적은 것만 추가. KEEP 은 기각(삭제하지 않음).
import json,glob,re
KEEP={ # word(reading) -> 지우지 않을 말('*' = 전부)
 'いずれ':{'어차피'},'今に':'*','動かす':'*','必ずしも':'*','勘定':'*','帰宅':'*','高速':'*','さて':{'그런데'},'覚める':'*','叱る':'*',
 'しまい':'*','スープ':'*','ずっと':'*','つまり':'*','どうか':'*','どうしても':'*','閉じる':'*','トランプ':'*','なにも':{'굳이'},
 '日中':{'중일'},'望み':{'가망'},'発行':'*','話し合う':'*','震える':{'떨어','떨어요'},'迷子':'*','負け':'*','味方':{'편들다','편을 들다'},
 '密':'*','尤も':'*','申し訳':{'해명','핑계','면목'},'来':{'오는','다가오는','이래'},'いらいら':'*','御':'*',
}
ADD={'いずれ':['언젠가'],'重大':['중요하다','심각하다'],'信用':['신뢰'],'番':['번','번째'],'反抗':['저항'],'満ちる':['차오르다'],
     '申し込む':['지원하다'],'ホーム':['집'],'尤も':['하지만'],'出会う':['마주치다','우연히 만나다']}
PRIMARY={'明ける':'날이 밝다','具体':'구체적','予期':'예상'}
files={f:json.load(open(f,encoding='utf-8')) for f in sorted(glob.glob('data/ko/n3-0*.json'))}
loc={k:f for f,d in files.items() for k in d}
done=set(); stats={'reflected':0,'rejected':0}
for pf in sorted(glob.glob('review/n3/codex-prompt-*.v1.txt')):
    num=re.search(r'prompt-(\d+)',pf).group(1)
    items={i['id']:i for i in json.loads(open(pf).read().split('ITEMS:\n')[1])}
    for r in json.loads(open(f'review/n3/codex-{num}.v1.json').read()):
        if not (r['primary_wrong'] or r['missing'] or r['inappropriate']): continue
        w=items[r['id']]['word']; e=files[loc[r['id']]][r['id']]; changed=False
        keep=KEEP.get(w,set())
        for x in r['inappropriate']:
            if keep=='*' or x in keep: continue
            if x in e['ko_accept']: e['ko_accept'].remove(x); changed=True
        for x in ADD.get(w,[]):
            if x not in e['ko_accept'] and x!=e['ko_primary']: e['ko_accept'].append(x); changed=True
        if w in PRIMARY and e['ko_primary']!=PRIMARY[w]:
            p=PRIMARY[w]; e['ko_accept']=[e['ko_primary']]+[x for x in e['ko_accept'] if x!=p]; e['ko_primary']=p; changed=True
        if w=='予期': e['ko_accept']=[x for x in e['ko_accept'] if not x.startswith('예기') or x=='예기']+[x for x in ['예측'] if x not in e['ko_accept']]
        stats['reflected' if changed else 'rejected']+=1; done.add(w)
for f,d in files.items(): json.dump(d,open(f,'w',encoding='utf-8'),ensure_ascii=False,indent=1)
missing=[w for w in list(KEEP)+list(ADD)+list(PRIMARY) if w not in done]
print(stats,'unmatched keys:',missing)
