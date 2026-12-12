import { field, type Fields, type FieldValues } from '@/lib/fields';
import type { Delimiter } from './logic';
import { s } from './strings';

export const delimiters = {
  auto: '',
  comma: ',',
  tab: '\t',
  semicolon: ';',
  pipe: '|',
} satisfies Record<string, Delimiter>;

export const fields = {
  delimiter: field.select(
    s.delimiter,
    { auto: s.auto, comma: s.comma, tab: s.tab, semicolon: s.semicolon, pipe: s.pipe },
    'auto',
  ),
  safe: field.toggle(s.safeExport, true),
} satisfies Fields;

export type Options = FieldValues<typeof fields>;
