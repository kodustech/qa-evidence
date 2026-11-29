import sys
W=sys.argv[1]; m=sys.argv[2]
M=W+'/libs/sandbox/infrastructure/services/sandbox-lease-manager.service.ts'
F=W+'/libs/code-review/infrastructure/agents/adapters/finder-tools.adapter.ts'
P=W+'/libs/code-review/infrastructure/agents/providers/base-code-review-agent.provider.ts'
def edit(path,a,b):
    s=open(path).read(); assert s.count(a)==1,(m,a[:60],s.count(a)); open(path,'w').write(s.replace(a,b))
if m=='M1': edit(M,"!warnedUseAfterRelease &&\n                            heldCall.getStore() !== inFlight","!warnedUseAfterRelease /* MUTANT M1 */")
elif m=='M2': edit(M,"return use.releasedAt\n                    ? await work()\n                    : await heldCall.run(inFlight, work);","return await heldCall.run(inFlight, work); // MUTANT M2")
elif m=='M3': edit(F,"    Object.defineProperty(held, 'toJSON', { value: () => tool });\n","    // MUTANT M3\n")
elif m=='M4': edit(F,"Object.defineProperty(held, 'toJSON', { value: () => tool });","Object.defineProperty(held, 'toJSON', { value: () => ({ name: tool.name, description: tool.description, inputSchema: tool.inputSchema }) }); // MUTANT M4")
elif m=='MG': edit(P,"            const loopSecrets: AgentLoopSecrets = {\n                remoteCommands: input.remoteCommands,","            const loopSecrets: AgentLoopSecrets = {\n                remoteCommands: { ...input.remoteCommands, hold: undefined } as any, // MUTANT MG")
print('applied',m)
