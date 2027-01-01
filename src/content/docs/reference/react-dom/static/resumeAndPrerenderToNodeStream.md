---
title: "resumeAndPrerenderToNodeStream"
slug: "reference/react-dom/static/resumeAndPrerenderToNodeStream"
original: "https://react.dev/reference/react-dom/static/resumeAndPrerenderToNodeStream"
sourceHash: "8489be2ede3b9493e64c5cf1f117e2b9e5be3162be8c82ed75b2ed8c06d0c4e8"
---

<span id="react-resumeAndPrerenderToNodeStream-title"></span>

`resumeAndPrerenderToNodeStream` 使用 [Node.js 流](https://nodejs.org/api/stream.html)，继续将已预渲染的 React 树渲染为静态 HTML 字符串。

```js
const {prelude, postponed} = await resumeAndPrerenderToNodeStream(reactNode, postponedState, options?)
```

:::info[注意]

此 API 专用于 Node.js。支持 [Web Streams](https://developer.mozilla.org/en-US/docs/Web/API/Streams_API) 的环境（例如 Deno 和现代边缘运行时）应改用 [`prerender`](/zh-doc-react/reference/react-dom/static/prerender/)。

:::

## 参考 {#reference}

### resumeAndPrerenderToNodeStream(reactNode, postponedState, options?) {#resumeandprerendertolnodestream}

调用 `resumeAndPrerenderToNodeStream` 继续将已预渲染的 React 树渲染为静态 HTML 字符串。

```js
import { resumeAndPrerenderToNodeStream } from 'react-dom/static';
import { getPostponedState } from 'storage';

async function handler(request, writable) {
  const postponedState = getPostponedState(request);
  const { prelude } = await resumeAndPrerenderToNodeStream(<App />, JSON.parse(postponedState));
  prelude.pipe(writable);
}
```

在客户端调用 [`hydrateRoot`](/zh-doc-react/reference/react-dom/client/hydrateRoot/)，使服务端生成的 HTML 具备交互能力。

[查看下方更多示例。](#usage)

#### 参数 {#parameters}

- `reactNode`：调用 `prerender`（或上一次调用 `resumeAndPrerenderToNodeStream`）时传入的 React 节点。例如 JSX 元素 `<App />`。它应当表示整个文档，因此 `App` 组件应渲染 `<html>` 标签。
- `postponedState`：[预渲染 API](/zh-doc-react/reference/react-dom/static/) 返回的不透明 `postpone` 对象，从之前保存它的位置读取（例如 Redis、文件或 S3）。
- **可选** `options`：包含流式渲染选项的对象。
  - **可选** `signal`：[中止信号](https://developer.mozilla.org/en-US/docs/Web/API/AbortSignal)，允许你 [中止服务端渲染](/zh-doc-react/reference/react-dom/server/renderToPipeableStream/#aborting-server-rendering) 并在客户端渲染剩余内容。
  - **可选** `onBrowserBailout`：React 从 [`browser()`](/zh-doc-react/reference/react-dom/browser/) 恢复、留下 Suspense 的回退内容等待浏览器替换时调用的回调。它接收描述仅浏览器渲染情况的 `Error`，以及包含 `componentStack` 的 `errorInfo` 对象。如果向 `browser` 传入了原因，则可通过 `error.cause` 获取。默认情况下 React 不做任何处理。[了解如何报告仅浏览器渲染。](/zh-doc-react/reference/react-dom/browser/#reporting-browser-only-rendering-on-the-server)
  - **可选** `onError`：每当服务端发生错误时触发，无论错误是 [可恢复的](/zh-doc-react/reference/react-dom/server/renderToPipeableStream/#recovering-from-errors-outside-the-shell) 还是 [不可恢复的](/zh-doc-react/reference/react-dom/server/renderToPipeableStream/#recovering-from-errors-inside-the-shell)。默认仅调用 `console.error`。如果覆盖它来 [记录崩溃报告](/zh-doc-react/reference/react-dom/server/renderToPipeableStream/#logging-crashes-on-the-server)，请确保仍然调用 `console.error`。

#### 返回值 {#returns}

`resumeAndPrerenderToNodeStream` 返回一个 Promise：

- 如果渲染成功，Promise 将兑现为包含以下属性的对象：
  - `prelude`：包含 HTML 的 [Web Stream（Web 流）](https://developer.mozilla.org/en-US/docs/Web/API/Streams_API)。可以用此流分块发送响应，也可以将整个流读取为字符串。
  - `postponed`：可序列化为 JSON 的不透明对象。如果 `resumeAndPrerenderToNodeStream` 被中止，可将此对象传递给 [`resumeToPipeableStream`](/zh-doc-react/reference/react-dom/server/resumeToPipeableStream/) 或 [`resumeAndPrerenderToNodeStream`](https://react.dev/reference/react-dom/static/resumeAndPrerenderToNodeStream)。
- 如果渲染失败，Promise 将被拒绝。[利用这一点输出备用外壳。](/zh-doc-react/reference/react-dom/server/renderToReadableStream/#recovering-from-errors-inside-the-shell)

:::info[译注]
此处原文将 `prelude` 描述为 Web Stream，与页面开头的 Node.js Stream 描述不一致；此处保留原文表述。
:::

#### 注意事项 {#caveats}

预渲染不支持 `nonce` 选项。Nonce 必须对每个请求都是唯一的。如果使用 nonce 通过 [CSP](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CSP) 保护应用，将 nonce 值直接包含在预渲染结果中既不恰当也不安全。

### 何时应该使用 `resumeAndPrerenderToNodeStream`？ {#when-to-use-prerender}

:::info[注意]

静态 `resumeAndPrerenderToNodeStream` API 用于服务端静态生成（SSG）。与 `renderToString` 不同，`resumeAndPrerenderToNodeStream` 在所有数据加载完成后才兑现。这使它适合为完整页面生成静态 HTML，包括需要借助 Suspense 获取的数据。若要在内容加载时进行流式输出，请使用 [renderToReadableStream](/zh-doc-react/reference/react-dom/server/renderToReadableStream/) 等流式服务端渲染（SSR）API。

`resumeAndPrerenderToNodeStream` 可以被中止，然后再次使用 `resumeAndPrerenderToNodeStream` 继续预渲染，或通过 `resume` 恢复渲染，从而支持部分预渲染。

:::

## 用法 {#usage}

### 延伸阅读 {#further-reading}

`resumeAndPrerenderToNodeStream` 与 [`prerender`](/zh-doc-react/reference/react-dom/static/prerender/) 的行为类似，但它可用于继续此前已启动又被中止的预渲染过程。

关于恢复预渲染树的更多信息，请参阅 [resume 文档](/zh-doc-react/reference/react-dom/server/resume/#resuming-a-prerender)。
