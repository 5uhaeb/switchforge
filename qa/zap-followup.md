# ZAP follow-up — December 12, 2026

Run [49006303324](https://github.com/5uhaeb/switchforge/actions/runs/49006303324),
artifact 16630976427: 63 rules passed, zero failure-classified rules, five
warning rule IDs, and exit code 2. The JSON report contains 30 alert instances.

- 10 open CSP instances: five script and five style unsafe-inline alerts.
- 16 reviewed public examples or harmless frontend comments: SQL, private IP
  examples, and the exact focus-related comment.
- 4 informational cache notices: the explicit no-cache revalidation policy for
  public pages and sitemap. Do not weaken freshness merely to silence this rule.
- 0 unreviewed instances in that specific report.

The COEP warning is no longer present. No ZAP rules are suppressed. The new
evidence review is descriptive, not an exception list for release approval.
Unknown evidence remains unreviewed. The security gate still requires raw
exit code zero and a valid report.

The remaining CSP migration must account for Next.js static hydration scripts,
the before-paint theme bootstrap, dynamic inline editor styles, offline
service-worker caching, and existing JavaScript budgets. Do not remove
unsafe-inline from production headers before a compatible build has passed
functional, offline and cross-browser checks.
