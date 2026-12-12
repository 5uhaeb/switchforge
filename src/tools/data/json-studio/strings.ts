import { defineStrings } from '@/lib/strings';

export const s = defineStrings('data/json-studio', {
  sample: '{"order":{"id":12345678901234567890,"items":[{"sku":"ABC","qty":2}],"paid":false}}',
  source: 'JSON source',
  load: 'Load sample',
  open: 'Build tree',
  file: 'Open JSON file',
  hint: 'Up to 1 MB and 3,000 tree nodes. Values stay exactly as written.',
  invalid: 'Invalid JSON. Correct the source before building a tree.',
  tooMany:
    'This document has more than 3,000 tree nodes. Use the JSON Formatter for larger documents.',
  readError: 'Could not read the JSON file.',
  search: 'Find nodes',
  tree: 'JSON tree',
  replacement: 'Replacement JSON value',
  apply: 'Replace selected value',
  undo: 'Undo replacement',
  download: 'Download JSON',
  count: (n: number) => `${n} matching nodes`,
  select: 'Select a tree node to edit its value.',
  busy: 'Reading JSON…',
  previous: 'Previous',
  next: 'Next',
  page: (n: number, total: number) => `Page ${n} of ${total}`,
});
