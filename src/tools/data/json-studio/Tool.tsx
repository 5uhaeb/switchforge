'use client';

import { useMemo, useRef, useState } from 'react';
import {
  Button,
  Card,
  DownloadButton,
  Dropzone,
  ToolLayout,
  useInputLimits,
  useToolRuntime,
  useToolTextTarget,
} from '@/ui';
import type { JsonNode } from './logic';
import { s } from './strings';

const PAGE = 60;
const FIELD = 'min-w-0 rounded-md border border-line bg-surface px-3 py-2 text-sm text-ink';

export default function JsonStudio() {
  const runtime = useToolRuntime();
  const { checkText, checkTextFile } = useInputLimits();
  const [source, setSource] = useState('');
  const [nodes, setNodes] = useState<JsonNode[] | null>(null);
  const [selected, setSelected] = useState<JsonNode | null>(null);
  const [replacement, setReplacement] = useState('');
  const [history, setHistory] = useState<string[]>([]);
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const ticket = useRef(0);
  const filtered = useMemo(
    () =>
      (nodes ?? []).filter((n) =>
        (n.name + ' ' + n.preview + ' ' + n.type)
          .toLowerCase()
          .includes(query.trim().toLowerCase()),
      ),
    [nodes, query],
  );
  const pages = Math.max(1, Math.ceil(filtered.length / PAGE));
  const current = Math.min(page, pages - 1);

  function receive(text: string) {
    ticket.current += 1;
    setBusy(false);
    const refusal = checkText(text);
    setError(refusal?.message ?? '');
    if (refusal) return;
    setSource(text);
    setNodes(null);
    setSelected(null);
    setHistory([]);
  }
  useToolTextTarget(receive);

  async function openFile(files: File[]) {
    const file = files[0];
    if (!file) return;
    const request = ++ticket.current;
    const refusal = checkTextFile(file);
    setError(refusal?.message ?? '');
    if (refusal) {
      setBusy(false);
      return;
    }
    setBusy(true);
    try {
      const text = await file.text();
      if (ticket.current === request) receive(text);
    } catch {
      if (ticket.current === request) {
        setBusy(false);
        setError(s.readError);
      }
    }
  }

  async function build(next: string, past: string[]) {
    const request = ++ticket.current;
    setBusy(true);
    setError('');
    try {
      const refusal = checkText(next);
      if (refusal) throw refusal;
      const { buildTree } = await import('./logic');
      const result = buildTree(next);
      if (ticket.current !== request) return;
      setSource(next);
      setNodes(result);
      setSelected(null);
      setHistory(past);
      setPage(0);
    } catch (cause) {
      if (ticket.current === request) setError(cause instanceof Error ? cause.message : s.invalid);
    } finally {
      if (ticket.current === request) setBusy(false);
    }
  }

  async function apply() {
    if (!selected) return;
    const request = ++ticket.current;
    setBusy(true);
    try {
      const { replaceNode } = await import('./logic');
      if (ticket.current !== request) return;
      const next = replaceNode(source, selected, replacement);
      await build(next, [...history.slice(-9), source]);
    } catch (cause) {
      if (ticket.current === request) {
        setError(cause instanceof Error ? cause.message : s.invalid);
        setBusy(false);
      }
    }
  }

  function choose(node: JsonNode) {
    setSelected(node);
    setReplacement(source.slice(node.from, node.to));
    setError('');
  }

  return (
    <ToolLayout>
      <Card className="flex flex-col gap-3">
        <Dropzone
          accept={runtime?.files?.accept}
          multiple={false}
          onFiles={openFile}
          title={s.file}
          hint={s.hint}
          compact
        />
        <label className="flex flex-col gap-1 text-sm text-ink-soft">
          {s.source}
          <textarea
            className={FIELD + ' min-h-40 w-full font-mono'}
            value={source}
            onChange={(event) => receive(event.target.value)}
            rows={8}
          />
        </label>
        <div className="flex flex-wrap gap-2">
          <Button onClick={() => receive(s.sample)}>{s.load}</Button>
          <Button
            variant="primary"
            disabled={busy || !source.trim()}
            onClick={() => build(source, history)}
          >
            {s.open}
          </Button>
          <Button
            disabled={busy || !history.length}
            onClick={() => build(history.at(-1)!, history.slice(0, -1))}
          >
            {s.undo}
          </Button>
          <DownloadButton
            filename="edited.json"
            type="application/json"
            label={s.download}
            content={source}
            disabled={!nodes || busy}
          />
        </div>
        {busy ? (
          <p role="status" className="text-sm text-ink-soft">
            {s.busy}
          </p>
        ) : null}
        {error ? (
          <p role="alert" className="text-sm text-ink">
            {error}
          </p>
        ) : null}
      </Card>
      {nodes ? (
        <div className="grid min-w-0 gap-3 lg:grid-cols-2">
          <Card className="flex min-w-0 flex-col gap-3">
            <h2 className="text-lg font-semibold text-ink">{s.tree}</h2>
            <label className="flex flex-col gap-1 text-sm text-ink-soft">
              {s.search}
              <input
                className={FIELD}
                type="search"
                value={query}
                onChange={(event) => {
                  setQuery(event.target.value);
                  setPage(0);
                }}
              />
            </label>
            <p role="status" className="text-sm text-ink-soft">
              {s.count(filtered.length)}
            </p>
            <ul className="max-h-96 min-w-0 overflow-auto rounded-lg border border-line">
              {filtered.slice(current * PAGE, (current + 1) * PAGE).map((node) => (
                <li key={node.from}>
                  <button
                    type="button"
                    aria-pressed={selected?.from === node.from}
                    onClick={() => choose(node)}
                    style={{ paddingInlineStart: 12 + Math.min(node.depth, 8) * 12 }}
                    className="block w-full border-b border-line py-2 pr-3 text-left font-mono text-xs break-all text-ink hover:bg-accent-soft aria-pressed:bg-accent-soft"
                  >
                    <span className="font-semibold">{node.name}</span>{' '}
                    <span className="text-ink-soft">{node.preview}</span>
                  </button>
                </li>
              ))}
            </ul>
            <div className="flex flex-wrap items-center gap-2">
              <Button disabled={current === 0} onClick={() => setPage(current - 1)}>
                {s.previous}
              </Button>
              <span className="text-sm text-ink-soft">{s.page(current + 1, pages)}</span>
              <Button disabled={current + 1 === pages} onClick={() => setPage(current + 1)}>
                {s.next}
              </Button>
            </div>
          </Card>
          <Card className="flex min-w-0 flex-col gap-3">
            {selected ? (
              <>
                <label className="flex flex-col gap-1 text-sm text-ink-soft">
                  {s.replacement}
                  <textarea
                    className={FIELD + ' min-h-40 w-full font-mono'}
                    value={replacement}
                    onChange={(event) => setReplacement(event.target.value)}
                    rows={8}
                  />
                </label>
                <Button variant="primary" disabled={busy} onClick={apply}>
                  {s.apply}
                </Button>
              </>
            ) : (
              <p className="text-sm text-ink-soft">{s.select}</p>
            )}
          </Card>
        </div>
      ) : null}
    </ToolLayout>
  );
}
