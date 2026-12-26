"""Exercise a local retrieval interface after a second worker dies. Not OS access control."""
from pathlib import Path
import csv,sys,os,json,subprocess,tempfile,signal
def lookup(key,now):
 rule=json.loads(Path('terms.json').read_text())[key]
 if rule['revoked']:return 'revoked',None
 if now>=rule['expires']:return 'expired',None
 return 'ok',json.loads(Path(key+'.json').read_text())['item']
def worker():
 assert Path.cwd().name.startswith('access-case-') and not list(Path.cwd().iterdir())
 for name,data in [('terms',{'A':{'expires':10,'revoked':True},'B':{'expires':10,'revoked':False}}),('A',{'item':'ochre'}),('B',{'item':'jade'})]:
  with open(name+'.json','x') as f:
   json.dump(data,f);f.flush();os.fsync(f.fileno())
 os.kill(os.getpid(),signal.SIGKILL)
if __name__=='__main__':
 if not __debug__:raise RuntimeError()
 if len(sys.argv)==1:
  with tempfile.TemporaryDirectory(prefix='access-case-') as d:
   def call(*args):return subprocess.run([sys.executable,str(Path(__file__).resolve()),*args],cwd=d,capture_output=True,text=True,timeout=10)
   assert call('writer').returncode==-signal.SIGKILL
   cases=[]
   for k in 'AB':
    for now in [9,10,11]:
     r=call('reader',k,str(now));r.check_returncode()
     code,value=json.loads(r.stdout)
     assert (code,value)==(('revoked',None) if k=='A' else ('ok','jade') if now==9 else ('expired',None))
     cases.append([k,now,code,value])
   with open('access.csv','w',newline='') as f:
    w=csv.writer(f);w.writerow(['key','time','decision','returned']);w.writerows(cases)
   print(cases)
 elif sys.argv[1]=='writer':worker()
 elif sys.argv[1]=='reader':print(json.dumps(lookup(sys.argv[2],int(sys.argv[3]))))
