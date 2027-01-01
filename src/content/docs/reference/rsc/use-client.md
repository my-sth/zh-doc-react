---
title: "'use client'"
slug: "reference/rsc/use-client"
original: "https://react.dev/reference/rsc/use-client"
sourceHash: "98761424e129b1317ab2d4b458ecd343e2cab13bbe09651d62d68e54f332667d"
---

<span id="react-use-client-title"></span>

:::info[React Server Components]
`'use client'` 用于 [React Server Components](/zh-doc-react/reference/rsc/server-components/)。
:::

`'use client'` 允许你标记哪些代码在客户端运行。

---

## 参考 {#reference}

### `'use client'` {#use-client}

在文件的顶部添加 `'use client'`，将该模块及其传递依赖项标记为客户端代码。

```js {1}
'use client';

import { useState } from 'react';
import { formatDate } from './formatters';
import Button from './button';

export default function RichTextEditor({ timestamp, text }) {
  const date = formatDate(timestamp);
  // ...
  const editButton = <Button />;
  // ...
}
```

当服务端组件导入了标有 `'use client'` 的文件时，[兼容的打包器](/zh-doc-react/learn/creating-a-react-app/#full-stack-frameworks)会将这次模块导入视为在服务端运行的代码和在客户端运行的代码之间的边界。

作为 `RichTextEditor` 的依赖项，`formatDate` 和 `Button` 也会在客户端求值，无论它们的模块中是否含有 `'use client'` 指令。注意，同一个模块在被服务端代码导入时可能在服务端求值，被客户端代码导入时则可能在客户端求值。

#### 注意事项 {#caveats}

- `'use client'` 必须位于文件的最开头，置于任何 import 或其他代码之前（注释可以放在它之前）。它必须使用单引号或双引号，不能使用反引号。
- 当一个带有 `'use client'` 的模块被另一个在客户端渲染的模块导入时，该指令没有作用。
- 当一个组件模块包含 `'use client'` 指令时，该组件的任何使用都一定是客户端组件。但即使一个组件未包含 `'use client'` 指令，它仍可能在客户端求值。
  - 如果组件定义在带有 `'use client'` 指令的模块中，或者该组件是含有 `'use client'` 指令的模块的传递依赖项，那么该组件的这次使用就被视为客户端组件。否则，它就是服务端组件。
- 被标记为在客户端求值的代码不限于组件。属于客户端模块子树的所有代码都会被发送到客户端，并在那里运行。
- 当在服务端求值的模块从带有 `'use client'` 的模块中导入值时，这些值要么是 React 组件，要么是传给客户端组件的[受支持的可序列化 prop 值](#serializable-types)。其他任何使用方式都会抛出异常。

### `'use client'` 如何标记客户端代码 {#how-use-client-marks-client-code}

在 React 应用中，组件通常会被拆分成不同的文件，也就是[模块](/zh-doc-react/learn/importing-and-exporting-components/#exporting-and-importing-a-component)。

对于使用 React Server Components 的应用，默认在服务端渲染。`'use client'` 在[模块依赖树](/zh-doc-react/learn/understanding-your-ui-as-a-tree/#the-module-dependency-tree)中引入了服务端与客户端的边界，实际上创建了一个客户端模块子树。

为了更好地说明这一点，请考虑下面这个使用 React Server Components 的应用。

```js src/App.js
import FancyText from './FancyText';
import InspirationGenerator from './InspirationGenerator';
import Copyright from './Copyright';

export default function App() {
  return (
    <>
      <FancyText title text="Get Inspired App" />
      <InspirationGenerator>
        <Copyright year={2004} />
      </InspirationGenerator>
    </>
  );
}

```

```js src/FancyText.js
export default function FancyText({title, text}) {
  return title
    ? <h1 className='fancy title'>{text}</h1>
    : <h3 className='fancy cursive'>{text}</h3>
}
```

```js src/InspirationGenerator.js
'use client';

import { useState } from 'react';
import inspirations from './inspirations';
import FancyText from './FancyText';

export default function InspirationGenerator({children}) {
  const [index, setIndex] = useState(0);
  const quote = inspirations[index];
  const next = () => setIndex((index + 1) % inspirations.length);

  return (
    <>
      <p>Your inspirational quote is:</p>
      <FancyText text={quote} />
      <button onClick={next}>Inspire me again</button>
      {children}
    </>
  );
}
```

```js src/Copyright.js
export default function Copyright({year}) {
  return <p className='small'>©️ {year}</p>;
}
```

```js src/inspirations.js
export default [
  "Don’t let yesterday take up too much of today.” — Will Rogers",
  "Ambition is putting a ladder against the sky.",
  "A joy that's shared is a joy made double.",
];
```

```css
.fancy {
  font-family: 'Georgia';
}
.title {
  color: #007AA3;
  text-decoration: underline;
}
.cursive {
  font-style: italic;
}
.small {
  font-size: 10px;
}
```

:::info[交互示例]
[在 React 官方原文章节中运行、编辑此示例](https://react.dev/reference/rsc/use-client#how-use-client-marks-client-code)。
:::

在这个示例应用的模块依赖树中，`InspirationGenerator.js` 里的 `'use client'` 指令将该模块及其所有传递依赖项标记为客户端模块。以 `InspirationGenerator.js` 为起点的子树现在被标记为客户端模块。

<figure class="react-doc-diagram">
  <img class="react-diagram-light" src="/zh-doc-react/images/use_client_module_dependency.png" alt="一棵树形图，顶部节点代表模块 App.js。App.js 有三个子节点：Copyright.js、FancyText.js 和 InspirationGenerator.js。InspirationGenerator.js 有两个子节点：FancyText.js 和 inspirations.js。InspirationGenerator.js 及其下方的节点带有黄色背景，表示由于 InspirationGenerator.js 中的 'use client' 指令，该子图将在客户端渲染。" loading="lazy" />
  <img class="react-diagram-dark" src="/zh-doc-react/images/use_client_module_dependency.dark.png" alt="一棵树形图，顶部节点代表模块 App.js。App.js 有三个子节点：Copyright.js、FancyText.js 和 InspirationGenerator.js。InspirationGenerator.js 有两个子节点：FancyText.js 和 inspirations.js。InspirationGenerator.js 及其下方的节点带有黄色背景，表示由于 InspirationGenerator.js 中的 'use client' 指令，该子图将在客户端渲染。" loading="lazy" />
  <figcaption><code>'use client'</code> 将 React Server Components 应用的模块依赖树分割开来，把 InspirationGenerator.js 及其所有依赖标记为在客户端渲染。</figcaption>
</figure>

在渲染期间，框架会在服务端渲染根组件，并继续沿着[渲染树](/zh-doc-react/learn/understanding-your-ui-as-a-tree/#the-render-tree)向下渲染，跳过对任何从标记为客户端代码的模块导入的代码求值。

渲染树中在服务端渲染的部分随后被发送到客户端。客户端下载客户端代码之后，就能完成树中其余部分的渲染。

<figure class="react-doc-diagram">
  <img class="react-diagram-light" src="/zh-doc-react/images/use_client_render_tree.png" alt="一棵树形图，每个节点代表一个组件，其子节点代表子组件。顶层节点标记为 App，它有 InspirationGenerator 和 FancyText 两个子组件。InspirationGenerator 又有 FancyText 和 Copyright 两个子组件。InspirationGenerator 和它的子组件 FancyText 均被标记为在客户端渲染。" loading="lazy" />
  <img class="react-diagram-dark" src="/zh-doc-react/images/use_client_render_tree.dark.png" alt="一棵树形图，每个节点代表一个组件，其子节点代表子组件。顶层节点标记为 App，它有 InspirationGenerator 和 FancyText 两个子组件。InspirationGenerator 又有 FancyText 和 Copyright 两个子组件。InspirationGenerator 和它的子组件 FancyText 均被标记为在客户端渲染。" loading="lazy" />
  <figcaption>React Server Components 应用的渲染树。InspirationGenerator 及其子组件 FancyText 是从标记为客户端代码的模块导出的组件，被视为客户端组件。</figcaption>
</figure>

我们引入以下定义：

- **客户端组件（Client Components）**：渲染树中在客户端渲染的组件。
- **服务端组件（Server Components）**：渲染树中在服务端渲染的组件。

来看这个示例应用，`App`、`FancyText` 和 `Copyright` 都在服务端渲染，并被视为服务端组件。由于 `InspirationGenerator.js` 及其传递依赖项被标记为客户端代码，组件 `InspirationGenerator` 及其子组件 `FancyText` 都是客户端组件。

:::details[深入了解]

#### 为什么 `FancyText` 既是服务端组件又是客户端组件？ {#how-is-fancytext-both-a-server-and-a-client-component}

根据上述定义，组件 `FancyText` 既是服务端组件又是客户端组件，这是怎么回事？

首先明确，“组件”这个术语并不是很精确。以下是理解“组件”的两种方式：

1. “组件”可以指**组件定义**。在大多数情况下，它是一个函数。

```js
// This is a definition of a component
function MyComponent() {
  return <p>My Component</p>
}
```

2. “组件”也可以指对其定义的**某一次组件使用**。

```js
import MyComponent from './MyComponent';

function App() {
  // This is a usage of a component
  return <MyComponent />;
}
```

在解释概念时，这种不精确往往并不重要，但在这个例子中却很重要。

当我们谈论服务端组件或客户端组件时，指的是组件的使用。

- 如果组件定义在含有 `'use client'` 指令的模块中，或者组件在客户端组件中被导入并调用，那么这次组件使用就是客户端组件。
- 否则，这次组件使用就是服务端组件。

<figure class="react-doc-diagram">
  <img class="react-diagram-light" src="/zh-doc-react/images/use_client_render_tree.png" alt="一棵树形图，每个节点代表一个组件，其子节点代表子组件。顶层节点标记为 App，它有 InspirationGenerator 和 FancyText 两个子组件。InspirationGenerator 又有 FancyText 和 Copyright 两个子组件。InspirationGenerator 和它的子组件 FancyText 均被标记为在客户端渲染。" loading="lazy" />
  <img class="react-diagram-dark" src="/zh-doc-react/images/use_client_render_tree.dark.png" alt="一棵树形图，每个节点代表一个组件，其子节点代表子组件。顶层节点标记为 App，它有 InspirationGenerator 和 FancyText 两个子组件。InspirationGenerator 又有 FancyText 和 Copyright 两个子组件。InspirationGenerator 和它的子组件 FancyText 均被标记为在客户端渲染。" loading="lazy" />
  <figcaption>渲染树展示了组件的使用情况。</figcaption>
</figure>

回到关于 `FancyText` 的问题，我们可以看到该组件定义*没有* `'use client'` 指令，并且有两次使用。

`FancyText` 作为 `App` 子组件的这次使用，将它标记为服务端组件。当 `FancyText` 在 `InspirationGenerator` 下被导入并调用时，由于 `InspirationGenerator` 含有 `'use client'` 指令，`FancyText` 的这次使用就是客户端组件。

这意味着，`FancyText` 的组件定义既会在服务端求值，也会被客户端下载，以渲染被用作客户端组件的实例。

:::

:::details[深入了解]

#### 为什么 `Copyright` 是服务端组件？ {#why-is-copyright-a-server-component}

由于 `Copyright` 作为客户端组件 `InspirationGenerator` 的子组件渲染，你可能会对它是服务端组件感到惊讶。

回想一下，`'use client'` 在*模块依赖树*中定义服务端代码与客户端代码的边界，而不是在渲染树中定义边界。

<figure class="react-doc-diagram">
  <img class="react-diagram-light" src="/zh-doc-react/images/use_client_module_dependency.png" alt="一棵树形图，顶部节点代表模块 App.js。App.js 有三个子节点：Copyright.js、FancyText.js 和 InspirationGenerator.js。InspirationGenerator.js 有两个子节点：FancyText.js 和 inspirations.js。InspirationGenerator.js 及其下方的节点带有黄色背景，表示由于 InspirationGenerator.js 中的 'use client' 指令，该子图将在客户端渲染。" loading="lazy" />
  <img class="react-diagram-dark" src="/zh-doc-react/images/use_client_module_dependency.dark.png" alt="一棵树形图，顶部节点代表模块 App.js。App.js 有三个子节点：Copyright.js、FancyText.js 和 InspirationGenerator.js。InspirationGenerator.js 有两个子节点：FancyText.js 和 inspirations.js。InspirationGenerator.js 及其下方的节点带有黄色背景，表示由于 InspirationGenerator.js 中的 'use client' 指令，该子图将在客户端渲染。" loading="lazy" />
  <figcaption><code>'use client'</code> 在模块依赖树中定义服务端代码与客户端代码的边界。</figcaption>
</figure>

在模块依赖树里，我们看到 `App.js` 从 `Copyright.js` 模块中导入并调用 `Copyright`。由于 `Copyright.js` 不含 `'use client'` 指令，这次组件使用便在服务端渲染。`App` 是根组件，因此在服务端渲染。

由于可以将 JSX 作为 props 传递，客户端组件能够渲染服务端组件。本例中，`InspirationGenerator` 以 [children](/zh-doc-react/learn/passing-props-to-a-component/#passing-jsx-as-children) 的形式接收 `Copyright`。不过，`InspirationGenerator` 模块从未直接导入 `Copyright` 模块，也从未调用该组件，这些都是由 `App` 完成的。实际上，`Copyright` 组件在 `InspirationGenerator` 开始渲染之前就已执行完毕。

结论是：组件之间存在父子渲染关系，并不意味着它们必然具有相同的渲染环境。

:::

### 何时使用 `'use client'` {#when-to-use-use-client}

使用 `'use client'`，你可以决定何时让组件成为客户端组件。因为默认使用服务端组件，以下简述服务端组件的优势与局限，以帮助你判断何时需要将某些代码标记为在客户端渲染。

为了简单起见，我们以服务端组件为例，但相同原则适用于应用中所有在服务端运行的代码。

#### 服务端组件的优势 {#advantages}

- 服务端组件可以减少发送到客户端并在客户端运行的代码量。只有客户端模块才会被打包并在客户端求值。
- 服务端组件可以利用在服务端运行的优势。它们可以访问本地文件系统，并且可能在获取数据和网络请求时获得较低的延迟。

#### 服务端组件的局限 {#limitations}

- 服务端组件不能支持交互，因为事件处理函数必须由客户端注册并触发。
  - 例如，`onClick` 等事件处理函数只能定义在客户端组件中。
- 服务端组件不能使用大部分 Hook。
  - 服务端组件渲染时，其输出本质上是一组交给客户端渲染的组件。服务端组件渲染后不会持续留在内存中，也无法拥有自己的 state。

### 服务端组件返回的可序列化类型 {#serializable-types}

与任何 React 应用一样，父组件会向子组件传递数据。由于它们在不同的环境中渲染，从服务端组件向客户端组件传递数据时，需要额外考虑一些问题。

从服务端组件传给客户端组件的 prop 值必须可序列化。

可序列化的 props 包括：

- 原始类型
  - [string](https://developer.mozilla.org/en-US/docs/Glossary/String)
  - [number](https://developer.mozilla.org/en-US/docs/Glossary/Number)
  - [bigint](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/BigInt)
  - [boolean](https://developer.mozilla.org/en-US/docs/Glossary/Boolean)
  - [undefined](https://developer.mozilla.org/en-US/docs/Glossary/Undefined)
  - [null](https://developer.mozilla.org/en-US/docs/Glossary/Null)
  - [symbol](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Symbol)，仅限通过 [`Symbol.for`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Symbol/for) 注册到全局 Symbol 注册表的 Symbol
- 包含可序列化值的可迭代对象
  - [String](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String)
  - [Array](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array)
  - [Map](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Map)
  - [Set](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Set)
  - [TypedArray](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/TypedArray) 和 [ArrayBuffer](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/ArrayBuffer)
- [Date](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Date)
- 普通[对象](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object)：使用[对象初始化器](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Object_initializer)创建、且属性可序列化的对象
- 属于[服务端函数](/zh-doc-react/reference/rsc/server-functions/)的函数
- 客户端或服务端组件的元素（JSX）
- [Promise](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise)

特别需要注意的是，以下类型不受支持：

- 未从标记为客户端代码的模块导出且没有使用 [`'use server'`](/zh-doc-react/reference/rsc/use-server/) 标记的[函数](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Function)
- [类](https://developer.mozilla.org/en-US/docs/Learn/JavaScript/Objects/Classes_in_JavaScript)
- 任何类的实例对象（上述内置类型除外），或者具有 [null 原型](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object#null-prototype_objects)的对象
- 未注册到全局的 Symbol，例如 `Symbol('my new symbol')`

## 用法 {#usage}

### 构建带有交互性和 state 的组件 {#building-with-interactivity-and-state}

```js src/App.js
'use client';

import { useState } from 'react';

export default function Counter({initialValue = 0}) {
  const [countValue, setCountValue] = useState(initialValue);
  const increment = () => setCountValue(countValue + 1);
  const decrement = () => setCountValue(countValue - 1);
  return (
    <>
      <h2>Count Value: {countValue}</h2>
      <button onClick={increment}>+1</button>
      <button onClick={decrement}>-1</button>
    </>
  );
}
```

:::info[交互示例]
[在 React 官方原文章节中运行、编辑此计数器示例](https://react.dev/reference/rsc/use-client#building-with-interactivity-and-state)。
:::

由于 `Counter` 既需要 `useState` Hook 又需要事件处理函数来递增或递减值，所以它必须是客户端组件，并且需要在顶部使用 `'use client'` 指令。

相比之下，渲染没有交互行为的 UI 的组件不必是客户端组件。

```js
import { readFile } from 'node:fs/promises';
import Counter from './Counter';

export default async function CounterContainer() {
  const initialValue = await readFile('/path/to/counter_value');
  return <Counter initialValue={initialValue} />
}
```

例如，`Counter` 的父组件 `CounterContainer` 不需要 `'use client'`，因为它没有交互行为，也不使用 state。此外，由于 `CounterContainer` 需要读取服务端的本地文件系统，而这只能在服务端组件中实现，所以它必须是服务端组件。

还有一些组件不使用任何仅服务端或仅客户端可用的功能，可以不关心自己在哪里渲染。在之前的示例中，`FancyText` 就是这样的组件。

```js
export default function FancyText({title, text}) {
  return title
    ? <h1 className='fancy title'>{text}</h1>
    : <h3 className='fancy cursive'>{text}</h3>
}
```

在这种情况下，我们不添加 `'use client'` 指令。当服务端组件引用 `FancyText` 时，发送到浏览器的将是 `FancyText` 的*输出*，而不是其源代码。正如之前 Inspirations 应用示例所展示的，根据导入和使用 `FancyText` 的位置，可以将它用作服务端组件或客户端组件。

但如果 `FancyText` 的 HTML 输出相比其源代码（含依赖项）很大，那么强制它始终成为客户端组件可能更高效。例如，返回很长 SVG 路径字符串的组件，就可能适合强制作为客户端组件来运行。

### 使用客户端 API {#using-client-apis}

React 应用可能使用特定于客户端的 API，例如浏览器的 Web 存储、音视频处理、设备硬件等[其他 API](https://developer.mozilla.org/en-US/docs/Web/API)。

这个示例中，组件使用 [DOM API](https://developer.mozilla.org/en-US/docs/Glossary/DOM) 操作 [`canvas`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/canvas) 元素。由于这些 API 只在浏览器中可用，该组件必须被标记为客户端组件。

```js
'use client';

import {useRef, useEffect} from 'react';

export default function Circle() {
  const ref = useRef(null);
  useLayoutEffect(() => {
    const canvas = ref.current;
    const context = canvas.getContext('2d');
    context.reset();
    context.beginPath();
    context.arc(100, 75, 50, 0, 2 * Math.PI);
    context.stroke();
  });
  return <canvas ref={ref} />;
}
```

### 使用第三方库 {#using-third-party-libraries}

在 React 应用中，常常需要利用第三方库来处理常见 UI 模式或逻辑。

这些库可能依赖组件 Hook 或客户端 API。使用以下任一 React API 的第三方组件必须在客户端运行：

- [createContext](/zh-doc-react/reference/react/createContext/)
- [`react`](/zh-doc-react/reference/react/hooks/) 和 [`react-dom`](/zh-doc-react/reference/react-dom/hooks/) 的 Hook（除 [`use`](/zh-doc-react/reference/react/use/) 和 [`useId`](/zh-doc-react/reference/react/useId/) 之外）
- [forwardRef](/zh-doc-react/reference/react/forwardRef/)
- [memo](/zh-doc-react/reference/react/memo/)
- [startTransition](/zh-doc-react/reference/react/startTransition/)
- 使用了客户端 API，例如插入 DOM 或原生平台视图

如果这些库已更新为兼容 React Server Components，那么它们自己已经包含了 `'use client'` 标记，你可以直接在服务端组件中使用。如果库尚未更新，或者组件需要只能在客户端指定的 props（如事件处理函数），那么你可能需要在第三方客户端组件与希望使用它的服务端组件之间，添加自己的客户端组件文件。
