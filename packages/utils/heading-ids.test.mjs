/** Verify original IDs without changing Markdown code or inline formatting. */
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { officialHeadingIds } from './heading-ids.mjs'

test('retains official IDs and inline code', () => {
  const tree = { type: 'root', children: [
    { type: 'heading', depth: 2, children: [
      { type: 'inlineCode', value: 'useContext' },
      { type: 'text', value: ' {#usecontext}' },
    ] },
    { type: 'code', value: '## fake {#leave-unchanged}' },
  ] }

  officialHeadingIds()(tree)
  assert.equal(tree.children[0].data.hProperties.id, 'usecontext')
  assert.deepEqual(tree.children[0].children, [{ type: 'inlineCode', value: 'useContext' }])
  assert.equal(tree.children[1].value, '## fake {#leave-unchanged}')
})

test('retains emphasis-like official anchors split across inline AST nodes', () => {
  const source = '## 哪些地方*可以*产生副作用 {#where-you-_can_-cause-side-effects}';
  const position = (start, end) => ({ start: { offset: start }, end: { offset: end } });
  const a = source.indexOf('哪些');
  const b = source.indexOf('*可以*');
  const c = source.indexOf('产生');
  const d = source.indexOf('_can_');
  const e = source.indexOf('-cause-side-effects');
  const children = [
    { type: 'text', value: '哪些地方', position: position(a,b) },
    { type: 'emphasis', children: [{type:'text',value:'可以'}], position: position(b,c) },
    { type: 'text', value: '产生副作用 {#where-you-', position: position(c,d) },
    { type: 'emphasis', children: [{type:'text',value:'can'}], position: position(d,e) },
    { type: 'text', value: '-cause-side-effects}', position: position(e,source.length) },
  ];
  const heading = { type: 'heading', depth: 2, children, position: position(0,source.length) };
  officialHeadingIds()({ type:'root', children:[heading] }, { toString: () => source });
  assert.equal(heading.data.hProperties.id, 'where-you-_can_-cause-side-effects');
  assert.deepEqual(heading.children.map(child => child.value ?? child.children[0].value), ['哪些地方','可以','产生副作用']);
});

