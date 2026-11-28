"""tok.py <prompts_dir> <sha> <out.json>: DeepSeek V3.2 tokenizer (matches Fireworks prompt_tokens on QA's diffs) on each dumped first call: system + user + tool schemas."""
import json, os, sys, glob
from tokenizers import Tokenizer
D, SHA, OUT = sys.argv[1], sys.argv[2], sys.argv[3]
t = Tokenizer.from_file(os.path.join(os.path.dirname(os.path.abspath(sys.argv[0])), 'dstok', 'tokenizer-DeepSeek-V3.2.json'))
n = lambda s: len(t.encode(s, add_special_tokens=False).ids)
toolsTok = n(json.dumps(json.load(open(os.path.join(D, 'tools.json')))))
res = {'_toolsTokens': toolsTok}
for f in sorted(glob.glob(os.path.join(D, f'{SHA}-*.json'))):
    d = json.load(open(f)); name = os.path.basename(f)[len(SHA) + 1:-5]
    sysT, userT, diffT = n(d['system']), n(d['user']), n(d['diff'])
    real = sysT + userT + toolsTok
    res[name] = {'window': d['window'], 'budget': d['budget'], 'files': d['files'], 'estimate': d['estimate'], 'real': real,
                 'realPctOfBudget': round(100 * real / d['budget']), 'estErrPct': round(100 * (d['estimate'] - real) / real),
                 'sys': sysT, 'user': userT, 'tools': toolsTok, 'diff': diffT, 'nonDiff': real - diffT,
                 'cptDiff': round(len(d['diff']) / diffT, 2) if diffT else None}
    print(f"{name:22} win={d['window']:>6} budget={d['budget']:>6} est={d['estimate']:>6} real={real:>6} ({res[name]['realPctOfBudget']}% of budget, est err {res[name]['estErrPct']}%) nonDiff={real-diffT} cptDiff={res[name]['cptDiff']}")
json.dump(res, open(OUT, 'w'), indent=1)
