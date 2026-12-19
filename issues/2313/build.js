// Transpile the real modules at a commit into ./build/<label>/ (no install; uses the checkout's typescript read-only).
const { execFileSync } = require('child_process');
const fs = require('fs'), path = require('path');
const REPO = process.env.KODUS_REPO;
const ts = require(path.join(REPO, 'node_modules/typescript'));
const D = 'libs/code-review/infrastructure/agents/collaborators/';
const FILES = {
  'rule-context.retriever.js': D + 'rule-context.retriever.ts',
  'repo-lookup.js': D + 'repo-lookup.ts',
  'repo-slices.js': D + 'repo-slices.ts',
  'shell-quote.js': 'libs/code-review/infrastructure/adapters/services/shell-quote.ts',
};
function build(sha, label) {
  const out = path.join(__dirname, 'build', label);
  fs.mkdirSync(out, { recursive: true });
  for (const [js, src] of Object.entries(FILES)) {
    const code = execFileSync('git', ['-C', REPO, 'show', `${sha}:${src}`], { encoding: 'utf8' });
    let res = ts.transpileModule(code, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
    res = res.replace(/require\("@libs\/code-review\/infrastructure\/adapters\/services\/shell-quote"\)/g, 'require("./shell-quote")');
    if (/require\("@libs\//.test(res)) throw new Error(`${js} still requires @libs: ${res.match(/require\("@libs[^)]*\)/g)}`);
    fs.writeFileSync(path.join(out, js), res);
  }
  return out;
}
module.exports = { build };
if (require.main === module) {
  const [sha, label] = process.argv.slice(2);
  console.log(build(sha, label));
}
