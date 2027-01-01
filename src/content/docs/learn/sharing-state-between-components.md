---
title: "在组件间共享状态"
slug: "learn/sharing-state-between-components"
original: "https://react.dev/learn/sharing-state-between-components"
sourceHash: "f9da2eecca93af928929cb0920fcbcc49a335411689e747cbaba6a945de208f6"
---

有时，你希望两个组件的状态始终一起变化。实现方式是从两个组件中移除状态，将状态移到它们最近的共同父组件，再通过 props 将其传递给这两个组件。这叫作*状态提升*，也是编写 React 代码时最常见的操作之一。

:::tip[你将学到]
- 如何通过状态提升在组件间共享状态
- 什么是受控组件和非受控组件
:::

## 通过示例了解状态提升 {#lifting-state-up-by-example}

在这个例子中，父组件 `Accordion` 渲染了两个独立的 `Panel` 组件：

- `Accordion`
  - `Panel`
  - `Panel`

每个 `Panel` 组件都有一个布尔类型的状态 `isActive`，用来决定其内容是否可见。

分别按下两个面板的 Show 按钮：


```js
import { useState } from 'react';

function Panel({ title, children }) {
  const [isActive, setIsActive] = useState(false);
  return (
    <section className="panel">
      <h3>{title}</h3>
      {isActive ? (
        <p>{children}</p>
      ) : (
        <button onClick={() => setIsActive(true)}>
          Show
        </button>
      )}
    </section>
  );
}

export default function Accordion() {
  return (
    <>
      <h2>Almaty, Kazakhstan</h2>
      <Panel title="About">
        With a population of about 2 million, Almaty is Kazakhstan's largest city. From 1929 to 1997, it was its capital city.
      </Panel>
      <Panel title="Etymology">
        The name comes from <span lang="kk-KZ">алма</span>, the Kazakh word for "apple" and is often translated as "full of apples". In fact, the region surrounding Almaty is thought to be the ancestral home of the apple, and the wild <i lang="la">Malus sieversii</i> is considered a likely candidate for the ancestor of the modern domestic apple.
      </Panel>
    </>
  );
}
```

```css
h3, p { margin: 5px 0px; }
.panel {
  padding: 10px;
  border: 1px solid #aaa;
}
```

:::info[交互示例]
[前往 React 官方文档运行或编辑示例 ↗](https://react.dev/learn/sharing-state-between-components#lifting-state-up-by-example)
:::

注意，按下一个面板的按钮不会影响另一个面板，它们彼此独立。

<div class="react-diagram-group">
  <figure class="react-doc-diagram">
    <img class="react-diagram-light" src="/zh-doc-react/images/sharing_state_child.png" alt="组件树包含一个名为 Accordion 的父组件和两个名为 Panel 的子组件。两个 Panel 的 isActive 值都为 false。" loading="lazy" />
    <img class="react-diagram-dark" src="/zh-doc-react/images/sharing_state_child.dark.png" alt="组件树包含一个名为 Accordion 的父组件和两个名为 Panel 的子组件。两个 Panel 的 isActive 值都为 false。" loading="lazy" />
    <figcaption>最初，每个 Panel 的 isActive 状态都是 false，所以两者都处于折叠状态。</figcaption>
  </figure>
  <figure class="react-doc-diagram">
    <img class="react-diagram-light" src="/zh-doc-react/images/sharing_state_child_clicked.png" alt="同一组件树中，第一个子组件 Panel 的 isActive 高亮，表示点击后其值变为 true，第二个仍为 false。" loading="lazy" />
    <img class="react-diagram-dark" src="/zh-doc-react/images/sharing_state_child_clicked.dark.png" alt="同一组件树中，第一个子组件 Panel 的 isActive 高亮，表示点击后其值变为 true，第二个仍为 false。" loading="lazy" />
    <figcaption>点击任意 Panel 的按钮，只会更新该 Panel 自身的 isActive 状态。</figcaption>
  </figure>
</div>

**现在假设你希望改变它，使任意时刻只能展开一个面板。** 按这种设计，展开第二个面板时应折叠第一个面板。如何实现？

要协调这两个面板，需要分三步将它们的状态「提升」到父组件：

1. 从子组件中**移除**状态。
2. 从共同的父组件**传递**硬编码的数据。
3. 向共同的父组件**添加**状态，并将状态与事件处理函数一起向下传递。

这样，`Accordion` 组件就能协调两个 `Panel`，让同一时间只能展开一个面板。

### 第 1 步：移除子组件的状态 {#step-1-remove-state-from-the-child-components}

你将把 `Panel` 的 `isActive` 的控制权交给它的父组件。这意味着父组件将改为通过 prop 把 `isActive` 传给 `Panel`。先从 `Panel` 组件中**移除这一行**：

```js
const [isActive, setIsActive] = useState(false);
```

然后，改为在 `Panel` 的 props 列表中添加 `isActive`：

```js
function Panel({ title, children, isActive }) {
```

现在，`Panel` 的父组件就可以通过[将它作为 prop 向下传递](/zh-doc-react/learn/passing-props-to-a-component/)来*控制* `isActive`。反过来说，`Panel` 组件现在*完全不能控制* `isActive` 的值，它将由父组件决定！

### 第 2 步：从共同的父组件传递硬编码的数据 {#step-2-pass-hardcoded-data-from-the-common-parent}

要提升状态，必须找到想要协调的*两个*子组件最近的共同父组件：

- `Accordion`*（最近的共同父组件）*
  - `Panel`
  - `Panel`

在这个例子中，就是 `Accordion` 组件。因为它位于两个面板之上，可以控制它们的 props，因此它将成为「当前哪个面板处于激活状态」的事实来源。让 `Accordion` 组件给两个面板都传入一个硬编码的 `isActive` 值（例如 `true`）：


```js
import { useState } from 'react';

export default function Accordion() {
  return (
    <>
      <h2>Almaty, Kazakhstan</h2>
      <Panel title="About" isActive={true}>
        With a population of about 2 million, Almaty is Kazakhstan's largest city. From 1929 to 1997, it was its capital city.
      </Panel>
      <Panel title="Etymology" isActive={true}>
        The name comes from <span lang="kk-KZ">алма</span>, the Kazakh word for "apple" and is often translated as "full of apples". In fact, the region surrounding Almaty is thought to be the ancestral home of the apple, and the wild <i lang="la">Malus sieversii</i> is considered a likely candidate for the ancestor of the modern domestic apple.
      </Panel>
    </>
  );
}

function Panel({ title, children, isActive }) {
  return (
    <section className="panel">
      <h3>{title}</h3>
      {isActive ? (
        <p>{children}</p>
      ) : (
        <button onClick={() => setIsActive(true)}>
          Show
        </button>
      )}
    </section>
  );
}
```

```css
h3, p { margin: 5px 0px; }
.panel {
  padding: 10px;
  border: 1px solid #aaa;
}
```

:::info[交互示例]
[前往 React 官方文档运行或编辑示例 ↗](https://react.dev/learn/sharing-state-between-components#step-2-pass-hardcoded-data-from-the-common-parent)
:::

尝试编辑 `Accordion` 组件中硬编码的 `isActive` 值，看看界面上的结果。

### 第 3 步：向共同的父组件添加状态 {#step-3-add-state-to-the-common-parent}

提升状态往往会改变状态所保存的数据的性质。

在本例中，同一时间只能有一个面板处于激活状态。这意味着共同父组件 `Accordion` 需要记录*哪一个*面板是激活的。状态变量不再是 `boolean` 值，而可以是表示激活的 `Panel` 索引的数字：

```js
const [activeIndex, setActiveIndex] = useState(0);
```

当 `activeIndex` 为 `0` 时，第一个面板处于激活状态；当它为 `1` 时，则是第二个。

点击任意 `Panel` 中的「Show」按钮都需要改变 `Accordion` 的激活索引。由于 `activeIndex` 状态在 `Accordion` 内部定义，`Panel` 无法直接设置它。`Accordion` 组件需要通过[将事件处理函数作为 prop 向下传递](/zh-doc-react/learn/responding-to-events/#passing-event-handlers-as-props)，*显式允许* `Panel` 组件更改它的状态：

```js
<>
  <Panel
    isActive={activeIndex === 0}
    onShow={() => setActiveIndex(0)}
  >
    ...
  </Panel>
  <Panel
    isActive={activeIndex === 1}
    onShow={() => setActiveIndex(1)}
  >
    ...
  </Panel>
</>
```

现在，`Panel` 内部的 `<button>` 会使用 `onShow` prop 作为点击事件处理函数：


```js
import { useState } from 'react';

export default function Accordion() {
  const [activeIndex, setActiveIndex] = useState(0);
  return (
    <>
      <h2>Almaty, Kazakhstan</h2>
      <Panel
        title="About"
        isActive={activeIndex === 0}
        onShow={() => setActiveIndex(0)}
      >
        With a population of about 2 million, Almaty is Kazakhstan's largest city. From 1929 to 1997, it was its capital city.
      </Panel>
      <Panel
        title="Etymology"
        isActive={activeIndex === 1}
        onShow={() => setActiveIndex(1)}
      >
        The name comes from <span lang="kk-KZ">алма</span>, the Kazakh word for "apple" and is often translated as "full of apples". In fact, the region surrounding Almaty is thought to be the ancestral home of the apple, and the wild <i lang="la">Malus sieversii</i> is considered a likely candidate for the ancestor of the modern domestic apple.
      </Panel>
    </>
  );
}

function Panel({
  title,
  children,
  isActive,
  onShow
}) {
  return (
    <section className="panel">
      <h3>{title}</h3>
      {isActive ? (
        <p>{children}</p>
      ) : (
        <button onClick={onShow}>
          Show
        </button>
      )}
    </section>
  );
}
```

```css
h3, p { margin: 5px 0px; }
.panel {
  padding: 10px;
  border: 1px solid #aaa;
}
```

:::info[交互示例]
[前往 React 官方文档运行或编辑示例 ↗](https://react.dev/learn/sharing-state-between-components#step-3-add-state-to-the-common-parent)
:::

这样就完成了状态提升！将状态移动到共同父组件中，使你能够协调两个面板。使用激活索引来替换两个「是否显示」标志，确保任意时刻只有一个面板处于激活状态。向子组件传递事件处理函数，则允许子组件改变父组件的状态。

<div class="react-diagram-group">
  <figure class="react-doc-diagram">
    <img class="react-diagram-light" src="/zh-doc-react/images/sharing_state_parent.png" alt="组件树包含父组件 Accordion 和两个子组件 Panel。Accordion 的 activeIndex 为 0，第一个 Panel 接收 isActive=true，第二个 Panel 接收 isActive=false。" loading="lazy" />
    <img class="react-diagram-dark" src="/zh-doc-react/images/sharing_state_parent.dark.png" alt="组件树包含父组件 Accordion 和两个子组件 Panel。Accordion 的 activeIndex 为 0，第一个 Panel 接收 isActive=true，第二个 Panel 接收 isActive=false。" loading="lazy" />
    <figcaption>最初，Accordion 的 activeIndex 为 0，所以第一个 Panel 接收到 isActive = true。</figcaption>
  </figure>
  <figure class="react-doc-diagram">
    <img class="react-diagram-light" src="/zh-doc-react/images/sharing_state_parent_clicked.png" alt="同一组件树中父组件 Accordion 的 activeIndex 高亮，点击后值变为 1。传给两个 Panel 的值相反：第一个为 false，第二个为 true。" loading="lazy" />
    <img class="react-diagram-dark" src="/zh-doc-react/images/sharing_state_parent_clicked.dark.png" alt="同一组件树中父组件 Accordion 的 activeIndex 高亮，点击后值变为 1。传给两个 Panel 的值相反：第一个为 false，第二个为 true。" loading="lazy" />
    <figcaption>当 Accordion 的 activeIndex 状态变为 1 时，第二个 Panel 转而接收到 isActive = true。</figcaption>
  </figure>
</div>

#### 受控组件与非受控组件 {#controlled-and-uncontrolled-components}

通常，人们会把包含部分局部状态的组件称为「非受控」组件。例如，最初拥有 `isActive` 状态变量的 `Panel` 组件就是非受控的，因为它的父组件无法影响面板是否激活。

相反，如果组件中的关键信息由 props 而非它自身的局部状态驱动，就可以称该组件是「受控」的。这允许父组件完全指定它的行为。最终接收 `isActive` prop 的 `Panel` 组件由 `Accordion` 组件控制。

在父组件中使用非受控组件更容易，因为需要的配置较少。但当你希望协调多个组件时，它们的灵活性较低。受控组件具有最大的灵活性，但要求父组件通过 props 完整地配置它们。

实际开发中，「受控」和「非受控」并不是严格的技术术语，每个组件通常都会混合使用一些局部状态和 props。不过，这是一种讨论组件如何设计、能够提供哪些能力的有用方式。

编写组件时，应该思考其中哪些信息应该是受控的（通过 props），哪些信息应该是非受控的（通过 state）。当然，你随时可以改变主意，在之后重构它。

## 每份状态的唯一事实来源 {#a-single-source-of-truth-for-each-state}

在 React 应用中，许多组件都会拥有自己的状态。有些状态可能「存在」于靠近叶子组件（组件树底部的组件）的地方，例如输入框。其他状态可能「存在」于更靠近应用顶层的位置。例如，客户端路由库通常也是通过在 React 状态中保存当前路由，再通过 props 向下传递来实现的！

**对于每一份独立的状态，你都要选择一个「拥有」它的组件。** 这也叫作具有[「唯一事实来源」（single source of truth）](https://en.wikipedia.org/wiki/Single_source_of_truth)。这并不意味着所有状态都存在一个地方，而是说对于*每一份*状态，都有一个*特定的*组件持有该信息。不应在多个组件中重复保存共享的状态，而应该*提升*到它们共同的父组件，再*向下传递*给需要它的子组件。

当你开发应用时，它会不断变化。在确定每一份状态应该「存在」在哪里的过程中，常常需要将状态向下移或重新提升。这都是正常的开发过程！

如果想看看在更多组件参与的实际场景中是什么样子，可以阅读[用 React 的方式思考](/zh-doc-react/learn/thinking-in-react/)。

## 小结

- 想要协调两个组件时，将它们的状态移到共同的父组件。
- 然后通过 props 从共同父组件向下传递信息。
- 最后，将事件处理函数向下传递，使子组件能改变父组件的状态。
- 将组件理解为「受控的」（由 props 驱动）或「非受控的」（由状态驱动）会很有帮助。

## 练习

#### 同步输入框 {#synced-inputs}

这两个输入框是独立的。让它们保持同步：编辑其中一个输入框时，另一个输入框应该更新为相同的文本，反过来也一样。

:::details[提示]
你需要将它们的状态提升到父组件中。
:::


```js
import { useState } from 'react';

export default function SyncedInputs() {
  return (
    <>
      <Input label="First input" />
      <Input label="Second input" />
    </>
  );
}

function Input({ label }) {
  const [text, setText] = useState('');

  function handleChange(e) {
    setText(e.target.value);
  }

  return (
    <label>
      {label}
      {' '}
      <input
        value={text}
        onChange={handleChange}
      />
    </label>
  );
}
```

```css
input { margin: 5px; }
label { display: block; }
```

:::info[交互示例]
[前往 React 官方文档运行或编辑示例 ↗](https://react.dev/learn/sharing-state-between-components#synced-inputs)
:::

::::details[参考答案]

将 `text` 状态变量和 `handleChange` 处理函数一起移到父组件中，再将它们作为 props 向下传给两个 `Input` 组件。这样它们就会保持同步。


```js
import { useState } from 'react';

export default function SyncedInputs() {
  const [text, setText] = useState('');

  function handleChange(e) {
    setText(e.target.value);
  }

  return (
    <>
      <Input
        label="First input"
        value={text}
        onChange={handleChange}
      />
      <Input
        label="Second input"
        value={text}
        onChange={handleChange}
      />
    </>
  );
}

function Input({ label, value, onChange }) {
  return (
    <label>
      {label}
      {' '}
      <input
        value={value}
        onChange={onChange}
      />
    </label>
  );
}
```

```css
input { margin: 5px; }
label { display: block; }
```

:::info[交互示例]
[前往 React 官方文档运行或编辑示例 ↗](https://react.dev/learn/sharing-state-between-components#synced-inputs)
:::

::::

#### 筛选列表 {#filtering-a-list}

这个例子中，`SearchBar` 拥有自己的 `query` 状态来控制文本输入框。它的父组件 `FilterableList` 展示了包含一些项目的 `List`，但没有考虑搜索查询词。

使用 `filterItems(foods, query)` 函数根据搜索查询词筛选列表。要验证修改是否正确，请确认在输入框中输入「s」后，列表只剩下「Sushi」「Shish kebab」和「Dim sum」。

注意，`filterItems` 已经实现并导入，你不需要自己编写！

:::details[提示]
需要将 `query` 状态和 `handleChange` 处理函数从 `SearchBar` 移除，并移到 `FilterableList` 中，然后将它们作为 `query` 和 `onChange` props 向下传回 `SearchBar`。
:::


```js
import { useState } from 'react';
import { foods, filterItems } from './data.js';

export default function FilterableList() {
  return (
    <>
      <SearchBar />
      <hr />
      <List items={foods} />
    </>
  );
}

function SearchBar() {
  const [query, setQuery] = useState('');

  function handleChange(e) {
    setQuery(e.target.value);
  }

  return (
    <label>
      Search:{' '}
      <input
        value={query}
        onChange={handleChange}
      />
    </label>
  );
}

function List({ items }) {
  return (
    <table>
      <tbody>
        {items.map(food => (
          <tr key={food.id}>
            <td>{food.name}</td>
            <td>{food.description}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
```

```js src/data.js
export function filterItems(items, query) {
  query = query.toLowerCase();
  return items.filter(item =>
    item.name.split(' ').some(word =>
      word.toLowerCase().startsWith(query)
    )
  );
}

export const foods = [{
  id: 0,
  name: 'Sushi',
  description: 'Sushi is a traditional Japanese dish of prepared vinegared rice'
}, {
  id: 1,
  name: 'Dal',
  description: 'The most common way of preparing dal is in the form of a soup to which onions, tomatoes and various spices may be added'
}, {
  id: 2,
  name: 'Pierogi',
  description: 'Pierogi are filled dumplings made by wrapping unleavened dough around a savoury or sweet filling and cooking in boiling water'
}, {
  id: 3,
  name: 'Shish kebab',
  description: 'Shish kebab is a popular meal of skewered and grilled cubes of meat.'
}, {
  id: 4,
  name: 'Dim sum',
  description: 'Dim sum is a large range of small dishes that Cantonese people traditionally enjoy in restaurants for breakfast and lunch'
}];
```

:::info[交互示例]
[前往 React 官方文档运行或编辑示例 ↗](https://react.dev/learn/sharing-state-between-components#filtering-a-list)
:::

::::details[参考答案]

将 `query` 状态提升到 `FilterableList` 组件。调用 `filterItems(foods, query)` 得到筛选后的列表，再向下传给 `List`。现在，修改查询输入框的内容会反映到列表中：


```js
import { useState } from 'react';
import { foods, filterItems } from './data.js';

export default function FilterableList() {
  const [query, setQuery] = useState('');
  const results = filterItems(foods, query);

  function handleChange(e) {
    setQuery(e.target.value);
  }

  return (
    <>
      <SearchBar
        query={query}
        onChange={handleChange}
      />
      <hr />
      <List items={results} />
    </>
  );
}

function SearchBar({ query, onChange }) {
  return (
    <label>
      Search:{' '}
      <input
        value={query}
        onChange={onChange}
      />
    </label>
  );
}

function List({ items }) {
  return (
    <table>
      <tbody>
        {items.map(food => (
          <tr key={food.id}>
            <td>{food.name}</td>
            <td>{food.description}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
```

```js src/data.js
export function filterItems(items, query) {
  query = query.toLowerCase();
  return items.filter(item =>
    item.name.split(' ').some(word =>
      word.toLowerCase().startsWith(query)
    )
  );
}

export const foods = [{
  id: 0,
  name: 'Sushi',
  description: 'Sushi is a traditional Japanese dish of prepared vinegared rice'
}, {
  id: 1,
  name: 'Dal',
  description: 'The most common way of preparing dal is in the form of a soup to which onions, tomatoes and various spices may be added'
}, {
  id: 2,
  name: 'Pierogi',
  description: 'Pierogi are filled dumplings made by wrapping unleavened dough around a savoury or sweet filling and cooking in boiling water'
}, {
  id: 3,
  name: 'Shish kebab',
  description: 'Shish kebab is a popular meal of skewered and grilled cubes of meat.'
}, {
  id: 4,
  name: 'Dim sum',
  description: 'Dim sum is a large range of small dishes that Cantonese people traditionally enjoy in restaurants for breakfast and lunch'
}];
```

:::info[交互示例]
[前往 React 官方文档运行或编辑示例 ↗](https://react.dev/learn/sharing-state-between-components#filtering-a-list)
:::

::::
