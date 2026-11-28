import sys
W=sys.argv[1]; m=sys.argv[2]
M=W+'/libs/sandbox/infrastructure/services/sandbox-lease-manager.service.ts'
F=W+'/libs/code-review/infrastructure/agents/adapters/finder-tools.adapter.ts'
def edit(path,a,b):
    s=open(path).read(); assert s.count(a)==1,(m,a[:60],s.count(a)); open(path,'w').write(s.replace(a,b))
if m=='MA': edit(M,"            inFlight.running += 1;\n            try {\n                return await work();","            return work(); // MUTANT MA\n            inFlight.running += 1;\n            try {\n                return await work();")
elif m=='MB': edit(M,"            inFlight.running += 1;\n            try {\n                return await work();\n            } finally {\n                settled();\n            }","            inFlight.running += 1;\n            const r = await work(); // MUTANT MB\n            settled();\n            return r;")
elif m=='MC': edit(M,"                ),\n                hold,\n            } as unknown","                ),\n            } as unknown")
elif m=='MD': edit(M,"            inFlight.running -= 1;\n            inFlight.lastSettledAt = Date.now();\n            if (inFlight.running === 0) {\n                for (const resolve of inFlight.waiters.splice(0)) resolve();","            inFlight.running -= 1; // MUTANT MD\n            if (inFlight.running === 0) {\n                for (const resolve of inFlight.waiters.splice(0)) resolve();")
elif m=='ME': edit(F,"hold ? cached.map((tool) => holdingSandbox(tool, hold)) : cached","cached /* MUTANT ME */")
elif m=='MF': edit(F,"        ...(tool.strict !== undefined && { strict: tool.strict }),\n","")
print('applied',m)
if m=='MG': edit(W+'/libs/code-review/infrastructure/agents/providers/base-code-review-agent.provider.ts',"            const loopSecrets: AgentLoopSecrets = {\n                remoteCommands: input.remoteCommands,","            const loopSecrets: AgentLoopSecrets = {\n                remoteCommands: { ...input.remoteCommands, hold: undefined } as any, // MUTANT MG")
