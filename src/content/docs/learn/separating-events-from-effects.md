---
title: "将事件与 Effect 分离"
slug: "learn/separating-events-from-effects"
original: "https://react.dev/learn/separating-events-from-effects"
sourceHash: "0754d3d3efd767594159e1d7214bcffd3e3903c2e340d80777886ecd3ab0994e"
---

事件处理函数只在你再次执行相同的交互时才会重新运行。与事件处理函数不同，如果 Effect 读取的某个值（如 prop 或 state 变量）与上次渲染时不同，它便会重新同步。有时你也希望混合使用这两种行为：让某个 Effect 响应一些值重新运行，而不响应另外一些值。本文会教你怎样实现这一点。

:::info[你将学习]
- 如何选择事件处理函数与 Effect
- 为什么 Effect 是响应式的，而事件处理函数却不是
- 希望 Effect 中的部分代码不具有响应性时，该怎么办
- 什么是 Effect Event，如何将其从 Effect 中提取出来
- 如何使用 Effect Event 从 Effect 中读取最新的 props 和 state
:::

## 在事件处理函数与 Effect 之间作出选择 {#choosing-between-event-handlers-and-effects}

首先，回顾事件处理函数与 Effect 的区别。

假设你正在实现一个聊天室组件。需求如下：

1. 组件应自动连接到选中的聊天室。
2. 点击“Send”按钮时，应该向聊天室发送消息。

假设你已为两者编写好代码，却不确定应将其放在哪里。应该使用事件处理函数还是 Effect 呢？每当需要回答这个问题时，都应该考虑[代码*为什么*需要运行](/zh-doc-react/learn/synchronizing-with-effects/#what-are-effects-and-how-are-they-different-from-events)。

### 事件处理函数响应特定的交互运行 {#event-handlers-run-in-response-to-specific-interactions}

从用户角度看，发送消息应该*因为*那个特定的“Send”按钮被点击才发生。若在任何其他时间或由于其他原因发送消息，用户将会很不高兴。这就是为什么发送消息应放在事件处理函数中。事件处理函数让你可以处理特定交互：

```js {4-6}
function ChatRoom({ roomId }) {
  const [message, setMessage] = useState('');
  // ...
  function handleSendClick() {
    sendMessage(message);
  }
  // ...
  return (
    <>
      <input value={message} onChange={e => setMessage(e.target.value)} />
      <button onClick={handleSendClick}>Send</button>
    </>
  );
}
```

通过事件处理函数可以确保 `sendMessage(message)` *只*在用户按下按钮时运行。

### Effect 在需要同步时运行 {#effects-run-whenever-synchronization-is-needed}

回顾一下，你还需要让组件与聊天室保持连接。这些代码应该放在哪里呢？

运行这些代码的*原因*并非某个特定交互。用户为什么、以及如何跳转到聊天室界面，并不重要。既然用户现在看着聊天室且可以与它交互，组件就需要与选中的聊天服务器保持连接。即使聊天室组件是应用的初始界面，用户尚未进行任何交互，你也*仍然*需要连接它。因此，它是一个 Effect：

```js {3-9}
function ChatRoom({ roomId }) {
  // ...
  useEffect(() => {
    const connection = createConnection(serverUrl, roomId);
    connection.connect();
    return () => {
      connection.disconnect();
    };
  }, [roomId]);
  // ...
}
```

通过这段代码，你可以确保始终存在与当前选中的聊天服务器的有效连接，*不论*用户执行了何种交互。不管用户刚打开应用，还是选择了其他聊天室，或跳转到其他界面又返回，Effect 都能确保组件*与当前选中的聊天室保持同步*，并[在必要时重新连接](/zh-doc-react/learn/lifecycle-of-reactive-effects/#why-synchronization-may-need-to-happen-more-than-once)。

```js
import { useState, useEffect } from 'react';
import { createConnection, sendMessage } from './chat.js';

const serverUrl = 'https://localhost:1234';

function ChatRoom({ roomId }) {
  const [message, setMessage] = useState('');

  useEffect(() => {
    const connection = createConnection(serverUrl, roomId);
    connection.connect();
    return () => connection.disconnect();
  }, [roomId]);

  function handleSendClick() {
    sendMessage(message);
  }

  return (
    <>
      <h1>Welcome to the {roomId} room!</h1>
      <input value={message} onChange={e => setMessage(e.target.value)} />
      <button onClick={handleSendClick}>Send</button>
    </>
  );
}

export default function App() {
  const [roomId, setRoomId] = useState('general');
  const [show, setShow] = useState(false);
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
      <button onClick={() => setShow(!show)}>
        {show ? 'Close chat' : 'Open chat'}
      </button>
      {show && <hr />}
      {show && <ChatRoom roomId={roomId} />}
    </>
  );
}
```

```js src/chat.js
export function sendMessage(message) {
  console.log('🔵 You sent: ' + message);
}

export function createConnection(serverUrl, roomId) {
  // A real implementation would actually connect to the server
  return {
    connect() {
      console.log('✅ Connecting to "' + roomId + '" room at ' + serverUrl + '...');
    },
    disconnect() {
      console.log('❌ Disconnected from "' + roomId + '" room at ' + serverUrl);
    }
  };
}
```

```css
input, select { margin-right: 20px; }
```

:::info[交互示例]
[前往 React 官方文档运行示例 ↗](https://react.dev/learn/separating-events-from-effects#effects-run-whenever-synchronization-is-needed)
:::

## 响应式值与响应式逻辑 {#reactive-values-and-reactive-logic}

直观来说，可以认为事件处理函数总是“手动”触发的，例如通过点击按钮。而 Effect 是“自动的”：它们会按需要的频率运行和重新运行，从而保持同步。

还有一种更加精确的思考方式。

props、state 以及组件函数体中声明的变量被称作*响应式值*。在本例中，`serverUrl` 不是响应式值，但 `roomId` 和 `message` 是。它们参与渲染的数据流：

```js [[2, 3, "roomId"], [2, 4, "message"]]
const serverUrl = 'https://localhost:1234';

function ChatRoom({ roomId }) {
  const [message, setMessage] = useState('');

  // ...
}
```

此类响应式值可能因重新渲染而改变。例如，用户可能编辑 `message`，或在下拉列表中选择不同的 `roomId`。事件处理函数与 Effect 对变化的响应方式有所不同：

- **事件处理函数内部的逻辑并不具有响应性。** 除非用户再次执行同样的交互（例如点击），否则不会重新运行。事件处理函数可以读取响应式值，但不需要对它们的变化作出“响应”。
- **Effect 内部的逻辑是响应式的。** 如果 Effect 读取了响应式值，[就必须将其指定为依赖项](/zh-doc-react/learn/lifecycle-of-reactive-effects/#effects-react-to-reactive-values)。然后，如果重新渲染导致该值改变，React 将使用新值重新运行 Effect 的逻辑。

让我们重新审视前面的示例，来说明这种区别。

### 事件处理函数内的逻辑不具有响应性 {#logic-inside-event-handlers-is-not-reactive}

看看这行代码。这段逻辑应该具有响应性吗？

```js [[2, 2, "message"]]
    // ...
    sendMessage(message);
    // ...
```

从用户视角看，**`message` 发生变化*并不*意味着用户想要发送消息。** 这仅仅意味着用户正在输入。换句话说，发送消息的逻辑不应当具有响应性。它不应仅仅因为*响应式值*发生了变化就重新运行。所以它应该放在事件处理函数中：

```js {2}
  function handleSendClick() {
    sendMessage(message);
  }
```

事件处理函数不具有响应性，因此 `sendMessage(message)` 仅在用户点击 Send 按钮时运行。

### Effect 内部的逻辑是响应式的 {#logic-inside-effects-is-reactive}

现在回到下面几行：

```js [[2, 2, "roomId"]]
    // ...
    const connection = createConnection(serverUrl, roomId);
    connection.connect();
    // ...
```

从用户视角看，**`roomId` 改变*确实*意味着想连接到一个不同的聊天室。** 换句话说，连接聊天室的逻辑应当具有响应性。你的确*希望*这些代码“跟上”*响应式值*，并在该值变化时再次运行。所以它应该放在 Effect 中：

```js {2-3}
  useEffect(() => {
    const connection = createConnection(serverUrl, roomId);
    connection.connect();
    return () => {
      connection.disconnect()
    };
  }, [roomId]);
```

Effect 是响应式的，因此 `createConnection(serverUrl, roomId)` 和 `connection.connect()` 将为每个不同的 `roomId` 值运行。Effect 保持聊天连接与当前选中的聊天室同步。

## 从 Effect 中提取非响应式逻辑 {#extracting-non-reactive-logic-out-of-effects}

当你希望将响应式逻辑与非响应式逻辑混合使用时，事情就变得更加棘手。

例如，假设希望在用户连接到聊天服务器时展示通知。为使通知以正确的颜色显示，你从 props 中读取当前主题（深色或浅色）：

```js {1,4-6}
function ChatRoom({ roomId, theme }) {
  useEffect(() => {
    const connection = createConnection(serverUrl, roomId);
    connection.on('connected', () => {
      showNotification('Connected!', theme);
    });
    connection.connect();
    // ...
```

然而，`theme` 是响应式值（它可能因为重新渲染而改变），而[ Effect 读取的每一个响应式值都必须声明为其依赖项](/zh-doc-react/learn/lifecycle-of-reactive-effects/#react-verifies-that-you-specified-every-reactive-value-as-a-dependency)。现在你不得不将 `theme` 指定为 Effect 的依赖项：

```js {5,11}
function ChatRoom({ roomId, theme }) {
  useEffect(() => {
    const connection = createConnection(serverUrl, roomId);
    connection.on('connected', () => {
      showNotification('Connected!', theme);
    });
    connection.connect();
    return () => {
      connection.disconnect()
    };
  }, [roomId, theme]); // ✅ All dependencies declared
  // ...
```

试用这个示例，看看能否发现这种用户体验的问题：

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
import { useState, useEffect } from 'react';
import { createConnection, sendMessage } from './chat.js';
import { showNotification } from './notifications.js';

const serverUrl = 'https://localhost:1234';

function ChatRoom({ roomId, theme }) {
  useEffect(() => {
    const connection = createConnection(serverUrl, roomId);
    connection.on('connected', () => {
      showNotification('Connected!', theme);
    });
    connection.connect();
    return () => connection.disconnect();
  }, [roomId, theme]);

  return <h1>Welcome to the {roomId} room!</h1>
}

export default function App() {
  const [roomId, setRoomId] = useState('general');
  const [isDark, setIsDark] = useState(false);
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
          checked={isDark}
          onChange={e => setIsDark(e.target.checked)}
        />
        Use dark theme
      </label>
      <hr />
      <ChatRoom
        roomId={roomId}
        theme={isDark ? 'dark' : 'light'}
      />
    </>
  );
}
```

```js src/chat.js
export function createConnection(serverUrl, roomId) {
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

:::info[交互示例]
[前往 React 官方文档运行示例 ↗](https://react.dev/learn/separating-events-from-effects#extracting-non-reactive-logic-out-of-effects)
:::

当 `roomId` 改变时，聊天室会如你预期般重新连接。不过，因为 `theme` 同样是依赖项，所以每当在深色与浅色主题之间切换时，聊天室*也会*重新连接。这可不太好！

换句话说，尽管下面这行代码位于（具有响应性的）Effect 中，你却*不希望*它具有响应性：

```js
      // ...
      showNotification('Connected!', theme);
      // ...
```

你需要找到一种方法，将这段非响应式逻辑与周围具有响应性的 Effect 分离开来。

### 声明 Effect Event {#declaring-an-effect-event}

使用一种名为 [`useEffectEvent`](/zh-doc-react/reference/react/useEffectEvent/) 的特殊 Hook，将这些非响应式逻辑从 Effect 中提取出来：

```js {1,4-6}
import { useEffect, useEffectEvent } from 'react';

function ChatRoom({ roomId, theme }) {
  const onConnected = useEffectEvent(() => {
    showNotification('Connected!', theme);
  });
  // ...
```

这里的 `onConnected` 称作一个 *Effect Event*。它是 Effect 逻辑的一部分，却更像事件处理函数。其内部的逻辑不具有响应性，并且始终可以“看到”最新的 props 和 state 值。

现在可以在 Effect 内调用 `onConnected` Effect Event：

```js {2-4,9,13}
function ChatRoom({ roomId, theme }) {
  const onConnected = useEffectEvent(() => {
    showNotification('Connected!', theme);
  });

  useEffect(() => {
    const connection = createConnection(serverUrl, roomId);
    connection.on('connected', () => {
      onConnected();
    });
    connection.connect();
    return () => connection.disconnect();
  }, [roomId]); // ✅ All dependencies declared
  // ...
```

这样便解决了问题。请注意，你必须从 Effect 的依赖项列表中*移除* `theme`，因为 Effect 不再使用它。也无需将 `onConnected` *添加*进去，因为 **Effect Event 不具有响应性，而且必须从依赖项中省略。**

验证新行为是否符合你的预期：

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
import { useState, useEffect } from 'react';
import { useEffectEvent } from 'react';
import { createConnection, sendMessage } from './chat.js';
import { showNotification } from './notifications.js';

const serverUrl = 'https://localhost:1234';

function ChatRoom({ roomId, theme }) {
  const onConnected = useEffectEvent(() => {
    showNotification('Connected!', theme);
  });

  useEffect(() => {
    const connection = createConnection(serverUrl, roomId);
    connection.on('connected', () => {
      onConnected();
    });
    connection.connect();
    return () => connection.disconnect();
  }, [roomId]);

  return <h1>Welcome to the {roomId} room!</h1>
}

export default function App() {
  const [roomId, setRoomId] = useState('general');
  const [isDark, setIsDark] = useState(false);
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
          checked={isDark}
          onChange={e => setIsDark(e.target.checked)}
        />
        Use dark theme
      </label>
      <hr />
      <ChatRoom
        roomId={roomId}
        theme={isDark ? 'dark' : 'light'}
      />
    </>
  );
}
```

```js src/chat.js
export function createConnection(serverUrl, roomId) {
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

```js src/notifications.js hidden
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

:::info[交互示例]
[前往 React 官方文档运行示例 ↗](https://react.dev/learn/separating-events-from-effects#declaring-an-effect-event)
:::

你可以认为 Effect Event 与事件处理函数非常相似。两者最主要的区别在于，事件处理函数响应用户交互运行，而 Effect Event 则是由你从 Effect 中触发的。Effect Event 让你能够在 Effect 的响应性与不应该具有响应性的代码之间“打断连接”。

### 使用 Effect Event 读取最新的 props 和 state {#reading-latest-props-and-state-with-effect-events}

Effect Event 能帮助你修复许多可能让你忍不住去屏蔽依赖项检查规则的模式。

例如，假设存在一个记录页面访问的 Effect：

```js
function Page() {
  useEffect(() => {
    logVisit();
  }, []);
  // ...
}
```

后来，你为网站添加了多条路由。现在 `Page` 组件接收一个包含当前路径的 `url` prop。你希望将 `url` 作为 `logVisit` 调用的一部分传入，但依赖项检查规则发出了警告：

```js {1,3}
function Page({ url }) {
  useEffect(() => {
    logVisit(url);
  }, []); // 🔴 React Hook useEffect has a missing dependency: 'url'
  // ...
}
```

想想你想让代码做什么。你*希望*针对不同的 URL 记录独立的访问，因为每个 URL 代表不同的页面。换句话说，此 `logVisit` 调用*应该*对 `url` 具有响应性。因此，在此情况下，遵循依赖项检查工具的建议，将 `url` 添加为依赖项，是合理的：

```js {4}
function Page({ url }) {
  useEffect(() => {
    logVisit(url);
  }, [url]); // ✅ All dependencies declared
  // ...
}
```

现在假设你希望在每次页面访问记录中包含购物车内的商品数量：

```js {2-3,6}
function Page({ url }) {
  const { items } = useContext(ShoppingCartContext);
  const numberOfItems = items.length;

  useEffect(() => {
    logVisit(url, numberOfItems);
  }, [url]); // 🔴 React Hook useEffect has a missing dependency: 'numberOfItems'
  // ...
}
```

在 Effect 内部使用了 `numberOfItems`，因此代码检查工具要求将其添加为依赖项。不过，你*并不*希望 `logVisit` 调用对 `numberOfItems` 具有响应性。如果用户将某个商品加入购物车，`numberOfItems` 发生变化，并*不意味着*用户再次访问了该页面。换句话说，从某种意义上说，*访问页面*是一个“事件”，发生于一个精确的时间点。

将代码拆分为两部分：

```js {5-7,10}
function Page({ url }) {
  const { items } = useContext(ShoppingCartContext);
  const numberOfItems = items.length;

  const onVisit = useEffectEvent(visitedUrl => {
    logVisit(visitedUrl, numberOfItems);
  });

  useEffect(() => {
    onVisit(url);
  }, [url]); // ✅ All dependencies declared
  // ...
}
```

这里，`onVisit` 是一个 Effect Event。其内部代码不具有响应性，因此可以使用 `numberOfItems`（或者任何其他响应式值！），而不必担心它改变时引起周围的代码重新执行。

另一方面，Effect 自身仍然具有响应性。Effect 内的代码使用了 `url` prop，因此只要重新渲染中出现不同的 `url`，Effect 就会重新运行。接着它将调用 `onVisit` Effect Event。

结果，你将在 `url` 每次改变时都调用 `logVisit`，并且始终读取最新的 `numberOfItems`。不过，如果 `numberOfItems` 单独发生改变，并不会使任何代码重新运行。

:::tip[注意]
你可能想知道，能否不传入任何参数地调用 `onVisit()`，并在内部读取 `url`：

```js {2,6}
  const onVisit = useEffectEvent(() => {
    logVisit(url, numberOfItems);
  });

  useEffect(() => {
    onVisit();
  }, [url]);
```

这样确实能够工作，不过最好还是将这个 `url` 显式传给 Effect Event。**通过将 `url` 作为参数传给 Effect Event，你表明从用户视角来看，访问具有不同 `url` 的页面构成了不同的“事件”。** `visitedUrl` 是已发生“事件”的一*部分*：

```js {1-2,6}
  const onVisit = useEffectEvent(visitedUrl => {
    logVisit(visitedUrl, numberOfItems);
  });

  useEffect(() => {
    onVisit(url);
  }, [url]);
```

因为 Effect Event 显式“要求”接收 `visitedUrl`，你现在无法意外地将 `url` 从 Effect 依赖项中删除。如果删除 `url` 依赖项（导致不同的页面访问被计为一次），代码检查工具就会发出警告。你希望 `onVisit` 对 `url` 具有响应性，因此并不在内部读取 `url`（它在内部不具有响应性），而是*从 Effect 中*传入它。

当 Effect 内部存在异步逻辑时，这点特别重要：

```js {6,8}
  const onVisit = useEffectEvent(visitedUrl => {
    logVisit(visitedUrl, numberOfItems);
  });

  useEffect(() => {
    setTimeout(() => {
      onVisit(url);
    }, 5000); // Delay logging visits
  }, [url]);
```

这里，`onVisit` 内的 `url` 对应*最新*的 `url`（此时可能已改变），但 `visitedUrl` 对应的则是最初引发这个 Effect（以及此次 `onVisit` 调用）运行的那个 `url`。
:::

::::details[深入了解]
#### 可以改为屏蔽依赖项检查工具吗？ {#is-it-okay-to-suppress-the-dependency-linter-instead}

在现有代码库中，有时会看到这样屏蔽代码检查规则的做法：

```js {expectedErrors: {'react-compiler': [8]}} {7-9}
function Page({ url }) {
  const { items } = useContext(ShoppingCartContext);
  const numberOfItems = items.length;

  useEffect(() => {
    logVisit(url, numberOfItems);
    // 🔴 Avoid suppressing the linter like this:
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [url]);
  // ...
}
```

我们建议**绝不要屏蔽代码检查工具**。

屏蔽规则的第一个坏处是，当 Effect 需要对你后来引入代码中的新响应式依赖项作出“响应”时，React 不再提醒你。在之前的示例中，你将 `url` 添加到依赖项中，是*因为* React 提醒了你这么做。如果禁用代码检查工具，那么之后对这个 Effect 的任何编辑都不会获得类似提醒。这会导致错误。

下面是一个由屏蔽代码检查工具引发的令人困惑的错误。在这个示例中，`handleMove` 函数原本应该读取 `canMove` state 变量的当前值，进而决定圆点是否应跟随光标。然而，`handleMove` 中的 `canMove` 总是为 `true`。

你能看出原因吗？

```js {expectedErrors: {'react-compiler': [16]}}
import { useState, useEffect } from 'react';

export default function App() {
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [canMove, setCanMove] = useState(true);

  function handleMove(e) {
    if (canMove) {
      setPosition({ x: e.clientX, y: e.clientY });
    }
  }

  useEffect(() => {
    window.addEventListener('pointermove', handleMove);
    return () => window.removeEventListener('pointermove', handleMove);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <>
      <label>
        <input type="checkbox"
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

:::info[交互示例]
[前往 React 官方文档运行示例 ↗](https://react.dev/learn/separating-events-from-effects#is-it-okay-to-suppress-the-dependency-linter-instead)
:::

这段代码的问题出在屏蔽依赖项检查规则。如果移除屏蔽，就会发现此 Effect 应当依赖 `handleMove` 函数。这是合理的：`handleMove` 在组件函数体内声明，它因此成为响应式值。每个响应式值都必须被指定为依赖项，否则可能随着时间而变得过时！

原始代码的作者向 React “撒谎”，声称 Effect 不依赖（`[]`）任何响应式值。因此，在 `canMove`（和随之变化的 `handleMove`）改变之后，React 就没有重新同步 Effect。由于 React 没有重新同步 Effect，作为监听函数绑定的是初次渲染期间创建的 `handleMove` 函数。在初次渲染期间，`canMove` 为 `true`，这就是为什么初次渲染产生的 `handleMove` 会永远看到那个值。

**如果从不屏蔽代码检查工具，就永远不会看到值过时的问题。**

使用 `useEffectEvent`，不需要对代码检查工具“撒谎”，代码就会按预期工作：

```js
import { useState, useEffect } from 'react';
import { useEffectEvent } from 'react';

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
        <input type="checkbox"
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

:::info[交互示例]
[前往 React 官方文档运行示例 ↗](https://react.dev/learn/separating-events-from-effects#is-it-okay-to-suppress-the-dependency-linter-instead)
:::

这并不意味着 `useEffectEvent` *总是*正确的解决方案。你只应该将其应用于不希望具有响应性的那些代码行。在上述沙盒中，你不希望 Effect 代码对 `canMove` 具有响应性，这正是提取 Effect Event 有意义的原因。

阅读[移除 Effect 的依赖项](/zh-doc-react/learn/removing-effect-dependencies/)，了解其他替代屏蔽代码检查工具的正确方案。
::::

### Effect Event 的限制 {#limitations-of-effect-events}

Effect Event 的使用方式有严格限制：

- **只从 Effect 内部调用它们。**
- **绝不要将其传给其他组件或 Hook。**

例如，不要像这样声明并传递一个 Effect Event：

```js {4-6,8}
function Timer() {
  const [count, setCount] = useState(0);

  const onTick = useEffectEvent(() => {
    setCount(count + 1);
  });

  useTimer(onTick, 1000); // 🔴 Avoid: Passing Effect Events

  return <h1>{count}</h1>
}

function useTimer(callback, delay) {
  useEffect(() => {
    const id = setInterval(() => {
      callback();
    }, delay);
    return () => {
      clearInterval(id);
    };
  }, [delay, callback]); // Need to specify "callback" in dependencies
}
```

相反，始终让 Effect Event 紧邻使用它们的 Effect 声明：

```js {10-12,16,21}
function Timer() {
  const [count, setCount] = useState(0);
  useTimer(() => {
    setCount(count + 1);
  }, 1000);
  return <h1>{count}</h1>
}

function useTimer(callback, delay) {
  const onTick = useEffectEvent(() => {
    callback();
  });

  useEffect(() => {
    const id = setInterval(() => {
      onTick(); // ✅ Good: Only called locally inside an Effect
    }, delay);
    return () => {
      clearInterval(id);
    };
  }, [delay]); // No need to specify "onTick" (an Effect Event) as a dependency
}
```

Effect Event 是 Effect 代码中非响应式的“片段”，应该放在使用它们的 Effect 附近。

:::tip[回顾]
- 事件处理函数响应特定的交互运行。
- Effect 在需要同步时运行。
- 事件处理函数内的逻辑不具有响应性。
- Effect 内的逻辑是响应式的。
- 可以将 Effect 中的非响应式逻辑移入 Effect Event。
- 只从 Effect 内部调用 Effect Event。
- 不要将 Effect Event 传给其他组件或 Hook。
:::

### 挑战

#### 修复没有更新的变量 {#fix-a-variable-that-doesnt-update}

此 `Timer` 组件保存了一个每秒递增的 `count` state 变量。它每次递增的值存储在 `increment` state 变量中。你可以使用加号和减号按钮控制 `increment` 变量。

不过，无论点击加号按钮多少次，计数器仍然每秒增加一。此代码哪里出了问题？为什么在 Effect 的代码中，`increment` 总是等于 `1`？找出并修复这个错误。

:::tip[提示]
要修复此代码，只需遵循规则即可。
:::

```js {expectedErrors: {'react-compiler': [14]}}
import { useState, useEffect } from 'react';

export default function Timer() {
  const [count, setCount] = useState(0);
  const [increment, setIncrement] = useState(1);

  useEffect(() => {
    const id = setInterval(() => {
      setCount(c => c + increment);
    }, 1000);
    return () => {
      clearInterval(id);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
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

:::info[交互示例]
[前往 React 官方文档进行挑战 ↗](https://react.dev/learn/separating-events-from-effects#fix-a-variable-that-doesnt-update)
:::

:::details[参考答案]
和往常一样，在 Effect 中寻找错误时，首先寻找是否存在被屏蔽的代码检查规则。

如果删除屏蔽用的注释，React 会告诉你此 Effect 的代码依赖于 `increment`，但你通过声称此 Effect 不依赖（`[]`）任何响应式值，向 React “撒谎”了。将 `increment` 添加到依赖项数组：

```js
import { useState, useEffect } from 'react';

export default function Timer() {
  const [count, setCount] = useState(0);
  const [increment, setIncrement] = useState(1);

  useEffect(() => {
    const id = setInterval(() => {
      setCount(c => c + increment);
    }, 1000);
    return () => {
      clearInterval(id);
    };
  }, [increment]);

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

[前往 React 官方文档运行参考答案 ↗](https://react.dev/learn/separating-events-from-effects#fix-a-variable-that-doesnt-update)

现在，当 `increment` 变化时，React 将重新同步 Effect，从而重新启动间隔定时器。
:::

#### 修复停滞的计数器 {#fix-a-freezing-counter}

此 `Timer` 组件保存了一个每秒递增的 `count` state 变量。它每次递增的值存储在 `increment` state 变量中，你可以使用加号和减号按钮控制它。例如，试着点击加号按钮九次，注意现在 `count` 每秒递增十而不是一。

此用户界面有一个小问题。如果一直以每秒多于一次的频率按下加号或减号按钮，你可能会注意到定时器本身似乎暂停了。直到距离上次按下任意按钮过去一秒之后，它才会恢复运行。找出这种情况发生的原因并修复，使定时器能够*每一秒*都不间断地运行。

:::tip[提示]
负责建立定时器的 Effect 似乎对 `increment` 值作出了“响应”。使用当前 `increment` 值以调用 `setCount` 的那行代码真的需要具有响应性吗？
:::

```js
import { useState, useEffect } from 'react';
import { useEffectEvent } from 'react';

export default function Timer() {
  const [count, setCount] = useState(0);
  const [increment, setIncrement] = useState(1);

  useEffect(() => {
    const id = setInterval(() => {
      setCount(c => c + increment);
    }, 1000);
    return () => {
      clearInterval(id);
    };
  }, [increment]);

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

:::info[交互示例]
[前往 React 官方文档进行挑战 ↗](https://react.dev/learn/separating-events-from-effects#fix-a-freezing-counter)
:::

:::details[参考答案]
问题在于 Effect 内的代码使用了 `increment` state 变量。由于它是 Effect 的依赖项，所以 `increment` 每次变化都会导致 Effect 重新同步，从而清除间隔定时器。如果你一直在定时器有机会触发之前清除它，就看起来像是定时器停滞了。

为解决这个问题，从 Effect 中提取一个 `onTick` Effect Event：

```js
import { useState, useEffect } from 'react';
import { useEffectEvent } from 'react';

export default function Timer() {
  const [count, setCount] = useState(0);
  const [increment, setIncrement] = useState(1);

  const onTick = useEffectEvent(() => {
    setCount(c => c + increment);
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

[前往 React 官方文档运行参考答案 ↗](https://react.dev/learn/separating-events-from-effects#fix-a-freezing-counter)

因为 `onTick` 是 Effect Event，所以它内部的代码不具有响应性。改变 `increment` 不会触发任何 Effect。
:::

#### 修复无法调整的延迟 {#fix-a-non-adjustable-delay}

在此示例中，可以自定义间隔定时器的延迟。它存储在一个由两个按钮更新的 `delay` state 变量中。然而，即使反复按“plus 100 ms”按钮，直到 `delay` 为 1000 毫秒（即一秒），你依旧会注意到定时器递增得非常快（每隔 100 ms）。仿佛对 `delay` 的更改被忽略了。找出并修复这个错误。

:::tip[提示]
Effect Event 内的代码不具有响应性。是否存在你*希望* `setInterval` 调用重新运行的情况？
:::

```js
import { useState, useEffect } from 'react';
import { useEffectEvent } from 'react';

export default function Timer() {
  const [count, setCount] = useState(0);
  const [increment, setIncrement] = useState(1);
  const [delay, setDelay] = useState(100);

  const onTick = useEffectEvent(() => {
    setCount(c => c + increment);
  });

  const onMount = useEffectEvent(() => {
    return setInterval(() => {
      onTick();
    }, delay);
  });

  useEffect(() => {
    const id = onMount();
    return () => {
      clearInterval(id);
    }
  }, []);

  return (
    <>
      <h1>
        Counter: {count}
        <button onClick={() => setCount(0)}>Reset</button>
      </h1>
      <hr />
      <p>
        Increment by:
        <button disabled={increment === 0} onClick={() => {
          setIncrement(i => i - 1);
        }}>–</button>
        <b>{increment}</b>
        <button onClick={() => {
          setIncrement(i => i + 1);
        }}>+</button>
      </p>
      <p>
        Increment delay:
        <button disabled={delay === 100} onClick={() => {
          setDelay(d => d - 100);
        }}>–100 ms</button>
        <b>{delay} ms</b>
        <button onClick={() => {
          setDelay(d => d + 100);
        }}>+100 ms</button>
      </p>
    </>
  );
}
```

```css
button { margin: 10px; }
```

:::info[交互示例]
[前往 React 官方文档进行挑战 ↗](https://react.dev/learn/separating-events-from-effects#fix-a-non-adjustable-delay)
:::

:::details[参考答案]
上述示例的问题在于，它提取了一个名为 `onMount` 的 Effect Event，但没有考虑代码实际上应该做什么。你只应当出于某个特定原因提取 Effect Event：当你希望让代码的一部分不具有响应性时。然而，`setInterval` 调用*应该*对 `delay` state 变量具有响应性。如果 `delay` 改变，你希望从头建立间隔定时器！为修复这段代码，将所有响应式代码移回 Effect：

```js
import { useState, useEffect } from 'react';
import { useEffectEvent } from 'react';

export default function Timer() {
  const [count, setCount] = useState(0);
  const [increment, setIncrement] = useState(1);
  const [delay, setDelay] = useState(100);

  const onTick = useEffectEvent(() => {
    setCount(c => c + increment);
  });

  useEffect(() => {
    const id = setInterval(() => {
      onTick();
    }, delay);
    return () => {
      clearInterval(id);
    }
  }, [delay]);

  return (
    <>
      <h1>
        Counter: {count}
        <button onClick={() => setCount(0)}>Reset</button>
      </h1>
      <hr />
      <p>
        Increment by:
        <button disabled={increment === 0} onClick={() => {
          setIncrement(i => i - 1);
        }}>–</button>
        <b>{increment}</b>
        <button onClick={() => {
          setIncrement(i => i + 1);
        }}>+</button>
      </p>
      <p>
        Increment delay:
        <button disabled={delay === 100} onClick={() => {
          setDelay(d => d - 100);
        }}>–100 ms</button>
        <b>{delay} ms</b>
        <button onClick={() => {
          setDelay(d => d + 100);
        }}>+100 ms</button>
      </p>
    </>
  );
}
```

```css
button { margin: 10px; }
```

[前往 React 官方文档运行参考答案 ↗](https://react.dev/learn/separating-events-from-effects#fix-a-non-adjustable-delay)

总的来说，应警惕 `onMount` 这类聚焦某段代码的执行*时机*而非*目的*的函数。刚开始可能感觉“更具描述性”，但它遮蔽了你的意图。按照经验法则，Effect Event 应对应从*用户*角度看发生的某件事。例如，`onMessage`、`onTick`、`onVisit` 或 `onConnected` 都是很好的 Effect Event 名称。其中的代码很可能不需要具有响应性。另一方面，`onMount`、`onUpdate`、`onUnmount` 或 `onAfterRender` 这类名称过于泛化，很容易把*应该*具有响应性的代码错误地放进去。所以应根据*用户认为发生了什么事情*命名 Effect Event，而不是某段代码恰好在何时运行。
:::

#### 修复延迟出现的通知 {#fix-a-delayed-notification}

加入一个聊天室时，此组件会展示一条通知。然而，通知不会立即显示出来。相反，通知被人为延迟了两秒，以使用户有机会环顾 UI。

它基本能够正常运行，但存在一个错误。试着很快地将下拉列表从“general”改为“travel”，然后改为“music”。如果操作足够快，会看到两条通知（符合预期！），但两条*都*说“Welcome to music”。

修复它，让你快速从“general”切换到“travel”，然后切换到“music”时，能够看到两条通知，第一条为“Welcome to travel”，第二条为“Welcome to music”。（额外挑战：假设你已经使通知显示正确的聊天室，修改代码，使其仅展示后者的通知。）

:::tip[提示]
你的 Effect 知道它连接到了哪个聊天室。是否存在你可能想传递给 Effect Event 的信息？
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
import { useState, useEffect } from 'react';
import { useEffectEvent } from 'react';
import { createConnection, sendMessage } from './chat.js';
import { showNotification } from './notifications.js';

const serverUrl = 'https://localhost:1234';

function ChatRoom({ roomId, theme }) {
  const onConnected = useEffectEvent(() => {
    showNotification('Welcome to ' + roomId, theme);
  });

  useEffect(() => {
    const connection = createConnection(serverUrl, roomId);
    connection.on('connected', () => {
      setTimeout(() => {
        onConnected();
      }, 2000);
    });
    connection.connect();
    return () => connection.disconnect();
  }, [roomId]);

  return <h1>Welcome to the {roomId} room!</h1>
}

export default function App() {
  const [roomId, setRoomId] = useState('general');
  const [isDark, setIsDark] = useState(false);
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
          checked={isDark}
          onChange={e => setIsDark(e.target.checked)}
        />
        Use dark theme
      </label>
      <hr />
      <ChatRoom
        roomId={roomId}
        theme={isDark ? 'dark' : 'light'}
      />
    </>
  );
}
```

```js src/chat.js
export function createConnection(serverUrl, roomId) {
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

```js src/notifications.js hidden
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

:::info[交互示例]
[前往 React 官方文档进行挑战 ↗](https://react.dev/learn/separating-events-from-effects#fix-a-delayed-notification)
:::

:::details[参考答案]
在 Effect Event 内部，`roomId` 是 *Effect Event 被调用时* 的值。

Effect Event 会延迟两秒后被调用。如果从 travel 聊天室快速切换到 music 聊天室，等到显示 travel 聊天室的通知时，`roomId` 已经变为 `"music"`。这就是为什么两条通知都说“Welcome to music”。

为解决这个问题，不要在 Effect Event 内部读取*最新*的 `roomId`，而是使它成为 Effect Event 的参数，例如下面的 `connectedRoomId`。然后通过调用 `onConnected(roomId)`，从 Effect 中传入 `roomId`：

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
import { useState, useEffect } from 'react';
import { useEffectEvent } from 'react';
import { createConnection, sendMessage } from './chat.js';
import { showNotification } from './notifications.js';

const serverUrl = 'https://localhost:1234';

function ChatRoom({ roomId, theme }) {
  const onConnected = useEffectEvent(connectedRoomId => {
    showNotification('Welcome to ' + connectedRoomId, theme);
  });

  useEffect(() => {
    const connection = createConnection(serverUrl, roomId);
    connection.on('connected', () => {
      setTimeout(() => {
        onConnected(roomId);
      }, 2000);
    });
    connection.connect();
    return () => connection.disconnect();
  }, [roomId]);

  return <h1>Welcome to the {roomId} room!</h1>
}

export default function App() {
  const [roomId, setRoomId] = useState('general');
  const [isDark, setIsDark] = useState(false);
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
          checked={isDark}
          onChange={e => setIsDark(e.target.checked)}
        />
        Use dark theme
      </label>
      <hr />
      <ChatRoom
        roomId={roomId}
        theme={isDark ? 'dark' : 'light'}
      />
    </>
  );
}
```

```js src/chat.js
export function createConnection(serverUrl, roomId) {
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

```js src/notifications.js hidden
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

[前往 React 官方文档运行参考答案 ↗](https://react.dev/learn/separating-events-from-effects#fix-a-delayed-notification)

`roomId` 设为 `"travel"`（因此连接到 `"travel"` 聊天室）的 Effect 将显示 `"travel"` 的通知。`roomId` 设为 `"music"`（因此连接到 `"music"` 聊天室）的 Effect 将显示 `"music"` 的通知。换句话说，`connectedRoomId` 来自（具有响应性的）Effect，而 `theme` 始终使用最新的值。

为解决额外的挑战，请保存通知的定时器 ID，并在 Effect 清理函数中清除它：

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
import { useState, useEffect } from 'react';
import { useEffectEvent } from 'react';
import { createConnection, sendMessage } from './chat.js';
import { showNotification } from './notifications.js';

const serverUrl = 'https://localhost:1234';

function ChatRoom({ roomId, theme }) {
  const onConnected = useEffectEvent(connectedRoomId => {
    showNotification('Welcome to ' + connectedRoomId, theme);
  });

  useEffect(() => {
    const connection = createConnection(serverUrl, roomId);
    let notificationTimeoutId;
    connection.on('connected', () => {
      notificationTimeoutId = setTimeout(() => {
        onConnected(roomId);
      }, 2000);
    });
    connection.connect();
    return () => {
      connection.disconnect();
      if (notificationTimeoutId !== undefined) {
        clearTimeout(notificationTimeoutId);
      }
    };
  }, [roomId]);

  return <h1>Welcome to the {roomId} room!</h1>
}

export default function App() {
  const [roomId, setRoomId] = useState('general');
  const [isDark, setIsDark] = useState(false);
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
          checked={isDark}
          onChange={e => setIsDark(e.target.checked)}
        />
        Use dark theme
      </label>
      <hr />
      <ChatRoom
        roomId={roomId}
        theme={isDark ? 'dark' : 'light'}
      />
    </>
  );
}
```

```js src/chat.js
export function createConnection(serverUrl, roomId) {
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

```js src/notifications.js hidden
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

[前往 React 官方文档运行额外挑战的参考答案 ↗](https://react.dev/learn/separating-events-from-effects#fix-a-delayed-notification)

这能确保切换聊天室时，已经安排但尚未显示的通知被取消。
:::
