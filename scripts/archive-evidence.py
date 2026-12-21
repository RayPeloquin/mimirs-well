"""Build a reviewed snapshot from GitHub Actions. No repository or network writes."""
import argparse
import hashlib
import html
import io
import json
import os
from pathlib import Path
import re
import subprocess
import zipfile

ROOT = Path(__file__).resolve().parents[1]
os.chdir(ROOT)
REPO = 'RayPeloquin/mimirs-well'
API = 'repos/' + REPO + '/actions/'
OUT = Path('evidence')
INDEX = OUT / 'manifest.json'
BUNDLE = OUT / 'well-evidence.zip'
LOG = '.github/workflows/diogenes-lantern.yml'
STATIC = ['verification-receipt.json','trial-v-receipt.json',
          'research/diogenes/queue.json','research/diogenes/worker.cjs']
SHA = lambda b: hashlib.sha256(b).hexdigest()


def require(ok, message):
    if not ok:
        raise ValueError(message)


def api_list(route, key):
    pages = subprocess.check_output(['gh','api','--paginate','--slurp',API+route])
    return [item for page in json.loads(pages) for item in page[key]]


def fetch(artifact):
    return subprocess.check_output(['gh','api',API+'artifacts/'+str(artifact)+'/zip'])


def original(blob, digest):
    require(len(blob)<2_000_000 and SHA(blob)==digest, 'Unexpected artifact or digest')
    with zipfile.ZipFile(io.BytesIO(blob)) as z:
        require(z.namelist()==['receipt.json'] and z.infolist()[0].file_size<1_000_000,
                'Unexpected receipt ZIP structure')
        return z.read('receipt.json')


def describe(blob, zip_hash, run):
    raw=original(blob,zip_hash)
    obj=json.loads(raw)
    require(obj['format']=='diogenes-lantern-v0.1' and obj['commit']==run['head_sha'],
            'Receipt format or source revision changed')
    require(obj['status'] in ['completed','partial','fixture attention'], 'Unknown status')
    require(re.fullmatch(r'\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z',obj['observed_at']), 'Unexpected timestamp')
    return raw,dict(observed_at=obj['observed_at'],status=obj['status'],sha256=SHA(raw),
                    queue_sha256=obj['queue_sha256'],zip_sha256=zip_hash,
                    candidate_count=sum(len(d['candidates']) for d in obj['discovery']))


def collect(runs, artifacts, download):
    data=json.loads(INDEX.read_bytes()) if INDEX.exists() else {'version':1,'runs':[],'receipts':[]}
    history={r['id']:r for r in data['runs']}
    receipts={r['artifact_id']:r for r in data['receipts']}
    for r in runs:
        if r['path']!=LOG or r['head_branch']!='main' or r['status']!='completed':
            continue
        old=history.get(r['id'])
        require(not old or old['head_sha']==r['head_sha'],'Unexpected source revision')
        history[r['id']]={k:r[k] for k in ('id','run_number','head_sha','created_at','run_attempt','conclusion')}
    writes={}
    for a in artifacts:
        if a['name']!='diogenes-receipt' or a['expired']:
            continue
        run=a['workflow_run']
        if run['id'] not in history or run['head_branch']!='main':
            continue
        aid=int(a['id'])
        require(run['head_sha']==history[run['id']]['head_sha'],'Wrong artifact revision')
        require(a['digest'].startswith('sha256:'),'Missing GitHub SHA-256')
        digest=a['digest'][7:]
        if aid in receipts:
            require(receipts[aid]['zip_sha256']==digest,'Conflicting existing receipt')
            continue
        blob=download(aid)
        raw,details=describe(blob,digest,run)
        require(details['queue_sha256']==SHA(Path(STATIC[2]).read_bytes()),'Review changed queue before importing')
        key='evidence/diogenes/'+str(aid)+'.json'
        require(not Path(key).exists() or Path(key).read_bytes()==raw,'Existing receipt differs')
        writes[key]=raw
        writes['originals/'+str(aid)+'.zip']=blob
        receipts[aid]=dict(artifact_id=aid,run_id=run['id'],file=key,**details)
    data['runs']=sorted(history.values(),key=lambda x:x['run_number'],reverse=True)
    data['receipts']=sorted(receipts.values(),key=lambda x:x['observed_at'],reverse=True)
    # Explicit list of already-public supporting files. Never archive arbitrary new files.
    if 'support' not in data:
        paths=STATIC+[str(p) for root in ('research/chronicle','research/temporal-acoustics')
                      for p in Path(root).rglob('*') if p.suffix in ('.md','.json','.py','.cjs') and p.is_file()]
        data['support']={p:SHA(Path(p).read_bytes()) for p in sorted(paths)}
    files={p:Path(p).read_bytes() for p in data['support']}
    if BUNDLE.exists():
        with zipfile.ZipFile(BUNDLE) as prev:
            for name in prev.namelist():
                if name.startswith('originals/'):
                    files[name]=prev.read(name)
    files.update(writes)
    for entry in data['receipts']:
        key=entry['file']
        if key not in files:
            files[key]=Path(key).read_bytes()
    files[str(INDEX)]=(json.dumps(data,indent=2,ensure_ascii=False)+'\n').encode()
    files['SHA256SUMS']=checksums(files)
    verify(files)
    OUT.mkdir(exist_ok=True)
    (OUT/'diogenes').mkdir(exist_ok=True)
    tmp=BUNDLE.with_suffix('.tmp')
    with zipfile.ZipFile(tmp,'w') as z:
        for k,v in sorted(files.items()):
            z.writestr(zipfile.ZipInfo(k),v,compress_type=zipfile.ZIP_DEFLATED)
    for k,v in writes.items():
        if k.startswith('evidence/'):
            Path(k).write_bytes(v)
    INDEX.write_bytes(files[str(INDEX)])
    tmp.replace(BUNDLE)
    (OUT/'SHA256SUMS.txt').write_bytes(checksums({**files,str(BUNDLE):BUNDLE.read_bytes()}))
    Path('evidence-archive.html').write_bytes(page(data))


def checksums(files):
    return ''.join(SHA(b)+'  '+p+'\n' for p,b in sorted(files.items())).encode()


def verify(files):
    data=json.loads(files[str(INDEX)])
    runs={r['id']:r for r in data['runs']}
    require(len(runs)==len(data['runs']), 'Duplicate runs')
    expected={str(INDEX),'SHA256SUMS'}
    for key,digest in data['support'].items():
        require(SHA(files[key])==digest,'Changed supporting file '+key)
        expected.add(key)
    for r in data['receipts']:
        aid=r['artifact_id']
        name=f'originals/{aid}.zip'
        key=f'evidence/diogenes/{aid}.json'
        require(type(aid)==int and key==r['file'] and key not in expected,'Duplicate or invalid receipt')
        raw,details=describe(files[name],r['zip_sha256'],runs[r['run_id']])
        require(raw==files[key] and all(r[k]==v for k,v in details.items()),'Mismatched record '+key)
        expected.update([name,key])
    require(set(files)==expected,'Unexpected or missing files')
    require(files['SHA256SUMS']==checksums({k:v for k,v in files.items() if k!='SHA256SUMS'}),'Checksum list changed')


def check():
    with zipfile.ZipFile(BUNDLE) as z:
        files={k:z.read(k) for k in z.namelist()}
        require(len(files)==len(z.namelist()),'Duplicate members')
    verify(files)
    for k,v in files.items():
        if k!='SHA256SUMS' and not k.startswith('originals/'):
            require(Path(k).read_bytes()==v,'Published bytes differ for '+k)
    require((OUT/'SHA256SUMS.txt').read_bytes()==checksums({**files,str(BUNDLE):BUNDLE.read_bytes()}),'Incorrect outer hashes')
    require(Path('evidence-archive.html').read_bytes()==page(json.loads(files[str(INDEX)])), 'Stale HTML')
    print('Archive verified:',len(files),'members')


def page(data):
    template=Path('templates/evidence-archive.html.in').read_text()
    runs={r['id']:r for r in data['runs']}
    rows=[]
    seen=set()
    for e in data['receipts']:
        r=runs[e['run_id']]
        seen.add(r['id'])
        n=r['run_number']
        link='https://github.com/'+REPO+'/actions/runs/'+str(r['id'])
        label=html.escape(e['status'])
        stamp=e['observed_at'][:16].replace('T',' ')
        aid=e['artifact_id']
        rows.append(f"""<tr id="artifact-{aid}"><td><a href="{link}">#{n}</a></td><td>{stamp}</td><td><span class="{'ok' if label=='completed' else 'warn'}">{label}</span></td><td>{e['candidate_count']}</td><td><a href="{e['file']}">JSON · {aid}</a></td></tr>""")
    gaps=[f"""<li><a href="https://github.com/{REPO}/actions/runs/{r['id']}">Run #{r['run_number']}</a> · {r['created_at'][:10]} · {html.escape(r['conclusion'])}</li>""" for r in runs.values() if r['id'] not in seen]
    for key,val in dict(rows='\n'.join(rows),gaps='\n'.join(gaps),count=len(rows),runs=len(seen),missing=len(gaps),
                        date=data['receipts'][0]['observed_at'][:10],digest=SHA(BUNDLE.read_bytes())).items():
        template=template.replace('{{'+key+'}}',str(val))
    return template.encode()


if __name__=='__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('--collect', action='store_true',help='Read public main-branch artifacts through gh, stage files locally')
    args=parser.parse_args()
    if args.collect:
        if INDEX.exists():
            check()
        collect(api_list('workflows/diogenes-lantern.yml/runs?per_page=100','workflow_runs'),
                api_list('artifacts?name=diogenes-receipt&per_page=100','artifacts'),fetch)
    check()
