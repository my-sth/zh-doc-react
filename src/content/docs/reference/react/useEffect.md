---
title: "useEffect"
slug: "reference/react/useEffect"
original: "https://react.dev/reference/react/useEffect"
sourceHash: "9a6269a1450a4639828a6c0cc0868e8f8ddfe2dde6ae83e1426f084b4410b315"
---

<span id="react-useeffect-title"></span>

`useEffect` 是一个 React Hook，可让你[将组件与外部系统同步](/zh-doc-react/learn/synchronizing-with-effects/)。

```js
useEffect(setup, dependencies?)
```

## API 参考 {#reference}

### `useEffect(setup, dependencies?)` {#useeffect}

在组件顶层调用 `useEffect`，声明一个 Effect：

```js
import { useState, useEffect } from 'react';
import { createConnection } from './chat.js';

function ChatRoom({ roomId }) {
  const [serverUrl, setServerUrl] = useState('https://localhost:1234');

  useEffect(() => {
    const connection = createConnection(serverUrl, roomId);
    connection.connect();
    return () => {
      connection.disconnect();
    };
  }, [serverUrl, roomId]);
  // ...
}
```

[在下方查看更多示例。](#usage)

#### 参数 {#parameters}

* `setup`：包含 Effect 逻辑的函数。setup 函数也可以选择返回一个*清理（cleanup）*函数。当[组件提交时](/zh-doc-react/learn/render-and-commit/#step-3-react-commits-changes-to-the-dom)，React 会运行你的 setup 函数。每次在依赖项发生变化的提交之后，React 会先使用旧值运行 cleanup 函数（如果你提供了该函数），然后使用新值运行 setup 函数。在组件从 DOM 中移除后，React 会运行 cleanup 函数。
* **可选** `dependencies`：`setup` 代码中引用的所有响应式值的列表。响应式值包括 props、state，以及直接声明在组件函数体中的所有变量和函数。如果你的 linter 已[针对 React 配置](/zh-doc-react/learn/editor-setup/#linting)，它会验证每个响应式值都被正确地指定为依赖项。依赖项列表必须具有固定数量的项，并像 `[dep1, dep2, dep3]` 一样内联编写。React 会使用 [`Object.is`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/is) 比较算法，将各个依赖项与它先前的值比较。如果省略此参数，Effect 将在组件的每次提交后重新运行。[查看传递依赖项数组、空数组与完全不传递依赖项之间的区别。](#examples-dependencies)

#### 返回值 {#returns}

`useEffect` 返回 `undefined`。

#### 注意事项 {#caveats}

* `useEffect` 是一个 Hook，因此只能在**组件的顶层**或自定义 Hook 中调用它。你不能在循环或条件语句中调用它。如果需要这样做，请提取一个新组件，并将 state 移入其中。
* 如果**并不是要与某个外部系统同步**，[很可能不需要 Effect](/zh-doc-react/learn/you-might-not-need-an-effect/)。
* 开启 Strict Mode 后，React 会在第一次真正的 setup 之前，**多运行一次仅开发环境中的 setup + cleanup 循环**。这是一次压力测试，用于确保 cleanup 逻辑与 setup 逻辑“相互对应”，并且能够停止或撤销 setup 所做的一切。如果这引起了问题，[请实现 cleanup 函数](/zh-doc-react/learn/synchronizing-with-effects/#how-to-handle-the-effect-firing-twice-in-development)。
* 如果有些依赖项是在组件内部定义的对象或函数，就可能**导致 Effect 比必要的情况更频繁地重新运行**。要修复这一问题，请移除不必要的[对象](#removing-unnecessary-object-dependencies)和[函数](#removing-unnecessary-function-dependencies)依赖项。也可以将 [state 更新](#updating-state-based-on-previous-state-from-an-effect)及[非响应式逻辑](#reading-the-latest-props-and-state-from-an-effect)提取到 Effect 外面。
* 如果 Effect 并非由交互（例如点击）引起，React 通常会**先让浏览器绘制更新后的屏幕，然后运行 Effect**。如果 Effect 执行的是视觉相关操作（例如定位 Tooltip），而且延迟很明显（例如发生闪烁），请用 [`useLayoutEffect`](/zh-doc-react/reference/react/useLayoutEffect/) 替换 `useEffect`。
* 如果 Effect 由交互（例如点击）引起，**React 可能会在浏览器绘制更新后的屏幕之前运行 Effect**。这可确保事件系统能够观察到 Effect 的结果。通常，这符合预期。不过，如果必须将工作推迟到绘制之后（例如 `alert()`），可以使用 `setTimeout`。更多信息参见 [reactwg/react-18/128](https://github.com/reactwg/react-18/discussions/128)。
* 即使 Effect 由交互（例如点击）引起，**React 也可能在处理 Effect 内的 state 更新之前，允许浏览器重新绘制屏幕**。通常，这符合预期。不过，如果必须阻止浏览器重新绘制屏幕，需要用 [`useLayoutEffect`](/zh-doc-react/reference/react/useLayoutEffect/) 替换 `useEffect`。
* Effect **仅在客户端运行。** 它们不在服务端渲染期间运行。

## 用法 {#usage}

### 连接到外部系统 {#connecting-to-an-external-system}

有些组件在页面上显示时，需要一直保持与网络、某个浏览器 API 或第三方库的连接。这些系统不受 React 控制，因此称为*外部系统*。

要[将组件连接到某个外部系统](/zh-doc-react/learn/synchronizing-with-effects/)，请在组件顶层调用 `useEffect`：

```js [[1, 8, "const connection = createConnection(serverUrl, roomId);"], [1, 9, "connection.connect();"], [2, 11, "connection.disconnect();"], [3, 13, "[serverUrl, roomId]"]]
import { useState, useEffect } from 'react';
import { createConnection } from './chat.js';

function ChatRoom({ roomId }) {
  const [serverUrl, setServerUrl] = useState('https://localhost:1234');

  useEffect(() => {
  	const connection = createConnection(serverUrl, roomId);
    connection.connect();
  	return () => {
      connection.disconnect();
  	};
  }, [serverUrl, roomId]);
  // ...
}
```

你需要给 `useEffect` 传递两个参数：

1. 一个 *setup 函数*，包含连接到该系统的 **setup 代码**（步骤 1）。
   - 它应返回一个 *cleanup 函数*，包含断开与该系统连接的 **cleanup 代码**（步骤 2）。
2. 一个**依赖项列表**（步骤 3），其中包含组件内在这些函数中使用的每个值。

**React 会在需要时调用 setup 和 cleanup 函数，这可能发生多次：**

1. 当组件被添加到页面（*挂载*）时，运行 **setup 代码**（步骤 1）。
2. 每次组件提交且**依赖项**（步骤 3）发生变化后：
   - 首先，使用旧的 props 和 state 运行 **cleanup 代码**（步骤 2）。
   - 然后，使用新的 props 和 state 运行 **setup 代码**（步骤 1）。
3. 当组件从页面中移除（*卸载*）后，**cleanup 代码**（步骤 2）最后运行一次。

**我们来说明上面示例的执行顺序。**

当上面的 `ChatRoom` 组件被添加到页面时，它会使用初始的 `serverUrl` 和 `roomId` 连接到聊天室。如果 `serverUrl` 或 `roomId` 因提交而发生变化（例如用户在下拉框中选择另一个聊天室），Effect 将*断开与上一个房间的连接，并连接到下一个房间*。当 `ChatRoom` 组件从页面中移除时，Effect 将最后一次断开连接。

**为了[帮助你发现 bug](/zh-doc-react/learn/synchronizing-with-effects/#step-3-add-cleanup-if-needed)，开发环境中 React 会在运行 **setup**（步骤 1）前额外运行一次 **setup**（步骤 1）和 **cleanup**（步骤 2）。** 这是一项压力测试，用来验证 Effect 的逻辑是否正确实现。如果导致可见问题，那么 cleanup 函数中缺少某些逻辑。cleanup 函数应该停止或撤销 setup 函数所做的一切。经验法则是，用户应该无法区分 setup 只被调用一次（生产环境）和 *setup* → *cleanup* → *setup* 的序列（开发环境）。[查看常见解决方案。](/zh-doc-react/learn/synchronizing-with-effects/#how-to-handle-the-effect-firing-twice-in-development)

**尝试[将每个 Effect 编写为独立的进程](/zh-doc-react/learn/lifecycle-of-reactive-effects/#each-effect-represents-a-separate-synchronization-process)，并[一次只考虑单个 setup/cleanup 循环](/zh-doc-react/learn/lifecycle-of-reactive-effects/#thinking-from-the-effects-perspective)。** 组件是在挂载、更新还是卸载都不应影响它。当 cleanup 逻辑正确地与 setup 逻辑对应时，Effect 就能够稳健地按需要多次运行 setup 和 cleanup。

:::info[注意]
Effect 可以让你[使组件与某个外部系统保持同步](/zh-doc-react/learn/synchronizing-with-effects/)（例如聊天服务）。此处的*外部系统*指的是任何不受 React 控制的代码，例如：

* 使用 [`setInterval()`](https://developer.mozilla.org/en-US/docs/Web/API/setInterval)（步骤 1）和 [`clearInterval()`](https://developer.mozilla.org/en-US/docs/Web/API/clearInterval)（步骤 2）管理的定时器。
* 使用 [`window.addEventListener()`](https://developer.mozilla.org/en-US/docs/Web/API/EventTarget/addEventListener)（步骤 1）和 [`window.removeEventListener()`](https://developer.mozilla.org/en-US/docs/Web/API/EventTarget/removeEventListener)（步骤 2）订阅的事件。
* 具有类似 `animation.start()`（步骤 1）与 `animation.reset()`（步骤 2）API 的第三方动画库。

**如果没有在连接任何外部系统，[很可能不需要 Effect](/zh-doc-react/learn/you-might-not-need-an-effect/)。**
:::

### 连接外部系统的示例 {#examples-connecting}

#### 连接到聊天服务器 {#connecting-to-a-chat-server}


在此示例中，`ChatRoom` 组件使用 Effect 保持与 `chat.js` 中定义的外部系统的连接。点击“Open chat”使 `ChatRoom` 组件出现。此沙盒以开发模式运行，所以会有额外的一次连接和断开循环，[此处有所解释](/zh-doc-react/learn/synchronizing-with-effects/#step-3-add-cleanup-if-needed)。试着使用下拉框和输入框更改 `roomId` 和 `serverUrl`，查看 Effect 如何重新连接聊天。点击“Close chat”，观察 Effect 最后一次断开连接。

:::info[交互示例]
[在 React 官方原文章节中运行、编辑此示例](https://react.dev/reference/react/useEffect#connecting-to-a-chat-server)。

以下保留完整示例代码。
:::

```js
import { useState, useEffect } from 'react';
import { createConnection } from './chat.js';

function ChatRoom({ roomId }) {
  const [serverUrl, setServerUrl] = useState('https://localhost:1234');

  useEffect(() => {
    const connection = createConnection(serverUrl, roomId);
    connection.connect();
    return () => {
      connection.disconnect();
    };
  }, [roomId, serverUrl]);

  return (
    <>
      <label>
        Server URL:{' '}
        <input
          value={serverUrl}
          onChange={e => setServerUrl(e.target.value)}
        />
      </label>
      <h1>Welcome to the {roomId} room!</h1>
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

#### 监听全局浏览器事件 {#listening-to-a-global-browser-event}

在此示例中，外部系统是浏览器自身的 DOM。通常可以使用 JSX 指定事件监听器，不过无法以这种方式监听全局 [`window`](https://developer.mozilla.org/en-US/docs/Web/API/Window) 对象。Effect 可以让你连接到 `window` 对象并监听其事件。通过监听 `pointermove` 事件，你可以追踪光标（或手指）的位置，并更新红点，使其随之移动。

:::info[交互示例]
[在 React 官方原文章节中运行、编辑此示例](https://react.dev/reference/react/useEffect#listening-to-a-global-browser-event)。

以下保留完整示例代码。
:::

```js
import { useState, useEffect } from 'react';

export default function App() {
  const [position, setPosition] = useState({ x: 0, y: 0 });

  useEffect(() => {
    function handleMove(e) {
      setPosition({ x: e.clientX, y: e.clientY });
    }
    window.addEventListener('pointermove', handleMove);
    return () => {
      window.removeEventListener('pointermove', handleMove);
    };
  }, []);

  return (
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
  );
}
```

```css
body {
  min-height: 300px;
}
```

#### 触发动画 {#triggering-an-animation}

在此示例中，外部系统是 `animation.js` 中的动画库。它提供名为 `FadeInAnimation` 的 JavaScript 类，接收一个 DOM 节点作为参数，并暴露 `start()` 和 `stop()` 方法控制动画。此组件[使用 ref](/zh-doc-react/learn/manipulating-the-dom-with-refs/)访问底层 DOM 节点。Effect 从 ref 中读取 DOM 节点，并在组件出现时自动启动该节点的动画。

:::info[交互示例]
[在 React 官方原文章节中运行、编辑此示例](https://react.dev/reference/react/useEffect#triggering-an-animation)。

以下保留完整示例代码。
:::

```js
import { useState, useEffect, useRef } from 'react';
import { FadeInAnimation } from './animation.js';

function Welcome() {
  const ref = useRef(null);

  useEffect(() => {
    const animation = new FadeInAnimation(ref.current);
    animation.start(1000);
    return () => {
      animation.stop();
    };
  }, []);

  return (
    <h1
      ref={ref}
      style={{
        opacity: 0,
        color: 'white',
        padding: 50,
        textAlign: 'center',
        fontSize: 50,
        backgroundImage: 'radial-gradient(circle, rgba(63,94,251,1) 0%, rgba(252,70,107,1) 100%)'
      }}
    >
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

```js src/animation.js
export class FadeInAnimation {
  constructor(node) {
    this.node = node;
  }
  start(duration) {
    this.duration = duration;
    if (this.duration === 0) {
      // Jump to end immediately
      this.onProgress(1);
    } else {
      this.onProgress(0);
      // Start animating
      this.startTime = performance.now();
      this.frameId = requestAnimationFrame(() => this.onFrame());
    }
  }
  onFrame() {
    const timePassed = performance.now() - this.startTime;
    const progress = Math.min(timePassed / this.duration, 1);
    this.onProgress(progress);
    if (progress < 1) {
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
```

#### 控制模态对话框 {#controlling-a-modal-dialog}

在此示例中，外部系统是浏览器 DOM。`ModalDialog` 组件渲染一个 [`<dialog>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/dialog) 元素。它使用 Effect 将 `isOpen` prop 同步到 [`showModal()`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLDialogElement/showModal) 和 [`close()`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLDialogElement/close) 方法调用。

:::info[交互示例]
[在 React 官方原文章节中运行、编辑此示例](https://react.dev/reference/react/useEffect#controlling-a-modal-dialog)。

以下保留完整示例代码。
:::

```js
import { useState } from 'react';
import ModalDialog from './ModalDialog.js';

export default function App() {
  const [show, setShow] = useState(false);
  return (
    <>
      <button onClick={() => setShow(true)}>
        Open dialog
      </button>
      <ModalDialog isOpen={show}>
        Hello there!
        <br />
        <button onClick={() => {
          setShow(false);
        }}>Close</button>
      </ModalDialog>
    </>
  );
}
```

```js src/ModalDialog.js active
import { useEffect, useRef } from 'react';

export default function ModalDialog({ isOpen, children }) {
  const ref = useRef();

  useEffect(() => {
    if (!isOpen) {
      return;
    }
    const dialog = ref.current;
    dialog.showModal();
    return () => {
      dialog.close();
    };
  }, [isOpen]);

  return <dialog ref={ref}>{children}</dialog>;
}
```

```css
body {
  min-height: 300px;
}
```

#### 跟踪元素的可见性 {#tracking-element-visibility}

在此示例中，外部系统依然是浏览器 DOM。`App` 组件显示一个长列表，然后是 `Box` 组件，再接着显示另一个长列表。向下滚动列表。注意，当整个 `Box` 组件完全处于视口的可见区域时，背景颜色变成黑色。为此，`Box` 组件使用 Effect 管理一个 [`IntersectionObserver`](https://developer.mozilla.org/en-US/docs/Web/API/Intersection_Observer_API)。这一浏览器 API 会在 DOM 元素在视口中可见时通知你。

:::info[交互示例]
[在 React 官方原文章节中运行、编辑此示例](https://react.dev/reference/react/useEffect#tracking-element-visibility)。

以下保留完整示例代码。
:::

```js
import Box from './Box.js';

export default function App() {
  return (
    <>
      <LongSection />
      <Box />
      <LongSection />
      <Box />
      <LongSection />
    </>
  );
}

function LongSection() {
  const items = [];
  for (let i = 0; i < 50; i++) {
    items.push(<li key={i}>Item #{i} (keep scrolling)</li>);
  }
  return <ul>{items}</ul>
}
```

```js src/Box.js active
import { useRef, useEffect } from 'react';

export default function Box() {
  const ref = useRef(null);

  useEffect(() => {
    const div = ref.current;
    const observer = new IntersectionObserver(entries => {
      const entry = entries[0];
      if (entry.isIntersecting) {
        document.body.style.backgroundColor = 'black';
        document.body.style.color = 'white';
      } else {
        document.body.style.backgroundColor = 'white';
        document.body.style.color = 'black';
      }
    }, {
       threshold: 1.0
    });
    observer.observe(div);
    return () => {
      observer.disconnect();
    }
  }, []);

  return (
    <div ref={ref} style={{
      margin: 20,
      height: 100,
      width: 100,
      border: '2px solid black',
      backgroundColor: 'blue'
    }} />
  );
}
```

### 将 Effect 封装在自定义 Hook 中 {#wrapping-effects-in-custom-hooks}

Effect 是一种[“逃生舱”](/zh-doc-react/learn/escape-hatches/)：在需要“跳出 React”、并且没有更好的内置方案适用于你的场景时使用它。如果经常发现自己需要手动编写 Effect，这通常表明需要提取一些[自定义 Hook](/zh-doc-react/learn/reusing-logic-with-custom-hooks/)，用于组件所依赖的常见行为。

例如，此 `useChatRoom` 自定义 Hook 将 Effect 的逻辑“隐藏”在一个更具声明性的 API 背后：

```js {1,11}
function useChatRoom({ serverUrl, roomId }) {
  useEffect(() => {
    const options = {
      serverUrl: serverUrl,
      roomId: roomId
    };
    const connection = createConnection(options);
    connection.connect();
    return () => connection.disconnect();
  }, [roomId, serverUrl]);
}
```

然后便可这样从任意组件使用它：

```js {4-7}
function ChatRoom({ roomId }) {
  const [serverUrl, setServerUrl] = useState('https://localhost:1234');

  useChatRoom({
    roomId: roomId,
    serverUrl: serverUrl
  });
  // ...
```

React 生态中还有许多针对各种用途的优秀自定义 Hook 可用。

[了解有关将 Effect 封装在自定义 Hook 中的更多信息。](/zh-doc-react/learn/reusing-logic-with-custom-hooks/)

### 将 Effect 封装在自定义 Hook 中的示例 {#examples-custom-hooks}

#### 自定义 `useChatRoom` Hook {#custom-usechatroom-hook}

本示例与[之前的某个示例](#examples-connecting)完全相同，但逻辑被提取到了自定义 Hook 中。

:::info[交互示例]
[在 React 官方原文章节中运行、编辑此示例](https://react.dev/reference/react/useEffect#custom-usechatroom-hook)。

以下保留完整示例代码。
:::

```js
import { useState } from 'react';
import { useChatRoom } from './useChatRoom.js';

function ChatRoom({ roomId }) {
  const [serverUrl, setServerUrl] = useState('https://localhost:1234');

  useChatRoom({
    roomId: roomId,
    serverUrl: serverUrl
  });

  return (
    <>
      <label>
        Server URL:{' '}
        <input
          value={serverUrl}
          onChange={e => setServerUrl(e.target.value)}
        />
      </label>
      <h1>Welcome to the {roomId} room!</h1>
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

```js src/useChatRoom.js
import { useEffect } from 'react';
import { createConnection } from './chat.js';

export function useChatRoom({ serverUrl, roomId }) {
  useEffect(() => {
    const connection = createConnection(serverUrl, roomId);
    connection.connect();
    return () => {
      connection.disconnect();
    };
  }, [roomId, serverUrl]);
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

#### 自定义 `useWindowListener` Hook {#custom-usewindowlistener-hook}

本示例与[之前的某个示例](#examples-connecting)完全相同，但逻辑被提取到了自定义 Hook 中。

:::info[交互示例]
[在 React 官方原文章节中运行、编辑此示例](https://react.dev/reference/react/useEffect#custom-usewindowlistener-hook)。

以下保留完整示例代码。
:::

```js
import { useState } from 'react';
import { useWindowListener } from './useWindowListener.js';

export default function App() {
  const [position, setPosition] = useState({ x: 0, y: 0 });

  useWindowListener('pointermove', (e) => {
    setPosition({ x: e.clientX, y: e.clientY });
  });

  return (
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
  );
}
```

```js src/useWindowListener.js
import { useState, useEffect } from 'react';

export function useWindowListener(eventType, listener) {
  useEffect(() => {
    window.addEventListener(eventType, listener);
    return () => {
      window.removeEventListener(eventType, listener);
    };
  }, [eventType, listener]);
}
```

```css
body {
  min-height: 300px;
}
```

#### 自定义 `useIntersectionObserver` Hook {#custom-useintersectionobserver-hook}

本示例与[之前的某个示例](#examples-connecting)完全相同，但部分逻辑被提取到了自定义 Hook 中。

:::info[交互示例]
[在 React 官方原文章节中运行、编辑此示例](https://react.dev/reference/react/useEffect#custom-useintersectionobserver-hook)。

以下保留完整示例代码。
:::

```js
import Box from './Box.js';

export default function App() {
  return (
    <>
      <LongSection />
      <Box />
      <LongSection />
      <Box />
      <LongSection />
    </>
  );
}

function LongSection() {
  const items = [];
  for (let i = 0; i < 50; i++) {
    items.push(<li key={i}>Item #{i} (keep scrolling)</li>);
  }
  return <ul>{items}</ul>
}
```

```js src/Box.js active
import { useRef, useEffect } from 'react';
import { useIntersectionObserver } from './useIntersectionObserver.js';

export default function Box() {
  const ref = useRef(null);
  const isIntersecting = useIntersectionObserver(ref);

  useEffect(() => {
   if (isIntersecting) {
      document.body.style.backgroundColor = 'black';
      document.body.style.color = 'white';
    } else {
      document.body.style.backgroundColor = 'white';
      document.body.style.color = 'black';
    }
  }, [isIntersecting]);

  return (
    <div ref={ref} style={{
      margin: 20,
      height: 100,
      width: 100,
      border: '2px solid black',
      backgroundColor: 'blue'
    }} />
  );
}
```

```js src/useIntersectionObserver.js
import { useState, useEffect } from 'react';

export function useIntersectionObserver(ref) {
  const [isIntersecting, setIsIntersecting] = useState(false);

  useEffect(() => {
    const div = ref.current;
    const observer = new IntersectionObserver(entries => {
      const entry = entries[0];
      setIsIntersecting(entry.isIntersecting);
    }, {
       threshold: 1.0
    });
    observer.observe(div);
    return () => {
      observer.disconnect();
    }
  }, [ref]);

  return isIntersecting;
}
```

### 控制非 React 部件 {#controlling-a-non-react-widget}

有时，希望保持外部系统与组件中的某个 prop 或 state 同步。

例如，如果有一个第三方地图部件，或者一个并非用 React 编写的视频播放器组件，可以使用 Effect 调用它的方法，使其 state 与 React 组件当前的 state 一致。这个 Effect 创建了 `map-widget.js` 中定义的 `MapWidget` 类的实例。当改变 `Map` 组件的 `zoomLevel` prop 时，Effect 会在类实例上调用 `setZoom()`，使其保持同步：

:::info[交互示例]
[在 React 官方原文章节中运行、编辑此示例](https://react.dev/reference/react/useEffect#controlling-a-non-react-widget)。

以下保留完整示例代码。
:::

```json package.json hidden
{
  "dependencies": {
    "leaflet": "1.9.1",
    "react": "latest",
    "react-dom": "latest",
    "react-scripts": "latest",
    "remarkable": "2.0.1"
  },
  "scripts": {
    "start": "react-scripts start",
    "build": "react-scripts build",
    "test": "react-scripts test --env=jsdom",
    "eject": "react-scripts eject"
  }
}
```

```js src/App.js
import { useState } from 'react';
import Map from './Map.js';

export default function App() {
  const [zoomLevel, setZoomLevel] = useState(0);
  return (
    <>
      Zoom level: {zoomLevel}x
      <button onClick={() => setZoomLevel(zoomLevel + 1)}>+</button>
      <button onClick={() => setZoomLevel(zoomLevel - 1)}>-</button>
      <hr />
      <Map zoomLevel={zoomLevel} />
    </>
  );
}
```

```js src/Map.js active
import { useRef, useEffect } from 'react';
import { MapWidget } from './map-widget.js';

export default function Map({ zoomLevel }) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);

  useEffect(() => {
    if (mapRef.current === null) {
      mapRef.current = new MapWidget(containerRef.current);
    }

    const map = mapRef.current;
    map.setZoom(zoomLevel);
  }, [zoomLevel]);

  return (
    <div
      style={{ width: 200, height: 200 }}
      ref={containerRef}
    />
  );
}
```

```js src/map-widget.js
import 'leaflet/dist/leaflet.css';
import * as L from 'leaflet';

export class MapWidget {
  constructor(domNode) {
    this.map = L.map(domNode, {
      zoomControl: false,
      doubleClickZoom: false,
      boxZoom: false,
      keyboard: false,
      scrollWheelZoom: false,
      zoomAnimation: false,
      touchZoom: false,
      zoomSnap: 0.1
    });
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '© OpenStreetMap'
    }).addTo(this.map);
    this.map.setView([0, 0], 0);
  }
  setZoom(level) {
    this.map.setZoom(level);
  }
}
```

```css
button { margin: 5px; }
```

本示例不需要 cleanup 函数，因为 `MapWidget` 类只管理传入它的 DOM 节点。当 `Map` React 组件从树中移除后，DOM 节点和 `MapWidget` 类实例都会由浏览器 JavaScript 引擎自动进行垃圾回收。

### 使用 Effect 获取数据 {#fetching-data-with-effects}

可以使用 Effect 为组件获取数据。请注意，[如果使用框架](/zh-doc-react/learn/creating-a-react-app/#full-stack-frameworks)，使用框架自身的数据获取机制要比手动编写 Effect 高效得多。

如果想要手动从 Effect 获取数据，代码可能如下所示：

```js
import { useState, useEffect } from 'react';
import { fetchBio } from './api.js';

export default function Page() {
  const [person, setPerson] = useState('Alice');
  const [bio, setBio] = useState(null);

  useEffect(() => {
    let ignore = false;
    setBio(null);
    fetchBio(person).then(result => {
      if (!ignore) {
        setBio(result);
      }
    });
    return () => {
      ignore = true;
    };
  }, [person]);

  // ...
```

注意 `ignore` 变量，它被初始化为 `false`，并在 cleanup 期间设为 `true`。这能确保[你的代码不会遭受“竞态条件”](https://maxrozen.com/race-conditions-fetching-data-react-with-useeffect)：网络响应可能以不同于发送顺序的顺序到达。

:::info[交互示例]
[在 React 官方原文章节中运行、编辑此示例](https://react.dev/reference/react/useEffect#fetching-data-with-effects)。


以下保留完整示例代码。
:::

```js {expectedErrors: {'react-compiler': [9]}} src/App.js
import { useState, useEffect } from 'react';
import { fetchBio } from './api.js';

export default function Page() {
  const [person, setPerson] = useState('Alice');
  const [bio, setBio] = useState(null);
  useEffect(() => {
    let ignore = false;
    setBio(null);
    fetchBio(person).then(result => {
      if (!ignore) {
        setBio(result);
      }
    });
    return () => {
      ignore = true;
    }
  }, [person]);

  return (
    <>
      <select value={person} onChange={e => {
        setPerson(e.target.value);
      }}>
        <option value="Alice">Alice</option>
        <option value="Bob">Bob</option>
        <option value="Taylor">Taylor</option>
      </select>
      <hr />
      <p><i>{bio ?? 'Loading...'}</i></p>
    </>
  );
}
```

```js src/api.js hidden
export async function fetchBio(person) {
  const delay = person === 'Bob' ? 2000 : 200;
  return new Promise(resolve => {
    setTimeout(() => {
      resolve('This is ' + person + '’s bio.');
    }, delay);
  })
}
```

也可以使用 [`async` / `await`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/async_function) 语法改写，但仍需要提供 cleanup 函数：

:::info[交互示例]
[在 React 官方原文章节中运行、编辑async/await 示例](https://react.dev/reference/react/useEffect#fetching-data-with-effects)。

以下保留完整示例代码。
:::

```js src/App.js
import { useState, useEffect } from 'react';
import { fetchBio } from './api.js';

export default function Page() {
  const [person, setPerson] = useState('Alice');
  const [bio, setBio] = useState(null);
  useEffect(() => {
    async function startFetching() {
      setBio(null);
      const result = await fetchBio(person);
      if (!ignore) {
        setBio(result);
      }
    }

    let ignore = false;
    startFetching();
    return () => {
      ignore = true;
    }
  }, [person]);

  return (
    <>
      <select value={person} onChange={e => {
        setPerson(e.target.value);
      }}>
        <option value="Alice">Alice</option>
        <option value="Bob">Bob</option>
        <option value="Taylor">Taylor</option>
      </select>
      <hr />
      <p><i>{bio ?? 'Loading...'}</i></p>
    </>
  );
}
```

```js src/api.js hidden
export async function fetchBio(person) {
  const delay = person === 'Bob' ? 2000 : 200;
  return new Promise(resolve => {
    setTimeout(() => {
      resolve('This is ' + person + '’s bio.');
    }, delay);
  })
}
```

直接在 Effect 中编写数据获取逻辑会变得重复，也使后续添加缓存和服务端渲染等优化变得困难。[使用自定义 Hook 更简单，无论是自行编写还是由社区维护。](/zh-doc-react/learn/reusing-logic-with-custom-hooks/#when-to-use-custom-hooks)

#### 在 Effect 中获取数据有哪些好的替代方案？ {#what-are-good-alternatives-to-data-fetching-in-effects}

在 Effect 内编写 `fetch` 调用是[一种流行的数据获取方式](https://www.robinwieruch.de/react-hooks-fetch-data/)，特别是在完全客户端运行的应用中。不过，这是一种非常手动的方法，并且有显著的缺点：

- **Effect 不在服务端运行。** 这意味着初始服务端渲染的 HTML 只会包含没有数据的加载状态。客户端设备必须下载所有 JavaScript 并渲染应用之后，才发现现在还需要加载数据。这并不是很高效。
- **直接在 Effect 中获取数据很容易造成“网络瀑布流”。** 先渲染父组件，由它获取一些数据，再渲染子组件，然后子组件才开始获取各自的数据。如果网络不是很快，这比并行获取所有数据慢得多。
- **直接在 Effect 中获取数据通常意味着没有预加载或缓存数据。** 例如，如果组件卸载后重新挂载，就不得不再次获取数据。
- **使用体验并不友好。** 为了使 `fetch` 调用不受[竞态条件](https://maxrozen.com/race-conditions-fetching-data-react-with-useeffect)等 bug 影响，需要编写相当多的样板代码。

这些缺点并非 React 所独有，而适用于使用任意库在挂载时获取数据。像路由一样，要做好数据获取并不简单，因此我们推荐以下方法：

- **如果使用[框架](/zh-doc-react/learn/creating-a-react-app/#full-stack-frameworks)，请使用其内置的数据获取机制。** 现代 React 框架具有效率较高的集成数据获取机制，不受上述陷阱影响。
- **否则，请考虑使用或构建客户端缓存。** 流行的开源方案包括 [TanStack Query](https://tanstack.com/query/latest/)、[useSWR](https://swr.vercel.app/) 和 [React Router](https://reactrouter.com/)。也可以自己构建方案。在这种情况下，底层仍使用 Effect，但会添加请求去重、缓存响应、避免网络瀑布流（通过预加载数据或将数据需求提升到路由）的逻辑。

如果这两种方法都不适合你，可以继续直接在 Effect 内获取数据。

### 指定响应式依赖项 {#specifying-reactive-dependencies}

**请注意，你不能“选择”Effect 的依赖项。** Effect 代码中使用的每个**响应式值**（步骤 2）都必须被声明为依赖项。Effect 的依赖项列表由周围的代码决定：

```js [[2, 1, "roomId"], [2, 2, "serverUrl"], [2, 5, "serverUrl"], [2, 5, "roomId"], [2, 8, "serverUrl"], [2, 8, "roomId"]]
function ChatRoom({ roomId }) { // This is a reactive value
  const [serverUrl, setServerUrl] = useState('https://localhost:1234'); // This is a reactive value too

  useEffect(() => {
    const connection = createConnection(serverUrl, roomId); // This Effect reads these reactive values
    connection.connect();
    return () => connection.disconnect();
  }, [serverUrl, roomId]); // ✅ So you must specify them as dependencies of your Effect
  // ...
}
```

如果 `serverUrl` 或 `roomId` 发生变化，Effect 会使用新的值重新连接聊天。

**[响应式值](/zh-doc-react/learn/lifecycle-of-reactive-effects/#effects-react-to-reactive-values)包括 props 及直接在组件内声明的所有变量和函数。** 由于 `roomId` 和 `serverUrl` 是响应式值，不能将它们从依赖项中移除。如果试图省略它们，并且[正确配置了适用于 React 的 linter](/zh-doc-react/learn/editor-setup/#linting)，linter 会将此标记为需要修复的错误：

```js {8}
function ChatRoom({ roomId }) {
  const [serverUrl, setServerUrl] = useState('https://localhost:1234');

  useEffect(() => {
    const connection = createConnection(serverUrl, roomId);
    connection.connect();
    return () => connection.disconnect();
  }, []); // 🔴 React Hook useEffect has missing dependencies: 'roomId' and 'serverUrl'
  // ...
}
```

**要移除依赖项，需要向 linter [“证明”它*不需要*成为依赖项](/zh-doc-react/learn/removing-effect-dependencies/#removing-unnecessary-dependencies)。** 例如，可以将 `serverUrl` 移出组件，证明它不是响应式值，不会在重新渲染时改变：

```js {1,8}
const serverUrl = 'https://localhost:1234'; // Not a reactive value anymore

function ChatRoom({ roomId }) {
  useEffect(() => {
    const connection = createConnection(serverUrl, roomId);
    connection.connect();
    return () => connection.disconnect();
  }, [roomId]); // ✅ All dependencies declared
  // ...
}
```

现在 `serverUrl` 不是响应式值（无法在重新渲染时变化），因此不需要作为依赖项。**如果 Effect 的代码不使用任何响应式值，其依赖项列表应为空（`[]`）：**

```js {1,2,9}
const serverUrl = 'https://localhost:1234'; // Not a reactive value anymore
const roomId = 'music'; // Not a reactive value anymore

function ChatRoom() {
  useEffect(() => {
    const connection = createConnection(serverUrl, roomId);
    connection.connect();
    return () => connection.disconnect();
  }, []); // ✅ All dependencies declared
  // ...
}
```

[具有空依赖项的 Effect](/zh-doc-react/learn/lifecycle-of-reactive-effects/#what-an-effect-with-empty-dependencies-means) 不会在组件的任何 props 或 state 发生变化时重新运行。

:::warning[陷阱]
如果已有代码库，可能有一些 Effect 像这样抑制 linter：

```js {3-4}
useEffect(() => {
  // ...
  // 🔴 Avoid suppressing the linter like this:
  // eslint-ignore-next-line react-hooks/exhaustive-deps
}, []);
```

**依赖项与代码不匹配时，很容易引入 bug。** 通过抑制 linter，你对 React “谎报”了 Effect 所依赖的值。[正确做法是证明它们不必要。](/zh-doc-react/learn/removing-effect-dependencies/#removing-unnecessary-dependencies)
:::

### 传递响应式依赖项的示例 {#examples-dependencies}

#### 传递依赖项数组 {#passing-a-dependency-array}

如果指定了依赖项，Effect 会在**首次提交后，以及在依赖项发生变化的提交后**运行。

```js {3}
useEffect(() => {
  // ...
}, [a, b]); // Runs again if a or b are different
```

在下面的示例中，`serverUrl` 和 `roomId` 都是[响应式值](/zh-doc-react/learn/lifecycle-of-reactive-effects/#effects-react-to-reactive-values)，所以都必须被指定为依赖项。结果是，在下拉框中选择不同的房间或者编辑服务器 URL 输入框时，会重新连接聊天。不过，由于 `message` 没有在 Effect 中使用（因此不是依赖项），编辑消息并不会重新连接聊天。

:::info[交互示例]
[在 React 官方原文章节中运行、编辑此示例](https://react.dev/reference/react/useEffect#passing-a-dependency-array)。

以下保留完整示例代码。
:::

```js
import { useState, useEffect } from 'react';
import { createConnection } from './chat.js';

function ChatRoom({ roomId }) {
  const [serverUrl, setServerUrl] = useState('https://localhost:1234');
  const [message, setMessage] = useState('');

  useEffect(() => {
    const connection = createConnection(serverUrl, roomId);
    connection.connect();
    return () => {
      connection.disconnect();
    };
  }, [serverUrl, roomId]);

  return (
    <>
      <label>
        Server URL:{' '}
        <input
          value={serverUrl}
          onChange={e => setServerUrl(e.target.value)}
        />
      </label>
      <h1>Welcome to the {roomId} room!</h1>
      <label>
        Your message:{' '}
        <input value={message} onChange={e => setMessage(e.target.value)} />
      </label>
    </>
  );
}

export default function App() {
  const [show, setShow] = useState(false);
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
        <button onClick={() => setShow(!show)}>
          {show ? 'Close chat' : 'Open chat'}
        </button>
      </label>
      {show && <hr />}
      {show && <ChatRoom roomId={roomId}/>}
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
input { margin-bottom: 10px; }
button { margin-left: 5px; }
```

#### 传递空依赖项数组 {#passing-an-empty-dependency-array}

如果 Effect 确实没有使用任何响应式值，它只会在**首次提交后**运行。

```js {3}
useEffect(() => {
  // ...
}, []); // Does not run again (except once in development)
```

**即使依赖项为空，开发环境中的 setup 与 cleanup 也会[额外运行一次](/zh-doc-react/learn/synchronizing-with-effects/#how-to-handle-the-effect-firing-twice-in-development)来帮助你发现 bug。**

在此示例中，`serverUrl` 和 `roomId` 都是硬编码的。由于它们声明在组件之外，因此不是响应式值，也不是依赖项。依赖项列表为空，所以重新渲染时 Effect 不会重新运行。

:::info[交互示例]
[在 React 官方原文章节中运行、编辑此示例](https://react.dev/reference/react/useEffect#passing-an-empty-dependency-array)。

以下保留完整示例代码。
:::

```js
import { useState, useEffect } from 'react';
import { createConnection } from './chat.js';

const serverUrl = 'https://localhost:1234';
const roomId = 'music';

function ChatRoom() {
  const [message, setMessage] = useState('');

  useEffect(() => {
    const connection = createConnection(serverUrl, roomId);
    connection.connect();
    return () => connection.disconnect();
  }, []);

  return (
    <>
      <h1>Welcome to the {roomId} room!</h1>
      <label>
        Your message:{' '}
        <input value={message} onChange={e => setMessage(e.target.value)} />
      </label>
    </>
  );
}

export default function App() {
  const [show, setShow] = useState(false);
  return (
    <>
      <button onClick={() => setShow(!show)}>
        {show ? 'Close chat' : 'Open chat'}
      </button>
      {show && <hr />}
      {show && <ChatRoom />}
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

#### 完全不传递依赖项数组 {#passing-no-dependency-array-at-all}

如果完全不传递依赖项数组，Effect 会在组件的**每一次提交之后**运行。

```js {3}
useEffect(() => {
  // ...
}); // Always runs again
```

在本示例中，当更改 `serverUrl` 和 `roomId` 时，Effect 会重新运行，这是合理的。不过，当更改 `message` 时，它*也会*重新运行，这可能并不是期望的行为。这就是通常需要指定依赖项数组的原因。

:::info[交互示例]
[在 React 官方原文章节中运行、编辑此示例](https://react.dev/reference/react/useEffect#passing-no-dependency-array-at-all)。

以下保留完整示例代码。
:::

```js
import { useState, useEffect } from 'react';
import { createConnection } from './chat.js';

function ChatRoom({ roomId }) {
  const [serverUrl, setServerUrl] = useState('https://localhost:1234');
  const [message, setMessage] = useState('');

  useEffect(() => {
    const connection = createConnection(serverUrl, roomId);
    connection.connect();
    return () => {
      connection.disconnect();
    };
  }); // No dependency array at all

  return (
    <>
      <label>
        Server URL:{' '}
        <input
          value={serverUrl}
          onChange={e => setServerUrl(e.target.value)}
        />
      </label>
      <h1>Welcome to the {roomId} room!</h1>
      <label>
        Your message:{' '}
        <input value={message} onChange={e => setMessage(e.target.value)} />
      </label>
    </>
  );
}

export default function App() {
  const [show, setShow] = useState(false);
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
        <button onClick={() => setShow(!show)}>
          {show ? 'Close chat' : 'Open chat'}
        </button>
      </label>
      {show && <hr />}
      {show && <ChatRoom roomId={roomId}/>}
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
input { margin-bottom: 10px; }
button { margin-left: 5px; }
```

### 在 Effect 中根据上一个 state 更新 state {#updating-state-based-on-previous-state-from-an-effect}

当希望在 Effect 中根据上一个 state 更新 state 时，可能会遇到如下问题：

```js {6,9}
function Counter() {
  const [count, setCount] = useState(0);

  useEffect(() => {
    const intervalId = setInterval(() => {
      setCount(count + 1); // You want to increment the counter every second...
    }, 1000)
    return () => clearInterval(intervalId);
  }, [count]); // 🚩 ... but specifying `count` as a dependency always resets the interval.
  // ...
}
```

由于 `count` 是响应式值，必须在依赖项列表中指定它。不过，这会导致 Effect 每当 `count` 发生变化时就再次执行 cleanup 和 setup。这并不理想。

要修复它，请向 `setCount` [传递 `c => c + 1` state 更新函数](/zh-doc-react/reference/react/useState/#updating-state-based-on-the-previous-state)：

:::info[交互示例]
[在 React 官方原文章节中运行、编辑此示例](https://react.dev/reference/react/useEffect#updating-state-based-on-previous-state-from-an-effect)。

以下保留完整示例代码。
:::

```js
import { useState, useEffect } from 'react';

export default function Counter() {
  const [count, setCount] = useState(0);

  useEffect(() => {
    const intervalId = setInterval(() => {
      setCount(c => c + 1); // ✅ Pass a state updater
    }, 1000);
    return () => clearInterval(intervalId);
  }, []); // ✅ Now count is not a dependency

  return <h1>{count}</h1>;
}
```

```css
label {
  display: block;
  margin-top: 20px;
  margin-bottom: 20px;
}

body {
  min-height: 150px;
}
```


现在，由于传递的是 `c => c + 1` 而不是 `count + 1`，[Effect 不再需要依赖 `count`](/zh-doc-react/learn/removing-effect-dependencies/#are-you-reading-some-state-to-calculate-the-next-state)。经过此修复，就不必每当 `count` 发生变化时都重新清理和设置 interval。

### 移除不必要的对象依赖项 {#removing-unnecessary-object-dependencies}

如果 Effect 依赖在渲染期间创建的对象或函数，它可能运行得过于频繁。例如，这个 Effect 在每次提交后都会重新连接，因为 `options` 对象在[每次渲染时都不相同](/zh-doc-react/learn/removing-effect-dependencies/#does-some-reactive-value-change-unintentionally)：

```js {6-9,12,15}
const serverUrl = 'https://localhost:1234';

function ChatRoom({ roomId }) {
  const [message, setMessage] = useState('');

  const options = { // 🚩 This object is created from scratch on every re-render
    serverUrl: serverUrl,
    roomId: roomId
  };

  useEffect(() => {
    const connection = createConnection(options); // It's used inside the Effect
    connection.connect();
    return () => connection.disconnect();
  }, [options]); // 🚩 As a result, these dependencies are always different on a commit
  // ...
```

避免使用渲染期间创建的对象作为依赖项。改为在 Effect 内部创建对象：

:::info[交互示例]
[在 React 官方原文章节中运行、编辑此示例](https://react.dev/reference/react/useEffect#removing-unnecessary-object-dependencies)。

以下保留完整示例代码。
:::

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

现在，把 `options` 对象的创建放在 Effect 内部之后，Effect 本身只依赖于 `roomId` 字符串。

经过此修复，在输入框中输入不会使聊天重新连接。与每次重新创建的对象不同，`roomId` 这样的字符串只有在将其设为另一个值时才会变化。[了解有关移除依赖项的更多信息。](/zh-doc-react/learn/removing-effect-dependencies/)

### 移除不必要的函数依赖项 {#removing-unnecessary-function-dependencies}

如果 Effect 依赖在渲染期间创建的对象或函数，它可能运行得过于频繁。例如，这个 Effect 在每次提交后都会重新连接，因为 `createOptions` 函数在[每次渲染时都不相同](/zh-doc-react/learn/removing-effect-dependencies/#does-some-reactive-value-change-unintentionally)：

```js {4-9,12,16}
function ChatRoom({ roomId }) {
  const [message, setMessage] = useState('');

  function createOptions() { // 🚩 This function is created from scratch on every re-render
    return {
      serverUrl: serverUrl,
      roomId: roomId
    };
  }

  useEffect(() => {
    const options = createOptions(); // It's used inside the Effect
    const connection = createConnection(options);
    connection.connect();
    return () => connection.disconnect();
  }, [createOptions]); // 🚩 As a result, these dependencies are always different on a commit
  // ...
```

每次重新渲染时从头创建函数，本身并不是问题。你无需优化这一点。不过，如果将它用作 Effect 的依赖项，就会导致 Effect 在每次提交后重新运行。

避免使用在渲染期间创建的函数作为依赖项。改为在 Effect 内部声明该函数：

:::info[交互示例]
[在 React 官方原文章节中运行、编辑此示例](https://react.dev/reference/react/useEffect#removing-unnecessary-function-dependencies)。

以下保留完整示例代码。
:::

```js
import { useState, useEffect } from 'react';
import { createConnection } from './chat.js';

const serverUrl = 'https://localhost:1234';

function ChatRoom({ roomId }) {
  const [message, setMessage] = useState('');

  useEffect(() => {
    function createOptions() {
      return {
        serverUrl: serverUrl,
        roomId: roomId
      };
    }

    const options = createOptions();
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

现在，由于在 Effect 内定义了 `createOptions` 函数，Effect 本身仅依赖 `roomId` 字符串。经过此修复，在输入框中输入不会使聊天重新连接。与每次重新创建的函数不同，`roomId` 这样的字符串只有在将其设为另一个值时才会变化。[了解有关移除依赖项的更多信息。](/zh-doc-react/learn/removing-effect-dependencies/)

### 在 Effect 中读取最新的 props 和 state {#reading-the-latest-props-and-state-from-an-effect}

默认情况下，从 Effect 中读取响应式值时，必须将它添加为依赖项。这样可确保 Effect “响应”这个值的每次变化。对于大多数依赖项，这正是你想要的行为。

**不过，有时希望从 Effect 中读取*最新的* props 和 state，却不“响应”它们的变化。** 例如，假设你想在每次访问页面时记录购物车中的商品数量：

```js {3}
function Page({ url, shoppingCart }) {
  useEffect(() => {
    logVisit(url, shoppingCart.length);
  }, [url, shoppingCart]); // ✅ All dependencies declared
  // ...
}
```

**如果希望在每次 `url` 变化后记录一次新的页面访问，但仅 `shoppingCart` 改变时*不*记录呢？** 在不违反[响应式规则](#specifying-reactive-dependencies)的情况下，不能将 `shoppingCart` 从依赖项中排除。不过，可以表达这样一种意图：即使一段代码从 Effect 内部被调用，也*不希望*它“响应”变化。使用 [`useEffectEvent`](/zh-doc-react/reference/react/useEffectEvent/) Hook [声明一个 *Effect Event*](/zh-doc-react/learn/separating-events-from-effects/#declaring-an-effect-event)，并将读取 `shoppingCart` 的代码移入其中：

```js {2-4,7,8}
function Page({ url, shoppingCart }) {
  const onVisit = useEffectEvent(visitedUrl => {
    logVisit(visitedUrl, shoppingCart.length)
  });

  useEffect(() => {
    onVisit(url);
  }, [url]); // ✅ All dependencies declared
  // ...
}
```

**Effect Event 不具有响应性，必须始终从 Effect 的依赖项中省略。** 正因如此，可以在其中放入非响应式代码（其中可以读取某些 props 和 state 的最新值）。通过在 `onVisit` 内部读取 `shoppingCart`，可确保 `shoppingCart` 不会使 Effect 重新运行。

[了解 Effect Event 如何将响应式代码与非响应式代码分离。](/zh-doc-react/learn/separating-events-from-effects/#reading-latest-props-and-state-with-effect-events)

### 在服务端与客户端显示不同内容 {#displaying-different-content-on-the-server-and-the-client}

如果应用使用服务端渲染（[直接使用](/zh-doc-react/reference/react-dom/server/) 或通过[框架](/zh-doc-react/learn/creating-a-react-app/#full-stack-frameworks)），组件将在两种不同的环境下渲染。在服务端，它会渲染以产生初始 HTML。在客户端，React 将再次运行渲染代码，以便能将事件处理函数附加到该 HTML 上。这就是为什么要使[水合（hydration）](/zh-doc-react/reference/react-dom/client/hydrateRoot/#hydrating-server-rendered-html)正常工作，客户端与服务端的初始渲染输出必须完全相同。

在少数情况下，可能需要在客户端显示不同的内容。例如，如果应用从 [`localStorage`](https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage) 中读取某些数据，就不可能在服务端这样做。下面是实现方法：

```js {expectedErrors: {'react-compiler': [5]}}
function MyComponent() {
  const [didMount, setDidMount] = useState(false);

  useEffect(() => {
    setDidMount(true);
  }, []);

  if (didMount) {
    // ... return client-only JSX ...
  }  else {
    // ... return initial JSX ...
  }
}
```

在应用加载时，用户会看到初始渲染输出。然后，在加载并完成水合后，Effect 会运行并将 `didMount` 设置为 `true`，触发重新渲染。这会切换至仅客户端的渲染输出。Effect 不在服务端运行，所以 `didMount` 在初始服务端渲染期间是 `false`。

谨慎使用此模式。请记住，网络连接缓慢的用户会看到初始内容相当长的时间（可能很多秒），因此不希望对组件外观做出突兀的改变。在许多情况下，可以通过 CSS 有条件地显示不同的内容，从而避免使用这种模式。

## 故障排查 {#troubleshooting}

### 组件挂载时我的 Effect 运行两次 {#my-effect-runs-twice-when-the-component-mounts}

在开发环境中开启 Strict Mode 时，React 会在实际的 setup 之前额外运行一次 setup 和 cleanup。

这是一项压力测试，用于验证 Effect 的逻辑是否正确实现。如果这导致了可见问题，则 cleanup 函数中缺少某些逻辑。cleanup 函数应该停止或撤销 setup 函数所做的一切。经验法则是，用户无法区分只调用 setup 一次（生产环境）和 setup → cleanup → setup 的序列（开发环境）。

了解更多有关[这如何帮助发现 bug](/zh-doc-react/learn/synchronizing-with-effects/#step-3-add-cleanup-if-needed)以及[如何修复逻辑](/zh-doc-react/learn/synchronizing-with-effects/#how-to-handle-the-effect-firing-twice-in-development)的信息。

### 每次重新渲染后我的 Effect 都会运行 {#my-effect-runs-after-every-re-render}

首先，检查是否忘记指定依赖项数组：

```js {3}
useEffect(() => {
  // ...
}); // 🚩 No dependency array: re-runs after every commit!
```

如果已经指定依赖项数组，但 Effect 仍然在循环中重新运行，这是因为至少有一个依赖项在每次重新渲染时都会不同。

可以通过手动将依赖项记录到控制台来调试这个问题：

```js {5}
  useEffect(() => {
    // ..
  }, [serverUrl, roomId]);

  console.log([serverUrl, roomId]);
```

随后可以右键单击控制台中来自不同重新渲染的数组，对两者分别选择“Store as a global variable”。假设第一个保存为 `temp1`，第二个保存为 `temp2`，可以使用浏览器控制台检查两个数组中各个依赖项是否相同：

```js
Object.is(temp1[0], temp2[0]); // Is the first dependency the same between the arrays?
Object.is(temp1[1], temp2[1]); // Is the second dependency the same between the arrays?
Object.is(temp1[2], temp2[2]); // ... and so on for every dependency ...
```

找到每次重新渲染时都不同的依赖项后，通常可以使用以下方式之一修复：

- [在 Effect 中根据上一个 state 更新 state](#updating-state-based-on-previous-state-from-an-effect)
- [移除不必要的对象依赖项](#removing-unnecessary-object-dependencies)
- [移除不必要的函数依赖项](#removing-unnecessary-function-dependencies)
- [在 Effect 中读取最新的 props 和 state](#reading-the-latest-props-and-state-from-an-effect)

作为最后的手段（如果这些方法都无效），可用 [`useMemo`](/zh-doc-react/reference/react/useMemo/#memoizing-a-dependency-of-another-hook) 或 [`useCallback`](/zh-doc-react/reference/react/useCallback/#preventing-an-effect-from-firing-too-often)（针对函数）包装其创建过程。

### 我的 Effect 在无限循环中不断重新运行 {#my-effect-keeps-re-running-in-an-infinite-cycle}

如果 Effect 在无限循环中运行，必须满足以下两点：

- Effect 正在更新某个 state。

- 该 state 导致重新渲染，从而使 Effect 的依赖项发生变化。

开始修复问题之前，先问自己 Effect 是否正在连接某个外部系统（例如 DOM、网络、第三方部件等）。为什么 Effect 需要设置 state？它是否与那个外部系统同步？还是在尝试用它管理应用的数据流？

如果没有外部系统，请考虑[完全移除 Effect](/zh-doc-react/learn/you-might-not-need-an-effect/) 是否会简化逻辑。

如果确实正在同步某个外部系统，请考虑为什么以及在何种条件下 Effect 应更新 state。是否有某些影响组件视觉输出的内容发生了变化？如果需要跟踪某些不用于渲染的数据，[ref](/zh-doc-react/reference/react/useRef/#referencing-a-value-with-a-ref)（不会触发重新渲染）也许更合适。验证 Effect 不会比必要情况更频繁地更新 state（并触发重新渲染）。

最后，如果 Effect 在正确的时机更新 state，但仍存在循环，那就是因为该 state 更新导致 Effect 的某个依赖项发生变化。[了解如何调试依赖项变化。](#my-effect-runs-after-every-re-render)

### 虽然组件没有卸载，我的 cleanup 逻辑仍运行 {#my-cleanup-logic-runs-even-though-my-component-didnt-unmount}

cleanup 函数不仅在卸载期间运行，还会在每次依赖项发生变化的重新渲染前运行。此外，在开发环境中，React 会[在组件挂载后立即额外运行一次 setup + cleanup](#my-effect-runs-twice-when-the-component-mounts)。

如果存在没有相应 setup 代码的 cleanup 代码，这通常是代码坏味道：

```js {2-5}
useEffect(() => {
  // 🔴 Avoid: Cleanup logic without corresponding setup logic
  return () => {
    doSomething();
  };
}, []);
```

cleanup 逻辑应该与 setup 逻辑“对称”，并停止或撤销 setup 所做的一切：

```js {2-3,5}
  useEffect(() => {
    const connection = createConnection(serverUrl, roomId);
    connection.connect();
    return () => {
      connection.disconnect();
    };
  }, [serverUrl, roomId]);
```

[了解 Effect 的生命周期与组件生命周期有何不同。](/zh-doc-react/learn/lifecycle-of-reactive-effects/#the-lifecycle-of-an-effect)

### 我的 Effect 执行视觉操作，而我在它运行前看到了闪烁 {#my-effect-does-something-visual-and-i-see-a-flicker-before-it-runs}

如果 Effect 必须阻止浏览器[绘制屏幕](/zh-doc-react/learn/render-and-commit/#epilogue-browser-paint)，请用 [`useLayoutEffect`](/zh-doc-react/reference/react/useLayoutEffect/) 替换 `useEffect`。请注意，**绝大多数 Effect 都不需要这样做。** 只有在必须在浏览器绘制前运行 Effect 时才需要这样做，例如，在用户看到 Tooltip 之前测量并定位它。
