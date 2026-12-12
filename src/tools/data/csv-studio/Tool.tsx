'use client';

import { useMemo, useRef, useState } from 'react';
import {
  Button,
  Card,
  DownloadButton,
  Dropzone,
  ToolLayout,
  useFieldValues,
  useInputLimits,
  useToolRuntime,
  useToolTextTarget,
} from '@/ui';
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
  type Table,
} from './logic';
import { s } from './strings';
import { delimiters, fields, type Options } from './options';

const PAGE = 20;
const FIELD = 'min-w-0 rounded-md border border-line bg-surface px-3 py-2 text-sm text-ink';

type History = { table: Table; past: Table[] };

export default function CsvStudio() {
  const runtime = useToolRuntime();
  const { checkText, checkTextFile } = useInputLimits();
  const [source, setSource] = useState('');
  const { values, set } = useFieldValues(fields);
  const [history, setHistory] = useState<History | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(0);
  const sequence = useRef(0);
  const table = history?.table;
  const matches = useMemo(() => (table ? matchingRows(table, query) : []), [table, query]);
  const pages = Math.max(1, Math.ceil(matches.length / PAGE));
  const current = Math.min(page, pages - 1);

  function receive(text: string) {
    sequence.current += 1;
    setBusy(false);
    const refusal = checkText(text);
    setError(refusal?.message ?? '');
    if (!refusal) setSource(text);
  }
  useToolTextTarget(receive);

  async function openFile(files: File[]) {
    const file = files[0];
    if (!file) return;
    const request = ++sequence.current;
    const refusal = checkTextFile(file);
    setError(refusal?.message ?? '');
    if (refusal) {
      setBusy(false);
      return;
    }
    setBusy(true);
    try {
      const text = await file.text();
      if (sequence.current === request) receive(text);
    } catch {
      if (sequence.current === request) {
        setError(s.readError);
        setBusy(false);
      }
    }
  }

  async function open() {
    const refusal = checkText(source);
    if (refusal) {
      setError(refusal.message);
      return;
    }
    const request = ++sequence.current;
    setBusy(true);
    setError('');
    try {
      const parsed = await parseTable(source, delimiters[values.delimiter]);
      if (sequence.current !== request) return;
      setHistory({ table: parsed, past: [] });
      setQuery('');
      setPage(0);
    } catch (cause) {
      if (sequence.current === request)
        setError(cause instanceof Error ? cause.message : s.readError);
    } finally {
      if (sequence.current === request) setBusy(false);
    }
  }

  function change(update: (table: Table) => Table) {
    setHistory((previous) => {
      if (!previous) return previous;
      const next = update(previous.table);
      return next === previous.table
        ? previous
        : { table: next, past: [...previous.past.slice(-11), previous.table] };
    });
  }

  function undo() {
    setHistory((previous) => {
      const last = previous?.past.at(-1);
      return previous && last ? { table: last, past: previous.past.slice(0, -1) } : previous;
    });
  }

  return (
    <ToolLayout>
      <Card className="flex flex-col gap-3">
        <Dropzone
          accept={runtime?.files?.accept}
          multiple={false}
          onFiles={openFile}
          title={s.dropTitle}
          hint={s.dropHint}
          compact
        />
        <label className="flex flex-col gap-1 text-sm text-ink-soft">
          {s.source}
          <textarea
            className={FIELD + ' min-h-24 w-full font-mono'}
            value={source}
            onChange={(event) => receive(event.target.value)}
            rows={4}
          />
        </label>
        <p className="text-xs text-ink-soft">{s.sourceHint}</p>
        <div className="flex flex-wrap items-end gap-2">
          <label className="flex flex-col gap-1 text-sm text-ink-soft">
            {s.delimiter}
            <select
              value={values.delimiter}
              className={FIELD}
              onChange={(event) => set('delimiter', event.target.value as Options['delimiter'])}
            >
              <option value="auto">{s.auto}</option>
              <option value="comma">{s.comma}</option>
              <option value="tab">{s.tab}</option>
              <option value="semicolon">{s.semicolon}</option>
              <option value="pipe">{s.pipe}</option>
            </select>
          </label>
          <Button variant="secondary" onClick={() => receive(s.sample)}>
            {s.sampleButton}
          </Button>
          <Button disabled={busy || !source.trim()} onClick={open}>
            {s.open}
          </Button>
        </div>
        {busy ? (
          <p role="status" className="text-sm text-ink-soft">
            {s.loading}
          </p>
        ) : null}
        {error ? (
          <p role="alert" className="text-sm text-ink">
            {error}
          </p>
        ) : null}
      </Card>
      {table ? (
        <Card className="flex min-w-0 flex-col gap-3">
          <div className="flex flex-wrap items-end gap-2">
            <label className="flex min-w-0 flex-1 flex-col gap-1 text-sm text-ink-soft">
              {s.filter}
              <input
                type="search"
                className={FIELD}
                value={query}
                onChange={(event) => {
                  setQuery(event.target.value);
                  setPage(0);
                }}
              />
            </label>
            <Button variant="secondary" onClick={undo} disabled={!history?.past.length}>
              {s.undo}
            </Button>
            <Button
              variant="secondary"
              onClick={() => change(addRow)}
              disabled={!fits(table.rows.length + 1, table.headers.length)}
            >
              {s.addRow}
            </Button>
            <Button
              variant="secondary"
              onClick={() => change(addColumn)}
              disabled={!fits(table.rows.length, table.headers.length + 1)}
            >
              {s.addColumn}
            </Button>
          </div>
          <p role="status" className="text-sm text-ink-soft">
            {s.count(matches.length, table.rows.length, table.headers.length)}
          </p>
          <p className="text-xs text-ink-soft">{s.filteredHint}</p>
          <div
            className="min-w-0 overflow-x-auto rounded-lg border border-line"
            tabIndex={0}
            aria-label={s.table}
            role="region"
          >
            <table className="w-full border-collapse text-sm">
              <thead>
                <tr className="bg-surface">
                  <th scope="col" className="p-2 text-left">
                    {s.row}
                  </th>
                  {table.headers.map((name, column) => (
                    <th key={column} scope="col" className="min-w-40 border-l border-line p-2">
                      <div className="flex items-center gap-1">
                        <input
                          aria-label={s.column(column + 1)}
                          className={FIELD + ' w-32 font-semibold'}
                          value={name}
                          onChange={(event) =>
                            change((t) => editCell(t, -1, column, event.target.value))
                          }
                        />
                        <button
                          type="button"
                          aria-label={s.removeColumn(column + 1)}
                          disabled={table.headers.length === 1}
                          onClick={() => change((t) => removeColumn(t, column))}
                          className="min-h-9 min-w-9 rounded-md hover:bg-accent-soft disabled:opacity-40"
                        >
                          ×
                        </button>
                      </div>
                    </th>
                  ))}
                  <th scope="col" className="border-l border-line p-2">
                    {s.actions}
                  </th>
                </tr>
              </thead>
              <tbody>
                {matches.slice(current * PAGE, (current + 1) * PAGE).map((row) => (
                  <tr key={row} className="border-t border-line">
                    <th scope="row" className="p-2 font-mono text-xs text-ink-soft">
                      {row + 1}
                    </th>
                    {table.rows[row]?.map((value, column) => (
                      <td key={column} className="border-l border-line p-1">
                        <textarea
                          rows={1}
                          aria-label={s.cell(row + 1, column + 1)}
                          className={FIELD + ' block w-full min-w-32 resize-y'}
                          value={value}
                          onChange={(event) =>
                            change((t) => editCell(t, row, column, event.target.value))
                          }
                        />
                      </td>
                    ))}
                    <td className="border-l border-line p-1">
                      <button
                        type="button"
                        aria-label={s.removeRow(row + 1)}
                        onClick={() => change((t) => removeRow(t, row))}
                        className="min-h-9 min-w-9 rounded-md hover:bg-accent-soft"
                      >
                        ×
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {matches.length === 0 ? <p className="text-sm text-ink-soft">{s.noRows}</p> : null}
          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="secondary"
              disabled={current === 0}
              onClick={() => setPage(current - 1)}
            >
              {s.previous}
            </Button>
            <span className="text-sm text-ink-soft">{s.page(current + 1, pages)}</span>
            <Button
              variant="secondary"
              disabled={current + 1 === pages}
              onClick={() => setPage(current + 1)}
            >
              {s.next}
            </Button>
          </div>
          <label className="flex items-start gap-2 text-sm text-ink">
            <input
              type="checkbox"
              checked={values.safe}
              onChange={(event) => set('safe', event.target.checked)}
              className="mt-1"
            />
            {s.safeExport}
          </label>
          <p className="text-xs text-ink-soft">{s.safeHint}</p>
          <DownloadButton
            filename="edited.csv"
            type="text/csv"
            label={s.export}
            content={() => exportTable(table, values.safe)}
          />
        </Card>
      ) : (
        <p className="text-sm text-ink-soft">{s.blank}</p>
      )}
    </ToolLayout>
  );
}
