---
title: "resume"
slug: "reference/react-dom/server/resume"
original: "https://react.dev/reference/react-dom/server/resume"
sourceHash: "c32cc8179433563985a4d93add55d0721a79c64d39d65cd0c35e504af754daee"
---

<span id="react-resume-title"></span>

`resume` 将预渲染的 React 树流式输出为 [Readable Web Stream（Web 可读流）](https://developer.mozilla.org/en-US/docs/Web/API/ReadableStream)。

```js
const stream = await resume(reactNode, postponedState, options?)
```

:::info[注意]

该 API 依赖 [Web Streams](https://developer.mozilla.org/en-US/docs/Web/API/Streams_API)。对于 Node.js，应改用 [`resumeToPipeableStream`](/zh-doc-react/reference/react-dom/server/resumeToPipeableStream/)。

:::

## 参考 {#reference}

### resume(node, postponedState, options?) {#resume}

调用 `resume`，恢复预渲染的 React 树的渲染过程，将其作为 HTML 输出至 [Readable Web Stream](https://developer.mozilla.org/en-US/docs/Web/API/ReadableStream)。

```js
import { resume } from 'react-dom/server';
import {getPostponedState} from './storage';

async function handler(request, writable) {
  const postponed = await getPostponedState(request);
  const resumeStream = await resume(<App />, postponed);
  return resumeStream.pipeTo(writable)
}
```

[查看下方更多示例。](#usage)

#### 参数 {#parameters}

- `reactNode`：调用 `prerender` 时传入的 React 节点。例如 `<App />` 这样的 JSX 元素。该节点应代表整个文档，因此 `App` 组件应渲染 `<html>` 标签。
- `postponedState`：由[预渲染 API](/zh-doc-react/reference/react-dom/static/) 返回的不透明 `postpone` 对象，从此前存储它的位置（例如 Redis、文件或 S3）加载。
- **可选** `options`：包含流式渲染选项的对象。
  - **可选** `nonce`：用于允许脚本通过 [`script-src` 内容安全策略](https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Content-Security-Policy/script-src)的 [`nonce`](http://developer.mozilla.org/en-US/docs/Web/HTML/Element/script#nonce) 字符串。
  - **可选** `signal`：一个[中止信号](https://developer.mozilla.org/en-US/docs/Web/API/AbortSignal)，可用于[中止服务端渲染](/zh-doc-react/reference/react-dom/server/renderToReadableStream/#aborting-server-rendering)并在客户端渲染其余内容。
  - **可选** `onBrowserBailout`：当 React 从 [`browser()`](/zh-doc-react/reference/react-dom/browser/) 中恢复、保留 Suspense 后备内容交由浏览器替换时调用的回调。它接收一个描述仅在浏览器中渲染的 `Error`，以及一个包含 `componentStack` 的 `errorInfo` 对象。如果调用 `browser` 时传入了原因，可通过 `error.cause` 获取。默认情况下 React 不执行任何操作。[了解如何报告仅在浏览器中进行的渲染。](/zh-doc-react/reference/react-dom/browser/#reporting-browser-only-rendering-on-the-server)
  - **可选** `onError`：每当服务端发生错误时触发的回调，无论错误[可恢复](/zh-doc-react/reference/react-dom/server/renderToReadableStream/#recovering-from-errors-outside-the-shell)还是[不可恢复](/zh-doc-react/reference/react-dom/server/renderToReadableStream/#recovering-from-errors-inside-the-shell)。默认只调用 `console.error`。如果覆盖该回调以[记录崩溃报告](/zh-doc-react/reference/react-dom/server/renderToReadableStream/#logging-crashes-on-the-server)，请确保仍然调用 `console.error`。

#### 返回值 {#returns}

`resume` 返回一个 Promise：

- 如果 `resume` 成功生成了[外壳（shell）](/zh-doc-react/reference/react-dom/server/renderToReadableStream/#specifying-what-goes-into-the-shell)，该 Promise 会兑现为 [Readable Web Stream](https://developer.mozilla.org/en-US/docs/Web/API/ReadableStream)，可以将其通过管道连接至 [Writable Web Stream（Web 可写流）](https://developer.mozilla.org/en-US/docs/Web/API/WritableStream)。
- 如果外壳中发生错误，Promise 会以该错误被拒绝。

返回的流具有一个额外属性：

- `allReady`：一个 Promise，在全部渲染完成时兑现。对于[爬虫和静态生成](/zh-doc-react/reference/react-dom/server/renderToReadableStream/#waiting-for-all-content-to-load-for-crawlers-and-static-generation)，可以在返回响应前执行 `await stream.allReady`。这样就不会渐进式加载，而是由流包含最终 HTML。

#### 注意事项 {#caveats}

- `resume` 不接受 `bootstrapScripts`、`bootstrapScriptContent` 或 `bootstrapModules` 选项。应将这些选项传入生成 `postponedState` 的 `prerender` 调用。你也可以手动将启动内容注入可写流。
- `resume` 不接受 `identifierPrefix`，因为 `prerender` 和 `resume` 中的前缀必须一致。
- 由于无法向 prerender 提供 `nonce`，因此仅在未向 prerender 提供脚本的情况下，才应向 `resume` 提供 `nonce`。
- `resume` 从根节点开始重新渲染，直到找到未完全预渲染的组件。只有完整预渲染的组件（即组件及其子组件均已完成预渲染）才会被完全跳过。

## 用法 {#usage}

### 恢复预渲染 {#resuming-a-prerender}

:::info[交互示例]

以下保留原文实验代码。可在[官网对应章节](https://react.dev/reference/react-dom/server/resume#resuming-a-prerender)中运行交互示例。

:::

```js src/App.js hidden
```

```html public/index.html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Document</title>
</head>
<body>
  <iframe id="container"></iframe>
</body>
</html>
```

```js src/index.js
import {
  flushReadableStreamToFrame,
  getUser,
  Postponed,
  sleep,
} from "./demo-helpers";
import { StrictMode, Suspense, use, useEffect } from "react";
import { prerender } from "react-dom/static";
import { resume } from "react-dom/server";
import { hydrateRoot } from "react-dom/client";

function Header() {
  return <header>Me and my descendants can be prerendered</header>;
}

const { promise: cookies, resolve: resolveCookies } = Promise.withResolvers();

function Main() {
  const { sessionID } = use(cookies);
  const user = getUser(sessionID);

  useEffect(() => {
    console.log("reached interactivity!");
  }, []);

  return (
    <main>
      Hello, {user.name}!
      <button onClick={() => console.log("hydrated!")}>
        Clicking me requires hydration.
      </button>
    </main>
  );
}

function Shell({ children }) {
  // In a real app, this is where you would put your html and body.
  // We're just using tags here we can include in an existing body for demonstration purposes
  return (
    <html>
      <body>{children}</body>
    </html>
  );
}

function App() {
  return (
    <Shell>
      <Suspense fallback="loading header">
        <Header />
      </Suspense>
      <Suspense fallback="loading main">
        <Main />
      </Suspense>
    </Shell>
  );
}

async function main(frame) {
  // Layer 1
  const controller = new AbortController();
  const prerenderedApp = prerender(<App />, {
    signal: controller.signal,
    onError(error) {
      if (error instanceof Postponed) {
      } else {
        console.error(error);
      }
    },
  });
  // We're immediately aborting in a macrotask.
  // Any data fetching that's not available synchronously, or in a microtask, will not have finished.
  setTimeout(() => {
    controller.abort(new Postponed());
  });

  const { prelude, postponed } = await prerenderedApp;
  await flushReadableStreamToFrame(prelude, frame);

  // Layer 2
  // Just waiting here for demonstration purposes.
  // In a real app, the prelude and postponed state would've been serialized in Layer 1 and Layer would deserialize them.
  // The prelude content could be flushed immediately as plain HTML while
  // React is continuing to render from where the prerender left off.
  await sleep(2000);

  // You would get the cookies from the incoming HTTP request
  resolveCookies({ sessionID: "abc" });

  const stream = await resume(<App />, postponed);

  await flushReadableStreamToFrame(stream, frame);

  // Layer 3
  // Just waiting here for demonstration purposes.
  await sleep(2000);

  hydrateRoot(frame.contentWindow.document, <App />);
}

main(document.getElementById("container"));

```

```js src/demo-helpers.js
export async function flushReadableStreamToFrame(readable, frame) {
  const document = frame.contentWindow.document;
  const decoder = new TextDecoder();
  const reader = readable.getReader();

  while (true) {
    const {done, value} = await reader.read();
    if (done) {
      break;
    }
    const partialHTML = decoder.decode(value, {stream: true});
    document.write(partialHTML);
  }

  document.write(decoder.decode());
}

// This doesn't need to be an error.
// You can use any other means to check if an error during prerender was
// from an intentional abort or a real error.
export class Postponed extends Error {}

// We're just hardcoding a session here.
export function getUser(sessionID) {
  return {
    name: "Alice",
  };
}

export function sleep(timeoutMS) {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve();
    }, timeoutMS);
  });
}
```

### 延伸阅读 {#further-reading}

恢复渲染的行为类似于 `renderToReadableStream`。更多示例请参见 [`renderToReadableStream` 的用法部分](/zh-doc-react/reference/react-dom/server/renderToReadableStream/#usage)。

[`prerender` 的用法部分](/zh-doc-react/reference/react-dom/static/prerender/#usage)包含如何使用 `prerender` 的具体示例。
