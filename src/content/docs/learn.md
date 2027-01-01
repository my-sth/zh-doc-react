---
title: "快速上手"
slug: "learn"
original: "https://react.dev/learn"
sourceHash: "3665e1762ae53254292239d9df89537144e3ca8dd1ff557f2882b19844362a74"
---

欢迎阅读 React 文档！这一页将带你认识日常开发中约 80% 的 React 核心概念。

:::tip[你将学到]
- 如何创建组件并将组件嵌套组合
- 如何编写标记和添加样式
- 如何展示数据
- 如何进行条件渲染和列表渲染
- 如何响应事件并更新界面
- 如何在组件之间共享数据
:::

## 创建和嵌套组件 {#components}

React 应用由*组件（component）*构成。组件是用户界面（UI）中具有独立逻辑和外观的一部分。它可以小到一个按钮，也可以大到一整张页面。

React 组件就是返回标记结构的 JavaScript 函数：

```js
function MyButton() {
  return (
    <button>I'm a button</button>
  );
}
```

定义了 `MyButton` 之后，就可以把它嵌套到另一个组件中：

```js {5}
export default function MyApp() {
  return (
    <div>
      <h1>Welcome to my app</h1>
      <MyButton />
    </div>
  );
}
```

注意，`<MyButton />` 以大写字母开头，这是识别 React 组件的标志。React 组件名必须以大写字母开头，而 HTML 标签使用小写字母。

看看运行效果：

```js
function MyButton() {
  return (
    <button>
      I'm a button
    </button>
  );
}

export default function MyApp() {
  return (
    <div>
      <h1>Welcome to my app</h1>
      <MyButton />
    </div>
  );
}
```

:::info[交互示例]
[前往 React 官方文档运行示例 ↗](https://react.dev/learn#components)
:::

`export default` 关键字指定了该文件的默认导出，即这里的主组件。如果你对其中某些 JavaScript 语法还不熟悉，可以查阅 [MDN](https://developer.mozilla.org/en-US/docs/web/javascript/reference/statements/export) 和 [javascript.info](https://javascript.info/import-export)。

## 使用 JSX 编写标记 {#writing-markup-with-jsx}

刚才的标记语法叫作 *JSX*。它不是必需的，但由于使用起来很方便，大多数 React 项目都会使用。我们推荐的[本地开发工具](/zh-doc-react/learn/installation/)都原生支持 JSX。

JSX 比 HTML 更严格。像 `<br />` 这样的标签也必须闭合。组件也不能直接返回多个并列的 JSX 标签，必须用一个共同的父元素包裹，例如 `<div>...</div>`，也可以使用不产生额外 DOM 元素的空标签包装器 `<>...</>`：

```js {3,6}
function AboutPage() {
  return (
    <>
      <h1>About</h1>
      <p>Hello there.<br />How do you do?</p>
    </>
  );
}
```

如果有大量 HTML 需要迁移为 JSX，可以使用[在线转换器](https://transform.tools/html-to-jsx)。

## 添加样式 {#adding-styles}

在 React 中，通过 `className` 指定 CSS 类名。它与 HTML 中的 [`class`](https://developer.mozilla.org/en-US/docs/Web/HTML/Global_attributes/class) 属性作用相同：

```js
<img className="avatar" />
```

然后在单独的 CSS 文件中编写样式规则：

```css
/* In your CSS */
.avatar {
  border-radius: 50%;
}
```

React 并不规定如何引入 CSS 文件。最简单的情况下，可以在 HTML 中添加 [`<link>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/link) 标签。如果使用构建工具或框架，则需要查阅相应文档，了解该如何在项目里添加 CSS 文件。

## 展示数据 {#displaying-data}

JSX 可以让我们在 JavaScript 中编写标记结构。借助大括号，又可以从标记中回到 JavaScript 表达式，从而嵌入代码中的变量，将数据展示给用户。例如，下面的代码会显示 `user.name`：

```js {3}
return (
  <h1>
    {user.name}
  </h1>
);
```

在 JSX 的属性值中同样可以嵌入 JavaScript 表达式，但此时必须使用大括号而不是引号。例如，`className="avatar"` 会把字符串 `"avatar"` 作为 CSS 类名；而 `src={user.imageUrl}` 会读取 JavaScript 变量 `user.imageUrl` 的值，再将该值传给 `src` 属性：

```js {3,4}
return (
  <img
    className="avatar"
    src={user.imageUrl}
  />
);
```

JSX 的大括号内部还可以编写更复杂的表达式，例如[字符串拼接](https://javascript.info/operators#string-concatenation-with-binary)：

```js
const user = {
  name: 'Hedy Lamarr',
  imageUrl: 'https://react.dev/images/docs/scientists/yXOvdOSs.jpg',
  imageSize: 90,
};

export default function Profile() {
  return (
    <>
      <h1>{user.name}</h1>
      <img
        className="avatar"
        src={user.imageUrl}
        alt={'Photo of ' + user.name}
        style={{
          width: user.imageSize,
          height: user.imageSize
        }}
      />
    </>
  );
}
```

```css
.avatar {
  border-radius: 50%;
}

.large {
  border: 4px solid gold;
}
```

:::info[交互示例]
[前往 React 官方文档运行示例 ↗](https://react.dev/learn#displaying-data)
:::

上面的 `style={{}}` 并不是什么特殊语法，而是在 `style={ }` 这对 JSX 大括号内部放入了一个普通的 JavaScript 对象 `{}`。当样式取决于 JavaScript 变量时，就可以使用 `style` 属性。

## 条件渲染 {#conditional-rendering}

React 没有专门用于条件判断的语法。你可以直接使用平时编写 JavaScript 代码时的做法。例如，使用 [`if`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/if...else) 语句来决定渲染哪段 JSX：

```js
let content;
if (isLoggedIn) {
  content = <AdminPanel />;
} else {
  content = <LoginForm />;
}
return (
  <div>
    {content}
  </div>
);
```

如果想让代码更紧凑，可以使用[条件运算符 `?`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Conditional_Operator)。与 `if` 语句不同，它是表达式，因此可以直接写在 JSX 内部：

```js
<div>
  {isLoggedIn ? (
    <AdminPanel />
  ) : (
    <LoginForm />
  )}
</div>
```

如果不需要 `else` 分支，还可以采用更简洁的[逻辑与 `&&` 写法](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Logical_AND#short-circuit_evaluation)：

```js
<div>
  {isLoggedIn && <AdminPanel />}
</div>
```

这些方法同样适用于按条件指定属性。如果还不熟悉其中某些 JavaScript 语法，可以先统一使用 `if...else`。

## 列表渲染 {#rendering-lists}

渲染一组组件通常需要借助 JavaScript 的 [`for` 循环](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/for)或[数组的 `map()` 方法](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/map)。

假设有一个商品数组：

```js
const products = [
  { title: 'Cabbage', id: 1 },
  { title: 'Garlic', id: 2 },
  { title: 'Apple', id: 3 },
];
```

在组件中，可以使用 `map()` 将商品数组转换成由 `<li>` 元素组成的数组：

```js
const listItems = products.map(product =>
  <li key={product.id}>
    {product.title}
  </li>
);

return (
  <ul>{listItems}</ul>
);
```

注意每个 `<li>` 都带有一个 `key` 属性。列表中的每一项都应当有一个字符串或数字作为标识，使 React 能在同级元素中唯一识别这一项。通常应从数据本身获取 key，例如数据库中的 ID。随后插入、删除或重新排列列表项时，React 会依据这些 key 判断哪些项发生了变化。

```js
const products = [
  { title: 'Cabbage', isFruit: false, id: 1 },
  { title: 'Garlic', isFruit: false, id: 2 },
  { title: 'Apple', isFruit: true, id: 3 },
];

export default function ShoppingList() {
  const listItems = products.map(product =>
    <li
      key={product.id}
      style={{
        color: product.isFruit ? 'magenta' : 'darkgreen'
      }}
    >
      {product.title}
    </li>
  );

  return (
    <ul>{listItems}</ul>
  );
}
```

:::info[交互示例]
[前往 React 官方文档运行示例 ↗](https://react.dev/learn#rendering-lists)
:::

## 响应事件 {#responding-to-events}

在组件内部定义*事件处理函数（event handler）*，就可以响应用户操作：

```js {2-4,7}
function MyButton() {
  function handleClick() {
    alert('You clicked me!');
  }

  return (
    <button onClick={handleClick}>
      Click me
    </button>
  );
}
```

注意 `onClick={handleClick}` 末尾没有括号！不要直接*调用*事件处理函数，只需要将这个函数传递给 `onClick`。用户点击按钮时，React 才会调用它。

## 更新界面 {#updating-the-screen}

有时，你希望组件能够“记住”某些信息并把它展示出来。例如，记录一个按钮被点击过多少次。要做到这一点，需要为组件添加*状态（state）*。

首先，从 React 导入 [`useState`](/zh-doc-react/reference/react/useState/)：

```js
import { useState } from 'react';
```

然后在组件中声明一个*状态变量*：

```js
function MyButton() {
  const [count, setCount] = useState(0);
  // ...
```

调用 `useState` 会得到两样东西：当前状态 `count`，以及用于更新它的函数 `setCount`。名称可以任意指定，不过通常遵循 `[something, setSomething]` 的命名惯例。

按钮首次显示时，`count` 为 `0`，因为你把 `0` 作为初始值传给了 `useState()`。如果要更新状态，就调用 `setCount()` 并传入新值。点击下面的按钮会让计数器加一：

```js {5}
function MyButton() {
  const [count, setCount] = useState(0);

  function handleClick() {
    setCount(count + 1);
  }

  return (
    <button onClick={handleClick}>
      Clicked {count} times
    </button>
  );
}
```

调用 `setCount` 会告诉 React 需要再次调用你的组件函数，这个过程称为*重新渲染（re-render）*。这一次 `count` 是 `1`，下一次是 `2`，以此类推。

如果多次渲染同一个组件，每个组件实例都会拥有各自的状态。试着分别点击两个按钮：

```js
import { useState } from 'react';

export default function MyApp() {
  return (
    <div>
      <h1>Counters that update separately</h1>
      <MyButton />
      <MyButton />
    </div>
  );
}

function MyButton() {
  const [count, setCount] = useState(0);

  function handleClick() {
    setCount(count + 1);
  }

  return (
    <button onClick={handleClick}>
      Clicked {count} times
    </button>
  );
}
```

```css
button {
  display: block;
  margin-bottom: 5px;
}
```

:::info[交互示例]
[前往 React 官方文档运行示例 ↗](https://react.dev/learn#updating-the-screen)
:::

可以看到，每个按钮都独立“记住”自己的 `count` 状态，不会影响另一个按钮。

## 使用 Hook {#using-hooks}

以 `use` 开头的函数叫作 *Hook*。`useState` 是 React 提供的一个内置 Hook，你还可以在 [API 参考](/zh-doc-react/reference/react/) 中找到其他内置 Hook。此外，可以组合已有 Hook，编写自己的 Hook。

与普通函数相比，Hook 的调用位置有更严格的限制：只能在组件或其他 Hook 的*顶层*调用。如果想在条件判断或循环中使用 `useState`，应该提取一个新的组件，再在这个组件的顶层调用它。

## 在组件之间共享数据 {#sharing-data-between-components}

在上一个例子中，每个 `MyButton` 都拥有独立的 `count`。点击其中一个按钮时，只有被点击的按钮的 `count` 会改变：

<div class="react-diagram-group">
  <figure class="react-doc-diagram">
    <img class="react-diagram-light" src="/zh-doc-react/images/sharing_data_child.png" alt="MyApp 下有两个 MyButton，各自的 count 均为 0。" loading="lazy" />
    <img class="react-diagram-dark" src="/zh-doc-react/images/sharing_data_child.dark.png" alt="MyApp 下有两个 MyButton，各自的 count 均为 0。" loading="lazy" />
    <figcaption>初始时，每个 MyButton 的 count 状态都是 0。</figcaption>
  </figure>
  <figure class="react-doc-diagram">
    <img class="react-diagram-light" src="/zh-doc-react/images/sharing_data_child_clicked.png" alt="点击第一个 MyButton 后，它的 count 为 1，另一个仍为 0。" loading="lazy" />
    <img class="react-diagram-dark" src="/zh-doc-react/images/sharing_data_child_clicked.dark.png" alt="点击第一个 MyButton 后，它的 count 为 1，另一个仍为 0。" loading="lazy" />
    <figcaption>第一个 MyButton 将自己的 count 更新为 1。</figcaption>
  </figure>
</div>

不过，实际开发中经常需要让组件*共享数据，并且始终同步更新*。

要让两个 `MyButton` 都显示相同的 `count` 并一起更新，就需要把状态从各自的按钮组件中“向上移动”，放到离它们最近、同时包含它们的共同组件中。

在这个例子中，共同组件是 `MyApp`：

<div class="react-diagram-group">
  <figure class="react-doc-diagram">
    <img class="react-diagram-light" src="/zh-doc-react/images/sharing_data_parent.png" alt="MyApp 保存 count 为 0，两个子组件都接收相同的 count。" loading="lazy" />
    <img class="react-diagram-dark" src="/zh-doc-react/images/sharing_data_parent.dark.png" alt="MyApp 保存 count 为 0，两个子组件都接收相同的 count。" loading="lazy" />
    <figcaption>初始时，MyApp 的 count 为 0，并将其传给两个子组件。</figcaption>
  </figure>
  <figure class="react-doc-diagram">
    <img class="react-diagram-light" src="/zh-doc-react/images/sharing_data_parent_clicked.png" alt="MyApp 的 count 增为 1，两个子组件均接收并显示 1。" loading="lazy" />
    <img class="react-diagram-dark" src="/zh-doc-react/images/sharing_data_parent_clicked.dark.png" alt="MyApp 的 count 增为 1，两个子组件均接收并显示 1。" loading="lazy" />
    <figcaption>点击后，MyApp 将 count 更新为 1，并传给两个子组件。</figcaption>
  </figure>
</div>

现在，无论点击哪个按钮，都会改变 `MyApp` 中的 `count`，因此两个 `MyButton` 的计数都将随之更新。下面看看如何用代码表达这种关系。

第一步，将状态从 `MyButton` *提升至* `MyApp`：

```js {2-6,18}
export default function MyApp() {
  const [count, setCount] = useState(0);

  function handleClick() {
    setCount(count + 1);
  }

  return (
    <div>
      <h1>Counters that update separately</h1>
      <MyButton />
      <MyButton />
    </div>
  );
}

function MyButton() {
  // ... we're moving code from here ...
}

```

第二步，将状态连同共用的点击处理函数一起*向下传递*给每个 `MyButton`。就像之前为 `<img>` 等内置标签设置属性一样，可以使用 JSX 大括号将数据传给 `MyButton`：

```js {11-12}
export default function MyApp() {
  const [count, setCount] = useState(0);

  function handleClick() {
    setCount(count + 1);
  }

  return (
    <div>
      <h1>Counters that update together</h1>
      <MyButton count={count} onClick={handleClick} />
      <MyButton count={count} onClick={handleClick} />
    </div>
  );
}
```

传递给组件的这些信息称为 *props*。此时，`MyApp` 拥有 `count` 状态和 `handleClick` 事件处理函数，并将两者作为 props 传给每个按钮。

最后，修改 `MyButton`，使它*读取*父组件传来的 props：

```js {1,3}
function MyButton({ count, onClick }) {
  return (
    <button onClick={onClick}>
      Clicked {count} times
    </button>
  );
}
```

点击按钮时，`onClick` 事件处理函数被触发。每个按钮的 `onClick` prop 都被设为 `MyApp` 中的 `handleClick` 函数，因此实际运行的是同一个函数内的代码。它调用 `setCount(count + 1)`，让 `count` 状态加一。新的 `count` 又作为 prop 传给两个按钮，于是两个按钮都显示新值。这就是所谓的“状态提升（lifting state up）”。通过向上移动状态，实现了组件之间的数据共享。

```js
import { useState } from 'react';

export default function MyApp() {
  const [count, setCount] = useState(0);

  function handleClick() {
    setCount(count + 1);
  }

  return (
    <div>
      <h1>Counters that update together</h1>
      <MyButton count={count} onClick={handleClick} />
      <MyButton count={count} onClick={handleClick} />
    </div>
  );
}

function MyButton({ count, onClick }) {
  return (
    <button onClick={onClick}>
      Clicked {count} times
    </button>
  );
}
```

```css
button {
  display: block;
  margin-bottom: 5px;
}
```

:::info[交互示例]
[前往 React 官方文档运行示例 ↗](https://react.dev/learn#sharing-data-between-components)
:::

## 接下来 {#next-steps}

到这里，你已经掌握了编写 React 代码的基本知识。

接下来可以通过[实战教程](/zh-doc-react/learn/tutorial-tic-tac-toe/)把它们付诸实践，构建你的第一个 React 小应用。
