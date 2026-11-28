import sys,base64
def parse(b):
    p=base64.b64decode(b).split(b'\0')[:-1]; return {p[i].decode():p[i+1].decode() for i in range(0,len(p),2)}
lines=sys.stdin.read().splitlines()
print(lines[0])
L=parse(lines[1].split(' ',1)[1]); Rf=parse(lines[2].split(' ',1)[1])
ok=True
for k in Rf:
    g=L.get(k); good=g==Rf[k]; ok&=good
    print(f'    {"OK  " if good else "FAIL"} {k}: loader {g!r} vs bash-source {Rf[k]!r}')
print('    RESULT', 'PASS' if ok else 'FAIL')
