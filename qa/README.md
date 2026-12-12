# Independent QA

The independent QA workflow complements, not replaces, the full CI pipeline.
It uses the same static build and synthetic data. No credentials or real user
files are required for the default checks.

- Catalog audit: discovers every route and checks HTTP status, HTML and headers.
- Playwright: executes functional checks for the directory and editing studios;
  existing smoke tests include axe accessibility assertions.
- Lighthouse CI: audits four representative pages, stores reports as artifacts.
- OWASP ZAP: passive baseline against the local build only. The functional QA
  job collects the raw scan and an evidence review. A separate security release
  gate requires a valid report and exit code zero; scanner findings cannot turn
  the overall workflow green. The reviewer is informational only.
- Playwright Test Agents: generate Codex-compatible agent definitions using
  `pnpm exec playwright init-agents --loop=codex`. Agent execution requires an
  AI client; definitions alone are not autonomous QA.
- TestZeus Hercules: optional independent exploratory scenarios are in
  `qa/hercules/input/test.feature`. Use a separately installed compatible
  Hercules release and configured local or hosted LLM. Follow the upstream
  version's instructions: https://github.com/test-zeus-ai/testzeus-hercules .
  Use synthetic input only, start the static server on port 4173, and do not
  provide production credentials. The optional agent is not executed by default.

## Local checks

```sh
pnpm build
pnpm serve --port 4173
# In another terminal:
node qa/catalog.mjs
pnpm exec playwright test e2e/directory-browser.spec.ts src/tools/data/csv-studio/tool.e2e.ts src/tools/data/json-studio/tool.e2e.ts --project=desktop-light
```

The route report is not a per-tool correctness certificate. Browser output
assertions, accessibility violations, Lighthouse scores and ZAP alerts must
be reviewed independently. AI-generated test changes require human review;
never weaken assertions to make failing tests pass.
