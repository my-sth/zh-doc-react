---
title: "renderToString"
slug: "reference/react-dom/server/renderToString"
original: "https://react.dev/reference/react-dom/server/renderToString"
sourceHash: "fcd5538e516c1a84fb0205f9a278ba4ffdf253daf7218e98e34fe37b6a3d7ba1"
---

<span id="react-rendertostring-title"></span>

:::danger[陷阱]

`renderToString` 不支持流式传输或等待数据。[参见替代方案。](#alternatives)

:::

`renderToString` 将 React 树渲染为 HTML 字符串。

```js
const html = renderToString(reactNode, options?)
```

## 参考 {#reference}

### renderToString(reactNode, options?) {#rendertostring}

在服务端调用 `renderToString`，将应用渲染为 HTML。

```js
import { renderToString } from 'react-dom/server';

const html = renderToString(<App />);
```

在客户端，调用 [`hydrateRoot`](/zh-doc-react/reference/react-dom/client/hydrateRoot/)，使服务端生成的 HTML 可交互。

[查看下方更多示例。](#usage)

#### 参数 {#parameters}

- `reactNode`：要渲染为 HTML 的 React 节点。例如 `<App />` 这样的 JSX 节点。
- **可选** `options`：服务端渲染的配置对象。
  - **可选** `identifierPrefix`：React 为 [`useId`](/zh-doc-react/reference/react/useId/) 生成的 ID 使用的字符串前缀。同一页面使用多个根节点时，可用它避免冲突。必须与传给 [`hydrateRoot`](/zh-doc-react/reference/react-dom/client/hydrateRoot/#parameters) 的前缀一致。

#### 返回值 {#returns}

HTML 字符串。

#### 注意事项 {#caveats}

- `renderToString` 对 Suspense 的支持有限。如果组件挂起，`renderToString` 会立即将其后备内容作为 HTML 发送。
- `renderToString` 可以在浏览器中运行，但[不建议在客户端代码中使用](#removing-rendertostring-from-the-client-code)。

## 用法 {#usage}

### 将 React 树渲染为 HTML 字符串 {#rendering-a-react-tree-as-html-to-a-string}

调用 `renderToString`，将应用渲染为 HTML 字符串，这样就可以通过服务端响应发送它：

```js {5-6}
import { renderToString } from 'react-dom/server';

// The route handler syntax depends on your backend framework
app.use('/', (request, response) => {
  const html = renderToString(<App />);
  response.send(html);
});
```

这将生成 React 组件初始的不可交互 HTML 输出。在客户端，需要调用 [`hydrateRoot`](/zh-doc-react/reference/react-dom/client/hydrateRoot/)，对服务端生成的 HTML 进行 *hydration（激活）*，使其可交互。

:::danger[陷阱]

`renderToString` 不支持流式传输或等待数据。[参见替代方案。](#alternatives)

:::

## 替代方案 {#alternatives}

### 在服务端从 renderToString 迁移至流式渲染 {#migrating-from-rendertostring-to-a-streaming-method-on-the-server}

`renderToString` 会立即返回字符串，因此不支持边加载内容边流式传输。

条件允许时，我们推荐使用以下功能完备的替代方案：

- 如果使用 Node.js，请使用 [`renderToPipeableStream`](/zh-doc-react/reference/react-dom/server/renderToPipeableStream/)。
- 如果使用 Deno 或支持 [Web Streams](https://developer.mozilla.org/en-US/docs/Web/API/Streams_API) 的现代边缘运行时，请使用 [`renderToReadableStream`](/zh-doc-react/reference/react-dom/server/renderToReadableStream/)。

如果服务端环境不支持流，可以继续使用 `renderToString`。

### 在服务端从 renderToString 迁移至静态预渲染 {#migrating-from-rendertostring-to-a-static-prerender-on-the-server}

`renderToString` 会立即返回字符串，因此在生成静态 HTML 时，不支持等待数据加载完成。

我们推荐使用以下功能完备的替代方案：

- 如果使用 Node.js，请使用 [`prerenderToNodeStream`](/zh-doc-react/reference/react-dom/static/prerenderToNodeStream/)。
- 如果使用 Deno 或支持 [Web Streams](https://developer.mozilla.org/en-US/docs/Web/API/Streams_API) 的现代边缘运行时，请使用 [`prerender`](/zh-doc-react/reference/react-dom/static/prerender/)。

如果静态站点生成环境不支持流，可以继续使用 `renderToString`。

### 从客户端代码中移除 renderToString {#removing-rendertostring-from-the-client-code}

有时，开发者会在客户端使用 `renderToString` 将某个组件转换为 HTML。

```js {1-2}
// 🚩 Unnecessary: using renderToString on the client
import { renderToString } from 'react-dom/server';

const html = renderToString(<MyIcon />);
console.log(html); // For example, "<svg>...</svg>"
```

**在客户端**导入 `react-dom/server` 会不必要地增加打包体积，应避免这样做。如果需要在浏览器中将组件渲染为 HTML，请使用 [`createRoot`](/zh-doc-react/reference/react-dom/client/createRoot/)，并从 DOM 中读取 HTML：

```js
import { createRoot } from 'react-dom/client';
import { flushSync } from 'react-dom';

const div = document.createElement('div');
const root = createRoot(div);
flushSync(() => {
  root.render(<MyIcon />);
});
console.log(div.innerHTML); // For example, "<svg>...</svg>"
```

这里必须调用 [`flushSync`](/zh-doc-react/reference/react-dom/flushSync/)，以确保在读取 DOM 的 [`innerHTML`](https://developer.mozilla.org/en-US/docs/Web/API/Element/innerHTML) 属性前，DOM 已完成更新。

## 故障排查 {#troubleshooting}

### 组件挂起时，HTML 始终包含后备内容 {#when-a-component-suspends-the-html-always-contains-a-fallback}

`renderToString` 并不完整支持 Suspense。

如果某个组件挂起（例如，它通过 [`lazy`](/zh-doc-react/reference/react/lazy/) 定义，或者正在获取数据），`renderToString` 不会等待其内容就绪。它会找到该组件上方最近的 [`<Suspense>`](/zh-doc-react/reference/react/Suspense/) 边界，并将该边界的 `fallback` prop 渲染到 HTML 中。真正的内容要等客户端代码加载后才会出现。

为解决这个问题，请使用上述任一[推荐的流式方案](#alternatives)。在服务端渲染时，它们可以在服务端内容陆续就绪后分块流式发送，使用户在客户端代码加载前就能看到页面逐步填充。在静态站点生成时，它们可以等待所有内容就绪，再生成静态 HTML。
