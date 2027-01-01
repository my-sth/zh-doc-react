---
title: "服务端 React DOM API"
slug: "reference/react-dom/server"
original: "https://react.dev/reference/react-dom/server"
sourceHash: "b2429f2316fd26e2130554c345b921dd87a23f8384a485273186c0d7114f06b7"
---

`react-dom/server` API 允许你在服务端将 React 组件渲染成 HTML。这些 API 只在服务端的应用最顶层使用，用于生成初始 HTML。[框架](/zh-doc-react/learn/creating-a-react-app/#full-stack-frameworks)可能会替你调用它们。绝大多数组件无需导入或使用这些 API。

## 适用于 Web Streams 的服务端 API {#server-apis-for-web-streams}

这些方法仅在支持 [Web Streams](https://developer.mozilla.org/en-US/docs/Web/API/Streams_API) 的环境中可用，包括浏览器、Deno 和某些现代 Edge 运行时：

- [`renderToReadableStream`](/zh-doc-react/reference/react-dom/server/renderToReadableStream/) 将 React 树渲染为[可读的 Web Stream](https://developer.mozilla.org/en-US/docs/Web/API/ReadableStream)。
- [`resume`](/zh-doc-react/reference/react-dom/server/resume/) 恢复 [`prerender`](/zh-doc-react/reference/react-dom/static/prerender/) 的预渲染过程，输出[可读的 Web Stream](https://developer.mozilla.org/en-US/docs/Web/API/ReadableStream)。

:::info[注意]
出于兼容性的考虑，Node.js 也包含这些方法，但由于性能较差，不建议使用。请改用 [Node.js 专用 API](#server-apis-for-nodejs-streams)。
:::

## 适用于 Node.js Streams 的服务端 API {#server-apis-for-nodejs-streams}

这些方法仅在支持 [Node.js Streams](https://nodejs.org/api/stream.html) 的环境中可用：

- [`renderToPipeableStream`](/zh-doc-react/reference/react-dom/server/renderToPipeableStream/) 将 React 树渲染为可通过 pipe 传输的 [Node.js Stream](https://nodejs.org/api/stream.html)。
- [`resumeToPipeableStream`](/zh-doc-react/reference/react-dom/server/resumeToPipeableStream/) 恢复 [`prerenderToNodeStream`](/zh-doc-react/reference/react-dom/static/prerenderToNodeStream/) 的预渲染过程，输出可通过 pipe 传输的 [Node.js Stream](https://nodejs.org/api/stream.html)。

## 适用于不支持流式传输环境的旧版服务端 API {#legacy-server-apis-for-non-streaming-environments}

这些方法可以在不支持流的环境中使用：

- [`renderToString`](/zh-doc-react/reference/react-dom/server/renderToString/) 将 React 树渲染为字符串。
- [`renderToStaticMarkup`](/zh-doc-react/reference/react-dom/server/renderToStaticMarkup/) 将不具备交互能力的 React 树渲染为字符串。

与流式 API 相比，它们的功能有限。
