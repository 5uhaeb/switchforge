# ZAP triage — 2026-12-12

Evidence: Independent QA run [48998748233](https://github.com/5uhaeb/switchforge/actions/runs/48998748233), report artifact 16626719058. ZAP returned 2 (warnings), not a successful security gate.

| Rule  | Observed evidence                                              | Disposition                                                                                                                                                   |
| ----- | -------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 10055 | Script and style policies permit inline code                   | Open. Block inline event attributes as a first mitigation. Static Next.js bootstrap scripts and dynamic editor styles still require a separate CSP migration. |
| 90004 | Missing COEP                                                   | Add require-corp alongside existing COOP and CORP; verify browser, offline, PDF and media compatibility before release certification.                         |
| 10049 | No explicit page cache lifetime; heuristic one-year freshness  | Explicit revalidation for ordinary responses; preserve versioned asset and service-worker cache rules.                                                        |
| 10099 | Public SQL generator help text: `INSERT INTO table VALUES (`   | Observed educational example, not exposed server-side SQL source.                                                                                             |
| 2     | 10.0.0.0, 172.16.0.0, 192.168.0.0, 192.168.10.37 and 10.20.0.0 | Observed documented subnet ranges and example addresses, not infrastructure discovery.                                                                        |
| 10027 | Comment: `// it later would take their focus mid-word.`        | Observed benign frontend comment.                                                                                                                             |

No scanner rules have been suppressed. Any new evidence, including in the above
rules, requires review. ZAP warnings remain blocking until the applicable
security decisions are reviewed. The updated headers are not certified until
the full browser and offline checks pass; the Render blueprint must also be
synced before its deployed headers match the repository.
