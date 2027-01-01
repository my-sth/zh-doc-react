---
title: "prefetchDNS"
slug: "reference/react-dom/prefetchDNS"
original: "https://react.dev/reference/react-dom/prefetchDNS"
sourceHash: "d089fd3ec97a36c6dbc0eff3bc15ced9c68f86af8003ec9ea39dcc58624cab09"
---

<span id="react-prefetchdns-title"></span>

`prefetchDNS` 让你提前查找预计需要从中加载资源的服务器的 IP 地址。

```js
prefetchDNS("https://example.com");
```

## 参考 {#reference}

### `prefetchDNS(href)` {#prefetchdns}

要查找某个主机的 IP 地址，请调用 `react-dom` 中的 `prefetchDNS` 函数。

```js
import { prefetchDNS } from 'react-dom';

function AppRoot() {
  prefetchDNS("https://example.com");
  // ...
}

```

[参阅下方更多示例。](#usage)

`prefetchDNS` 函数向浏览器提供一个提示，表明浏览器应当查找指定服务器的 IP 地址。如果浏览器选择这样做，就能加快从该服务器加载资源的速度。

#### 参数 {#parameters}

- `href`：字符串。要连接的服务器的 URL。

#### 返回值 {#returns}

`prefetchDNS` 不返回任何值。

#### 注意事项 {#caveats}

- 对同一服务器多次调用 `prefetchDNS` 与只调用一次的效果相同。
- 在浏览器中，你可以在任何情况下调用 `prefetchDNS`，例如在渲染组件时、Effect 中或事件处理函数中。
- 在服务端渲染或渲染 Server Components 时，只有在组件渲染过程中或源自组件渲染的异步上下文中调用 `prefetchDNS` 才会生效。其他调用都会被忽略。
- 如果你已经知道将要使用的具体资源，可以改用[其他函数](/zh-doc-react/reference/react-dom/#resource-preloading-apis)，立即开始加载相应资源。
- 对网页自身所在的服务器提前执行 DNS 查询没有收益，因为在发出该提示时，地址已经查找完毕。
- 与 [`preconnect`](/zh-doc-react/reference/react-dom/preconnect/) 相比，如果你需要推测性地连接大量域名，`prefetchDNS` 可能更合适，因为提前建立连接所产生的开销可能超过其收益。

## 用法 {#usage}

### 在渲染时提前解析 DNS {#prefetching-dns-when-rendering}

如果你知道某个组件的子组件将从该主机加载外部资源，请在渲染该组件时调用 `prefetchDNS`。

```js
import { prefetchDNS } from 'react-dom';

function AppRoot() {
  prefetchDNS("https://example.com");
  return ...;
}
```

### 在事件处理函数中提前解析 DNS {#prefetching-dns-in-an-event-handler}

在切换到需要外部资源的页面或状态之前，在事件处理函数中调用 `prefetchDNS`。与渲染新页面或状态时再调用相比，这能让解析过程更早开始。

```js
import { prefetchDNS } from 'react-dom';

function CallToAction() {
  const onClick = () => {
    prefetchDNS('http://example.com');
    startWizard();
  }
  return (
    <button onClick={onClick}>Start Wizard</button>
  );
}
```
