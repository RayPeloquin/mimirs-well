import csv,json,re,itertools,os
from pathlib import Path
os.chdir(Path(__file__).parent)
def write(name,rows):
 with open(name+'.csv','w',newline='',encoding='utf8') as f:
  w=csv.DictWriter(f,fieldnames=list(rows[0]));w.writeheader();w.writerows(rows)
# Fixed sequence. Ledger is read-only for the decision and never commands the store.
def run(inflow,loss,request,mode,access):
 capacity=100;start=80
 accepted=min(inflow,capacity-start)
 spill=inflow-accepted
 before=start+accepted-loss
 ledger=None if mode=='absent' else start+accepted-(loss if mode=='complete' else 0)
 delivered=min(request,before) if access else 0
 left=before-delivered
 assert start+inflow==spill+loss+delivered+left
 assert 0<=left<=before<=capacity and 0<=delivered<=request
 if mode=='complete': assert ledger==before
 return dict(inflow=inflow,loss=loss,request=request,mode=mode,access=access,accepted=accepted,spill=spill,before=before,ledger=ledger,delivered=delivered,remaining=left,filled=delivered==request)
cases=[run(*v) for v in itertools.product([0,20,40],[0,10,30],[60,80,100],['complete','omitted','absent'],[True,False])]
assert len(cases)==162
write('inventory-cases',cases)
for i in range(0,162,6):
 assert len({x['delivered'] for x in cases[i:i+6:2]})==1
 assert all(x['delivered']==0 for x in cases[i+1:i+6:2])
assert {x['delivered'] for x in cases if x['ledger']==80 and x['request']==80 and x['access']}=={50,70,80}
for m in ['complete','omitted','absent']:
 a=[x for x in cases if x['access'] and x['mode']==m]
 print(m,len(a),sum(x['filled'] for x in a),sum(x['ledger']!=None and x['ledger']>=x['request'] and not x['filled'] for x in a))
# A log entry can be retained or discarded. Anonymous payload can also persist without any event history.
bits=[]
for log,payload,read in itertools.product([True,False],repeat=3):
 events=[];store={}
 if log:events.append(('item-7','arrived',1))
 if payload:store['item-7']=b'blue'
 retrieved=store.get('item-7') if read else None
 assert bool(events)==log and (retrieved==b'blue')==(payload and read)
 bits.append(dict(event_recorded=log,payload_retained=payload,read_access=read,exact_payload_returned=retrieved==b'blue'))
write('digital-cases',bits)
print('Digital cases',len(bits))
