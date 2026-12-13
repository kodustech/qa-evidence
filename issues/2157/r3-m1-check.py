import json, sys, os
sys.path.insert(0, os.path.dirname(__file__)); from calc import code
H=os.path.dirname(os.path.abspath(__file__))
m63=json.load(open(f'{H}/mr63-changes.json')); m65=json.load(open(f'{H}/mr65-changes.json'))
syn=lambda f: open(f'{H}/synth/{f}').read()
RPT='src/attendance/attendance-report.service.ts'; ATR='src/grades/at-risk.ts'; BLK='src/enrollment/bulk-reassign.ts'; NTF='src/notifications/guardian-notifier.ts'; SUM='src/attendance/attendance-summary.ts'
p63=lambda f: next(c['diff'] for c in m63 if c['new_path']==f); p65=lambda f: next(c['diff'] for c in m65 if c['new_path']==f)
renamed='@@ -1,4 +1,6 @@\n export function grade(x: number) {\n-  return x;\n+  const y = x * 2;\n+  return y;\n+  // done\n }\n \n'
full={'r64a':p63(RPT),'r64b':p63(BLK),'r64c':p63(ATR),'r64e':p63(NTF),'r66a':p63(ATR),'r63a':p63(RPT),'r63b':p63(NTF),'s1':p65(SUM),'s2':p65(SUM),'s5':p65(SUM),'s6':syn('full_B.patch'),'s7':syn('nonewline.patch'),'s8':'@@ -1 +1,3 @@\n-a\n+x\n+y\n+z\n','s9':renamed,'s11':p63(RPT),'s12':syn('full_B.patch'),
      's15':p63(RPT),'s16':p63(RPT),'s17':p63(RPT),'s14':'@@ -1,4 +1,4 @@\n a\n b\n c\n d\n','s13':syn('full_B.patch')}
path={'r64a':RPT,'r64b':BLK,'r64c':ATR,'r64e':NTF,'r66a':ATR,'r63a':RPT,'r63b':NTF,'s1':SUM,'s2':SUM,'s5':SUM,'s6':SUM,'s7':'nn.ts','s8':'h.ts','s9':'src/grades/grade-new-name.ts','s11':RPT,'s12':SUM,'s15':RPT,'s16':RPT,'s17':RPT,'s14':'rv.ts','s13':SUM}
res={}
for v in ['merge','parent','mA1','mA2','mA3','mB2']:
    d=json.load(open(f'{H}/out-{v}.json')); res[v]={c['id']:c for c in d['cases']}
print('# independent calculator vs harness (merge)')
agree=0; total=0
for cid,c in res['merge'].items():
    lr=c.get('lineRange')
    if not lr: continue
    for end in ('start','end'):
        exp,typ=code(path[cid], full[cid], lr[end]['newLine']); total+=1
        got=lr[end]['lineCode']; gtyp=lr[end].get('type')
        ok = exp==got and (typ==gtyp)
        agree+=ok
        print(cid,end,'harness',got[-10:],gtyp,'calc',exp[-10:] if exp else None,typ,'OK' if ok else 'MISMATCH')
print(f'agree {agree}/{total}')
print('\n# variants vs merge (only differing cases)')
key=lambda c: json.dumps({k:c.get(k) for k in ('sent','newLine','lineRange','discarded')},sort_keys=True)
for v in ['parent','mA1','mA2','mA3','mB2']:
    diffs=[cid for cid in res['merge'] if key(res['merge'][cid])!=key(res[v][cid])]
    print(v,'differs on',len(diffs),'cases:')
    for cid in diffs:
        a=res['merge'][cid]; b=res[v][cid]
        f=lambda c: (c.get('sent'), c.get('newLine'), (c['lineRange']['start']['lineCode'].split('_',1)[1]+'..'+c['lineRange']['end']['lineCode'].split('_',1)[1]) if c.get('lineRange') else None)
        print('  ',cid,a['desc'][:60],'| merge',f(a),'|',v,f(b))
