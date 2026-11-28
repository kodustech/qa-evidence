"""tok2.py <prompts_dir> <out.json>: DeepSeek V3.2 tokenizer on each recorded first call: system + user + that call's own tool list."""
import json, os, sys, glob
from tokenizers import Tokenizer
D, OUT = sys.argv[1], sys.argv[2]
t = Tokenizer.from_file(os.path.join(os.path.dirname(os.path.abspath(sys.argv[0])), 'dstok', 'tokenizer-DeepSeek-V3.2.json'))
n = lambda s: len(t.encode(s, add_special_tokens=False).ids)
res = {}
for f in sorted(glob.glob(os.path.join(D, '*.json'))):
    d = json.load(open(f)); name = os.path.basename(f)[:-5]
    sysT, userT, toolsT = n(d['system']), n(d['user']), n(json.dumps(d['tools']))
    real = sysT + userT + toolsT
    res[name] = {'window': d['window'], 'budget': d['budget'], 'files': d['files'], 'estimate': d['estimate'], 'real': real, 'realPctOfBudget': round(100 * real / d['budget'], 1),
                 'estErrPct': round(100 * (d['estimate'] - real) / real, 1), 'sys': sysT, 'user': userT, 'tools': toolsT, 'nTools': len(d['tools'])}
    print(f"{name:26} win={d['window']:>6} budget={d['budget']:>6} est={d['estimate']:>6} real={real:>6} ({res[name]['realPctOfBudget']}% of budget, est err {res[name]['estErrPct']}%) tools={len(d['tools'])} toolsTok={toolsT}")
json.dump(res, open(OUT, 'w'), indent=1)
