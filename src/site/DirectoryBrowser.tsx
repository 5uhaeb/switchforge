'use client';

import { useId, useMemo, useState, type ReactNode } from 'react';
import { toolPath } from '@/lib/tool-path';
import { s } from '@/strings/site/directory';
import { filterDirectory, type DirectoryKind } from './directory-filter';
import { useSearchEngine } from './search-client';

const PAGE_SIZE = 48;
const FIELD =
  'min-h-11 min-w-0 rounded-lg border border-line-strong bg-surface px-3 text-sm text-ink';

export function DirectoryBrowser({
  categories,
  children,
}: {
  categories: readonly { id: string; name: string }[];
  children: ReactNode;
}) {
  const id = useId();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('');
  const [kind, setKind] = useState<DirectoryKind>('all');
  const [limit, setLimit] = useState(PAGE_SIZE);
  const term = query.trim();
  const active = Boolean(term || category || kind !== 'all');
  const state = useSearchEngine(active, term);
  const engine = state.engine;
  const results = useMemo(() => {
    if (!active || !engine) return [];
    const answer = term ? engine.search.answer(term) : null;
    const docs = answer ? (answer.exact ? answer.hits.map((hit) => hit.doc) : []) : engine.docs;
    return filterDirectory(docs, category, kind, Boolean(term));
  }, [active, engine, term, category, kind]);

  function reset() {
    setQuery('');
    setCategory('');
    setKind('all');
    setLimit(PAGE_SIZE);
  }

  return (
    <>
      <section
        aria-labelledby={id}
        className="mb-8 rounded-xl border border-line bg-surface p-4 shadow-lift sm:p-5"
      >
        <h2 id={id} className="mb-4 text-lg font-semibold text-ink">
          {s.heading}
        </h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)_auto] lg:items-end">
          <label className="flex min-w-0 flex-col gap-1 text-sm text-ink-soft">
            {s.query}
            <input
              type="search"
              className={FIELD}
              placeholder={s.placeholder}
              maxLength={160}
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setLimit(PAGE_SIZE);
              }}
            />
          </label>
          <label className="flex min-w-0 flex-col gap-1 text-sm text-ink-soft">
            {s.category}
            <select
              className={FIELD}
              aria-label={s.category}
              value={category}
              onChange={(event) => {
                setCategory(event.target.value);
                setLimit(PAGE_SIZE);
              }}
            >
              <option value="">{s.allCategories}</option>
              {categories.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
            </select>
          </label>
          <label className="flex min-w-0 flex-col gap-1 text-sm text-ink-soft">
            {s.kind}
            <select
              className={FIELD}
              aria-label={s.kind}
              value={kind}
              onChange={(event) => {
                setKind(event.target.value as DirectoryKind);
                setLimit(PAGE_SIZE);
              }}
            >
              <option value="all">{s.allKinds}</option>
              <option value="primary">{s.primary}</option>
              <option value="preset">{s.preset}</option>
            </select>
          </label>
          <button
            type="button"
            disabled={!active}
            onClick={reset}
            className="min-h-11 rounded-lg border border-line px-4 text-sm font-medium text-ink hover:bg-accent-soft disabled:opacity-50"
          >
            {s.clear}
          </button>
        </div>
      </section>
      <div hidden={active}>{children}</div>
      {active ? (
        <section aria-label={s.query} aria-busy={state.status === 'loading'}>
          <p role="status" className="mb-4 text-sm text-ink-soft">
            {state.status === 'error'
              ? s.failed
              : state.status !== 'ready'
                ? s.loading
                : s.matches(results.length)}
          </p>
          {state.status === 'ready' && results.length === 0 ? (
            <p className="text-ink-soft">{s.empty}</p>
          ) : null}
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {results.slice(0, limit).map((doc) => (
              <li key={doc.id} className="rounded-lg border border-line bg-surface shadow-lift">
                <a
                  href={toolPath(doc.id)}
                  className="flex h-full flex-col gap-2 rounded-lg p-4 hover:bg-accent-soft"
                >
                  <span className="text-sm font-semibold text-ink">{doc.title}</span>
                  <span className="line-clamp-2 text-sm text-ink-soft">{doc.description}</span>
                  {doc.host ? <span className="text-xs text-accent-text">{s.preset}</span> : null}
                </a>
              </li>
            ))}
          </ul>
          {results.length > limit ? (
            <button
              type="button"
              onClick={() => setLimit(limit + PAGE_SIZE)}
              className="mt-5 min-h-11 rounded-lg border border-line bg-surface px-4 text-sm font-medium text-ink hover:bg-accent-soft"
            >
              {s.showMore}
            </button>
          ) : null}
        </section>
      ) : null}
    </>
  );
}
