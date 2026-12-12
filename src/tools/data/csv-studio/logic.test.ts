import { describe, expect, it } from 'vitest';
import {
  addColumn,
  addRow,
  editCell,
  exportTable,
  fits,
  matchingRows,
  parseTable,
  removeColumn,
  removeRow,
} from './logic';

describe('CSV Studio', () => {
  it('retains leading zeros, duplicate headers, quoted commas and multiline fields', async () => {
    const table = await parseTable('id,id,note\n001,0002,"a,b\nc"\n', '');
    expect(table.headers).toEqual(['id', 'id', 'note']);
    expect(table.rows).toEqual([['001', '0002', 'a,b\nc']]);
    expect(await parseTable(await exportTable(table, false), ',')).toEqual(table);
  });
  it('reads TSV and rejects ragged or malformed input rather than silently dropping cells', async () => {
    expect((await parseTable('a\tb\n1\t2', '\t')).rows).toEqual([['1', '2']]);
    await expect(parseTable('a,b\n1,2,3', ',')).rejects.toThrow(/Row 2/);
    await expect(parseTable('a,b\n1,"bad', ',')).rejects.toThrow(/quoting/);
  });
  it('edits headers and cells immutably and adds and removes complete rows and columns', async () => {
    const original = await parseTable('a,b\nx,y', ',');
    let table = editCell(original, 0, 0, 'new');
    table = editCell(table, -1, 1, 'renamed');
    table = addRow(addColumn(table));
    expect(table.rows).toEqual([
      ['new', 'y', ''],
      ['', '', ''],
    ]);
    expect(table.headers).toEqual(['a', 'renamed', 'Column 3']);
    expect(original.rows).toEqual([['x', 'y']]);
    expect(removeColumn(removeRow(table, 1), 2).rows).toEqual([['new', 'y']]);
  });
  it('filters by text while retaining original row positions and enforces size limits', async () => {
    const table = await parseTable('a,b\nA,One\nB,two\nC,ONE', ',');
    expect(matchingRows(table, 'one')).toEqual([0, 2]);
    expect(fits(5000, 100)).toBe(false);
    expect(fits(20, 100)).toBe(true);
    expect(fits(5001, 1)).toBe(false);
  });
  it('protects formula-like cells on request without altering the working table', async () => {
    const table = await parseTable('a,b\n=1+1,001', ',');
    expect(await exportTable(table, true)).toContain("'=1+1");
    expect(await exportTable(table, false)).toBe('a,b\n=1+1,001');
    expect(table.rows[0]?.[0]).toBe('=1+1');
  });
});
