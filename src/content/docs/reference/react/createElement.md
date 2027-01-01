---
title: "createElement"
slug: "reference/react/createElement"
original: "https://react.dev/reference/react/createElement"
sourceHash: "3f26b74e2906614d57be3a91a824afa3d9973801c4ad9efb27c5ab84c580f06a"
---

<span id="react-createelement-title"></span>

`createElement` 用于创建 React 元素。它可以作为编写 [JSX](/zh-doc-react/learn/writing-markup-with-jsx/) 的替代方案。

```js
const element = createElement(type, props, ...children)
```

## 参考 {#reference}

### `createElement(type, props, ...children)` {#createelement}

调用 `createElement`，根据给定的 `type`、`props` 和 `children` 创建 React 元素。

```js
import { createElement } from 'react';

function Greeting({ name }) {
  return createElement(
    'h1',
    { className: 'greeting' },
    'Hello'
  );
}
```

[请参阅下面的更多示例。](#usage)

#### 参数 {#parameters}

* `type`：`type` 参数必须是有效的 React 组件类型。例如，可以是标签名字符串（如 `'div'` 或 `'span'`），也可以是 React 组件（函数、类，或者像 [`Fragment`](/zh-doc-react/reference/react/Fragment/) 这样的特殊组件）。
* `props`：`props` 参数必须是对象或 `null`。传入 `null` 时，它会被视为空对象。React 会创建一个元素，其 props 与传入的 `props` 相匹配。注意，`props` 对象中的 `ref` 和 `key` 是特殊属性，返回的 `element` 中**无法**通过 `element.props.ref` 和 `element.props.key` 访问它们，而应通过 `element.ref` 和 `element.key` 访问。
* **可选** `...children`：零个或多个子节点。它们可以是任何 React 节点，包括 React 元素、字符串、数字、[Portal](/zh-doc-react/reference/react-dom/createPortal/)、空节点（`null`、`undefined`、`true` 和 `false`），以及 React 节点数组。

#### 返回值 {#returns}

`createElement` 返回一个 React 元素对象，包含以下属性：

* `type`：传入的 `type`。
* `props`：传入的 `props`，但不包括 `ref` 和 `key`。
* `ref`：传入的 `ref`。未提供时为 `null`。
* `key`：传入的 `key`，强制转换为字符串。未提供时为 `null`。

通常，你会从组件中返回该元素，或将它作为另一个元素的子元素。虽然可以读取元素的属性，但元素创建后，最好将其视为不透明对象，仅用于渲染。

#### 注意事项 {#caveats}

* 必须**将 React 元素及其 props 视为[不可变的](https://en.wikipedia.org/wiki/Immutable_object)**，创建后绝不能修改其内容。开发环境中，React 会对返回的元素及其 `props` 属性进行浅层[冻结](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/freeze)，以强制遵循这一约束。
* 使用 JSX 时，**必须使用大写字母开头的标签来渲染自定义组件。** 换句话说，`<Something />` 等价于 `createElement(Something)`，而小写的 `<something />` 则等价于 `createElement('something')`（注意这里是字符串，所以会被视为内置 HTML 标签）。
* 只有在所有子节点均为静态已知的情况下，才应**将子节点作为多个参数传给 `createElement`**，例如 `createElement('h1', {}, child1, child2, child3)`。如果子节点是动态的，应将整个数组作为第三个参数传入：`createElement('ul', {}, listItems)`。这样 React 才能针对任何动态列表[发出缺少 `key` 的警告](/zh-doc-react/learn/rendering-lists/#keeping-list-items-in-order-with-key)。静态列表不会重新排序，因此不需要这样做。

## 用法 {#usage}

### 不使用 JSX 创建元素 {#creating-an-element-without-jsx}

如果你不喜欢 [JSX](/zh-doc-react/learn/writing-markup-with-jsx/)，或者项目无法使用它，可以改用 `createElement`。

要在不使用 JSX 的情况下创建元素，调用 `createElement` 并传入 type（步骤 1）、props（步骤 2）和 children（步骤 3）：

```js [[1, 5, "'h1'"], [2, 6, "{ className: 'greeting' }"], [3, 7, "'Hello ',"], [3, 8, "createElement('i', null, name),"], [3, 9, "'. Welcome!'"]]
import { createElement } from 'react';

function Greeting({ name }) {
  return createElement(
    'h1',
    { className: 'greeting' },
    'Hello ',
    createElement('i', null, name),
    '. Welcome!'
  );
}
```

children（步骤 3）是可选的，你可以按需传入任意数量（上例有三个子节点）。这段代码会显示一个包含问候语的 `<h1>` 标题。作为对比，下面是用 JSX 重写的同一个示例：

```js [[1, 3, "h1"], [2, 3, "className=\\"greeting\\""], [3, 4, "Hello <i>{name}</i>. Welcome!"], [1, 5, "h1"]]
function Greeting({ name }) {
  return (
    <h1 className="greeting">
      Hello <i>{name}</i>. Welcome!
    </h1>
  );
}
```

要渲染自己的 React 组件，请将 `Greeting` 这样的函数作为 type（步骤 1）传入，而不是像 `'h1'` 这样的字符串：

```js [[1, 2, "Greeting"], [2, 2, "{ name: 'Taylor' }"]]
export default function App() {
  return createElement(Greeting, { name: 'Taylor' });
}
```

使用 JSX 时，写法如下：

```js [[1, 2, "Greeting"], [2, 2, "name=\\"Taylor\\""]]
export default function App() {
  return <Greeting name="Taylor" />;
}
```

下面是使用 `createElement` 编写的完整示例：

```js
import { createElement } from 'react';

function Greeting({ name }) {
  return createElement(
    'h1',
    { className: 'greeting' },
    'Hello ',
    createElement('i', null, name),
    '. Welcome!'
  );
}

export default function App() {
  return createElement(
    Greeting,
    { name: 'Taylor' }
  );
}
```

```css
.greeting {
  color: darkgreen;
  font-family: Georgia;
}
```

:::info[交互示例]
[在 React 官方原文章节中运行、编辑此 createElement 示例](https://react.dev/reference/react/createElement#creating-an-element-without-jsx)。
:::

下面是使用 JSX 编写的同一个示例：

```js
function Greeting({ name }) {
  return (
    <h1 className="greeting">
      Hello <i>{name}</i>. Welcome!
    </h1>
  );
}

export default function App() {
  return <Greeting name="Taylor" />;
}
```

```css
.greeting {
  color: darkgreen;
  font-family: Georgia;
}
```

:::info[交互示例]
[在 React 官方原文章节中运行、编辑此 JSX 示例](https://react.dev/reference/react/createElement#creating-an-element-without-jsx)。
:::

这两种编码风格都可以，你可以在自己的项目中选择更喜欢的一种。相较于 `createElement`，JSX 的主要优势在于更容易看出哪个结束标签对应哪个开始标签。

:::details[深入了解]

#### React 元素究竟是什么？ {#what-is-a-react-element-exactly}

元素是对用户界面某一部分的轻量描述。例如，`<Greeting name="Taylor" />` 和 `createElement(Greeting, { name: 'Taylor' })` 都会生成如下对象：

```js
// Slightly simplified
{
  type: Greeting,
  props: {
    name: 'Taylor'
  },
  key: null,
  ref: null,
}
```

**注意，创建这个对象不会渲染 `Greeting` 组件，也不会创建任何 DOM 元素。**

React 元素更像是一种描述，即指示 React 稍后渲染 `Greeting` 组件。当你从 `App` 组件返回这个对象时，就是在告知 React 下一步该做什么。

创建元素的成本极低，因此没有必要设法优化或避免创建它们。
:::
