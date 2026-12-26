from pathlib import Path
import csv, json, math, re, os
import numpy as np
os.chdir(Path(__file__).parent)
def save(name,cols,rows):
 with open(name+'.csv','w',newline='',encoding='utf-8') as f:
  w=csv.writer(f);w.writerow(cols);w.writerows(rows)
def modes(loss,position=0,brace=0):
 springs=[1000.]*4;springs[loss]=750.
 K=np.diag([springs[i]+springs[i+1] for i in range(3)])
 for i in range(2):K[i,i+1]=K[i+1,i]=-springs[i+1]
 K[position,position]+=brace
 return np.sqrt(np.linalg.eigvalsh(K/0.1))/(2*math.pi)
def f(pos,k):return [float(modes(i,pos,k)[0]) for i in [0,3]]
for i in [0,3]:
 assert np.allclose(modes(i),[11.431406672,21.798818369,29.165501437],rtol=0,atol=1e-8)
assert np.allclose(f(0,500),[12.750896532,12.348867760],rtol=0,atol=1e-8)
assert abs(np.diff(f(1,500))[0])<1e-10
assert np.allclose(f(2,500),f(0,500)[::-1])
sweep=[]
for pos in range(3):
 for k in range(0,501,25):
  l,r=f(pos,k)
  sweep.append([pos+1,k,l,r,abs(l-r)])
save('sweep',['mass','brace_N_per_m','left_loss_Hz','right_loss_Hz','absolute_gap_Hz'],sweep)
assert len(sweep)==63 and all((gap<1e-9)==(p==2 or k==0) for p,k,l,r,gap in sweep)
# A computed state is ground truth in this toy model. These are not measured hardware receipts.
cases=[]
for name,requested,applied,pos,reported,after,measured,expect in [
 ('end brace',500,500,0,True,0,True,'separates'),
 ('center brace',500,500,1,True,0,True,'ambiguous'),
 ('no delivery',500,0,0,True,0,True,'mismatch'),
 ('partial delivery',500,250,0,True,0,True,'mismatch'),
 ('no receipt',500,500,0,False,0,True,'unverified'),
 ('not restored',500,500,0,True,25,True,'drift'),
 ('no observation',500,500,0,True,0,False,'no response')]:
 l,r=f(pos,applied)
 drift=max(abs(v-w) for v,w in zip(f(pos,after),f(pos,0)))
 actual=('unverified' if not reported else 'mismatch' if applied!=requested else 'no response' if not measured else 'drift' if drift>1e-9 else 'ambiguous' if abs(l-r)<1e-9 else 'separates')
 assert actual==expect
 cases.append([name,requested,applied,pos+1,reported,after,measured,abs(l-r) if measured else '',drift,actual])
save('controls',['case','requested','modeled_delivery','mass','receipt','residual','response_observed','model_gap_Hz','return_drift_Hz','decision'],cases)
print('63 positions and strengths, 7 control cases passed',f(0,500),f(1,500))
