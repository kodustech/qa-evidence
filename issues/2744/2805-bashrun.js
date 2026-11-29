// Runs many commands in real bash 5.2 (docker ubuntu:24.04, bash 5.2.21, coreutils env), each with `seq`/`__p` replaced by a probe
// that prints PROGOK and the variables it sees. Returns [{out, code}] per command.
const { execFileSync } = require('child_process');
const PRE = `__p(){ echo PROGOK; declare -p TOKEN API_TOKEN ARR A B N QA_VAL X 2>/dev/null; }; seq(){ __p; }; `;
function runBash(cmds) {
  const input = cmds.map((c) => Buffer.from(PRE + c).toString('base64').replace(/\n/g, '')).join('\n') + '\n';
  const script = `mkdir -p /tmp/fb; printf '#!/bin/sh\\necho PROGOK; env | grep -E "^(TOKEN|API_TOKEN|A|B|N|QA_VAL)=" \\n' > /tmp/fb/seq; chmod +x /tmp/fb/seq; export PATH=/tmp/fb:$PATH;
while IFS= read -r l; do printf '%s' "$l" | base64 -d > /tmp/c.sh; o=$(cd /tmp && timeout 5 bash /tmp/c.sh 2>&1 </dev/null); rc=$?; printf '%s\\t%s\\n' "$rc" "$(printf '%s' "$o" | head -c 2000 | base64 | tr -d '\\n')"; done`;
  const out = execFileSync('docker', ['run', '--rm', '-i', 'ubuntu:24.04', 'bash', '-c', script], { input, maxBuffer: 1 << 28 }).toString();
  return out.trim().split('\n').map((l) => { const [rc, b] = l.split('\t'); return { code: Number(rc), out: Buffer.from(b || '', 'base64').toString() }; });
}
module.exports = { runBash };
