---
title: "renderToPipeableStream"
slug: "reference/react-dom/server/renderToPipeableStream"
original: "https://react.dev/reference/react-dom/server/renderToPipeableStream"
sourceHash: "bc0eca74eaf337a7dab818d3dcad1ca5714f10cb15b75df6091d7617dd2c4cb3"
---

<span id="react-rendertopipeablestream-title"></span>

`renderToPipeableStream` 将 React 树渲染为可通过管道传输的 [Node.js Stream](https://nodejs.org/api/stream.html)。

```js
const { pipe, abort } = renderToPipeableStream(reactNode, options?)
```

:::info[注意]
此 API 专用于 Node.js。对于 Deno 和现代边缘运行时等支持 [Web Streams](https://developer.mozilla.org/en-US/docs/Web/API/Streams_API) 的环境，应改用 [`renderToReadableStream`](/zh-doc-react/reference/react-dom/server/renderToReadableStream/)。
:::

## 参考 {#reference}

### renderToPipeableStream(reactNode, options?) {#rendertopipeablestream}

调用 `renderToPipeableStream`，将 React 树渲染为 HTML，并写入 [Node.js Stream](https://nodejs.org/api/stream.html#writable-streams)。

```js
import { renderToPipeableStream } from 'react-dom/server';

const { pipe } = renderToPipeableStream(<App />, {
  bootstrapScripts: ['/main.js'],
  onShellReady() {
    response.setHeader('content-type', 'text/html');
    pipe(response);
  }
});
```

在客户端调用 [`hydrateRoot`](/zh-doc-react/reference/react-dom/client/hydrateRoot/)，让服务端生成的 HTML 具备交互能力。

[查看下方的更多示例。](#usage)

#### 参数 {#parameters}

- `reactNode`：要渲染为 HTML 的 React 节点，例如 `<App />` 这样的 JSX 元素。它应当表示整个文档，因此 `App` 组件应渲染 `<html>` 标签。
- **可选** `options`：包含流式渲染选项的对象。
  - **可选** `bootstrapScriptContent`：若指定，该字符串将放入内联的 `<script>` 标签中。
  - **可选** `bootstrapScripts`：要在页面中输出的 `<script>` 标签所使用的 URL 字符串数组。使用该选项包含调用 [`hydrateRoot`](/zh-doc-react/reference/react-dom/client/hydrateRoot/) 的 `<script>`。如果完全不希望在客户端运行 React，可以省略此选项。
  - **可选** `bootstrapModules`：类似于 `bootstrapScripts`，但输出的是 [`<script type="module">`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules)。
  - **可选** `formState`：来自 [Server Function](/zh-doc-react/reference/rsc/server-functions/) 处理的表单提交的表单状态。若页面是为了响应采用 [`useActionState`](/zh-doc-react/reference/react/useActionState/) 且指定了 `permalink` 的表单提交而渲染的，请传入所得的表单状态，以便 React 将它嵌入 HTML 供 hydration 使用。客户端调用 [`hydrateRoot`](/zh-doc-react/reference/react-dom/client/hydrateRoot/#parameters) 时必须传入同样的值。通常由你的框架负责透传。
  - **可选** `identifierPrefix`：React 为 [`useId`](/zh-doc-react/reference/react/useId/) 生成的 ID 使用的字符串前缀。在同一页面使用多个 root 时，可以避免冲突。必须与传给 [`hydrateRoot`](/zh-doc-react/reference/react-dom/client/hydrateRoot/#parameters) 的前缀相同。
  - **可选** `importMap`：具有 `imports` 和 `scopes` 属性的 [导入映射（import map）](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/script/type/importmap) 对象。React 会在任何模块脚本之前输出一个内联 `<script type="importmap">` 标签，使 `<script type="module">` 标签（例如来自 `bootstrapModules` 的标签）能够使用裸模块说明符。**Canary**。设置 `nonce` 时，它也会应用于 import map 脚本。
  - **可选** `maxHeadersLength`：传给 `onHeaders` 的响应头内容的最大总长度，按 UTF-16 码元计量。默认值为 2000。达到限制后，React 停止向响应头添加资源提示。
  - **可选** `namespaceURI`：表示该流根节点 [命名空间 URI](https://developer.mozilla.org/en-US/docs/Web/API/Document/createElementNS#important_namespace_uris) 的字符串。默认是普通 HTML。对于 SVG 传入 `'http://www.w3.org/2000/svg'`，对于 MathML 传入 `'http://www.w3.org/1998/Math/MathML'`。
  - **可选** `nonce`：一个 [`nonce`](http://developer.mozilla.org/en-US/docs/Web/HTML/Element/script#nonce) 字符串，用于允许符合 [`script-src` Content-Security-Policy](https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Content-Security-Policy/script-src) 的脚本执行。如果需要为脚本和样式使用不同的 nonce，可传入具有 `script` 和 `style` 属性的对象。
  - **可选** `onAllReady`：所有渲染完成时触发的回调，包括 [shell](#specifying-what-goes-into-the-shell) 和所有[额外内容](#streaming-more-content-as-it-loads)。对于[爬虫和静态生成](#waiting-for-all-content-to-load-for-crawlers-and-static-generation)，可用它替代 `onShellReady`。如果在这里开始流式输出，则不会有渐进式加载，流中包含的是最终 HTML。
  - **可选** `onBrowserBailout`：React 从 [`browser()`](/zh-doc-react/reference/react-dom/browser/) 恢复时调用的回调，此时会留下 Suspense 的 fallback，让浏览器将其替换。它接收一个描述仅浏览器渲染情况的 `Error` 和一个包含 `componentStack` 的 `errorInfo` 对象。若调用 `browser` 时传入了原因，可通过 `error.cause` 获取。默认情况下 React 不执行任何操作。[了解如何报告仅浏览器渲染的情况。](/zh-doc-react/reference/react-dom/browser/#reporting-browser-only-rendering-on-the-server)
  - **可选** `onError`：服务端发生任何错误时触发的回调，无论错误[可恢复](#recovering-from-errors-outside-the-shell)还是[不可恢复](#recovering-from-errors-inside-the-shell)。默认只调用 `console.error`。如果为了[记录崩溃报告](#logging-crashes-on-the-server)而覆盖它，请确保仍调用 `console.error`。还可以用它在 shell 输出前[调整状态码](#setting-the-status-code)。
  - **可选** `onHeaders`：React 确定文档的资源提示时触发的回调，例如预连接以及样式表、字体或高优先级图片的预加载。它接收一个带有 `Link` 属性的对象，其中包含相应的 [`Link` 响应头](https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/link)值，你可以将其作为 HTTP 响应头或 [103 Early Hints](https://developer.mozilla.org/en-US/docs/Web/HTTP/Status/103) 响应发送。即便没有资源提示需要发送，React 也会调用此回调。响应头内容受 `maxHeadersLength` 限制。
  - **可选** `onShellReady`：[初始 shell](#specifying-what-goes-into-the-shell) 渲染完毕后立即触发的回调。可以在此[设置状态码](#setting-the-status-code)并调用 `pipe`，开始流式输出。React 会在 shell 之后[流式输出额外内容](#streaming-more-content-as-it-loads)，以及将 HTML 中的加载 fallback 替换为实际内容的内联 `<script>` 标签。
  - **可选** `onShellError`：初始 shell 渲染发生错误时触发的回调，错误作为参数传入。此时流还没有输出任何字节，`onShellReady` 和 `onAllReady` 都不会被调用，因此可以[输出备用 HTML shell](#recovering-from-errors-inside-the-shell)。
  - **可选** `progressiveChunkSize`：一个分块的字节数。[了解默认的启发式计算方式。](https://github.com/react/react/blob/14c2be8dac2d5482fda8a0906a31d239df8551fc/packages/react-server/src/ReactFizzServer.js#L210-L225)

#### 返回值 {#returns}

`renderToPipeableStream` 返回一个包含两个方法的对象：

- `pipe` 将 HTML 输出到指定的 [Node.js 可写流](https://nodejs.org/api/stream.html#writable-streams)。若希望启用流式输出，在 `onShellReady` 中调用 `pipe`；对于爬虫和静态生成，则在 `onAllReady` 中调用。
- `abort` 允许[中止服务端渲染](#aborting-server-rendering)，在客户端渲染剩余内容。

## 用法 {#usage}

### 将 React 树渲染为 HTML 并写入 Node.js Stream {#rendering-a-react-tree-as-html-to-a-nodejs-stream}

调用 `renderToPipeableStream`，将 React 树渲染为 HTML 并写入 [Node.js Stream](https://nodejs.org/api/stream.html#writable-streams)：

```js [[1, 5, "<App />"], [2, 6, "['/main.js']"]]
import { renderToPipeableStream } from 'react-dom/server';

// The route handler syntax depends on your backend framework
app.use('/', (request, response) => {
  const { pipe } = renderToPipeableStream(<App />, {
    bootstrapScripts: ['/main.js'],
    onShellReady() {
      response.setHeader('content-type', 'text/html');
      pipe(response);
    }
  });
});
```

除了根组件（步骤 1），还需要提供一组用于引导应用的 `<script>` 路径（步骤 2）。你的根组件应当返回 **包括根 `<html>` 标签在内的整个文档。**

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

React 会将 [doctype](https://developer.mozilla.org/en-US/docs/Glossary/Doctype) 和用于引导应用的 `<script>` 标签（步骤 2）注入生成的 HTML 流：

```html [[2, 5, "/main.js"]]
<!DOCTYPE html>
<html>
  <!-- ... HTML from your components ... -->
</html>
<script src="/main.js" async=""></script>
```

在客户端，引导脚本应通过调用 [`hydrateRoot` 对整个 `document` 进行 hydration](/zh-doc-react/reference/react-dom/client/hydrateRoot/#hydrating-an-entire-document)：

```js [[1, 4, "<App />"]]
import { hydrateRoot } from 'react-dom/client';
import App from './App.js';

hydrateRoot(document, <App />);
```

这样就会向服务端生成的 HTML 附加事件监听器，使它具备交互能力。

::::details[深入探讨]

#### 从构建产物中读取 CSS 和 JS 资源路径 {#reading-css-and-js-asset-paths-from-the-build-output}

JavaScript、CSS 等资源的最终 URL 通常在构建后带有哈希值。例如，原本的 `styles.css` 可能变成 `styles.123456.css`。对静态资源文件名添加哈希，确保同一资源每次不同的构建结果都有不同的文件名。这很有用，因为可以安全地启用静态资源的长期缓存：具有某个特定文件名的文件，内容永远不会变化。

但是，如果在构建完成前并不知道资源的 URL，就无法将它写入源代码。例如，像前面那样将 `"/styles.css"` 硬编码到 JSX 中就行不通。为了避免将其写入源代码，根组件可以从作为 prop 传入的映射中读取真实文件名：

```js {1,6}
export default function App({ assetMap }) {
  return (
    <html>
      <head>
        ...
        <link rel="stylesheet" href={assetMap['styles.css']}></link>
        ...
      </head>
      ...
    </html>
  );
}
```

在服务端渲染 `<App assetMap={assetMap} />`，并传入包含资源 URL 的 `assetMap`：

```js {1-5,8,9}
// You'd need to get this JSON from your build tooling, e.g. read it from the build output.
const assetMap = {
  'styles.css': '/styles.123456.css',
  'main.js': '/main.123456.js'
};

app.use('/', (request, response) => {
  const { pipe } = renderToPipeableStream(<App assetMap={assetMap} />, {
    bootstrapScripts: [assetMap['main.js']],
    onShellReady() {
      response.setHeader('content-type', 'text/html');
      pipe(response);
    }
  });
});
```

由于服务器现在渲染的是 `<App assetMap={assetMap} />`，为了避免 hydration 错误，在客户端渲染时也需要传入 `assetMap`。可以像这样序列化 `assetMap` 并传给客户端：

```js {9-10}
// You'd need to get this JSON from your build tooling.
const assetMap = {
  'styles.css': '/styles.123456.css',
  'main.js': '/main.123456.js'
};

app.use('/', (request, response) => {
  const { pipe } = renderToPipeableStream(<App assetMap={assetMap} />, {
    // Careful: It's safe to stringify() this because this data isn't user-generated.
    bootstrapScriptContent: `window.assetMap = ${JSON.stringify(assetMap)};`,
    bootstrapScripts: [assetMap['main.js']],
    onShellReady() {
      response.setHeader('content-type', 'text/html');
      pipe(response);
    }
  });
});
```

在上例中，`bootstrapScriptContent` 选项添加了一个额外的内联 `<script>` 标签，在客户端设置全局的 `window.assetMap` 变量。这样客户端代码便能读取相同的 `assetMap`：

```js {4}
import { hydrateRoot } from 'react-dom/client';
import App from './App.js';

hydrateRoot(document, <App assetMap={window.assetMap} />);
```

客户端与服务端都使用相同的 `assetMap` prop 渲染 `App`，因此不会产生 hydration 错误。

::::

### 内容陆续加载时继续流式输出 {#streaming-more-content-as-it-loads}

流式输出让用户不必等到服务端的所有数据都加载完成，就可以开始看到内容。例如，考虑一个个人主页，它展示封面、包含好友和照片的侧边栏以及帖子列表：

```js
function ProfilePage() {
  return (
    <ProfileLayout>
      <ProfileCover />
      <Sidebar>
        <Friends />
        <Photos />
      </Sidebar>
      <Posts />
    </ProfileLayout>
  );
}
```

假设为 `<Posts />` 加载数据需要一些时间。理想情况下，希望不必等帖子加载完，就先向用户显示个人主页的其余内容。为此，[用 `<Suspense>` 边界包裹 `Posts`](/zh-doc-react/reference/react/Suspense/#displaying-a-fallback-while-content-is-loading)：

```js {9,11}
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

这告诉 React 在 `Posts` 加载数据之前就开始流式输出 HTML。React 会先发送加载 fallback（`PostsGlimmer`）的 HTML，之后 `Posts` 加载完数据时，再发送其余 HTML 以及一个内联的 `<script>` 标签，该标签负责将加载 fallback 替换成这些 HTML。从用户角度来看，页面会先显示 `PostsGlimmer`，随后由 `Posts` 将其替换。

还可以进一步[嵌套 `<Suspense>` 边界](/zh-doc-react/reference/react/Suspense/#revealing-nested-content-as-it-loads)，形成更精细的加载顺序：

```js {5,13}
function ProfilePage() {
  return (
    <ProfileLayout>
      <ProfileCover />
      <Suspense fallback={<BigSpinner />}>
        <Sidebar>
          <Friends />
          <Photos />
        </Sidebar>
        <Suspense fallback={<PostsGlimmer />}>
          <Posts />
        </Suspense>
      </Suspense>
    </ProfileLayout>
  );
}
```

在这个示例中，React 甚至可以更早开始流式输出页面。只有 `ProfileLayout` 和 `ProfileCover` 必须先完成渲染，因为它们没有被任何 `<Suspense>` 边界包裹。如果 `Sidebar`、`Friends` 或 `Photos` 需要加载数据，React 会先发送 `BigSpinner` fallback 的 HTML。随着更多数据准备就绪，更多内容会陆续显示，直至全部可见。

流式输出不需要等待 React 本身在浏览器中加载，也不需要等待应用具备交互能力。来自服务端的 HTML 内容会在任何这些 `<script>` 标签加载之前逐步显示出来。

[深入了解流式 HTML 的工作原理。](https://github.com/reactwg/react-18/discussions/37)

:::info[注意]
只有从[能够激活 Suspense 边界的数据源](/zh-doc-react/reference/react/Suspense/#what-activates-a-suspense-boundary)读取数据时，才会在渲染期间挂起，例如通过 [`use`](/zh-doc-react/reference/react/use/) 读取 Promise。Suspense 不会检测在 Effect 或事件处理函数中获取的数据。
:::

### 确定 shell 包含哪些内容 {#specifying-what-goes-into-the-shell}

应用中位于所有 `<Suspense>` 边界之外的部分称为 *shell*：

```js {3-5,13,14}
function ProfilePage() {
  return (
    <ProfileLayout>
      <ProfileCover />
      <Suspense fallback={<BigSpinner />}>
        <Sidebar>
          <Friends />
          <Photos />
        </Sidebar>
        <Suspense fallback={<PostsGlimmer />}>
          <Posts />
        </Suspense>
      </Suspense>
    </ProfileLayout>
  );
}
```

它决定了用户最早能够看到的加载状态：

```js {3-5,13
<ProfileLayout>
  <ProfileCover />
  <BigSpinner />
</ProfileLayout>
```

若在根节点将整个应用包裹在一个 `<Suspense>` 边界中，那么 shell 只会包含那个加载动画。但这样的用户体验并不好：相比稍等片刻就看到真实布局，在屏幕上看到一个大加载动画可能让人觉得更慢、更烦躁。因此，通常希望合理放置 `<Suspense>` 边界，让 shell 感觉*精简却完整*，就像整个页面布局的骨架。

整个 shell 渲染完毕时会触发 `onShellReady` 回调。通常此时就开始流式输出：

```js {3-6}
const { pipe } = renderToPipeableStream(<App />, {
  bootstrapScripts: ['/main.js'],
  onShellReady() {
    response.setHeader('content-type', 'text/html');
    pipe(response);
  }
});
```

`onShellReady` 触发时，嵌套在 `<Suspense>` 边界内的组件可能仍在加载数据。

### 记录服务端崩溃 {#logging-crashes-on-the-server}

默认情况下，服务端所有错误都会记录到控制台。你可以覆盖这个行为来记录崩溃报告：

```js {7-10}
const { pipe } = renderToPipeableStream(<App />, {
  bootstrapScripts: ['/main.js'],
  onShellReady() {
    response.setHeader('content-type', 'text/html');
    pipe(response);
  },
  onError(error) {
    console.error(error);
    logServerCrashReport(error);
  }
});
```

如果提供了自定义的 `onError` 实现，不要忘记像上面一样也将错误记录到控制台。

### 从 shell 内部的错误中恢复 {#recovering-from-errors-inside-the-shell}

在这个示例中，shell 包含 `ProfileLayout`、`ProfileCover` 和 `PostsGlimmer`：

```js {3-5,7-8}
function ProfilePage() {
  return (
    <ProfileLayout>
      <ProfileCover />
      <Suspense fallback={<PostsGlimmer />}>
        <Posts />
      </Suspense>
    </ProfileLayout>
  );
}
```

如果渲染这些组件期间发生错误，React 将没有有意义的 HTML 可以发送给客户端。作为最后的手段，可以覆盖 `onShellError`，发送不依赖服务端渲染的备用 HTML：

```js {7-11}
const { pipe } = renderToPipeableStream(<App />, {
  bootstrapScripts: ['/main.js'],
  onShellReady() {
    response.setHeader('content-type', 'text/html');
    pipe(response);
  },
  onShellError(error) {
    response.statusCode = 500;
    response.setHeader('content-type', 'text/html');
    response.send('<h1>Something went wrong</h1>');
  },
  onError(error) {
    console.error(error);
    logServerCrashReport(error);
  }
});
```

如果生成 shell 期间发生错误，`onError` 和 `onShellError` 都会触发。使用 `onError` 上报错误，使用 `onShellError` 发送备用 HTML 文档。备用 HTML 不一定是错误页面，也可以包含一个只在客户端渲染应用的替代 shell。

### 从 shell 外部的错误中恢复 {#recovering-from-errors-outside-the-shell}

在这个示例中，`<Posts />` 组件被 `<Suspense>` 包裹，因此它*不属于* shell：

```js {6}
function ProfilePage() {
  return (
    <ProfileLayout>
      <ProfileCover />
      <Suspense fallback={<PostsGlimmer />}>
        <Posts />
      </Suspense>
    </ProfileLayout>
  );
}
```

如果 `Posts` 组件或其内部某处发生错误，React 会[尝试从中恢复](/zh-doc-react/reference/react/Suspense/#providing-a-fallback-for-server-errors-and-client-only-content)：

1. 将最近的 `<Suspense>` 边界的加载 fallback（`PostsGlimmer`）输出到 HTML 中。
2. “放弃”继续尝试在服务端渲染 `Posts` 的内容。
3. 客户端 JavaScript 代码加载后，React 会在客户端*重新尝试*渲染 `Posts`。

如果在客户端重新尝试渲染 `Posts` *仍然*失败，React 会在客户端抛出错误。与渲染期间抛出的其他所有错误一样，由[最近的上层 Error Boundary](/zh-doc-react/reference/react/Component/#static-getderivedstatefromerror) 决定如何向用户呈现错误。实际上，这意味着用户会一直看到加载指示，直到确定错误无法恢复为止。

如果在客户端重新尝试渲染 `Posts` 成功，来自服务端的加载 fallback 会被客户端渲染的结果替换。用户不会知道发生过服务端错误。但服务端的 `onError` 回调和客户端的 [`onRecoverableError`](/zh-doc-react/reference/react-dom/client/hydrateRoot/#hydrateroot) 回调都会触发，使你能获知该错误。

### 设置状态码 {#setting-the-status-code}

流式输出带来了一个取舍。你希望尽可能早地开始流式输出页面，让用户更快看到内容。然而一旦开始流式输出，就无法再设置响应的状态码。

通过[将应用划分](#specifying-what-goes-into-the-shell)为 shell（位于所有 `<Suspense>` 边界之上）和其余内容，你已经解决了一部分问题。如果 shell 出错，将收到 `onShellError` 回调，可以在该处设置错误状态码。如果 shell 没有出错，就知道应用可能在客户端恢复，因此可发送“OK”。

```js {4}
const { pipe } = renderToPipeableStream(<App />, {
  bootstrapScripts: ['/main.js'],
  onShellReady() {
    response.statusCode = 200;
    response.setHeader('content-type', 'text/html');
    pipe(response);
  },
  onShellError(error) {
    response.statusCode = 500;
    response.setHeader('content-type', 'text/html');
    response.send('<h1>Something went wrong</h1>');
  },
  onError(error) {
    console.error(error);
    logServerCrashReport(error);
  }
});
```

如果 shell *外部*的组件（即位于 `<Suspense>` 边界内部的组件）抛出错误，React 并不会停止渲染。这意味着 `onError` 回调会触发，但仍会收到 `onShellReady`，而非 `onShellError`。这是因为 React 会[如上文所述](#recovering-from-errors-outside-the-shell)，尝试在客户端从该错误中恢复。

不过，如果你愿意，也可以根据已经发生错误这一事实设置状态码：

```js {1,6,16}
let didError = false;

const { pipe } = renderToPipeableStream(<App />, {
  bootstrapScripts: ['/main.js'],
  onShellReady() {
    response.statusCode = didError ? 500 : 200;
    response.setHeader('content-type', 'text/html');
    pipe(response);
  },
  onShellError(error) {
    response.statusCode = 500;
    response.setHeader('content-type', 'text/html');
    response.send('<h1>Something went wrong</h1>');
  },
  onError(error) {
    didError = true;
    console.error(error);
    logServerCrashReport(error);
  }
});
```

这只能捕获在生成初始 shell 内容期间发生于 shell 外部的错误，并不涵盖所有情况。如果确定某部分内容是否发生错误至关重要，可以将该部分移到 shell 中。

### 针对不同的错误采取不同的处理方式 {#handling-different-errors-in-different-ways}

你可以[创建自己的 `Error` 子类](https://javascript.info/custom-errors)，并使用 [`instanceof`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/instanceof) 运算符检查抛出的是哪一种错误。例如，可以定义自定义的 `NotFoundError` 并在组件中抛出它。这样，`onError`、`onShellReady` 和 `onShellError` 回调就可以根据错误类型执行不同的操作：

```js {2,4-14,19,24,30}
let didError = false;
let caughtError = null;

function getStatusCode() {
  if (didError) {
    if (caughtError instanceof NotFoundError) {
      return 404;
    } else {
      return 500;
    }
  } else {
    return 200;
  }
}

const { pipe } = renderToPipeableStream(<App />, {
  bootstrapScripts: ['/main.js'],
  onShellReady() {
    response.statusCode = getStatusCode();
    response.setHeader('content-type', 'text/html');
    pipe(response);
  },
  onShellError(error) {
   response.statusCode = getStatusCode();
   response.setHeader('content-type', 'text/html');
   response.send('<h1>Something went wrong</h1>');
  },
  onError(error) {
    didError = true;
    caughtError = error;
    console.error(error);
    logServerCrashReport(error);
  }
});
```

请牢记，一旦输出 shell 并开始流式传输，就无法再更改状态码。

### 为爬虫和静态生成等待全部内容加载完成 {#waiting-for-all-content-to-load-for-crawlers-and-static-generation}

流式输出可以提供更好的用户体验，因为用户能在内容准备好时立即看到它。

不过，当爬虫访问页面，或者你正在构建时生成页面，可能希望先等待全部内容加载完成，再生成最终 HTML，而不是逐步呈现。

可以使用 `onAllReady` 回调等待所有内容加载完成：

```js {2,7,11,18-24}
let didError = false;
let isCrawler = // ... depends on your bot detection strategy ...

const { pipe } = renderToPipeableStream(<App />, {
  bootstrapScripts: ['/main.js'],
  onShellReady() {
    if (!isCrawler) {
      response.statusCode = didError ? 500 : 200;
      response.setHeader('content-type', 'text/html');
      pipe(response);
    }
  },
  onShellError(error) {
    response.statusCode = 500;
    response.setHeader('content-type', 'text/html');
    response.send('<h1>Something went wrong</h1>');
  },
  onAllReady() {
    if (isCrawler) {
      response.statusCode = didError ? 500 : 200;
      response.setHeader('content-type', 'text/html');
      pipe(response);
    }
  },
  onError(error) {
    didError = true;
    console.error(error);
    logServerCrashReport(error);
  }
});
```

普通访问者将收到逐步加载的内容流。爬虫则会在所有数据加载后收到最终 HTML。但是，这也意味着爬虫必须等待*所有*数据，其中某些数据可能加载缓慢或者发生错误。根据应用的情况，你也可以选择将 shell 直接发送给爬虫。

### 中止服务端渲染 {#aborting-server-rendering}

可以在超时后强制让服务端渲染“放弃”：

```js {1,5-7}
const { pipe, abort } = renderToPipeableStream(<App />, {
  // ...
});

setTimeout(() => {
  abort();
}, 10000);
```

React 会将剩余的加载 fallback 作为 HTML 刷新输出，并尝试在客户端渲染其余内容。
