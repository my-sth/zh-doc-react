---
title: "Children"
slug: "reference/react/Children"
original: "https://react.dev/reference/react/Children"
sourceHash: "f44feb82300b3f593d0fe21f05e80e210b8edf73303c5fd2cd1c0953f30e2d9f"
---

<span id="react-children-title"></span>

:::warning[陷阱]
`Children` 的用法并不常见，可能导致代码变得脆弱。[查看常见替代方案。](#alternatives)
:::

`Children` 允许你操作和转换作为 [`children` prop](/zh-doc-react/learn/passing-props-to-a-component/#passing-jsx-as-children) 接收的 JSX。

```js
const mappedChildren = Children.map(children, child =>
  <div className="Row">
    {child}
  </div>
);

```

---

## 参考 {#reference}

### `Children.count(children)` {#children-count}

调用 `Children.count(children)`，计算 `children` 数据结构中子节点的数量。

```js src/RowList.js active
import { Children } from 'react';

function RowList({ children }) {
  return (
    <>
      <h1>Total rows: {Children.count(children)}</h1>
      ...
    </>
  );
}
```

[查看下文的更多示例。](#counting-children)

#### 参数 {#children-count-parameters}

- `children`：组件接收到的 [`children` prop](/zh-doc-react/learn/passing-props-to-a-component/#passing-jsx-as-children) 的值。

#### 返回值 {#children-count-returns}

这些 `children` 内节点的数量。

#### 注意事项 {#children-count-caveats}

- 空节点（`null`、`undefined` 和布尔值）、字符串、数字以及 [React 元素](/zh-doc-react/reference/react/createElement/)均计为单独的节点。数组自身不会计为单独节点，但其元素会被计数。**遍历不会深入 React 元素的内部：** 不会对它们进行渲染，也不会遍历它们的子节点。[Fragment](/zh-doc-react/reference/react/Fragment/) 的内部也不会被遍历。

---

### `Children.forEach(children, fn, thisArg?)` {#children-foreach}

调用 `Children.forEach(children, fn, thisArg?)`，为 `children` 数据结构中的每个子节点运行一段代码。

```js src/RowList.js active
import { Children } from 'react';

function SeparatorList({ children }) {
  const result = [];
  Children.forEach(children, (child, index) => {
    result.push(child);
    result.push(<hr key={index} />);
  });
  // ...
```

[查看下文的更多示例。](#running-some-code-for-each-child)

#### 参数 {#children-foreach-parameters}

- `children`：组件接收到的 [`children` prop](/zh-doc-react/learn/passing-props-to-a-component/#passing-jsx-as-children) 的值。
- `fn`：你希望为每个子节点运行的函数，类似于[数组 `forEach` 方法](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/forEach)的回调函数。调用它时，第一个参数是子节点，第二个参数是其索引。索引从 `0` 开始，每次调用后递增。
- **可选参数** `thisArg`：调用 `fn` 函数时使用的 [`this` 值](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/this)。省略时为 `undefined`。

#### 返回值 {#children-foreach-returns}

`Children.forEach` 返回 `undefined`。

#### 注意事项 {#children-foreach-caveats}

- 空节点（`null`、`undefined` 和布尔值）、字符串、数字以及 [React 元素](/zh-doc-react/reference/react/createElement/)均计为单独的节点。数组自身不会计为单独节点，但其元素会被计数。**遍历不会深入 React 元素的内部：** 不会对它们进行渲染，也不会遍历它们的子节点。[Fragment](/zh-doc-react/reference/react/Fragment/) 的内部也不会被遍历。

---

### `Children.map(children, fn, thisArg?)` {#children-map}

调用 `Children.map(children, fn, thisArg?)`，对 `children` 数据结构中的每个子节点进行映射或转换。

```js src/RowList.js active
import { Children } from 'react';

function RowList({ children }) {
  return (
    <div className="RowList">
      {Children.map(children, child =>
        <div className="Row">
          {child}
        </div>
      )}
    </div>
  );
}
```

[查看下文的更多示例。](#transforming-children)

#### 参数 {#children-map-parameters}

- `children`：组件接收到的 [`children` prop](/zh-doc-react/learn/passing-props-to-a-component/#passing-jsx-as-children) 的值。
- `fn`：映射函数，类似于[数组 `map` 方法](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/map)的回调函数。调用它时，第一个参数是子节点，第二个参数是其索引。索引从 `0` 开始，每次调用后递增。你需要从这个函数返回一个 React 节点。它可以是空节点（`null`、`undefined` 或布尔值）、字符串、数字、React 元素，或由其他 React 节点组成的数组。
- **可选参数** `thisArg`：调用 `fn` 函数时使用的 [`this` 值](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/this)。省略时为 `undefined`。

#### 返回值 {#children-map-returns}

如果 `children` 是 `null` 或 `undefined`，则返回相同的值。

否则，返回一个扁平数组，由你从 `fn` 函数返回的节点组成。返回的数组将包含你返回的全部节点，但不包含 `null` 和 `undefined`。

#### 注意事项 {#children-map-caveats}

- 空节点（`null`、`undefined` 和布尔值）、字符串、数字以及 [React 元素](/zh-doc-react/reference/react/createElement/)均计为单独的节点。数组自身不会计为单独节点，但其元素会被计数。**遍历不会深入 React 元素的内部：** 不会对它们进行渲染，也不会遍历它们的子节点。[Fragment](/zh-doc-react/reference/react/Fragment/) 的内部也不会被遍历。

- 如果从 `fn` 返回带有 key 的元素或元素数组，**返回元素的 key 会与 `children` 中对应原始元素的 key 自动组合。** 当从 `fn` 返回包含多个元素的数组时，这些元素的 key 只需在该数组内部彼此唯一即可。

---

### `Children.only(children)` {#children-only}

调用 `Children.only(children)`，断言 `children` 表示一个 React 元素。

```js
function Box({ children }) {
  const element = Children.only(children);
  // ...
```

#### 参数 {#children-only-parameters}

- `children`：组件接收到的 [`children` prop](/zh-doc-react/learn/passing-props-to-a-component/#passing-jsx-as-children) 的值。

#### 返回值 {#children-only-returns}

如果 `children` [是有效的元素](/zh-doc-react/reference/react/isValidElement/)，则返回该元素。

否则抛出错误。

#### 注意事项 {#children-only-caveats}

- 如果你将数组（例如 `Children.map` 的返回值）作为 `children` 传入，该方法总是**抛出错误**。换句话说，它强制要求 `children` 是一个 React 元素，而不是包含一个元素的数组。

---

### `Children.toArray(children)` {#children-toarray}

调用 `Children.toArray(children)`，利用 `children` 数据结构创建一个数组。

```js src/ReversedList.js active
import { Children } from 'react';

export default function ReversedList({ children }) {
  const result = Children.toArray(children);
  result.reverse();
  // ...
```

#### 参数 {#children-toarray-parameters}

- `children`：组件接收到的 [`children` prop](/zh-doc-react/learn/passing-props-to-a-component/#passing-jsx-as-children) 的值。

#### 返回值 {#children-toarray-returns}

返回 `children` 中各元素组成的扁平数组。

#### 注意事项 {#children-toarray-caveats}

- 返回的数组中会省略空节点（`null`、`undefined` 和布尔值）。**返回元素的 key 将根据原来元素的 key、嵌套层级和位置计算得出。** 这确保扁平化数组不会引入行为变化。

---

## 用法 {#usage}

### 转换子节点 {#transforming-children}

要转换组件[作为 `children` prop 所接收的](/zh-doc-react/learn/passing-props-to-a-component/#passing-jsx-as-children)子节点 JSX，请调用 `Children.map`：

```js {6,10}
import { Children } from 'react';

function RowList({ children }) {
  return (
    <div className="RowList">
      {Children.map(children, child =>
        <div className="Row">
          {child}
        </div>
      )}
    </div>
  );
}
```

在上面的示例中，`RowList` 将接收到的每个子节点都包裹在一个 `<div className="Row">` 容器内。例如，假设父组件将三个 `<p>` 标签作为 `children` prop 传给 `RowList`：

```js
<RowList>
  <p>This is the first item.</p>
  <p>This is the second item.</p>
  <p>This is the third item.</p>
</RowList>
```

那么，使用上面的 `RowList` 实现，最终渲染的结果如下所示：

```js
<div className="RowList">
  <div className="Row">
    <p>This is the first item.</p>
  </div>
  <div className="Row">
    <p>This is the second item.</p>
  </div>
  <div className="Row">
    <p>This is the third item.</p>
  </div>
</div>
```

`Children.map` 类似于[使用 `map()` 转换数组](/zh-doc-react/learn/rendering-lists/)。区别在于，`children` 数据结构被认为是*不透明的（opaque）*。这意味着，即使它有时是数组，你也不应假定它是数组或任何其他特定的数据类型。因此，需要转换时应该使用 `Children.map`。

```js
import RowList from './RowList.js';

export default function App() {
  return (
    <RowList>
      <p>This is the first item.</p>
      <p>This is the second item.</p>
      <p>This is the third item.</p>
    </RowList>
  );
}
```

```js src/RowList.js active
import { Children } from 'react';

export default function RowList({ children }) {
  return (
    <div className="RowList">
      {Children.map(children, child =>
        <div className="Row">
          {child}
        </div>
      )}
    </div>
  );
}
```

```css
.RowList {
  display: flex;
  flex-direction: column;
  border: 2px solid grey;
  padding: 5px;
}

.Row {
  border: 2px dashed black;
  padding: 5px;
  margin: 5px;
}
```

:::info[交互示例]
[在 React 官方原文章节中运行、编辑此示例](https://react.dev/reference/react/Children#transforming-children)。
:::

:::details[深入了解]

#### 为什么 children prop 并不总是数组？ {#why-is-the-children-prop-not-always-an-array}

在 React 中，`children` prop 被视为一种*不透明的数据结构*。也就是说，你不应该依赖它的结构。要转换、筛选或计算子节点的数量，应当使用 `Children` 的方法。

实际上，内部的 `children` 数据结构通常以数组表示。但如果仅有一个子节点，React 就不会创建多余的数组，因为这会导致不必要的内存开销。只要使用 `Children` 的方法，而不是直接检查 `children` prop 的内部结构，即使 React 改变了这个数据结构的实际实现，你的代码也不会因此出问题。

即便 `children` 是数组，`Children.map` 仍有一些有用的特殊行为。例如，`Children.map` 会将返回元素的 [key](/zh-doc-react/learn/rendering-lists/#keeping-list-items-in-order-with-key) 与你传入的 `children` 的 key 组合起来。这样可以确保原始 JSX 子节点即使像上面的示例那样被包裹起来，也不会“丢失” key。

:::

::::warning[陷阱]

`children` 数据结构**不包含**你作为 JSX 传入的组件**渲染出的内容**。在下面的示例中，`RowList` 接收到的 `children` 只有两项，而非三项：

1. `<p>This is the first item.</p>`
2. `<MoreRows />`

这就是此示例中只有两个行包裹容器被生成的原因：

```js
import RowList from './RowList.js';

export default function App() {
  return (
    <RowList>
      <p>This is the first item.</p>
      <MoreRows />
    </RowList>
  );
}

function MoreRows() {
  return (
    <>
      <p>This is the second item.</p>
      <p>This is the third item.</p>
    </>
  );
}
```

```js src/RowList.js
import { Children } from 'react';

export default function RowList({ children }) {
  return (
    <div className="RowList">
      {Children.map(children, child =>
        <div className="Row">
          {child}
        </div>
      )}
    </div>
  );
}
```

```css
.RowList {
  display: flex;
  flex-direction: column;
  border: 2px solid grey;
  padding: 5px;
}

.Row {
  border: 2px dashed black;
  padding: 5px;
  margin: 5px;
}
```

:::info[交互示例]
[在 React 官方原文章节中运行、编辑这个只生成两个包裹容器的示例](https://react.dev/reference/react/Children#transforming-children)。
:::

操作 `children` 时，**没有办法取得** `<MoreRows />` 之类内部组件的**渲染输出**。这也是为什么[使用其中一种替代方案通常更好](#alternatives)。

::::

---

### 为每个子节点运行一段代码 {#running-some-code-for-each-child}

调用 `Children.forEach`，遍历 `children` 数据结构中的每个子节点。它不返回任何值，类似于[数组的 `forEach` 方法](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/forEach)。可以用它运行自定义逻辑，例如构建自己的数组。

```js
import SeparatorList from './SeparatorList.js';

export default function App() {
  return (
    <SeparatorList>
      <p>This is the first item.</p>
      <p>This is the second item.</p>
      <p>This is the third item.</p>
    </SeparatorList>
  );
}
```

```js src/SeparatorList.js active
import { Children } from 'react';

export default function SeparatorList({ children }) {
  const result = [];
  Children.forEach(children, (child, index) => {
    result.push(child);
    result.push(<hr key={index} />);
  });
  result.pop(); // Remove the last separator
  return result;
}
```

:::info[交互示例]
[在 React 官方原文章节中运行、编辑此示例](https://react.dev/reference/react/Children#running-some-code-for-each-child)。
:::

:::warning[陷阱]
如前所述，在操作 `children` 时，没有办法获得内部组件的渲染输出。因此，[使用其中一种替代方案通常更好](#alternatives)。
:::

---

### 计算子节点的数量 {#counting-children}

调用 `Children.count(children)` 来计算子节点的数量。

```js
import RowList from './RowList.js';

export default function App() {
  return (
    <RowList>
      <p>This is the first item.</p>
      <p>This is the second item.</p>
      <p>This is the third item.</p>
    </RowList>
  );
}
```

```js src/RowList.js active
import { Children } from 'react';

export default function RowList({ children }) {
  return (
    <div className="RowList">
      <h1 className="RowListHeader">
        Total rows: {Children.count(children)}
      </h1>
      {Children.map(children, child =>
        <div className="Row">
          {child}
        </div>
      )}
    </div>
  );
}
```

```css
.RowList {
  display: flex;
  flex-direction: column;
  border: 2px solid grey;
  padding: 5px;
}

.RowListHeader {
  padding-top: 5px;
  font-size: 25px;
  font-weight: bold;
  text-align: center;
}

.Row {
  border: 2px dashed black;
  padding: 5px;
  margin: 5px;
}
```

:::info[交互示例]
[在 React 官方原文章节中运行、编辑此示例](https://react.dev/reference/react/Children#counting-children)。
:::

:::warning[陷阱]
如前所述，在操作 `children` 时，没有办法获得内部组件的渲染输出。因此，[使用其中一种替代方案通常更好](#alternatives)。
:::

---

### 将子节点转换为数组 {#converting-children-to-an-array}

调用 `Children.toArray(children)`，将 `children` 数据结构转换成普通的 JavaScript 数组。这样就可以使用内置的数组方法（例如 [`filter`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/filter)、[`sort`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/sort) 或 [`reverse`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/reverse)）来操作这个数组。

```js
import ReversedList from './ReversedList.js';

export default function App() {
  return (
    <ReversedList>
      <p>This is the first item.</p>
      <p>This is the second item.</p>
      <p>This is the third item.</p>
    </ReversedList>
  );
}
```

```js src/ReversedList.js active
import { Children } from 'react';

export default function ReversedList({ children }) {
  const result = Children.toArray(children);
  result.reverse();
  return result;
}
```

:::info[交互示例]
[在 React 官方原文章节中运行、编辑此示例](https://react.dev/reference/react/Children#converting-children-to-an-array)。
:::

:::warning[陷阱]
如前所述，在操作 `children` 时，没有办法获得内部组件的渲染输出。因此，[使用其中一种替代方案通常更好](#alternatives)。
:::

---

## 替代方案 {#alternatives}

:::info[注意]

本节介绍的是 `Children` API（以大写字母 `C` 开头）的替代方案。这个 API 通过以下方式导入：

```js
import { Children } from 'react';
```

不要将它与[使用 `children` prop](/zh-doc-react/learn/passing-props-to-a-component/#passing-jsx-as-children)（以小写字母 `c` 开头）混淆，后者是良好的、值得提倡的做法。

:::

### 暴露多个组件 {#exposing-multiple-components}

使用 `Children` 方法操作子节点往往会导致代码脆弱。当你在 JSX 中向组件传递子节点时，通常不会期望该组件对每个子节点进行操作或转换。

只要可以，就尽量避免使用 `Children` 方法。例如，如果想将 `RowList` 的每个子节点包裹在 `<div className="Row">` 中，可以导出一个 `Row` 组件，然后像这样，将它手动包裹在每一行外面：

```js
import { RowList, Row } from './RowList.js';

export default function App() {
  return (
    <RowList>
      <Row>
        <p>This is the first item.</p>
      </Row>
      <Row>
        <p>This is the second item.</p>
      </Row>
      <Row>
        <p>This is the third item.</p>
      </Row>
    </RowList>
  );
}
```

```js src/RowList.js
export function RowList({ children }) {
  return (
    <div className="RowList">
      {children}
    </div>
  );
}

export function Row({ children }) {
  return (
    <div className="Row">
      {children}
    </div>
  );
}
```

```css
.RowList {
  display: flex;
  flex-direction: column;
  border: 2px solid grey;
  padding: 5px;
}

.Row {
  border: 2px dashed black;
  padding: 5px;
  margin: 5px;
}
```

:::info[交互示例]
[在 React 官方原文章节中运行、编辑此显式包裹示例](https://react.dev/reference/react/Children#exposing-multiple-components)。
:::

与使用 `Children.map` 不同，这种方式不会自动包裹每个子节点。**不过，相比[之前使用 `Children.map` 的示例](#transforming-children)，这种方式有个显著的优势：即使继续提取更多组件，它仍能正常工作。** 例如，即便你提取出自己的 `MoreRows` 组件，它仍能工作：

```js
import { RowList, Row } from './RowList.js';

export default function App() {
  return (
    <RowList>
      <Row>
        <p>This is the first item.</p>
      </Row>
      <MoreRows />
    </RowList>
  );
}

function MoreRows() {
  return (
    <>
      <Row>
        <p>This is the second item.</p>
      </Row>
      <Row>
        <p>This is the third item.</p>
      </Row>
    </>
  );
}
```

```js src/RowList.js
export function RowList({ children }) {
  return (
    <div className="RowList">
      {children}
    </div>
  );
}

export function Row({ children }) {
  return (
    <div className="Row">
      {children}
    </div>
  );
}
```

```css
.RowList {
  display: flex;
  flex-direction: column;
  border: 2px solid grey;
  padding: 5px;
}

.Row {
  border: 2px dashed black;
  padding: 5px;
  margin: 5px;
}
```

:::info[交互示例]
[在 React 官方原文章节中运行、编辑这个提取了 MoreRows 的示例](https://react.dev/reference/react/Children#exposing-multiple-components)。
:::

这种情况使用 `Children.map` 则无法正常工作，因为它会将 `<MoreRows />` “看作”单个子节点（也就是一行）。

---

### 将对象数组作为 prop 接收 {#accepting-an-array-of-objects-as-a-prop}

也可以显式地将数组作为 prop 传递。例如，下面的 `RowList` 将一个 `rows` 数组作为 prop 接收：

```js
import { RowList, Row } from './RowList.js';

export default function App() {
  return (
    <RowList rows={[
      { id: 'first', content: <p>This is the first item.</p> },
      { id: 'second', content: <p>This is the second item.</p> },
      { id: 'third', content: <p>This is the third item.</p> }
    ]} />
  );
}
```

```js src/RowList.js
export function RowList({ rows }) {
  return (
    <div className="RowList">
      {rows.map(row => (
        <div className="Row" key={row.id}>
          {row.content}
        </div>
      ))}
    </div>
  );
}
```

```css
.RowList {
  display: flex;
  flex-direction: column;
  border: 2px solid grey;
  padding: 5px;
}

.Row {
  border: 2px dashed black;
  padding: 5px;
  margin: 5px;
}
```

:::info[交互示例]
[在 React 官方原文章节中运行、编辑此 RowList 示例](https://react.dev/reference/react/Children#accepting-an-array-of-objects-as-a-prop)。
:::

由于 `rows` 是普通 JavaScript 数组，`RowList` 组件可以对它使用内置的数组方法，例如 [`map`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/map)。

当你希望将更多信息以结构化数据的形式与子节点一起传递时，这种模式特别有用。在下面的示例中，`TabSwitcher` 组件接收一个对象数组作为 `tabs` prop：

```js
import TabSwitcher from './TabSwitcher.js';

export default function App() {
  return (
    <TabSwitcher tabs={[
      {
        id: 'first',
        header: 'First',
        content: <p>This is the first item.</p>
      },
      {
        id: 'second',
        header: 'Second',
        content: <p>This is the second item.</p>
      },
      {
        id: 'third',
        header: 'Third',
        content: <p>This is the third item.</p>
      }
    ]} />
  );
}
```

```js src/TabSwitcher.js
import { useState } from 'react';

export default function TabSwitcher({ tabs }) {
  const [selectedId, setSelectedId] = useState(tabs[0].id);
  const selectedTab = tabs.find(tab => tab.id === selectedId);
  return (
    <>
      {tabs.map(tab => (
        <button
          key={tab.id}
          onClick={() => setSelectedId(tab.id)}
        >
          {tab.header}
        </button>
      ))}
      <hr />
      <div key={selectedId}>
        <h3>{selectedTab.header}</h3>
        {selectedTab.content}
      </div>
    </>
  );
}
```

:::info[交互示例]
[在 React 官方原文章节中运行、编辑此 TabSwitcher 示例](https://react.dev/reference/react/Children#accepting-an-array-of-objects-as-a-prop)。
:::

与将子节点作为 JSX 传递不同，这种方式允许你为每一项关联额外的数据，例如 `header`。由于你直接操作的是一个数组 `tabs`，因此不需要使用 `Children` 方法。

---

### 调用 render prop 自定义渲染 {#calling-a-render-prop-to-customize-rendering}

除了为每一项都生成 JSX，你也可以传递一个返回 JSX 的函数，在需要的时候调用它。在本例中，`App` 组件向 `TabSwitcher` 组件传递一个 `renderContent` 函数。`TabSwitcher` 组件只为选中的选项卡调用 `renderContent`：

```js
import TabSwitcher from './TabSwitcher.js';

export default function App() {
  return (
    <TabSwitcher
      tabIds={['first', 'second', 'third']}
      getHeader={tabId => {
        return tabId[0].toUpperCase() + tabId.slice(1);
      }}
      renderContent={tabId => {
        return <p>This is the {tabId} item.</p>;
      }}
    />
  );
}
```

```js src/TabSwitcher.js
import { useState } from 'react';

export default function TabSwitcher({ tabIds, getHeader, renderContent }) {
  const [selectedId, setSelectedId] = useState(tabIds[0]);
  return (
    <>
      {tabIds.map((tabId) => (
        <button
          key={tabId}
          onClick={() => setSelectedId(tabId)}
        >
          {getHeader(tabId)}
        </button>
      ))}
      <hr />
      <div key={selectedId}>
        <h3>{getHeader(selectedId)}</h3>
        {renderContent(selectedId)}
      </div>
    </>
  );
}
```

:::info[交互示例]
[在 React 官方原文章节中运行、编辑此 renderContent 示例](https://react.dev/reference/react/Children#calling-a-render-prop-to-customize-rendering)。
:::

`renderContent` 这样的 prop 被称为 *render prop*（渲染属性），因为它指定了如何渲染用户界面的某一部分。不过，它没有任何特殊之处：只是恰好为函数的普通 prop。

render prop 是函数，所以可以向它们传递信息。例如，下面的 `RowList` 组件将每一行的 `id` 和 `index` 传给 `renderRow` render prop，后者使用 `index` 将偶数索引的行高亮：

```js
import { RowList, Row } from './RowList.js';

export default function App() {
  return (
    <RowList
      rowIds={['first', 'second', 'third']}
      renderRow={(id, index) => {
        return (
          <Row isHighlighted={index % 2 === 0}>
            <p>This is the {id} item.</p>
          </Row>
        );
      }}
    />
  );
}
```

```js src/RowList.js
import { Fragment } from 'react';

export function RowList({ rowIds, renderRow }) {
  return (
    <div className="RowList">
      <h1 className="RowListHeader">
        Total rows: {rowIds.length}
      </h1>
      {rowIds.map((rowId, index) =>
        <Fragment key={rowId}>
          {renderRow(rowId, index)}
        </Fragment>
      )}
    </div>
  );
}

export function Row({ children, isHighlighted }) {
  return (
    <div className={[
      'Row',
      isHighlighted ? 'RowHighlighted' : ''
    ].join(' ')}>
      {children}
    </div>
  );
}
```

```css
.RowList {
  display: flex;
  flex-direction: column;
  border: 2px solid grey;
  padding: 5px;
}

.RowListHeader {
  padding-top: 5px;
  font-size: 25px;
  font-weight: bold;
  text-align: center;
}

.Row {
  border: 2px dashed black;
  padding: 5px;
  margin: 5px;
}

.RowHighlighted {
  background: #ffa;
}
```

:::info[交互示例]
[在 React 官方原文章节中运行、编辑此 renderRow 示例](https://react.dev/reference/react/Children#calling-a-render-prop-to-customize-rendering)。
:::

这是另一个展示父组件和子组件可以不操作子节点就相互协作的例子。

---

## 故障排查 {#troubleshooting}

### 我传入自定义组件，但 Children 方法不能显示其渲染结果 {#i-pass-a-custom-component-but-the-children-methods-dont-show-its-render-result}

假设你像这样给 `RowList` 传入两个子节点：

```js
<RowList>
  <p>First item</p>
  <MoreRows />
</RowList>
```

如果在 `RowList` 内部执行 `Children.count(children)`，得到的结果会是 `2`。即使 `MoreRows` 渲染了 10 个不同的条目，或者返回 `null`，`Children.count(children)` 的结果仍然是 `2`。站在 `RowList` 的角度，它只能“看到”自己接收到的 JSX，“看不到” `MoreRows` 组件的内部。

这一局限让提取组件变得困难。因此，相比使用 `Children`，更推荐[替代方案](#alternatives)。
