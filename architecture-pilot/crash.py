"""Local process-crash experiment. Python 3.10+, POSIX. Uses disposable directories."""
import csv,json,os,tempfile,signal,subprocess,sys,selectors,shutil
from pathlib import Path
def payload(v):return {'key':'alpha','version':v,'data':('blue' if v==2 else 'gold')*64}
def event(v,kind):
 x={'event':'accepted','key':'alpha','version':v}
 if kind=='bundled':x['payload']=payload(v)
 return x
def syncdir():
 fd=os.open('.',os.O_RDONLY)
 try:os.fsync(fd)
 finally:os.close(fd)
def pause(where,stop):
 if where==stop:
  print(where,flush=True)
  signal.pause()
def put(target,kind,v,stage,cut):
 snapshot=target=='snapshot'
 path='next.tmp' if snapshot else 'events.jsonl'
 raw=(json.dumps(payload(v) if snapshot else event(v,kind))+'\n').encode()
 with open(path,'wb' if snapshot else 'ab',buffering=0) as f:
  m=len(raw)//2
  assert_write=f.write(raw[:m])
  if assert_write!=m:raise IOError()
  os.fsync(f.fileno());pause('mid-'+stage,cut)
  if f.write(raw[m:])!=len(raw)-m:raise IOError()
  os.fsync(f.fileno())
 if snapshot:os.replace(path,'current.json')
 syncdir();pause('after-'+stage,cut)
def read(path):
 try:return json.loads(Path(path).read_text())
 except (OSError,ValueError):return None
def inspect(kind):
 current=read('current.json')
 try:raw=Path('events.jsonl').read_bytes()
 except FileNotFoundError:raw=b''
 valid=[];bad=0
 for line in raw.splitlines(keepends=True):
  try:
   e=json.loads(line)
   if line.endswith(b'\n') and e in [event(1,kind),event(2,kind)]:valid.append(e)
   else:bad+=1
  except ValueError:bad+=1
 # Independent expected-value oracle, not a general-purpose validator.
 target=event(2,kind) in valid
 snap=current==payload(2)
 logpayload=any(e.get('payload')==payload(2) for e in valid)
 return dict(record=target,snapshot=snap,log_payload=logpayload,store=snap or logpayload,
  old_record=event(1,kind) in valid,old_snapshot=current==payload(1),bad_lines=bad)
def access(found,now,expiry,revoked):
 if revoked:return 'revoked'
 if now>=expiry:return 'expired'
 return 'returned' if found else 'missing'
def writecsv(name,rows):
 with open(name,'w',newline='') as f:
  w=csv.DictWriter(f,fieldnames=rows[0]);w.writeheader();w.writerows(rows)
def run():
 assert os.name=='posix'
 rows=[];pol=[];dam=[]
 for kind in ['split','bundled']:
  for first in ['snapshot','event']:
   for cut in ['mid-first','after-first','mid-second','after-second']:
    with tempfile.TemporaryDirectory(prefix='record-store-') as d:
     p=Path(d)
     with subprocess.Popen([sys.executable,str(Path(__file__).resolve()),'--worker',kind,first,cut],cwd=d,stdout=subprocess.PIPE,text=True) as proc:
      try:
       with selectors.DefaultSelector() as sel:
        sel.register(proc.stdout,selectors.EVENT_READ)
        if not sel.select(10) or proc.stdout.readline().strip()!=cut:raise RuntimeError('Worker did not confirm checkpoint')
       proc.kill()
       assert proc.wait(timeout=5)==-signal.SIGKILL
      finally:
       if proc.poll() is None:proc.kill()
     info=dict(layout=kind,first=first,cut=cut)
     def fresh():return json.loads(subprocess.check_output([sys.executable,str(Path(__file__).resolve()),'--read',kind],cwd=d))
     obs=fresh()
     committed=set(([first] if cut!='mid-first' else [])+(['snapshot','event'] if cut=='after-second' else []))
     assert obs['record']==('event' in committed) and obs['snapshot']==('snapshot' in committed)
     assert obs['old_record'] and obs['old_snapshot']==(not obs['snapshot'])
     assert obs['store']==(obs['snapshot'] or (kind=='bundled' and obs['record']))
     assert obs['bad_lines']==int((cut=='mid-first' and first=='event') or (cut=='mid-second' and first=='snapshot'))
     rows.append(dict(**info,**obs))
     for now,revoked,denial in [(9,False,None),(9,True,'revoked'),(10,False,'expired'),(11,False,'expired')]:
      result=access(obs['store'],now,10,revoked)
      assert result==(denial or ('returned' if obs['store'] else 'missing'))
      pol.append(dict(**info,now=now,expires=10,revoked=revoked,retained=obs['store'],result=result))
     if cut=='after-second':
      for filename in ['events.jsonl','current.json']:
       path=p/filename;original=path.read_bytes()
       for action in ['remove','truncate','alter']:
        if action=='remove':path.unlink()
        elif action=='truncate':path.write_bytes(original[:-8])
        else:path.write_bytes(original.replace(b'"version": 2',b'"version": 7'))
        damaged=fresh()
        assert damaged['record']==(filename!='events.jsonl')
        assert damaged['store']==(filename!='current.json' or kind=='bundled')
        dam.append(dict(**info,file=filename,damage=action,**damaged))
        path.write_bytes(original)
 writecsv('crashes.csv',rows);writecsv('policies.csv',pol);writecsv('damage.csv',dam)
 from collections import Counter
 for kind in ['split','bundled']: print(kind,Counter((x['record'],x['store']) for x in rows if x['layout']==kind))
 print(len(rows),'crashes',len(dam),'damage cases',Counter(x['result'] for x in pol))
if __name__=='__main__':
 if not __debug__:raise RuntimeError('Assertions must be enabled')
 if len(sys.argv)==1:run()
 elif sys.argv[1]=='--read':print(json.dumps(inspect(sys.argv[2])))
 elif sys.argv[1]=='--worker':
  _,_,kind,first,cut=sys.argv
  if not Path.cwd().name.startswith('record-store-') or list(Path.cwd().iterdir()):raise RuntimeError('Expected new temporary directory')
  for t in ['snapshot','event']:put(t,kind,1,'init',cut)
  put(first,kind,2,'first',cut)
  put('snapshot' if first=='event' else 'event',kind,2,'second',cut)
