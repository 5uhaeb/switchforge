import type { SearchDoc } from '@/lib/search';

export type DirectoryKind = 'all' | 'primary' | 'preset';

/** Preserve search relevance; sort alphabetically only when browsing without a query. */
export function filterDirectory(
  docs: readonly SearchDoc[],
  category: string,
  kind: DirectoryKind,
  ranked: boolean,
): SearchDoc[] {
  const matches = docs.filter(
    (doc) =>
      (!category || doc.id.startsWith(category + '/')) &&
      (kind === 'all' || (kind === 'preset' ? Boolean(doc.host) : !doc.host)),
  );
  return ranked ? matches : matches.sort((a, b) => a.title.localeCompare(b.title));
}
