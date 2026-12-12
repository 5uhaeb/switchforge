import { describe, expect, it } from 'vitest';
import type { SearchDoc } from '@/lib/search';
import { filterDirectory } from './directory-filter';

const docs: SearchDoc[] = [
  { id: 'pdf/z', title: 'Zebra', description: '', keywords: [] },
  { id: 'pdf/a', title: 'Alpha', description: '', keywords: [], host: 'pdf/z' },
  { id: 'image/b', title: 'Beta', description: '', keywords: [] },
];

describe('directory filters', () => {
  it('filters exact categories and keeps presets distinct', () => {
    expect(filterDirectory(docs, 'pdf', 'primary', false).map((d) => d.id)).toEqual(['pdf/z']);
    expect(filterDirectory(docs, 'pdf', 'preset', false).map((d) => d.id)).toEqual(['pdf/a']);
    expect(filterDirectory(docs, 'image', 'preset', false)).toEqual([]);
    expect(filterDirectory(docs, 'pd', 'all', false)).toEqual([]);
  });

  it('keeps relevance order for searches and alphabetizes browsing without mutating inputs', () => {
    expect(filterDirectory(docs, '', 'all', true).map((d) => d.title)).toEqual([
      'Zebra',
      'Alpha',
      'Beta',
    ]);
    expect(filterDirectory(docs, '', 'all', false).map((d) => d.title)).toEqual([
      'Alpha',
      'Beta',
      'Zebra',
    ]);
    expect(docs[0]?.title).toBe('Zebra');
  });
});
