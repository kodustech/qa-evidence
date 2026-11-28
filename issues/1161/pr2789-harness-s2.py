#!/usr/bin/env python3
"""S2: render provision.sh's remote blocks locally (operator side: /bin/bash 3.2,
_common.sh sourcing a config file, ssh_vm -> cat), then run them as the VM would
(Debian bash 5.2 + mawk + GNU sed, docker --network none) on a scratch .env.
usage: s2.py <tree m|p|mut> <case> <config-json> <prefill 0|1>"""
import json, os, re, shlex, shutil, subprocess, sys
ROOT = '<run>'
tree, case, cfgjson, prefill = sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4] == '1'
cfg = json.loads(open(cfgjson).read())  # {"config": {K: V}, "env": {K: V}}
S = f'{ROOT}/harness/scratch/s2-{tree}-{case}-{int(prefill)}'
shutil.rmtree(S, ignore_errors=True)
for d in ('home/.kodus-dev', 'repo/scripts/selfhosted', 'vm'):
    os.makedirs(f'{S}/{d}')
src = f'{ROOT}/{tree}/scripts/selfhosted'
shutil.copy(f'{src}/_common.sh', f'{S}/repo/scripts/selfhosted/')
# config written the way the merge's setup.sh writes it would be read: sourced by bash
if os.environ.get('RAWCFG'):
    shutil.copy(os.environ['RAWCFG'], f'{S}/home/.kodus-dev/config')
else:
  with open(f'{S}/home/.kodus-dev/config', 'w') as f:
    for k, v in cfg['config'].items():
        f.write(f'{k}={shlex.quote(v)}\n')
prov = open(f'{src}/provision.sh').read()
blocks = re.findall(r'^ssh_vm bash -s <<REMOTE\n(.*?)^REMOTE$', prov, flags=re.S | re.M)
lic = re.search(r'if \[ -n "\$\{SH_LICENSE_KEY:-\}" \]; then\n(.*?)\nelse', prov, flags=re.S).group(1)
print(f'--- {len(blocks)} REMOTE heredoc(s) in provision.sh ({tree})')
main_block = blocks[0]
render = [f'. "{S}/repo/scripts/selfhosted/_common.sh"', 'IMAGE_TAG=t SERVER_IP=1.2.3.4 SERVER_TUNNEL_URL=https://tun']
render.append('cat <<REMOTE\n' + main_block + 'REMOTE')
render.append('echo "#### LICENSE BLOCK"')
# license step: the merge ships a heredoc; the parent runs one ssh_vm "..." string
lic_r = lic.replace('ssh_vm bash -s <<REMOTE', 'cat <<REMOTE')
lic_r = re.sub(r'ssh_vm "(cd /opt/kodus-installer && grep.*?)"$', r'cat <<LICX\n\1\nLICX', lic_r, flags=re.S | re.M)
lic_r = re.sub(r'^\s*log .*$', ':', lic_r, flags=re.M)
render.append('if [ -n "${SH_LICENSE_KEY:-}" ]; then\n' + lic_r + '\nfi')
open(f'{S}/render.sh', 'w').write('\n'.join(render) + '\n')
env = {'HOME': f'{S}/home', 'PATH': '/usr/bin:/bin:/usr/sbin:/sbin'}
env.update(cfg.get('env', {}))
r = subprocess.run(['/bin/bash', f'{S}/render.sh'], env=env, capture_output=True, text=True)
open(f'{S}/rendered.sh', 'w').write(r.stdout)
print('--- render (bash 3.2) exit', r.returncode, 'stderr:', r.stderr.strip() or '(none)')
main_r, _, lic_out = r.stdout.partition('#### LICENSE BLOCK\n')
print('--- rendered value lines:')
for l in r.stdout.splitlines():
    if re.search(r'API_LLM|API_OPEN|FORCE_BASE|RESEND|LICENSE', l):
        print('   ', l)
open(f'{S}/vm_main.sh', 'w').write(main_r)
open(f'{S}/vm_lic.sh', 'w').write(lic_out)
keys = ['API_LLM_PROVIDER', 'API_LLM_PROVIDER_MODEL', 'API_LLM_API_KEY', 'API_LLM_BASE_URL',
        'API_LLM_REASONING_EFFORT', 'API_OPEN_AI_API_KEY', 'API_OPENAI_FORCE_BASE_URL', 'RESEND_API_KEY', 'KODUS_LICENSE_KEY']
pre = ['UNRELATED=keep&me|as\\is', 'API_LLM_API_KEY_OLD=not-a-match', '#API_LLM_API_KEY=commented']
if prefill:
    for k in keys:
        pre.append(f'{k}=old-{k.lower()}')
    pre.append('API_LLM_API_KEY=duplicate-old')
open(f'{S}/vm/.env', 'w').write('\n'.join(pre) + '\n')
os.chmod(f'{S}/vm/.env', 0o600)
script = ('cd /opt/kodus-installer; stat -c "mode before %a" .env; '
          'bash -s < /h/vm_main.sh; echo "main block exit=$?"; '
          '[ -s /h/vm_lic.sh ] && { bash -s < /h/vm_lic.sh; echo "license block exit=$?"; }; '
          'stat -c "mode after %a" .env; ls /opt/kodus-installer /tmp | grep -i pwn || echo "no canary file"')
d = subprocess.run(['docker', 'run', '--rm', '--network', 'none', '-v', f'{S}/vm:/opt/kodus-installer',
                    '-v', f'{S}:/h:ro', 'node:22.23.4-slim', 'bash', '-c', script], capture_output=True, text=True)
print('--- VM (Debian bash 5.2 + mawk) output:')
print(d.stdout.rstrip()); print(d.stderr.rstrip())
lines = open(f'{S}/vm/.env').read().split('\n')
print('--- resulting .env (cat -v style):')
for l in lines:
    print('   ', l.encode('unicode_escape').decode())
expect = dict(cfg['config']); expect.update(cfg.get('env', {}))
exp = {k: expect[k] for k in keys if k in expect and expect[k]}
if 'SH_LICENSE_KEY' in expect: exp['KODUS_LICENSE_KEY'] = expect['SH_LICENSE_KEY']
if 'RESEND_API_KEY' not in exp: exp['RESEND_API_KEY'] = 'disabled-for-dev'
ok = True
print('--- compare (expected = config value, byte-exact):')
for k, v in exp.items():
    got = [l[len(k) + 1:] for l in lines if l.startswith(k + '=')]
    good = got == [v]
    ok &= good
    print(f'    {"OK  " if good else "FAIL"} {k}: expected {v!r} got {got!r}')
for k in keys:
    if k not in exp and not prefill:
        got = [l for l in lines if l.startswith(k + '=')]
        if got: ok = False; print(f'    FAIL {k} should be absent, got {got!r}')
for p in pre[:3]:
    good = p in lines; ok &= good
    print(f'    {"OK  " if good else "FAIL"} untouched line {p!r}')
print('RESULT', 'PASS' if ok else 'FAIL')
