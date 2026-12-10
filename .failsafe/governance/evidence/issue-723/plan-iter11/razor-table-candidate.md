| File | 9c70ad92 lines / largest fn eff/depth / nested ternaries | df5c8021 lines / largest fn eff/depth / nested ternaries | WORKTREE lines / largest fn eff/depth / nested ternaries |
|---|---|---|---|
| extension/bootstrapServers.ts | 527 / 277/1 / 0 | 527 / 277/1 / 0 | 527 / 277/1 / 0 |
| extension/github-checks-command.ts | 135 / 44/2 / 0 | 152 / 61/2 / 0 | 178 / 33/1 / 0 |
| extension/githubPushBinding.ts | absent | 40 / 23/1 / 0 | 40 / 23/1 / 0 |
| extension/governedCommit.ts | 209 / 47/1 / 1 | 188 / 27/2 / 1 | 194 / 27/2 / 0 |
| extension/governedCommitFlow.ts | 102 / 30/2 / 0 | 186 / 36/1 / 0 | 186 / 36/1 / 0 |
| extension/governedCommitPublication.ts | absent | 250 / 23/1 / 0 | 250 / 23/1 / 0 |
| extension/governedCommitSelection.ts | absent | 198 / 28/3 / 0 | 198 / 28/3 / 0 |
| extension/governedCommitSelectionFiles.ts | absent | 155 / 25/2 / 0 | 155 / 25/2 / 0 |
| extension/governedCommitStaging.ts | absent | 189 / 32/2 / 0 | 189 / 32/2 / 0 |
| integrations/credentials/credentialGates.ts | 206 / 21/2 / 1 | 222 / 21/2 / 1 | 222 / 21/2 / 0 |
| integrations/github-checks/github-checks-client.ts | 247 / 46/0 / 0 | 250 / 46/0 / 0 | 238 / 46/0 / 0 |
| integrations/github-checks/github-checks-map.ts | 87 / 17/0 / 0 | 118 / 22/2 / 0 | 118 / 22/2 / 0 |
| integrations/github-checks/pr-linkage-audit.ts | 262 / 56/3 / 1 | 266 / 60/3 / 1 | 233 / 37/3 / 0 |
| integrations/github-checks/pr-linkage-issues.ts | absent | absent | 59 / 30/2 / 0 |
| integrations/github-checks/pr-linkage-publish.ts | 45 / 20/1 / 0 | 77 / 25/1 / 0 | 77 / 25/1 / 0 |
| integrations/github-checks/pull-request-response.ts | absent | absent | 25 / 15/2 / 0 |
| integrations/github-checks/shield-check-publish.ts | 153 / 40/2 / 1 | 155 / 40/2 / 1 | 161 / 39/2 / 0 |
| integrations/shield-receipts/shield-evidence.ts | 242 / 40/2 / 0 | 245 / 40/2 / 0 | 245 / 40/2 / 0 |
| test/docs/integration-contracts.test.cjs | 1875 / 201/4 / 5 | 1876 / 201/4 / 5 | 1875 / 201/4 / 5 |
| test/extension/githubAdvisoryApproval.test.ts | absent | absent | 102 / 25/1 / 0 |
| test/extension/githubPushBinding.realGit.security.test.ts | absent | 65 / 8/1 / 0 | 65 / 8/1 / 0 |
| test/extension/githubPushBinding.security.test.ts | absent | 203 / 28/0 / 0 | 203 / 28/0 / 0 |
| test/extension/governedCommit.test.ts | 241 / 13/0 / 0 | 285 / 26/1 / 0 | 144 / 14/0 / 0 |
| test/extension/governedCommitBinding.test.ts | absent | absent | 114 / 26/1 / 0 |
| test/extension/governedCommitDiscovery.test.ts | absent | 246 / 24/2 / 0 | 246 / 24/2 / 0 |
| test/extension/governedCommitFlow.test.ts | 196 / 15/0 / 0 | 250 / 24/1 / 0 | 250 / 24/1 / 0 |
| test/extension/governedCommitHeadBefore.test.ts | absent | absent | 27 / 7/1 / 0 |
| test/extension/governedCommitIndexGuard.test.ts | absent | absent | 174 / 38/1 / 0 |
| test/extension/governedCommitLink.test.ts | 228 / 29/1 / 0 | 455 / 53/1 / 1 | 182 / 29/1 / 0 |
| test/extension/governedCommitManifestMode.realGit.test.ts | absent | 189 / 28/3 / 0 | 189 / 28/3 / 0 |
| test/extension/governedCommitPreEgress.security.test.ts | absent | 247 / 22/0 / 0 | 247 / 22/0 / 0 |
| test/extension/governedCommitPublication.flow.realGit.test.ts | absent | 172 / 21/1 / 0 | 172 / 21/1 / 0 |
| test/extension/governedCommitPublication.guard.realGit.test.ts | absent | 121 / 11/0 / 0 | 121 / 11/0 / 0 |
| test/extension/governedCommitPublication.remote.realGit.test.ts | absent | 119 / 16/1 / 0 | 119 / 16/1 / 0 |
| test/extension/governedCommitScope.test.ts | absent | absent | 129 / 29/0 / 0 |
| test/extension/governedCommitSelection.test.ts | absent | 428 / 32/1 / 0 | 131 / 32/1 / 0 |
| test/extension/governedCommitSelectionCommit.test.ts | absent | absent | 162 / 21/0 / 0 |
| test/extension/governedCommitSelectionScan.test.ts | absent | absent | 155 / 20/2 / 0 |
| test/integrations/credentials/consumerHarness.ts | absent | absent | 42 / 7/0 / 0 |
| test/integrations/credentials/credentialConsumers.governedCommit.test.ts | absent | absent | 60 / 27/0 / 0 |
| test/integrations/credentials/credentialConsumers.test.ts | 324 / 34/0 / 0 | 351 / 41/0 / 0 | 200 / 19/0 / 0 |
| test/integrations/credentials/credentialProviderConnection.test.ts | absent | absent | 75 / 18/0 / 0 |
| test/integrations/credentials/credentialSnapshotSetting.test.ts | absent | absent | 22 / 12/1 / 0 |
| test/integrations/credentials/credentialsExtensionHost.test.ts | 92 / 14/0 / 0 | 123 / 22/0 / 0 | 123 / 22/0 / 0 |
| test/integrations/github-checks/egressHarness.ts | absent | absent | 80 / 14/1 / 0 |
| test/integrations/github-checks/github-checks.test.ts | 218 / 11/1 / 0 | 219 / 11/1 / 0 | 219 / 11/1 / 0 |
| test/integrations/github-checks/github-remote-binding.security.test.ts | absent | 195 / 19/0 / 0 | 195 / 19/0 / 0 |
| test/integrations/github-checks/github-token-egress.publication.test.ts | absent | absent | 129 / 26/1 / 0 |
| test/integrations/github-checks/github-token-egress.test.ts | 324 / 19/1 / 0 | 425 / 26/1 / 0 | 230 / 19/1 / 0 |
| test/integrations/github-checks/pr-linkage-audit.test.ts | 250 / 17/0 / 0 | 250 / 17/0 / 0 | 250 / 17/0 / 0 |
| test/integrations/github-checks/pr-linkage-issues.test.ts | absent | absent | 76 / 11/1 / 0 |
| test/integrations/github-checks/pr-linkage-publish.test.ts | 96 / 14/0 / 0 | 96 / 14/0 / 0 | 96 / 14/0 / 0 |
| test/integrations/github-checks/pull-request-response.test.ts | absent | absent | 37 / 10/0 / 0 |
| test/integrations/github-checks/shield-check-refusal.test.ts | absent | absent | 13 / 5/1 / 0 |
| test/shared/exactSelectionRepo.ts | absent | absent | 26 / 10/0 / 0 |
| test/shared/exec/no-bare-exec.test.cjs | 234 / 28/3 / 0 | 236 / 28/3 / 0 | 236 / 28/3 / 0 |
| test/shared/governedCommitApprovalFixture.ts | absent | 106 / 47/1 / 0 | 116 / 28/0 / 0 |
| test/shared/governedCommitLinkFixture.ts | absent | absent | 59 / 26/0 / 0 |
| test/shared/governedCommitMockLadder.ts | absent | absent | 39 / 14/1 / 0 |
| test/shared/preConsentAllowlist.ts | absent | 99 / 13/2 / 0 | 99 / 13/2 / 0 |
| test/shared/publicationBaselineIsolation.test.cjs | absent | 121 / 13/2 / 0 | 121 / 13/2 / 0 |
| test/shared/publicationGitFixture.ts | absent | 137 / 14/0 / 0 | 137 / 14/0 / 0 |

| File | Unit | 9c70ad92 | df5c8021 | WORKTREE | Class (vs 9c70ad92, df5c8021) | At WORKTREE |
|---|---|---|---|---|---|---|
| extension/bootstrapServers.ts | file lines | 527 | 527 | 527 | unchanged inherited | over, equal to the base (unchanged inherited) |
| extension/bootstrapServers.ts | fn offerGovernedCommit | 44/2 | 44/2 | 44/2 | unchanged inherited | over, equal to the base (unchanged inherited) |
| extension/bootstrapServers.ts | fn bootstrapServers | 277/1 | 277/1 | 277/1 | unchanged inherited | over, equal to the base (unchanged inherited) |
| extension/github-checks-command.ts | fn publishAdvisory | 44/2 | 61/2 | 10/1 | worsened by the PR | compliant |
| extension/governedCommit.ts | nested ternaries | 1 @159 | 1 @117 | 0 | unchanged inherited | compliant |
| extension/governedCommit.ts | fn commitPushOpenPr | 47/1 | 23/1 | 23/1 | inherited, reduced by the PR | compliant |
| integrations/credentials/credentialGates.ts | nested ternaries | 1 @171 | 1 @187 | 0 | unchanged inherited | compliant |
| integrations/github-checks/github-checks-client.ts | fn createPullRequest | 42/3 | 43/3 | 31/1 | worsened by the PR | compliant |
| integrations/github-checks/github-checks-client.ts | fn sendGitHubRequest | 46/0 | 46/0 | 46/0 | unchanged inherited | over, equal to the base (unchanged inherited) |
| integrations/github-checks/github-checks-client.ts | fn <anon> | 41/2 | 41/2 | 41/2 | unchanged inherited | over, equal to the base (unchanged inherited) |
| integrations/github-checks/pr-linkage-audit.ts | file lines | 262 | 266 | 233 | worsened by the PR | compliant |
| integrations/github-checks/pr-linkage-audit.ts | nested ternaries | 1 @131 | 1 @131 | 0 | unchanged inherited | compliant |
| integrations/github-checks/pr-linkage-audit.ts | fn runLinkageAudit | 56/3 | 60/3 | 37/2 | worsened by the PR | compliant |
| integrations/github-checks/shield-check-publish.ts | nested ternaries | 1 @127 | 1 @129 | 0 | unchanged inherited | compliant |
| test/docs/integration-contracts.test.cjs | file lines | 1875 | 1876 | 1875 | worsened by the PR | over, equal to the base (unchanged inherited) |
| test/docs/integration-contracts.test.cjs | nested ternaries | 5 @676,677,678,824,1160 | 5 @677,678,679,825,1161 | 5 @676,677,678,824,1160 | unchanged inherited | over, equal to the base (unchanged inherited) |
| test/docs/integration-contracts.test.cjs | fn closeOf | 18/4 | 18/4 | 18/4 | unchanged inherited | over, equal to the base (unchanged inherited) |
| test/docs/integration-contracts.test.cjs | fn templateEnd | 16/5 | 16/5 | 16/5 | unchanged inherited | over, equal to the base (unchanged inherited) |
| test/docs/integration-contracts.test.cjs | fn callArgs | 19/4 | 19/4 | 19/4 | unchanged inherited | over, equal to the base (unchanged inherited) |
| test/docs/integration-contracts.test.cjs | fn branches | 14/4 | 14/4 | 14/4 | unchanged inherited | over, equal to the base (unchanged inherited) |
| test/docs/integration-contracts.test.cjs | fn blankComments | 22/4 | 22/4 | 22/4 | unchanged inherited | over, equal to the base (unchanged inherited) |
| test/docs/integration-contracts.test.cjs | fn classifyTarget | 43/3 | 43/3 | 43/3 | unchanged inherited | over, equal to the base (unchanged inherited) |
| test/docs/integration-contracts.test.cjs | fn assignedValues | 21/5 | 21/5 | 21/5 | unchanged inherited | over, equal to the base (unchanged inherited) |
| test/docs/integration-contracts.test.cjs | fn baseDefinitionProblems | 60/4 | 60/4 | 60/4 | unchanged inherited | over, equal to the base (unchanged inherited) |
| test/docs/integration-contracts.test.cjs | fn parseContract | 76/3 | 76/3 | 76/3 | unchanged inherited | over, equal to the base (unchanged inherited) |
| test/docs/integration-contracts.test.cjs | fn featureStateProblems | 47/3 | 47/3 | 47/3 | unchanged inherited | over, equal to the base (unchanged inherited) |
| test/docs/integration-contracts.test.cjs | fn parsePortfolio | 49/1 | 49/1 | 49/1 | unchanged inherited | over, equal to the base (unchanged inherited) |
| test/docs/integration-contracts.test.cjs | fn validate | 201/4 | 201/4 | 201/4 | unchanged inherited | over, equal to the base (unchanged inherited) |
| test/docs/integration-contracts.test.cjs | fn it():RT20 gitHistory reads every git answer strictly (table) | 55/1 | 55/1 | 55/1 | unchanged inherited | over, equal to the base (unchanged inherited) |
| test/docs/integration-contracts.test.cjs | fn it() | 29/4 | 29/4 | 29/4 | unchanged inherited | over, equal to the base (unchanged inherited) |
| test/extension/governedCommit.test.ts | file lines | 241 | 285 | 144 | new (introduced by the PR) | compliant |
| test/extension/governedCommitLink.test.ts | file lines | 228 | 455 | 182 | new (introduced by the PR) | compliant |
| test/extension/governedCommitLink.test.ts | nested ternaries | 0 | 1 @140 | 0 | new (introduced by the PR) | compliant |
| test/extension/governedCommitLink.test.ts | fn test() | - | 53/1 | - | new (introduced by the PR) | moved or removed |
| test/extension/governedCommitSelection.test.ts | file lines | absent | 428 | 131 | new (introduced by the PR) | compliant |
| test/integrations/credentials/credentialConsumers.test.ts | file lines | 324 | 351 | 200 | worsened by the PR | compliant |
| test/integrations/credentials/credentialConsumers.test.ts | fn test():governed commit: a stored token reaches the PR creator; plai | 34/0 | 41/0 | - | new (introduced by the PR) | moved or removed |
| test/integrations/github-checks/github-token-egress.test.ts | file lines | 324 | 425 | 230 | worsened by the PR | compliant |
| test/shared/governedCommitApprovalFixture.ts | fn createApprovalFixture | absent | 47/1 | 19/1 | new (introduced by the PR) | compliant |
