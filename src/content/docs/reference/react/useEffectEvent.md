---
title: "useEffectEvent"
slug: "reference/react/useEffectEvent"
original: "https://react.dev/reference/react/useEffectEvent"
sourceHash: "6e1e3027f0a2edebb08925006acd06534838f51b8650f067b006cb98782a1d54"
---

<span id="react-useeffectevent-title"></span>

`useEffectEvent` 是一个 React Hook，用于将事件与 Effect 分离。

```js
const onEvent = useEffectEvent(callback)
```

## 参考 {#reference}

### `useEffectEvent(callback)` {#useeffectevent}

在组件顶层调用 `useEffectEvent`，即可创建一个 Effect Event（Effect 事件）。

```js {4,6}
import { useEffectEvent, useEffect } from 'react';

function ChatRoom({ roomId, theme }) {
  const onConnected = useEffectEvent(() => {
    showNotification('Connected!', theme);
  });
}
```

Effect Event 是 Effect 逻辑的一部分，但行为更像事件处理函数。它始终能够读取渲染产生的最新值（如 props 和 state），而不需要重新同步 Effect，因此不会纳入 Effect 的依赖项。参见[将事件与 Effect 分离](/zh-doc-react/learn/separating-events-from-effects/#extracting-non-reactive-logic-out-of-effects)。

[查看下方更多示例。](#usage)

#### 参数 {#parameters}

- `callback`：包含 Effect Event 逻辑的函数。可以接受任意数量的参数，返回任意值。当你调用返回的 Effect Event 函数时，`callback` 始终访问调用时最近一次提交的渲染值。

#### 返回值 {#returns}

`useEffectEvent` 返回一个与 `callback` 类型签名相同的 Effect Event 函数。

可以在同一组件的 `useEffect`、`useLayoutEffect`、`useInsertionEffect` 或其他 Effect Event 中调用此函数。

#### 注意事项 {#caveats}

- `useEffectEvent` 是 Hook，因此只能在**组件顶层**或自己的 Hook 中调用，不能在循环或条件语句中调用。如有此类需要，请提取一个新组件并将 Effect Event 移入其中。
- Effect Event 只能在 Effect 或其他 Effect Event 中调用。不要在渲染期间调用，也不要将它传给其他组件或 Hook。[ `eslint-plugin-react-hooks`](/zh-doc-react/reference/eslint-plugin-react-hooks/) 的静态检查规则会强制执行此限制。
- 不要利用 `useEffectEvent` 规避 Effect 依赖数组中的依赖项。这会掩盖 bug，并使代码更难理解。仅将它用于真正由 Effect 触发的事件逻辑。
- Effect Event 函数的标识不稳定：每次渲染都会刻意让它发生变化。

#### 为什么 Effect Event 的标识不稳定？ {#why-are-effect-events-not-stable}

与 `useState` 返回的 `set` 函数或 ref 不同，Effect Event 函数没有稳定的标识。每次渲染时都会刻意改变其标识：

```js
// 🔴 Wrong: including Effect Event in dependencies
useEffect(() => {
  onSomething();
}, [onSomething]); // ESLint will warn about this
```

这是有意为之的设计。Effect Event 只能在同一组件的 Effect 内调用。由于只能在局部调用、不能传给其他组件或加入依赖数组，稳定的标识并无实际用途，反而会掩盖 bug。

不稳定的标识就像运行时断言：如果代码错误地依赖函数标识，你就会看到 Effect 在每次渲染时重新运行，使 bug 显而易见。

此设计进一步强调，Effect Event 在概念上属于特定 Effect，而不是退出响应式行为的通用 API。

## 用法 {#usage}

### 在 Effect 中使用事件 {#using-an-event-in-an-effect}

在组件顶层调用 `useEffectEvent`，创建一个 *Effect Event*：

```js [[1, 1, "onConnected"]]
const onConnected = useEffectEvent(() => {
  if (!muted) {
    showNotification('Connected!');
  }
});
```

`useEffectEvent` 接受事件回调并返回一个 **① Effect Event**。Effect Event 是可以在 Effect 内调用、却不会使 Effect 重新连接的函数：

```js [[1, 3, "onConnected"]]
useEffect(() => {
  const connection = createConnection(roomId);
  connection.on('connected', onConnected);
  connection.connect();
  return () => {
    connection.disconnect();
  }
}, [roomId]);
```

由于 `onConnected` 是 **① Effect Event**，`muted` 和 `onConnected` 都不属于 Effect 的依赖项。

:::warning[注意]
##### 不要利用 Effect Event 跳过依赖项 {#pitfall-skip-dependencies}

你或许会想使用 `useEffectEvent`，从而不必列出自认为“不必要”的依赖项。然而这样会掩盖 bug，使代码更难理解：

```js
// 🔴 Wrong: Using Effect Events to hide dependencies
const logVisit = useEffectEvent(() => {
  log(pageUrl);
});

useEffect(() => {
  logVisit()
}, []); // Missing pageUrl means you miss logs
```

如果某个值应当触发 Effect 重新运行，请保留该依赖项。Effect Event 只适用于确实不应重新触发 Effect 的逻辑。

参见[将事件与 Effect 分离](/zh-doc-react/learn/separating-events-from-effects/)。
:::

### 在定时器中读取最新值 {#using-a-timer-with-latest-values}

在 Effect 中使用 `setInterval` 或 `setTimeout` 时，你往往希望能读取渲染中的最新值，而不必在每次值变化时重启定时器。

以下计数器每秒将 `count` 增加当前 `increment` 的值。`onTick` Effect Event 可以读取最新的 `count` 和 `increment`，而无需重启定时器：

:::info[交互示例]
[在 React 官方原文章节中运行、编辑此示例](https://react.dev/reference/react/useEffectEvent#using-a-timer-with-latest-values)
:::

```js
import { useState, useEffect, useEffectEvent } from 'react';

export default function Timer() {
  const [count, setCount] = useState(0);
  const [increment, setIncrement] = useState(1);

  const onTick = useEffectEvent(() => {
    setCount(count + increment);
  });

  useEffect(() => {
    const id = setInterval(() => {
      onTick();
    }, 1000);
    return () => {
      clearInterval(id);
    };
  }, []);

  return (
    <>
      <h1>
        Counter: {count}
        <button onClick={() => setCount(0)}>Reset</button>
      </h1>
      <hr />
      <p>
        Every second, increment by:
        <button disabled={increment === 0} onClick={() => {
          setIncrement(i => i - 1);
        }}>–</button>
        <b>{increment}</b>
        <button onClick={() => {
          setIncrement(i => i + 1);
        }}>+</button>
      </p>
    </>
  );
}
```

```css
button { margin: 10px; }
```

试着在定时器运行期间改变步进值。计数器立即使用新的步进值，但定时器仍会平稳地运行，不会重启。

### 在事件监听器中读取最新值 {#using-an-event-listener-with-latest-values}

在 Effect 中设置事件监听器时，往往需要在回调中读取渲染的最新值。如果没有 `useEffectEvent`，就必须在依赖项中包含这些值，导致每次值变化时都移除并重新添加监听器。

这个示例中的小圆点会跟随光标移动，但仅限勾选“Can move”（允许移动）时。`onMove` Effect Event 始终读取最新的 `canMove`，而无需重新运行 Effect：

:::info[交互示例]
[在 React 官方原文章节中运行、编辑此示例](https://react.dev/reference/react/useEffectEvent#using-an-event-listener-with-latest-values)
:::

```js
import { useState, useEffect, useEffectEvent } from 'react';

export default function App() {
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [canMove, setCanMove] = useState(true);

  const onMove = useEffectEvent(e => {
    if (canMove) {
      setPosition({ x: e.clientX, y: e.clientY });
    }
  });

  useEffect(() => {
    window.addEventListener('pointermove', onMove);
    return () => window.removeEventListener('pointermove', onMove);
  }, []);

  return (
    <>
      <label>
        <input
          type="checkbox"
          checked={canMove}
          onChange={e => setCanMove(e.target.checked)}
        />
        The dot is allowed to move
      </label>
      <hr />
      <div style={{
        position: 'absolute',
        backgroundColor: 'pink',
        borderRadius: '50%',
        opacity: 0.6,
        transform: `translate(${position.x}px, ${position.y}px)`,
        pointerEvents: 'none',
        left: -20,
        top: -20,
        width: 40,
        height: 40,
      }} />
    </>
  );
}
```

```css
body {
  height: 200px;
}
```

切换复选框并移动光标。小圆点立即响应复选框的状态，但事件监听器仅在组件挂载时设置一次。

### 避免重新连接外部系统 {#showing-a-notification-without-reconnecting}

`useEffectEvent` 的常见用途是：你希望响应某个 Effect 执行操作，但该操作依赖一个你不希望响应其变化的值。

这个示例中，聊天组件连接到房间并在连接成功时显示通知。用户可以通过复选框静音通知，但不希望每次更改设置时都重新连接聊天室：

:::info[交互示例]
[在 React 官方原文章节中运行、编辑此示例](https://react.dev/reference/react/useEffectEvent#showing-a-notification-without-reconnecting)
:::

```json package.json hidden
{
  "dependencies": {
    "react": "latest",
    "react-dom": "latest",
    "react-scripts": "latest",
    "toastify-js": "1.12.0"
  },
  "scripts": {
    "start": "react-scripts start",
    "build": "react-scripts build",
    "test": "react-scripts test --env=jsdom",
    "eject": "react-scripts eject"
  }
}
```

```js
import { useState, useEffect, useEffectEvent } from 'react';
import { createConnection } from './chat.js';
import { showNotification } from './notifications.js';

function ChatRoom({ roomId, muted }) {
  const onConnected = useEffectEvent((roomId) => {
    console.log('✅ Connected to ' + roomId + ' (muted: ' + muted + ')');
    if (!muted) {
      showNotification('Connected to ' + roomId);
    }
  });

  useEffect(() => {
    const connection = createConnection(roomId);
    console.log('⏳ Connecting to ' + roomId + '...');
    connection.on('connected', () => {
      onConnected(roomId);
    });
    connection.connect();
    return () => {
      console.log('❌ Disconnected from ' + roomId);
      connection.disconnect();
    }
  }, [roomId]);

  return <h1>Welcome to the {roomId} room!</h1>;
}

export default function App() {
  const [roomId, setRoomId] = useState('general');
  const [muted, setMuted] = useState(false);
  return (
    <>
      <label>
        Choose the chat room:{' '}
        <select
          value={roomId}
          onChange={e => setRoomId(e.target.value)}
        >
          <option value="general">general</option>
          <option value="travel">travel</option>
          <option value="music">music</option>
        </select>
      </label>
      <label>
        <input
          type="checkbox"
          checked={muted}
          onChange={e => setMuted(e.target.checked)}
        />
        Mute notifications
      </label>
      <hr />
      <ChatRoom
        roomId={roomId}
        muted={muted}
      />
    </>
  );
}
```

```js src/chat.js
const serverUrl = 'https://localhost:1234';

export function createConnection(roomId) {
  // A real implementation would actually connect to the server
  let connectedCallback;
  let timeout;
  return {
    connect() {
      timeout = setTimeout(() => {
        if (connectedCallback) {
          connectedCallback();
        }
      }, 100);
    },
    on(event, callback) {
      if (connectedCallback) {
        throw Error('Cannot add the handler twice.');
      }
      if (event !== 'connected') {
        throw Error('Only "connected" event is supported.');
      }
      connectedCallback = callback;
    },
    disconnect() {
      clearTimeout(timeout);
    }
  };
}
```

```js src/notifications.js
import Toastify from 'toastify-js';
import 'toastify-js/src/toastify.css';

export function showNotification(message, theme) {
  Toastify({
    text: message,
    duration: 2000,
    gravity: 'top',
    position: 'right',
    style: {
      background: theme === 'dark' ? 'black' : 'white',
      color: theme === 'dark' ? 'white' : 'black',
    },
  }).showToast();
}
```

```css
label { display: block; margin-top: 10px; }
```

试着切换房间。聊天会重新连接并显示通知。现在将通知静音。由于 `muted` 是在 Effect Event 而不是 Effect 中读取的，聊天仍然保持连接。

### 在自定义 Hook 中使用 Effect Event {#using-effect-events-in-custom-hooks}

可以在自己的自定义 Hook 中使用 `useEffectEvent`。这样就能编写封装 Effect 的可复用 Hook，并使部分值保持非响应式：

:::info[交互示例]
[在 React 官方原文章节中运行、编辑此示例](https://react.dev/reference/react/useEffectEvent#using-effect-events-in-custom-hooks)
:::

```js
import { useState, useEffect, useEffectEvent } from 'react';

function useInterval(callback, delay) {
  const onTick = useEffectEvent(callback);

  useEffect(() => {
    if (delay === null) {
      return;
    }
    const id = setInterval(() => {
      onTick();
    }, delay);
    return () => clearInterval(id);
  }, [delay]);
}

function Counter({ incrementBy }) {
  const [count, setCount] = useState(0);

  useInterval(() => {
    setCount(c => c + incrementBy);
  }, 1000);

  return (
    <div>
      <h2>Count: {count}</h2>
      <p>Incrementing by {incrementBy} every second</p>
    </div>
  );
}

export default function App() {
  const [incrementBy, setIncrementBy] = useState(1);

  return (
    <>
      <label>
        Increment by:{' '}
        <select
          value={incrementBy}
          onChange={(e) => setIncrementBy(Number(e.target.value))}
        >
          <option value={1}>1</option>
          <option value={5}>5</option>
          <option value={10}>10</option>
        </select>
      </label>
      <hr />
      <Counter incrementBy={incrementBy} />
    </>
  );
}
```

```css
label { display: block; margin-bottom: 8px; }
```

在这个示例中，`useInterval` 是设置定时器的自定义 Hook。传给它的 `callback` 被包装在 Effect Event 中，因此即使每次渲染传入新的 `callback`，定时器也不会重置。

## 故障排查 {#troubleshooting}

### 出现错误：“A function wrapped in useEffectEvent can't be called during rendering” {#cant-call-during-rendering}

此错误表示你在组件的渲染阶段调用了 Effect Event 函数。Effect Event 只能在 Effect 或其他 Effect Event 中调用。

```js
function MyComponent({ data }) {
  const onLog = useEffectEvent(() => {
    console.log(data);
  });

  // 🔴 Wrong: calling during render
  onLog();

  // ✅ Correct: call from an Effect
  useEffect(() => {
    onLog();
  }, []);

  return <div>{data}</div>;
}
```

如果需要在渲染期间执行逻辑，不要用 `useEffectEvent` 包装它。直接调用该逻辑，或将其移入 Effect。

### 出现 lint 错误：“Functions returned from useEffectEvent must not be included in the dependency array” {#effect-event-in-deps}

如果看到类似“`useEffectEvent` 返回的函数不能包含在依赖数组中”的警告，请从依赖项中移除 Effect Event：

```js
const onSomething = useEffectEvent(() => {
  // ...
});

// 🔴 Wrong: Effect Event in dependencies
useEffect(() => {
  onSomething();
}, [onSomething]);

// ✅ Correct: no Effect Event in dependencies
useEffect(() => {
  onSomething();
}, []);
```

Effect Event 的设计目的就是在 Effect 中调用，而无需将其列为依赖项。静态检查器强制执行此规则，因为函数标识[刻意设计为不稳定](#why-are-effect-events-not-stable)。将它加入依赖项会导致 Effect 在每次渲染时重新运行。

### 出现 lint 错误：“... is a function created with useEffectEvent, and can only be called from Effects” {#effect-event-called-outside-effect}
如果看到类似“……是 React Hook `useEffectEvent` 创建的函数，只能从 Effect 和 Effect Event 中调用”的警告，说明你在错误的位置调用了该函数：

```js
const onSomething = useEffectEvent(() => {
  console.log(value);
});

// 🔴 Wrong: calling from event handler
function handleClick() {
  onSomething();
}

// 🔴 Wrong: passing to child component
return <Child onSomething={onSomething} />;

// ✅ Correct: calling from Effect
useEffect(() => {
  onSomething();
}, []);
```

Effect Event 专为定义它的组件内部的 Effect 所设计。如果需要用作事件处理函数或传给子组件的回调，请改用普通函数或 `useCallback`。
