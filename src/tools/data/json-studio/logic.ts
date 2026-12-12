import { jsonLanguage } from '@codemirror/lang-json';
import { ToolError } from '@/lib/errors';
import { code } from '@/lib/strings';
import { s } from './strings';

export type JsonNode = {
  from: number;
  to: number;
  depth: number;
  name: string;
  type: string;
  preview: string;
};

const VALUES = new Set(['Object', 'Array', 'String', 'Number', 'True', 'False', 'Null']);

export function buildTree(source: string): JsonNode[] {
  // Validate syntax only; never serialize the native parser's potentially rounded values.
  try {
    JSON.parse(source);
  } catch {
    throw new ToolError(s.invalid);
  }
  const tree = jsonLanguage.parser.parse(source);
  const nodes: JsonNode[] = [];
  let depth = 0;
  let overflow = false;
  tree.iterate({
    enter(ref) {
      if (overflow) return false;
      if (!VALUES.has(ref.name)) return;
      if (nodes.length >= 3000) {
        overflow = true;
        return false;
      }
      const key = ref.node.parent?.getChild(code`PropertyName`);
      const name = key
        ? source.slice(key.from, key.to)
        : ref.node.parent?.name === 'JsonText'
          ? '$'
          : ref.name;
      const raw = source.slice(ref.from, Math.min(ref.to, ref.from + 100));
      nodes.push({
        from: ref.from,
        to: ref.to,
        depth,
        name,
        type: ref.name,
        preview: raw + (ref.to - ref.from > 100 ? '…' : ''),
      });
      depth += 1;
    },
    leave(ref) {
      if (VALUES.has(ref.name)) depth -= 1;
    },
  });
  if (overflow) throw new ToolError(s.tooMany);
  return nodes;
}

export function replaceNode(source: string, node: JsonNode, replacement: string): string {
  try {
    JSON.parse(replacement);
  } catch {
    throw new ToolError(s.invalid);
  }
  return source.slice(0, node.from) + replacement.trim() + source.slice(node.to);
}
