---
title: "用 React 的方式思考"
slug: "learn/thinking-in-react"
original: "https://react.dev/learn/thinking-in-react"
sourceHash: "ea634555260fb5cb45587c6b5392ae8accd56ff6645ea449811ba7ce99c2a273"
---

React 可以改变你看待设计稿以及构建应用的思考方式。使用 React 构建用户界面时，首先要将其拆分成称为*组件*的各个部分。然后，描述每个组件的不同视觉状态。最后，将组件连接起来，让数据在它们之间流动。本教程将引导你了解使用 React 构建一个可搜索的商品数据表时的思考过程。

## 从设计稿开始 {#start-with-the-mockup}

假设你已经有一个 JSON API，以及设计师提供的一份设计稿。

JSON API 返回的数据类似如下：

```json
[
  { category: "Fruits", price: "$1", stocked: true, name: "Apple" },
  { category: "Fruits", price: "$1", stocked: true, name: "Dragonfruit" },
  { category: "Fruits", price: "$2", stocked: false, name: "Passionfruit" },
  { category: "Vegetables", price: "$2", stocked: true, name: "Spinach" },
  { category: "Vegetables", price: "$4", stocked: false, name: "Pumpkin" },
  { category: "Vegetables", price: "$1", stocked: true, name: "Peas" }
]
```

设计稿如下所示：

<img src="/zh-doc-react/images/s_thinking-in-react_ui.png" width="300" style="display: block; margin: 0 auto;" alt="可搜索的商品数据表设计稿" />

在 React 中实现 UI，通常会遵循相同的五个步骤。

## 第一步：将 UI 拆分为组件层级结构 {#step-1-break-the-ui-into-a-component-hierarchy}

首先，在设计稿中的每个组件及其子组件周围画一个方框，并为它们命名。如果你和设计师合作，他们可能已经在设计工具中为这些组件命好名了。不妨问问设计师！

根据你的背景，可以从不同角度思考如何将设计拆分为组件：

* **编程**：使用与判断是否应创建新函数或对象相同的方法。其中一种方法是[关注点分离](https://en.wikipedia.org/wiki/Separation_of_concerns)，即理想情况下，一个组件只关注一件事情。如果它最终不断变大，就应该拆分为更小的子组件。
* **CSS**：思考你会为哪些部分创建类选择器。（不过，组件的粒度通常比类选择器稍粗一些。）
* **设计**：思考你会如何组织设计稿的图层。

如果 JSON 的结构良好，你通常会发现，它自然地映射到 UI 的组件结构。这是因为 UI 和数据模型经常拥有相同的信息架构，也就是相同的形态。将 UI 拆分为多个组件，使每个组件对应数据模型中的一部分。

这个界面包含五个组件：

<img src="/zh-doc-react/images/s_thinking-in-react_ui_outline.png" width="500" style="display: block; margin: 0 auto;" alt="用灰色、蓝色、淡紫色、绿色和黄色轮廓标出五个组件的设计稿" />

1. `FilterableProductTable`（灰色）包含整个应用。
2. `SearchBar`（蓝色）接收用户输入。
3. `ProductTable`（淡紫色）根据用户输入展示并筛选列表。
4. `ProductCategoryRow`（绿色）展示各类别的标题。
5. `ProductRow`（黄色）展示每件商品所在的行。

观察 `ProductTable`（淡紫色），你会发现，包含 "Name" 和 "Price" 标签的表头并不是一个独立组件。这取决于个人偏好，两种处理方式都可以。在这个示例中，表头是 `ProductTable` 的一部分，因为它出现在 `ProductTable` 的列表内部。不过，如果这个表头变得复杂（例如添加了排序），可以将其移到独立的 `ProductTableHeader` 组件中。

既然已经识别出设计稿中的组件，就可以将它们组织成一个层级结构。在设计稿中出现在另一个组件内部的组件，应当成为该层级结构中的子组件：

* `FilterableProductTable`
    * `SearchBar`
    * `ProductTable`
        * `ProductCategoryRow`
        * `ProductRow`

## 第二步：使用 React 构建静态版本 {#step-2-build-a-static-version-in-react}

现在你已经拥有组件层级结构，是时候实现应用了。最直接的方法是先构建一个根据数据模型渲染 UI 的版本，但暂时不添加任何交互！通常，先构建静态版本，再添加交互会更容易。构建静态版本需要输入大量代码却不需要太多思考；添加交互则需要大量思考，却不需要输入太多代码。

要构建根据数据模型渲染的应用静态版本，需要构建能够复用其他组件并通过 [props](/zh-doc-react/learn/passing-props-to-a-component/) 传递数据的[组件](/zh-doc-react/learn/your-first-component/)。Props 是从父组件向子组件传递数据的一种方式。（如果你已经熟悉 [state](/zh-doc-react/learn/state-a-components-memory/) 的概念，在构建此静态版本时完全不要使用 state。State 只用于交互，也就是随时间变化的数据。由于这是应用的静态版本，因此不需要它。）

你既可以“自顶向下”构建，从层级结构中较高层的组件开始（如 `FilterableProductTable`），也可以“自底向上”构建，从较低层的组件入手（如 `ProductRow`）。在较简单的示例中，通常自顶向下更容易；在较大的项目中，自底向上更容易。

```jsx src/App.js
function ProductCategoryRow({ category }) {
  return (
    <tr>
      <th colSpan="2">
        {category}
      </th>
    </tr>
  );
}

function ProductRow({ product }) {
  const name = product.stocked ? product.name :
    <span style={{ color: 'red' }}>
      {product.name}
    </span>;

  return (
    <tr>
      <td>{name}</td>
      <td>{product.price}</td>
    </tr>
  );
}

function ProductTable({ products }) {
  const rows = [];
  let lastCategory = null;

  products.forEach((product) => {
    if (product.category !== lastCategory) {
      rows.push(
        <ProductCategoryRow
          category={product.category}
          key={product.category} />
      );
    }
    rows.push(
      <ProductRow
        product={product}
        key={product.name} />
    );
    lastCategory = product.category;
  });

  return (
    <table>
      <thead>
        <tr>
          <th>Name</th>
          <th>Price</th>
        </tr>
      </thead>
      <tbody>{rows}</tbody>
    </table>
  );
}

function SearchBar() {
  return (
    <form>
      <input type="text" placeholder="Search..." />
      <label>
        <input type="checkbox" />
        {' '}
        Only show products in stock
      </label>
    </form>
  );
}

function FilterableProductTable({ products }) {
  return (
    <div>
      <SearchBar />
      <ProductTable products={products} />
    </div>
  );
}

const PRODUCTS = [
  {category: "Fruits", price: "$1", stocked: true, name: "Apple"},
  {category: "Fruits", price: "$1", stocked: true, name: "Dragonfruit"},
  {category: "Fruits", price: "$2", stocked: false, name: "Passionfruit"},
  {category: "Vegetables", price: "$2", stocked: true, name: "Spinach"},
  {category: "Vegetables", price: "$4", stocked: false, name: "Pumpkin"},
  {category: "Vegetables", price: "$1", stocked: true, name: "Peas"}
];

export default function App() {
  return <FilterableProductTable products={PRODUCTS} />;
}
```

```css
body {
  padding: 5px
}
label {
  display: block;
  margin-top: 5px;
  margin-bottom: 5px;
}
th {
  padding-top: 10px;
}
td {
  padding: 2px;
  padding-right: 40px;
}
```

:::info[交互示例]
[在 React 官方原文章节中运行、编辑静态版本](https://react.dev/learn/thinking-in-react#step-2-build-a-static-version-in-react)。
:::

（如果这些代码让你觉得有点难，不妨先阅读[快速上手](/zh-doc-react/learn/)！）

构建好组件后，你将拥有一组渲染数据模型的可复用组件。因为这是静态应用，组件只会返回 JSX。层级结构最顶层的组件（`FilterableProductTable`）会将数据模型作为一个 prop 接收。这称为*单向数据流*，因为数据从顶层组件向下流向组件树底部的组件。

:::warning[陷阱]
此时你不应该使用任何 state 值。那是下一步要做的事！
:::

## 第三步：找出最小且完整的 UI 状态表示 {#step-3-find-the-minimal-but-complete-representation-of-ui-state}

为了使 UI 具有交互性，需要允许用户修改底层数据模型。你将使用 *state* 来做到这一点。

将 state 理解为应用需要记住的、会发生变化的数据的最小集合。组织 state 时最重要的原则是遵守 [DRY（Don't Repeat Yourself，不要重复自己）](https://en.wikipedia.org/wiki/Don%27t_repeat_yourself)。找出应用所需状态的绝对最小表示，并按需计算其他一切。例如，如果正在构建购物清单，可以把购物项作为数组存储在 state 中。如果还希望显示清单中的项数，不要再将项数作为另一个 state 值存储，而应读取数组的长度。

现在，思考一下这个示例应用中的所有数据：

1. 原始商品列表
2. 用户输入的搜索文本
3. 复选框的值
4. 筛选后的商品列表

其中哪些是 state 呢？先找出不是 state 的数据：

* 它是否随时间**保持不变**？如果是，就不是 state。
* 它是否**通过 props 从父组件传入**？如果是，就不是 state。
* 你是否**可以根据组件现有的 state 或 props 计算出它**？如果可以，它就*肯定*不是 state！

剩下的很可能就是 state。

我们再逐项分析：

1. 原始商品列表**通过 props 传入，所以它不是 state。**
2. 搜索文本似乎是 state，因为它随时间变化，并且无法根据其他数据计算出来。
3. 复选框的值似乎是 state，因为它随时间变化，并且无法根据其他数据计算出来。
4. 筛选后的商品列表**不是 state，因为它可以计算出来**：取得原始商品列表，按照搜索文本和复选框的值进行筛选即可。

这意味着，只有搜索文本与复选框的值是 state！做得好！

:::details[深入了解]

#### Props 与 State 的区别 {#props-vs-state}

React 中有两种“模型”数据：props 和 state。这两者差异很大：

* [**Props** 就像传入函数的实参](/zh-doc-react/learn/passing-props-to-a-component/)。它们让父组件可以向子组件传递数据，并自定义其外观。例如，`Form` 可以向 `Button` 传递一个 `color` prop。
* [**State** 就像组件的记忆](/zh-doc-react/learn/state-a-components-memory/)。它让组件可以追踪某些信息并响应交互来修改这些信息。例如，`Button` 可能会记录 `isHovered` state。

Props 与 state 不同，但它们协同工作。父组件通常会在 state 中保存某些信息（以便能够修改它们），并将这些信息作为 props *向下传递*给子组件。如果第一次阅读时仍然觉得它们的区别有点模糊，也没有关系。需要经过一些实践，才能真正理解这一点。
:::

## 第四步：确定 state 应该放在哪里 {#step-4-identify-where-your-state-should-live}

找出应用的最小 state 数据后，需要确定哪个组件负责改变这些 state，也就是*拥有*它们的组件。记住：React 使用单向数据流，将数据沿组件层级结构从父组件向下传递给子组件。哪个组件应该拥有哪部分 state，可能不容易立刻看出来。如果你刚接触这个概念，这可能有些挑战；不过依照下面的步骤，就可以确定它们的位置！

对于应用中的每一份 state：

1. 找出基于该 state 渲染某些内容的*所有*组件。
2. 找到它们最近的共同父组件，也就是层级结构中位于所有这些组件之上的一个组件。
3. 决定 state 应放在哪里：
    1. 通常，可以直接将 state 放入它们的共同父组件。
    2. 也可以将 state 放入共同父组件上方的某个组件。
    3. 如果找不到适合拥有该 state 的组件，就专门创建一个用于保存 state 的新组件，并将它添加到层级结构中共同父组件上方的某个位置。

在上一步中，已经找出这个应用中的两份 state：搜索输入文本与复选框的值。在这个示例中，它们始终一起出现，因此适合放在同一个地方。

现在，我们依照上述策略进行分析：

1. **识别使用 state 的组件：**
    * `ProductTable` 需要根据这些 state（搜索文本和复选框的值）筛选商品列表。
    * `SearchBar` 需要展示这些 state（搜索文本和复选框的值）。
2. **寻找它们的共同父组件：** 这两个组件最近的共同父组件是 `FilterableProductTable`。
3. **决定 state 的位置：** 我们将筛选文本与复选框的选中状态值保存在 `FilterableProductTable` 中。

因此，这些 state 值将保存在 `FilterableProductTable` 中。

使用 [`useState()` Hook](/zh-doc-react/reference/react/useState/) 将 state 添加到组件中。Hook 是特殊的函数，可以让你“接入” React。在 `FilterableProductTable` 的顶部添加两个状态变量，并指定它们的初始状态：

```js
function FilterableProductTable({ products }) {
  const [filterText, setFilterText] = useState('');
  const [inStockOnly, setInStockOnly] = useState(false);
```

然后，将 `filterText` 和 `inStockOnly` 作为 props 传递给 `ProductTable` 与 `SearchBar`：

```js
<div>
  <SearchBar
    filterText={filterText}
    inStockOnly={inStockOnly} />
  <ProductTable
    products={products}
    filterText={filterText}
    inStockOnly={inStockOnly} />
</div>
```

你已经可以初步观察应用的运行方式。在下面的沙盒代码中，将 `filterText` 的初始值从 `useState('')` 改为 `useState('fruit')`。你会看到搜索输入框中的文本与表格同时更新：

```jsx src/App.js
import { useState } from 'react';

function FilterableProductTable({ products }) {
  const [filterText, setFilterText] = useState('');
  const [inStockOnly, setInStockOnly] = useState(false);

  return (
    <div>
      <SearchBar
        filterText={filterText}
        inStockOnly={inStockOnly} />
      <ProductTable
        products={products}
        filterText={filterText}
        inStockOnly={inStockOnly} />
    </div>
  );
}

function ProductCategoryRow({ category }) {
  return (
    <tr>
      <th colSpan="2">
        {category}
      </th>
    </tr>
  );
}

function ProductRow({ product }) {
  const name = product.stocked ? product.name :
    <span style={{ color: 'red' }}>
      {product.name}
    </span>;

  return (
    <tr>
      <td>{name}</td>
      <td>{product.price}</td>
    </tr>
  );
}

function ProductTable({ products, filterText, inStockOnly }) {
  const rows = [];
  let lastCategory = null;

  products.forEach((product) => {
    if (
      product.name.toLowerCase().indexOf(
        filterText.toLowerCase()
      ) === -1
    ) {
      return;
    }
    if (inStockOnly && !product.stocked) {
      return;
    }
    if (product.category !== lastCategory) {
      rows.push(
        <ProductCategoryRow
          category={product.category}
          key={product.category} />
      );
    }
    rows.push(
      <ProductRow
        product={product}
        key={product.name} />
    );
    lastCategory = product.category;
  });

  return (
    <table>
      <thead>
        <tr>
          <th>Name</th>
          <th>Price</th>
        </tr>
      </thead>
      <tbody>{rows}</tbody>
    </table>
  );
}

function SearchBar({ filterText, inStockOnly }) {
  return (
    <form>
      <input
        type="text"
        value={filterText}
        placeholder="Search..."/>
      <label>
        <input
          type="checkbox"
          checked={inStockOnly} />
        {' '}
        Only show products in stock
      </label>
    </form>
  );
}

const PRODUCTS = [
  {category: "Fruits", price: "$1", stocked: true, name: "Apple"},
  {category: "Fruits", price: "$1", stocked: true, name: "Dragonfruit"},
  {category: "Fruits", price: "$2", stocked: false, name: "Passionfruit"},
  {category: "Vegetables", price: "$2", stocked: true, name: "Spinach"},
  {category: "Vegetables", price: "$4", stocked: false, name: "Pumpkin"},
  {category: "Vegetables", price: "$1", stocked: true, name: "Peas"}
];

export default function App() {
  return <FilterableProductTable products={PRODUCTS} />;
}
```

```css
body {
  padding: 5px
}
label {
  display: block;
  margin-top: 5px;
  margin-bottom: 5px;
}
th {
  padding-top: 5px;
}
td {
  padding: 2px;
}
```

:::info[交互示例]
[在 React 官方原文章节中运行、编辑包含 state 的应用](https://react.dev/learn/thinking-in-react#step-4-identify-where-your-state-should-live)。
:::

注意，目前还无法编辑表单。上面的沙盒中有一条控制台错误解释了原因：

:::danger[控制台错误]
You provided a `value` prop to a form field without an `onChange` handler. This will render a read-only field.

你向表单字段提供了 `value` prop，却没有提供 `onChange` 处理函数。这会渲染一个只读字段。
:::

在上面的沙盒中，`ProductTable` 和 `SearchBar` 读取 `filterText`、`inStockOnly` props 来渲染表格、输入框与复选框。例如，下面是 `SearchBar` 填充输入框值的方式：

```js {1,6}
function SearchBar({ filterText, inStockOnly }) {
  return (
    <form>
      <input
        type="text"
        value={filterText}
        placeholder="Search..."/>
```

不过，你尚未添加响应用户输入等操作的任何代码。这就是最后一步的内容。

## 第五步：添加反向数据流 {#step-5-add-inverse-data-flow}

现在，应用通过沿层级结构向下流动的 props 和 state 正确地渲染了。但是，要根据用户输入修改 state，需要支持数据向另一个方向流动：层级结构深处的表单组件需要更新 `FilterableProductTable` 中的 state。

React 让这种数据流变得显式，不过相比双向数据绑定，它需要多写一点代码。如果你尝试在上面的示例中输入文本或选中复选框，会看到 React 忽略了你的输入。这是有意设计的。编写 `<input value={filterText} />` 就是将 `input` 的 `value` prop 设置为始终等于从 `FilterableProductTable` 传入的 `filterText` state。由于从未设置 `filterText` state，输入框也就永远不会发生变化。

你希望每当用户改变表单输入时，state 就随之更新以反映这些变化。State 由 `FilterableProductTable` 拥有，因此只有它可以调用 `setFilterText` 和 `setInStockOnly`。要让 `SearchBar` 更新 `FilterableProductTable` 的 state，需要将这些函数向下传给 `SearchBar`：

```js {2,3,10,11}
function FilterableProductTable({ products }) {
  const [filterText, setFilterText] = useState('');
  const [inStockOnly, setInStockOnly] = useState(false);

  return (
    <div>
      <SearchBar
        filterText={filterText}
        inStockOnly={inStockOnly}
        onFilterTextChange={setFilterText}
        onInStockOnlyChange={setInStockOnly} />
```

在 `SearchBar` 中添加 `onChange` 事件处理函数，并在其中设置父组件的 state：

```js {4,5,13,19}
function SearchBar({
  filterText,
  inStockOnly,
  onFilterTextChange,
  onInStockOnlyChange
}) {
  return (
    <form>
      <input
        type="text"
        value={filterText}
        placeholder="Search..."
        onChange={(e) => onFilterTextChange(e.target.value)}
      />
      <label>
        <input
          type="checkbox"
          checked={inStockOnly}
          onChange={(e) => onInStockOnlyChange(e.target.checked)}
```

现在应用可以完整运行了！

```jsx src/App.js
import { useState } from 'react';

function FilterableProductTable({ products }) {
  const [filterText, setFilterText] = useState('');
  const [inStockOnly, setInStockOnly] = useState(false);

  return (
    <div>
      <SearchBar
        filterText={filterText}
        inStockOnly={inStockOnly}
        onFilterTextChange={setFilterText}
        onInStockOnlyChange={setInStockOnly} />
      <ProductTable
        products={products}
        filterText={filterText}
        inStockOnly={inStockOnly} />
    </div>
  );
}

function ProductCategoryRow({ category }) {
  return (
    <tr>
      <th colSpan="2">
        {category}
      </th>
    </tr>
  );
}

function ProductRow({ product }) {
  const name = product.stocked ? product.name :
    <span style={{ color: 'red' }}>
      {product.name}
    </span>;

  return (
    <tr>
      <td>{name}</td>
      <td>{product.price}</td>
    </tr>
  );
}

function ProductTable({ products, filterText, inStockOnly }) {
  const rows = [];
  let lastCategory = null;

  products.forEach((product) => {
    if (
      product.name.toLowerCase().indexOf(
        filterText.toLowerCase()
      ) === -1
    ) {
      return;
    }
    if (inStockOnly && !product.stocked) {
      return;
    }
    if (product.category !== lastCategory) {
      rows.push(
        <ProductCategoryRow
          category={product.category}
          key={product.category} />
      );
    }
    rows.push(
      <ProductRow
        product={product}
        key={product.name} />
    );
    lastCategory = product.category;
  });

  return (
    <table>
      <thead>
        <tr>
          <th>Name</th>
          <th>Price</th>
        </tr>
      </thead>
      <tbody>{rows}</tbody>
    </table>
  );
}

function SearchBar({
  filterText,
  inStockOnly,
  onFilterTextChange,
  onInStockOnlyChange
}) {
  return (
    <form>
      <input
        type="text"
        value={filterText} placeholder="Search..."
        onChange={(e) => onFilterTextChange(e.target.value)} />
      <label>
        <input
          type="checkbox"
          checked={inStockOnly}
          onChange={(e) => onInStockOnlyChange(e.target.checked)} />
        {' '}
        Only show products in stock
      </label>
    </form>
  );
}

const PRODUCTS = [
  {category: "Fruits", price: "$1", stocked: true, name: "Apple"},
  {category: "Fruits", price: "$1", stocked: true, name: "Dragonfruit"},
  {category: "Fruits", price: "$2", stocked: false, name: "Passionfruit"},
  {category: "Vegetables", price: "$2", stocked: true, name: "Spinach"},
  {category: "Vegetables", price: "$4", stocked: false, name: "Pumpkin"},
  {category: "Vegetables", price: "$1", stocked: true, name: "Peas"}
];

export default function App() {
  return <FilterableProductTable products={PRODUCTS} />;
}
```

```css
body {
  padding: 5px
}
label {
  display: block;
  margin-top: 5px;
  margin-bottom: 5px;
}
th {
  padding: 4px;
}
td {
  padding: 2px;
}
```

:::info[交互示例]
[在 React 官方原文章节中运行、编辑最终可交互的应用](https://react.dev/learn/thinking-in-react#step-5-add-inverse-data-flow)。
:::

你可以在[添加交互](/zh-doc-react/learn/adding-interactivity/)章节中全面学习事件处理与 state 更新。

## 接下来学习什么？ {#where-to-go-from-here}

以上是关于如何思考使用 React 构建组件和应用的简要介绍。你现在可以[启动一个 React 项目](/zh-doc-react/learn/installation/)，或[深入学习本教程使用的所有语法](/zh-doc-react/learn/describing-the-ui/)。
