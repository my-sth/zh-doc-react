---
title: "通过自定义 Hook 复用逻辑"
slug: "learn/reusing-logic-with-custom-hooks"
original: "https://react.dev/learn/reusing-logic-with-custom-hooks"
sourceHash: "d8383e2d79af1ae9c60f5972770bcabccbe059b38fd01b7d969e5776d1624e5d"
---

React 内置了 `useState`、`useContext`、`useEffect` 等 Hook。有时，你可能希望有一些用途更具体的 Hook，例如获取数据、跟踪用户是否在线，或者连接聊天室。React 中或许找不到现成的这类 Hook，但你可以根据应用的需求自己创建。

:::tip[你将学到]
- 什么是自定义 Hook，以及如何编写自定义 Hook
- 如何在组件之间复用逻辑
- 如何为自定义 Hook 命名并组织其结构
- 何时以及为什么要提取自定义 Hook
:::

## 自定义 Hook：在组件之间共享逻辑 {#custom-hooks-sharing-logic-between-components}

设想你正在开发一个高度依赖网络的应用（大多数应用都是如此）。如果用户在使用应用时意外断网，你希望提醒用户。该如何实现？看起来，组件中需要两样东西：

1. 一项状态，用于跟踪网络是否在线。
2. 一个 Effect，订阅全局的 [`online`](https://developer.mozilla.org/en-US/docs/Web/API/Window/online_event) 和 [`offline`](https://developer.mozilla.org/en-US/docs/Web/API/Window/offline_event) 事件，并更新这项状态。

这样就能让组件与网络状态保持[同步](/zh-doc-react/learn/synchronizing-with-effects/)。可以先写成下面这样：



```js
import { useState, useEffect } from 'react';

export default function StatusBar() {
  const [isOnline, setIsOnline] = useState(true);
  useEffect(() => {
    function handleOnline() {
      setIsOnline(true);
    }
    function handleOffline() {
      setIsOnline(false);
    }
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  return <h1>{isOnline ? '✅ Online' : '❌ Disconnected'}</h1>;
}
```

:::info[交互示例]
[前往 React 官方文档运行或编辑示例 ↗](https://react.dev/learn/reusing-logic-with-custom-hooks#custom-hooks-sharing-logic-between-components)
:::

试着在原文示例中开启和关闭网络，观察 `StatusBar` 是如何响应你的操作而更新的。

现在假设你*还想*在另一个组件中使用相同的逻辑。你想实现一个保存按钮，使其在断网时变为禁用状态，并将文本从 “Save” 改为 “Reconnecting...”。

首先，可以将 `isOnline` 状态和 Effect 复制到 `SaveButton` 中：



```js
import { useState, useEffect } from 'react';

export default function SaveButton() {
  const [isOnline, setIsOnline] = useState(true);
  useEffect(() => {
    function handleOnline() {
      setIsOnline(true);
    }
    function handleOffline() {
      setIsOnline(false);
    }
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  function handleSaveClick() {
    console.log('✅ Progress saved');
  }

  return (
    <button disabled={!isOnline} onClick={handleSaveClick}>
      {isOnline ? 'Save progress' : 'Reconnecting...'}
    </button>
  );
}
```

:::info[交互示例]
[前往 React 官方文档运行或编辑示例 ↗](https://react.dev/learn/reusing-logic-with-custom-hooks#custom-hooks-sharing-logic-between-components)
:::

试着断开网络，确认按钮的外观发生变化。

这两个组件运行良好，但重复的逻辑并不理想。尽管它们的*界面外观*不同，你似乎希望在两者之间复用逻辑。

### 从组件中提取自己的自定义 Hook {#extracting-your-own-custom-hook-from-a-component}

想象一下，如果类似 [`useState`](/zh-doc-react/reference/react/useState/) 和 [`useEffect`](/zh-doc-react/reference/react/useEffect/)，React 也内置了一个 `useOnlineStatus` Hook，那么就能简化这两个组件，消除它们之间的重复代码：

```js {2,7}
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
```

虽然 React 并没有内置这样的 Hook，但你可以自己编写。声明一个名为 `useOnlineStatus` 的函数，将前面组件中的所有重复代码移入其中：

```js {2-16}
function useOnlineStatus() {
  const [isOnline, setIsOnline] = useState(true);
  useEffect(() => {
    function handleOnline() {
      setIsOnline(true);
    }
    function handleOffline() {
      setIsOnline(false);
    }
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);
  return isOnline;
}
```

在函数末尾返回 `isOnline`，这样组件就可以读取该值：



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
import { useState, useEffect } from 'react';

export function useOnlineStatus() {
  const [isOnline, setIsOnline] = useState(true);
  useEffect(() => {
    function handleOnline() {
      setIsOnline(true);
    }
    function handleOffline() {
      setIsOnline(false);
    }
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);
  return isOnline;
}
```

:::info[交互示例]
[前往 React 官方文档运行或编辑示例 ↗](https://react.dev/learn/reusing-logic-with-custom-hooks#extracting-your-own-custom-hook-from-a-component)
:::

验证开启和关闭网络时，这两个组件是否都会更新。

现在组件中的重复逻辑少了许多。**更重要的是，组件内部的代码描述的是*想要做什么*（使用网络在线状态！），而不是*如何做到*（通过订阅浏览器事件）。**

当你将逻辑提取到自定义 Hook 中时，就可以隐藏与外部系统或浏览器 API 交互的复杂细节。组件代码表达的是意图，而非具体实现。

### Hook 的名称总是以 `use` 开头 {#hook-names-always-start-with-use}

React 应用由组件构成，而组件又由内置或自定义 Hook 构成。你可能经常使用别人编写的自定义 Hook，有时也会自己编写！

必须遵循以下命名约定：

1. **React 组件的名称必须以大写字母开头**，比如 `StatusBar` 和 `SaveButton`。React 组件还需要返回 React 知道如何显示的内容，例如一段 JSX。
2. **Hook 的名称必须以 `use` 开头，后面紧跟大写字母**，比如内置的 [`useState`](/zh-doc-react/reference/react/useState/) 或前面自定义的 `useOnlineStatus`。Hook 可以返回任意值。

这一约定保证了你查看组件时，总能判断它的状态、Effect 和其他 React 功能可能“藏”在哪里。例如，在组件中看到 `getColor()` 函数调用时，因为它的名称不以 `use` 开头，你可以确信它内部不可能包含 React 状态。而像 `useOnlineStatus()` 这样的函数调用，内部则很可能调用了其他 Hook！

:::tip[注意]
如果你的代码检查工具[已针对 React 进行配置](/zh-doc-react/learn/editor-setup/#linting)，它就会强制执行这项命名约定。打开上面的原文沙盒，把 `useOnlineStatus` 重命名为 `getOnlineStatus`。你会发现，代码检查工具不再允许你在其中调用 `useState` 或 `useEffect`。只有 Hook 和组件才能调用其他 Hook！
:::

::::details[深入理解：在渲染期间调用的所有函数都应该以 use 开头吗？]

#### 在渲染期间调用的所有函数都应该以 use 开头吗？ {#should-all-functions-called-during-rendering-start-with-the-use-prefix}

不需要。不*调用* Hook 的函数，不必*成为* Hook。

如果函数没有调用任何 Hook，就应避免使用 `use` 前缀。将它写成一个不带 `use` 前缀的普通函数。例如，下面的 `useSorted` 没有调用 Hook，因此应该将它命名为 `getSorted`：

```js
// 🔴 Avoid: A Hook that doesn't use Hooks
function useSorted(items) {
  return items.slice().sort();
}

// ✅ Good: A regular function that doesn't use Hooks
function getSorted(items) {
  return items.slice().sort();
}
```

这样就可以在任意位置调用这个普通函数，包括条件语句中：

```js
function List({ items, shouldSort }) {
  let displayedItems = items;
  if (shouldSort) {
    // ✅ It's ok to call getSorted() conditionally because it's not a Hook
    displayedItems = getSorted(items);
  }
  // ...
}
```

如果函数内部使用了至少一个 Hook，就应为它加上 `use` 前缀，让它成为一个 Hook：

```js
// ✅ Good: A Hook that uses other Hooks
function useAuth() {
  return useContext(Auth);
}
```

从技术上讲，React 并不会强制执行这项约定。原则上，你可以编写一个不调用其他 Hook 的 Hook，不过这种写法往往令人困惑，而且会限制调用方式，最好避免。但在极少数情况下，它可能有用。例如，某个函数目前没有使用任何 Hook，但你计划将来在其中添加 Hook 调用。这时，以 `use` 为前缀命名就有意义了：

```js {3-4}
// ✅ Good: A Hook that will likely use some other Hooks later
function useAuth() {
  // TODO: Replace with this line when authentication is implemented:
  // return useContext(Auth);
  return TEST_USER;
}
```

这样，组件就不能在条件语句中调用它。等到你真正添加 Hook 调用时，这一点就很重要。如果你现在和将来都不打算在函数内部使用 Hook，就不要把它写成 Hook。

::::

### 自定义 Hook 让你共享有状态逻辑，而不是状态本身 {#custom-hooks-let-you-share-stateful-logic-not-state-itself}

在前面的示例中，开启和关闭网络时，两个组件会一起更新。不过，认为它们共享同一个 `isOnline` 状态变量是不正确的。看看这段代码：

```js {2,7}
function StatusBar() {
  const isOnline = useOnlineStatus();
  // ...
}

function SaveButton() {
  const isOnline = useOnlineStatus();
  // ...
}
```

它的行为与提取重复逻辑之前完全相同：

```js {2-5,10-13}
function StatusBar() {
  const [isOnline, setIsOnline] = useState(true);
  useEffect(() => {
    // ...
  }, []);
  // ...
}

function SaveButton() {
  const [isOnline, setIsOnline] = useState(true);
  useEffect(() => {
    // ...
  }, []);
  // ...
}
```

这是两个完全独立的状态变量和 Effect！它们恰好在同一时刻拥有相同的值，是因为你让它们与同一个外部值（网络是否开启）保持了同步。

为了更清楚地说明这一点，需要换一个示例。考虑下面的 `Form` 组件：



```js
import { useState } from 'react';

export default function Form() {
  const [firstName, setFirstName] = useState('Mary');
  const [lastName, setLastName] = useState('Poppins');

  function handleFirstNameChange(e) {
    setFirstName(e.target.value);
  }

  function handleLastNameChange(e) {
    setLastName(e.target.value);
  }

  return (
    <>
      <label>
        First name:
        <input value={firstName} onChange={handleFirstNameChange} />
      </label>
      <label>
        Last name:
        <input value={lastName} onChange={handleLastNameChange} />
      </label>
      <p><b>Good morning, {firstName} {lastName}.</b></p>
    </>
  );
}
```

```css
label { display: block; }
input { margin-left: 10px; }
```

:::info[交互示例]
[前往 React 官方文档运行或编辑示例 ↗](https://react.dev/learn/reusing-logic-with-custom-hooks#custom-hooks-let-you-share-stateful-logic-not-state-itself)
:::

每个表单字段都有一些重复的逻辑：

1. 一项状态（`firstName` 和 `lastName`）。
2. 一个变更处理函数（`handleFirstNameChange` 和 `handleLastNameChange`）。
3. 一段 JSX，用于指定输入框的 `value` 和 `onChange` 属性。

可以将重复的逻辑提取成这个 `useFormInput` 自定义 Hook：



```js
import { useFormInput } from './useFormInput.js';

export default function Form() {
  const firstNameProps = useFormInput('Mary');
  const lastNameProps = useFormInput('Poppins');

  return (
    <>
      <label>
        First name:
        <input {...firstNameProps} />
      </label>
      <label>
        Last name:
        <input {...lastNameProps} />
      </label>
      <p><b>Good morning, {firstNameProps.value} {lastNameProps.value}.</b></p>
    </>
  );
}
```

```js src/useFormInput.js active
import { useState } from 'react';

export function useFormInput(initialValue) {
  const [value, setValue] = useState(initialValue);

  function handleChange(e) {
    setValue(e.target.value);
  }

  const inputProps = {
    value: value,
    onChange: handleChange
  };

  return inputProps;
}
```

```css
label { display: block; }
input { margin-left: 10px; }
```

:::info[交互示例]
[前往 React 官方文档运行或编辑示例 ↗](https://react.dev/learn/reusing-logic-with-custom-hooks#custom-hooks-let-you-share-stateful-logic-not-state-itself)
:::

注意，它只声明了*一个*名为 `value` 的状态变量。

然而，`Form` 组件调用了*两次* `useFormInput`：

```js
function Form() {
  const firstNameProps = useFormInput('Mary');
  const lastNameProps = useFormInput('Poppins');
  // ...
```

所以它的行为就如同声明了两个独立的状态变量！

**自定义 Hook 让你共享*有状态的逻辑*，但不是*状态本身*。对同一个 Hook 的每次调用，都与其他调用完全独立。** 因此，上面的两个沙盒完全等价。你可以回到原文示例进行对比：提取自定义 Hook 前后的行为完全相同。

如果需要在多个组件之间共享状态本身，应当[将状态提升，再向下传递](/zh-doc-react/learn/sharing-state-between-components/)。

## 在 Hook 之间传递响应式值 {#passing-reactive-values-between-hooks}

每次组件重新渲染时，自定义 Hook 内部的代码都会再次执行。因此，自定义 Hook 与组件一样，[必须保持纯净](/zh-doc-react/learn/keeping-components-pure/)。可以把自定义 Hook 的代码视为组件函数体的一部分！

由于自定义 Hook 随着组件一起重新执行，它始终会接收到最新的 props 和状态。为了理解这一点，请看这个聊天室示例。试着改变服务器 URL 或聊天室：



```js src/App.js
import { useState } from 'react';
import ChatRoom from './ChatRoom.js';

export default function App() {
  const [roomId, setRoomId] = useState('general');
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
      <hr />
      <ChatRoom
        roomId={roomId}
      />
    </>
  );
}
```

```js src/ChatRoom.js active
import { useState, useEffect } from 'react';
import { createConnection } from './chat.js';
import { showNotification } from './notifications.js';

export default function ChatRoom({ roomId }) {
  const [serverUrl, setServerUrl] = useState('https://localhost:1234');

  useEffect(() => {
    const options = {
      serverUrl: serverUrl,
      roomId: roomId
    };
    const connection = createConnection(options);
    connection.on('message', (msg) => {
      showNotification('New message: ' + msg);
    });
    connection.connect();
    return () => connection.disconnect();
  }, [roomId, serverUrl]);

  return (
    <>
      <label>
        Server URL:
        <input value={serverUrl} onChange={e => setServerUrl(e.target.value)} />
      </label>
      <h1>Welcome to the {roomId} room!</h1>
    </>
  );
}
```

```js src/chat.js
export function createConnection({ serverUrl, roomId }) {
  // A real implementation would actually connect to the server
  if (typeof serverUrl !== 'string') {
    throw Error('Expected serverUrl to be a string. Received: ' + serverUrl);
  }
  if (typeof roomId !== 'string') {
    throw Error('Expected roomId to be a string. Received: ' + roomId);
  }
  let intervalId;
  let messageCallback;
  return {
    connect() {
      console.log('✅ Connecting to "' + roomId + '" room at ' + serverUrl + '...');
      clearInterval(intervalId);
      intervalId = setInterval(() => {
        if (messageCallback) {
          if (Math.random() > 0.5) {
            messageCallback('hey')
          } else {
            messageCallback('lol');
          }
        }
      }, 3000);
    },
    disconnect() {
      clearInterval(intervalId);
      messageCallback = null;
      console.log('❌ Disconnected from "' + roomId + '" room at ' + serverUrl + '');
    },
    on(event, callback) {
      if (messageCallback) {
        throw Error('Cannot add the handler twice.');
      }
      if (event !== 'message') {
        throw Error('Only "message" event is supported.');
      }
      messageCallback = callback;
    },
  };
}
```

```js src/notifications.js
import Toastify from 'toastify-js';
import 'toastify-js/src/toastify.css';

export function showNotification(message, theme = 'dark') {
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

```css
input { display: block; margin-bottom: 20px; }
button { margin-left: 10px; }
```

:::info[交互示例]
[前往 React 官方文档运行或编辑示例 ↗](https://react.dev/learn/reusing-logic-with-custom-hooks#passing-reactive-values-between-hooks)
:::

当改变 `serverUrl` 或 `roomId` 时，Effect 会[“响应”你的变更](/zh-doc-react/learn/lifecycle-of-reactive-effects/#effects-react-to-reactive-values)，并重新同步。通过控制台消息，你可以看到每次改变 Effect 的依赖项时，聊天室都会重新连接。

现在，将 Effect 的代码移动到自定义 Hook 中：

```js {2-13}
export function useChatRoom({ serverUrl, roomId }) {
  useEffect(() => {
    const options = {
      serverUrl: serverUrl,
      roomId: roomId
    };
    const connection = createConnection(options);
    connection.connect();
    connection.on('message', (msg) => {
      showNotification('New message: ' + msg);
    });
    return () => connection.disconnect();
  }, [roomId, serverUrl]);
}
```

这样，`ChatRoom` 组件只需要调用自定义 Hook，而无须关心它内部如何工作：

```js {4-7}
export default function ChatRoom({ roomId }) {
  const [serverUrl, setServerUrl] = useState('https://localhost:1234');

  useChatRoom({
    roomId: roomId,
    serverUrl: serverUrl
  });

  return (
    <>
      <label>
        Server URL:
        <input value={serverUrl} onChange={e => setServerUrl(e.target.value)} />
      </label>
      <h1>Welcome to the {roomId} room!</h1>
    </>
  );
}
```

看起来简单多了！（但功能完全相同。）

注意，这段逻辑*仍然会响应* props 和状态的变更。试着编辑服务器 URL 或选择不同的聊天室：



```js src/App.js
import { useState } from 'react';
import ChatRoom from './ChatRoom.js';

export default function App() {
  const [roomId, setRoomId] = useState('general');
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
      <hr />
      <ChatRoom
        roomId={roomId}
      />
    </>
  );
}
```

```js src/ChatRoom.js active
import { useState } from 'react';
import { useChatRoom } from './useChatRoom.js';

export default function ChatRoom({ roomId }) {
  const [serverUrl, setServerUrl] = useState('https://localhost:1234');

  useChatRoom({
    roomId: roomId,
    serverUrl: serverUrl
  });

  return (
    <>
      <label>
        Server URL:
        <input value={serverUrl} onChange={e => setServerUrl(e.target.value)} />
      </label>
      <h1>Welcome to the {roomId} room!</h1>
    </>
  );
}
```

```js src/useChatRoom.js
import { useEffect } from 'react';
import { createConnection } from './chat.js';
import { showNotification } from './notifications.js';

export function useChatRoom({ serverUrl, roomId }) {
  useEffect(() => {
    const options = {
      serverUrl: serverUrl,
      roomId: roomId
    };
    const connection = createConnection(options);
    connection.connect();
    connection.on('message', (msg) => {
      showNotification('New message: ' + msg);
    });
    return () => connection.disconnect();
  }, [roomId, serverUrl]);
}
```

```js src/chat.js
export function createConnection({ serverUrl, roomId }) {
  // A real implementation would actually connect to the server
  if (typeof serverUrl !== 'string') {
    throw Error('Expected serverUrl to be a string. Received: ' + serverUrl);
  }
  if (typeof roomId !== 'string') {
    throw Error('Expected roomId to be a string. Received: ' + roomId);
  }
  let intervalId;
  let messageCallback;
  return {
    connect() {
      console.log('✅ Connecting to "' + roomId + '" room at ' + serverUrl + '...');
      clearInterval(intervalId);
      intervalId = setInterval(() => {
        if (messageCallback) {
          if (Math.random() > 0.5) {
            messageCallback('hey')
          } else {
            messageCallback('lol');
          }
        }
      }, 3000);
    },
    disconnect() {
      clearInterval(intervalId);
      messageCallback = null;
      console.log('❌ Disconnected from "' + roomId + '" room at ' + serverUrl + '');
    },
    on(event, callback) {
      if (messageCallback) {
        throw Error('Cannot add the handler twice.');
      }
      if (event !== 'message') {
        throw Error('Only "message" event is supported.');
      }
      messageCallback = callback;
    },
  };
}
```

```js src/notifications.js
import Toastify from 'toastify-js';
import 'toastify-js/src/toastify.css';

export function showNotification(message, theme = 'dark') {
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

```css
input { display: block; margin-bottom: 20px; }
button { margin-left: 10px; }
```

:::info[交互示例]
[前往 React 官方文档运行或编辑示例 ↗](https://react.dev/learn/reusing-logic-with-custom-hooks#passing-reactive-values-between-hooks)
:::

注意，你如何获取一个 Hook 的返回值：

```js {2}
export default function ChatRoom({ roomId }) {
  const [serverUrl, setServerUrl] = useState('https://localhost:1234');

  useChatRoom({
    roomId: roomId,
    serverUrl: serverUrl
  });
  // ...
```

并将它作为另一个 Hook 的输入：

```js {6}
export default function ChatRoom({ roomId }) {
  const [serverUrl, setServerUrl] = useState('https://localhost:1234');

  useChatRoom({
    roomId: roomId,
    serverUrl: serverUrl
  });
  // ...
```

每次 `ChatRoom` 组件重新渲染时，它都会将最新的 `roomId` 和 `serverUrl` 传给 Hook。因此，重新渲染后只要这些值发生变化，Effect 就会重新连接聊天室。（如果你使用过音频或视频处理软件，这种将 Hook 串联起来的方式可能会让你联想到将视觉或音频效果串联。就好像 `useState` 的输出被“送入”了 `useChatRoom` 的输入端。）

### 向自定义 Hook 传递事件处理函数 {#passing-event-handlers-to-custom-hooks}

当你开始在更多组件中使用 `useChatRoom` 时，可能希望组件能够自定义它的行为。例如，目前接收到消息时要做什么的逻辑被硬编码在 Hook 内部：

```js {9-11}
export function useChatRoom({ serverUrl, roomId }) {
  useEffect(() => {
    const options = {
      serverUrl: serverUrl,
      roomId: roomId
    };
    const connection = createConnection(options);
    connection.connect();
    connection.on('message', (msg) => {
      showNotification('New message: ' + msg);
    });
    return () => connection.disconnect();
  }, [roomId, serverUrl]);
}
```

假设你想将这段逻辑移回组件：

```js {7-9}
export default function ChatRoom({ roomId }) {
  const [serverUrl, setServerUrl] = useState('https://localhost:1234');

  useChatRoom({
    roomId: roomId,
    serverUrl: serverUrl,
    onReceiveMessage(msg) {
      showNotification('New message: ' + msg);
    }
  });
  // ...
```

为了实现这一点，修改自定义 Hook，将 `onReceiveMessage` 作为其中一个具名选项：

```js {1,10,13}
export function useChatRoom({ serverUrl, roomId, onReceiveMessage }) {
  useEffect(() => {
    const options = {
      serverUrl: serverUrl,
      roomId: roomId
    };
    const connection = createConnection(options);
    connection.connect();
    connection.on('message', (msg) => {
      onReceiveMessage(msg);
    });
    return () => connection.disconnect();
  }, [roomId, serverUrl, onReceiveMessage]); // ✅ All dependencies declared
}
```

这样就能工作了，但当自定义 Hook 接收事件处理函数时，还有一个可以改进的地方。

将 `onReceiveMessage` 加入依赖项并不理想，因为这会导致组件每次重新渲染时聊天室都重新连接。[将这个事件处理函数包裹在 Effect Event 中，把它从依赖项中移除](/zh-doc-react/learn/removing-effect-dependencies/#wrapping-an-event-handler-from-the-props)：

```js {1,4,5,15,18}
import { useEffect, useEffectEvent } from 'react';
// ...

export function useChatRoom({ serverUrl, roomId, onReceiveMessage }) {
  const onMessage = useEffectEvent(onReceiveMessage);

  useEffect(() => {
    const options = {
      serverUrl: serverUrl,
      roomId: roomId
    };
    const connection = createConnection(options);
    connection.connect();
    connection.on('message', (msg) => {
      onMessage(msg);
    });
    return () => connection.disconnect();
  }, [roomId, serverUrl]); // ✅ All dependencies declared
}
```

现在，`ChatRoom` 组件不再因为每次重新渲染而重新连接聊天室。下面是一个可以体验的完整示例，演示如何向自定义 Hook 传递事件处理函数：



```js src/App.js
import { useState } from 'react';
import ChatRoom from './ChatRoom.js';

export default function App() {
  const [roomId, setRoomId] = useState('general');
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
      <hr />
      <ChatRoom
        roomId={roomId}
      />
    </>
  );
}
```

```js src/ChatRoom.js active
import { useState } from 'react';
import { useChatRoom } from './useChatRoom.js';
import { showNotification } from './notifications.js';

export default function ChatRoom({ roomId }) {
  const [serverUrl, setServerUrl] = useState('https://localhost:1234');

  useChatRoom({
    roomId: roomId,
    serverUrl: serverUrl,
    onReceiveMessage(msg) {
      showNotification('New message: ' + msg);
    }
  });

  return (
    <>
      <label>
        Server URL:
        <input value={serverUrl} onChange={e => setServerUrl(e.target.value)} />
      </label>
      <h1>Welcome to the {roomId} room!</h1>
    </>
  );
}
```

```js src/useChatRoom.js
import { useEffect } from 'react';
import { useEffectEvent } from 'react';
import { createConnection } from './chat.js';

export function useChatRoom({ serverUrl, roomId, onReceiveMessage }) {
  const onMessage = useEffectEvent(onReceiveMessage);

  useEffect(() => {
    const options = {
      serverUrl: serverUrl,
      roomId: roomId
    };
    const connection = createConnection(options);
    connection.connect();
    connection.on('message', (msg) => {
      onMessage(msg);
    });
    return () => connection.disconnect();
  }, [roomId, serverUrl]);
}
```

```js src/chat.js
export function createConnection({ serverUrl, roomId }) {
  // A real implementation would actually connect to the server
  if (typeof serverUrl !== 'string') {
    throw Error('Expected serverUrl to be a string. Received: ' + serverUrl);
  }
  if (typeof roomId !== 'string') {
    throw Error('Expected roomId to be a string. Received: ' + roomId);
  }
  let intervalId;
  let messageCallback;
  return {
    connect() {
      console.log('✅ Connecting to "' + roomId + '" room at ' + serverUrl + '...');
      clearInterval(intervalId);
      intervalId = setInterval(() => {
        if (messageCallback) {
          if (Math.random() > 0.5) {
            messageCallback('hey')
          } else {
            messageCallback('lol');
          }
        }
      }, 3000);
    },
    disconnect() {
      clearInterval(intervalId);
      messageCallback = null;
      console.log('❌ Disconnected from "' + roomId + '" room at ' + serverUrl + '');
    },
    on(event, callback) {
      if (messageCallback) {
        throw Error('Cannot add the handler twice.');
      }
      if (event !== 'message') {
        throw Error('Only "message" event is supported.');
      }
      messageCallback = callback;
    },
  };
}
```

```js src/notifications.js
import Toastify from 'toastify-js';
import 'toastify-js/src/toastify.css';

export function showNotification(message, theme = 'dark') {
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

```css
input { display: block; margin-bottom: 20px; }
button { margin-left: 10px; }
```

:::info[交互示例]
[前往 React 官方文档运行或编辑示例 ↗](https://react.dev/learn/reusing-logic-with-custom-hooks#passing-event-handlers-to-custom-hooks)
:::

注意，你不再需要了解 `useChatRoom` *如何*工作就能使用它。你可以将它添加到任何其他组件中，传入任意不同的选项，它仍然会以相同的方式工作。这就是自定义 Hook 的力量。

## 何时使用自定义 Hook {#when-to-use-custom-hooks}

你无须为每一小段重复代码都提取自定义 Hook。少量重复是可以接受的。例如，像前面一样提取一个 `useFormInput` Hook，只为封装一次 `useState` 调用，可能并无必要。

不过，每当你编写 Effect 时，都可以考虑将它封装成自定义 Hook 是否会更清晰。[你应该不会经常需要 Effect](/zh-doc-react/learn/you-might-not-need-an-effect/)，因此，当你确实编写 Effect 时，就表示你需要“走出 React”，与某个外部系统同步，或做一些 React 尚无内置 API 的事情。把 Effect 封装到自定义 Hook 中，可以准确表达意图以及数据的流动方式。

例如，有一个 `ShippingForm` 组件展示两个下拉框：一个用于选择城市，另一个用于显示该城市下的区域列表。起初的代码可能如下：

```js {3-16,20-35}
function ShippingForm({ country }) {
  const [cities, setCities] = useState(null);
  // This Effect fetches cities for a country
  useEffect(() => {
    let ignore = false;
    fetch(`/api/cities?country=${country}`)
      .then(response => response.json())
      .then(json => {
        if (!ignore) {
          setCities(json);
        }
      });
    return () => {
      ignore = true;
    };
  }, [country]);

  const [city, setCity] = useState(null);
  const [areas, setAreas] = useState(null);
  // This Effect fetches areas for the selected city
  useEffect(() => {
    if (city) {
      let ignore = false;
      fetch(`/api/areas?city=${city}`)
        .then(response => response.json())
        .then(json => {
          if (!ignore) {
            setAreas(json);
          }
        });
      return () => {
        ignore = true;
      };
    }
  }, [city]);

  // ...
```

虽然这段代码有不少重复，[将这两个 Effect 分开是正确的](/zh-doc-react/learn/removing-effect-dependencies/#is-your-effect-doing-several-unrelated-things)。它们负责同步两件不同的事情，不应该被合并成一个 Effect。你可以通过将它们的共同逻辑提取到自己的 `useData` Hook 中，简化上面的 `ShippingForm` 组件：

```js {2-18}
function useData(url) {
  const [data, setData] = useState(null);
  useEffect(() => {
    if (url) {
      let ignore = false;
      fetch(url)
        .then(response => response.json())
        .then(json => {
          if (!ignore) {
            setData(json);
          }
        });
      return () => {
        ignore = true;
      };
    }
  }, [url]);
  return data;
}
```

现在可以将 `ShippingForm` 组件中的两个 Effect 都替换为对 `useData` 的调用：

```js {2,4}
function ShippingForm({ country }) {
  const cities = useData(`/api/cities?country=${country}`);
  const [city, setCity] = useState(null);
  const areas = useData(city ? `/api/areas?city=${city}` : null);
  // ...
```

提取自定义 Hook 使数据流变得明确：传入 `url`，获得 `data`。将 Effect “隐藏”到 `useData` 内部，也可以避免在 `ShippingForm` 组件上工作的开发者为 Effect 添加[不必要的依赖项](/zh-doc-react/learn/removing-effect-dependencies/)。随着时间推移，应用的大多数 Effect 都会位于自定义 Hook 中。

::::details[深入理解：让自定义 Hook 专注于具体的高层用例]

#### 让自定义 Hook 专注于具体的高层用例 {#keep-your-custom-hooks-focused-on-concrete-high-level-use-cases}

首先为自定义 Hook 选择一个名字。如果很难找到一个清晰的名称，这可能说明 Effect 与组件的其他逻辑耦合过紧，还没有做好被提取的准备。

理想情况下，自定义 Hook 的名称应该足够清晰，即使是不经常写代码的人也能大致猜到它的用途、接收什么参数以及返回什么值：

- ✅ `useData(url)`
- ✅ `useImpressionLog(eventName, extraData)`
- ✅ `useChatRoom(options)`

当你与外部系统保持同步时，自定义 Hook 的名称可能更偏技术性，会使用该系统特有的术语。只要熟悉该系统的人能够理解就好：

- ✅ `useMediaQuery(query)`
- ✅ `useSocket(url)`
- ✅ `useIntersectionObserver(ref, options)`

**让自定义 Hook 专注于具体的高层用例。** 避免创建或使用一些自定义的“生命周期” Hook，把它们当成对 `useEffect` API 本身的替代，或仅提供便捷封装：

- 🔴 `useMount(fn)`
- 🔴 `useEffectOnce(fn)`
- 🔴 `useUpdateEffect(fn)`

例如，下面的 `useMount` Hook 试图保证一段代码只在“挂载时”运行：

```js {4-5,14-15}
function ChatRoom({ roomId }) {
  const [serverUrl, setServerUrl] = useState('https://localhost:1234');

  // 🔴 Avoid: using custom "lifecycle" Hooks
  useMount(() => {
    const connection = createConnection({ roomId, serverUrl });
    connection.connect();

    post('/analytics/event', { eventName: 'visit_chat' });
  });
  // ...
}

// 🔴 Avoid: creating custom "lifecycle" Hooks
function useMount(fn) {
  useEffect(() => {
    fn();
  }, []); // 🔴 React Hook useEffect has a missing dependency: 'fn'
}
```

**像 `useMount` 这样的自定义“生命周期” Hook 与 React 的范式并不契合。** 例如，这段示例代码有个错误（它没有“响应” `roomId` 或 `serverUrl` 的变化），但代码检查工具不会给出警告，因为它只检查直接的 `useEffect` 调用，并不知道你的 Hook。

如果正在编写 Effect，先直接使用 React API：

```js
function ChatRoom({ roomId }) {
  const [serverUrl, setServerUrl] = useState('https://localhost:1234');

  // ✅ Good: two raw Effects separated by purpose

  useEffect(() => {
    const connection = createConnection({ serverUrl, roomId });
    connection.connect();
    return () => connection.disconnect();
  }, [serverUrl, roomId]);

  useEffect(() => {
    post('/analytics/event', { eventName: 'visit_chat', roomId });
  }, [roomId]);

  // ...
}
```

然后，可以（但不是必须）为不同的高层用例提取自定义 Hook：

```js
function ChatRoom({ roomId }) {
  const [serverUrl, setServerUrl] = useState('https://localhost:1234');

  // ✅ Great: custom Hooks named after their purpose
  useChatRoom({ serverUrl, roomId });
  useImpressionLog('visit_chat', { roomId });
  // ...
}
```

**优秀的自定义 Hook 通过限制其职责，让调用它的代码更加声明化。** 例如，`useChatRoom(options)` 只能连接聊天室，而 `useImpressionLog(eventName, extraData)` 只能向分析系统发送一次曝光日志。如果自定义 Hook 的 API 不约束用例、抽象得过于宽泛，那么长远来看，它可能引入更多问题，而不是解决问题。

::::

### 自定义 Hook 帮助你迁移到更好的模式 {#custom-hooks-help-you-migrate-to-better-patterns}

Effect 是一种[“逃生舱”](/zh-doc-react/learn/escape-hatches/)：当你需要“走出 React”，又没有更好的内置方案来满足需求时，就会使用它。随着时间推移，React 团队希望通过为具体问题提供更具体的解决方案，尽可能减少应用中的 Effect 数量。将 Effect 封装到自定义 Hook 中，就能在这些方案可用时更轻松地升级代码。

回到这个示例：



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

```js src/useOnlineStatus.js active
import { useState, useEffect } from 'react';

export function useOnlineStatus() {
  const [isOnline, setIsOnline] = useState(true);
  useEffect(() => {
    function handleOnline() {
      setIsOnline(true);
    }
    function handleOffline() {
      setIsOnline(false);
    }
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);
  return isOnline;
}
```

:::info[交互示例]
[前往 React 官方文档运行或编辑示例 ↗](https://react.dev/learn/reusing-logic-with-custom-hooks#custom-hooks-help-you-migrate-to-better-patterns)
:::

上例中的 `useOnlineStatus` 由 [`useState`](/zh-doc-react/reference/react/useState/) 和 [`useEffect`](/zh-doc-react/reference/react/useEffect/) 配合实现。不过，这并不是最好的方案，因为它没有考虑到一些边界情况。例如，它假定组件挂载时 `isOnline` 已经为 `true`，但如果网络早已断开，这一假设就不成立。你可以使用浏览器的 [`navigator.onLine`](https://developer.mozilla.org/en-US/docs/Web/API/Navigator/onLine) API 检查网络状态，但在服务端生成初始 HTML 时直接使用它又无法工作。总之，这段代码还有改进空间。

React 提供了一个专用的 API [`useSyncExternalStore`](/zh-doc-react/reference/react/useSyncExternalStore/)，为你处理了这些问题。现在利用这个 API 重写 `useOnlineStatus` Hook：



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

```js src/useOnlineStatus.js active
import { useSyncExternalStore } from 'react';

function subscribe(callback) {
  window.addEventListener('online', callback);
  window.addEventListener('offline', callback);
  return () => {
    window.removeEventListener('online', callback);
    window.removeEventListener('offline', callback);
  };
}

export function useOnlineStatus() {
  return useSyncExternalStore(
    subscribe,
    () => navigator.onLine, // How to get the value on the client
    () => true // How to get the value on the server
  );
}

```

:::info[交互示例]
[前往 React 官方文档运行或编辑示例 ↗](https://react.dev/learn/reusing-logic-with-custom-hooks#custom-hooks-help-you-migrate-to-better-patterns)
:::

注意，为了完成这次迁移，**你没有修改任何组件**：

```js {2,7}
function StatusBar() {
  const isOnline = useOnlineStatus();
  // ...
}

function SaveButton() {
  const isOnline = useOnlineStatus();
  // ...
}
```

这也是将 Effect 封装到自定义 Hook 中通常有益的另一个原因：

1. Effect 的输入和输出数据流会变得非常明确。
2. 组件可以专注意图，而不是 Effect 的具体实现。
3. 当 React 新增功能时，你可以移除这些 Effect，而不必修改任何组件。

类似于建立一套[设计系统](https://uxdesign.cc/everything-you-need-to-know-about-design-systems-54b109851969)，你也许会发现，将应用组件中的常见惯用写法提取成自定义 Hook 很有帮助。这使组件代码专注于意图，并避免频繁直接编写 Effect。React 社区维护着大量优秀的自定义 Hook。

::::details[深入理解：React 会提供内置的数据获取方案吗？]

#### React 会提供内置的数据获取方案吗？ {#will-react-provide-any-built-in-solution-for-data-fetching}

如今，使用 [`use`](/zh-doc-react/reference/react/use/#streaming-data-from-server-to-client) API，可以在渲染过程中通过向 `use` 传入一个 [Promise](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise) 来读取数据：

```js {1,4,11}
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

我们仍在完善其中的细节，但预计未来你会像这样编写数据获取逻辑：

```js {1,4,6}
import { use } from 'react';

function ShippingForm({ country }) {
  const cities = use(fetch(`/api/cities?country=${country}`));
  const [city, setCity] = useState(null);
  const areas = city ? use(fetch(`/api/areas?city=${city}`)) : null;
  // ...
```

如果你在应用中使用上面的 `useData` 之类的自定义 Hook，那么迁移到最终推荐的方案时，所需的修改会比在每个组件中手动直接编写 Effect 更少。不过，旧方案依然能够正常工作，因此如果你乐于直接编写 Effect，也可以继续这样做。

::::

### 实现方式不止一种 {#there-is-more-than-one-way-to-do-it}

假设你想借助浏览器的 [`requestAnimationFrame`](https://developer.mozilla.org/en-US/docs/Web/API/window/requestAnimationFrame) API *从零*实现淡入动画。首先，可以编写一个 Effect，建立动画循环。在动画的每一帧中，修改[保存在 ref 中](/zh-doc-react/learn/manipulating-the-dom-with-refs/)的 DOM 节点的不透明度，直到它达到 `1`。代码可能从下面这样开始：



```js
import { useState, useEffect, useRef } from 'react';

function Welcome() {
  const ref = useRef(null);

  useEffect(() => {
    const duration = 1000;
    const node = ref.current;

    let startTime = performance.now();
    let frameId = null;

    function onFrame(now) {
      const timePassed = now - startTime;
      const progress = Math.min(timePassed / duration, 1);
      onProgress(progress);
      if (progress < 1) {
        // We still have more frames to paint
        frameId = requestAnimationFrame(onFrame);
      }
    }

    function onProgress(progress) {
      node.style.opacity = progress;
    }

    function start() {
      onProgress(0);
      startTime = performance.now();
      frameId = requestAnimationFrame(onFrame);
    }

    function stop() {
      cancelAnimationFrame(frameId);
      startTime = null;
      frameId = null;
    }

    start();
    return () => stop();
  }, []);

  return (
    <h1 className="welcome" ref={ref}>
      Welcome
    </h1>
  );
}

export default function App() {
  const [show, setShow] = useState(false);
  return (
    <>
      <button onClick={() => setShow(!show)}>
        {show ? 'Remove' : 'Show'}
      </button>
      <hr />
      {show && <Welcome />}
    </>
  );
}
```

```css
label, button { display: block; margin-bottom: 20px; }
html, body { min-height: 300px; }
.welcome {
  opacity: 0;
  color: white;
  padding: 50px;
  text-align: center;
  font-size: 50px;
  background-image: radial-gradient(circle, rgba(63,94,251,1) 0%, rgba(252,70,107,1) 100%);
}
```

:::info[交互示例]
[前往 React 官方文档运行或编辑示例 ↗](https://react.dev/learn/reusing-logic-with-custom-hooks#there-is-more-than-one-way-to-do-it)
:::

为了让组件更易读，可以将这段逻辑提取到一个 `useFadeIn` 自定义 Hook 中：



```js
import { useState, useEffect, useRef } from 'react';
import { useFadeIn } from './useFadeIn.js';

function Welcome() {
  const ref = useRef(null);

  useFadeIn(ref, 1000);

  return (
    <h1 className="welcome" ref={ref}>
      Welcome
    </h1>
  );
}

export default function App() {
  const [show, setShow] = useState(false);
  return (
    <>
      <button onClick={() => setShow(!show)}>
        {show ? 'Remove' : 'Show'}
      </button>
      <hr />
      {show && <Welcome />}
    </>
  );
}
```

```js src/useFadeIn.js
import { useEffect } from 'react';

export function useFadeIn(ref, duration) {
  useEffect(() => {
    const node = ref.current;

    let startTime = performance.now();
    let frameId = null;

    function onFrame(now) {
      const timePassed = now - startTime;
      const progress = Math.min(timePassed / duration, 1);
      onProgress(progress);
      if (progress < 1) {
        // We still have more frames to paint
        frameId = requestAnimationFrame(onFrame);
      }
    }

    function onProgress(progress) {
      node.style.opacity = progress;
    }

    function start() {
      onProgress(0);
      startTime = performance.now();
      frameId = requestAnimationFrame(onFrame);
    }

    function stop() {
      cancelAnimationFrame(frameId);
      startTime = null;
      frameId = null;
    }

    start();
    return () => stop();
  }, [ref, duration]);
}
```

```css
label, button { display: block; margin-bottom: 20px; }
html, body { min-height: 300px; }
.welcome {
  opacity: 0;
  color: white;
  padding: 50px;
  text-align: center;
  font-size: 50px;
  background-image: radial-gradient(circle, rgba(63,94,251,1) 0%, rgba(252,70,107,1) 100%);
}
```

:::info[交互示例]
[前往 React 官方文档运行或编辑示例 ↗](https://react.dev/learn/reusing-logic-with-custom-hooks#there-is-more-than-one-way-to-do-it)
:::

你可以保持 `useFadeIn` 的代码不变，也可以进一步重构。例如，将建立动画循环的逻辑从 `useFadeIn` 中提取出来，形成一个自定义的 `useAnimationLoop` Hook：



```js
import { useState, useEffect, useRef } from 'react';
import { useFadeIn } from './useFadeIn.js';

function Welcome() {
  const ref = useRef(null);

  useFadeIn(ref, 1000);

  return (
    <h1 className="welcome" ref={ref}>
      Welcome
    </h1>
  );
}

export default function App() {
  const [show, setShow] = useState(false);
  return (
    <>
      <button onClick={() => setShow(!show)}>
        {show ? 'Remove' : 'Show'}
      </button>
      <hr />
      {show && <Welcome />}
    </>
  );
}
```

```js src/useFadeIn.js active
import { useState, useEffect } from 'react';
import { useEffectEvent } from 'react';

export function useFadeIn(ref, duration) {
  const [isRunning, setIsRunning] = useState(true);

  useAnimationLoop(isRunning, (timePassed) => {
    const progress = Math.min(timePassed / duration, 1);
    ref.current.style.opacity = progress;
    if (progress === 1) {
      setIsRunning(false);
    }
  });
}

function useAnimationLoop(isRunning, drawFrame) {
  const onFrame = useEffectEvent(drawFrame);

  useEffect(() => {
    if (!isRunning) {
      return;
    }

    const startTime = performance.now();
    let frameId = null;

    function tick(now) {
      const timePassed = now - startTime;
      onFrame(timePassed);
      frameId = requestAnimationFrame(tick);
    }

    tick();
    return () => cancelAnimationFrame(frameId);
  }, [isRunning]);
}
```

```css
label, button { display: block; margin-bottom: 20px; }
html, body { min-height: 300px; }
.welcome {
  opacity: 0;
  color: white;
  padding: 50px;
  text-align: center;
  font-size: 50px;
  background-image: radial-gradient(circle, rgba(63,94,251,1) 0%, rgba(252,70,107,1) 100%);
}
```

:::info[交互示例]
[前往 React 官方文档运行或编辑示例 ↗](https://react.dev/learn/reusing-logic-with-custom-hooks#there-is-more-than-one-way-to-do-it)
:::

不过，并不是*必须*这样做。与普通函数一样，最终由你决定代码各部分之间的边界在哪里。你还可以采取截然不同的方式：不将这些逻辑保留在 Effect 中，而是把大部分命令式逻辑移入一个 JavaScript [类](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes)：



```js
import { useState, useEffect, useRef } from 'react';
import { useFadeIn } from './useFadeIn.js';

function Welcome() {
  const ref = useRef(null);

  useFadeIn(ref, 1000);

  return (
    <h1 className="welcome" ref={ref}>
      Welcome
    </h1>
  );
}

export default function App() {
  const [show, setShow] = useState(false);
  return (
    <>
      <button onClick={() => setShow(!show)}>
        {show ? 'Remove' : 'Show'}
      </button>
      <hr />
      {show && <Welcome />}
    </>
  );
}
```

```js src/useFadeIn.js active
import { useState, useEffect } from 'react';
import { FadeInAnimation } from './animation.js';

export function useFadeIn(ref, duration) {
  useEffect(() => {
    const animation = new FadeInAnimation(ref.current);
    animation.start(duration);
    return () => {
      animation.stop();
    };
  }, [ref, duration]);
}
```

```js src/animation.js
export class FadeInAnimation {
  constructor(node) {
    this.node = node;
  }
  start(duration) {
    this.duration = duration;
    this.onProgress(0);
    this.startTime = performance.now();
    this.frameId = requestAnimationFrame(() => this.onFrame());
  }
  onFrame() {
    const timePassed = performance.now() - this.startTime;
    const progress = Math.min(timePassed / this.duration, 1);
    this.onProgress(progress);
    if (progress === 1) {
      this.stop();
    } else {
      // We still have more frames to paint
      this.frameId = requestAnimationFrame(() => this.onFrame());
    }
  }
  onProgress(progress) {
    this.node.style.opacity = progress;
  }
  stop() {
    cancelAnimationFrame(this.frameId);
    this.startTime = null;
    this.frameId = null;
    this.duration = 0;
  }
}
```

```css
label, button { display: block; margin-bottom: 20px; }
html, body { min-height: 300px; }
.welcome {
  opacity: 0;
  color: white;
  padding: 50px;
  text-align: center;
  font-size: 50px;
  background-image: radial-gradient(circle, rgba(63,94,251,1) 0%, rgba(252,70,107,1) 100%);
}
```

:::info[交互示例]
[前往 React 官方文档运行或编辑示例 ↗](https://react.dev/learn/reusing-logic-with-custom-hooks#there-is-more-than-one-way-to-do-it)
:::

Effect 让你可以将 React 与外部系统连接起来。Effect 之间需要的协调越多（例如串联多个动画），就越适合像上面沙盒那样，把逻辑*彻底*从 Effect 和 Hook 中提取出去。这样，提取出的代码就*成为*那个“外部系统”。Effect 只需要向移到 React 外部的系统发送消息，因此可以保持简单。

上面的示例假定淡入逻辑必须用 JavaScript 编写。不过，对于这个具体的淡入动画，使用普通的 [CSS 动画](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_Animations/Using_CSS_animations)实现起来更简单，效率也高得多：



```js
import { useState, useEffect, useRef } from 'react';
import './welcome.css';

function Welcome() {
  return (
    <h1 className="welcome">
      Welcome
    </h1>
  );
}

export default function App() {
  const [show, setShow] = useState(false);
  return (
    <>
      <button onClick={() => setShow(!show)}>
        {show ? 'Remove' : 'Show'}
      </button>
      <hr />
      {show && <Welcome />}
    </>
  );
}
```

```css src/styles.css
label, button { display: block; margin-bottom: 20px; }
html, body { min-height: 300px; }
```

```css src/welcome.css active
.welcome {
  color: white;
  padding: 50px;
  text-align: center;
  font-size: 50px;
  background-image: radial-gradient(circle, rgba(63,94,251,1) 0%, rgba(252,70,107,1) 100%);

  animation: fadeIn 1000ms;
}

@keyframes fadeIn {
  0% { opacity: 0; }
  100% { opacity: 1; }
}

```

:::info[交互示例]
[前往 React 官方文档运行或编辑示例 ↗](https://react.dev/learn/reusing-logic-with-custom-hooks#there-is-more-than-one-way-to-do-it)
:::

有时候，你甚至根本不需要 Hook！

## 小结

- 自定义 Hook 让你可以在组件之间共享逻辑。
- 自定义 Hook 的名称必须以 `use` 开头，后面紧跟大写字母。
- 自定义 Hook 只共享有状态的逻辑，不共享状态本身。
- 可以在 Hook 之间传递响应式值，这些值始终保持最新。
- 组件每次重新渲染时，所有 Hook 都会重新执行。
- 自定义 Hook 的代码应和组件代码一样保持纯净。
- 将自定义 Hook 接收的事件处理函数包裹成 Effect Event。
- 不要创建类似 `useMount` 的自定义 Hook；让它们的用途具体明确。
- 代码的边界如何划分、划在哪里，由你决定。

## 练习

#### 提取 `useCounter` Hook {#extract-a-usecounter-hook}

这个组件使用一个状态变量和 Effect，每秒显示一个递增的数字。将这段逻辑提取到名为 `useCounter` 的自定义 Hook 中。你的目标是让 `Counter` 组件的实现与下面完全一致：

```js
export default function Counter() {
  const count = useCounter();
  return <h1>Seconds passed: {count}</h1>;
}
```

需要在 `useCounter.js` 中编写自定义 Hook，并在 `App.js` 文件中导入它。



```js
import { useState, useEffect } from 'react';

export default function Counter() {
  const [count, setCount] = useState(0);
  useEffect(() => {
    const id = setInterval(() => {
      setCount(c => c + 1);
    }, 1000);
    return () => clearInterval(id);
  }, []);
  return <h1>Seconds passed: {count}</h1>;
}
```

```js src/useCounter.js
// Write your custom Hook in this file!
```

:::info[交互示例]
[前往 React 官方文档运行或编辑示例 ↗](https://react.dev/learn/reusing-logic-with-custom-hooks#extract-a-usecounter-hook)
:::

::::details[查看答案]

代码应该如下：



```js
import { useCounter } from './useCounter.js';

export default function Counter() {
  const count = useCounter();
  return <h1>Seconds passed: {count}</h1>;
}
```

```js src/useCounter.js
import { useState, useEffect } from 'react';

export function useCounter() {
  const [count, setCount] = useState(0);
  useEffect(() => {
    const id = setInterval(() => {
      setCount(c => c + 1);
    }, 1000);
    return () => clearInterval(id);
  }, []);
  return count;
}
```

:::info[交互示例]
[前往 React 官方文档运行或编辑示例 ↗](https://react.dev/learn/reusing-logic-with-custom-hooks#extract-a-usecounter-hook)
:::

注意，`App.js` 不再需要导入 `useState` 或 `useEffect`。

::::

#### 使计数器的延迟可配置 {#make-the-counter-delay-configurable}

在这个示例中，滑块控制一个 `delay` 状态变量，但其值尚未被使用。将 `delay` 的值传给自定义 `useCounter` Hook，并修改 `useCounter`，让它使用传入的 `delay`，而不是硬编码的 `1000` 毫秒。



```js
import { useState } from 'react';
import { useCounter } from './useCounter.js';

export default function Counter() {
  const [delay, setDelay] = useState(1000);
  const count = useCounter();
  return (
    <>
      <label>
        Tick duration: {delay} ms
        <br />
        <input
          type="range"
          value={delay}
          min="10"
          max="2000"
          onChange={e => setDelay(Number(e.target.value))}
        />
      </label>
      <hr />
      <h1>Ticks: {count}</h1>
    </>
  );
}
```

```js src/useCounter.js
import { useState, useEffect } from 'react';

export function useCounter() {
  const [count, setCount] = useState(0);
  useEffect(() => {
    const id = setInterval(() => {
      setCount(c => c + 1);
    }, 1000);
    return () => clearInterval(id);
  }, []);
  return count;
}
```

:::info[交互示例]
[前往 React 官方文档运行或编辑示例 ↗](https://react.dev/learn/reusing-logic-with-custom-hooks#make-the-counter-delay-configurable)
:::

::::details[查看答案]

通过 `useCounter(delay)` 将 `delay` 传入 Hook。然后在 Hook 内部使用 `delay`，替换硬编码的 `1000`。需要将 `delay` 加入 Effect 的依赖项。这样，当 `delay` 发生改变时，就能重新设置定时器。



```js
import { useState } from 'react';
import { useCounter } from './useCounter.js';

export default function Counter() {
  const [delay, setDelay] = useState(1000);
  const count = useCounter(delay);
  return (
    <>
      <label>
        Tick duration: {delay} ms
        <br />
        <input
          type="range"
          value={delay}
          min="10"
          max="2000"
          onChange={e => setDelay(Number(e.target.value))}
        />
      </label>
      <hr />
      <h1>Ticks: {count}</h1>
    </>
  );
}
```

```js src/useCounter.js
import { useState, useEffect } from 'react';

export function useCounter(delay) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    const id = setInterval(() => {
      setCount(c => c + 1);
    }, delay);
    return () => clearInterval(id);
  }, [delay]);
  return count;
}
```

:::info[交互示例]
[前往 React 官方文档运行或编辑示例 ↗](https://react.dev/learn/reusing-logic-with-custom-hooks#make-the-counter-delay-configurable)
:::

::::

#### 将 `useInterval` 从 `useCounter` 中提取出来 {#extract-useinterval-out-of-usecounter}

目前，`useCounter` Hook 做了两件事：建立一个周期定时器，并在每次定时器触发时递增一个状态变量。将建立定时器的逻辑拆分到一个单独的 `useInterval` Hook 中。它应该接收两个参数：`onTick` 回调和 `delay`。修改完成后，`useCounter` 的实现应该如下：

```js
export function useCounter(delay) {
  const [count, setCount] = useState(0);
  useInterval(() => {
    setCount(c => c + 1);
  }, delay);
  return count;
}
```

在 `useInterval.js` 中编写 `useInterval`，然后在 `useCounter.js` 文件中导入它。



```js
import { useCounter } from './useCounter.js';

export default function Counter() {
  const count = useCounter(1000);
  return <h1>Seconds passed: {count}</h1>;
}
```

```js src/useCounter.js
import { useState, useEffect } from 'react';

export function useCounter(delay) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    const id = setInterval(() => {
      setCount(c => c + 1);
    }, delay);
    return () => clearInterval(id);
  }, [delay]);
  return count;
}
```

```js src/useInterval.js
// Write your Hook here!
```

:::info[交互示例]
[前往 React 官方文档运行或编辑示例 ↗](https://react.dev/learn/reusing-logic-with-custom-hooks#extract-useinterval-out-of-usecounter)
:::

::::details[查看答案]

`useInterval` 内部的逻辑应该建立和清除周期定时器，不需要做其他事情。



```js
import { useCounter } from './useCounter.js';

export default function Counter() {
  const count = useCounter(1000);
  return <h1>Seconds passed: {count}</h1>;
}
```

```js src/useCounter.js
import { useState } from 'react';
import { useInterval } from './useInterval.js';

export function useCounter(delay) {
  const [count, setCount] = useState(0);
  useInterval(() => {
    setCount(c => c + 1);
  }, delay);
  return count;
}
```

```js src/useInterval.js active
import { useEffect } from 'react';

export function useInterval(onTick, delay) {
  useEffect(() => {
    const id = setInterval(onTick, delay);
    return () => clearInterval(id);
  }, [onTick, delay]);
}
```

:::info[交互示例]
[前往 React 官方文档运行或编辑示例 ↗](https://react.dev/learn/reusing-logic-with-custom-hooks#extract-useinterval-out-of-usecounter)
:::

注意，这个方案还存在一点问题，你将在下一个练习中解决它。

::::

#### 修复不断重置的定时器 {#fix-a-resetting-interval}

这个示例中有*两个*独立的周期定时器。

`App` 组件调用 `useCounter`，后者调用 `useInterval`，每秒更新计数器。不过，`App` 组件*还*调用了 `useInterval`，每两秒随机更新一次页面背景色。

由于某种原因，更新页面背景色的回调从未运行。在 `useInterval` 内部添加一些日志：

```js {2,5}
  useEffect(() => {
    console.log('✅ Setting up an interval with delay ', delay)
    const id = setInterval(onTick, delay);
    return () => {
      console.log('❌ Clearing an interval with delay ', delay)
      clearInterval(id);
    };
  }, [onTick, delay]);
```

日志是否符合你的预期？如果某些 Effect 似乎在不必要地重新同步，你能猜到是哪项依赖导致的吗？能否从 Effect 中[移除这项依赖](/zh-doc-react/learn/removing-effect-dependencies/)？

修复问题后，页面背景色应该每两秒更新一次。

:::tip[提示]

看起来 `useInterval` Hook 接收一个事件监听函数作为参数。你能想出什么方法封装这个监听函数，使它不再需要作为 Effect 的依赖项吗？

:::



```js
import { useCounter } from './useCounter.js';
import { useInterval } from './useInterval.js';

export default function Counter() {
  const count = useCounter(1000);

  useInterval(() => {
    const randomColor = `hsla(${Math.random() * 360}, 100%, 50%, 0.2)`;
    document.body.style.backgroundColor = randomColor;
  }, 2000);

  return <h1>Seconds passed: {count}</h1>;
}
```

```js src/useCounter.js
import { useState } from 'react';
import { useInterval } from './useInterval.js';

export function useCounter(delay) {
  const [count, setCount] = useState(0);
  useInterval(() => {
    setCount(c => c + 1);
  }, delay);
  return count;
}
```

```js src/useInterval.js
import { useEffect } from 'react';
import { useEffectEvent } from 'react';

export function useInterval(onTick, delay) {
  useEffect(() => {
    const id = setInterval(onTick, delay);
    return () => {
      clearInterval(id);
    };
  }, [onTick, delay]);
}
```

:::info[交互示例]
[前往 React 官方文档运行或编辑示例 ↗](https://react.dev/learn/reusing-logic-with-custom-hooks#fix-a-resetting-interval)
:::

::::details[查看答案]

在 `useInterval` 内部，将定时器触发回调包裹成 Effect Event，就像[本页前面所做的那样](#passing-event-handlers-to-custom-hooks)。

这样你就能从 Effect 的依赖项中省略 `onTick`。组件每次重新渲染时 Effect 不再重新同步，因此，用于更改页面背景色的定时器不会在有机会触发前就每秒重置。

修改完成后，两个定时器都能按预期工作，且互不干扰：



```js
import { useCounter } from './useCounter.js';
import { useInterval } from './useInterval.js';

export default function Counter() {
  const count = useCounter(1000);

  useInterval(() => {
    const randomColor = `hsla(${Math.random() * 360}, 100%, 50%, 0.2)`;
    document.body.style.backgroundColor = randomColor;
  }, 2000);

  return <h1>Seconds passed: {count}</h1>;
}
```

```js src/useCounter.js
import { useState } from 'react';
import { useInterval } from './useInterval.js';

export function useCounter(delay) {
  const [count, setCount] = useState(0);
  useInterval(() => {
    setCount(c => c + 1);
  }, delay);
  return count;
}
```

```js src/useInterval.js active
import { useEffect } from 'react';
import { useEffectEvent } from 'react';

export function useInterval(callback, delay) {
  const onTick = useEffectEvent(callback);
  useEffect(() => {
    const id = setInterval(onTick, delay);
    return () => clearInterval(id);
  }, [delay]);
}
```

:::info[交互示例]
[前往 React 官方文档运行或编辑示例 ↗](https://react.dev/learn/reusing-logic-with-custom-hooks#fix-a-resetting-interval)
:::

::::

#### 实现交错跟随运动 {#implement-a-staggering-movement}

在这个示例中，`usePointerPosition()` Hook 跟踪当前指针位置。试着在原文预览区域移动光标或手指，观察红点如何跟随移动。它的位置保存在 `pos1` 变量中。

实际上，界面渲染了五个（！）不同的红点。你之所以看不到它们，是因为现在它们全都出现在同一位置。这正是你要修复的问题。你需要实现一种“交错”运动：每个点都应该“跟随”前一个点的移动轨迹。例如，快速移动光标时，第一个点应立即跟随光标，第二个点应稍有延迟地跟随第一个点，第三个点跟随第二个点，以此类推。

你需要实现自定义 `useDelayedValue` Hook。它当前的实现直接返回传入的 `value`。你要改成返回 `delay` 毫秒之前的值。你可能需要一些状态和一个 Effect 来实现它。

实现 `useDelayedValue` 后，你应该看到各个红点依次跟随移动。

:::tip[提示]

需要在自定义 Hook 中将 `delayedValue` 存为状态变量。当 `value` 发生变化时，需要运行一个 Effect。这个 Effect 应在 `delay` 毫秒后更新 `delayedValue`。调用 `setTimeout` 可能会有帮助。

这个 Effect 是否需要清理函数？为什么？

:::



```js
import { usePointerPosition } from './usePointerPosition.js';

function useDelayedValue(value, delay) {
  // TODO: Implement this Hook
  return value;
}

export default function Canvas() {
  const pos1 = usePointerPosition();
  const pos2 = useDelayedValue(pos1, 100);
  const pos3 = useDelayedValue(pos2, 200);
  const pos4 = useDelayedValue(pos3, 100);
  const pos5 = useDelayedValue(pos3, 50);
  return (
    <>
      <Dot position={pos1} opacity={1} />
      <Dot position={pos2} opacity={0.8} />
      <Dot position={pos3} opacity={0.6} />
      <Dot position={pos4} opacity={0.4} />
      <Dot position={pos5} opacity={0.2} />
    </>
  );
}

function Dot({ position, opacity }) {
  return (
    <div style={{
      position: 'absolute',
      backgroundColor: 'pink',
      borderRadius: '50%',
      opacity,
      transform: `translate(${position.x}px, ${position.y}px)`,
      pointerEvents: 'none',
      left: -20,
      top: -20,
      width: 40,
      height: 40,
    }} />
  );
}
```

```js src/usePointerPosition.js
import { useState, useEffect } from 'react';

export function usePointerPosition() {
  const [position, setPosition] = useState({ x: 0, y: 0 });
  useEffect(() => {
    function handleMove(e) {
      setPosition({ x: e.clientX, y: e.clientY });
    }
    window.addEventListener('pointermove', handleMove);
    return () => window.removeEventListener('pointermove', handleMove);
  }, []);
  return position;
}
```

```css
body { min-height: 300px; }
```

:::info[交互示例]
[前往 React 官方文档运行或编辑示例 ↗](https://react.dev/learn/reusing-logic-with-custom-hooks#implement-a-staggering-movement)
:::

::::details[查看答案]

下面是一个有效的实现。将 `delayedValue` 保存在状态变量中。当 `value` 更新时，Effect 安排一个延时任务来更新 `delayedValue`。因此，`delayedValue` 总是“落后于”实际的 `value`。



```js
import { useState, useEffect } from 'react';
import { usePointerPosition } from './usePointerPosition.js';

function useDelayedValue(value, delay) {
  const [delayedValue, setDelayedValue] = useState(value);

  useEffect(() => {
    setTimeout(() => {
      setDelayedValue(value);
    }, delay);
  }, [value, delay]);

  return delayedValue;
}

export default function Canvas() {
  const pos1 = usePointerPosition();
  const pos2 = useDelayedValue(pos1, 100);
  const pos3 = useDelayedValue(pos2, 200);
  const pos4 = useDelayedValue(pos3, 100);
  const pos5 = useDelayedValue(pos3, 50);
  return (
    <>
      <Dot position={pos1} opacity={1} />
      <Dot position={pos2} opacity={0.8} />
      <Dot position={pos3} opacity={0.6} />
      <Dot position={pos4} opacity={0.4} />
      <Dot position={pos5} opacity={0.2} />
    </>
  );
}

function Dot({ position, opacity }) {
  return (
    <div style={{
      position: 'absolute',
      backgroundColor: 'pink',
      borderRadius: '50%',
      opacity,
      transform: `translate(${position.x}px, ${position.y}px)`,
      pointerEvents: 'none',
      left: -20,
      top: -20,
      width: 40,
      height: 40,
    }} />
  );
}
```

```js src/usePointerPosition.js
import { useState, useEffect } from 'react';

export function usePointerPosition() {
  const [position, setPosition] = useState({ x: 0, y: 0 });
  useEffect(() => {
    function handleMove(e) {
      setPosition({ x: e.clientX, y: e.clientY });
    }
    window.addEventListener('pointermove', handleMove);
    return () => window.removeEventListener('pointermove', handleMove);
  }, []);
  return position;
}
```

```css
body { min-height: 300px; }
```

:::info[交互示例]
[前往 React 官方文档运行或编辑示例 ↗](https://react.dev/learn/reusing-logic-with-custom-hooks#implement-a-staggering-movement)
:::

注意，这个 Effect *不需要*清理。如果你在清理函数中调用 `clearTimeout`，那么每次 `value` 变化时，已经安排好的延时任务都会被重置。为了让运动持续，你希望每个延时任务都能触发。

::::
