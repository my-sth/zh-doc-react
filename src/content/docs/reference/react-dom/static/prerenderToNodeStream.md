---
title: "prerenderToNodeStream"
slug: "reference/react-dom/static/prerenderToNodeStream"
original: "https://react.dev/reference/react-dom/static/prerenderToNodeStream"
sourceHash: "0d265c4db1aea1529675fbc66be729512f43103b657d20d7b9fe282dd643efd9"
---

<span id="react-prerenderToNodeStream-title"></span>

`prerenderToNodeStream` 使用 [Node.js 流](https://nodejs.org/api/stream.html) 将 React 树渲染为静态 HTML 字符串。

```js
const {prelude, postponed} = await prerenderToNodeStream(reactNode, options?)
```

:::info[注意]

此 API 专用于 Node.js。支持 [Web Streams](https://developer.mozilla.org/en-US/docs/Web/API/Streams_API) 的环境（例如 Deno 和现代边缘运行时）应改用 [`prerender`](/zh-doc-react/reference/react-dom/static/prerender/)。

:::

## 参考 {#reference}

### prerenderToNodeStream(reactNode, options?) {#prerender}

调用 `prerenderToNodeStream` 将应用渲染为静态 HTML。

```js
import { prerenderToNodeStream } from 'react-dom/static';

// The route handler syntax depends on your backend framework
app.use('/', async (request, response) => {
  const { prelude } = await prerenderToNodeStream(<App />, {
    bootstrapScripts: ['/main.js'],
  });

  response.setHeader('Content-Type', 'text/plain');
  prelude.pipe(response);
});
```

在客户端调用 [`hydrateRoot`](/zh-doc-react/reference/react-dom/client/hydrateRoot/)，使服务端生成的 HTML 具备交互能力。

[查看下方更多示例。](#usage)

#### 参数 {#parameters}

- `reactNode`：要渲染为 HTML 的 React 节点。例如 JSX 节点 `<App />`。它应当表示整个文档，因此 App 组件应渲染 `<html>` 标签。
- **可选** `options`：包含静态生成选项的对象。
  - **可选** `bootstrapScriptContent`：如果指定，该字符串会放入内联 `<script>` 标签。
  - **可选** `bootstrapScripts`：字符串 URL 数组，用于指定页面中输出的 `<script>` 标签。用它来引入调用 [`hydrateRoot`](/zh-doc-react/reference/react-dom/client/hydrateRoot/) 的脚本。如果不希望在客户端运行 React，可以省略。
  - **可选** `bootstrapModules`：类似 `bootstrapScripts`，但输出的是 [`<script type="module">`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules)。
  - **可选** `identifierPrefix`：React 为 [`useId`](/zh-doc-react/reference/react/useId/) 生成的 ID 使用的字符串前缀。在同一页面使用多个根节点时可避免冲突。必须与传给 [`hydrateRoot`](/zh-doc-react/reference/react-dom/client/hydrateRoot/#parameters) 的前缀相同。
  - **可选** `importMap`：具有 `imports` 和 `scopes` 属性的 [导入映射（import map）](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/script/type/importmap) 对象。React 在任何模块脚本之前输出内联 `<script type="importmap">` 标签，使 `<script type="module">` 标签（例如来自 `bootstrapModules`）能使用裸模块说明符。
  - **可选** `maxHeadersLength`：传入 `onHeaders` 的响应头内容的最大总长度，以 UTF-16 代码单元计量。默认为 2000。达到上限后，React 停止向响应头添加资源提示。
  - **可选** `namespaceURI`：流的根 [命名空间 URI](https://developer.mozilla.org/en-US/docs/Web/API/Document/createElementNS#important_namespace_uris) 字符串。默认为普通 HTML。SVG 使用 `'http://www.w3.org/2000/svg'`，MathML 使用 `'http://www.w3.org/1998/Math/MathML'`。
  - **可选** `onBrowserBailout`：React 从 [`browser()`](/zh-doc-react/reference/react-dom/browser/) 恢复、留下 Suspense 的回退内容等待浏览器替换时调用的回调。它接收描述仅浏览器渲染情况的 `Error`，以及包含 `componentStack` 的 `errorInfo` 对象。如果向 `browser` 传入了原因，则可通过 `error.cause` 获取。默认情况下 React 不做任何处理。[了解如何报告仅浏览器渲染。](/zh-doc-react/reference/react-dom/browser/#reporting-browser-only-rendering-on-the-server)
  - **可选** `onError`：每当服务端发生错误时触发，无论错误是 [可恢复的](/zh-doc-react/reference/react-dom/server/renderToPipeableStream/#recovering-from-errors-outside-the-shell) 还是 [不可恢复的](/zh-doc-react/reference/react-dom/server/renderToPipeableStream/#recovering-from-errors-inside-the-shell)。默认仅调用 `console.error`。如果覆盖它来 [记录崩溃报告](/zh-doc-react/reference/react-dom/server/renderToPipeableStream/#logging-crashes-on-the-server)，请确保仍然调用 `console.error`。也可以在外壳输出之前用它 [调整状态码](/zh-doc-react/reference/react-dom/server/renderToPipeableStream/#setting-the-status-code)。
  - **可选** `onHeaders`：React 确定文档的资源提示（例如预连接及样式表、字体或高优先级图片的预加载）时触发的回调。它接收一个对象，其中 `Link` 属性包含相应的 [`Link` 响应头](https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/link) 的值，因此可以将其作为 HTTP 响应头发送，或者作为 [103 Early Hints](https://developer.mozilla.org/en-US/docs/Web/HTTP/Status/103) 响应发送。即使没有需要发送的资源提示，React 也会调用它。响应头内容受到 `maxHeadersLength` 的限制。
  - **可选** `progressiveChunkSize`：每个数据块的字节数。[了解默认的启发式策略。](https://github.com/react/react/blob/14c2be8dac2d5482fda8a0906a31d239df8551fc/packages/react-server/src/ReactFizzServer.js#L210-L225)
  - **可选** `signal`：[中止信号](https://developer.mozilla.org/en-US/docs/Web/API/AbortSignal)，允许你 [中止预渲染](#aborting-prerendering) 并在客户端渲染剩余内容。

#### 返回值 {#returns}

`prerenderToNodeStream` 返回一个 Promise：

- 如果渲染成功，Promise 将兑现为包含以下属性的对象：
  - `prelude`：包含 HTML 的 [Node.js 流](https://nodejs.org/api/stream.html)。可以用此流分块发送响应，也可以将整个流读取为字符串。
  - `postponed`：可序列化为 JSON 的不透明对象。如果 `prerenderToNodeStream` 尚未完成，可将此对象传递给 [`resumeToPipeableStream`](/zh-doc-react/reference/react-dom/server/resumeToPipeableStream/)。否则为 `null`，表示 `prelude` 已包含全部内容，无需恢复渲染。
- 如果渲染失败，Promise 将被拒绝。[利用这一点输出备用外壳。](/zh-doc-react/reference/react-dom/server/renderToPipeableStream/#recovering-from-errors-inside-the-shell)

#### 注意事项 {#caveats}

预渲染不支持 `nonce` 选项。Nonce 必须对每个请求都是唯一的。如果使用 nonce 通过 [CSP](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CSP) 保护应用，将 nonce 值直接包含在预渲染结果中既不恰当也不安全。

### 何时应该使用 `prerenderToNodeStream`？ {#when-to-use-prerender}

:::info[注意]

静态 `prerenderToNodeStream` API 用于服务端静态生成（SSG）。与 `renderToString` 不同，`prerenderToNodeStream` 在所有数据加载完成后才兑现。这使它适合为完整页面生成静态 HTML，包括需要借助 Suspense 获取的数据。若要在内容加载时进行流式输出，请使用 [renderToReadableStream](/zh-doc-react/reference/react-dom/server/renderToReadableStream/) 等流式服务端渲染（SSR）API。

`prerenderToNodeStream` 可以被中止，稍后通过 `resumeToPipeableStream` 恢复，从而支持部分预渲染。

:::

## 用法 {#usage}

### 将 React 树渲染为静态 HTML 流 {#rendering-a-react-tree-to-a-stream-of-static-html}

调用 `prerenderToNodeStream`，将 React 树渲染为静态 HTML，并输出到 [Node.js 流](https://nodejs.org/api/stream.html)：

```js [[1, 5, "<App />"], [2, 6, "['/main.js']"]]
import { prerenderToNodeStream } from 'react-dom/static';

// The route handler syntax depends on your backend framework
app.use('/', async (request, response) => {
  const { prelude } = await prerenderToNodeStream(<App />, {
    bootstrapScripts: ['/main.js'],
  });

  response.setHeader('Content-Type', 'text/plain');
  prelude.pipe(response);
});
```

除了①根组件，你还需要提供②引导 `<script>` 的路径列表。根组件应返回 **整个文档，包括根 `<html>` 标签。**

例如，它可能如下所示：

```js [[1, 1, "App"]]
export default function App() {
  return (
    <html>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="stylesheet" href="/styles.css"></link>
        <title>My app</title>
      </head>
      <body>
        <Router />
      </body>
    </html>
  );
}
```

React 会将 [doctype](https://developer.mozilla.org/en-US/docs/Glossary/Doctype) 和②引导 `<script>` 标签注入生成的 HTML 流：

```html [[2, 5, "/main.js"]]
<!DOCTYPE html>
<html>
  <!-- ... HTML from your components ... -->
</html>
<script src="/main.js" async=""></script>
```

在客户端，引导脚本应 [调用 hydrateRoot 对整个 `document` 进行水合](/zh-doc-react/reference/react-dom/client/hydrateRoot/#hydrating-an-entire-document)：

```js [[1, 4, "<App />"]]
import { hydrateRoot } from 'react-dom/client';
import App from './App.js';

hydrateRoot(document, <App />);
```

这会为服务器生成的静态 HTML 附加事件监听器，使其具备交互能力。

#### 从构建产物读取 CSS 和 JS 资源路径 {#reading-css-and-js-asset-paths-from-the-build-output}

:::details[深入学习]

最终资源 URL（例如 JavaScript 和 CSS 文件）通常在构建后带有哈希。例如，`styles.css` 可能变成 `styles.123456.css`。对静态资源文件名添加哈希，可确保同一资源的不同构建版本拥有不同文件名。这很有用，因为它让你能安全地为静态资源启用长时间缓存：具有某个特定名称的文件，其内容不会变化。

但是，如果直到构建完成才知道资源 URL，就无法将它们直接写入源代码。例如，像前面那样在 JSX 中硬编码 `"/styles.css"` 就行不通。为了避免在源代码中写死这些路径，根组件可以从作为 prop 传入的映射中读取真实文件名：

```js {1,6}
export default function App({ assetMap }) {
  return (
    <html>
      <head>
        <title>My app</title>
        <link rel="stylesheet" href={assetMap['styles.css']}></link>
      </head>
      ...
    </html>
  );
}
```

在服务端，渲染 `<App assetMap={assetMap} />`，并传入包含资源 URL 的 `assetMap`：

```js {1-5,8,9}
// You'd need to get this JSON from your build tooling, e.g. read it from the build output.
const assetMap = {
  'styles.css': '/styles.123456.css',
  'main.js': '/main.123456.js'
};

app.use('/', async (request, response) => {
  const { prelude } = await prerenderToNodeStream(<App />, {
    bootstrapScripts: [assetMap['/main.js']]
  });

  response.setHeader('Content-Type', 'text/html');
  prelude.pipe(response);
});
```

由于服务端现在渲染的是 `<App assetMap={assetMap} />`，客户端渲染时也需要使用 `assetMap`，以避免水合错误。可以像这样将 `assetMap` 序列化并传递给客户端：

```js {9-10}
// You'd need to get this JSON from your build tooling.
const assetMap = {
  'styles.css': '/styles.123456.css',
  'main.js': '/main.123456.js'
};

app.use('/', async (request, response) => {
  const { prelude } = await prerenderToNodeStream(<App />, {
    // Careful: It's safe to stringify() this because this data isn't user-generated.
    bootstrapScriptContent: `window.assetMap = ${JSON.stringify(assetMap)};`,
    bootstrapScripts: [assetMap['/main.js']],
  });

  response.setHeader('Content-Type', 'text/html');
  prelude.pipe(response);
});
```

在上面的示例中，`bootstrapScriptContent` 选项添加了额外的内联 `<script>` 标签，在客户端设置全局的 `window.assetMap` 变量。这让客户端代码能够读取相同的 `assetMap`：

```js {4}
import { hydrateRoot } from 'react-dom/client';
import App from './App.js';

hydrateRoot(document, <App assetMap={window.assetMap} />);
```

客户端和服务端都使用相同的 `assetMap` prop 渲染 `App`，因此不会发生水合错误。

:::

### 将 React 树渲染为静态 HTML 字符串 {#rendering-a-react-tree-to-a-string-of-static-html}

调用 `prerenderToNodeStream` 将应用渲染为静态 HTML 字符串：

```js
import { prerenderToNodeStream } from 'react-dom/static';

async function renderToString() {
  const {prelude} = await prerenderToNodeStream(<App />, {
    bootstrapScripts: ['/main.js']
  });

  return new Promise((resolve, reject) => {
    let data = '';
    prelude.on('data', chunk => {
      data += chunk;
    });
    prelude.on('end', () => resolve(data));
    prelude.on('error', reject);
  });
}
```

这会生成 React 组件的初始非交互 HTML 输出。在客户端，需要调用 [`hydrateRoot`](/zh-doc-react/reference/react-dom/client/hydrateRoot/)，对服务端生成的 HTML 进行*水合*，使其具备交互能力。

### 等待所有数据加载完成 {#waiting-for-all-data-to-load}

`prerenderToNodeStream` 会等待所有数据加载完成，然后结束静态 HTML 生成并兑现。例如，考虑一个个人资料页，它展示封面、包含好友和照片的侧栏，以及帖子列表：

```js
function ProfilePage() {
  return (
    <ProfileLayout>
      <ProfileCover />
      <Sidebar>
        <Friends />
        <Photos />
      </Sidebar>
      <Suspense fallback={<PostsGlimmer />}>
        <Posts />
      </Suspense>
    </ProfileLayout>
  );
}
```

假设 `<Posts />` 需要加载一些数据，这会花费一定时间。理想情况下，你希望等帖子加载完成，将它们包含在 HTML 中。为此，可以使用 Suspense 在等待数据时挂起渲染；`prerenderToNodeStream` 将等待被挂起的内容完成，然后兑现为静态 HTML。

:::info[注意]

只有从 [能够激活 Suspense 边界](/zh-doc-react/reference/react/Suspense/#what-activates-a-suspense-boundary) 的数据源读取数据（例如使用 [`use`](/zh-doc-react/reference/react/use/) 读取 Promise）才会在渲染时挂起。Suspense 无法检测 Effect 或事件处理器中获取的数据。

:::

### 中止预渲染 {#aborting-prerendering}

你可以在超时后强制预渲染“放弃”：

```js {2-5,11}
async function renderToString() {
  const controller = new AbortController();
  setTimeout(() => {
    controller.abort()
  }, 10000);

  try {
    // the prelude will contain all the HTML that was prerendered
    // before the controller aborted.
    const {prelude} = await prerenderToNodeStream(<App />, {
      signal: controller.signal,
    });
    //...
```

所有子内容尚未完成的 Suspense 边界，都会以回退状态包含在 prelude 中。

可以将它与 [`resumeToPipeableStream`](/zh-doc-react/reference/react-dom/server/resumeToPipeableStream/) 或 [`resumeAndPrerenderToNodeStream`](/zh-doc-react/reference/react-dom/static/resumeAndPrerenderToNodeStream/) 结合使用，实现部分预渲染。

## 故障排查 {#troubleshooting}

### 我的流直到整个应用渲染完成才开始输出 {#my-stream-doesnt-start-until-the-entire-app-is-rendered}

`prerenderToNodeStream` 的响应会等待整个应用完成渲染（包括等待所有 Suspense 边界完成），然后才兑现。它专为提前进行的静态站点生成（SSG）而设计，不支持在内容加载过程中继续流式输出。

若要在内容加载时进行流式输出，请使用 [renderToPipeableStream](/zh-doc-react/reference/react-dom/server/renderToPipeableStream/) 等流式服务端渲染 API。
