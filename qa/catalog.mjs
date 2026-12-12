import { mkdir, writeFile } from 'node:fs/promises';

const base = new URL(process.env.QA_BASE_URL ?? 'http://127.0.0.1:4173');
const output = process.env.QA_OUTPUT ?? 'qa-results';
const allowed = new Set(['127.0.0.1', 'localhost', 'switchforge-tools-2fk5.onrender.com']);
if (!allowed.has(base.hostname) || !['http:', 'https:'].includes(base.protocol)) {
  throw new Error('QA must target the local build or the authorized Switchforge Render site.');
}

async function request(path) {
  return fetch(new URL(path, base), { redirect: 'manual', signal: AbortSignal.timeout(20000) });
}

const catalogResponse = await request('/tools.json');
if (!catalogResponse.ok) throw new Error('Catalog unavailable: ' + catalogResponse.status);
const catalog = await catalogResponse.json();
const ids = catalog.tools.map((tool) => tool.id);
if (
  ids.length === 0 ||
  ids.some((id) => !/^[a-z0-9-]+\/[a-z0-9-]+$/.test(id)) ||
  new Set(ids).size !== ids.length
) {
  throw new Error('Catalog is empty, malformed or contains duplicate IDs.');
}
const expected = catalog.categories.reduce((sum, category) => sum + category.toolCount, 0);
if (expected !== ids.length) throw new Error('Category totals do not match the catalog.');

const routes = ['/', '/tools/', ...ids.map((id) => '/' + id + '/')];
const results = new Array(routes.length);
let next = 0;

async function worker() {
  while (next < routes.length) {
    const index = next++;
    const path = routes[index];
    try {
      const response = await request(path);
      const checks = {
        status: response.status === 200,
        html: (response.headers.get('content-type') ?? '').includes('text/html'),
        csp: (response.headers.get('content-security-policy') ?? '').includes(
          "script-src-attr 'none'",
        ),
        isolation: response.headers.get('cross-origin-embedder-policy') === 'require-corp',
        opener: response.headers.get('cross-origin-opener-policy') === 'same-origin',
        cache: (response.headers.get('cache-control') ?? '').includes('no-cache'),
        nosniff: response.headers.get('x-content-type-options') === 'nosniff',
        frame: response.headers.get('x-frame-options')?.toUpperCase() === 'DENY',
      };
      await response.body?.cancel();
      results[index] = {
        path,
        status: response.status,
        checks,
        ok: Object.values(checks).every(Boolean),
      };
    } catch (error) {
      results[index] = { path, ok: false, error: String(error) };
    }
  }
}

await Promise.all(Array.from({ length: 5 }, worker));
const failed = results.filter((result) => !result.ok);
const report = {
  checkedAt: new Date().toISOString(),
  base: base.origin,
  scope: 'HTTP status, content type and security headers; not functional certification',
  toolRoutes: ids.length,
  checked: results.length,
  passed: results.length - failed.length,
  failed: failed.length,
  results,
};
await mkdir(output, { recursive: true });
await writeFile(output + '/catalog.json', JSON.stringify(report, null, 2) + '\n');
const summary = [
  '# Switchforge route audit',
  '',
  '- Tool routes: ' + report.toolRoutes,
  '- Checked pages: ' + report.checked,
  '- Passed: ' + report.passed,
  '- Failed: ' + report.failed,
  '',
  ...failed.map((result) => '- ' + result.path + ': ' + JSON.stringify(result)),
].join('\n');
await writeFile(output + '/catalog.md', summary + '\n');
process.stdout.write(summary + '\n');
if (failed.length) process.exitCode = 1;
