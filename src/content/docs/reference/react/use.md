---
title: "use"
slug: "reference/react/use"
original: "https://react.dev/reference/react/use"
sourceHash: "997072a8d6d3f715b90672f082a1c4d53c34ade78262e407c86201d803d4b280"
---

<span id="use-api"></span>

`use` 是一个 React API，允许在渲染期间读取资源，例如 [Promise](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise) 或 [context（上下文）](/zh-doc-react/learn/passing-data-deeply-with-context/)。

```js
const value = use(resource);
```

---

## API 参考 {#reference}

### `use(context)` {#use-context}

将 [context](/zh-doc-react/learn/passing-data-deeply-with-context/) 传入 `use` 来读取它的值。与 [`useContext`](/zh-doc-react/reference/react/useContext/) 不同，`use` 可以在循环及 `if` 等条件语句内调用。

```js
import { use } from 'react';

function Button() {
  const theme = use(ThemeContext);
  // ...
```

[参见下方的更多示例。](#usage-context)

#### 参数 {#context-parameters}

- `context`：使用 [`createContext`](/zh-doc-react/reference/react/createContext/) 创建的 [context](/zh-doc-react/learn/passing-data-deeply-with-context/)。

#### 返回值 {#context-returns}

传入 context 的值，由调用组件上方最近的 context provider 决定。如果没有 provider，返回值就是传给 [`createContext`](/zh-doc-react/reference/react/createContext/) 的 `defaultValue`。

#### 注意事项 {#context-caveats}

- 必须在组件或 Hook 内调用 `use`。
- [服务端组件](/zh-doc-react/reference/rsc/server-components/)不支持通过 `use` 读取 context。

---

### `use(promise)` {#use-promise}

将 [Promise](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise) 传入 `use` 来读取其兑现值。在 Promise 处于等待状态期间，调用 `use` 的组件会*挂起*。尽管有这个名字，`use` 并不是 Hook。与 Hook 不同，它可以在循环和 `if` 等条件语句内调用。

```js
import { use } from 'react';

function MessageComponent({ messagePromise }) {
  const message = use(messagePromise);
  // ...
```

如果调用 `use` 的组件包裹在 [Suspense](/zh-doc-react/reference/react/Suspense/) 边界中，Promise 处于等待状态时会显示 fallback。Promise 兑现之后，Suspense 的 fallback 会被使用 `use` 返回数据渲染的组件所替代。如果 Promise 被拒绝，则显示最近的[错误边界](/zh-doc-react/reference/react/Component/#catching-rendering-errors-with-an-error-boundary)的 fallback。

[参见下方的更多示例。](#usage-promises)

#### 参数 {#promise-parameters}

- `promise`：希望读取其兑现值的 [Promise](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise)。Promise 必须被[缓存](#caching-promises-for-client-components)，以便在重新渲染之间复用同一个实例。

#### 返回值 {#promise-returns}

Promise 的兑现值。

#### 注意事项 {#promise-caveats}

- 必须在组件或 Hook 内调用 `use`。
- 不可在 try-catch 块中调用 `use`。请改用[错误边界](#displaying-an-error-with-an-error-boundary)包裹组件，捕获错误并展示 fallback。
- 传给 `use` 的 Promise 必须被缓存，以便在重新渲染之间复用同一个 Promise 实例。[参见下文的 Promise 缓存。](#caching-promises-for-client-components)
- 从服务端组件向客户端组件传递 Promise 时，其兑现值必须[可序列化](/zh-doc-react/reference/rsc/use-client/#serializable-types)。

---

### `use(browser())` {#use-browser}

在只应于浏览器中渲染的组件中，将 [`browser`](/zh-doc-react/reference/react-dom/browser/) 的返回值传给 `use`：

```js
import { use } from 'react';
import { browser } from 'react-dom';

function BrowserOnly() {
  use(browser('This component requires browser APIs.'));
  return <BrowserContent />;
}
```

服务端渲染期间，调用 `use(browser())` 的组件会挂起，React 会将最近的 [`<Suspense>`](/zh-doc-react/reference/react/Suspense/) 边界的 fallback 纳入 HTML。在浏览器中，`use(browser())` 返回 `undefined`，因此组件正常渲染。

[参见下方的示例。](#rendering-a-component-only-in-the-browser)

#### 参数 {#browser-parameters}

- `browserValue`：[`browser`](/zh-doc-react/reference/react-dom/browser/) 的返回值。

#### 返回值 {#browser-returns}

`use(browser())` 在浏览器中返回 `undefined`。

#### 注意事项 {#browser-caveats}

- 服务端渲染期间，调用 `use(browser())` 的组件必须位于 `<Suspense>` 边界内部。缺少边界会导致服务端渲染失败。
- 在 React 服务端组件应用中，必须在[客户端组件](/zh-doc-react/reference/rsc/use-client/)中调用 `use(browser())`，而不是[服务端组件](/zh-doc-react/reference/rsc/server-components/)。

---

## 用法（Context） {#usage-context}

### 使用 `use` 读取 context {#reading-context-with-use}

当将 [context](/zh-doc-react/learn/passing-data-deeply-with-context/) 传给 `use` 时，它的工作方式类似于 [`useContext`](/zh-doc-react/reference/react/useContext/)。`useContext` 必须在组件的顶层调用，而 `use` 可以在 `if` 等条件语句和 `for` 等循环中调用。

```js [[2, 4, "theme"], [1, 4, "ThemeContext"]]
import { use } from 'react';

function Button() {
  const theme = use(ThemeContext);
  // ...
```

`use` 返回所传入的 ① context 对应的 ② context 值。为了确定 context 值，React 查找组件树，找到该特定 context **上方最近的 context provider**。

要将 context 传递给 `Button`，请将其自身或任意一个父组件包裹在对应的 context provider 中。

```js [[1, 3, "ThemeContext"], [2, 3, "\\"dark\\""], [1, 5, "ThemeContext"]]
function MyPage() {
  return (
    <ThemeContext value="dark">
      <Form />
    </ThemeContext>
  );
}

function Form() {
  // ... renders buttons inside ...
}
```

无论 provider 与 `Button` 之间有多少层组件都没有关系。位于 `Form` 内部*任意位置*的 `Button` 调用 `use(ThemeContext)` 时，都会收到 `"dark"` 作为值。

与 [`useContext`](/zh-doc-react/reference/react/useContext/) 不同，② `use` 可以在条件语句和循环中调用，例如 ① `if`。

```js [[1, 2, "if"], [2, 3, "use"]]
function HorizontalRule({ show }) {
  if (show) {
    const theme = use(ThemeContext);
    return <hr className={theme} />;
  }
  return false;
}
```

② `use` 在 ① `if` 语句内部调用，使你可以有条件地读取 Context 中的值。

:::warning[陷阱]

与 `useContext` 一样，`use(context)` 始终寻找调用它的组件*上方*最近的 context provider。它向上查找，**不会**考虑你调用 `use(context)` 的那个组件自身包含的 context provider。

:::

```js
import { createContext, use } from 'react';

const ThemeContext = createContext(null);

export default function MyApp() {
  return (
    <ThemeContext value="dark">
      <Form />
    </ThemeContext>
  )
}

function Form() {
  return (
    <Panel title="Welcome">
      <Button show={true}>Sign up</Button>
      <Button show={false}>Log in</Button>
    </Panel>
  );
}

function Panel({ title, children }) {
  const theme = use(ThemeContext);
  const className = 'panel-' + theme;
  return (
    <section className={className}>
      <h1>{title}</h1>
      {children}
    </section>
  )
}

function Button({ show, children }) {
  if (show) {
    const theme = use(ThemeContext);
    const className = 'button-' + theme;
    return (
      <button className={className}>
        {children}
      </button>
    );
  }
  return false
}
```

```css
.panel-light,
.panel-dark {
  border: 1px solid black;
  border-radius: 4px;
  padding: 20px;
}
.panel-light {
  color: #222;
  background: #fff;
}

.panel-dark {
  color: #fff;
  background: rgb(23, 32, 42);
}

.button-light,
.button-dark {
  border: 1px solid #777;
  padding: 5px;
  margin-right: 10px;
  margin-top: 10px;
}

.button-dark {
  background: #222;
  color: #fff;
}

.button-light {
  background: #fff;
  color: #222;
}
```

:::info[交互示例]
[在官网运行此示例](https://react.dev/reference/react/use#reading-context-with-use)
:::

### 从 context 读取 Promise {#reading-a-promise-from-context}

要共享异步数据而无需逐层传递 props，可以将 Promise 设为 context 值，然后使用 `use(context)` 读取它，再用 `use(promise)` 读取其兑现值：

```js
import { use } from 'react';
import { UserContext } from './UserContext';

function Profile() {
  const userPromise = use(UserContext);
  const user = use(userPromise);
  return <h1>{user.name}</h1>;
}
```

读取该值需要调用两次 `use`，因为 context 值本身不会被 await。参阅[使用 context 之前](/zh-doc-react/learn/passing-data-deeply-with-context/#before-you-use-context)，了解在使用 context 之前应考虑的其他方案。

用 [Suspense](/zh-doc-react/reference/react/Suspense/) 边界包裹读取 Promise 的组件，使 Promise 处于等待状态时仅挂起该子树。更多使用 `use` 读取 Promise 的内容，请参阅下文[用法（Promises）](#usage-promises)。

:::warning[陷阱]

与[服务端组件](/zh-doc-react/reference/rsc/server-components/)一起使用这种模式时，要重新获取 Promise，便需要重新获取在 context 中设置它的服务端组件。避免在组件树较高的位置将 Promise 设入 context，否则会不必要地重新获取应用中很大一部分内容。

:::

---

## 用法（Promises） {#usage-promises}

### 使用 `use` 读取 Promise {#reading-a-promise-with-use}

将 Promise 传给 `use` 来读取其兑现值。在 Promise 处于等待状态期间，组件会[挂起](/zh-doc-react/reference/react/Suspense/)。

```js [[1, 4, "use(albumsPromise)"]]
import { use } from 'react';

function Albums({ albumsPromise }) {
  const albums = use(albumsPromise);
  return (
    <ul>
      {albums.map(album => (
        <li key={album.id}>
          {album.title} ({album.year})
        </li>
      ))}
    </ul>
  );
}
```

使用 [Suspense](/zh-doc-react/reference/react/Suspense/) 边界包裹调用 ① `use` 的组件，使 React 在 Promise 处于等待状态时显示 fallback。挂起组件上方最近的 Suspense 边界会显示其 fallback。Promise 兑现后，React 使用 `use` 读取其值，并使用渲染后的组件替换 fallback。

#### 使用 use 读取 Promise 与在 Effect 中获取数据的对比 {#examples-promise}

#### 使用 `use` 获取数据 {#fetching-data-with-use}

在此示例中，`Albums` 将一个已缓存的 Promise 传给 `use`。当 Promise 处于等待状态时组件会挂起，React 显示最近的 Suspense fallback。被拒绝的 Promise 会传播到最近的[错误边界](/zh-doc-react/reference/react/Component/#catching-rendering-errors-with-an-error-boundary)。

```js src/App.js active
import { use, Suspense } from 'react';
import { ErrorBoundary } from 'react-error-boundary';
import { fetchData } from './data.js';

export default function App() {
  return (
    <ErrorBoundary fallback={<p>Could not fetch albums.</p>}>
      <Suspense fallback={<Loading />}>
        <Albums />
      </Suspense>
    </ErrorBoundary>
  );
}

function Albums() {
  const albums = use(fetchData('/albums'));
  return (
    <ul>
      {albums.map(album => (
        <li key={album.id}>
          {album.title} ({album.year})
        </li>
      ))}
    </ul>
  );
}

function Loading() {
  return <h2>Loading...</h2>;
}
```

```js src/data.js hidden
// Note: the way you would do data fetching depends on
// the framework that you use together with Suspense.
// Normally, the caching logic would be inside a framework.

let cache = new Map();

export function fetchData(url) {
  if (!cache.has(url)) {
    cache.set(url, getData(url));
  }
  return cache.get(url);
}

async function getData(url) {
  if (url === '/albums') {
    return await getAlbums();
  } else {
    throw Error('Not implemented');
  }
}

async function getAlbums() {
  // Add a fake delay to make waiting noticeable.
  await new Promise(resolve => {
    setTimeout(resolve, 1000);
  });

  return [{
    id: 13,
    title: 'Let It Be',
    year: 1970
  }, {
    id: 12,
    title: 'Abbey Road',
    year: 1969
  }, {
    id: 11,
    title: 'Yellow Submarine',
    year: 1969
  }, {
    id: 10,
    title: 'The Beatles',
    year: 1968
  }];
}
```

```json package.json hidden
{
  "dependencies": {
    "react": "19.0.0",
    "react-dom": "19.0.0",
    "react-scripts": "^5.0.0",
    "react-error-boundary": "4.0.3"
  },
  "main": "/index.js"
}
```

:::info[交互示例]
[在官网运行此示例](https://react.dev/reference/react/use#fetching-data-with-use)
:::

#### 使用 `useEffect` 获取数据 {#fetching-data-with-useeffect}

在 `use` 出现之前，一种常见方式是在 Effect 中获取数据，并在数据到达时更新 state。与 `use` 相比，这种方式需要手动管理加载与错误状态。关于为什么不鼓励在 Effect 中获取数据的更多详情，请参阅[你可能不需要 Effect](/zh-doc-react/learn/you-might-not-need-an-effect/#fetching-data)。

```js src/App.js active
import { useState, useEffect } from 'react';
import { fetchAlbums } from './data.js';

export default function App() {
  const [albums, setAlbums] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchAlbums()
      .then(data => {
        setAlbums(data);
        setIsLoading(false);
      })
      .catch(err => {
        setError(err);
        setIsLoading(false);
      });
  }, []);

  if (isLoading) {
    return <h2>Loading...</h2>;
  }

  if (error) {
    return <p>Error: {error.message}</p>;
  }

  return (
    <ul>
      {albums.map(album => (
        <li key={album.id}>
          {album.title} ({album.year})
        </li>
      ))}
    </ul>
  );
}
```

```js src/data.js hidden
export async function fetchAlbums() {
  // Add a fake delay to make waiting noticeable.
  await new Promise(resolve => {
    setTimeout(resolve, 1000);
  });

  return [{
    id: 13,
    title: 'Let It Be',
    year: 1970
  }, {
    id: 12,
    title: 'Abbey Road',
    year: 1969
  }, {
    id: 11,
    title: 'Yellow Submarine',
    year: 1969
  }, {
    id: 10,
    title: 'The Beatles',
    year: 1968
  }];
}
```

:::info[交互示例]
[在官网切换到 useEffect 示例](https://react.dev/reference/react/use#examples-promise)
:::

:::warning[陷阱]

##### 传给 `use` 的 Promise 必须被缓存 {#promises-must-cached}

在渲染期间创建的 Promise 会在每次渲染时重新创建，这会导致 React 反复显示 Suspense fallback，使内容无法出现。

```js
function Albums() {
  // 🔴 `fetch` creates a new Promise on every render.
  const albums = use(fetch('/albums'));
  // ...
}
```

请改为传入来自缓存、[支持 Suspense 的框架](/zh-doc-react/reference/react/Suspense/#suspense-enabled-frameworks)或服务端组件的 Promise：

```js
// ✅ fetchData reads the Promise from a cache.
const albums = use(fetchData('/albums'));
```

:::

:::details[深入探讨：为什么每次渲染都会重新创建 Promise？]

#### 为什么每次渲染都会重新创建 Promise？ {#why-promises-recreated}

[React 不会为挂载前已挂起的渲染保留 state](/zh-doc-react/reference/react/Suspense/#caveats)。每次挂起后，React 都会从头重新尝试渲染，因此在渲染期间创建的任何 Promise 都会重新创建。

在渲染期间无意中重新创建 Promise 的常见方式：

```js
function Albums() {
  // 🔴 `fetch` creates a new Promise on every render.
  const albums = use(fetch('/albums'));

  // 🔴 Uncached `async` function calls create a new Promise on every render.
  const albums = use((async () => {
    const res = await fetch('/albums');
    return res.json();
  })());

  // 🔴 Adding `.then` returns a new Promise on every render,
  // even if `fetchData` is cached.
  const albums = use(fetchData('/albums').then(res => res.json()));
  // ...
}
```

理想情况下，Promise 在渲染之前创建，例如在事件处理函数、路由 loader 或服务端组件中创建，然后传给调用 `use` 的组件。在渲染期间延迟获取会推迟网络请求，并可能造成请求瀑布。

```js
// ✅ fetchData reads the Promise from a cache.
const albums = use(fetchData('/albums'));
```

:::

---

### 为客户端组件缓存 Promise {#caching-promises-for-client-components}

客户端组件中传给 `use` 的 Promise 必须被缓存，使同一个 Promise 实例可在重新渲染之间复用。如果直接在渲染期间创建新 Promise，React 会在每次重新渲染时显示 Suspense fallback。

```js
// ✅ Cache the Promise so the same one is reused across renders
let cache = new Map();

export function fetchData(url) {
  if (!cache.has(url)) {
    cache.set(url, getData(url));
  }
  return cache.get(url);
}
```

每次使用相同的 URL 调用 `fetchData` 函数时，它都会返回同一个 Promise。当 `use` 在重新渲染时接收到同一个 Promise，它会同步读取已经兑现的值，无需挂起。

:::info[注意]
Promise 的缓存方式取决于与 Suspense 搭配使用的框架。框架通常提供内置的缓存机制。如果不使用框架，可以使用类似上面的简单模块级缓存，或[支持 Suspense 的数据源](/zh-doc-react/reference/react/Suspense/#what-activates-a-suspense-boundary)。
:::

在以下示例中，点击 “Re-render”（重新渲染）会更新 `App` 中的 state 并触发重新渲染。由于 `fetchData` 返回同一个已缓存的 Promise，`Albums` 会同步读取值，而不是再次显示 Suspense fallback。

```js src/App.js active
import { use, Suspense, useState } from 'react';
import { fetchData } from './data.js';

export default function App() {
  const [count, setCount] = useState(0);
  return (
    <>
      <button onClick={() => setCount(count + 1)}>
        Re-render
      </button>
      <p>Render count: {count}</p>
      <Suspense fallback={<p>Loading...</p>}>
        <Albums />
      </Suspense>
    </>
  );
}

function Albums() {
  const albums = use(fetchData('/albums'));
  return (
    <ul>
      {albums.map(album => (
        <li key={album.id}>
          {album.title} ({album.year})
        </li>
      ))}
    </ul>
  );
}
```

```js src/data.js hidden
// Note: the way you would do data fetching depends on
// the framework that you use together with Suspense.
// Normally, the caching logic would be inside a framework.

let cache = new Map();

export function fetchData(url) {
  if (!cache.has(url)) {
    cache.set(url, getData(url));
  }
  return cache.get(url);
}

async function getData(url) {
  if (url === '/albums') {
    return await getAlbums();
  } else {
    throw Error('Not implemented');
  }
}

async function getAlbums() {
  // Add a fake delay to make waiting noticeable.
  await new Promise(resolve => {
    setTimeout(resolve, 1000);
  });

  return [{
    id: 13,
    title: 'Let It Be',
    year: 1970
  }, {
    id: 12,
    title: 'Abbey Road',
    year: 1969
  }, {
    id: 11,
    title: 'Yellow Submarine',
    year: 1969
  }];
}
```

:::info[交互示例]
[在官网运行此示例](https://react.dev/reference/react/use#caching-promises-for-client-components)
:::

:::details[深入探讨：如何实现 Promise 缓存]

#### 如何实现 Promise 缓存 {#how-to-implement-a-promise-cache}

基础缓存以 URL 为键保存 Promise，使同一个实例可在多次渲染间复用。为了在数据已可用时也避免不必要的 Suspense fallback，可以在 Promise 上设置 `status` 和 `value`（或 `reason`）字段。调用 `use` 时，React 会检查这些字段：如果 `status` 为 `'fulfilled'`，同步读取 `value` 而不挂起；如果为 `'rejected'`，抛出 `reason`；如果字段不存在或为 `'pending'`，则挂起。

```js
let cache = new Map();

function fetchData(url) {
  if (!cache.has(url)) {
    const promise = getData(url);
    promise.status = 'pending';
    promise.then(
      value => {
        promise.status = 'fulfilled';
        promise.value = value;
      },
      reason => {
        promise.status = 'rejected';
        promise.reason = reason;
      },
    );
    cache.set(url, promise);
  }
  return cache.get(url);
}
```

这主要对编写兼容 Suspense 的数据层的库作者有用。React 本身会给没有 `status` 字段的 Promise 设置该字段，但自行设置可在数据已可用时避免额外一次渲染。

这种缓存模式是[重新获取数据](#re-fetching-data-in-client-components)（改变缓存键触发新的获取过程）以及[悬停时预加载数据](#preloading-data-on-hover)（提前调用 `fetchData` 意味着 `use` 读取 Promise 时它可能已经兑现）的基础。

:::

:::warning[陷阱]

##### 不要根据 Promise 是否已经敲定来跳过调用 `use` {#conditional-use}

与其他 Hook 不同，`use` 可以在条件语句和循环中调用，但对于 Promise 本身而言，必须始终调用 `use`。绝不要直接读取 `promise.status` 或 `promise.value` 以绕过 `use`；始终将 Promise 传给 `use`，由 React 进行处理。

```js
// 🔴 Don't bypass `use` by reading promise status directly
if (promise.status === 'fulfilled') {
  return promise.value;
}
const value = use(promise);
```

```js
// ✅ Pass the promise to `use` and let React track the promise
const value = use(promise);
```

以这种方式绕过 `use`，可能破坏 React Suspense 的优化以及 React DevTools 的 Suspense 功能。可以有条件地调用 `use(promise)`，但不要根据 promise 本身的状态决定是否调用 `use(promise)`。

:::

---

### 在客户端组件中重新获取数据 {#re-fetching-data-in-client-components}

要刷新相同 URL 处的数据（例如通过 “Refresh” 按钮），请让缓存条目失效，并在 [`startTransition`](/zh-doc-react/reference/react/startTransition/) 内启动一次新的获取过程。将产生的 Promise 存入 state，以触发重新渲染。当新 Promise 处于等待状态时，由于更新在 Transition 内，React 会继续显示现有内容。

```js
function App() {
  const [albumsPromise, setAlbumsPromise] = useState(fetchData('/albums'));
  const [isPending, startTransition] = useTransition();

  function handleRefresh() {
    startTransition(() => {
      setAlbumsPromise(refetchData('/albums'));
    });
  }
  // ...
}
```

`refetchData` 清除旧的缓存条目，并在相同 URL 处启动新的获取过程。将产生的 Promise 存入 state，会在 Transition 内触发重新渲染。重新渲染时，`Albums` 会收到新 Promise，`use` 会基于它挂起，而 React 会继续显示旧内容。

```js src/App.js active
import { Suspense, useState, useTransition } from 'react';
import { use } from 'react';
import { fetchData, refetchData } from './data.js';

export default function App() {
  const [albumsPromise, setAlbumsPromise] = useState(
    () => fetchData('/the-beatles/albums')
  );
  const [isPending, startTransition] = useTransition();

  function handleRefresh() {
    startTransition(() => {
      setAlbumsPromise(refetchData('/the-beatles/albums'));
    });
  }

  return (
    <>
      <button
        onClick={handleRefresh}
        disabled={isPending}
      >
        {isPending ? 'Refreshing...' : 'Refresh'}
      </button>
      <div style={{ opacity: isPending ? 0.6 : 1 }}>
        <Suspense fallback={<Loading />}>
          <Albums albumsPromise={albumsPromise} />
        </Suspense>
      </div>
    </>
  );
}

function Albums({ albumsPromise }) {
  const albums = use(albumsPromise);
  return (
    <ul>
      {albums.map(album => (
        <li key={album.id}>
          {album.title} ({album.year})
        </li>
      ))}
    </ul>
  );
}

function Loading() {
  return <h2>Loading...</h2>;
}
```

```js src/data.js hidden
// Note: the way you would do data fetching depends on
// the framework that you use together with Suspense.
// Normally, the caching logic would be inside a framework.

let cache = new Map();

export function fetchData(url) {
  if (!cache.has(url)) {
    cache.set(url, getData(url));
  }
  return cache.get(url);
}

export function refetchData(url) {
  cache.delete(url);
  return fetchData(url);
}

async function getData(url) {
  if (url.startsWith('/the-beatles/albums')) {
    return await getAlbums();
  } else {
    throw Error('Not implemented');
  }
}

async function getAlbums() {
  // Add a fake delay to make waiting noticeable.
  await new Promise(resolve => {
    setTimeout(resolve, 1000);
  });

  return [{
    id: 13,
    title: 'Let It Be',
    year: 1970
  }, {
    id: 12,
    title: 'Abbey Road',
    year: 1969
  }, {
    id: 11,
    title: 'Yellow Submarine',
    year: 1969
  }, {
    id: 10,
    title: 'The Beatles',
    year: 1968
  }, {
    id: 9,
    title: 'Magical Mystery Tour',
    year: 1967
  }];
}
```

```css
button { margin-bottom: 10px; }
```

:::info[交互示例]
[在官网运行此示例](https://react.dev/reference/react/use#re-fetching-data-in-client-components)
:::

:::info[注意]
支持 Suspense 的框架通常会提供自身的缓存与失效机制。上面的自定义缓存有助于理解这一模式，但在实际应用中，请优先使用框架的数据获取方案。
:::

---

### 悬停时预加载数据 {#preloading-data-on-hover}

可以在悬停事件期间调用 `fetchData`，在数据被需要之前就开始加载它。由于 `fetchData` 会缓存 Promise，用户点击时数据可能已可用。如果在 `use` 读取 Promise 时它已经兑现，React 会立即渲染组件而不显示 Suspense fallback。

```js
<button
  onMouseEnter={() => fetchData(`/${id}/albums`)}
  onClick={() => {
    startTransition(() => {
      setArtistId(id);
    });
  }}
>
```

本例中，悬停在某个艺人的按钮上会在后台开始获取其专辑。如果没有先悬停，点击时会显示加载 fallback。请尝试在点击前先悬停片刻，观察其中的区别。

```js src/App.js active
import { Suspense, useState, useTransition } from 'react';
import Albums from './Albums.js';
import { fetchData } from './data.js';

export default function App() {
  const [artistId, setArtistId] = useState('the-beatles');
  const [isPending, startTransition] = useTransition();

  return (
    <>
      <div>
        {['the-beatles', 'led-zeppelin', 'pink-floyd'].map(id => (
          <button
            key={id}
            onMouseEnter={() => {
              fetchData(`/${id}/albums`);
            }}
            onClick={() => {
              startTransition(() => {
                setArtistId(id);
              });
            }}
          >
            {id === 'the-beatles' ? 'The Beatles' :
             id === 'led-zeppelin' ? 'Led Zeppelin' :
             'Pink Floyd'}
          </button>
        ))}
      </div>
      <Suspense key={artistId} fallback={<Loading />}>
        <Albums artistId={artistId} />
      </Suspense>
    </>
  );
}

function Loading() {
  return <h2>Loading...</h2>;
}
```

```js src/Albums.js
import { use } from 'react';
import { fetchData } from './data.js';

export default function Albums({ artistId }) {
  const albums = use(fetchData(`/${artistId}/albums`));
  return (
    <ul>
      {albums.map(album => (
        <li key={album.id}>
          {album.title} ({album.year})
        </li>
      ))}
    </ul>
  );
}
```

```js src/data.js hidden
// Note: the way you would do data fetching depends on
// the framework that you use together with Suspense.
// Normally, the caching logic would be inside a framework.

let cache = new Map();

export function fetchData(url) {
  if (!cache.has(url)) {
    const promise = getData(url);
    // Set status fields so React can read the value
    // synchronously if the Promise resolves before
    // `use` is called (e.g. when preloading on hover).
    promise.status = 'pending';
    promise.then(
      value => {
        promise.status = 'fulfilled';
        promise.value = value;
      },
      reason => {
        promise.status = 'rejected';
        promise.reason = reason;
      },
    );
    cache.set(url, promise);
  }
  return cache.get(url);
}

async function getData(url) {
  if (url.startsWith('/the-beatles/albums')) {
    return await getAlbums('the-beatles');
  } else if (url.startsWith('/led-zeppelin/albums')) {
    return await getAlbums('led-zeppelin');
  } else if (url.startsWith('/pink-floyd/albums')) {
    return await getAlbums('pink-floyd');
  } else {
    throw Error('Not implemented');
  }
}

async function getAlbums(artistId) {
  // Add a fake delay to make waiting noticeable.
  await new Promise(resolve => {
    setTimeout(resolve, 800);
  });

  if (artistId === 'the-beatles') {
    return [{
      id: 13,
      title: 'Let It Be',
      year: 1970
    }, {
      id: 12,
      title: 'Abbey Road',
      year: 1969
    }, {
      id: 11,
      title: 'Yellow Submarine',
      year: 1969
    }];
  } else if (artistId === 'led-zeppelin') {
    return [{
      id: 10,
      title: 'Coda',
      year: 1982
    }, {
      id: 9,
      title: 'In Through the Out Door',
      year: 1979
    }, {
      id: 8,
      title: 'Presence',
      year: 1976
    }];
  } else {
    return [{
      id: 7,
      title: 'The Wall',
      year: 1979
    }, {
      id: 6,
      title: 'Animals',
      year: 1977
    }, {
      id: 5,
      title: 'Wish You Were Here',
      year: 1975
    }];
  }
}
```

```css
button { margin-right: 10px; }
```

:::info[交互示例]
[在官网运行此示例](https://react.dev/reference/react/use#preloading-data-on-hover)
:::

---

### 从服务端向客户端流式传输数据 {#streaming-data-from-server-to-client}

通过将 Promise 作为 prop 从服务端组件传给客户端组件，可以将数据从服务端流式传输到客户端。

```js
import { fetchMessage } from './lib.js';
import { Message } from './message.js';

export default function App() {
  const messagePromise = fetchMessage();
  return (
    <Suspense fallback={<p>waiting for message...</p>}>
      <Message messagePromise={messagePromise} />
    </Suspense>
  );
}
```

随后，客户端组件取得作为 prop 收到的 Promise，并将其传给 `use` API。这使客户端组件能够读取最初由服务端组件创建的 Promise 中的值。

```js
// message.js
'use client';

import { use } from 'react';

export function Message({ messagePromise }) {
  const messageContent = use(messagePromise);
  return <p>Here is the message: {messageContent}</p>;
}
```

因为 `Message` 被包裹在 [Suspense](/zh-doc-react/reference/react/Suspense/) 边界中，所以在 Promise 兑现前会显示 fallback。Promise 兑现后，`use` API 读取其值，`Message` 组件替换 Suspense fallback。

```js src/message.js active
"use client";

import { use, Suspense } from "react";

function Message({ messagePromise }) {
  const messageContent = use(messagePromise);
  return <p>Here is the message: {messageContent}</p>;
}

export function MessageContainer({ messagePromise }) {
  return (
    <Suspense fallback={<p>⌛Downloading message...</p>}>
      <Message messagePromise={messagePromise} />
    </Suspense>
  );
}
```

```js src/App.js hidden
import { useState } from "react";
import { MessageContainer } from "./message.js";

function fetchMessage() {
  return new Promise((resolve) => setTimeout(resolve, 1000, "⚛️"));
}

export default function App() {
  const [messagePromise, setMessagePromise] = useState(null);
  const [show, setShow] = useState(false);
  function download() {
    setMessagePromise(fetchMessage());
    setShow(true);
  }

  if (show) {
    return <MessageContainer messagePromise={messagePromise} />;
  } else {
    return <button onClick={download}>Download message</button>;
  }
}
```

```js src/index.js hidden
import React, { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './styles.css';

// TODO: update this example to use
// the Codesandbox Server Component
// demo environment once it is created
import App from './App';

const root = createRoot(document.getElementById('root'));
root.render(
  <StrictMode>
    <App />
  </StrictMode>
);
```

:::info[交互示例]
[在官网运行此示例](https://react.dev/reference/react/use#streaming-data-from-server-to-client)
:::

:::details[深入探讨：应该在服务端组件还是客户端组件中解析 Promise？]

#### 应该在服务端组件还是客户端组件中解析 Promise？ {#resolve-promise-in-server-or-client-component}

如果有一个 Promise，某个时刻就需要将它解包以读取其值。在服务端组件中使用 `await` 解包；在客户端组件中使用 `use`。

通常，最简单的选项是在创建 Promise 的位置就使用 `await`。服务端组件会一直挂起到数据就绪，它下方的一切也需要等待：

```js
// Server Component
export default async function App() {
  const messageContent = await fetchMessage();
  return <Message messageContent={messageContent} />;
}
```

然而，你无需立即解包。可以将 Promise 作为 prop 向下传递，再在组件树更深处解包。读取 Promise 的组件仍会挂起，但只有该部分组件树会等待数据。用 [`<Suspense>`](/zh-doc-react/reference/react/Suspense/) 边界包裹它，就可以在显示 fallback 的同时，让页面其余部分立即渲染。

例如，更深层次的服务端组件可以 `await` 它接收到的 Promise：

```js
import { Suspense } from 'react';

// Server Component
export default function App() {
  const messagePromise = fetchMessage();
  return (
    <Suspense fallback={<p>⌛Downloading message...</p>}>
      <Message messagePromise={messagePromise} />
    </Suspense>
  );
}

// Server Component
async function Message({ messagePromise }) {
  const messageContent = await messagePromise;
  return <p>{messageContent}</p>;
}
```

或者，在独立文件中，客户端组件可以使用 `use` 解包同一个 Promise：

```js
// Client Component
'use client';

import { use } from 'react';

export function Message({ messagePromise }) {
  const messageContent = use(messagePromise);
  return <p>{messageContent}</p>;
}
```

向下传递 Promise 的方式在这两种情况中是一样的。两者都会在读取 Promise 的位置挂起，并使其上方的 UI 不受阻塞。唯一的区别在于客户端组件无法在渲染期间使用 `await`，所以改用 `use` 解包 Promise。一个常见场景是弹出框和提示框等交互内容：用户悬停或点击后才需要数据。

有关 Suspense 边界放置位置的指导，请参阅[一次性展示全部内容](/zh-doc-react/reference/react/Suspense/#revealing-content-together-at-once)。

:::

---

### 使用错误边界显示错误 {#displaying-an-error-with-an-error-boundary}

如果传给 `use` 的 Promise 被拒绝，错误会传播至最近的[错误边界](/zh-doc-react/reference/react/Component/#catching-rendering-errors-with-an-error-boundary)。用错误边界包裹调用 `use` 的组件，以便在 Promise 被拒绝时显示 fallback。

以下示例中，`fetchData` 首次尝试时拒绝，重试时成功。错误边界捕获拒绝，并展示包含 “Try again”（重试）按钮的 fallback。

```js src/App.js active
import { use, Suspense, useState, startTransition } from "react";
import { ErrorBoundary } from "react-error-boundary";
import { fetchData, refetchData } from "./data.js";

export default function App() {
  const [albumsPromise, setAlbumsPromise] = useState(
    () => fetchData('/the-beatles/albums')
  );

  function handleRetry() {
    startTransition(() => {
      setAlbumsPromise(refetchData('/the-beatles/albums'));
    });
  }

  return (
    <ErrorBoundary
      resetKeys={[albumsPromise]}
      fallbackRender={() => (
        <>
          <p>⚠️ Something went wrong loading the albums.</p>
          <button onClick={handleRetry}>Try again</button>
        </>
      )}
    >
      <Suspense fallback={<p>Loading...</p>}>
        <Albums albumsPromise={albumsPromise} />
      </Suspense>
    </ErrorBoundary>
  );
}

function Albums({ albumsPromise }) {
  const albums = use(albumsPromise);
  return (
    <ul>
      {albums.map(album => (
        <li key={album.id}>
          {album.title} ({album.year})
        </li>
      ))}
    </ul>
  );
}
```

```js src/data.js hidden
// Note: the way you would do data fetching depends on
// the framework that you use together with Suspense.
// Normally, the caching logic would be inside a framework.

let cache = new Map();
let retried = false;

export function fetchData(url) {
  if (!cache.has(url)) {
    cache.set(url, getData(url));
  }
  return cache.get(url);
}

export function refetchData(url) {
  cache.delete(url);
  retried = true;
  return fetchData(url);
}

async function getData(url) {
  // Add a fake delay to make the loading state visible.
  await new Promise(resolve => setTimeout(resolve, 1000));
  if (url === '/the-beatles/albums') {
    // Fail the first attempt to demonstrate the Error Boundary,
    // then succeed on retry.
    if (!retried) {
      throw new Error('Example Error: Failed to fetch albums');
    }
    return [{
      id: 13,
      title: 'Let It Be',
      year: 1970
    }, {
      id: 12,
      title: 'Abbey Road',
      year: 1969
    }, {
      id: 11,
      title: 'Yellow Submarine',
      year: 1969
    }, {
      id: 10,
      title: 'The Beatles',
      year: 1968
    }];
  }
  throw new Error('Not implemented');
}
```

```json package.json hidden
{
  "dependencies": {
    "react": "19.0.0",
    "react-dom": "19.0.0",
    "react-scripts": "^5.0.0",
    "react-error-boundary": "4.0.3"
  },
  "main": "/index.js"
}
```

:::info[交互示例]
[在官网运行此示例](https://react.dev/reference/react/use#displaying-an-error-with-an-error-boundary)
:::

---

## 用法（Browser） {#usage-browser}

### 仅在浏览器中渲染组件 {#rendering-a-component-only-in-the-browser}

在只应于浏览器中渲染的组件里，将 [`browser`](/zh-doc-react/reference/react-dom/browser/) 的返回值传给 `use`。

点击 **Reload（重新加载）**，查看初始 HTML 中的加载 fallback。水合之后，React 显示从 `localStorage` 加载的草稿。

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
[在官网运行此示例](https://react.dev/reference/react/use#rendering-a-component-only-in-the-browser)
:::

服务端渲染期间，`use(browser())` 会让组件挂起，React 会将最近的 Suspense 边界的 fallback 纳入 HTML。在浏览器中，`use(browser())` 返回 `undefined`，已保存的草稿就会正常渲染。

---

## 故障排查 {#troubleshooting}

### 遇到错误：“Suspense Exception: This is not a real error!” {#suspense-exception-error}

你在 try-catch 块内调用了 `use`。为与 Suspense 集成，`use` 会在内部抛出，因此不能被 try-catch 包裹。请改用[错误边界](#displaying-an-error-with-an-error-boundary)包裹调用 `use` 的组件并处理错误。

```jsx
function Albums({ albumsPromise }) {
  try {
    // ❌ Don't wrap `use` in try-catch
    const albums = use(albumsPromise);
  } catch (e) {
    return <p>Error</p>;
  }
  // ...
```

改为在错误边界中包裹组件：

```jsx
function Albums({ albumsPromise }) {
  // ✅ Call `use` without try-catch
  const albums = use(albumsPromise);
  // ...
```

```jsx
// ✅ Use an Error Boundary to handle errors
<ErrorBoundary fallback={<p>Error</p>}>
  <Albums albumsPromise={albumsPromise} />
</ErrorBoundary>
```

---

### 遇到警告：“A component was suspended by an uncached promise” {#uncached-promise-error}

传给 `use` 的 Promise 未被缓存，因此 React 无法在重新渲染之间复用它。

这种情况常发生在渲染期间直接调用 `fetch` 或 `async` 函数时：

```js
function Albums() {
  // 🔴 This creates a new Promise on every render
  const albums = use(fetch('/albums'));
  // ...
}
```

要解决此问题，请缓存 Promise，以便复用同一个实例：

```js
// ✅ fetchData returns the same Promise for the same URL
const albums = use(fetchData('/albums'));
```

更多详情请参阅[为客户端组件缓存 Promise](#caching-promises-for-client-components)。
