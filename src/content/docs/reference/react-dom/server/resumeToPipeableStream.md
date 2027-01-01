---
title: "resumeToPipeableStream"
slug: "reference/react-dom/server/resumeToPipeableStream"
original: "https://react.dev/reference/react-dom/server/resumeToPipeableStream"
sourceHash: "cd6efe54393cd7b9c7123e9e5c21545b3c73569685b64c3fc2dde64cb5cc41d5"
---

<span id="react-resumetopipeablestream-title"></span>

`resumeToPipeableStream` 将预渲染的 React 树流式输出为可通过管道连接的 [Node.js Stream（Node.js 流）](https://nodejs.org/api/stream.html)。

```js
const {pipe, abort} = await resumeToPipeableStream(reactNode, postponedState, options?)
```

:::info[注意]

此 API 专用于 Node.js。Deno 和现代边缘运行时等支持 [Web Streams](https://developer.mozilla.org/en-US/docs/Web/API/Streams_API) 的环境，应改用 [`resume`](/zh-doc-react/reference/react-dom/server/resume/)。

:::

## 参考 {#reference}

### resumeToPipeableStream(node, postponed, options?) {#resume-to-pipeable-stream}

调用 `resumeToPipeableStream`，恢复预渲染的 React 树的渲染过程，将其作为 HTML 输出至 [Node.js Stream](https://nodejs.org/api/stream.html#writable-streams)。

```js
import { resumeToPipeableStream } from 'react-dom/server';
import {getPostponedState} from './storage';

async function handler(request, response) {
  const postponed = await getPostponedState(request);
  const {pipe} = resumeToPipeableStream(<App />, postponed, {
    onShellReady: () => {
      pipe(response);
    }
  });
}
```

[查看下方更多示例。](#usage)

#### 参数 {#parameters}

- `reactNode`：调用 `prerender` 时传入的 React 节点。例如 `<App />` 这样的 JSX 元素。该节点应代表整个文档，因此 `App` 组件应渲染 `<html>` 标签。
- `postponedState`：由[预渲染 API](/zh-doc-react/reference/react-dom/static/) 返回的不透明 `postpone` 对象，从此前存储它的位置（例如 Redis、文件或 S3）加载。
- **可选** `options`：包含流式渲染选项的对象。
  - **可选** `nonce`：用于允许脚本通过 [`script-src` 内容安全策略](https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Content-Security-Policy/script-src)的 [`nonce`](http://developer.mozilla.org/en-US/docs/Web/HTML/Element/script#nonce) 字符串。
  - **可选** `onAllReady`：全部渲染完成时触发的回调，包括外壳和所有附加内容。对于爬虫和静态生成，可以在这里而非 `onShellReady` 中调用 `pipe`。流将包含最终 HTML。
  - **可选** `onBrowserBailout`：当 React 从 [`browser()`](/zh-doc-react/reference/react-dom/browser/) 中恢复、保留 Suspense 后备内容交由浏览器替换时调用的回调。它接收一个描述仅在浏览器中渲染的 `Error`，以及一个包含 `componentStack` 的 `errorInfo` 对象。如果调用 `browser` 时传入了原因，可通过 `error.cause` 获取。默认情况下 React 不执行任何操作。[了解如何报告仅在浏览器中进行的渲染。](/zh-doc-react/reference/react-dom/browser/#reporting-browser-only-rendering-on-the-server)
  - **可选** `onError`：每当服务端发生错误时触发的回调，无论错误[可恢复](/zh-doc-react/reference/react-dom/server/renderToReadableStream/#recovering-from-errors-outside-the-shell)还是[不可恢复](/zh-doc-react/reference/react-dom/server/renderToReadableStream/#recovering-from-errors-inside-the-shell)。默认只调用 `console.error`。如果覆盖该回调以[记录崩溃报告](/zh-doc-react/reference/react-dom/server/renderToReadableStream/#logging-crashes-on-the-server)，请确保仍然调用 `console.error`。
  - **可选** `onShellReady`：在[外壳](/zh-doc-react/reference/react-dom/server/renderToPipeableStream/#specifying-what-goes-into-the-shell)完成后立即触发的回调。可以在这里调用 `pipe` 开始流式传输。React 会在外壳之后[流式传输附加内容](/zh-doc-react/reference/react-dom/server/renderToPipeableStream/#streaming-more-content-as-it-loads)，同时发送内联 `<script>` 标签，用实际内容替换 HTML 中的加载后备内容。
  - **可选** `onShellError`：渲染外壳时发生错误后触发的回调，接收该错误作为参数。此时流尚未输出任何字节，且 `onShellReady` 和 `onAllReady` 都不会被调用，因此可以[输出后备 HTML 外壳](/zh-doc-react/reference/react-dom/server/renderToPipeableStream/#recovering-from-errors-inside-the-shell)或使用 prelude。

#### 返回值 {#returns}

`resumeToPipeableStream` 返回一个包含两个方法的对象：

- `pipe` 将 HTML 输出到指定的 [Writable Node.js Stream（Node.js 可写流）](https://nodejs.org/api/stream.html#writable-streams) 中。若希望启用流式传输，请在 `onShellReady` 中调用 `pipe`；对于爬虫和静态生成，则在 `onAllReady` 中调用。
- `abort` 让你[中止服务端渲染](/zh-doc-react/reference/react-dom/server/renderToPipeableStream/#aborting-server-rendering)，并在客户端渲染其余内容。

#### 注意事项 {#caveats}

- `resumeToPipeableStream` 不接受 `bootstrapScripts`、`bootstrapScriptContent` 或 `bootstrapModules` 选项。应将这些选项传入生成 `postponedState` 的 `prerender` 调用。你也可以手动将启动内容注入可写流。
- `resumeToPipeableStream` 不接受 `identifierPrefix`，因为 `prerender` 和 `resumeToPipeableStream` 中的前缀必须一致。
- 由于无法向 prerender 提供 `nonce`，因此仅在未向 prerender 提供脚本的情况下，才应向 `resumeToPipeableStream` 提供 `nonce`。
- `resumeToPipeableStream` 从根节点开始重新渲染，直到找到未完全预渲染的组件。只有完整预渲染的组件（即组件及其子组件均已完成预渲染）才会被完全跳过。

## 用法 {#usage}

### 延伸阅读 {#further-reading}

恢复渲染的行为类似于 `renderToReadableStream`。更多示例请参见 [`renderToReadableStream` 的用法部分](/zh-doc-react/reference/react-dom/server/renderToReadableStream/#usage)。

[`prerender` 的用法部分](/zh-doc-react/reference/react-dom/static/prerender/#usage)包含如何使用 `prerenderToNodeStream` 的具体示例。
