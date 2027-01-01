---
title: "browser"
slug: "reference/react-dom/browser"
original: "https://react.dev/reference/react-dom/browser"
sourceHash: "ea3be90a33ddd15e03f326587858a838a1c2336d5ab1146610a0d26964d50513"
---

<span id="react-browser-title"></span>

`browser` 让你在服务端渲染期间将组件标记为仅在浏览器中渲染。

```js
use(browser(reason?))
```

## 参考 {#reference}

### `browser(reason?)` {#browser}

在 [`use`](/zh-doc-react/reference/react/use/) 中调用 `browser`，即可在服务端渲染期间将组件标记为仅在浏览器中渲染：

```js
import { use } from 'react';
import { browser } from 'react-dom';

function BrowserOnly() {
  use(browser('This component requires browser APIs.'));
  return <BrowserContent />;
}
```

服务端渲染期间，`use(browser())` 会停止渲染该组件，并以最近的 [`<Suspense>`](/zh-doc-react/reference/react/Suspense/) 边界的后备内容取代它。在浏览器中，`use(browser())` 返回 `undefined`，因此组件会正常渲染。

[查看下方的更多示例。](#usage)

#### 参数 {#parameters}

* **可选** `reason`：解释内容为什么必须在浏览器中渲染的字符串或函数。该字符串或函数的返回值将成为传给 [`onBrowserBailout`](#reporting-browser-only-rendering-on-the-server) 的 `Error` 的 `cause`。服务端渲染器每次遇到 `browser` 的返回值时，React 都会调用原因函数，但在浏览器中不会调用。如果创建原因的开销较大，可以传入类似 `() => new Error(...)` 的函数。

#### 返回值 {#returns}

`browser` 返回一个不透明值，可以在组件中将它传给 `use`，也可以在[中止服务端渲染](#aborting-pending-server-rendering-for-the-browser)时将它作为原因。在浏览器中，将此值传给 `use` 会返回 `undefined`。

#### 注意事项 {#caveats}

* 服务端渲染期间，`use(browser())` 必须位于 `<Suspense>` 边界内，否则服务端渲染会失败。
* 必须在[客户端组件](/zh-doc-react/reference/rsc/use-client/)中调用 `use(browser())`，而不是[服务端组件](/zh-doc-react/reference/rsc/server-components/)。
* 单独调用 `browser()` 没有效果。要将组件标记为仅在浏览器中渲染，请将 `browser` 的返回值传给 `use`。不要抛出该值。

## 用法 {#usage}

### 仅在浏览器中渲染内容 {#rendering-content-only-in-the-browser}

对于应当仅在浏览器中渲染的组件，在其中的 `use` 内调用 `browser`：

你可以用这种方式代替检查 `typeof window`、等待 [Effect](/zh-doc-react/reference/react/useEffect/) 设置已挂载状态，或使用框架选项关闭服务端渲染。

点击 **Reload（重新加载）**，可以看到初始 HTML 中的加载后备内容。水合完成后，React 会显示从 `localStorage` 加载的草稿。

```js src/App.js active
import { Suspense, use, useState } from 'react';
import { browser } from 'react-dom';

function SavedDraft() {
  use(browser('The draft is stored in localStorage.'));
  const [draft, setDraft] = useState(
    () => localStorage.getItem('draft') ?? ''
  );

  function handleChange(event) {
    const nextDraft = event.target.value;
    setDraft(nextDraft);
    localStorage.setItem('draft', nextDraft);
  }

  return (
    <label>
      Draft:
      <textarea
        value={draft}
        onChange={handleChange}
        rows={4}
        cols={30}
      />
    </label>
  );
}

export default function App() {
  return (
    <>
      <h1>Saved draft</h1>
      <Suspense fallback={<p>Loading draft...</p>}>
        <SavedDraft />
      </Suspense>
    </>
  );
}
```

```js src/Document.js hidden
import App from './App.js';

export default function Document() {
  return (
    <html lang="en">
      <head>
        <title>Saved draft</title>
        <style>{`
          h1 { font-size: 24px; margin-top: 0; }
          label, textarea { display: block; }
          textarea { margin-top: 5px; }
        `}</style>
      </head>
      <body>
        <App />
      </body>
    </html>
  );
}
```

```js src/index.js hidden
import { hydrateRoot } from 'react-dom/client';
import { renderToReadableStream } from 'react-dom/server';
import Document from './Document.js';
import { flushReadableStreamToFrame } from './demo-helpers.js';
import './styles.css';

async function main(frame) {
  const stream = await renderToReadableStream(<Document />);
  await flushReadableStreamToFrame(stream, frame);

  // Wait so both the fallback and hydrated content are visible.
  await new Promise(resolve => setTimeout(resolve, 1200));
  hydrateRoot(frame.contentDocument, <Document />);
}

main(document.getElementById('preview'));
```

```js src/demo-helpers.js hidden
export async function flushReadableStreamToFrame(readable, frame) {
  const doc = frame.contentWindow.document;
  const decoder = new TextDecoder();
  const reader = readable.getReader();

  while (true) {
    const {done, value} = await reader.read();
    if (done) {
      break;
    }
    doc.write(decoder.decode(value, {stream: true}));
  }

  doc.write(decoder.decode());
  doc.close();
}
```

```html public/index.html hidden
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>Browser-only rendering</title>
</head>
<body>
  <iframe id="preview" title="Rendered page"></iframe>
</body>
</html>
```

```css src/styles.css hidden
iframe {
  width: 100%;
  height: 160px;
  border: 0;
}
```

```json package.json hidden
{
  "dependencies": {
    "react": "19.3.0-canary-f1f7ed2a-20260904",
    "react-dom": "19.3.0-canary-f1f7ed2a-20260904",
    "react-scripts": "latest"
  },
  "scripts": {
    "start": "react-scripts start",
    "build": "react-scripts build",
    "test": "react-scripts test --env=jsdom",
    "eject": "react-scripts eject"
  }
}
```

:::info[交互示例]
[在官网运行示例](https://react.dev/reference/react-dom/browser#rendering-content-only-in-the-browser)
:::

::::info[注意]
`use(browser())` 必须在客户端组件中调用。如果你的框架默认使用服务端组件，请向该文件添加 [`'use client'`](/zh-doc-react/reference/rsc/use-client/) 指令，或将调用移到子级客户端组件中：

```js {1}
'use client';

import { use, useState } from 'react';
import { browser } from 'react-dom';

export default function SavedDraft() {
  use(browser('The saved draft is stored in localStorage.'));
  const [draft] = useState(() => localStorage.getItem('draft') ?? '');
  return <DraftEditor initialDraft={draft} />;
}
```

::::

### 有条件地在服务端渲染 {#conditionally-rendering-on-the-server}

与其他对 [`use`](/zh-doc-react/reference/react/use/) 的调用一样，可以在条件语句内或提前返回之后调用 `use(browser())`。这样，组件或自定义 Hook 就能根据某个条件（例如 prop 的值）选择退出服务端渲染。

例如，此 `useTimeZone` Hook 接受一个可选的默认值。提供默认值时，React 会在初始 HTML 和浏览器中渲染该默认值。不提供默认值时，组件在服务端渲染期间挂起，并在浏览器中显示设备的本地时区。

点击 **Reload（重新加载）**，可以看到用户时区出现之前显示的加载后备内容。

```js src/App.js
import { Suspense } from 'react';
import { useTimeZone } from './useTimeZone.js';

function TimeZone({label, defaultTimeZone}) {
  const timeZone = useTimeZone(defaultTimeZone);
  return <p>{label}: <strong>{timeZone}</strong></p>;
}

export default function App() {
  return (
    <>
      <h1>Event details</h1>
      <TimeZone
        label="Event time zone"
        defaultTimeZone="America/New_York"
      />
      <Suspense fallback={<p>Loading your time zone...</p>}>
        <TimeZone label="Your time zone" />
      </Suspense>
    </>
  );
}
```

```js src/useTimeZone.js active
import { use } from 'react';
import { browser } from 'react-dom';

export function useTimeZone(defaultTimeZone) {
  if (defaultTimeZone !== undefined) {
    return defaultTimeZone;
  }

  use(browser('No default time zone was provided.'));
  return Intl.DateTimeFormat().resolvedOptions().timeZone;
}
```

```js src/Document.js hidden
import App from './App.js';

export default function Document() {
  return (
    <html lang="en">
      <head>
        <title>Event details</title>
        <style>{`
          h1 { font-size: 24px; margin-top: 0; }
        `}</style>
      </head>
      <body>
        <App />
      </body>
    </html>
  );
}
```

```js src/index.js hidden
import { hydrateRoot } from 'react-dom/client';
import { renderToReadableStream } from 'react-dom/server';
import Document from './Document.js';
import { flushReadableStreamToFrame } from './demo-helpers.js';
import './styles.css';

async function main(frame) {
  const stream = await renderToReadableStream(<Document />);
  await flushReadableStreamToFrame(stream, frame);

  // Wait so both the fallback and hydrated content are visible.
  await new Promise(resolve => setTimeout(resolve, 1200));
  hydrateRoot(frame.contentDocument, <Document />);
}

main(document.getElementById('preview'));
```

```js src/demo-helpers.js hidden
export async function flushReadableStreamToFrame(readable, frame) {
  const doc = frame.contentWindow.document;
  const decoder = new TextDecoder();
  const reader = readable.getReader();

  while (true) {
    const {done, value} = await reader.read();
    if (done) {
      break;
    }
    doc.write(decoder.decode(value, {stream: true}));
  }

  doc.write(decoder.decode());
  doc.close();
}
```

```html public/index.html hidden
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>Conditional browser rendering</title>
</head>
<body>
  <iframe id="preview" title="Rendered page"></iframe>
</body>
</html>
```

```css src/styles.css hidden
iframe {
  width: 100%;
  height: 240px;
  border: 0;
}
```

```json package.json hidden
{
  "dependencies": {
    "react": "19.3.0-canary-f1f7ed2a-20260904",
    "react-dom": "19.3.0-canary-f1f7ed2a-20260904",
    "react-scripts": "latest"
  },
  "scripts": {
    "start": "react-scripts start",
    "build": "react-scripts build",
    "test": "react-scripts test --env=jsdom",
    "eject": "react-scripts eject"
  }
}
```

:::info[交互示例]
[在官网运行示例](https://react.dev/reference/react-dom/browser#conditionally-rendering-on-the-server)
:::

使用支持 Suspense 的数据获取库时，也可以采用类似的模式有条件地避开服务端渲染：

```js {3}
function useBrowserQuery(query, options) {
  if (options.initialData === undefined) {
    use(browser('useBrowserQuery: No initial data was provided.'));
  }

  return useQuery(query, options);
}

function ProductDetails({ productId, initialData }) {
  const product = useBrowserQuery(`/api/products/${productId}`, {
    initialData,
  });

  return <h1>{product.name}</h1>;
}
```

提供 `initialData` 时，React 在服务端将组件渲染成 HTML。不提供它时，React 会在 HTML 中保留最近的 [`<Suspense>`](/zh-doc-react/reference/react/Suspense/) 边界的后备内容。在浏览器中，`useQuery` 可以照常获取数据或从客户端缓存中读取数据。

### 报告服务端遇到的仅浏览器渲染情况 {#reporting-browser-only-rendering-on-the-server}

向服务端渲染器传入 `onBrowserBailout` 回调，可以报告仅浏览器渲染的情况。当 React 为浏览器保留 Suspense 的后备内容时，不会调用服务端渲染器的 `onError` 回调，也不会调用 [`hydrateRoot` 的 `onRecoverableError`](/zh-doc-react/reference/react-dom/client/hydrateRoot/#error-logging-in-production) 回调。下面的示例还传入了一个原因，可通过报告的错误对象的 `cause` 获取：

```js
import { Suspense, use, useState } from 'react';
import { browser } from 'react-dom';
import { renderToPipeableStream } from 'react-dom/server';

function SavedDraft() {
  use(browser(() => new Error('The saved draft is stored in localStorage.')));
  const [draft] = useState(() => localStorage.getItem('draft') ?? '');
  return <DraftEditor initialDraft={draft} />;
}

function App() {
  return (
    <Suspense fallback={<p>Loading saved draft...</p>}>
      <SavedDraft />
    </Suspense>
  );
}

const { pipe } = renderToPipeableStream(<App />, {
  onShellReady() {
    pipe(response);
  },
  onBrowserBailout(error, errorInfo) {
    logBrowserBailout(error, errorInfo);
  }
});
```

`onBrowserBailout` 接收两个参数：

1. 描述仅浏览器渲染情况的 `Error`。如果向 `browser` 传入了原因，则可通过错误的 `cause` 获取。
2. 一个包含 `componentStack` 的 `errorInfo` 对象，显示仅浏览器渲染发生的位置。

原因函数可以返回任意值。返回一个新的 `Error`，可以在不于浏览器中创建该错误对象的情况下，让原因拥有自己的堆栈。React 不会将原因序列化到 HTML 中。

如果没有 Suspense 边界提供后备内容，服务端渲染就会失败。React 会通过渲染器通常使用的错误回调报告失败，而非 `onBrowserBailout`。

### 中止尚未完成的服务端渲染并交由浏览器处理 {#aborting-pending-server-rendering-for-the-browser}

如果直接调用服务端渲染 API，可以停止等待尚未完成的内容，并让浏览器完成渲染。中止服务端渲染时，把 `browser` 返回的值作为原因。React 便会将尚未完成的 Suspense 边界保留在后备状态，并在浏览器中渲染其内容：

```js {1,8}
import { browser } from 'react-dom';
import { renderToPipeableStream } from 'react-dom/server';

const { pipe, abort } = renderToPipeableStream(<App />, {
  onShellReady() {
    pipe(response);
    setTimeout(() => {
      abort(browser('The server render timed out.'));
    }, 10000);
  }
});
```

将 `browser` 作为中止原因，不会触发服务端渲染器的 `onError` 回调或 `hydrateRoot` 的 `onRecoverableError` 回调。相反，服务端渲染器会将每个已恢复的 Suspense 边界报告给 `onBrowserBailout`。

对于接受 [`AbortSignal`](https://developer.mozilla.org/en-US/docs/Web/API/AbortSignal) 的服务端渲染 API，请将 `browser()` 作为原因传给 [`AbortController.abort`](https://developer.mozilla.org/en-US/docs/Web/API/AbortController/abort)。
