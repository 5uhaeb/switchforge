import { defineTool } from '@/lib/tool';

export default defineTool({
  slug: 'csv-studio',
  category: 'data',
  title: 'CSV Studio',
  description:
    'Open CSV or TSV files in an editable table, change cells and headers, add or remove rows and columns, filter and download CSV.',
  intro:
    'Edit delimited data in a spreadsheet-style workspace without uploading the file. Open a CSV or TSV, edit values and column names, add or delete rows and columns, and undo recent changes. Find rows without deleting the rest of your data.\n\nThe editor keeps cell values as text, including leading zeros. A malformed or uneven table is rejected instead of silently changing its shape. Download all rows as CSV, with optional protection against spreadsheet formulas.',
  keywords: [
    'csv editor',
    'spreadsheet editor',
    'editable table',
    'edit csv',
    'tsv editor',
    'data grid',
    'edit cells',
    'csv studio',
  ],
  related: ['data/csv-cleaner', 'data/csv-sort-filter', 'data/csv-analyzer', 'data/csv-validator'],
  howItWorks: [
    'Read a delimited text file with its first row as the header. Quoted fields and embedded line breaks are supported.',
    'Edit text in a paged table. Add and remove rows and columns, and undo recent edits.',
    'Filter by cell contents without altering the underlying table. The downloaded CSV includes every row.',
    'The formula protection option prefixes potentially executable spreadsheet formulas with an apostrophe on export.',
  ],
  faq: [
    {
      q: 'Does filtering remove rows from the download?',
      a: 'No. The filter only changes the visible rows. The download contains the complete edited table.',
    },
    {
      q: 'Can I edit large files?',
      a: 'The editor accepts up to 2 MB of source text, 5,000 data rows, 100 columns and 50,000 cells including headers.',
    },
    {
      q: 'Are IDs and leading zeros preserved?',
      a: 'Yes. Cells are treated as text rather than converted to numbers. Optional formula protection can change formula-like cells in the export only.',
    },
  ],
  accepts: {
    kinds: ['text/csv', 'text/tab-separated-values'],
    maxFiles: 1,
    action: 'Edit in a table',
    intent: 'edit',
    relevance: 75,
    text: ['csv'],
  },
  produces: { kinds: ['text/csv'] },
  limits: { maxTextBytes: 2 * 1024 * 1024 },
});
