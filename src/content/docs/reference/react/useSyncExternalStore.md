---
title: "useSyncExternalStore"
slug: "reference/react/useSyncExternalStore"
original: "https://react.dev/reference/react/useSyncExternalStore"
sourceHash: "f4965c80f5655fa6f6fb222adeb42d5c5710a4cd17dabf62562650d694f1781e"
---

<span id="react-usesyncexternalstore-page"></span>

`useSyncExternalStore` 是一个 React Hook，用于订阅外部存储。

```js
const snapshot = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot?)
```

## API 参考 {#reference}

### `useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot?)` {#usesyncexternalstore}

在组件顶层调用 `useSyncExternalStore`，从外部数据存储读取一个值。

```js
import { useSyncExternalStore } from 'react';
import { todosStore } from './todoStore.js';

function TodosApp() {
  const todos = useSyncExternalStore(todosStore.subscribe, todosStore.getSnapshot);
  // ...
}
```

它返回存储中数据的快照。需要传入两个函数参数：

1. `subscribe` 函数应该订阅存储，并返回一个取消订阅的函数。
2. `getSnapshot` 函数应该从存储中读取数据快照。

[参见下文更多示例。](#usage)

#### 参数 {#parameters}

- `subscribe`：接收一个 `callback` 参数并将其订阅到存储的函数。当存储发生变化时，应该调用提供的 `callback`，让 React 再次调用 `getSnapshot` 并在必要时重新渲染组件。`subscribe` 函数应返回一个用于清理订阅的函数。
- `getSnapshot`：返回组件所需的存储数据快照的函数。在存储尚未变化时，重复调用 `getSnapshot` 必须返回相同的值。如果存储发生变化且返回值不同（由 [`Object.is`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/is) 比较），React 会重新渲染组件。
- **可选** `getServerSnapshot`：返回存储数据初始快照的函数。它只会在服务端渲染期间，以及客户端对服务端渲染内容执行 hydration（水合）期间使用。客户端与服务端的服务端快照必须一致，通常会将其序列化并从服务端传给客户端。如果省略此参数，组件在服务端渲染时将抛出错误。

#### 返回值 {#returns}

存储的当前快照，可以在渲染逻辑中使用。

#### 注意事项 {#caveats}

- `getSnapshot` 返回的存储快照必须是不可变的。如果底层存储包含可变数据，在数据改变时返回新的不可变快照，否则返回上一次缓存的快照。
- 如果重新渲染期间传入了不同的 `subscribe` 函数，React 会使用新传入的 `subscribe` 函数重新订阅存储。可以将 `subscribe` 声明在组件之外，避免这种情况。
- 如果在[非阻塞的 Transition 更新](/zh-doc-react/reference/react/useTransition/)期间修改存储，React 将退回到阻塞方式执行该次更新。具体来说，对于每次 Transition 更新，React 都会在将变更应用到 DOM 前再次调用 `getSnapshot`。如果它返回的值与首次调用时不同，React 将从头重新执行更新，这次以阻塞方式应用它，以确保屏幕上每个组件都反映存储的同一版本。
- 不建议根据 `useSyncExternalStore` 返回的存储值*挂起*渲染。原因在于外部存储的修改无法被标记为[非阻塞的 Transition 更新](/zh-doc-react/reference/react/useTransition/)，因此会触发最近的 [`Suspense` fallback](/zh-doc-react/reference/react/Suspense/)，将屏幕上已渲染的内容替换为加载指示器，通常造成较差的用户体验。

  例如，不推荐以下做法：

  ```js
  const LazyProductDetailPage = lazy(() => import('./ProductDetailPage.js'));

  function ShoppingApp() {
    const selectedProductId = useSyncExternalStore(...);

    // ❌ Calling `use` with a Promise dependent on `selectedProductId`
    const data = use(fetchItem(selectedProductId))

    // ❌ Conditionally rendering a lazy component based on `selectedProductId`
    return selectedProductId != null ? <LazyProductDetailPage /> : <FeaturedProducts />;
  }
  ```

## 使用方法 {#usage}

### 订阅外部存储 {#subscribing-to-an-external-store}

大多数 React 组件只会从自身的 [props](/zh-doc-react/learn/passing-props-to-a-component/)、[state](/zh-doc-react/reference/react/useState/) 和 [context](/zh-doc-react/reference/react/useContext/) 读取数据。然而，有时组件需要读取 React 之外某个随时间变化的存储的数据，包括：

- 在 React 之外持有状态的第三方状态管理库。
- 暴露可变值和订阅其变化的事件的浏览器 API。

在组件顶层调用 `useSyncExternalStore`，从外部数据存储读取一个值。

```js [[1, 5, "todosStore.subscribe"], [2, 5, "todosStore.getSnapshot"], [3, 5, "todos", 0]]
import { useSyncExternalStore } from 'react';
import { todosStore } from './todoStore.js';

function TodosApp() {
  const todos = useSyncExternalStore(todosStore.subscribe, todosStore.getSnapshot);
  // ...
}
```

它返回存储中数据的**快照（③）**。需要传入两个函数参数：

1. **`subscribe` 函数（①）**应该订阅存储，并返回一个取消订阅的函数。
2. **`getSnapshot` 函数（②）**应该从存储中读取数据快照。

React 使用这两个函数使组件持续订阅存储，并在发生变化时重新渲染。

例如，在下面的交互示例中，`todosStore` 被实现为一个外部存储，在 React 之外保存数据。`TodosApp` 组件通过 `useSyncExternalStore` Hook 连接到这个外部存储。

```js
import { useSyncExternalStore } from 'react';
import { todosStore } from './todoStore.js';

export default function TodosApp() {
  const todos = useSyncExternalStore(todosStore.subscribe, todosStore.getSnapshot);
  return (
    <>
      <button onClick={() => todosStore.addTodo()}>Add todo</button>
      <hr />
      <ul>
        {todos.map(todo => (
          <li key={todo.id}>{todo.text}</li>
        ))}
      </ul>
    </>
  );
}
```

```js src/todoStore.js
// This is an example of a third-party store
// that you might need to integrate with React.

// If your app is fully built with React,
// we recommend using React state instead.

let nextId = 0;
let todos = [{ id: nextId++, text: 'Todo #1' }];
let listeners = [];

export const todosStore = {
  addTodo() {
    todos = [...todos, { id: nextId++, text: 'Todo #' + nextId }]
    emitChange();
  },
  subscribe(listener) {
    listeners = [...listeners, listener];
    return () => {
      listeners = listeners.filter(l => l !== listener);
    };
  },
  getSnapshot() {
    return todos;
  }
};

function emitChange() {
  for (let listener of listeners) {
    listener();
  }
}
```

:::info[交互示例]
[在 React 官方原文章节中运行、编辑此示例](https://react.dev/reference/react/useSyncExternalStore#subscribing-to-an-external-store)。
:::

:::tip[提示]
只要条件允许，我们建议改用 React 内置的状态 [`useState`](/zh-doc-react/reference/react/useState/) 和 [`useReducer`](/zh-doc-react/reference/react/useReducer/)。`useSyncExternalStore` API 主要适用于需要集成现有非 React 代码的场景。
:::

### 订阅浏览器 API {#subscribing-to-a-browser-api}

使用 `useSyncExternalStore` 的另一个原因是希望订阅浏览器暴露的随时间变化的某个值。例如，假设你希望组件显示网络连接是否可用。浏览器通过名为 [`navigator.onLine`](https://developer.mozilla.org/en-US/docs/Web/API/Navigator/onLine) 的属性暴露这一信息。

这个值可能在 React 不知情的情况下发生变化，因此应该使用 `useSyncExternalStore` 读取它。

```js
import { useSyncExternalStore } from 'react';

function ChatIndicator() {
  const isOnline = useSyncExternalStore(subscribe, getSnapshot);
  // ...
}
```

要实现 `getSnapshot` 函数，请从浏览器 API 中读取当前值：

```js
function getSnapshot() {
  return navigator.onLine;
}
```

接下来需要实现 `subscribe` 函数。例如，当 `navigator.onLine` 改变时，浏览器会在 `window` 对象上触发 [`online`](https://developer.mozilla.org/en-US/docs/Web/API/Window/online_event) 和 [`offline`](https://developer.mozilla.org/en-US/docs/Web/API/Window/offline_event) 事件。你需要让 `callback` 参数订阅相应的事件，再返回一个函数用于清理订阅：

```js
function subscribe(callback) {
  window.addEventListener('online', callback);
  window.addEventListener('offline', callback);
  return () => {
    window.removeEventListener('online', callback);
    window.removeEventListener('offline', callback);
  };
}
```

现在 React 知道如何从外部 `navigator.onLine` API 读取值，以及如何订阅其变化。断开设备的网络连接，可以看到组件相应地重新渲染：

```js
import { useSyncExternalStore } from 'react';

export default function ChatIndicator() {
  const isOnline = useSyncExternalStore(subscribe, getSnapshot);
  return <h1>{isOnline ? '✅ Online' : '❌ Disconnected'}</h1>;
}

function getSnapshot() {
  return navigator.onLine;
}

function subscribe(callback) {
  window.addEventListener('online', callback);
  window.addEventListener('offline', callback);
  return () => {
    window.removeEventListener('online', callback);
    window.removeEventListener('offline', callback);
  };
}
```

:::info[交互示例]
[在 React 官方原文章节中运行、编辑此示例](https://react.dev/reference/react/useSyncExternalStore#subscribing-to-a-browser-api)。
:::

### 将逻辑提取到自定义 Hook 中 {#extracting-the-logic-to-a-custom-hook}

通常你不会直接在组件中编写 `useSyncExternalStore`，而是从自定义 Hook 中调用它。这样可以在不同组件中使用同一个外部存储。

例如，下面这个自定义的 `useOnlineStatus` Hook 会追踪网络是否在线：

```js {3,6}
import { useSyncExternalStore } from 'react';

export function useOnlineStatus() {
  const isOnline = useSyncExternalStore(subscribe, getSnapshot);
  return isOnline;
}

function getSnapshot() {
  // ...
}

function subscribe(callback) {
  // ...
}
```

现在，不同的组件可以调用 `useOnlineStatus`，而无须重复底层实现：

```js
import { useOnlineStatus } from './useOnlineStatus.js';

function StatusBar() {
  const isOnline = useOnlineStatus();
  return <h1>{isOnline ? '✅ Online' : '❌ Disconnected'}</h1>;
}

function SaveButton() {
  const isOnline = useOnlineStatus();

  function handleSaveClick() {
    console.log('✅ Progress saved');
  }

  return (
    <button disabled={!isOnline} onClick={handleSaveClick}>
      {isOnline ? 'Save progress' : 'Reconnecting...'}
    </button>
  );
}

export default function App() {
  return (
    <>
      <SaveButton />
      <StatusBar />
    </>
  );
}
```

```js src/useOnlineStatus.js
import { useSyncExternalStore } from 'react';

export function useOnlineStatus() {
  const isOnline = useSyncExternalStore(subscribe, getSnapshot);
  return isOnline;
}

function getSnapshot() {
  return navigator.onLine;
}

function subscribe(callback) {
  window.addEventListener('online', callback);
  window.addEventListener('offline', callback);
  return () => {
    window.removeEventListener('online', callback);
    window.removeEventListener('offline', callback);
  };
}
```

:::info[交互示例]
[在 React 官方原文章节中运行、编辑此示例](https://react.dev/reference/react/useSyncExternalStore#extracting-the-logic-to-a-custom-hook)。
:::

### 添加服务端渲染支持 {#adding-support-for-server-rendering}

如果 React 应用使用[服务端渲染](/zh-doc-react/reference/react-dom/server/)，React 组件也会在浏览器环境之外运行，以生成初始 HTML。这会给连接外部存储带来一些挑战：

- 如果连接的是仅浏览器可用的 API，由于它在服务端不存在，因此无法工作。
- 如果连接的是第三方数据存储，需要确保服务端与客户端的数据一致。

为解决这些问题，将 `getServerSnapshot` 函数作为 `useSyncExternalStore` 的第三个参数传入：

```js {4,12-14}
import { useSyncExternalStore } from 'react';

export function useOnlineStatus() {
  const isOnline = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  return isOnline;
}

function getSnapshot() {
  return navigator.onLine;
}

function getServerSnapshot() {
  return true; // Always show "Online" for server-generated HTML
}

function subscribe(callback) {
  // ...
}
```

`getServerSnapshot` 函数类似于 `getSnapshot`，但仅在两种情况下运行：

- 在服务端生成 HTML 时运行。
- 在客户端[水合（hydration）](/zh-doc-react/reference/react-dom/client/hydrateRoot/)期间运行，即 React 接收服务端 HTML 并赋予其交互能力的时候。

这样可以提供应用变得可交互之前所使用的初始快照值。如果服务端渲染不存在有意义的初始值，则省略此参数，以[强制在客户端渲染](/zh-doc-react/reference/react/Suspense/#providing-a-fallback-for-server-errors-and-client-only-content)。

:::tip[提示]
确保 `getServerSnapshot` 在客户端首次渲染时返回的数据与服务端返回的数据完全一致。例如，如果 `getServerSnapshot` 在服务端返回了一些预先填充的存储内容，就需要将这些内容传给客户端。一种方法是在服务端渲染期间输出一个 `<script>` 标签，设置类似 `window.MY_STORE_DATA` 的全局变量，然后在客户端的 `getServerSnapshot` 中从该全局变量读取数据。你的外部存储应该会提供相应说明。
:::

## 常见问题排查 {#troubleshooting}

### 收到错误：“The result of getSnapshot should be cached” {#im-getting-an-error-the-result-of-getsnapshot-should-be-cached}

这一错误意味着 `getSnapshot` 函数每次被调用时都返回一个新对象，例如：

```js {2-5}
function getSnapshot() {
  // 🔴 Do not return always different objects from getSnapshot
  return {
    todos: myStore.todos
  };
}
```

如果 `getSnapshot` 返回值与上次不同，React 会重新渲染组件。因此，如果你始终返回不同的值，就会陷入无限循环并收到这个错误。

只有实际发生变化时，`getSnapshot` 才应该返回不同的对象。如果存储包含不可变数据，可以直接返回这些数据：

```js {2-3}
function getSnapshot() {
  // ✅ You can return immutable data
  return myStore.todos;
}
```

如果存储的数据可变，`getSnapshot` 函数应返回它的不可变快照。这意味着它*确实*需要创建新对象，但不应在每次调用时都这样做。相反，应保存上一次计算的快照，如果存储中的数据没有变化，就返回与上次相同的快照。如何判断可变数据是否发生变化，取决于你的可变存储。

### 每次重新渲染后都会调用 subscribe 函数 {#my-subscribe-function-gets-called-after-every-re-render}

这个 `subscribe` 函数定义在组件*内部*，因此在每次重新渲染时都会是不同的函数：

```js {2-5}
function ChatIndicator() {
  // 🚩 Always a different function, so React will resubscribe on every re-render
  function subscribe() {
    // ...
  }

  const isOnline = useSyncExternalStore(subscribe, getSnapshot);

  // ...
}
```

如果在不同渲染之间传入了不同的 `subscribe` 函数，React 会重新订阅存储。如果这造成了性能问题，并且希望避免重新订阅，可以将 `subscribe` 函数移到组件外部：

```js {1-4}
// ✅ Always the same function, so React won't need to resubscribe
function subscribe() {
  // ...
}

function ChatIndicator() {
  const isOnline = useSyncExternalStore(subscribe, getSnapshot);
  // ...
}
```

另一种方法是使用 [`useCallback`](/zh-doc-react/reference/react/useCallback/) 包裹 `subscribe`，仅在某个参数改变时重新订阅：

```js {2-5}
function ChatIndicator({ userId }) {
  // ✅ Same function as long as userId doesn't change
  const subscribe = useCallback(() => {
    // ...
  }, [userId]);

  const isOnline = useSyncExternalStore(subscribe, getSnapshot);

  // ...
}
```
