import { defineTool } from '@/lib/tool';

export default defineTool({
  slug: 'json-studio',
  category: 'data',
  title: 'JSON Studio',
  description:
    'Inspect and edit JSON in a navigable tree with searchable nodes, targeted value replacement, undo and download.',
  intro:
    'Paste JSON or open a JSON file, then build a searchable tree of its values. Choose a node and replace it with any valid JSON value, including an object or an array. The original source is preserved outside the selected range, including duplicate keys, long numeric IDs and decimal spelling.',
  keywords: ['json editor', 'json tree', 'json viewer', 'edit json', 'inspect json', 'json studio'],
  related: ['code/json-formatter', 'data/json-validator', 'data/jsonpath-tester', 'data/json-diff'],
  howItWorks: [
    'The open-source CodeMirror JSON parser identifies the source ranges of nested JSON values.',
    'The tree shows values and their nesting. Search filters the node list, not the JSON document.',
    'Replace a selected value using valid JSON text. The remaining source is not reserialized or reformatted.',
    'Undo recent replacements or download the validated JSON source.',
  ],
  faq: [
    {
      q: 'Will the editor round long numbers?',
      a: 'No. It edits source ranges rather than serializing parsed numbers. Unchanged numeric text remains exactly as written.',
    },
    {
      q: 'Can I edit duplicate property names?',
      a: 'The tree displays each occurrence separately. The raw source can also be edited directly.',
    },
    {
      q: 'Are my files uploaded?',
      a: 'No. Parsing, editing and downloading happen in the browser. The tree supports up to 1 MB of input and 3,000 nodes.',
    },
  ],
  accepts: {
    kinds: ['application/json'],
    maxFiles: 1,
    action: 'Edit in a tree',
    intent: 'edit',
    relevance: 75,
    text: ['json'],
  },
  produces: { kinds: ['application/json'] },
  limits: { maxTextBytes: 1024 * 1024 },
});
