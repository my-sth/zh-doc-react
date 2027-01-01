---
title: "hydrateRoot"
slug: "reference/react-dom/client/hydrateRoot"
original: "https://react.dev/reference/react-dom/client/hydrateRoot"
sourceHash: "18f99fd6d5263e044ca0ad2013d9bd5ba3b8174b34b1f25cb7bc7f444444b072"
---

<span id="react-hydrateroot-title"></span>

`hydrateRoot` 允许在浏览器 DOM 节点中显示 React 组件，该节点的 HTML 内容此前已由 [`react-dom/server`](/zh-doc-react/reference/react-dom/server/) 生成。

```js
const root = hydrateRoot(domNode, reactNode, options?)
```

## 参考 {#reference}

### hydrateRoot(domNode, reactNode, options?) {#hydrateroot}

调用 `hydrateRoot`，将 React“附加”到在服务端环境中已经由 React 渲染出来的现有 HTML 上。

```js
import { hydrateRoot } from 'react-dom/client';

const domNode = document.getElementById('root');
const root = hydrateRoot(domNode, reactNode);
```

React 会附加到 `domNode` 内现有的 HTML，并接管其中 DOM 的管理。完全使用 React 构建的应用通常只会针对根组件调用一次 `hydrateRoot`。

[查看下方的更多示例。](#usage)

#### 参数 {#parameters}

- `domNode`：在服务端被渲染为根元素的 [DOM 元素](https://developer.mozilla.org/en-US/docs/Web/API/Element)。
- `reactNode`：用于渲染现有 HTML 的“React 节点”。通常是一段像 `<App />` 这样的 JSX，此前通过 `renderToPipeableStream(<App />)` 等 `ReactDOM Server` 方法渲染。
- **可选** `options`：包含此 React root 配置项的对象。
  - **可选** `onCaughtError`：React 在 Error Boundary 中捕获错误时调用的回调。调用时传入 Error Boundary 捕获的 `error` 和包含 `componentStack` 的 `errorInfo` 对象。
  - **可选** `onUncaughtError`：错误抛出后未被 Error Boundary 捕获时调用的回调。调用时传入抛出的 `error` 和包含 `componentStack` 的 `errorInfo` 对象。
  - **可选** `onRecoverableError`：React 自动从错误中恢复时调用的回调。调用时传入 React 抛出的 `error` 和包含 `componentStack` 的 `errorInfo` 对象。某些可恢复错误可能会将原始错误原因包含在 `error.cause` 中。
  - **可选** `identifierPrefix`：React 为 [`useId`](/zh-doc-react/reference/react/useId/) 生成的 ID 所使用的字符串前缀。同一页面使用多个 root 时有助于避免冲突。必须与服务端使用的前缀相同。
  - **可选** `formState`：由 [Server Function](/zh-doc-react/reference/rsc/server-functions/) 处理表单提交后得到的表单状态。如果页面在服务端响应该表单的提交而渲染，并且该表单使用带有 `permalink` 的 [`useActionState`](/zh-doc-react/reference/react/useActionState/)，请传递得到的表单状态，让 `useActionState` 返回提交后的状态，而不是 `initialState`。必须与传给[服务端渲染器](/zh-doc-react/reference/react-dom/server/renderToPipeableStream/#parameters)的 `formState` 相同。通常由框架透传该值。

#### 返回值 {#returns}

`hydrateRoot` 返回一个包含两个方法的对象：[`render`](#root-render) 和 [`unmount`](#root-unmount)。

#### 注意事项 {#caveats}

- `hydrateRoot()` 要求渲染内容与服务端渲染内容完全一致。应将不匹配视为 bug 并加以修复。
- 开发模式下，React 会针对水合过程中的不匹配发出警告。发生不匹配时，并不能保证属性差异会被修补。这样做出于性能考虑，因为在大多数应用中，不匹配极少发生，校验所有标记的成本会高得难以接受。
- 应用中很可能只需要调用一次 `hydrateRoot`。如果使用框架，它可能会替你完成此调用。
- 如果应用在客户端渲染且尚未渲染出任何 HTML，则不支持使用 `hydrateRoot()`。请改用 [`createRoot()`](/zh-doc-react/reference/react-dom/client/createRoot/)。

### root.render(reactNode) {#root-render}

调用 `root.render` 更新浏览器 DOM 元素对应的、已经水合的 React root 中的 React 组件。

```js
root.render(<App />);
```

React 会更新已水合的 `root` 中的 `<App />`。

[查看下方的更多示例。](#usage)

#### 参数 {#root-render-parameters}

- `reactNode`：要更新的“React 节点”。通常是一段像 `<App />` 这样的 JSX，但也可以传入通过 [`createElement()`](/zh-doc-react/reference/react/createElement/) 构建的 React 元素、字符串、数字、`null` 或 `undefined`。

#### 返回值 {#root-render-returns}

`root.render` 返回 `undefined`。

#### 注意事项 {#root-render-caveats}

- 如果在 root 完成水合之前调用 `root.render`，React 会清空已有的服务端渲染 HTML 内容，并将整个 root 切换到客户端渲染。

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
- 一旦调用 `root.unmount`，就无法在该 root 上再次调用 `root.render`。尝试在已卸载的 root 上调用 `root.render` 会抛出“Cannot update an unmounted root”错误。

## 用法 {#usage}

### 水合服务端渲染的 HTML {#hydrating-server-rendered-html}

如果应用的 HTML 由 [`react-dom/server`](/zh-doc-react/reference/react-dom/server/) 生成，则需要在客户端对其进行*水合*。

```js [[1, 3, "document.getElementById('root')"], [2, 3, "<App />"]]
import { hydrateRoot } from 'react-dom/client';

hydrateRoot(document.getElementById('root'), <App />);
```

这会使用应用的 React 组件（步骤 2）对浏览器 DOM 节点（步骤 1）内部的服务端 HTML 进行水合。通常只需在启动时执行一次。如果使用框架，它可能会在幕后帮你完成此操作。

为了水合应用，React 会将组件的逻辑“附加”到服务端生成的初始 HTML 上。水合将服务端提供的初始 HTML 快照转化为可以在浏览器中运行、具备完整交互能力的应用。

```html public/index.html
<!--
  HTML content inside <div id="root">...</div>
  was generated from App by react-dom/server.
-->
<div id="root"><h1>Hello, world!</h1><button>You clicked me <!-- -->0<!-- --> times</button></div>
```

```js src/index.js active
import './styles.css';
import { hydrateRoot } from 'react-dom/client';
import App from './App.js';

hydrateRoot(
  document.getElementById('root'),
  <App />
);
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
[在 React 官方文档中运行此示例](https://react.dev/reference/react-dom/client/hydrateRoot#hydrating-server-rendered-html)。
:::

你不应再需要调用 `hydrateRoot`，或者在更多位置调用它。从此以后，React 会管理应用的 DOM。要更新 UI，组件应改为[使用 state](/zh-doc-react/reference/react/useState/)。

:::warning[易错点]

传给 `hydrateRoot` 的 React 树必须生成与服务端渲染时**相同的输出**。

这对用户体验非常重要。在 JavaScript 代码加载之前，用户会花些时间查看服务端生成的 HTML。服务端渲染通过显示应用输出的 HTML 快照，营造出应用加载更快的感受。突然显示不同的内容会破坏这种感受。因此，服务端渲染输出必须与客户端首次渲染的输出保持一致。

导致水合错误的最常见原因包括：

- 根节点中 React 生成的 HTML 周围多余的空白字符（例如换行符）。
- 在渲染逻辑中使用 `typeof window !== 'undefined'` 这样的检查。
- 在渲染逻辑中使用 [`window.matchMedia`](https://developer.mozilla.org/en-US/docs/Web/API/Window/matchMedia) 等仅浏览器可用的 API。
- 在服务端和客户端渲染不同的数据。

React 能从某些水合错误中恢复，但**你必须像修复其他 bug 一样修复这些错误。** 最好的情况也会导致速度变慢；最坏的情况下，事件处理器可能被附加到错误的元素上。

:::

### 水合整个文档 {#hydrating-an-entire-document}

完全使用 React 构建的应用，可以将整个文档渲染成 JSX，包括 [`<html>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/html) 标签：

```js {3,13}
function App() {
  return (
    <html>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="stylesheet" href="/styles.css"></link>
        <title>My app</title>
      </head>
      <body>
        <Router />
      </body>
    </html>
  );
}
```

要水合整个文档，请将全局 [`document`](https://developer.mozilla.org/en-US/docs/Web/API/Window/document) 作为 `hydrateRoot` 的第一个参数传入：

```js {4}
import { hydrateRoot } from 'react-dom/client';
import App from './App.js';

hydrateRoot(document, <App />);
```

### 抑制无法避免的水合不匹配错误 {#suppressing-unavoidable-hydration-mismatch-errors}

如果单个元素的属性或文本内容在服务端和客户端之间不可避免地不同（例如时间戳），可以关闭水合不匹配警告。

要关闭某个元素上的水合警告，请添加 `suppressHydrationWarning={true}`：

```html public/index.html
<!--
  HTML content inside <div id="root">...</div>
  was generated from App by react-dom/server.
-->
<div id="root"><h1>Current Date: <!-- -->01/01/2020</h1></div>
```

```js src/index.js
import './styles.css';
import { hydrateRoot } from 'react-dom/client';
import App from './App.js';

hydrateRoot(document.getElementById('root'), <App />);
```

```js src/App.js active
export default function App() {
  return (
    <h1 suppressHydrationWarning={true}>
      Current Date: {new Date().toLocaleDateString()}
    </h1>
  );
}
```

:::info[交互示例]
[在 React 官方文档中运行此示例](https://react.dev/reference/react-dom/client/hydrateRoot#suppressing-unavoidable-hydration-mismatch-errors)。
:::

此方法只作用于一层深度，旨在作为一种应急手段。不要过度使用它。React **不会**尝试修补不匹配的文本内容。

### 处理客户端与服务端内容不同的情况 {#handling-different-client-and-server-content}

如果有意需要在服务端和客户端渲染不同的内容，可以采用两阶段渲染。在客户端需要渲染不同内容的组件，可以读取 `isClient` 这样的 [state 变量](/zh-doc-react/reference/react/useState/)，并在 [Effect](/zh-doc-react/reference/react/useEffect/) 中将它设置为 `true`：

```html public/index.html
<!--
  HTML content inside <div id="root">...</div>
  was generated from App by react-dom/server.
-->
<div id="root"><h1>Is Server</h1></div>
```

```js src/index.js
import './styles.css';
import { hydrateRoot } from 'react-dom/client';
import App from './App.js';

hydrateRoot(document.getElementById('root'), <App />);
```

```js {expectedErrors: {'react-compiler': [7]}} src/App.js active
import { useState, useEffect } from "react";

export default function App() {
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  return (
    <h1>
      {isClient ? 'Is Client' : 'Is Server'}
    </h1>
  );
}
```

:::info[交互示例]
[在 React 官方文档中运行此示例](https://react.dev/reference/react-dom/client/hydrateRoot#handling-different-client-and-server-content)。
:::

这样，初次渲染会渲染与服务端相同的内容，避免不匹配，但水合完成后会立即同步进行一次额外渲染。

当希望客户端渲染后的内容与初始服务端渲染的 HTML 不同时，请使用这一方法。

如果某个组件应当仅在浏览器中渲染，请调用 [`use(browser())`](/zh-doc-react/reference/react/use/#use-browser)，而不是等待 Effect。

:::warning[易错点]

这种方式会使水合变慢，因为组件必须渲染两次。请关注网络较慢时的用户体验。JavaScript 代码可能比初始 HTML 的渲染晚很多才加载完毕，因此水合后立即渲染不同的 UI 也可能使用户感到突兀。

:::

### 更新已水合的根组件 {#updating-a-hydrated-root-component}

root 完成水合后，可以调用 [`root.render`](#root-render) 更新根 React 组件。**与 [`createRoot`](/zh-doc-react/reference/react-dom/client/createRoot/) 不同，通常不必这样做，因为初始内容已经被渲染为 HTML。**

如果在水合后的某个时刻调用 `root.render`，且组件树结构与之前渲染的结构相匹配，React 就会[保留 state](/zh-doc-react/learn/preserving-and-resetting-state/)。请注意，你可以在下面示例的输入框中输入文字。这说明示例中每秒重复调用 `render` 所产生的更新不会破坏已有内容：

```html public/index.html
<!--
  All HTML content inside <div id="root">...</div> was
  generated by rendering <App /> with react-dom/server.
-->
<div id="root"><h1>Hello, world! <!-- -->0</h1><input placeholder="Type something here"/></div>
```

```js src/index.js active
import { hydrateRoot } from 'react-dom/client';
import './styles.css';
import App from './App.js';

const root = hydrateRoot(
  document.getElementById('root'),
  <App counter={0} />
);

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
[在 React 官方文档中运行此示例](https://react.dev/reference/react-dom/client/hydrateRoot#updating-a-hydrated-root-component)。
:::

在已水合的 root 上调用 [`root.render`](#root-render) 并不常见。通常应改为在某个组件内部[更新 state](/zh-doc-react/reference/react/useState/)。

### 生产环境的错误日志记录 {#error-logging-in-production}

默认情况下，React 会将所有错误记录到控制台。要实现自己的错误报告机制，可以提供可选的 root 错误处理器配置项 `onUncaughtError`、`onCaughtError` 和 `onRecoverableError`：

```js [[1, 7, "onCaughtError"], [2, 7, "error", 1], [3, 7, "errorInfo"], [4, 11, "componentStack", 15]]
import { hydrateRoot } from "react-dom/client";
import App from "./App.js";
import { reportCaughtError } from "./reportError";

const container = document.getElementById("root");
const root = hydrateRoot(container, <App />, {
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
import { hydrateRoot } from "react-dom/client";
import App from "./App.js";
import {
  onCaughtErrorProd,
  onRecoverableErrorProd,
  onUncaughtErrorProd,
} from "./reportError";

const container = document.getElementById("root");
hydrateRoot(container, <App />, {
  // Keep in mind to remove these options in development to leverage
  // React's default handlers or implement your own overlay for development.
  // The handlers are only specified unconditionally here for demonstration purposes.
  onCaughtError: onCaughtErrorProd,
  onRecoverableError: onRecoverableErrorProd,
  onUncaughtError: onUncaughtErrorProd,
});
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

```html public/index.html hidden
<!DOCTYPE html>
<html>
<head>
  <title>My app</title>
</head>
<body>
<!--
  Purposefully using HTML content that differs from the server-rendered content to trigger recoverable errors.
-->
<div id="root">Server content before hydration.</div>
</body>
</html>
```

:::info[交互示例]
[在 React 官方文档中运行此示例](https://react.dev/reference/react-dom/client/hydrateRoot#error-logging-in-production)。
:::

## 故障排查 {#troubleshooting}

### 出现错误：“You passed a second argument to root.render” {#im-getting-an-error-you-passed-a-second-argument-to-root-render}

一种常见错误是将 `hydrateRoot` 的配置项传给 `root.render(...)`：

:::danger[控制台错误]
Warning: You passed a second argument to root.render(...) but it only accepts one argument.
:::

要修复此问题，请将 root 配置项传给 `hydrateRoot(...)`，而不是 `root.render(...)`：

```js {2,5}
// 🚩 Wrong: root.render only takes one argument.
root.render(App, {onUncaughtError});

// ✅ Correct: pass options to createRoot.
const root = hydrateRoot(container, <App />, {onUncaughtError});
```
