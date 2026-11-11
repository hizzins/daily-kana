import json,glob
src={e['id']:e for e in json.load(open('data/source/openjlpt-0.3.0/n4.json'))}
files={f:json.load(open(f,encoding='utf-8')) for f in sorted(glob.glob('data/ko/n4-0*.json'))}
byword={}
for f,d in files.items():
    for k in d: byword.setdefault((src[k]['word'],src[k]['reading']),[]).append((f,k))
def ent(w,r=None):
    lst=[v for (ww,rr),vs in byword.items() if ww==w and (r is None or rr==r) for v in vs]; assert len(lst)==1,(w,lst); f,k=lst[0]; return files[f][k]
def add(w,*xs,r=None):
    e=ent(w,r)
    for x in xs:
        if x not in e['ko_accept'] and x!=e['ko_primary']: e['ko_accept'].append(x)
def rm(w,*xs,r=None):
    e=ent(w,r)
    for x in xs: assert x in e['ko_accept'],(w,x,e); e['ko_accept'].remove(x)
def primary(w,p,r=None):
    e=ent(w,r); old=e['ko_primary']; e['ko_accept']=[x for x in e['ko_accept'] if x!=p]; e['ko_accept'].insert(0,old); e['ko_primary']=p
rm('祈る','기원을 하다'); rm('エスカレーター','에스컬레이트'); add('落ちる','낙제하다','불합격하다'); add('落す','빠뜨리다'); rm('お土産','특산품')
add('下りる','하차하다','하차해','하차해요','하차하는'); rm('かまう','개의하다'); rm('看護婦','간호부','간호원'); rm('君','그대'); rm('近所','이웃집')
rm('毛','머리털','머리카락'); rm('答','정답'); add('込む','복잡하다','복잡해','복잡해요','복잡한'); rm('しばらく','오래간만','오랜만'); rm('小学校','소학교')
rm('知らせる','알림'); rm('戦争','전쟁하다'); rm('そろそろ','천천히','서서히'); rm('大体','대체'); rm('たいてい','거의','대강'); rm('だから','때문에')
rm('ちゃん','양'); rm('天気予報','일기 예보 방송'); rm('都','수도'); rm('止める','잠그다'); rm('泥棒','도둑질','도적'); rm('亡くなる','작고하다')
rm('鳴る','소리를 내다'); rm('なるほど','정말'); rm('慣れる','숙달되다'); rm('逃げる','도망하다'); rm('寝坊','늦잠꾸러기','잠꾸러기'); rm('パート','파트타이머','부분')
rm('倍','곱'); rm('拝見','배견','삼가 봄'); rm('はず','당연함','예정'); rm('光る','빛을 내다'); primary('別','별개'); rm('ベル','초인종'); rm('港','항')
rm('無理','무리이다'); rm('申し上げる','아뢰다'); rm('申す','아뢰다'); rm('湯','끓인 물'); primary('よろしい','괜찮다'); add('冷房','냉방을 하다')
for f,d in files.items(): json.dump(d,open(f,'w',encoding='utf-8'),ensure_ascii=False,indent=1)
print("applied")
for w in ['別','よろしい','はず','ちゃん','かまう','間に合う']: print(w, ent(w))
