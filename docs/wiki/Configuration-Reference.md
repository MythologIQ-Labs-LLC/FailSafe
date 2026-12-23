# Configuration Reference

Reference for FailSafe's configuration options.

## VS Code Settings

Access via: File → Preferences → Settings → Search "failsafe"

**`.failsafe/config/sentinel.yaml` comes first.** FailSafe creates this file in the workspace at activation if it is missing. It sets the Sentinel mode (`hybrid`), model (`phi3:mini`) and endpoint, the ledger path and the L3 time limit, and its values override the VS Code settings. Change them in the file, or remove a line there to use the VS Code setting instead.

Reload the window after changing the Sentinel mode or endpoint, the ledger path or the overseer ID.

The settings of each integration (`failsafe.integrations.*`) are described in its README under [`FailSafe/extension/src/integrations`](https://github.com/MythologIQ-Labs-LLC/FailSafe/tree/main/FailSafe/extension/src/integrations).

### Governance

| Setting | Type | Default | Description |
|---------|------|---------|-------------|
| `failsafe.governance.mode` | `enum` | `"enforce"` | Governance mode: `observe`, `assist`, or `enforce` |
| `failsafe.governance.overseerId` | `string` | `"did:myth:overseer:local"` | DID recorded as the overseer when an L3 request is approved or rejected |

### Sentinel

| Setting | Type | Default | Description |
|---------|------|---------|-------------|
| `failsafe.sentinel.enabled` | `boolean` | `true` | Does not turn Sentinel off: it starts either way. Changing it only creates or removes `.claude/hooks/disabled` |
| `failsafe.sentinel.mode` | `enum` | `"heuristic"` | Operating mode: `heuristic`, `llm-assisted`, `hybrid` |
| `failsafe.sentinel.localModel` | `string` | `"llama3.2:1b"` | Ollama model for Sentinel's `llm-assisted` and `hybrid` modes and for Brainstorm |
| `failsafe.sentinel.ollamaEndpoint` | `string` | `"http://localhost:11434"` | Ollama API endpoint, read from user settings only. `sentinel.yaml` may name only an endpoint on this machine. For any other host, remove the `ollamaEndpoint` line from that file and set the host here; it is used only after you allow it in VS Code (**FailSafe: Forget Sentinel LLM Approvals** clears those choices) |
| `failsafe.sentinel.ragEnabled` | `boolean` | `true` | Whether Sentinel stores the events it observes, with file excerpts, in `.failsafe/rag`. Read when Sentinel starts, so reload the window after a change. `false` stops only this store: files already there stay, and the governance ledger still records each verdict with the file path and, when the file could be read, the hash of the content. In `sentinel.yaml` only `true` or `false` without quotes counts; with any other value there, such as `no`, `off` or `"false"`, and when the file is not valid YAML, the VS Code setting decides. A `sentinel.yaml` that comes with a cloned repository counts as well: `ragEnabled: true` in it turns storing on even if your own setting is `false` |

### QoreLogic

| Setting | Type | Default | Description |
|---------|------|---------|-------------|
| `failsafe.qorelogic.ledgerPath` | `string` | `".failsafe/ledger/soa_ledger.db"` | Path to SOA Ledger database |
| `failsafe.qorelogic.strictMode` | `boolean` | `false` | Reserved: no check reads it yet, so it changes nothing |
| `failsafe.qorelogic.l3SLA` | `number` | `120` | Seconds an L3 request waits for a decision before it expires |
| `failsafe.qorlogic.pythonPath` | `string` | `""` | Deprecated: ignored for governance; read only to detect an existing external Qor-logic install |

### External Runtime (deprecated)

These settings never had an effect and are deprecated: FailSafe has no external Qor runtime integration. VS Code shows a deprecation warning where they are set; remove them from your settings. A plain-text API key stored in `apiKey` is still offered for removal. The four settings other than `apiKey` will be removed in a later release; `apiKey` stays while that cleanup lists it.

| Setting | Type | Default | Description |
|---------|------|---------|-------------|
| `failsafe.qorelogic.externalRuntime.enabled` | `boolean` | `false` | Deprecated: has no effect |
| `failsafe.qorelogic.externalRuntime.baseUrl` | `string` | `"http://127.0.0.1:7777"` | Deprecated: has no effect |
| `failsafe.qorelogic.externalRuntime.apiKey` | `string` | `""` | Deprecated: has no effect |
| `failsafe.qorelogic.externalRuntime.apiKeyEnvVar` | `string` | `"QOR_API_KEY"` | Deprecated: has no effect |
| `failsafe.qorelogic.externalRuntime.timeoutMs` | `number` | `4000` | Deprecated: has no effect |

### Genesis UI

| Setting | Type | Default | Description |
|---------|------|---------|-------------|
| `failsafe.genesis.livingGraph` | `boolean` | `true` | Has no effect |
| `failsafe.genesis.cortexOmnibar` | `boolean` | `true` | Has no effect |
| `failsafe.genesis.theme` | `enum` | `"starry-night"` | Has no effect. Values: `starry-night`, `light`, `high-contrast`. The Console theme is `failsafe.console.theme` |

### Console

| Setting | Type | Default | Description |
|---------|------|---------|-------------|
| `failsafe.console.theme` | `enum` | `"mythiq"` | Theme of the Console, the Monitor sidebar and the SRE view: `pegasus`, `mythiq`, `midnight`, `aurora`, `crimson`, `atmosphere` |

### Education

| Setting | Type | Default | Description |
|---------|------|---------|-------------|
| `failsafe.education.enabled` | `boolean` | `true` | Show the plain-language lessons that explain FailSafe's terms |
| `failsafe.education.proficiency` | `enum` | `"beginner"` | Level of the lesson texts: `beginner`, `intermediate`, `advanced` |

### Architecture

| Setting | Type | Default | Description |
|---------|------|---------|-------------|
| `failsafe.architecture.indexPath` | `string` | `"docs/ARCHITECTURE_INDEX.md"` | Workspace-relative path of the architecture index |

### Tracker

| Setting | Type | Default | Description |
|---------|------|---------|-------------|
| `failsafe.tracker.emitGovernanceSidecar` | `boolean` | `false` | Write `docs/roadmap/programs.generated.yaml` when `docs/META_LEDGER.md` or `docs/FEATURE_INDEX.md` changes. Reload the window after changing it |

### Bootstrap

| Setting | Type | Default | Description |
|---------|------|---------|-------------|
| `failsafe.bootstrap.autoInstallGit` | `boolean` | `false` | Try to install Git system-wide at activation when it is missing. Read from user settings only. FailSafe asks before it initializes a repository |

### Feedback

| Setting | Type | Default | Description |
|---------|------|---------|-------------|
| `failsafe.feedback.outputDir` | `string` | `".failsafe/feedback"` | Does not move feedback: with a folder open, it is saved in `.failsafe/feedback` |

## File-Based Configuration

### Risk Grading Policy

**File**: `.failsafe/config/policies/risk_grading.json`

```json
{
  "filePathTriggers": {
    "L3": ["auth", "payment", "credential"],
    "L2": ["service", "handler"]
  },
  "contentTriggers": {
    "L3": ["DROP TABLE", "api_key", "private_key"],
    "L2": ["TODO", "HACK"]
  }
}
```

See [[Risk Grading & Policies]] for full documentation.

### Main Configuration

**File**: `.failsafe/config/failsafe.json`

General workspace configuration. Created on first activation.

### Persona Overrides

**Directory**: `.failsafe/config/personas/`

Override default QoreLogic persona settings (Scrivener, Sentinel, Judge, Overseer).

## Governance Artifacts

| Path | Description |
|------|-------------|
| `.failsafe/ledger/soa_ledger.db` | SOA Ledger (Merkle-chained audit trail) |
| `.failsafe/ledger/shadow_genome.db` | Shadow Genome (failure archive) |
| `.failsafe/rag/sentinel-rag.db` | Sentinel RAG store |
| `.failsafe/governance/plans/` | Governance plan files |
| `.failsafe/governance/META_LEDGER.md` | Workspace governance state |
| `.failsafe/risks/risks.json` | Risk register |
| `.failsafe/feedback/` | Session evaluation reports |

## Keyboard Shortcuts

| Shortcut | Command |
|----------|---------|
| `Ctrl+Alt+F` / `Cmd+Alt+F` | Open Command Center (popout) |
| `Ctrl+Alt+A` / `Cmd+Alt+A` | Audit Current File |
| `Ctrl+Alt+Shift+R` / `Cmd+Alt+Shift+R` | Open Command Center (popout) |

## Related Pages

- [[Getting Started]] — Initial setup guide
- [[Governance Modes]] — Mode configuration details
- [[Risk Grading & Policies]] — Risk policy configuration
- [[Troubleshooting & FAQ]] — Configuration-related issues
