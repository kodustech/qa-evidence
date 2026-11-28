#!/usr/bin/env python3
"""C1-C3: real kodus-installer chain. Operator side: provision.sh's remote blocks rendered by
/bin/bash 3.2 with `set -euo pipefail` (provision.sh:27) and LANG=en_US.UTF-8, _common.sh sourcing
the config. VM side (mongo:7 image = Ubuntu 22.04, bash 5.1, mawk, openssl; --network none):
installer origin/main exported read-only, `cp .env.example .env && ./scripts/generate-secrets.sh`,
then the rendered blocks. Container side: `docker compose config` on the installer's own
docker-compose.yml, comparing the api service environment with the config value.
usage: c.py <tree m|p> <case> <case-json>"""
import json, os, re, shlex, shutil, subprocess, sys
ROOT = os.environ['RUNROOT']
tree, case, cj = sys.argv[1:4]
cfg = json.load(open(cj))
S = f'{ROOT}/harness/c/scratch/{tree}-{case}'
shutil.rmtree(S, ignore_errors=True)
for d in ('home/.kodus-dev', 'repo/scripts/selfhosted', 'vm'):
    os.makedirs(f'{S}/{d}')
src = f'{ROOT}/{tree}/scripts/selfhosted'
shutil.copy(f'{src}/_common.sh', f'{S}/repo/scripts/selfhosted/')
with open(f'{S}/home/.kodus-dev/config', 'w') as f:
    for k, v in cfg['config'].items():
        f.write(f'{k}={shlex.quote(v)}\n')
# installer origin/main, exported without touching the checkout
inst = os.environ['INSTALLER']
subprocess.run(f'git -C {shlex.quote(inst)} archive origin/main | tar -x -C {shlex.quote(S + "/vm")}', shell=True, check=True)
prov = open(f'{src}/provision.sh').read()
main_block = re.findall(r'^ssh_vm bash -s <<REMOTE\n(.*?)^REMOTE$', prov, flags=re.S | re.M)[0]
lic = re.search(r'if \[ -n "\$\{SH_LICENSE_KEY:-\}" \]; then\n(.*?)\nelse', prov, flags=re.S).group(1)
lic_r = lic.replace('ssh_vm bash -s <<REMOTE', 'cat <<REMOTE')
lic_r = re.sub(r'ssh_vm "(cd /opt/kodus-installer && grep.*?)"$', r'cat <<LICX\n\1\nLICX', lic_r, flags=re.S | re.M)
lic_r = re.sub(r'^\s*log .*$', ':', lic_r, flags=re.M)
render = ['set -euo pipefail', f'. "{S}/repo/scripts/selfhosted/_common.sh"',
          'IMAGE_TAG=t SERVER_IP=1.2.3.4 SERVER_TUNNEL_URL=https://tun',
          'cat <<REMOTE\n' + main_block + 'REMOTE', 'echo "#### LICENSE BLOCK"',
          'if [ -n "${SH_LICENSE_KEY:-}" ]; then\n' + lic_r + '\nfi']
open(f'{S}/render.sh', 'w').write('\n'.join(render) + '\n')
env = {'HOME': f'{S}/home', 'PATH': '/usr/bin:/bin:/usr/sbin:/sbin', 'LANG': 'en_US.UTF-8', 'LC_ALL': 'en_US.UTF-8'}
env.update(cfg.get('env', {}))
r = subprocess.run(['/bin/bash', f'{S}/render.sh'], env=env, capture_output=True)
out = r.stdout.decode('utf-8', 'surrogateescape')
print(f'--- render: /bin/bash 3.2, set -euo pipefail, LANG=en_US.UTF-8: exit {r.returncode}; stderr: {r.stderr.decode().strip() or "(none)"}')
main_r, _, lic_out = out.partition('#### LICENSE BLOCK\n')
for l in out.splitlines():
    if re.match(r'\s*(env_set|selfhosted_env_set) (API_LLM|API_OPEN|RESEND|KODUS_LIC)', l): print('   ', l)
open(f'{S}/vm_main.sh', 'w', encoding='utf-8', errors='surrogateescape').write(main_r)
open(f'{S}/vm_lic.sh', 'w', encoding='utf-8', errors='surrogateescape').write(lic_out)
script = ('set -e; cd /opt/kodus-installer; cp .env.example .env && ./scripts/generate-secrets.sh >/tmp/gen.log 2>&1; '
          'echo "generate-secrets exit=$?"; set +e; bash -s < /h/vm_main.sh; echo "main block exit=$?"; '
          '[ -s /h/vm_lic.sh ] && { bash -s < /h/vm_lic.sh; echo "license block exit=$?"; }; '
          'ls /opt/kodus-installer /tmp | grep -i pwn || echo "no canary file"')
d = subprocess.run(['docker', 'run', '--rm', '--network', 'none', '--entrypoint', 'bash', '-v', f'{S}/vm:/opt/kodus-installer',
                    '-v', f'{S}:/h:ro', 'mongo:7', '-c', script], capture_output=True, text=True)
print('--- VM (mongo:7 = Ubuntu 22.04, bash 5.1, mawk):'); print(d.stdout.rstrip()); print(d.stderr.rstrip())
keys = ['API_LLM_PROVIDER', 'API_LLM_PROVIDER_MODEL', 'API_LLM_API_KEY', 'API_LLM_BASE_URL',
        'API_LLM_REASONING_EFFORT', 'API_OPEN_AI_API_KEY', 'API_OPENAI_FORCE_BASE_URL', 'RESEND_API_KEY', 'KODUS_LICENSE_KEY']
lines = open(f'{S}/vm/.env', encoding='utf-8', errors='surrogateescape').read().split('\n')
exp_all = dict(cfg['config']); exp_all.update(cfg.get('env', {}))
exp = {k: exp_all[k] for k in keys if exp_all.get(k)}
if exp_all.get('SH_LICENSE_KEY'): exp['KODUS_LICENSE_KEY'] = exp_all['SH_LICENSE_KEY']
exp.setdefault('RESEND_API_KEY', 'disabled-for-dev')
print('--- installer .env lines for these keys (after .env.example + generate-secrets + remote block):')
for k in keys:
    for l in lines:
        if l.startswith(k + '=') or l.startswith('#' + k) or l.startswith('# ' + k + '='):
            print('   ', repr(l))
dc = subprocess.run(['docker', 'compose', 'config', '--format', 'json'], cwd=f'{S}/vm', capture_output=True, text=True,
                    env={'PATH': '/usr/local/bin:/usr/bin:/bin', 'HOME': '/home/operator', 'DOCKER_CONFIG': os.environ['DOCKER_CONFIG']})
print('--- docker compose config exit', dc.returncode, '| warnings:', len([l for l in dc.stderr.splitlines() if 'warn' in l.lower()]))
for l in dc.stderr.splitlines()[:6]: print('   ', l)
apienv = json.loads(dc.stdout)['services']['api']['environment'] if dc.returncode == 0 else {}
ok_env = ok_app = True
print('--- compare (expected = config value):')
for k, v in exp.items():
    got = [l[len(k) + 1:] for l in lines if l.startswith(k + '=')]
    g_env = got == [v]; ok_env &= g_env
    a = apienv.get(k); a = a.replace('$$', '$') if isinstance(a, str) else a
    g_app = a == v; ok_app &= g_app
    print(f'    .env {"OK  " if g_env else "FAIL"} | api container {"OK  " if g_app else "FAIL"} | {k}: expected {v!r} .env {got!r} container {a!r}')
print('RESULT .env', 'PASS' if ok_env else 'FAIL', '| container', 'PASS' if ok_app else 'FAIL')
