import { ToolError } from '@/lib/errors';
import { s } from './strings';

export type Table = { headers: string[]; rows: string[][]; delimiter: string };
export type Delimiter = '' | ',' | '\t' | ';' | '|';
export const MAX_ROWS = 5000;
export const MAX_COLUMNS = 100;
export const MAX_CELLS = 50000;

export function fits(rows: number, columns: number): boolean {
  return rows <= MAX_ROWS && columns <= MAX_COLUMNS && (rows + 1) * columns <= MAX_CELLS;
}

export async function parseTable(source: string, delimiter: Delimiter): Promise<Table> {
  const { default: Papa } = await import('papaparse');
  const input = source.replace(/^\uFEFF/, '');
  if (!input.trim()) throw new ToolError(s.empty);
  const parsed = Papa.parse<string[]>(input, {
    delimiter,
    delimitersToGuess: [',', '\t', ';', '|'],
    skipEmptyLines: false,
  });
  if (parsed.errors.some((error) => error.type === 'Quotes')) throw new ToolError(s.malformed);
  const records = parsed.data;
  // Papa includes an empty final record for a terminating newline, not a data row.
  const last = records.at(-1);
  if (/[\r\n]$/.test(input) && last?.length === 1 && last[0] === '') records.pop();
  const headers = records.shift();
  if (!headers?.length) throw new ToolError(s.empty);
  if (!fits(records.length, headers.length)) throw new ToolError(s.tooLarge);
  records.forEach((row, index) => {
    if (row.length !== headers.length) throw new ToolError(s.ragged(index + 2));
  });
  return { headers, rows: records, delimiter: parsed.meta.delimiter || ',' };
}

export function editCell(table: Table, row: number, column: number, value: string): Table {
  if (row === -1)
    return { ...table, headers: table.headers.map((v, i) => (i === column ? value : v)) };
  return {
    ...table,
    rows: table.rows.map((cells, i) =>
      i === row ? cells.map((v, j) => (j === column ? value : v)) : cells,
    ),
  };
}

export function addRow(table: Table): Table {
  if (!fits(table.rows.length + 1, table.headers.length)) return table;
  return { ...table, rows: [...table.rows, table.headers.map(() => '')] };
}

export function addColumn(table: Table): Table {
  if (!fits(table.rows.length, table.headers.length + 1)) return table;
  return {
    ...table,
    headers: [...table.headers, s.newColumn(table.headers.length + 1)],
    rows: table.rows.map((row) => [...row, '']),
  };
}

export function removeRow(table: Table, row: number): Table {
  return { ...table, rows: table.rows.filter((_, i) => i !== row) };
}

export function removeColumn(table: Table, column: number): Table {
  if (table.headers.length <= 1) return table;
  return {
    ...table,
    headers: table.headers.filter((_, i) => i !== column),
    rows: table.rows.map((row) => row.filter((_, i) => i !== column)),
  };
}

export function matchingRows(table: Table, query: string): number[] {
  const term = query.trim().toLowerCase();
  return table.rows.flatMap((row, index) =>
    !term || row.some((cell) => cell.toLowerCase().includes(term)) ? [index] : [],
  );
}

export async function exportTable(table: Table, safe: boolean): Promise<string> {
  const { default: Papa } = await import('papaparse');
  return Papa.unparse([table.headers, ...table.rows], {
    delimiter: ',',
    newline: '\n',
    escapeFormulae: safe,
  });
}
