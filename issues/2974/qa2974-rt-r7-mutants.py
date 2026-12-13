import subprocess, os, sys
os.chdir(os.path.dirname(os.path.abspath(__file__))+'/h7')
P='libs/code-review/infrastructure/agents/custom-agents/custom-agent-scope.ts'
H='libs/platform/infrastructure/adapters/services/azureRepos/azure-repos-request-helper.ts'
V='libs/code-review/pipeline/stages/validate-config.stage.ts'
C='apps/cli/src/services/custom-agents.service.ts'
specs=[l.strip() for l in open('specs.txt') if l.startswith('libs')]
scope_specs=[os.path.join(os.path.dirname(P),f) for f in os.listdir(os.path.dirname(P)) if 'scope' in f and 'spec' in f]
M={
 'm1 helper 4xx -> agentLabels: []': (H, """                throw new AzureLabelReadError();
            }
            return { ...data, agentLabels: undefined };""", """                throw new AzureLabelReadError();
            }
            return { ...data, agentLabels: [] };"""),
 'm2 drop labelsUnavailable guard in prConditionHolds': (P, "        if (pullRequest?.labelsUnavailable) return false;\n", ""),
 'm3 readAzureLabels returns [] after retries': (V, """                providerUnavailable,
            },
        });
        return undefined;""", """                providerUnavailable,
            },
        });
        return [];"""),
 'm4 CLI prepareAgentForSave drops prConditions': (C, """        ...(agent.prConditions?.length && {""", """        ...(false && agent.prConditions?.length && {"""),
}
for name,(f,a,b) in M.items():
    src=open(f).read(); assert src.count(a)==1, (name, src.count(a))
    open(f,'w').write(src.replace(a,b))
    try:
        if f==C:
            r=subprocess.run(['./node_modules/.bin/vitest','run','src/services/__tests__/custom-agents.service.test.ts'],cwd='apps/cli',capture_output=True,text=True,timeout=300)
        else:
            env=dict(os.environ,NODE_OPTIONS='--experimental-vm-modules',API_NODE_ENV='test')
            r=subprocess.run(['npx','jest','-c','jest.config.ts']+specs+scope_specs,capture_output=True,text=True,env=env,timeout=550)
        out=r.stdout+r.stderr
        summ=[l for l in out.splitlines() if l.strip().startswith(('Tests:','Test Suites:','Tests ','Test Files')) or '✕' in l or l.strip().startswith('×') or ' FAIL ' in l][:15]
        print('=== '+name); print('\n'.join(summ))
    finally:
        open(f,'w').write(src)
