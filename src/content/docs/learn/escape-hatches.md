---
title: "逃生舱"
slug: "learn/escape-hatches"
original: "https://react.dev/learn/escape-hatches"
sourceHash: "6d2f9b05e21b59a34474987c88021a67560adcf07b32231609b385f9769b63f3"
---

你的某些组件可能需要控制 React 之外的系统，并与它们保持同步。例如，你可能需要通过浏览器 API 让输入框获得焦点、播放或暂停一个并非用 React 实现的视频播放器，或者连接远程服务器并监听消息。在本章中，你将学习让你能够“走出” React、连接到外部系统的逃生舱功能。应用的大部分业务逻辑和数据流都不应依赖这些功能。

:::info[你将学习]
- [如何在不重新渲染的情况下“记住”信息](/zh-doc-react/learn/referencing-values-with-refs/)
- [如何访问由 React 管理的 DOM 元素](/zh-doc-react/learn/manipulating-the-dom-with-refs/)
- [如何让组件与外部系统同步](/zh-doc-react/learn/synchronizing-with-effects/)
- [如何移除组件中不必要的 Effect](/zh-doc-react/learn/you-might-not-need-an-effect/)
- [Effect 的生命周期与组件的有何不同](/zh-doc-react/learn/lifecycle-of-reactive-effects/)
- [怎样避免某些值再次触发 Effect](/zh-doc-react/learn/separating-events-from-effects/)
- [如何降低 Effect 重新运行的频率](/zh-doc-react/learn/removing-effect-dependencies/)
- [如何在组件之间共享逻辑](/zh-doc-react/learn/reusing-logic-with-custom-hooks/)
:::
## 使用 ref 引用值 {#referencing-values-with-refs}

如果希望组件“记住”某些信息，但不希望这些信息[触发新的渲染](/zh-doc-react/learn/render-and-commit/)，就可以使用 *ref*：

```js
const ref = useRef(0);
```

与 state 一样，React 会在多次重新渲染之间保留 ref。不过，设置 state 会使组件重新渲染，而更改 ref 不会！你可以通过 `ref.current` 属性访问该 ref 的当前值。

```js
import { useRef } from 'react';

export default function Counter() {
  let ref = useRef(0);

  function handleClick() {
    ref.current = ref.current + 1;
    alert('You clicked ' + ref.current + ' times!');
  }

  return (
    <button onClick={handleClick}>
      Click me!
    </button>
  );
}
```

ref 就像组件的一个秘密口袋，React 并不会追踪它。例如，你可以用 ref 存放[定时器 ID](https://developer.mozilla.org/en-US/docs/Web/API/setTimeout#return_value)、[DOM 元素](https://developer.mozilla.org/en-US/docs/Web/API/Element)以及其他不会影响组件渲染输出的对象。

:::info[交互示例]
[前往 React 官方文档运行示例 ↗](https://react.dev/learn/escape-hatches#referencing-values-with-refs)
:::

阅读 **[使用 ref 引用值](/zh-doc-react/learn/referencing-values-with-refs/)**，了解如何利用 ref 记住信息。

## 使用 ref 操作 DOM {#manipulating-the-dom-with-refs}

React 会自动更新 DOM，使其与渲染输出相匹配，因此组件通常不需要亲自操作 DOM。不过，有时你可能需要访问由 React 管理的 DOM 元素，例如让节点获得焦点、滚动到节点或测量它的尺寸与位置。React 没有内置实现这些操作的方法，因此你需要持有指向该 DOM 节点的 ref。例如，点击按钮会通过 ref 让输入框获得焦点：

```js
import { useRef } from 'react';

export default function Form() {
  const inputRef = useRef(null);

  function handleClick() {
    inputRef.current.focus();
  }

  return (
    <>
      <input ref={inputRef} />
      <button onClick={handleClick}>
        Focus the input
      </button>
    </>
  );
}
```

:::info[交互示例]
[前往 React 官方文档运行示例 ↗](https://react.dev/learn/escape-hatches#manipulating-the-dom-with-refs)
:::

阅读 **[使用 ref 操作 DOM](/zh-doc-react/learn/manipulating-the-dom-with-refs/)**，了解如何访问 React 管理的 DOM 元素。

## 使用 Effect 同步 {#synchronizing-with-effects}

有些组件需要与外部系统同步。例如，你可能希望根据 React 的 state 控制一个非 React 组件、建立服务器连接，或在组件出现在屏幕上时发送分析日志。与用于处理特定事件的事件处理函数不同，*Effect* 可以让你在渲染之后执行代码。使用它们可以让组件与 React 之外的系统保持同步。

多次按下播放/暂停按钮，观察视频播放器如何与 `isPlaying` prop 的值保持同步：

```js
import { useState, useRef, useEffect } from 'react';

function VideoPlayer({ src, isPlaying }) {
  const ref = useRef(null);

  useEffect(() => {
    if (isPlaying) {
      ref.current.play();
    } else {
      ref.current.pause();
    }
  }, [isPlaying]);

  return <video ref={ref} src={src} loop playsInline />;
}

export default function App() {
  const [isPlaying, setIsPlaying] = useState(false);
  return (
    <>
      <button onClick={() => setIsPlaying(!isPlaying)}>
        {isPlaying ? 'Pause' : 'Play'}
      </button>
      <VideoPlayer
        isPlaying={isPlaying}
        src="https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4"
      />
    </>
  );
}
```

```css
button { display: block; margin-bottom: 20px; }
video { width: 250px; }
```

:::info[交互示例]
[前往 React 官方文档运行示例 ↗](https://react.dev/learn/escape-hatches#synchronizing-with-effects)
:::

许多 Effect 还需要自行执行“清理”操作。例如，建立聊天服务器连接的 Effect 应返回一个*清理函数*，告诉 React 如何断开组件与该服务器的连接：

```js
import { useState, useEffect } from 'react';
import { createConnection } from './chat.js';

export default function ChatRoom() {
  useEffect(() => {
    const connection = createConnection();
    connection.connect();
    return () => connection.disconnect();
  }, []);
  return <h1>Welcome to the chat!</h1>;
}
```

```js src/chat.js
export function createConnection() {
  // A real implementation would actually connect to the server
  return {
    connect() {
      console.log('✅ Connecting...');
    },
    disconnect() {
      console.log('❌ Disconnected.');
    }
  };
}
```

```css
input { display: block; margin-bottom: 20px; }
```

在开发环境中，React 会立即额外运行一次 Effect，并执行清理。因此你会看到 `"✅ Connecting..."` 打印两次。这可以确保你没有忘记实现清理函数。

:::info[交互示例]
[前往 React 官方文档运行示例 ↗](https://react.dev/learn/escape-hatches#synchronizing-with-effects)
:::

阅读 **[使用 Effect 同步](/zh-doc-react/learn/synchronizing-with-effects/)**，了解如何让组件与外部系统保持同步。

## 你可能不需要 Effect {#you-might-not-need-an-effect}

Effect 是 React 编程范式的一个逃生舱。它让你能够“走出” React，让组件与某个外部系统同步。如果并没有涉及外部系统（例如，你希望在某些 props 或 state 改变时更新组件的 state），那么你应该不需要 Effect。去掉不必要的 Effect 会让代码更易理解、运行速度更快，也更不容易出错。

以下两种常见情形不需要 Effect：
- **不需要 Effect 为渲染转换数据。**
- **不需要 Effect 处理用户事件。**

例如，你不需要 Effect 根据其他 state 调整某个 state：

```js {expectedErrors: {'react-compiler': [8]}} {5-9}
function Form() {
  const [firstName, setFirstName] = useState('Taylor');
  const [lastName, setLastName] = useState('Swift');

  // 🔴 Avoid: redundant state and unnecessary Effect
  const [fullName, setFullName] = useState('');
  useEffect(() => {
    setFullName(firstName + ' ' + lastName);
  }, [firstName, lastName]);
  // ...
}
```

相反，应该尽可能在渲染过程中计算：

```js {4-5}
function Form() {
  const [firstName, setFirstName] = useState('Taylor');
  const [lastName, setLastName] = useState('Swift');
  // ✅ Good: calculated during rendering
  const fullName = firstName + ' ' + lastName;
  // ...
}
```

然而，与外部系统同步时，*确实需要* Effect。

阅读 **[你可能不需要 Effect](/zh-doc-react/learn/you-might-not-need-an-effect/)**，了解如何移除不必要的 Effect。

## 响应式 Effect 的生命周期 {#lifecycle-of-reactive-effects}

Effect 与组件的生命周期并不相同。组件可以挂载、更新或卸载。Effect 只会做两件事：开始同步某些内容，以及之后停止同步。如果你的 Effect 依赖于会随时间改变的 props 和 state，这个循环可能会发生多次。

此 Effect 依赖于 `roomId` prop 的值。Props 是*响应式值*，即它们可能在重新渲染时发生改变。注意：如果 `roomId` 发生变化，Effect 就会*重新同步*（并重新连接服务器）：

```js
import { useState, useEffect } from 'react';
import { createConnection } from './chat.js';

const serverUrl = 'https://localhost:1234';

function ChatRoom({ roomId }) {
  useEffect(() => {
    const connection = createConnection(serverUrl, roomId);
    connection.connect();
    return () => connection.disconnect();
  }, [roomId]);

  return <h1>Welcome to the {roomId} room!</h1>;
}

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
      <ChatRoom roomId={roomId} />
    </>
  );
}
```

```js src/chat.js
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
input { display: block; margin-bottom: 20px; }
button { margin-left: 10px; }
```

React 提供了一条代码检查规则，用于检查你是否正确指定了 Effect 的依赖项。如果你忘记将上述示例中的 `roomId` 写入依赖项列表，代码检查工具就会自动发现这个错误。

:::info[交互示例]
[前往 React 官方文档运行示例 ↗](https://react.dev/learn/escape-hatches#lifecycle-of-reactive-effects)
:::

阅读 **[响应式 Effect 的生命周期](/zh-doc-react/learn/lifecycle-of-reactive-effects/)**，了解 Effect 的生命周期与组件有何不同。

## 将事件与 Effect 分离 {#separating-events-from-effects}

仅当你再次执行同样的交互时，事件处理函数才会重新运行。与事件处理函数不同，如果 Effect 读取的任何值（例如 props 或 state）与上次渲染时不同，它就会重新同步。有时，你可能希望将两种行为结合起来：让 Effect 在某些值发生变化时重新运行，却不响应另外一些值。

Effect 内部的所有代码都是*响应式的*。如果重新渲染导致它读取的某个响应式值发生变化，它就会再次运行。例如，如果 `roomId` 或 `theme` 中任何一个发生改变，此 Effect 都会重新连接聊天服务器：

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
[前往 React 官方文档运行示例 ↗](https://react.dev/learn/escape-hatches#separating-events-from-effects)
:::

这样并不理想。你希望只有 `roomId` 发生变化时才重新连接聊天服务器。切换 `theme` 不应该重新连接聊天服务器！将读取 `theme` 的代码移出 Effect，放入一个 *Effect Event*：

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

Effect Event 内部的代码并不是响应式的，因此更改 `theme` 不会再让你的 Effect 重新连接。

:::info[交互示例]
[前往 React 官方文档运行示例 ↗](https://react.dev/learn/escape-hatches#separating-events-from-effects)
:::

阅读 **[将事件与 Effect 分离](/zh-doc-react/learn/separating-events-from-effects/)**，了解怎样避免某些值再次触发 Effect。

## 移除 Effect 的依赖项 {#removing-effect-dependencies}

编写 Effect 时，代码检查工具会检查你是否将 Effect 读取的每个响应式值（例如 props 和 state）都加入了 Effect 的依赖项列表。这可以确保 Effect 始终与组件最新的 props 和 state 保持同步。不必要的依赖项可能导致 Effect 运行过于频繁，甚至创建无限循环。移除它们的方式取决于具体情况。

例如，此 Effect 依赖于 `options` 对象，而每次编辑输入框都会重新创建这个对象：

```js
import { useState, useEffect } from 'react';
import { createConnection } from './chat.js';

const serverUrl = 'https://localhost:1234';

function ChatRoom({ roomId }) {
  const [message, setMessage] = useState('');

  const options = {
    serverUrl: serverUrl,
    roomId: roomId
  };

  useEffect(() => {
    const connection = createConnection(options);
    connection.connect();
    return () => connection.disconnect();
  }, [options]);

  return (
    <>
      <h1>Welcome to the {roomId} room!</h1>
      <input value={message} onChange={e => setMessage(e.target.value)} />
    </>
  );
}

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
      <ChatRoom roomId={roomId} />
    </>
  );
}
```

```js src/chat.js
export function createConnection({ serverUrl, roomId }) {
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
input { display: block; margin-bottom: 20px; }
button { margin-left: 10px; }
```

:::info[交互示例]
[前往 React 官方文档运行示例 ↗](https://react.dev/learn/escape-hatches#removing-effect-dependencies)
:::

你并不希望每次在聊天窗口输入消息时都重新连接聊天服务器。要解决这个问题，可以将创建 `options` 对象的代码移入 Effect，使其只依赖于 `roomId` 字符串：

```js
import { useState, useEffect } from 'react';
import { createConnection } from './chat.js';

const serverUrl = 'https://localhost:1234';

function ChatRoom({ roomId }) {
  const [message, setMessage] = useState('');

  useEffect(() => {
    const options = {
      serverUrl: serverUrl,
      roomId: roomId
    };
    const connection = createConnection(options);
    connection.connect();
    return () => connection.disconnect();
  }, [roomId]);

  return (
    <>
      <h1>Welcome to the {roomId} room!</h1>
      <input value={message} onChange={e => setMessage(e.target.value)} />
    </>
  );
}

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
      <ChatRoom roomId={roomId} />
    </>
  );
}
```

```js src/chat.js
export function createConnection({ serverUrl, roomId }) {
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
input { display: block; margin-bottom: 20px; }
button { margin-left: 10px; }
```

注意，你并没有从编辑依赖项列表、删除 `options` 依赖项开始。这么做是错误的。相反，你调整了周围的代码，使该依赖项变得*不再必要*。将依赖项列表理解为 Effect 代码使用的所有响应式值的清单。你不能有意选择将哪些值放入列表。列表只是对代码的描述。想要改变依赖项列表，就要改变代码。

:::info[交互示例]
[前往 React 官方文档运行示例 ↗](https://react.dev/learn/escape-hatches#removing-effect-dependencies)
:::

阅读 **[移除 Effect 的依赖项](/zh-doc-react/learn/removing-effect-dependencies/)**，了解如何降低 Effect 重新运行的频率。

## 使用自定义 Hook 复用逻辑 {#reusing-logic-with-custom-hooks}

React 内置了 `useState`、`useContext` 和 `useEffect` 等 Hook。有时，你会希望有一个用途更明确的 Hook，例如用于获取数据、追踪用户是否在线，或者连接到聊天室。你可以针对应用的需求创建自己的 Hook。

在此示例中，`usePointerPosition` 自定义 Hook 会追踪光标的位置，而 `useDelayedValue` 自定义 Hook 返回一个比传入值“滞后”指定毫秒数的值。将光标移至沙盒的预览区域，可以看到一连串移动的小圆点跟随光标：

```js
import { usePointerPosition } from './usePointerPosition.js';
import { useDelayedValue } from './useDelayedValue.js';

export default function Canvas() {
  const pos1 = usePointerPosition();
  const pos2 = useDelayedValue(pos1, 100);
  const pos3 = useDelayedValue(pos2, 200);
  const pos4 = useDelayedValue(pos3, 100);
  const pos5 = useDelayedValue(pos4, 50);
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

```js src/useDelayedValue.js
import { useState, useEffect } from 'react';

export function useDelayedValue(value, delay) {
  const [delayedValue, setDelayedValue] = useState(value);

  useEffect(() => {
    setTimeout(() => {
      setDelayedValue(value);
    }, delay);
  }, [value, delay]);

  return delayedValue;
}
```

```css
body { min-height: 300px; }
```

你可以创建自定义 Hook、将它们组合起来、在它们之间传递数据，并在组件之间复用它们。随着应用的成长，你需要手动编写的 Effect 会越来越少，因为你能够复用已经编写好的自定义 Hook。React 社区也维护着许多出色的自定义 Hook。

:::info[交互示例]
[前往 React 官方文档运行示例 ↗](https://react.dev/learn/escape-hatches#reusing-logic-with-custom-hooks)
:::

阅读 **[使用自定义 Hook 复用逻辑](/zh-doc-react/learn/reusing-logic-with-custom-hooks/)**，了解如何在组件之间共享逻辑。

## 接下来学什么？ {#whats-next}

前往[使用 ref 引用值](/zh-doc-react/learn/referencing-values-with-refs/)，从这一章的第一篇开始逐页阅读！
