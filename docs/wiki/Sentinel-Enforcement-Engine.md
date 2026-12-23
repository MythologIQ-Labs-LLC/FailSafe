# Sentinel Enforcement Engine

Sentinel is FailSafe's continuous enforcement system. It watches the file system, analyzes changes through heuristic and optional LLM-assisted engines, and produces verdicts that drive governance actions.

## Architecture

```
┌────────────────────────────────────────────────────────────┐
│                     SENTINEL DAEMON                         │
├────────────────────────────────────────────────────────────┤
│                                                             │
│  EVENT SOURCES                                              │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐      │
│  │   File   │ │  Agent   │ │  Editor  │ │   MCP    │      │
│  │ Watcher  │ │ Messages │ │  Events  │ │ Protocol │      │
│  └────┬─────┘ └────┬─────┘ └────┬─────┘ └────┬─────┘      │
│       └────────────┴────────────┴────────────┘             │
│                          │                                  │
│  EVENT QUEUE (priority: CRITICAL > HIGH > NORMAL > LOW)    │
│                          │                                  │
│  HEURISTIC ENGINE (100+ patterns, CWE-mapped)              │
│       ┌──────────┴──────────┐                              │
│       CLEAR             FLAGGED                             │
│       │                     │                               │
│       │          LLM EVALUATOR (optional)                   │
│       │              ┌──────┴──────┐                       │
│       │           CLEAR        FLAGGED                      │
│       ▼              ▼           ▼                          │
│                                                             │
│  VERDICT ENGINE                                             │
│  PASS / WARN / BLOCK / ESCALATE / QUARANTINE               │
│                          │                                  │
│  ACTION DISPATCHER                                          │
│  ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────────┐         │
│  │  SOA    │ │  Trust  │ │ Shadow  │ │ Genesis │         │
│  │ Ledger  │ │ Update  │ │ Genome  │ │  Event  │         │
│  └─────────┘ └─────────┘ └─────────┘ └─────────┘         │
└────────────────────────────────────────────────────────────┘
```

## Source Modules

| Module | Path | Description |
|--------|------|-------------|
| `SentinelDaemon` | `src/sentinel/SentinelDaemon.ts` | Main daemon orchestrating all sentinel operations |
| `HeuristicEngine` | `src/sentinel/engines/HeuristicEngine.ts` | Pattern matching against 100+ rules |
| `ExistenceEngine` | `src/sentinel/engines/ExistenceEngine.ts` | Structural claim verification |
| `ArchitectureEngine` | `src/sentinel/engines/ArchitectureEngine.ts` | Macro-KISS enforcement (complexity, bloat detection) |
| `VerdictEngine` | `src/sentinel/engines/VerdictEngine.ts` | Final verdict synthesis from all engine outputs |
| `VerdictRouter` | `src/sentinel/VerdictRouter.ts` | Routes verdicts to appropriate handlers |
| `VerdictArbiter` | `src/sentinel/VerdictArbiter.ts` | Resolves conflicting verdicts |
| `SentinelRagStore` | `src/sentinel/SentinelRagStore.ts` | Local RAG persistence for observations |
| `AgentHealthIndicator` | `src/sentinel/AgentHealthIndicator.ts` | Composite health score computation |
| `AgentTimelineService` | `src/sentinel/AgentTimelineService.ts` | Timeline event tracking |
| `AgentRunRecorder` | `src/sentinel/AgentRunRecorder.ts` | Agent execution trace capture |

## Operating Modes

| Mode | Setting | Description |
|------|---------|-------------|
| **Heuristic** | `failsafe.sentinel.mode: "heuristic"` | Pattern matching only. Sub-millisecond latency. |
| **LLM-Assisted** | `failsafe.sentinel.mode: "llm-assisted"` | Pattern matching, then an LLM via Ollama for every file Sentinel checks. |
| **Hybrid** | `failsafe.sentinel.mode: "hybrid"` | Pattern matching, then the LLM only for files with a finding above low severity. |

The setting's default is `heuristic`, but the `sentinel.yaml` that FailSafe creates at activation starts with `hybrid`, and that file overrides the setting.

### LLM Configuration

For LLM-assisted or hybrid mode, set these in `.failsafe/config/sentinel.yaml` and reload the window:

```yaml
sentinel:
  mode: llm-assisted
  localModel: "llama3.2:1b"
  ollamaEndpoint: "http://localhost:11434"
```

## Heuristic Pattern Library

Sentinel ships with 100+ CWE-mapped patterns across these categories:

| Category | CWE Range | Examples |
|----------|-----------|---------|
| **Injection** | CWE-89, CWE-78 | SQL injection, command injection |
| **Authentication** | CWE-287 | Hardcoded credentials, weak auth |
| **Cryptography** | CWE-327 | Weak algorithms, hardcoded keys |
| **Secrets** | CWE-798 | Hardcoded API keys, passwords |
| **PII** | CWE-359 | SSN, credit card numbers, email addresses |
| **Resource** | CWE-400 | Unbounded allocations, missing rate limiting |
| **Logic** | CWE-670 | Dead code, unreachable branches |
| **Complexity** | — | Functions exceeding 40 lines, deep nesting |
| **Existence** | — | File claims that don't match disk state |
| **Dependency** | CWE-1104 | Outdated packages, known vulnerabilities |

### Pattern Schema

```typescript
interface HeuristicPattern {
  id: string;          // e.g., "INJ001", "SEC001"
  name: string;        // e.g., "SQL Injection Risk"
  category: PatternCategory;
  severity: "critical" | "high" | "medium" | "low";
  cwe?: string;        // CWE ID
  pattern: RegExp | ASTMatcher;
  description: string;
  falsePositiveRate: number;
  remediation: string;
}
```

## Verdicts

| Verdict | Meaning | Action |
|---------|---------|--------|
| **PASS** | No issues detected | Allow, record to ledger |
| **WARN** | Non-blocking issue found | Allow with warning, record to ledger |
| **BLOCK** | Critical issue found | Report the finding, record to Shadow Genome; editor saves are observed, not prevented |
| **ESCALATE** | Requires human review | Queue for L3 approval |
| **QUARANTINE** | Agent is untrusted | Mark the agent as quarantined and lower its influence; its actions are not blocked by this |

## RAG Store

Sentinel persists observations to a local RAG store for low-latency retrieval:

- **Primary**: SQLite at `.failsafe/rag/sentinel-rag.db`
- **Fallback**: JSONL when SQLite is unavailable
- **Setting**: `failsafe.sentinel.ragEnabled` (default `true`), or `ragEnabled` under `sentinel:` in `.failsafe/config/sentinel.yaml`, which comes first. With `false`, nothing is added to this store from the next start of Sentinel on; reload the window after a change. Files already there stay, and the governance ledger still records each verdict with the file path and, when the file could be read, the hash of the content. The [[Configuration Reference]] says which values count

Each observation includes `payload_json`, `metadata_json`, and retrieval text.

## Shadow Genome

Failed actions and detected patterns are archived to the Shadow Genome for evolutionary learning:

| Failure Mode | Description |
|-------------|-------------|
| `HALLUCINATION` | Agent claimed something false |
| `INJECTION_VULNERABILITY` | Code injection detected |
| `LOGIC_ERROR` | Logical error in generated code |
| `SPEC_VIOLATION` | Violation of project specification |
| `HIGH_COMPLEXITY` | Exceeded Section 4 Razor limits |
| `SECRET_EXPOSURE` | Secrets or credentials detected |
| `PII_LEAK` | PII detected in output |
| `TRUST_VIOLATION` | Agent violated trust constraints |

Shadow Genome entries track remediation status: `UNRESOLVED` → `IN_PROGRESS` → `RESOLVED` / `WONT_FIX` / `SUPERSEDED`.

## Related Pages

- [[QoreLogic Governance Layer]] — How Sentinel verdicts feed into governance decisions
- [[Risk Grading & Policies]] — How patterns map to risk grades
- [[Trust Engine & Agents]] — How Sentinel verdicts affect agent trust
- [[SRE Dashboard]] — How Sentinel feeds the SRE monitoring surface
