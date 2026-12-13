# Independent line-code calculator, written from GitLab lib/gitlab/diff/parser.rb semantics:
# hunk header sets line_old/line_new from "-N"/"+N"; each line is emitted with the CURRENT (old,new);
# then '+' advances new, '-' advances old, '\' advances nothing, anything else advances both.
# line_code = sha1(file_path) + "_" + old + "_" + new  (Gitlab::Git.diff_line_code).
import hashlib, json, re, sys
def lines_of(patch):
    out=[]; lo=ln=None
    for raw in patch.splitlines():   # like Ruby diff.lines: no phantom trailing line
        if raw.startswith('@@ -'):
            lo=abs(int(re.search(r'-[0-9]*',raw).group(0) or 0)); ln=abs(int(re.search(r'\+[0-9]*',raw).group(0)[1:] or 0)); continue
        if lo is None: continue
        t=raw[:1]
        if t=='\\': continue
        typ='new' if t=='+' else ('old' if t=='-' else None)
        if typ!='old': out.append({'new':ln,'old':lo,'type':typ})
        if t=='+': ln+=1
        elif t=='-': lo+=1
        else: ln+=1; lo+=1
    return out
def code(path, patch, newline):
    h=hashlib.sha1(path.encode()).hexdigest()
    for l in lines_of(patch):
        if l['new']==newline: return f"{h}_{l['old']}_{l['new']}", l['type']
    return None, None
