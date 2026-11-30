/* S7: the reuse-sync command for a review-shaped and a graph-incremental-shaped clone params, through the real syncE2BSandboxRepo. */
import 'reflect-metadata';
import { syncE2BSandboxRepo } from '@libs/sandbox/infrastructure/providers/e2b-sandbox.service';
(async () => {
    const cases: any = {
        review_github_pr: { cloneUrl: 'https://github.com/o/r.git', authToken: 'x', branch: 'feat', prNumber: 7, platform: 'GITHUB', baseBranch: 'main' },
        review_gitlab_pr: { cloneUrl: 'https://gitlab.com/o/r.git', authToken: 'x', branch: 'feat', prNumber: 7, platform: 'GITLAB', baseBranch: 'main' },
        review_cli_sha: { cloneUrl: 'https://github.com/o/r.git', authToken: 'x', branch: 'feat', checkoutSha: 'a'.repeat(40), platform: 'GITHUB' },
        graph_incremental: { cloneUrl: 'https://gitlab.com/o/r.git', authToken: 'x', branch: 'main', includeParentCommit: true, platform: 'GITLAB' },
    };
    for (const [k, p] of Object.entries(cases)) {
        const cmds: string[] = [];
        const sbx: any = { commands: { run: async (c: string) => { cmds.push(c); return { exitCode: 0, stdout: '', stderr: '' }; } }, files: { read: async () => { throw new Error('none'); } } };
        await syncE2BSandboxRepo(sbx, p as any, {});
        console.log(JSON.stringify({ case: k, fetch: (cmds[0].match(/git fetch[^&]*/) || [''])[0].replace(/'[^']*'/g, (m) => (m.includes('http') ? "'<url>'" : m)) }));
    }
})().catch((e) => { console.error(e); process.exit(1); });
