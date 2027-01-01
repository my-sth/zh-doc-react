---
title: "React DOM 静态 API"
slug: "reference/react-dom/static"
original: "https://react.dev/reference/react-dom/static"
sourceHash: "b51de9f347a0b95fa13890806e7275675e1c125cc22201708f0757013374af39"
---

<span id="static-react-dom-apis"></span>

`react-dom/static` API 让你能够为 React 组件生成静态 HTML。与流式渲染 API 相比，它们的功能有限。[框架](/zh-doc-react/learn/creating-a-react-app/#full-stack-frameworks) 可能会代为调用这些 API。绝大多数组件不需要导入或使用它们。

## Web Streams 静态 API {#static-apis-for-web-streams}

这些方法仅适用于支持 [Web Streams](https://developer.mozilla.org/en-US/docs/Web/API/Streams_API) 的环境，包括浏览器、Deno 和某些现代边缘运行时：

- [`prerender`](/zh-doc-react/reference/react-dom/static/prerender/) 将 React 树渲染为静态 HTML 的 [Web 可读流](https://developer.mozilla.org/en-US/docs/Web/API/ReadableStream)。
- [`resumeAndPrerender`](/zh-doc-react/reference/react-dom/static/resumeAndPrerender/) 继续将已预渲染的 React 树渲染为静态 HTML 的 [Web 可读流](https://developer.mozilla.org/en-US/docs/Web/API/ReadableStream)。

为了兼容性，Node.js 也提供这些方法，但它们的性能较差，不推荐使用。请改用 [Node.js 专用 API](#static-apis-for-nodejs-streams)。

## Node.js Streams 静态 API {#static-apis-for-nodejs-streams}

这些方法仅适用于提供 [Node.js Streams](https://nodejs.org/api/stream.html) 的环境：

- [`prerenderToNodeStream`](/zh-doc-react/reference/react-dom/static/prerenderToNodeStream/) 将 React 树渲染为静态 HTML 的 [Node.js 流](https://nodejs.org/api/stream.html)。
- [`resumeAndPrerenderToNodeStream`](/zh-doc-react/reference/react-dom/static/resumeAndPrerenderToNodeStream/) 继续将已预渲染的 React 树渲染为静态 HTML 的 [Node.js 流](https://nodejs.org/api/stream.html)。
