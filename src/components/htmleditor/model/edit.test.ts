import { describe, expect, it } from 'vitest';
import { blockAt, caret, paragraph, text, type Block, type BlockPath, type Doc, type Selection, type TableBlock, type TextBlock } from './doc';
import {
  applyLink,
  changeIndent,
  clampSelection,
  clearFormat,
  createState,
  deleteCharacter,
  deleteRange,
  insertBlock,
  insertBlocks,
  insertBreak,
  insertText,
  joinBackward,
  joinForward,
  linkRange,
  resizeImage,
  marksOfSelection,
  selectAll,
  setAlign,
  setBlockType,
  splitBlock,
  toggleList,
  toggleMark,
  toggleQuote,
  type EditorState,
} from './edit';
import { EditHistory } from './history';

const p = (value: string, attrs: Partial<TextBlock> = {}): TextBlock => paragraph(value ? [text(value)] : [], attrs);
const doc = (...blocks: Block[]): Doc => ({ blocks });
const at = (d: Doc, path: BlockPath, offset: number): EditorState => ({ doc: d, selection: caret(path, offset), storedMarks: null });
const range = (d: Doc, from: [BlockPath, number], to: [BlockPath, number]): EditorState => ({
  doc: d,
  selection: { anchor: { path: from[0], offset: from[1] }, head: { path: to[0], offset: to[1] } },
  storedMarks: null,
});
const textOf = (block: Block | undefined | null): string =>
  block && block.kind === 'text' ? block.content.map((inline) => (inline.kind === 'text' ? inline.text : inline.kind === 'break' ? '\n' : '[img]')).join('') : `<${block?.kind}>`;
const texts = (d: Doc): string[] => d.blocks.map(textOf);
const table = (...rows: string[][]): TableBlock => ({ kind: 'table', rows: rows.map((cells) => ({ cells: cells.map((value) => ({ blocks: [p(value)] })) })) });
const head = (s: EditorState | null): Selection['head'] => s!.selection.head;

describe('HtmlEditor model edits', () => {
  it('types with the marks of the character before, stored marks first, and newlines as breaks', () => {
    const d = doc(paragraph([text('ab', { bold: true }), text('cd')]));
    let s = insertText(at(d, [0], 2), 'X');
    expect(s.doc.blocks[0]).toEqual(paragraph([text('abX', { bold: true }), text('cd')]));
    expect(head(s)).toEqual({ path: [0], offset: 3 });
    s = insertText({ ...at(d, [0], 4), storedMarks: { italic: true } }, 'Y');
    expect((s.doc.blocks[0] as TextBlock).content.at(-1)).toEqual(text('Y', { italic: true }));
    expect(s.storedMarks).toBeNull();
    s = insertText(at(doc(p('ab')), [0], 1), '1\n2');
    expect(textOf(s.doc.blocks[0])).toBe('a1\n2b');
    expect(head(s).offset).toBe(4);
  });

  it('does not lengthen a link by typing after it, but does inside it', () => {
    const link = { href: 'https://a.test' };
    const d = doc(paragraph([text('go', { link }), text(' on')]));
    expect((insertText(at(d, [0], 2), 'x').doc.blocks[0] as TextBlock).content[1]).toEqual(text('x on'));
    expect((insertText(at(d, [0], 1), 'x').doc.blocks[0] as TextBlock).content[0]).toEqual(text('gxo', { link }));
  });

  it('deletes within a block, across blocks joining them, and from a cell to the document', () => {
    const d = doc(p('hello'), p('middle'), p('world'));
    expect(texts(deleteRange(at(d, [0], 0), { path: [0], offset: 1 }, { path: [0], offset: 3 }).doc)).toEqual(['hlo', 'middle', 'world']);
    const joined = deleteRange(at(d, [0], 0), { path: [0], offset: 2 }, { path: [2], offset: 3 });
    expect(texts(joined.doc)).toEqual(['held']);
    expect(head(joined)).toEqual({ path: [0], offset: 2 });
    const t = doc(p('before'), table(['a1', 'b1'], ['a2', 'b2']), p('after'));
    const cut = deleteRange(at(t, [0], 0), { path: [1, 0, 1, 0], offset: 1 }, { path: [2], offset: 2 });
    const cells = (cut.doc.blocks[1] as TableBlock).rows.map((row) => row.cells.map((cell) => textOf(cell.blocks[0])));
    expect(cells).toEqual([['a1', 'b'], ['', '']]);
    expect(textOf(cut.doc.blocks[2])).toBe('ter');
    const into = deleteRange(at(t, [0], 0), { path: [0], offset: 3 }, { path: [1, 1, 0, 0], offset: 1 });
    expect(texts(into.doc)[0]).toBe('bef');
    expect((into.doc.blocks[1] as TableBlock).rows.map((row) => row.cells.map((cell) => textOf(cell.blocks[0])))).toEqual([['', ''], ['2', 'b2']]);
    const same = deleteRange(at(t, [0], 0), { path: [1, 0, 0, 0], offset: 1 }, { path: [1, 1, 1, 0], offset: 1 });
    expect((same.doc.blocks[1] as TableBlock).rows.map((row) => row.cells.map((cell) => textOf(cell.blocks[0])))).toEqual([['a', ''], ['', '2']]);
  });

  it('deletes a whole character: an emoji with its modifiers at once', () => {
    const d = doc(p('a👍🏽b'));
    const s = deleteCharacter(at(d, [0], 5), true)!;
    expect(textOf(s.doc.blocks[0])).toBe('ab');
    expect(head(s).offset).toBe(1);
    expect(textOf(deleteCharacter(at(d, [0], 0), false)!.doc.blocks[0])).toBe('👍🏽b');
  });

  it('splits a block at Enter, keeps a heading above when at its start, goes on as a paragraph after its end', () => {
    expect(texts(splitBlock(at(doc(p('abcd')), [0], 2)).doc)).toEqual(['ab', 'cd']);
    const h: TextBlock = { ...p('Title'), type: 'heading', level: 2 };
    const end = splitBlock(at(doc(h), [0], 5));
    expect(end.doc.blocks.map((block) => (block as TextBlock).type)).toEqual(['heading', 'paragraph']);
    expect(head(end)).toEqual({ path: [1], offset: 0 });
    const start = splitBlock(at(doc(h), [0], 0));
    expect(start.doc.blocks.map((block) => (block as TextBlock).type)).toEqual(['paragraph', 'heading']);
    expect(head(start)).toEqual({ path: [1], offset: 0 });
  });

  it('leaves a list level, a list, a quote on Enter in an empty item or paragraph', () => {
    const nested = splitBlock(at(doc(p('a', { list: 'bullet' }), p('', { list: 'bullet', indent: 1 })), [1], 0));
    expect(nested.doc.blocks[1]).toEqual(p('', { list: 'bullet' }));
    expect(splitBlock(at(doc(p('', { list: 'number' })), [0], 0)).doc.blocks[0]).toEqual(p(''));
    expect(splitBlock(at(doc(p('', { quote: true })), [0], 0)).doc.blocks[0]).toEqual(p(''));
    const item = splitBlock(at(doc(p('one', { list: 'bullet' })), [0], 3));
    expect(item.doc.blocks[1]).toEqual(p('', { list: 'bullet' }));
  });

  it('types new lines in a code block and leaves it on an empty last line', () => {
    const code: TextBlock = { kind: 'text', type: 'code', content: [text('x = 1')] };
    const once = splitBlock(at(doc(code), [0], 5));
    expect(textOf(once.doc.blocks[0])).toBe('x = 1\n');
    const out = splitBlock(once);
    expect(textOf(out.doc.blocks[0])).toBe('x = 1');
    expect((out.doc.blocks[1] as TextBlock).type).toBe('paragraph');
    expect(head(out)).toEqual({ path: [1], offset: 0 });
  });

  it('carries the marks at the end of a block into the next on Enter, without a link', () => {
    const d = doc(paragraph([text('bold', { bold: true, link: { href: '#x' } })]));
    expect(splitBlock(at(d, [0], 4)).storedMarks).toEqual({ bold: true });
  });

  it('joins backwards: out of a list, out of a quote, into the block before, over a line, into a table', () => {
    expect(joinBackward(at(doc(p('a'), p('b', { list: 'bullet', indent: 1 })), [1], 0))!.doc.blocks[1]).toEqual(p('b'));
    expect(joinBackward(at(doc(p('a'), p('b', { quote: true })), [1], 0))!.doc.blocks[1]).toEqual(p('b'));
    const merged = joinBackward(at(doc(p('ab'), p('cd')), [1], 0))!;
    expect(texts(merged.doc)).toEqual(['abcd']);
    expect(head(merged)).toEqual({ path: [0], offset: 2 });
    const quoted = joinBackward(at(doc(p('a', { quote: true }), p('b', { quote: true })), [1], 0))!;
    expect(texts(quoted.doc)).toEqual(['ab']);
    const h: TextBlock = { ...p('T'), type: 'heading', level: 1 };
    expect(joinBackward(at(doc(p(''), h), [1], 0))!.doc.blocks).toEqual([h]);
    expect(joinBackward(at(doc(p('a'), { kind: 'rule' }, p('b')), [2], 0))!.doc.blocks).toEqual([p('a'), p('b')]);
    const after = joinBackward(at(doc(table(['x', 'yz']), p('b')), [1], 0))!;
    expect(head(after)).toEqual({ path: [0, 0, 1, 0], offset: 2 });
    expect(joinBackward(at(doc(h), [0], 0))!.doc.blocks[0]).toEqual(p('T'));
    expect(joinBackward(at(doc(p('first')), [0], 0))).toBeNull();
  });

  it('joins forwards, removes an empty block before content, and stops at a table', () => {
    expect(texts(joinForward(at(doc(p('ab'), p('cd')), [0], 2))!.doc)).toEqual(['abcd']);
    const h: TextBlock = { ...p('T'), type: 'heading', level: 1 };
    expect(joinForward(at(doc(p(''), h), [0], 0))!.doc.blocks).toEqual([h]);
    expect(joinForward(at(doc(p('a'), table(['x'])), [0], 1))).toBeNull();
    expect(joinForward(at(doc(p('a'), { kind: 'rule' }, p('b')), [0], 1))!.doc.blocks).toEqual([p('a'), p('b')]);
  });

  it('toggles a mark over a selection, off when all of it has it, and for the next text at a caret', () => {
    const d = doc(paragraph([text('ab', { bold: true }), text('cd')]));
    const on = toggleMark(range(d, [[0], 0], [[0], 4]), 'bold')!;
    expect(on.doc.blocks[0]).toEqual(paragraph([text('abcd', { bold: true })]));
    expect(toggleMark(range(on.doc, [[0], 1], [[0], 3]), 'bold')!.doc.blocks[0]).toEqual(paragraph([text('a', { bold: true }), text('bc'), text('d', { bold: true })]));
    const stored = toggleMark(at(d, [0], 1), 'italic')!;
    expect(stored.storedMarks).toEqual({ bold: true, italic: true });
    expect(marksOfSelection(stored)).toEqual({ bold: true, italic: true });
    expect(toggleMark(range(d, [[0], 0], [[0], 2]), 'sub')!.doc.blocks[0]).toEqual(paragraph([text('ab', { bold: true, sub: true }), text('cd')]));
  });

  it('keeps marks out of code blocks', () => {
    const code: TextBlock = { kind: 'text', type: 'code', content: [text('x')] };
    expect(toggleMark(at(doc(code), [0], 1), 'bold')).toBeNull();
    expect(toggleMark(range(doc(code), [[0], 0], [[0], 1]), 'bold')).toBeNull();
  });

  it('puts, changes and removes links', () => {
    const link = { href: 'https://a.test' };
    const d = doc(p('see here'));
    const linked = applyLink(range(d, [[0], 4], [[0], 8]), link)!;
    expect(linked.doc.blocks[0]).toEqual(paragraph([text('see '), text('here', { link })]));
    expect(linkRange(at(linked.doc, [0], 6))).toEqual({ segment: { path: [0], from: 4, to: 8 }, link });
    expect(linkRange(at(linked.doc, [0], 8))?.segment.from).toBe(4);
    const other = { href: '/b', newTab: true as const };
    const changed = applyLink(at(linked.doc, [0], 6), other)!;
    expect(changed.doc.blocks[0]).toEqual(paragraph([text('see '), text('here', { link: other })]));
    expect(applyLink(at(changed.doc, [0], 5), null)!.doc.blocks[0]).toEqual(p('see here'));
    const typed = applyLink(at(d, [0], 3), link, 'site')!;
    expect(typed.doc.blocks[0]).toEqual(paragraph([text('see'), text('site', { link }), text(' here')]));
  });

  it('changes block types, keeping text through code blocks', () => {
    const d = doc(paragraph([text('a', { bold: true }), { kind: 'break', marks: {} }, text('b')]));
    const code = setBlockType(at(d, [0], 0), 'code')!;
    expect(code.doc.blocks[0]).toEqual({ kind: 'text', type: 'code', content: [text('a\nb')] });
    expect(setBlockType(code, 'paragraph')!.doc.blocks[0]).toEqual(paragraph([text('a'), { kind: 'break', marks: {} }, text('b')]));
    expect(setBlockType(at(d, [0], 0), 'heading', 3)!.doc.blocks[0]).toMatchObject({ type: 'heading', level: 3 });
    expect(setBlockType(at(doc(p('x')), [0], 0), 'paragraph')).toBeNull();
  });

  it('aligns, makes lists and takes them back, indents within the item before', () => {
    const d = doc(p('a'), p('b'));
    const all = range(d, [[0], 0], [[1], 1]);
    expect(setAlign(all, 'center')!.doc.blocks.map((b) => (b as TextBlock).align)).toEqual(['center', 'center']);
    const list = toggleList(all, 'number')!;
    expect(list.doc.blocks).toEqual([p('a', { list: 'number' }), p('b', { list: 'number' })]);
    expect(toggleList(list, 'number')!.doc.blocks).toEqual([p('a'), p('b')]);
    expect(toggleList(list, 'bullet')!.doc.blocks[0]).toEqual(p('a', { list: 'bullet' }));
    expect(changeIndent(at(list.doc, [0], 0), 1)).toBeNull();
    const deeper = changeIndent(at(list.doc, [1], 0), 1)!;
    expect(deeper.doc.blocks[1]).toEqual(p('b', { list: 'number', indent: 1 }));
    expect(changeIndent(at(deeper.doc, [1], 0), 1)).toBeNull();
    expect(changeIndent(at(deeper.doc, [1], 0), -1)!.doc.blocks[1]).toEqual(p('b', { list: 'number' }));
    expect(changeIndent(at(list.doc, [0], 0), -1)!.doc.blocks[0]).toEqual(p('a'));
  });

  it('quotes the selected blocks of the document, and takes them out', () => {
    const d = doc(p('a'), { kind: 'rule' }, p('b'), p('c'));
    const quoted = toggleQuote(range(d, [[0], 0], [[2], 1]))!;
    expect(quoted.doc.blocks.map((b) => !!b.quote)).toEqual([true, true, true, false]);
    expect(toggleQuote(range(quoted.doc, [[0], 0], [[2], 1]))!.doc.blocks.map((b) => !!b.quote)).toEqual([false, false, false, false]);
    expect(toggleQuote(at(doc(table(['x'])), [0, 0, 0, 0], 0))).toBeNull();
  });

  it('puts a line or a table in at the caret, in a table cell too', () => {
    expect(texts(insertBlock(at(doc(p('ab')), [0], 1), { kind: 'rule' })!.doc)).toEqual(['a', '<rule>', 'b']);
    const empty = insertBlock(at(doc(p('')), [0], 0), { kind: 'rule' })!;
    expect(texts(empty.doc)).toEqual(['<rule>', '']);
    expect(head(empty)).toEqual({ path: [1], offset: 0 });
    const end = insertBlock(at(doc(p('ab')), [0], 2), table(['', '']))!;
    expect(texts(end.doc)).toEqual(['ab', '<table>', '']);
    expect(head(end)).toEqual({ path: [1, 0, 0, 0], offset: 0 });
    const ruled = insertBlock(at(doc(table(['x'])), [0, 0, 0, 0], 1), { kind: 'rule' })!;
    expect((ruled.doc.blocks[0] as TableBlock).rows[0].cells[0].blocks.map(textOf)).toEqual(['x', '<rule>', '']);
    expect(head(ruled)).toEqual({ path: [0, 0, 0, 2], offset: 0 });
    const nested = insertBlock(at(doc(table(['x'])), [0, 0, 0, 0], 1), table(['', '']))!;
    expect((nested.doc.blocks[0] as TableBlock).rows[0].cells[0].blocks.map(textOf)).toEqual(['x', '<table>', '']);
    expect(head(nested)).toEqual({ path: [0, 0, 0, 1, 0, 0, 0], offset: 0 });
  });

  it('pastes one plain paragraph as text, and blocks by splitting the block at the caret, in a table cell as they are', () => {
    const d = doc(p('abcdef'));
    expect(texts(insertBlocks(at(d, [0], 3), [p('XY')]).doc)).toEqual(['abcXYdef']);
    const h: TextBlock = { ...p('Title'), type: 'heading', level: 1 };
    const two = insertBlocks(at(d, [0], 3), [h, p('body')]);
    expect(texts(two.doc)).toEqual(['abcTitle', 'bodydef']);
    expect(head(two)).toEqual({ path: [1], offset: 4 });
    const intoEmpty = insertBlocks(at(doc(p('')), [0], 0), [h, p('body')]);
    expect(intoEmpty.doc.blocks[0]).toEqual(h);
    const withTable = insertBlocks(at(d, [0], 3), [table(['x'])]);
    expect(texts(withTable.doc)).toEqual(['abc', '<table>', 'def']);
    expect(head(withTable)).toEqual({ path: [2], offset: 0 });
    const inCell = insertBlocks(at(doc(table(['ab'])), [0, 0, 0, 0], 1), [p('1'), table(['t']), { kind: 'rule' }]);
    expect((inCell.doc.blocks[0] as TableBlock).rows[0].cells[0].blocks.map(textOf)).toEqual(['a1', '<table>', '<rule>', 'b']);
  });

  it('clears formatting but keeps links and the structure', () => {
    const link = { href: '#a' };
    const h: TextBlock = { kind: 'text', type: 'heading', level: 2, align: 'center', list: 'bullet', content: [text('x', { bold: true, link })] };
    const cleared = clearFormat(range(doc(h), [[0], 0], [[0], 1]));
    expect(cleared.doc.blocks[0]).toEqual({ kind: 'text', type: 'paragraph', list: 'bullet', content: [text('x', { link })] });
  });

  it('puts a break, keeping stored marks for what follows', () => {
    const s = insertBreak({ ...at(doc(p('ab')), [0], 1), storedMarks: { bold: true } });
    expect(textOf(s.doc.blocks[0])).toBe('a\nb');
    expect(s.storedMarks).toEqual({ bold: true });
  });

  it('selects everything and keeps a selection inside the document', () => {
    const d = doc(p('ab'), table(['xyz']), p('end'));
    expect(selectAll(d)).toEqual({ anchor: { path: [0], offset: 0 }, head: { path: [2], offset: 3 } });
    expect(clampSelection(doc(p('ab')), caret([5], 9))).toEqual(caret([0], 0));
    expect(clampSelection(doc(p('ab')), caret([0], 9))).toEqual(caret([0], 2));
    expect(createState(d).selection).toEqual(caret([0], 0));
    expect(blockAt(d, [1, 0, 0, 0])).toEqual(p('xyz'));
  });

  it('undoes and redoes, a run of typing as one step', () => {
    const history = new EditHistory();
    let s = createState(doc(p('')));
    for (const [i, ch] of ['a', 'b', 'c'].entries()) {
      history.record(s, 'typing', 1000 + i * 100);
      s = insertText(s, ch);
    }
    history.record(s, 'other', 5000);
    s = toggleMark(range(s.doc, [[0], 0], [[0], 3]), 'bold')!;
    const back = history.undo(s)!;
    expect(textOf(back.doc.blocks[0])).toBe('abc');
    expect((back.doc.blocks[0] as TextBlock).content[0].marks).toEqual({});
    const typed = history.undo(back)!;
    expect(textOf(typed.doc.blocks[0])).toBe('');
    expect(history.undo(typed)).toBeNull();
    expect(textOf(history.redo(typed)!.doc.blocks[0])).toBe('abc');
  });

  it("resizes an image to a width, dropping its height so it keeps its proportions", () => {
    const image = { kind: 'image' as const, src: 'a.png', alt: 'A', width: 200, height: 100, marks: {} };
    const d = doc(paragraph([text('x'), image, text('y')]));
    const resized = resizeImage(at(d, [0], 0), { path: [0], offset: 1 }, 260.4)!;
    expect((resized.doc.blocks[0] as TextBlock).content[1]).toEqual({ kind: 'image', src: 'a.png', alt: 'A', width: 260, marks: {} });
    expect(resizeImage(at(d, [0], 0), { path: [0], offset: 0 }, 50)).toBeNull();
  });
});
