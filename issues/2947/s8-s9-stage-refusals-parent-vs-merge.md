# S8 / S9 / S12 (stage): real CreateSandboxStage.executeStage failure branch + real isRepositorySpecificSandboxFailure, parent 2d7c1466cb vs merge 3fe3689b81

Inputs: git's own refusal text collected on 2026-12-21 from github.com, gitlab.com, bitbucket.org, codeberg.org and dev.azure.com (git ls-remote / fetch with a revoked token, no token, or a valid token on a repository it cannot see; a missing ref), each in the two shapes E2B throws: CommandExitError with stderr, and the provider's own `Error("Git clone failed in E2B sandbox (exit code 128): <stderr>")`. The lease manager stub only rethrows that error. `lookup cause` = real buildRepoLookup(no handle, {cause: context.sandboxUnavailableCause}).unavailableCause. Parent has no cause field (None).

| input | error shape | breaker: repository-specific (parent / merge) | sandboxUnavailableCause (parent / merge) | sandboxUnavailableDetail (merge) | lookup cause (parent / merge) | stage error log (merge) |
|---|---|---|---|---|---|---|
| GitHub: token revoked | CommandExitError(stderr) | True / True | None / repository_access | The Git host refused Kodus's credentials for this repository: check that the Git integration is still connected and can read this repository. | None / repository_access | error: Failed to acquire sandbox lease for PR#1 (all retries exhausted), continuing without it [cause=repository_access] |
| GitHub: token revoked | Error("Git clone failed in E2B sandbox ...") | True / True | None / repository_access | The Git host refused Kodus's credentials for this repository: check that the Git integration is still connected and can read this repository. | None / repository_access | error: Failed to acquire sandbox lease for PR#1 (all retries exhausted), continuing without it [cause=repository_access] |
| GitHub: no credentials sent | CommandExitError(stderr) | True / True | None / repository_access | The Git host refused Kodus's credentials for this repository: check that the Git integration is still connected and can read this repository. | None / repository_access | error: Failed to acquire sandbox lease for PR#1 (all retries exhausted), continuing without it [cause=repository_access] |
| GitHub: no credentials sent | Error("Git clone failed in E2B sandbox ...") | True / True | None / repository_access | The Git host refused Kodus's credentials for this repository: check that the Git integration is still connected and can read this repository. | None / repository_access | error: Failed to acquire sandbox lease for PR#1 (all retries exhausted), continuing without it [cause=repository_access] |
| GitLab: token revoked | CommandExitError(stderr) | True / True | None / repository_access | The Git host refused Kodus's credentials for this repository: check that the Git integration is still connected and can read this repository. | None / repository_access | error: Failed to acquire sandbox lease for PR#1 (all retries exhausted), continuing without it [cause=repository_access] |
| GitLab: token revoked | Error("Git clone failed in E2B sandbox ...") | True / True | None / repository_access | The Git host refused Kodus's credentials for this repository: check that the Git integration is still connected and can read this repository. | None / repository_access | error: Failed to acquire sandbox lease for PR#1 (all retries exhausted), continuing without it [cause=repository_access] |
| Bitbucket: token revoked | CommandExitError(stderr) | True / True | None / repository_access | The Git host refused Kodus's credentials for this repository: check that the Git integration is still connected and can read this repository. | None / repository_access | error: Failed to acquire sandbox lease for PR#1 (all retries exhausted), continuing without it [cause=repository_access] |
| Bitbucket: token revoked | Error("Git clone failed in E2B sandbox ...") | True / True | None / repository_access | The Git host refused Kodus's credentials for this repository: check that the Git integration is still connected and can read this repository. | None / repository_access | error: Failed to acquire sandbox lease for PR#1 (all retries exhausted), continuing without it [cause=repository_access] |
| Forgejo (Codeberg): token revoked | CommandExitError(stderr) | True / True | None / repository_access | The Git host refused Kodus's credentials for this repository: check that the Git integration is still connected and can read this repository. | None / repository_access | error: Failed to acquire sandbox lease for PR#1 (all retries exhausted), continuing without it [cause=repository_access] |
| Forgejo (Codeberg): token revoked | Error("Git clone failed in E2B sandbox ...") | True / True | None / repository_access | The Git host refused Kodus's credentials for this repository: check that the Git integration is still connected and can read this repository. | None / repository_access | error: Failed to acquire sandbox lease for PR#1 (all retries exhausted), continuing without it [cause=repository_access] |
| GitHub: token cannot see the repository | CommandExitError(stderr) | True / True | None / repository_access | The Git host refused Kodus's credentials for this repository: check that the Git integration is still connected and can read this repository. | None / repository_access | error: Failed to acquire sandbox lease for PR#1 (all retries exhausted), continuing without it [cause=repository_access] |
| GitHub: token cannot see the repository | Error("Git clone failed in E2B sandbox ...") | True / True | None / repository_access | The Git host refused Kodus's credentials for this repository: check that the Git integration is still connected and can read this repository. | None / repository_access | error: Failed to acquire sandbox lease for PR#1 (all retries exhausted), continuing without it [cause=repository_access] |
| GitLab: token cannot see the project | CommandExitError(stderr) | True / True | None / repository_access | The Git host refused Kodus's credentials for this repository: check that the Git integration is still connected and can read this repository. | None / repository_access | error: Failed to acquire sandbox lease for PR#1 (all retries exhausted), continuing without it [cause=repository_access] |
| GitLab: token cannot see the project | Error("Git clone failed in E2B sandbox ...") | True / True | None / repository_access | The Git host refused Kodus's credentials for this repository: check that the Git integration is still connected and can read this repository. | None / repository_access | error: Failed to acquire sandbox lease for PR#1 (all retries exhausted), continuing without it [cause=repository_access] |
| Azure Repos: token cannot see the repository (TF401019) | CommandExitError(stderr) | True / True | None / repository_access | The Git host refused Kodus's credentials for this repository: check that the Git integration is still connected and can read this repository. | None / repository_access | error: Failed to acquire sandbox lease for PR#1 (all retries exhausted), continuing without it [cause=repository_access] |
| Azure Repos: token cannot see the repository (TF401019) | Error("Git clone failed in E2B sandbox ...") | True / True | None / repository_access | The Git host refused Kodus's credentials for this repository: check that the Git integration is still connected and can read this repository. | None / repository_access | error: Failed to acquire sandbox lease for PR#1 (all retries exhausted), continuing without it [cause=repository_access] |
| Azure Repos: token revoked | CommandExitError(stderr) | True / True | None / repository_access | The Git host refused Kodus's credentials for this repository: check that the Git integration is still connected and can read this repository. | None / repository_access | error: Failed to acquire sandbox lease for PR#1 (all retries exhausted), continuing without it [cause=repository_access] |
| Azure Repos: token revoked | Error("Git clone failed in E2B sandbox ...") | True / True | None / repository_access | The Git host refused Kodus's credentials for this repository: check that the Git integration is still connected and can read this repository. | None / repository_access | error: Failed to acquire sandbox lease for PR#1 (all retries exhausted), continuing without it [cause=repository_access] |
| Missing ref (deleted branch / force-push), NOT an access problem | CommandExitError(stderr) | True / True | None / None | - | None / sandbox_unavailable | error: Failed to acquire sandbox lease for PR#1 (all retries exhausted), continuing without it [cause=-] |
| Missing ref (deleted branch / force-push), NOT an access problem | Error("Git clone failed in E2B sandbox ...") | True / True | None / None | - | None / sandbox_unavailable | error: Failed to acquire sandbox lease for PR#1 (all retries exhausted), continuing without it [cause=-] |
| GitHub: token revoked, stderr carrying a credential in the URL (S9) | CommandExitError(stderr) | True / True | None / repository_access | The Git host refused Kodus's credentials for this repository: check that the Git integration is still connected and can read this repository. | None / repository_access | error: Failed to acquire sandbox lease for PR#1 (all retries exhausted), continuing without it [cause=repository_access] |
| GitHub: token revoked, stderr carrying a credential in the URL (S9) | Error("Git clone failed in E2B sandbox ...") | True / True | None / repository_access | The Git host refused Kodus's credentials for this repository: check that the Git integration is still connected and can read this repository. | None / repository_access | error: Failed to acquire sandbox lease for PR#1 (all retries exhausted), continuing without it [cause=repository_access] |
| SandboxCapacityTimeoutError | - | False / False | None / None | - | None / sandbox_unavailable | warn: No sandbox capacity for PR#1 after 600000ms (a sandbox slot); continuing without it [cause=-] |
| FixedEgressIpUnavailableError (plan) | - | True / True | None / git_host_blocked | Kodus could not clone the repository from its shared network: your Git host only accepts allowlisted IPs. The fixed outbound IP is available on the Teams and Enterprise plans. Without it, Kodus reaches your Git host from a shared network, so a host that only accepts Kodus's IP refuses the connection. | None / git_host_blocked | warn: No sandbox for PR#1: the Git host refused Kodus's shared network (ip_allow_list, plan), continuing without it [cause=-] |
| plain infra error (ECONNRESET) | - | False / False | None / None | - | None / sandbox_unavailable | error: Failed to acquire sandbox lease for PR#1 (all retries exhausted), continuing without it [cause=-] |

Refusal texts used:

~~~~~json
[
 {
  "label": "GitHub: token revoked",
  "stderr": "remote: Invalid username or token. Password authentication is not supported for Git operations.\nfatal: Authentication failed for 'https://github.com/kodus-olimpo/claude-2946-elig.git/'"
 },
 {
  "label": "GitHub: no credentials sent",
  "stderr": "error: unable to read askpass response from '/usr/bin/false'\nfatal: could not read Username for 'https://github.com': terminal prompts disabled"
 },
 {
  "label": "GitLab: token revoked",
  "stderr": "remote: HTTP Basic: Access denied. If a password was provided for Git authentication, the password was incorrect or you're required to use a token instead of a password. If a token was provided, it was either incorrect, expired, or improperly scoped. See https://gitlab.com/help/topics/git/troubleshooting_git.md#error-on-git-fetch-http-basic-access-denied\nfatal: Authentication failed for 'https://gitlab.com/sartorijr/claude-2946-elig.git/'"
 },
 {
  "label": "Bitbucket: token revoked",
  "stderr": "remote: You may not have access to this repository or it no longer exists in this workspace. If you think this repository exists and you have access, make sure you are authenticated.\nfatal: Authentication failed for 'https://bitbucket.org/kodustech/claude-athena.git/'"
 },
 {
  "label": "Forgejo (Codeberg): token revoked",
  "stderr": "remote: Credentials are incorrect or have expired. Retry your command or see https://codeberg.org/forgejo/forgejo/issues/2809 for more information\nfatal: Authentication failed for 'https://codeberg.org/kodus/claude-athena.git/'"
 },
 {
  "label": "GitHub: token cannot see the repository",
  "stderr": "remote: Repository not found.\nfatal: repository 'https://github.com/kodustech/qa-2947-no-such-repo.git/' not found"
 },
 {
  "label": "GitLab: token cannot see the project",
  "stderr": "remote: The project you were looking for could not be found or you don't have permission to view it.\nfatal: repository 'https://gitlab.com/sartorijr14-group/qa-2947-no-such-project.git/' not found"
 },
 {
  "label": "Azure Repos: token cannot see the repository (TF401019)",
  "stderr": "remote: TF401019: The Git repository with name or identifier qa-2947-no-such-repo does not exist or you do not have permissions for the operation you are attempting.\nfatal: repository 'https://dev.azure.com/<org>/Kodus%20QA/_git/qa-2947-no-such-repo/' not found"
 },
 {
  "label": "Azure Repos: token revoked",
  "stderr": "error: unable to read askpass response from '/usr/bin/false'\nfatal: could not read Username for 'https://dev.azure.com': terminal prompts disabled"
 },
 {
  "label": "Missing ref (deleted branch / force-push), NOT an access problem",
  "stderr": "fatal: couldn't find remote ref refs/heads/qa-2947-deleted-branch"
 },
 {
  "label": "GitHub: token revoked, stderr carrying a credential in the URL (S9)",
  "stderr": "remote: Invalid username or token.\nfatal: Authentication failed for 'https://x-access-token:ghs_FAKE123@github.com/acme-owner/secret-repo.git/'"
 }
]
~~~~~