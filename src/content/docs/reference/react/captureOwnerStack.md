---
title: "captureOwnerStack"
slug: "reference/react/captureOwnerStack"
original: "https://react.dev/reference/react/captureOwnerStack"
sourceHash: "2f7a93609584b29069d8b7942a3aa4fcb8140c11cb06e179be17a280a98ff9bd"
---

<span id="captureownerstack-api"></span>

`captureOwnerStack` 在开发环境中读取当前的拥有者栈（Owner Stack），如果能够获取，就将其以字符串形式返回。

```js
const stack = captureOwnerStack();
```

---

## API 参考 {#reference}

### `captureOwnerStack()` {#captureownerstack}

调用 `captureOwnerStack` 获取当前的拥有者栈。

```js {5,5}
import * as React from 'react';

function Component() {
  if (process.env.NODE_ENV !== 'production') {
    const ownerStack = React.captureOwnerStack();
    console.log(ownerStack);
  }
}
```

#### 参数 {#parameters}

`captureOwnerStack` 不接收任何参数。

#### 返回值 {#returns}

`captureOwnerStack` 返回 `string | null`。

可以在以下位置获取拥有者栈：

- 组件渲染期间。
- Effect（例如 `useEffect`）。
- React 事件处理函数（例如 `<button onClick={...} />`）。
- React 错误处理函数（[React Root 选项](/zh-doc-react/reference/react-dom/client/createRoot/#parameters) `onCaughtError`、`onRecoverableError` 和 `onUncaughtError`）。

如果无法获取拥有者栈，则返回 `null`（参见[故障排查：拥有者栈为 null](#the-owner-stack-is-null)）。

#### 注意事项 {#caveats}

- 拥有者栈仅在开发环境中可用。在开发环境之外，`captureOwnerStack` 始终返回 `null`。

::::details[深入探讨：拥有者栈与组件栈]

#### 拥有者栈与组件栈 {#owner-stack-vs-component-stack}

拥有者栈不同于 React 错误处理函数中可获取的组件栈（Component Stack），例如 [`onUncaughtError` 中的 `errorInfo.componentStack`](/zh-doc-react/reference/react-dom/client/hydrateRoot/#error-logging-in-production)。

例如，考虑以下代码：

```js src/App.js
import {Suspense} from 'react';

function SubComponent({disabled}) {
  if (disabled) {
    throw new Error('disabled');
  }
}

export function Component({label}) {
  return (
    <fieldset>
      <legend>{label}</legend>
      <SubComponent key={label} disabled={label === 'disabled'} />
    </fieldset>
  );
}

function Navigation() {
  return null;
}

export default function App({children}) {
  return (
    <Suspense fallback="loading...">
      <main>
        <Navigation />
        {children}
      </main>
    </Suspense>
  );
}
```

```js src/index.js
import {captureOwnerStack} from 'react';
import {createRoot} from 'react-dom/client';
import App, {Component} from './App.js';
import './styles.css';

createRoot(document.createElement('div'), {
  onUncaughtError: (error, errorInfo) => {
    // The stacks are logged instead of showing them in the UI directly to
    // highlight that browsers will apply sourcemaps to the logged stacks.
    // Note that sourcemapping is only applied in the real browser console not
    // in the fake one displayed on this page.
    // Press "fork" to be able to view the sourcemapped stack in a real console.
    console.log(errorInfo.componentStack);
    console.log(captureOwnerStack());
  },
}).render(
  <App>
    <Component label="disabled" />
  </App>
);
```

```html public/index.html hidden
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Document</title>
  </head>
  <body>
    <p>Check the console output.</p>
  </body>
</html>
```

:::info[交互示例]
[在官网运行此示例](https://react.dev/reference/react/captureOwnerStack#owner-stack-vs-component-stack)
:::

`SubComponent` 会抛出错误。

该错误的组件栈如下：

```
at SubComponent
at fieldset
at Component
at main
at React.Suspense
at App
```

但拥有者栈仅为：

```
at Component
```

`App` 和 DOM 组件（例如 `fieldset`）都不被视为此栈中的拥有者，因为它们没有参与“创建”包含 `SubComponent` 的节点。`App` 与 DOM 组件仅仅转发了该节点。`App` 只是渲染 `children` 节点；相比之下，`Component` 则通过 `<SubComponent />` 创建了包含 `SubComponent` 的节点。

`Navigation` 和 `legend` 完全不在栈中，因为它们只是包含 `<SubComponent />` 的节点的兄弟节点。

`SubComponent` 也被省略了，因为它已经在调用栈中。

::::

## 用法 {#usage}

### 增强自定义错误浮层 {#enhance-a-custom-error-overlay}

```js [[1, 5, "console.error"], [4, 7, "captureOwnerStack"]]
import { captureOwnerStack } from "react";
import { instrumentedConsoleError } from "./errorOverlay";

const originalConsoleError = console.error;
console.error = function patchedConsoleError(...args) {
  originalConsoleError.apply(console, args);
  const ownerStack = captureOwnerStack();
  onConsoleError({
    // Keep in mind that in a real application, console.error can be
    // called with multiple arguments which you should account for.
    consoleMessage: args[0],
    ownerStack,
  });
};
```

如果你拦截 ① `console.error` 调用，以便在错误浮层中醒目地显示这些错误，就可以调用 ② `captureOwnerStack` 将拥有者栈也包含在内。

```css src/styles.css
* {
  box-sizing: border-box;
}

body {
  font-family: sans-serif;
  margin: 20px;
  padding: 0;
}

h1 {
  margin-top: 0;
  font-size: 22px;
}

h2 {
  margin-top: 0;
  font-size: 20px;
}

code {
  font-size: 1.2em;
}

ul {
  padding-inline-start: 20px;
}

label, button { display: block; margin-bottom: 20px; }
html, body { min-height: 300px; }

#error-dialog {
  position: absolute;
  top: 0;
  right: 0;
  bottom: 0;
  left: 0;
  background-color: white;
  padding: 15px;
  opacity: 0.9;
  text-wrap: wrap;
  overflow: scroll;
}

.text-red {
  color: red;
}

.-mb-20 {
  margin-bottom: -20px;
}

.mb-0 {
  margin-bottom: 0;
}

.mb-10 {
  margin-bottom: 10px;
}

pre {
  text-wrap: wrap;
}

pre.nowrap {
  text-wrap: nowrap;
}

.hidden {
 display: none;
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
  Error dialog in raw HTML
  since an error in the React app may crash.
-->
<div id="error-dialog" class="hidden">
  <h1 id="error-title" class="text-red">Error</h1>
  <p>
    <pre id="error-body"></pre>
  </p>
  <h2 class="-mb-20">Owner Stack:</h4>
  <pre id="error-owner-stack" class="nowrap"></pre>
  <button
    id="error-close"
    class="mb-10"
    onclick="document.getElementById('error-dialog').classList.add('hidden')"
  >
    Close
  </button>
</div>
<!-- This is the DOM node -->
<div id="root"></div>
</body>
</html>

```

```js src/errorOverlay.js

export function onConsoleError({ consoleMessage, ownerStack }) {
  const errorDialog = document.getElementById("error-dialog");
  const errorBody = document.getElementById("error-body");
  const errorOwnerStack = document.getElementById("error-owner-stack");

  // Display console.error() message
  errorBody.innerText = consoleMessage;

  // Display owner stack
  errorOwnerStack.innerText = ownerStack;

  // Show the dialog
  errorDialog.classList.remove("hidden");
}
```

```js src/index.js active
import { captureOwnerStack } from "react";
import { createRoot } from "react-dom/client";
import App from './App';
import { onConsoleError } from "./errorOverlay";
import './styles.css';

const originalConsoleError = console.error;
console.error = function patchedConsoleError(...args) {
  originalConsoleError.apply(console, args);
  const ownerStack = captureOwnerStack();
  onConsoleError({
    // Keep in mind that in a real application, console.error can be
    // called with multiple arguments which you should account for.
    consoleMessage: args[0],
    ownerStack,
  });
};

const container = document.getElementById("root");
createRoot(container).render(<App />);
```

```js src/App.js
function Component() {
  return <button onClick={() => console.error('Some console error')}>Trigger console.error()</button>;
}

export default function App() {
  return <Component />;
}
```

:::info[交互示例]
[在官网运行此示例](https://react.dev/reference/react/captureOwnerStack#enhance-a-custom-error-overlay)
:::

## 故障排查 {#troubleshooting}

### 拥有者栈为 `null` {#the-owner-stack-is-null}

调用 `captureOwnerStack` 的位置在 React 控制的函数之外，例如在 `setTimeout` 回调中、`fetch` 调用之后或自定义 DOM 事件处理函数中。在渲染、Effect、React 事件处理函数和 React 错误处理函数（例如 `hydrateRoot#options.onCaughtError`）中，应该能够获取拥有者栈。

在下面的示例中，点击按钮会记录一个空的拥有者栈，因为 `captureOwnerStack` 是在自定义 DOM 事件处理函数期间调用的。必须更早地捕获拥有者栈，例如将 `captureOwnerStack` 的调用移到 Effect 主体中。

```js
import {captureOwnerStack, useEffect} from 'react';

export default function App() {
  useEffect(() => {
    // Should call `captureOwnerStack` here.
    function handleEvent() {
      // Calling it in a custom DOM event handler is too late.
      // The Owner Stack will be `null` at this point.
      console.log('Owner Stack: ', captureOwnerStack());
    }

    document.addEventListener('click', handleEvent);

    return () => {
      document.removeEventListener('click', handleEvent);
    }
  })

  return <button>Click me to see that Owner Stacks are not available in custom DOM event handlers</button>;
}
```

:::info[交互示例]
[在官网运行此示例](https://react.dev/reference/react/captureOwnerStack#the-owner-stack-is-null)
:::

### `captureOwnerStack` 不可用 {#captureownerstack-is-not-available}

`captureOwnerStack` 仅在开发构建中导出。在生产构建中，它为 `undefined`。如果 `captureOwnerStack` 在同时打包用于生产和开发的文件中使用，你应当通过命名空间导入，有条件地访问它。

```js
// Don't use named imports of `captureOwnerStack` in files that are bundled for development and production.
import {captureOwnerStack} from 'react';
// Use a namespace import instead and access `captureOwnerStack` conditionally.
import * as React from 'react';

if (process.env.NODE_ENV !== 'production') {
  const ownerStack = React.captureOwnerStack();
  console.log('Owner Stack', ownerStack);
}
```
