// S4/S5: replay retrieveSiblingFile for a real PR's changed files against the real repo tree.
// Real buildRepoLookup (exists -> listDir(parent, 1)), and a remote whose listDir runs the E2B command shape
// (`[ -e p ] && find p -maxdepth N -type f`) on a local materialized copy of the repository tree at the PR head.
// Usage: node replay.js <label> <treeDir> <changed.json>   changed.json = [{filename,status}] as stored for the PR
const path = require('path'), { execSync } = require('child_process'), fs = require('fs');
const [label, treeDir, changedFile] = process.argv.slice(2);
const B = path.join(__dirname, 'build', label);
const { retrieveForShard } = require(path.join(B, 'rule-context.retriever.js'));
const { buildRepoLookup } = require(path.join(B, '..', 'merge', 'repo-lookup.js'));
const q = (s) => s.replace(/'/g, "'\\''");
const remote = {
  async listDir(p, maxDepth) {
    const safe = q(p.startsWith('-') ? `./${p}` : p);
    try { return execSync(`cd '${q(treeDir)}' && [ -e '${safe}' ] && find '${safe}' -maxdepth ${maxDepth} -type f`, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }); }
    catch (e) { return !e.stdout && e.stderr ? `Error: ${e.stderr}` : (e.stdout || ''); }
  },
  async grep() { throw new Error('unused'); }, async read() { throw new Error('unused'); },
};
const warns = [];
const lookup = buildRepoLookup({ type: 'e2b', remoteCommands: remote }, { warn: (w) => warns.push(w) });
const changed = JSON.parse(fs.readFileSync(changedFile, 'utf8'));
const names = changed.map((c) => c.filename);
(async () => {
  const out = [];
  for (const file of changed) {
    const ctx = await retrieveForShard({ file: { ...file, patch: file.patch || '@@ -1,1 +1,1 @@\n-a\n+b' }, rules: [{ uuid: 'r', contextNeed: { need: 'sibling-file' } }], lookup, changedFilenames: names });
    out.push({ file: file.filename, slices: ctx.slices.map((s) => s.content), unmet: ctx.unmet.length });
  }
  console.log(JSON.stringify({ label, stats: lookup.stats, warns, out }, null, 1));
})();
