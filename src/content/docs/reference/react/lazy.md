---
title: "lazy"
slug: "reference/react/lazy"
original: "https://react.dev/reference/react/lazy"
sourceHash: "ab85ce6e399023c8085058c4fb6d22f2ca39a6c9b3dee7cd15b59be5d1721816"
---

<span id="lazy-api"></span>

`lazy` 允许将组件代码的加载推迟到首次渲染该组件时。

```js
const SomeComponent = lazy(load)
```

---

## API 参考 {#reference}

### `lazy(load)` {#lazy}

在组件之外调用 `lazy`，声明一个懒加载的 React 组件：

```js
import { lazy } from 'react';

const MarkdownPreview = lazy(() => import('./MarkdownPreview.js'));
```

[参见下方的更多示例。](#usage)

#### 参数 {#parameters}

- `load`：一个返回 [Promise](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise) 或其他 *thenable*（具有 `then` 方法、类似 Promise 的对象）的函数。React 直到你第一次尝试渲染返回的组件时才会调用 `load`。React 首次调用 `load` 后，会等待它兑现，然后将兑现值的 `.default` 作为 React 组件渲染。返回的 Promise 和 Promise 的兑现值都会被缓存，因此 React 不会多次调用 `load`。如果 Promise 被拒绝（reject），React 将 `throw` 其拒绝原因，由最近的错误边界处理。

#### 返回值 {#returns}

`lazy` 返回一个可以在组件树中渲染的 React 组件。当懒加载组件的代码仍在加载时，尝试渲染它会使渲染*挂起*。在加载过程中，可以使用 [`<Suspense>`](/zh-doc-react/reference/react/Suspense/) 显示加载指示器。

---

### `load` 函数 {#load}

#### 参数 {#load-parameters}

`load` 不接收任何参数。

#### 返回值 {#load-returns}

你需要返回一个 [Promise](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise) 或其他 *thenable*（具有 `then` 方法、类似 Promise 的对象）。它最终必须兑现为一个对象，其 `.default` 属性是有效的 React 组件类型，例如函数、[`memo`](/zh-doc-react/reference/react/memo/) 或 [`forwardRef`](/zh-doc-react/reference/react/forwardRef/) 组件。

---

## 用法 {#usage}

### 使用 Suspense 懒加载组件 {#suspense-for-code-splitting}

通常，你会使用静态 [`import`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/import) 声明来导入组件：

```js
import MarkdownPreview from './MarkdownPreview.js';
```

要将此组件的代码加载推迟到第一次渲染时，请将该导入替换为：

```js
import { lazy } from 'react';

const MarkdownPreview = lazy(() => import('./MarkdownPreview.js'));
```

这段代码依赖于[动态 `import()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/import)，可能需要打包工具或框架的支持。使用这种模式要求你导入的懒加载组件是以 `default` 方式导出的。

现在，组件代码已经实现按需加载，还需要指定加载过程中应显示什么。你可以用 [`<Suspense>`](/zh-doc-react/reference/react/Suspense/) 边界包裹该懒加载组件或其任意父组件：

```js {1,4}
<Suspense fallback={<Loading />}>
  <h2>Preview</h2>
  <MarkdownPreview />
</Suspense>
```

在这个示例中，直到你尝试渲染 `MarkdownPreview` 时，它的代码才会加载。如果 `MarkdownPreview` 尚未加载，就会在它的位置显示 `Loading`。试着勾选复选框：

```js src/App.js
import { useState, Suspense, lazy } from 'react';
import Loading from './Loading.js';

const MarkdownPreview = lazy(() => delayForDemo(import('./MarkdownPreview.js')));

export default function MarkdownEditor() {
  const [showPreview, setShowPreview] = useState(false);
  const [markdown, setMarkdown] = useState('Hello, **world**!');
  return (
    <>
      <textarea value={markdown} onChange={e => setMarkdown(e.target.value)} />
      <label>
        <input type="checkbox" checked={showPreview} onChange={e => setShowPreview(e.target.checked)} />
        Show preview
      </label>
      <hr />
      {showPreview && (
        <Suspense fallback={<Loading />}>
          <h2>Preview</h2>
          <MarkdownPreview markdown={markdown} />
        </Suspense>
      )}
    </>
  );
}

// Add a fixed delay so you can see the loading state
function delayForDemo(promise) {
  return new Promise(resolve => {
    setTimeout(resolve, 2000);
  }).then(() => promise);
}
```

```js src/Loading.js
export default function Loading() {
  return <p><i>Loading...</i></p>;
}
```

```js src/MarkdownPreview.js
import { Remarkable } from 'remarkable';

const md = new Remarkable();

export default function MarkdownPreview({ markdown }) {
  return (
    <div
      className="content"
      dangerouslySetInnerHTML={{__html: md.render(markdown)}}
    />
  );
}
```

```json package.json hidden
{
  "dependencies": {
    "immer": "1.7.3",
    "react": "latest",
    "react-dom": "latest",
    "react-scripts": "latest",
    "remarkable": "2.0.1"
  },
  "scripts": {
    "start": "react-scripts start",
    "build": "react-scripts build",
    "test": "react-scripts test --env=jsdom",
    "eject": "react-scripts eject"
  }
}
```

```css
label {
  display: block;
}

input, textarea {
  margin-bottom: 10px;
}

body {
  min-height: 200px;
}
```

:::info[交互示例]
[在官网运行此示例](https://react.dev/reference/react/lazy#suspense-for-code-splitting)
:::

此演示人为设置了加载延迟。下一次取消勾选并再次勾选复选框时，`Preview` 已经被缓存，因此不会再出现加载状态。要再次查看加载状态，请点击沙箱中的 “Reset”（重置）。

[进一步了解如何使用 Suspense 管理加载状态。](/zh-doc-react/reference/react/Suspense/)

---

## 故障排查 {#troubleshooting}

### 我的 `lazy` 组件的 state 意外重置 {#my-lazy-components-state-gets-reset-unexpectedly}

不要在其他组件*内部*声明 `lazy` 组件：

```js {4-5}
import { lazy } from 'react';

function Editor() {
  // 🔴 Bad: This will cause all state to be reset on re-renders
  const MarkdownPreview = lazy(() => import('./MarkdownPreview.js'));
  // ...
}
```

相反，始终在模块顶层声明它们：

```js {3-4}
import { lazy } from 'react';

// ✅ Good: Declare lazy components outside of your components
const MarkdownPreview = lazy(() => import('./MarkdownPreview.js'));

function Editor() {
  // ...
}
```
