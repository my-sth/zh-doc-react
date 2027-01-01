---
title: "cloneElement"
slug: "reference/react/cloneElement"
original: "https://react.dev/reference/react/cloneElement"
sourceHash: "367ea457f14b8d528143e0c99d32e5d06f813afa6f2c86f4d2f7ab6a9f42b876"
---

<span id="react-cloneelement-title"></span>

:::warning[陷阱]
`cloneElement` 的用法并不常见，可能导致代码脆弱。[查看常见替代方案。](#alternatives)
:::

`cloneElement` 允许你以另一个元素为起点创建一个新的 React 元素。

```js
const clonedElement = cloneElement(element, props, ...children)
```

---

## 参考 {#reference}

### `cloneElement(element, props, ...children)` {#cloneelement}

调用 `cloneElement`，基于 `element` 创建一个 React 元素，但为它设置不同的 `props` 和 `children`：

```js
import { cloneElement } from 'react';

// ...
const clonedElement = cloneElement(
  <Row title="Cabbage">
    Hello
  </Row>,
  { isHighlighted: true },
  'Goodbye'
);

console.log(clonedElement); // <Row title="Cabbage" isHighlighted={true}>Goodbye</Row>
```

[查看下文的更多示例。](#usage)

#### 参数 {#parameters}

- `element`：`element` 参数必须是有效的 React 元素。例如，可以是 `<Something />` 这样的 JSX 节点、调用 [`createElement`](/zh-doc-react/reference/react/createElement/) 的结果，或者另一次调用 `cloneElement` 的结果。

- `props`：`props` 参数必须是对象或 `null`。如果传入 `null`，克隆出的元素会保留原始 `element.props` 的所有属性。否则，对于 `props` 对象中的每一个 prop，返回的元素都会“优先采用” `props` 中的值，而不是取自 `element.props` 的值。其余的 props 会从原始的 `element.props` 中填充。如果传入了 `props.key` 或 `props.ref`，它们会替换原来的值。

- **可选参数** `...children`：零个或多个子节点。它们可以是任何 React 节点，包括 React 元素、字符串、数字、[Portal](/zh-doc-react/reference/react-dom/createPortal/)、空节点（`null`、`undefined`、`true` 和 `false`）及由 React 节点组成的数组。如果不传任何 `...children` 参数，则会保留原始元素的 `element.props.children`。

#### 返回值 {#returns}

`cloneElement` 返回一个含有以下几个属性的 React 元素对象：

- `type`：与 `element.type` 相同。
- `props`：`element.props` 与传入的用于覆盖的 `props` 浅层合并的结果。
- `ref`：原始的 `element.ref`，除非用 `props.ref` 覆盖了它。
- `key`：原始的 `element.key`，除非用 `props.key` 覆盖了它。

通常，你会从自己的组件返回该元素，或者让它成为另一个元素的子节点。虽然可以读取元素的属性，但最好在元素创建后，将每个元素视为不透明（opaque）的值，只对它进行渲染。

#### 注意事项 {#caveats}

- 克隆一个元素**不会修改原始元素**。

- 只有当所有子节点都是静态已知时，才应该**将子节点作为多个参数传给 `cloneElement`**，例如 `cloneElement(element, null, child1, child2, child3)`。如果子节点是动态的，请将整个数组作为第三个参数传入：`cloneElement(element, null, listItems)`。这能确保对于动态列表，React 会[在缺少 `key` 时发出警告](/zh-doc-react/learn/rendering-lists/#keeping-list-items-in-order-with-key)。对于静态列表，则没有必要这样做，因为它们永远不会重新排序。

- `cloneElement` 会使数据流更难追踪，因此，**请尝试[替代方案](#alternatives)**。

---

## 用法 {#usage}

### 覆盖元素的 props {#overriding-props-of-an-element}

要覆盖某个（步骤 1）React 元素的 props，请将它连同（步骤 2）你希望覆盖的 props 一起传给 `cloneElement`：

```js [[1, 5, "<Row title=\\"Cabbage\\" />"], [2, 6, "{ isHighlighted: true }"], [3, 4, "clonedElement"]]
import { cloneElement } from 'react';

// ...
const clonedElement = cloneElement(
  <Row title="Cabbage" />,
  { isHighlighted: true }
);
```

在这里，得到的（步骤 3）克隆元素会是 `<Row title="Cabbage" isHighlighted={true} />`。

**我们通过一个示例看看在什么情况下它会有用。**

假设有一个 `List` 组件，将其接收到的 [`children`](/zh-doc-react/learn/passing-props-to-a-component/#passing-jsx-as-children) 渲染成一组可选择的行，并提供一个“Next”按钮来切换当前选中的行。`List` 组件需要以不同的方式渲染被选中的 `Row`，于是它克隆接收到的每个 `<Row>` 子节点，并添加一个额外的 `isHighlighted: true` 或 `isHighlighted: false` prop：

```js {6-8}
export default function List({ children }) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  return (
    <div className="List">
      {Children.map(children, (child, index) =>
        cloneElement(child, {
          isHighlighted: index === selectedIndex
        })
      )}
```

假设 `List` 最初接收到的 JSX 如下所示：

```js {2-4}
<List>
  <Row title="Cabbage" />
  <Row title="Garlic" />
  <Row title="Apple" />
</List>
```

通过克隆子节点，`List` 可以向其内部的每个 `Row` 传递额外的信息。结果如下：

```js {4,8,12}
<List>
  <Row
    title="Cabbage"
    isHighlighted={true}
  />
  <Row
    title="Garlic"
    isHighlighted={false}
  />
  <Row
    title="Apple"
    isHighlighted={false}
  />
</List>
```

请注意，点击“Next”按钮如何更新 `List` 的 state，并高亮显示不同的行：

```js
import List from './List.js';
import Row from './Row.js';
import { products } from './data.js';

export default function App() {
  return (
    <List>
      {products.map(product =>
        <Row
          key={product.id}
          title={product.title}
        />
      )}
    </List>
  );
}
```

```js src/List.js active
import { Children, cloneElement, useState } from 'react';

export default function List({ children }) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  return (
    <div className="List">
      {Children.map(children, (child, index) =>
        cloneElement(child, {
          isHighlighted: index === selectedIndex
        })
      )}
      <hr />
      <button onClick={() => {
        setSelectedIndex(i =>
          (i + 1) % Children.count(children)
        );
      }}>
        Next
      </button>
    </div>
  );
}
```

```js src/Row.js
export default function Row({ title, isHighlighted }) {
  return (
    <div className={[
      'Row',
      isHighlighted ? 'RowHighlighted' : ''
    ].join(' ')}>
      {title}
    </div>
  );
}
```

```js src/data.js
export const products = [
  { title: 'Cabbage', id: 1 },
  { title: 'Garlic', id: 2 },
  { title: 'Apple', id: 3 },
];
```

```css
.List {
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

.RowHighlighted {
  background: #ffa;
}

button {
  height: 40px;
  font-size: 20px;
}
```

:::info[交互示例]
[在 React 官方原文章节中运行、编辑此示例](https://react.dev/reference/react/cloneElement#overriding-props-of-an-element)。
:::

总而言之，`List` 克隆了接收到的 `<Row />` 元素，并为它们添加了一个额外的 prop。

:::warning[陷阱]
克隆子节点会使得应用中的数据流难以追踪。请尝试[其中一种替代方案](#alternatives)。
:::

---

## 替代方案 {#alternatives}

### 利用 render prop 传递数据 {#passing-data-with-a-render-prop}

除了使用 `cloneElement`，还可以考虑接收一个 *render prop*，例如 `renderItem`。这里，`List` 接收 `renderItem` 作为 prop。`List` 为每一项调用 `renderItem`，并将 `isHighlighted` 作为参数传给它：

```js {1,7}
export default function List({ items, renderItem }) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  return (
    <div className="List">
      {items.map((item, index) => {
        const isHighlighted = index === selectedIndex;
        return renderItem(item, isHighlighted);
      })}
```

`renderItem` prop 被称为“render prop”（渲染属性），因为它指定了如何渲染某些内容。例如，你可以传入这样一个 `renderItem` 的实现，使用给定的 `isHighlighted` 值渲染 `<Row>`：

```js {3,7}
<List
  items={products}
  renderItem={(product, isHighlighted) =>
    <Row
      key={product.id}
      title={product.title}
      isHighlighted={isHighlighted}
    />
  }
/>
```

最终结果与使用 `cloneElement` 相同：

```js {4,8,12}
<List>
  <Row
    title="Cabbage"
    isHighlighted={true}
  />
  <Row
    title="Garlic"
    isHighlighted={false}
  />
  <Row
    title="Apple"
    isHighlighted={false}
  />
</List>
```

但是，你可以清楚地追溯到 `isHighlighted` 值来自哪里。

```js
import List from './List.js';
import Row from './Row.js';
import { products } from './data.js';

export default function App() {
  return (
    <List
      items={products}
      renderItem={(product, isHighlighted) =>
        <Row
          key={product.id}
          title={product.title}
          isHighlighted={isHighlighted}
        />
      }
    />
  );
}
```

```js src/List.js active
import { useState } from 'react';

export default function List({ items, renderItem }) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  return (
    <div className="List">
      {items.map((item, index) => {
        const isHighlighted = index === selectedIndex;
        return renderItem(item, isHighlighted);
      })}
      <hr />
      <button onClick={() => {
        setSelectedIndex(i =>
          (i + 1) % items.length
        );
      }}>
        Next
      </button>
    </div>
  );
}
```

```js src/Row.js
export default function Row({ title, isHighlighted }) {
  return (
    <div className={[
      'Row',
      isHighlighted ? 'RowHighlighted' : ''
    ].join(' ')}>
      {title}
    </div>
  );
}
```

```js src/data.js
export const products = [
  { title: 'Cabbage', id: 1 },
  { title: 'Garlic', id: 2 },
  { title: 'Apple', id: 3 },
];
```

```css
.List {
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

.RowHighlighted {
  background: #ffa;
}

button {
  height: 40px;
  font-size: 20px;
}
```

:::info[交互示例]
[在 React 官方原文章节中运行、编辑此 render prop 示例](https://react.dev/reference/react/cloneElement#passing-data-with-a-render-prop)。
:::

这种模式比 `cloneElement` 更值得推荐，因为它更显式。

---

### 通过 context 传递数据 {#passing-data-through-context}

`cloneElement` 的另一种替代方案是[通过 context 传递数据](/zh-doc-react/learn/passing-data-deeply-with-context/)。

例如，可以调用 [`createContext`](/zh-doc-react/reference/react/createContext/) 定义一个 `HighlightContext`：

```js
export const HighlightContext = createContext(false);
```

`List` 组件可以将所渲染的每一项包裹在 `HighlightContext` provider 中：

```js {8,10}
export default function List({ items, renderItem }) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  return (
    <div className="List">
      {items.map((item, index) => {
        const isHighlighted = index === selectedIndex;
        return (
          <HighlightContext key={item.id} value={isHighlighted}>
            {renderItem(item)}
          </HighlightContext>
        );
      })}
```

采用这种方式，`Row` 完全不需要接收 `isHighlighted` prop，而是读取 context：

```js src/Row.js {2}
export default function Row({ title }) {
  const isHighlighted = useContext(HighlightContext);
  // ...
```

这样，调用方组件就无需知道或操心将 `isHighlighted` 传给 `<Row>`：

```js {4}
<List
  items={products}
  renderItem={product =>
    <Row title={product.title} />
  }
/>
```

相反，由 `List` 和 `Row` 通过 context 协同处理高亮逻辑。

```js
import List from './List.js';
import Row from './Row.js';
import { products } from './data.js';

export default function App() {
  return (
    <List
      items={products}
      renderItem={(product) =>
        <Row title={product.title} />
      }
    />
  );
}
```

```js src/List.js active
import { useState } from 'react';
import { HighlightContext } from './HighlightContext.js';

export default function List({ items, renderItem }) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  return (
    <div className="List">
      {items.map((item, index) => {
        const isHighlighted = index === selectedIndex;
        return (
          <HighlightContext
            key={item.id}
            value={isHighlighted}
          >
            {renderItem(item)}
          </HighlightContext>
        );
      })}
      <hr />
      <button onClick={() => {
        setSelectedIndex(i =>
          (i + 1) % items.length
        );
      }}>
        Next
      </button>
    </div>
  );
}
```

```js src/Row.js
import { useContext } from 'react';
import { HighlightContext } from './HighlightContext.js';

export default function Row({ title }) {
  const isHighlighted = useContext(HighlightContext);
  return (
    <div className={[
      'Row',
      isHighlighted ? 'RowHighlighted' : ''
    ].join(' ')}>
      {title}
    </div>
  );
}
```

```js src/HighlightContext.js
import { createContext } from 'react';

export const HighlightContext = createContext(false);
```

```js src/data.js
export const products = [
  { title: 'Cabbage', id: 1 },
  { title: 'Garlic', id: 2 },
  { title: 'Apple', id: 3 },
];
```

```css
.List {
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

.RowHighlighted {
  background: #ffa;
}

button {
  height: 40px;
  font-size: 20px;
}
```

:::info[交互示例]
[在 React 官方原文章节中运行、编辑此 context 示例](https://react.dev/reference/react/cloneElement#passing-data-through-context)。
:::

[进一步了解如何通过 context 深入传递数据。](/zh-doc-react/reference/react/useContext/#passing-data-deeply-into-the-tree)

---

### 将逻辑提取到自定义 Hook 中 {#extracting-logic-into-a-custom-hook}

还可以尝试另一种方法：将“非视觉”逻辑提取到自己的 Hook 中，再利用 Hook 返回的信息来决定要渲染什么。例如，可以像下面这样编写一个 `useList` 自定义 Hook：

```js
import { useState } from 'react';

export default function useList(items) {
  const [selectedIndex, setSelectedIndex] = useState(0);

  function onNext() {
    setSelectedIndex(i =>
      (i + 1) % items.length
    );
  }

  const selected = items[selectedIndex];
  return [selected, onNext];
}
```

然后像这样使用它：

```js {2,9,13}
export default function App() {
  const [selected, onNext] = useList(products);
  return (
    <div className="List">
      {products.map(product =>
        <Row
          key={product.id}
          title={product.title}
          isHighlighted={selected === product}
        />
      )}
      <hr />
      <button onClick={onNext}>
        Next
      </button>
    </div>
  );
}
```

数据流很明确，但 state 位于 `useList` 自定义 Hook 内部，你可以从任何组件中使用这个 Hook：

```js
import Row from './Row.js';
import useList from './useList.js';
import { products } from './data.js';

export default function App() {
  const [selected, onNext] = useList(products);
  return (
    <div className="List">
      {products.map(product =>
        <Row
          key={product.id}
          title={product.title}
          isHighlighted={selected === product}
        />
      )}
      <hr />
      <button onClick={onNext}>
        Next
      </button>
    </div>
  );
}
```

```js src/useList.js
import { useState } from 'react';

export default function useList(items) {
  const [selectedIndex, setSelectedIndex] = useState(0);

  function onNext() {
    setSelectedIndex(i =>
      (i + 1) % items.length
    );
  }

  const selected = items[selectedIndex];
  return [selected, onNext];
}
```

```js src/Row.js
export default function Row({ title, isHighlighted }) {
  return (
    <div className={[
      'Row',
      isHighlighted ? 'RowHighlighted' : ''
    ].join(' ')}>
      {title}
    </div>
  );
}
```

```js src/data.js
export const products = [
  { title: 'Cabbage', id: 1 },
  { title: 'Garlic', id: 2 },
  { title: 'Apple', id: 3 },
];
```

```css
.List {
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

.RowHighlighted {
  background: #ffa;
}

button {
  height: 40px;
  font-size: 20px;
}
```

:::info[交互示例]
[在 React 官方原文章节中运行、编辑此自定义 Hook 示例](https://react.dev/reference/react/cloneElement#extracting-logic-into-a-custom-hook)。
:::

如果希望在不同的组件之间复用此逻辑，这种方式就特别有用。
