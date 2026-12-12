import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const TARGET = 'http://127.0.0.1:4173';
const CACHE_ROUTES = new Set(['/', '/favorites/', '/recent/', '/sitemap.xml']);
const COMMENT_ROUTES = new Set([
  '/',
  '/business/',
  '/code/',
  '/data/',
  '/design/',
  '/favorites/',
  '/image/',
  '/media/',
  '/pdf/',
  '/recent/',
  '/security/',
  '/text/',
]);
const IP_EXAMPLES = new Map([
  ['/code/random-ip-mac-generator/', ['10.0.0.0', '172.16.0.0', '192.168.0.0']],
  ['/code/subnet-calculator/', ['192.168.10.37']],
  ['/code/subnet-splitter/', ['10.20.0.0']],
]);
const COMMENT_DETAIL =
  'The following pattern was used: \\bLATER\\b and was detected in likely comment: "// it later would take their focus mid-word.", see evidence field for the suspicious comment/snippet.';

/** Evidence classification is informational only; the raw ZAP exit code gates release. */
export function classify(alert, instance) {
  const uri = new URL(instance.uri);
  if (uri.origin !== TARGET || uri.search || uri.hash || instance.method !== 'GET') {
    return 'unreviewed';
  }
  const route = uri.pathname;
  const rule = String(alert.pluginid);
  const risk = String(alert.riskcode);
  if (rule === '10055') return 'openCsp';
  if (
    rule === '10099' &&
    risk === '2' &&
    route === '/data/sql-insert-generator/' &&
    instance.evidence === 'INSERT INTO table VALUES (' &&
    instance.otherinfo === ''
  ) {
    return 'reviewedExample';
  }
  if (rule === '2' && risk === '1') {
    const allowed = IP_EXAMPLES.get(route);
    const addresses = (instance.otherinfo ?? '').trim().split(/\s+/);
    if (allowed?.includes(instance.evidence) && addresses.every((ip) => allowed.includes(ip))) {
      return 'reviewedExample';
    }
  }
  if (
    rule === '10027' &&
    risk === '0' &&
    COMMENT_ROUTES.has(route) &&
    instance.evidence === '// it later would take their fo' &&
    instance.otherinfo === COMMENT_DETAIL
  ) {
    return 'reviewedExample';
  }
  if (
    rule === '10049' &&
    risk === '0' &&
    CACHE_ROUTES.has(route) &&
    instance.evidence === 'no-cache' &&
    instance.otherinfo === ''
  ) {
    return 'intentionalCache';
  }
  return 'unreviewed';
}

export function summarize(report) {
  if (!Array.isArray(report.site) || !report.site.length) throw new Error('Missing ZAP sites');
  const counts = { openCsp: 0, reviewedExample: 0, intentionalCache: 0, unreviewed: 0 };
  for (const site of report.site) {
    if (!Array.isArray(site.alerts)) throw new Error('Missing ZAP alerts');
    for (const alert of site.alerts) {
      if (!Array.isArray(alert.instances) || !alert.instances.length) {
        throw new Error('Missing ZAP alert instances');
      }
      for (const instance of alert.instances) counts[classify(alert, instance)] += 1;
      const omitted = Number(alert.count) - alert.instances.length;
      if (!Number.isInteger(omitted) || omitted < 0) throw new Error('Invalid ZAP alert count');
      counts.unreviewed += omitted;
    }
  }
  return counts;
}

export function formatReview(counts) {
  return [
    '## Security evidence review',
    '',
    `- Open CSP findings: ${counts.openCsp}`,
    `- Previously reviewed public example/comment evidence: ${counts.reviewedExample}`,
    `- Intentional cache revalidation notices: ${counts.intentionalCache}`,
    `- Unreviewed or omitted evidence: ${counts.unreviewed}`,
    '',
    'Counts are alert instances, not unique rule IDs. Raw ZAP warnings remain blocking.',
    'The scanner report is preserved in the artifact; no rules are suppressed.',
    '',
  ].join('\n');
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const report = JSON.parse(readFileSync(process.argv[2], 'utf8'));
  process.stdout.write(formatReview(summarize(report)));
}
