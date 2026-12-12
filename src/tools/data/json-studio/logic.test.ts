import { describe, expect, it } from 'vitest';
import { buildTree, replaceNode } from './logic';

describe('JSON Studio using CodeMirror parser', () => {
  it('keeps duplicate keys, exact number lexemes and nested values', () => {
    const source = '{"id":12345678901234567890,"id":1.20,"nested":[true,null,{"x":"a"}]}';
    const nodes = buildTree(source);
    const ids = nodes.filter((node) => node.name === '"id"');
    expect(ids.map((node) => source.slice(node.from, node.to))).toEqual([
      '12345678901234567890',
      '1.20',
    ]);
    expect(nodes.find((node) => node.name === '"x"')?.depth).toBe(3);
    expect(replaceNode(source, ids[1]!, '2.00')).toBe(source.replace('1.20', '2.00'));
  });

  it('replaces a selected nested object without touching the rest', () => {
    const source = '{"a":{"x":1},"b":"keep"}';
    const node = buildTree(source).find((n) => n.name === '"a"')!;
    expect(replaceNode(source, node, '[1,2]')).toBe('{"a":[1,2],"b":"keep"}');
  });

  it('rejects broken JSON and malformed replacement values', () => {
    expect(() => buildTree('{"a":}')).toThrow(/Invalid JSON/);
    expect(() => replaceNode('1', buildTree('1')[0]!, 'undefined')).toThrow(/Invalid JSON/);
  });

  it('bounds the number of displayed nodes', () => {
    expect(() => buildTree('[' + Array(3000).fill('0').join(',') + ']')).toThrow(/3,000/);
  });
});
