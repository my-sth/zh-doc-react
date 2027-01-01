---
title: "preconnect"
slug: "reference/react-dom/preconnect"
original: "https://react.dev/reference/react-dom/preconnect"
sourceHash: "a4e9d5d7534b30fdb47ca6a799db73f40802971fa31647a994fb8ce6404905e5"
---

<span id="react-preconnect-title"></span>

`preconnect` 让你提前连接到预计需要从中加载资源的服务器。

```js
preconnect("https://example.com");
```

## 参考 {#reference}

### `preconnect(href)` {#preconnect}

要提前连接到某个主机，请调用 `react-dom` 中的 `preconnect` 函数。

```js
import { preconnect } from 'react-dom';

function AppRoot() {
  preconnect("https://example.com");
  // ...
}

```

[参阅下方更多示例。](#usage)

`preconnect` 函数向浏览器提供一个提示，表明浏览器应当建立与指定服务器的连接。如果浏览器选择这样做，就能加快从该服务器加载资源的速度。

#### 参数 {#parameters}

- `href`：字符串。要连接的服务器的 URL。

#### 返回值 {#returns}

`preconnect` 不返回任何值。

#### 注意事项 {#caveats}

- 对同一服务器多次调用 `preconnect` 与只调用一次的效果相同。
- 在浏览器中，你可以在任何情况下调用 `preconnect`，例如在渲染组件时、Effect 中或事件处理函数中。
- 在服务端渲染或渲染 Server Components 时，只有在组件渲染过程中或源自组件渲染的异步上下文中调用 `preconnect` 才会生效。其他调用都会被忽略。
- 如果你已经知道将要使用的具体资源，可以改用[其他函数](/zh-doc-react/reference/react-dom/#resource-preloading-apis)，立即开始加载相应资源。
- 提前连接网页自身所在的服务器没有收益，因为在发出该提示时，连接已经建立。

## 用法 {#usage}

### 在渲染时提前连接 {#preconnecting-when-rendering}

如果你知道某个组件的子组件将从该主机加载外部资源，请在渲染该组件时调用 `preconnect`。

```js
import { preconnect } from 'react-dom';

function AppRoot() {
  preconnect("https://example.com");
  return ...;
}
```

### 在事件处理函数中提前连接 {#preconnecting-in-an-event-handler}

在切换到需要外部资源的页面或状态之前，在事件处理函数中调用 `preconnect`。与渲染新页面或状态时再调用相比，这能让连接更早开始建立。

```js
import { preconnect } from 'react-dom';

function CallToAction() {
  const onClick = () => {
    preconnect('http://example.com');
    startWizard();
  }
  return (
    <button onClick={onClick}>Start Wizard</button>
  );
}
```
