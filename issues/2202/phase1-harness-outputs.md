# #2202 phase 1 harness outputs

Worktree at merge 06ead2fcda; parent runs swap the PR's 20 source files back to 9467fef824 (flip.sh). Real adapters + real SDKs; hosts answered a made-up credential (api.bitbucket.org, dev.azure.com, api.github.com, gitlab.com, codeberg.org) or a local HTTP server (Bitbucket DC, status matrix).

## h1-merge
```
H1ROW {"sha":"merge","host":"Bitbucket Cloud","outcome":"threw","name":"HTTPError","httpStatus":401,"refusal":{"status":401},"loggedErrorBytes":2604,"leakPaths":[],"secretFormsInLoggedError":0,"authHeaderNameInLoggedError":true,"runReason":"Git Provider Rejected the Credential — Reconnect the integration in Settings → Git (Bitbucket answered HTTP 401 to the commit list)","runStatus":"skipped"}
H1ROW {"sha":"merge","host":"Azure Repos","outcome":"threw","name":"AxiosError","httpStatus":401,"refusal":{"status":401},"loggedErrorBytes":4894,"leakPaths":[],"secretFormsInLoggedError":0,"authHeaderNameInLoggedError":true,"runReason":"Git Provider Rejected the Credential — Reconnect the integration in Settings → Git (Azure Repos answered HTTP 401 to the commit list)","runStatus":"skipped"}
H1ROW {"sha":"merge","host":"GitHub","outcome":"threw","name":"HttpError","httpStatus":401,"refusal":{"status":401},"loggedErrorBytes":2441,"leakPaths":[],"secretFormsInLoggedError":0,"authHeaderNameInLoggedError":true,"runReason":"Git Provider Rejected the Credential — Reconnect the integration in Settings → Git (GitHub answered HTTP 401 to the commit list)","runStatus":"skipped"}
H1ROW {"sha":"merge","host":"GitLab","outcome":"threw","name":"GitbeakerRequestError","httpStatus":401,"refusal":{"status":401},"loggedErrorBytes":1002,"leakPaths":[],"secretFormsInLoggedError":0,"authHeaderNameInLoggedError":false,"runReason":"Git Provider Rejected the Credential — Reconnect the integration in Settings → Git (GitLab answered HTTP 401 to the commit list)","runStatus":"skipped"}
H1ROW {"sha":"merge","host":"Forgejo","outcome":"threw","name":"Error","httpStatus":401,"refusal":{"status":401},"loggedErrorBytes":2286,"leakPaths":["err.message form0 ctx=nvalid number of segments access token does not exist [sha: ","err.stack form0 ctx=nvalid number of segments access token does not exist [sha: "],"secretFormsInLoggedError":1,"authHeaderNameInLoggedError":false,"runReason":"Git Provider Rejected the Credential — Reconnect the integration in Settings → Git (Forgejo answered HTTP 401 to the commit list)","runStatus":"skipped"}
H1ROW {"sha":"merge","host":"Bitbucket Data Center 401","outcome":"threw","name":"AxiosError","httpStatus":401,"refusal":{"status":401},"loggedErrorBytes":2384,"leakPaths":[],"secretFormsInLoggedError":0,"authHeaderNameInLoggedError":true,"runReason":"Git Provider Rejected the Credential — Reconnect the integration in Settings → Git (Bitbucket answered HTTP 401 to the commit list)","runStatus":"skipped"}
H1ROW {"sha":"merge","host":"Bitbucket Data Center 403","outcome":"threw","name":"AxiosError","httpStatus":403,"refusal":{"status":403},"loggedErrorBytes":2381,"leakPaths":[],"secretFormsInLoggedError":0,"authHeaderNameInLoggedError":true,"runReason":"Git Provider Rejected the Credential — Reconnect the integration in Settings → Git (Bitbucket answered HTTP 403 to the commit list)","runStatus":"skipped"}
Tests:       7 passed, 7 total
```

## h1-parent
```
H1ROW {"sha":"parent","host":"Bitbucket Cloud","outcome":"returned","value":null}
H1ROW {"sha":"parent","host":"Azure Repos","outcome":"returned","value":null}
H1ROW {"sha":"parent","host":"GitHub","outcome":"threw","name":"HttpError","httpStatus":401,"refusal":"n/a at this sha"}
H1ROW {"sha":"parent","host":"GitLab","outcome":"threw","name":"GitbeakerRequestError","httpStatus":401,"refusal":"n/a at this sha"}
H1ROW {"sha":"parent","host":"Forgejo","outcome":"returned","value":"array(0)"}
H1ROW {"sha":"parent","host":"Bitbucket Data Center 401","outcome":"returned","value":null}
H1ROW {"sha":"parent","host":"Bitbucket Data Center 403","outcome":"returned","value":null}
Tests:       7 passed, 7 total
```

## h2-merge
```
H2ROW {"sha":"merge","host":"Bitbucket Cloud","prDocumentSaved":false,"result":"undefined","errorLogs":["Failed to save pull request data for PR#1"]}
H2ROW {"sha":"merge","host":"Azure Repos","prDocumentSaved":false,"result":"undefined","errorLogs":["Failed to save pull request data for PR#1"]}
Tests:       2 passed, 2 total
```

## h2-parent
```
H2ROW {"sha":"parent","host":"Bitbucket Cloud","prDocumentSaved":true,"savedFiles":"null","savedCommits":"null","result":"pr","errorLogs":[]}
H2ROW {"sha":"parent","host":"Azure Repos","prDocumentSaved":true,"savedFiles":"null","savedCommits":"null","result":"pr","errorLogs":[]}
Tests:       2 passed, 2 total
```

## h3-merge
```
H3ROW {"sha":"merge","adapter":"GitHub","mode":"401","outcome":"threw HttpError","refusal":{"status":401},"runReason":"Git Provider Rejected the Credential — Reconnect the integration in Settings → Git (GitHub answered HTTP 401 to the commit list)","ms":39}
H3ROW {"sha":"merge","adapter":"GitHub","mode":"403 plain (PAT lacks access)","outcome":"threw HttpError","refusal":{"status":403},"runReason":"Git Provider Rejected the Credential — Reconnect the integration in Settings → Git (GitHub answered HTTP 403 to the commit list)","ms":3}
H3ROW {"sha":"merge","adapter":"GitHub","mode":"403 x-ratelimit-remaining:0","outcome":"threw HttpError","refusal":null,"ms":3}
H3ROW {"sha":"merge","adapter":"GitHub","mode":"403 retry-after","outcome":"threw HttpError","refusal":null,"ms":2}
H3ROW {"sha":"merge","adapter":"GitHub","mode":"403 secondary-rate-limit body, no headers","outcome":"threw HttpError","refusal":null,"ms":2}
H3ROW {"sha":"merge","adapter":"GitHub","mode":"404","outcome":"threw HttpError","refusal":null,"ms":2}
H3ROW {"sha":"merge","adapter":"GitHub","mode":"429 retry-after","outcome":"threw HttpError","refusal":null,"ms":2}
H3ROW {"sha":"merge","adapter":"GitHub","mode":"500","outcome":"threw HttpError","refusal":null,"ms":2}
H3ROW {"sha":"merge","adapter":"GitHub","mode":"502","outcome":"threw HttpError","refusal":null,"ms":2}
H3ROW {"sha":"merge","adapter":"GitHub","mode":"503","outcome":"threw HttpError","refusal":null,"ms":2}
H3ROW {"sha":"merge","adapter":"GitHub","mode":"200 []","outcome":"returned array(0)","ms":1}
H3ROW {"sha":"merge","adapter":"GitHub","mode":"connection reset","outcome":"threw HttpError","refusal":null,"ms":3}
H3ROW {"sha":"merge","adapter":"GitLab","mode":"401","outcome":"threw GitbeakerRequestError","refusal":{"status":401},"runReason":"Git Provider Rejected the Credential — Reconnect the integration in Settings → Git (GitLab answered HTTP 401 to the commit list)","ms":13}
H3ROW {"sha":"merge","adapter":"GitLab","mode":"403 plain (PAT lacks access)","outcome":"threw GitbeakerRequestError","refusal":{"status":403},"runReason":"Git Provider Rejected the Credential — Reconnect the integration in Settings → Git (GitLab answered HTTP 403 to the commit list)","ms":4}
H3ROW {"sha":"merge","adapter":"GitLab","mode":"403 x-ratelimit-remaining:0","outcome":"threw GitbeakerRequestError","refusal":null,"ms":4}
H3ROW {"sha":"merge","adapter":"GitLab","mode":"403 retry-after","outcome":"threw GitbeakerRequestError","refusal":null,"ms":3}
H3ROW {"sha":"merge","adapter":"GitLab","mode":"403 secondary-rate-limit body, no headers","outcome":"threw GitbeakerRequestError","refusal":{"status":403},"runReason":"Git Provider Rejected the Credential — Reconnect the integration in Settings → Git (GitLab answered HTTP 403 to the commit list)","ms":3}
H3ROW {"sha":"merge","adapter":"GitLab","mode":"404","outcome":"threw GitbeakerRequestError","refusal":null,"ms":2}
H3ROW {"sha":"merge","adapter":"GitLab","mode":"429 retry-after","outcome":"threw GitbeakerRetryError","refusal":null,"ms":2}
H3ROW {"sha":"merge","adapter":"GitLab","mode":"500","outcome":"threw GitbeakerRetryError","refusal":null,"ms":2}
H3ROW {"sha":"merge","adapter":"GitLab","mode":"502","outcome":"threw GitbeakerRetryError","refusal":null,"ms":2}
H3ROW {"sha":"merge","adapter":"GitLab","mode":"503","outcome":"threw GitbeakerRetryError","refusal":null,"ms":2}
H3ROW {"sha":"merge","adapter":"GitLab","mode":"200 []","outcome":"threw GitbeakerRetryError","refusal":null,"ms":7}
H3ROW {"sha":"merge","adapter":"GitLab","mode":"connection reset","outcome":"threw GitbeakerRetryError","refusal":null,"ms":3}
H3ROW {"sha":"merge","adapter":"Forgejo","mode":"401","outcome":"threw Error","refusal":{"status":401},"runReason":"Git Provider Rejected the Credential — Reconnect the integration in Settings → Git (Forgejo answered HTTP 401 to the commit list)","ms":11}
H3ROW {"sha":"merge","adapter":"Forgejo","mode":"403 plain (PAT lacks access)","outcome":"threw Error","refusal":{"status":403},"runReason":"Git Provider Rejected the Credential — Reconnect the integration in Settings → Git (Forgejo answered HTTP 403 to the commit list)","ms":1}
H3ROW {"sha":"merge","adapter":"Forgejo","mode":"403 x-ratelimit-remaining:0","outcome":"returned null","ms":1}
H3ROW {"sha":"merge","adapter":"Forgejo","mode":"403 retry-after","outcome":"returned null","ms":1}
H3ROW {"sha":"merge","adapter":"Forgejo","mode":"403 secondary-rate-limit body, no headers","outcome":"returned null","ms":1}
H3ROW {"sha":"merge","adapter":"Forgejo","mode":"404","outcome":"returned null","ms":1}
H3ROW {"sha":"merge","adapter":"Forgejo","mode":"429 retry-after","outcome":"threw Error","refusal":null,"ms":0}
H3ROW {"sha":"merge","adapter":"Forgejo","mode":"500","outcome":"returned null","ms":0}
H3ROW {"sha":"merge","adapter":"Forgejo","mode":"502","outcome":"returned null","ms":1}
H3ROW {"sha":"merge","adapter":"Forgejo","mode":"503","outcome":"returned null","ms":1}
H3ROW {"sha":"merge","adapter":"Forgejo","mode":"200 []","outcome":"returned array(0)","ms":1}
H3ROW {"sha":"merge","adapter":"Forgejo","mode":"connection reset","outcome":"threw Error","refusal":null,"ms":1}
H3ROW {"sha":"merge","adapter":"Bitbucket DC","mode":"401","outcome":"threw AxiosError","refusal":{"status":401},"runReason":"Git Provider Rejected the Credential — Reconnect the integration in Settings → Git (Bitbucket answered HTTP 401 to the commit list)","ms":4}
H3ROW {"sha":"merge","adapter":"Bitbucket DC","mode":"403 plain (PAT lacks access)","outcome":"threw AxiosError","refusal":{"status":403},"runReason":"Git Provider Rejected the Credential — Reconnect the integration in Settings → Git (Bitbucket answered HTTP 403 to the commit list)","ms":1}
H3ROW {"sha":"merge","adapter":"Bitbucket DC","mode":"403 x-ratelimit-remaining:0","outcome":"returned null","ms":0}
H3ROW {"sha":"merge","adapter":"Bitbucket DC","mode":"403 retry-after","outcome":"returned null","ms":0}
H3ROW {"sha":"merge","adapter":"Bitbucket DC","mode":"403 secondary-rate-limit body, no headers","outcome":"threw AxiosError","refusal":{"status":403},"runReason":"Git Provider Rejected the Credential — Reconnect the integration in Settings → Git (Bitbucket answered HTTP 403 to the commit list)","ms":1}
H3ROW {"sha":"merge","adapter":"Bitbucket DC","mode":"404","outcome":"returned null","ms":0}
H3ROW {"sha":"merge","adapter":"Bitbucket DC","mode":"429 retry-after","outcome":"threw AxiosError","refusal":null,"ms":1}
H3ROW {"sha":"merge","adapter":"Bitbucket DC","mode":"500","outcome":"returned null","ms":0}
H3ROW {"sha":"merge","adapter":"Bitbucket DC","mode":"502","outcome":"returned null","ms":0}
H3ROW {"sha":"merge","adapter":"Bitbucket DC","mode":"503","outcome":"returned null","ms":1}
H3ROW {"sha":"merge","adapter":"Bitbucket DC","mode":"200 []","outcome":"returned array(0)","ms":0}
H3ROW {"sha":"merge","adapter":"Bitbucket DC","mode":"connection reset","outcome":"threw Error","refusal":null,"ms":1}
H3ROW {"sha":"merge","adapter":"Azure Repos","mode":"401","outcome":"threw AxiosError","refusal":{"status":401},"runReason":"Git Provider Rejected the Credential — Reconnect the integration in Settings → Git (Azure Repos answered HTTP 401 to the commit list)","ms":4}
H3ROW {"sha":"merge","adapter":"Azure Repos","mode":"403 plain (PAT lacks access)","outcome":"threw AxiosError","refusal":{"status":403},"runReason":"Git Provider Rejected the Credential — Reconnect the integration in Settings → Git (Azure Repos answered HTTP 403 to the commit list)","ms":1}
H3ROW {"sha":"merge","adapter":"Azure Repos","mode":"403 x-ratelimit-remaining:0","outcome":"returned null","ms":0}
H3ROW {"sha":"merge","adapter":"Azure Repos","mode":"403 retry-after","outcome":"returned null","ms":1}
H3ROW {"sha":"merge","adapter":"Azure Repos","mode":"403 secondary-rate-limit body, no headers","outcome":"threw AxiosError","refusal":{"status":403},"runReason":"Git Provider Rejected the Credential — Reconnect the integration in Settings → Git (Azure Repos answered HTTP 403 to the commit list)","ms":0}
H3ROW {"sha":"merge","adapter":"Azure Repos","mode":"404","outcome":"returned null","ms":0}
H3ROW {"sha":"merge","adapter":"Azure Repos","mode":"429 retry-after","outcome":"threw AxiosError","refusal":null,"ms":6}
H3ROW {"sha":"merge","adapter":"Azure Repos","mode":"500","outcome":"returned null","ms":1}
H3ROW {"sha":"merge","adapter":"Azure Repos","mode":"502","outcome":"returned null","ms":0}
H3ROW {"sha":"merge","adapter":"Azure Repos","mode":"503","outcome":"returned null","ms":0}
H3ROW {"sha":"merge","adapter":"Azure Repos","mode":"200 []","outcome":"returned array(0)","ms":0}
H3ROW {"sha":"merge","adapter":"Azure Repos","mode":"connection reset","outcome":"threw Error","refusal":null,"ms":0}
Tests:       60 passed, 60 total
```

## h4-merge
```
H4ROW {"label":"GitHub App (authMode oauth) + 401","emits":0,"logs":["error:GitHub rejected the GitHub App credential Kodus holds owner=kodus notified=false"],"keys":[]}
H4ROW {"label":"GitHub App + 403 (suspended/narrowed)","emits":1,"payload":{"platform":"GitHub","httpStatus":403,"repoName":"acme/a","prUrl":"https://example.invalid/pr/1","integrationId":"integ-1"},"logs":["warn:Code host rejected the credential owner=customer notified=true"],"keys":["notif:code_host_credential_rejected:org-A:integ-1:GITHUB:403:acme/a-id"]}
H4ROW {"label":"GitHub token + 401","emits":1,"payload":{"platform":"GitHub","httpStatus":401,"repoName":"acme/a","prUrl":"https://example.invalid/pr/1","integrationId":"integ-1"},"logs":["warn:Code host rejected the credential owner=customer notified=true"],"keys":["notif:code_host_credential_rejected:org-A:integ-1:GITHUB:401"]}
H4ROW {"label":"GitHub record without authMode + 401","emits":0,"logs":["error:GitHub rejected the GitHub App credential Kodus holds owner=kodus notified=false"],"keys":[]}
H4ROW {"label":"GitHub record unreadable (throws) + 401","emits":1,"payload":{"platform":"GitHub","httpStatus":401,"repoName":"acme/a","prUrl":"https://example.invalid/pr/1","integrationId":"integ-1"},"logs":["warn:Could not read the auth mode of a rejected GitHub credential","warn:Code host rejected the credential owner=unknown notified=true"],"keys":["notif:code_host_credential_rejected:org-A:integ-1:GITHUB:401"]}
H4ROW {"label":"GitHub record missing + 401","emits":1,"payload":{"platform":"GitHub","httpStatus":401,"repoName":"acme/a","prUrl":"https://example.invalid/pr/1","integrationId":"integ-1"},"logs":["warn:Code host rejected the credential owner=unknown notified=true"],"keys":["notif:code_host_credential_rejected:org-A:integ-1:GITHUB:401"]}
H4ROW {"label":"GitLab OAuth + 401","emits":1,"payload":{"platform":"GitLab","httpStatus":401,"repoName":"acme/a","prUrl":"https://example.invalid/pr/1","integrationId":"integ-1"},"logs":["warn:Code host rejected the credential owner=customer notified=true"],"keys":["notif:code_host_credential_rejected:org-A:integ-1:GITLAB:401"]}
H4ROW {"label":"Bitbucket + 401","emits":1,"payload":{"platform":"Bitbucket","httpStatus":401,"repoName":"acme/a","prUrl":"https://example.invalid/pr/1","integrationId":"integ-1"},"logs":["warn:Code host rejected the credential owner=customer notified=true"],"keys":["notif:code_host_credential_rejected:org-A:integ-1:BITBUCKET:401"]}
H4ROW {"label":"403 A, 403 A, 403 B, 401 A, 401 B","emits":3,"payload":{"platform":"GitLab","httpStatus":403,"repoName":"acme/a","prUrl":"https://example.invalid/pr/1","integrationId":"integ-1"},"logs":["warn:Code host rejected the credential owner=customer notified=true","warn:Code host rejected the credential owner=customer notified=false","warn:Code host rejected the credential owner=customer notified=true","warn:Code host rejected the credential owner=customer notified=true","warn:Code host rejected the credential owner=customer notified=false"],"keys":["notif:code_host_credential_rejected:org-A:integ-1:GITLAB:403:acme/a-id","notif:code_host_credential_rejected:org-A:integ-1:GITLAB:403:acme/b-id","notif:code_host_credential_rejected:org-A:integ-1:GITLAB:401"]}
H4ROW {"label":"emit throws (1st refusal)","emits":0,"logs":["error:Could not tell the owners that the code host rejected the credential"],"keys":[]}
H4ROW {"label":"after emit failure (2nd refusal)","emits":1,"payload":{"platform":"Bitbucket","httpStatus":401,"repoName":"acme/a","prUrl":"https://example.invalid/pr/1","integrationId":"integ-1"},"logs":["error:Could not tell the owners that the code host rejected the credential","warn:Code host rejected the credential owner=customer notified=true"],"keys":["notif:code_host_credential_rejected:org-A:integ-1:BITBUCKET:401"]}
H4ROW {"label":"lock throws, two refusals","emits":2,"payload":{"platform":"Bitbucket","httpStatus":401,"repoName":"acme/a","prUrl":"https://example.invalid/pr/1","integrationId":"integ-1"},"logs":["warn:Could not claim the notice window of a rejected credential; telling the owners anyway","warn:Code host rejected the credential owner=customer notified=true","warn:Could not claim the notice window of a rejected credential; telling the owners anyway","warn:Code host rejected the credential owner=customer notified=true"],"keys":[]}
H4ROW {"label":"connection cannot be resolved","emits":1,"payload":{"platform":"Bitbucket","httpStatus":401,"repoName":"acme/a","prUrl":"https://example.invalid/pr/1"},"logs":["warn:Could not resolve the connection of a rejected credential","warn:Code host rejected the credential owner=customer notified=true"],"keys":["notif:code_host_credential_rejected:org-A:team-A:BITBUCKET:401"]}
Tests:       3 passed, 3 total
```

## h5-merge
```
H5DEFAULTS {"criticality":"critical","category":"review","label":"Git Provider Rejected the Credential","defaultChannels":["email","in_app"],"icon":"shield-alert","pageSeverity":true,"actionLabel":"Reconnect","defaultRoles":["owner"]}
H5ROW {"case":"bitbucket-401","subject":"Reviews stopped: Bitbucket rejected the credential","from":{"email":"noreply@notifications.kodus.io","name":"Kody from Kodus"},"inApp":{"title":"Reviews stopped: Bitbucket rejected the credential","body":"Bitbucket answered HTTP 401 when Kody read a pull request in kodustech/claude-2202-cred. Automatic reviews on this connection are skipped until you reconnect the integration with a valid credential. Bitbucket API tokens expire after at most a year: create a new one and reconnect.","ctaUrl":"/settings/git"},"emailLinks":["https://qa.web.kodus.io/settings/git","https://bitbucket.org/kodustech/claude-2202-cred/pull-requests/1","https://kodus.io"]}
H5ROW {"case":"gitlab-403","subject":"Reviews skipped: GitLab refused access to sartorijr/claude-2202-cred","from":{"email":"noreply@notifications.kodus.io","name":"Kody from Kodus"},"inApp":{"title":"Reviews skipped: GitLab refused access to sartorijr/claude-2202-cred","body":"GitLab answered HTTP 403 when Kody read a pull request in sartorijr/claude-2202-cred. Reviews of sartorijr/claude-2202-cred are skipped until the integration can read it again: check the repository access of its token or app, or reconnect the integration.","ctaUrl":"/settings/git"},"emailLinks":["https://qa.web.kodus.io/settings/git","https://gitlab.com/sartorijr/claude-2202-cred/-/merge_requests/1","https://kodus.io"]}
H5ROW {"case":"azure-401-no-repo","subject":"Reviews stopped: Azure Repos rejected the credential","from":{"email":"noreply@notifications.kodus.io","name":"Kody from Kodus"},"inApp":{"title":"Reviews stopped: Azure Repos rejected the credential","body":"Azure Repos answered HTTP 401 when Kody read a pull request. Automatic reviews on this connection are skipped until you reconnect the integration with a valid credential.","ctaUrl":"/settings/git"},"emailLinks":["https://qa.web.kodus.io/settings/git","https://kodus.io"]}
Tests:       1 passed, 1 total
```

## h6-merge
```
H6ROW {"sha":"merge","host":"Bitbucket Cloud","outcome":"returned null"}
H6ROW {"sha":"merge","host":"Azure Repos","outcome":"returned null"}
H6ROW {"sha":"merge","host":"Forgejo","outcome":"returned null"}
Tests:       3 passed, 3 total
```
