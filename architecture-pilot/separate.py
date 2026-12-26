import json,csv,re,itertools
from pathlib import Path
def save(name,cols,rows):
 with open(name+'.csv','w',newline='') as f:
  w=csv.writer(f);w.writerow(cols);w.writerows(rows)
records=[x for x in json.load(open('../catalog.json')) if x['publication_hold']=='none' and x['record_status']=='expanded']
hits=[[x['id'],','.join(re.findall(r'separat|filter|filtrat|sort\b|settling|partition|demix|extract|sediment',x['summary'],re.I))] for x in records]
save('screen',['project','matching stems'],hits)
print(len(hits),sum(bool(r[1]) for r in hits))
# labeled items: keep prediction errors and routing errors independent
routes=[]
for errors,flips in itertools.product(range(0,11),repeat=2):
 truth=[i%2 for i in range(10)]
 labels=[v^(i<errors) for i,v in enumerate(truth)]
 bins=[[],[]]
 for i,v in enumerate(labels):bins[v^(i<flips)].append(i)
 correct=sum(truth[i]==j for j,b in enumerate(bins) for i in b)
 assert sorted(sum(bins,[]))==list(range(10)) and correct==10-abs(errors-flips)
 routes.append([errors,flips,10-errors,correct])
save('routing',['wrong_labels','overrides','correct_labels','correct_destinations'],routes)
stock=[]
for target,eff,leak in itertools.product([10,50,90],range(0,101,10),range(0,101,10)):
 a=target*eff//100;b=(100-target)*leak//100
 rest=[target-a,100-target-b]
 assert a+b+sum(rest)==100 and min(rest)>=0
 stock.append([target,eff,leak,a,b,*rest,100*a/(a+b) if a+b else None])
save('fractions',['feed_A','recovery_pct','B_leak_pct','product_A','product_B','remainder_A','remainder_B','purity_pct'],stock)
# Two time series are estimated from a sum and an optional signed difference.
A=[3,1,-1,-3];B=[1,-1,2,-2];mix=[a+b for a,b in zip(A,B)]
sig=[]
for gain,noise in itertools.product([0,.01,.1,1],[0,.001,.01,.1]):
 diff=[gain*(a-b)+noise*(-1)**i for i,(a,b) in enumerate(zip(A,B))]
 ah=[(v+(d/gain if gain else 0))/2 for v,d in zip(mix,diff)]
 bh=[v-a for v,a in zip(mix,ah)]
 residual=max(abs(v-a-b) for v,a,b in zip(mix,ah,bh))
 error=max(abs(x-y) for x,y in zip(A+B,ah+bh))
 assert residual<1e-12 and abs(error-(noise/(2*gain) if gain else 1.5))<1e-10
 sig.append([gain,noise,residual,error])
save('signals',['difference_gain','noise_amplitude','sum_residual_max','source_error_max'],sig)
print(len(routes),len(stock),len(sig))
Path('fixtures.json').write_text(json.dumps([routes,stock,sig]))
