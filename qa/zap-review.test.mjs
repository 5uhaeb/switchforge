import assert from 'node:assert/strict';
import { test } from 'node:test';
import { classify, summarize } from './zap-review.mjs';

const origin = 'http://127.0.0.1:4173';
const sql = { pluginid: '10099', riskcode: '2' };
const example = {
  uri: origin + '/data/sql-insert-generator/',
  method: 'GET',
  evidence: 'INSERT INTO table VALUES (',
  otherinfo: '',
};

test('only exact reviewed example evidence is classified', () => {
  assert.equal(classify(sql, example), 'reviewedExample');
  assert.equal(classify(sql, { ...example, evidence: 'SELECT password' }), 'unreviewed');
  assert.equal(classify(sql, { ...example, uri: origin + '/other/' }), 'unreviewed');
  assert.equal(classify({ ...sql, riskcode: '3' }, example), 'unreviewed');
});

test('new private addresses are not treated as reviewed examples', () => {
  const alert = { pluginid: '2', riskcode: '1' };
  const instance = {
    uri: origin + '/code/subnet-calculator/',
    method: 'GET',
    evidence: '192.168.10.37',
    otherinfo: '192.168.10.37\n',
  };
  assert.equal(classify(alert, instance), 'reviewedExample');
  assert.equal(
    classify(alert, { ...instance, otherinfo: '192.168.10.37\n10.1.2.3' }),
    'unreviewed',
  );
});

test('CSP findings stay open and unlisted warnings stay unreviewed', () => {
  assert.equal(classify({ pluginid: '10055' }, example), 'openCsp');
  assert.equal(classify({ pluginid: '99999' }, example), 'unreviewed');
});

test('cache notices must match an exact public route and evidence', () => {
  const alert = { pluginid: '10049', riskcode: '0' };
  const instance = { ...example, uri: origin + '/', evidence: 'no-cache' };
  assert.equal(classify(alert, instance), 'intentionalCache');
  assert.equal(classify(alert, { ...instance, evidence: 'public' }), 'unreviewed');
});

test('omitted evidence remains unreviewed and malformed reports fail', () => {
  const report = { site: [{ alerts: [{ ...sql, count: '3', instances: [example] }] }] };
  assert.deepEqual(summarize(report), {
    openCsp: 0,
    reviewedExample: 1,
    intentionalCache: 0,
    unreviewed: 2,
  });
  assert.throws(() => summarize({ site: [] }), /Missing ZAP sites/);
});
