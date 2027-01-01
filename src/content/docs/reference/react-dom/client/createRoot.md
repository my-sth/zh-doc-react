---
title: "createRoot"
slug: "reference/react-dom/client/createRoot"
original: "https://react.dev/reference/react-dom/client/createRoot"
sourceHash: "5bcba38961649acd5994cb0452f5604015bfa18c42442804b70341ae51ec6ede"
---

<span id="react-createroot-title"></span>

`createRoot` 允许你创建一个 root，在浏览器 DOM 节点中显示 React 组件。

```js
const root = createRoot(domNode, options?)
```

## 参考 {#reference}

### createRoot(domNode, options?) {#createroot}

调用 `createRoot` 创建 React root，用于在浏览器 DOM 元素中显示内容。

```js
import { createRoot } from 'react-dom/client';

const domNode = document.getElementById('root');
const root = createRoot(domNode);
```

React 会为 `domNode` 创建一个 root，并接管其内部 DOM 的管理。创建 root 后，需要调用 [`root.render`](#root-render) 在其中显示 React 组件：

```js
root.render(<App />);
```

完全使用 React 构建的应用通常只会为其根组件调用一次 `createRoot`。如果页面只在部分区域使用 React，则可以根据需要创建多个独立的 root。

[查看下方的更多示例。](#usage)

#### 参数 {#parameters}

- `domNode`：一个 [DOM 元素](https://developer.mozilla.org/en-US/docs/Web/API/Element)。React 会为这个 DOM 元素创建 root，并允许你调用 root 上的方法，例如调用 `render` 来显示渲染后的 React 内容。
- **可选** `options`：包含此 React root 配置项的对象。
  - **可选** `onCaughtError`：React 在 Error Boundary 中捕获错误时调用的回调。调用时传入 Error Boundary 捕获的 `error` 和包含 `componentStack` 的 `errorInfo` 对象。
  - **可选** `onUncaughtError`：错误抛出后未被 Error Boundary 捕获时调用的回调。调用时传入所抛出的 `error` 和包含 `componentStack` 的 `errorInfo` 对象。
  - **可选** `onRecoverableError`：React 自动从错误中恢复时调用的回调。调用时传入 React 抛出的 `error` 和包含 `componentStack` 的 `errorInfo` 对象。某些可恢复错误可能会将原始错误原因包含在 `error.cause` 中。
  - **可选** `identifierPrefix`：React 为 [`useId`](/zh-doc-react/reference/react/useId/) 生成的 ID 所使用的字符串前缀。同一页面使用多个 root 时，有助于避免冲突。

#### 返回值 {#returns}

`createRoot` 返回一个包含两个方法的对象：[`render`](#root-render) 和 [`unmount`](#root-unmount)。

#### 注意事项 {#caveats}

- 如果应用是在服务端渲染的，则不支持使用 `createRoot()`。请改用 [`hydrateRoot()`](/zh-doc-react/reference/react-dom/client/hydrateRoot/)。
- 应用中很可能只需要调用一次 `createRoot`。如果使用框架，它可能会替你完成此调用。
- 如果要在 DOM 树中不属于当前组件子节点的其他位置渲染一段 JSX（例如模态框或工具提示），请使用 [`createPortal`](/zh-doc-react/reference/react-dom/createPortal/)，而不是 `createRoot`。

### root.render(reactNode) {#root-render}

调用 `root.render` 将一段 [JSX](/zh-doc-react/learn/writing-markup-with-jsx/)（“React 节点”）显示到 React root 对应的浏览器 DOM 节点中。

```js
root.render(<App />);
```

React 会在 `root` 中显示 `<App />`，并接管其中 DOM 的管理。

[查看下方的更多示例。](#usage)

#### 参数 {#root-render-parameters}

- `reactNode`：希望显示的 *React 节点*。通常是一段像 `<App />` 这样的 JSX，但也可以传入使用 [`createElement()`](/zh-doc-react/reference/react/createElement/) 构建的 React 元素、字符串、数字、`null` 或 `undefined`。

#### 返回值 {#root-render-returns}

`root.render` 返回 `undefined`。

#### 注意事项 {#root-render-caveats}

- 第一次调用 `root.render` 时，React 会先清空 React root 内部所有已有的 HTML 内容，再将 React 组件渲染进去。
- 如果 root 对应的 DOM 节点包含 React 在服务端或构建期间生成的 HTML，请改用 [`hydrateRoot()`](/zh-doc-react/reference/react-dom/client/hydrateRoot/)，它会将事件处理器附加到已有 HTML 上。
- 如果在同一个 root 上调用多次 `render`，React 会按需更新 DOM，使其反映你最近传入的 JSX。React 会通过与先前渲染的树[进行匹配](/zh-doc-react/learn/preserving-and-resetting-state/)，确定哪些 DOM 可以复用，哪些需要重新创建。在同一个 root 上再次调用 `render`，类似于在根组件上调用 [`set` 函数](/zh-doc-react/reference/react/useState/#setstate)：React 会避免不必要的 DOM 更新。
- 虽然一旦开始渲染，渲染过程是同步的，但 `root.render(...)` 并不是同步调用。这意味着，`root.render()` 之后的代码可能会在此次渲染的任何 Effect（`useLayoutEffect`、`useEffect`）触发之前执行。通常这没问题，也很少需要调整。在少数对 Effect 执行时机有特殊要求的情况下，可以用 [`flushSync`](/zh-doc-react/reference/react-dom/flushSync/) 包裹 `root.render(...)`，确保初次渲染完全同步地执行。

  ```js
  const root = createRoot(document.getElementById('root'));
  root.render(<App />);
  // 🚩 The HTML will not include the rendered <App /> yet:
  console.log(document.body.innerHTML);
  ```

### root.unmount() {#root-unmount}

调用 `root.unmount` 销毁 React root 内已经渲染的树。

```js
root.unmount();
```

完全使用 React 构建的应用通常不需要调用 `root.unmount`。

如果 React root 对应的 DOM 节点（或其任何祖先节点）可能被其他代码从 DOM 中移除，该方法就尤其有用。例如，一个 jQuery 标签页面板会将非活动标签从 DOM 中移除。标签被移除时，其中的全部内容（包括内部的 React roots）也会被移除。在这种情况下，需要调用 `root.unmount`，告诉 React “停止”管理被移除 root 的内容。否则，被移除 root 中的组件不会知道应该进行清理、释放订阅等全局资源。

调用 `root.unmount` 会卸载 root 中的所有组件，并让 React 与 root 的 DOM 节点“分离”，包括移除树中的所有事件处理器和状态。

#### 参数 {#root-unmount-parameters}

`root.unmount` 不接受任何参数。

#### 返回值 {#root-unmount-returns}

`root.unmount` 返回 `undefined`。

#### 注意事项 {#root-unmount-caveats}

- 调用 `root.unmount` 会卸载树中的所有组件，并让 React 与 root 的 DOM 节点“分离”。
- 一旦调用 `root.unmount`，就无法在同一个 root 上再次调用 `root.render`。尝试在已卸载的 root 上调用 `root.render` 会抛出“Cannot update an unmounted root”错误。不过，在某个 DOM 节点的旧 root 卸载之后，可以为同一个 DOM 节点创建新的 root。

## 用法 {#usage}

### 渲染完全使用 React 构建的应用 {#rendering-an-app-fully-built-with-react}

如果应用完全使用 React 构建，请为整个应用创建一个 root。

```js [[1, 3, "document.getElementById('root')"], [2, 4, "<App />"]]
import { createRoot } from 'react-dom/client';

const root = createRoot(document.getElementById('root'));
root.render(<App />);
```

通常只需在启动时运行此代码一次。它会：

1. 找到 HTML 中定义的浏览器 DOM 节点（步骤 1）。
2. 在该节点内显示应用的 React 组件（步骤 2）。

```html public/index.html
<!DOCTYPE html>
<html>
  <head><title>My app</title></head>
  <body>
    <!-- This is the DOM node -->
    <div id="root"></div>
  </body>
</html>
```

```js src/index.js active
import { createRoot } from 'react-dom/client';
import App from './App.js';
import './styles.css';

const root = createRoot(document.getElementById('root'));
root.render(<App />);
```

```js src/App.js
import { useState } from 'react';

export default function App() {
  return (
    <>
      <h1>Hello, world!</h1>
      <Counter />
    </>
  );
}

function Counter() {
  const [count, setCount] = useState(0);
  return (
    <button onClick={() => setCount(count + 1)}>
      You clicked me {count} times
    </button>
  );
}
```

:::info[交互示例]
[在 React 官方文档中运行此示例](https://react.dev/reference/react-dom/client/createRoot#rendering-an-app-fully-built-with-react)。
:::

**如果应用完全使用 React 构建，你不应再需要创建其他 root，也不应再需要调用 [`root.render`](#root-render)。**

从此以后，React 会管理整个应用的 DOM。要添加更多组件，请[将它们嵌套到 `App` 组件中](/zh-doc-react/learn/importing-and-exporting-components/)。需要更新 UI 时，每个组件都可以通过[使用 state](/zh-doc-react/reference/react/useState/) 来更新 UI。需要在 DOM 节点之外显示模态框或工具提示等额外内容时，可以[使用 portal 渲染它们](/zh-doc-react/reference/react-dom/createPortal/)。

:::info[注意]

HTML 为空时，直到应用的 JavaScript 代码加载并运行之前，用户看到的都会是空白页面：

```html
<div id="root"></div>
```

这可能让加载体验显得很慢！为了解决这一问题，可以[在服务端或构建期间](/zh-doc-react/reference/react-dom/server/)根据组件生成初始 HTML。这样，在任何 JavaScript 代码加载之前，访问者就可以阅读文字、查看图片、点击链接。我们建议[使用框架](/zh-doc-react/learn/creating-a-react-app/#full-stack-frameworks)，它会开箱即用地完成这一优化。根据执行时机，这种方式称为*服务端渲染（SSR）*或*静态站点生成（SSG）*。

:::

:::warning[易错点]

**使用服务端渲染或静态生成的应用必须调用 [`hydrateRoot`](/zh-doc-react/reference/react-dom/client/hydrateRoot/)，而不是 `createRoot`。** 这样 React 会*水合*（复用）HTML 中的 DOM 节点，而不是销毁并重新创建它们。

:::

### 渲染部分使用 React 构建的页面 {#rendering-a-page-partially-built-with-react}

如果页面[并非完全使用 React 构建](/zh-doc-react/learn/add-react-to-an-existing-project/#using-react-for-a-part-of-your-existing-page)，可以多次调用 `createRoot`，为 React 管理的每一块顶层 UI 创建一个 root。通过调用 [`root.render`](#root-render)，可以在每个 root 中显示不同的内容。

这里，两个不同的 React 组件被渲染到 `index.html` 文件中定义的两个 DOM 节点：

```html public/index.html
<!DOCTYPE html>
<html>
  <head><title>My app</title></head>
  <body>
    <nav id="navigation"></nav>
    <main>
      <p>This paragraph is not rendered by React (open index.html to verify).</p>
      <section id="comments"></section>
    </main>
  </body>
</html>
```

```js src/index.js active
import './styles.css';
import { createRoot } from 'react-dom/client';
import { Comments, Navigation } from './Components.js';

const navDomNode = document.getElementById('navigation');
const navRoot = createRoot(navDomNode);
navRoot.render(<Navigation />);

const commentDomNode = document.getElementById('comments');
const commentRoot = createRoot(commentDomNode);
commentRoot.render(<Comments />);
```

```js src/Components.js
export function Navigation() {
  return (
    <ul>
      <NavLink href="/">Home</NavLink>
      <NavLink href="/about">About</NavLink>
    </ul>
  );
}

function NavLink({ href, children }) {
  return (
    <li>
      <a href={href}>{children}</a>
    </li>
  );
}

export function Comments() {
  return (
    <>
      <h2>Comments</h2>
      <Comment text="Hello!" author="Sophie" />
      <Comment text="How are you?" author="Sunil" />
    </>
  );
}

function Comment({ text, author }) {
  return (
    <p>{text} — <i>{author}</i></p>
  );
}
```

```css
nav ul { padding: 0; margin: 0; }
nav ul li { display: inline-block; margin-right: 20px; }
```

:::info[交互示例]
[在 React 官方文档中运行此示例](https://react.dev/reference/react-dom/client/createRoot#rendering-a-page-partially-built-with-react)。
:::

也可以使用 [`document.createElement()`](https://developer.mozilla.org/en-US/docs/Web/API/Document/createElement) 创建新的 DOM 节点，再手动将其添加到文档中。

```js
const domNode = document.createElement('div');
const root = createRoot(domNode);
root.render(<Comment />);
document.body.appendChild(domNode); // You can add it anywhere in the document
```

要从 DOM 节点中移除 React 树，并清理其使用的全部资源，请调用 [`root.unmount`](#root-unmount)。

```js
root.unmount();
```

如果你的 React 组件位于使用其他框架编写的应用中，这一做法尤其有用。

### 更新根组件 {#updating-a-root-component}

可以在同一个 root 上调用多次 `render`。只要组件树结构与之前渲染的结构相匹配，React 就会[保留 state](/zh-doc-react/learn/preserving-and-resetting-state/)。请注意，你可以在下面示例的输入框中输入内容。这说明示例中每秒重复调用 `render` 所产生的更新不会破坏已有内容：

```js src/index.js active
import { createRoot } from 'react-dom/client';
import './styles.css';
import App from './App.js';

const root = createRoot(document.getElementById('root'));

let i = 0;
setInterval(() => {
  root.render(<App counter={i} />);
  i++;
}, 1000);
```

```js src/App.js
export default function App({counter}) {
  return (
    <>
      <h1>Hello, world! {counter}</h1>
      <input placeholder="Type something here" />
    </>
  );
}
```

:::info[交互示例]
[在 React 官方文档中运行此示例](https://react.dev/reference/react-dom/client/createRoot#updating-a-root-component)。
:::

多次调用 `render` 并不常见。通常组件会改为[更新 state](/zh-doc-react/reference/react/useState/)。

### 生产环境的错误日志记录 {#error-logging-in-production}

默认情况下，React 会将所有错误记录到控制台。要实现自己的错误报告机制，可以提供可选的 root 错误处理器配置项 `onUncaughtError`、`onCaughtError` 和 `onRecoverableError`：

```js [[1, 6, "onCaughtError"], [2, 6, "error", 1], [3, 6, "errorInfo"], [4, 10, "componentStack", 15]]
import { createRoot } from "react-dom/client";
import { reportCaughtError } from "./reportError";

const container = document.getElementById("root");
const root = createRoot(container, {
  onCaughtError: (error, errorInfo) => {
    if (error.message !== "Known error") {
      reportCaughtError({
        error,
        componentStack: errorInfo.componentStack,
      });
    }
  },
});
```

`onCaughtError`（步骤 1）配置项是一个接收两个参数的函数：

1. 抛出的 `error`（步骤 2）。
2. 包含错误的 `componentStack`（步骤 4）的 `errorInfo` 对象（步骤 3）。

结合 `onUncaughtError` 和 `onRecoverableError`，你可以实现自己的错误报告系统：

```js src/reportError.js
function reportError({ type, error, errorInfo }) {
  // The specific implementation is up to you.
  // `console.error()` is only used for demonstration purposes.
  console.error(type, error, "Component Stack: ");
  console.error("Component Stack: ", errorInfo.componentStack);
}

export function onCaughtErrorProd(error, errorInfo) {
  if (error.message !== "Known error") {
    reportError({ type: "Caught", error, errorInfo });
  }
}

export function onUncaughtErrorProd(error, errorInfo) {
  reportError({ type: "Uncaught", error, errorInfo });
}

export function onRecoverableErrorProd(error, errorInfo) {
  reportError({ type: "Recoverable", error, errorInfo });
}
```

```js src/index.js active
import { createRoot } from "react-dom/client";
import App from "./App.js";
import {
  onCaughtErrorProd,
  onRecoverableErrorProd,
  onUncaughtErrorProd,
} from "./reportError";

const container = document.getElementById("root");
const root = createRoot(container, {
  // Keep in mind to remove these options in development to leverage
  // React's default handlers or implement your own overlay for development.
  // The handlers are only specified unconditionally here for demonstration purposes.
  onCaughtError: onCaughtErrorProd,
  onRecoverableError: onRecoverableErrorProd,
  onUncaughtError: onUncaughtErrorProd,
});
root.render(<App />);
```

```js src/App.js
import { Component, useState } from "react";

function Boom() {
  foo.bar = "baz";
}

class ErrorBoundary extends Component {
  state = { hasError: false };

  static getDerivedStateFromError(error) {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return <h1>Something went wrong.</h1>;
    }
    return this.props.children;
  }
}

export default function App() {
  const [triggerUncaughtError, settriggerUncaughtError] = useState(false);
  const [triggerCaughtError, setTriggerCaughtError] = useState(false);

  return (
    <>
      <button onClick={() => settriggerUncaughtError(true)}>
        Trigger uncaught error
      </button>
      {triggerUncaughtError && <Boom />}
      <button onClick={() => setTriggerCaughtError(true)}>
        Trigger caught error
      </button>
      {triggerCaughtError && (
        <ErrorBoundary>
          <Boom />
        </ErrorBoundary>
      )}
    </>
  );
}
```

:::info[交互示例]
[在 React 官方文档中运行此示例](https://react.dev/reference/react-dom/client/createRoot#error-logging-in-production)。
:::

## 故障排查 {#troubleshooting}

### 已创建 root，但什么也没显示 {#ive-created-a-root-but-nothing-is-displayed}

确保没有忘记将应用真正*渲染*到 root 中：

```js {5}
import { createRoot } from 'react-dom/client';
import App from './App.js';

const root = createRoot(document.getElementById('root'));
root.render(<App />);
```

在这样做之前，不会显示任何内容。

### 出现错误：“You passed a second argument to root.render” {#im-getting-an-error-you-passed-a-second-argument-to-root-render}

一种常见错误是将 `createRoot` 的配置项传给 `root.render(...)`：

:::danger[控制台错误]
Warning: You passed a second argument to root.render(...) but it only accepts one argument.
:::

要解决此问题，请将 root 配置项传给 `createRoot(...)`，而不是 `root.render(...)`：

```js {2,5}
// 🚩 Wrong: root.render only takes one argument.
root.render(App, {onUncaughtError});

// ✅ Correct: pass options to createRoot.
const root = createRoot(container, {onUncaughtError});
root.render(<App />);
```

### 出现错误：“Target container is not a DOM element” {#im-getting-an-error-target-container-is-not-a-dom-element}

此错误意味着传给 `createRoot` 的内容不是 DOM 节点。

如果不确定发生了什么，可以尝试将其打印到日志：

```js {2}
const domNode = document.getElementById('root');
console.log(domNode); // ???
const root = createRoot(domNode);
root.render(<App />);
```

例如，如果 `domNode` 为 `null`，意味着 [`getElementById`](https://developer.mozilla.org/en-US/docs/Web/API/Document/getElementById) 返回了 `null`。在调用时，如果文档中不存在具有指定 ID 的节点，就会发生这种情况。可能有以下原因：

1. 查找的 ID 与 HTML 文件中使用的 ID 不同。检查是否有拼写错误！
2. 你的 bundle 对应的 `<script>` 标签无法“看到”HTML 中位于它*之后*的 DOM 节点。

另一个常见原因是写成了 `createRoot(<App />)`，而不是 `createRoot(domNode)`。

### 出现错误：“Functions are not valid as a React child.” {#im-getting-an-error-functions-are-not-valid-as-a-react-child}

此错误意味着传给 `root.render` 的内容不是 React 组件。

如果调用 `root.render` 时传入 `Component` 而不是 `<Component />`，就可能发生这种情况：

```js {2,5}
// 🚩 Wrong: App is a function, not a Component.
root.render(App);

// ✅ Correct: <App /> is a component.
root.render(<App />);
```

也可能是把函数本身传给了 `root.render`，而不是传入调用函数的结果：

```js {2,5}
// 🚩 Wrong: createApp is a function, not a component.
root.render(createApp);

// ✅ Correct: call createApp to return a component.
root.render(createApp());
```

### 服务端渲染的 HTML 被从头重新创建 {#my-server-rendered-html-gets-re-created-from-scratch}

如果应用使用服务端渲染，并包含由 React 生成的初始 HTML，可能会发现创建 root 并调用 `root.render` 后，所有这些 HTML 都被删除，随后从头创建所有 DOM 节点。这可能使速度变慢、重置焦点与滚动位置，并且可能丢失其他用户输入。

服务端渲染的应用必须使用 [`hydrateRoot`](/zh-doc-react/reference/react-dom/client/hydrateRoot/)，而不是 `createRoot`：

```js {1,4-7}
import { hydrateRoot } from 'react-dom/client';
import App from './App.js';

hydrateRoot(
  document.getElementById('root'),
  <App />
);
```

请注意，它的 API 不同。特别是，通常不会再有后续的 `root.render` 调用。
