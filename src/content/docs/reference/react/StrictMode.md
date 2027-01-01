---
title: "<StrictMode>"
slug: "reference/react/StrictMode"
original: "https://react.dev/reference/react/StrictMode"
sourceHash: "9e61f658282e0240ee426af34515a6d1747782e810fb5b974a60db6e07ff72ab"
---

<span id="react-strictmode-page"></span>

`<StrictMode>` 让你在开发阶段尽早发现组件中常见的错误。

```js
<StrictMode>
  <App />
</StrictMode>
```

## API 参考 {#reference}

### `<StrictMode>` {#strictmode}

使用 `StrictMode`，为其内部的组件树启用额外的开发环境行为和警告：

```js
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

const root = createRoot(document.getElementById('root'));
root.render(
  <StrictMode>
    <App />
  </StrictMode>
);
```

[参见下文更多示例。](#usage)

严格模式（Strict Mode）启用以下仅在开发环境中的行为：

- 组件会[额外重新渲染一次](#fixing-bugs-found-by-double-rendering-in-development)，以发现不纯渲染导致的错误。
- 组件会[额外重新运行一次 Effect](#fixing-bugs-found-by-re-running-effects-in-development)，以发现缺少 Effect 清理逻辑导致的错误。
- 组件会[额外重新运行一次 ref 回调](#fixing-bugs-found-by-re-running-ref-callbacks-in-development)，以发现缺少 ref 清理逻辑导致的错误。
- 组件会被[检查是否使用了已弃用的 API](#fixing-deprecation-warnings-enabled-by-strict-mode)。

#### Props {#props}

`StrictMode` 不接受任何 props。

#### 注意事项 {#caveats}

- 在由 `<StrictMode>` 包裹的组件树内，无法选择退出严格模式。这让你确信 `<StrictMode>` 内的所有组件都会接受检查。如果同一产品的两个开发团队对这些检查是否有价值产生分歧，则需要达成共识，或者在树中向下移动 `<StrictMode>`。

## 用法 {#usage}

### 为整个应用启用严格模式 {#enabling-strict-mode-for-entire-app}

严格模式为 `<StrictMode>` 组件内部的整棵组件树启用额外的、仅在开发环境执行的检查。这些检查帮助你在开发过程的早期发现组件中的常见错误。

要为整个应用启用严格模式，请在渲染根组件时将它包裹在 `<StrictMode>` 中：

```js {6,8}
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

const root = createRoot(document.getElementById('root'));
root.render(
  <StrictMode>
    <App />
  </StrictMode>
);
```

建议将整个应用包裹在严格模式内，尤其是新创建的应用。如果使用的框架会替你调用 [`createRoot`](/zh-doc-react/reference/react-dom/client/createRoot/)，请查看框架文档，了解如何启用严格模式。

尽管严格模式的检查**仅在开发环境运行**，但能帮助你发现代码中已经存在、在生产环境中却很难稳定复现的错误。严格模式让你能在用户报告错误之前修复它们。

:::info[注意]
严格模式在开发环境启用以下检查：

- 组件会[额外重新渲染一次](#fixing-bugs-found-by-double-rendering-in-development)，以发现不纯渲染导致的错误。
- 组件会[额外重新运行一次 Effect](#fixing-bugs-found-by-re-running-effects-in-development)，以发现缺少 Effect 清理逻辑导致的错误。
- 组件会[额外重新运行一次 ref 回调](#fixing-bugs-found-by-re-running-ref-callbacks-in-development)，以发现缺少 ref 清理逻辑导致的错误。
- 组件会被[检查是否使用了已弃用的 API](#fixing-deprecation-warnings-enabled-by-strict-mode)。

**所有这些检查均仅用于开发环境，不影响生产构建。**
:::

### 为应用的一部分启用严格模式 {#enabling-strict-mode-for-a-part-of-the-app}

也可以对应用的任意一部分启用严格模式：

```js {7,12}
import { StrictMode } from 'react';

function App() {
  return (
    <>
      <Header />
      <StrictMode>
        <main>
          <Sidebar />
          <Content />
        </main>
      </StrictMode>
      <Footer />
    </>
  );
}
```

在本示例中，严格模式不会检查 `Header` 和 `Footer` 组件，但会检查 `Sidebar`、`Content` 以及它们内部的所有组件，无论嵌套多深。

:::info[注意]
只在应用的一部分启用严格模式时，React 只会启用生产环境中可能出现的行为。例如，如果应用的根部没有启用 `<StrictMode>`，就不会在初始挂载时[额外重新运行一次 Effect](#fixing-bugs-found-by-re-running-effects-in-development)，因为这会在父级 Effect 未重复触发的情况下导致子级 Effect 触发两次，而生产环境中不可能发生这种情况。
:::

### 修复开发环境双重渲染发现的错误 {#fixing-bugs-found-by-double-rendering-in-development}

[React 假定你编写的每个组件都是纯函数。](/zh-doc-react/learn/keeping-components-pure/) 这意味着你编写的 React 组件在输入（props、state 和 context）相同时，必须始终返回相同的 JSX。

违反这个规则的组件会表现出不可预测的行为，并引发错误。为了帮助你发现无意间编写的不纯代码，严格模式会在开发环境中将你的部分函数（仅限本应是纯函数的那些）**调用两次**。包括：

- 组件函数体（仅顶层逻辑，不包括事件处理器内部的代码）
- 传递给 [`useState`](/zh-doc-react/reference/react/useState/)、[`set` 函数](/zh-doc-react/reference/react/useState/#setstate)、[`useMemo`](/zh-doc-react/reference/react/useMemo/) 或 [`useReducer`](/zh-doc-react/reference/react/useReducer/) 的函数
- 某些类组件方法，例如 [`constructor`](/zh-doc-react/reference/react/Component/#constructor)、[`render`](/zh-doc-react/reference/react/Component/#render)、[`shouldComponentUpdate`](/zh-doc-react/reference/react/Component/#shouldcomponentupdate)（[参见完整列表](https://reactjs.org/docs/strict-mode.html#detecting-unexpected-side-effects)）

如果函数是纯函数，运行两次不会改变其行为，因为纯函数每次产生的结果都相同。但是，如果函数不是纯函数（例如它修改了接收的数据），运行两次通常就会明显表现出来（这正是它不纯的原因！）。这样有助于尽早发现并修复错误。

**以下示例展示严格模式的双重渲染如何帮助你尽早发现错误。**

这个 `StoryTray` 组件接收 `stories` 数组，并在末尾添加最后一个「Create Story」项目：

```js src/index.js
import { createRoot } from 'react-dom/client';
import './styles.css';

import App from './App';

const root = createRoot(document.getElementById("root"));
root.render(<App />);
```

```js src/App.js
import { useState } from 'react';
import StoryTray from './StoryTray.js';

let initialStories = [
  {id: 0, label: "Ankit's Story" },
  {id: 1, label: "Taylor's Story" },
];

export default function App() {
  let [stories, setStories] = useState(initialStories)
  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        textAlign: 'center',
      }}
    >
      <StoryTray stories={stories} />
    </div>
  );
}
```

```js src/StoryTray.js active
export default function StoryTray({ stories }) {
  const items = stories;
  items.push({ id: 'create', label: 'Create Story' });
  return (
    <ul>
      {items.map(story => (
        <li key={story.id}>
          {story.label}
        </li>
      ))}
    </ul>
  );
}
```

```css
ul {
  margin: 0;
  list-style-type: none;
  height: 100%;
  display: flex;
  flex-wrap: wrap;
  padding: 10px;
}

li {
  border: 1px solid #aaa;
  border-radius: 6px;
  float: left;
  margin: 5px;
  padding: 5px;
  width: 70px;
  height: 100px;
}
```

:::info[交互示例]
[在 React 官方原文章节中运行、编辑此示例](https://react.dev/reference/react/StrictMode#fixing-bugs-found-by-double-rendering-in-development)。
:::


以上代码存在错误，但容易被忽略，因为初始输出看起来是正确的。

如果 `StoryTray` 组件重新渲染多次，这个错误会更明显。例如，让鼠标悬停在 `StoryTray` 时，它以另一种背景色重新渲染：

```js src/index.js
import { createRoot } from 'react-dom/client';
import './styles.css';

import App from './App';

const root = createRoot(document.getElementById('root'));
root.render(<App />);
```

```js src/App.js
import { useState } from 'react';
import StoryTray from './StoryTray.js';

let initialStories = [
  {id: 0, label: "Ankit's Story" },
  {id: 1, label: "Taylor's Story" },
];

export default function App() {
  let [stories, setStories] = useState(initialStories)
  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        textAlign: 'center',
      }}
    >
      <StoryTray stories={stories} />
    </div>
  );
}
```

```js src/StoryTray.js active
import { useState } from 'react';

export default function StoryTray({ stories }) {
  const [isHover, setIsHover] = useState(false);
  const items = stories;
  items.push({ id: 'create', label: 'Create Story' });
  return (
    <ul
      onPointerEnter={() => setIsHover(true)}
      onPointerLeave={() => setIsHover(false)}
      style={{
        backgroundColor: isHover ? '#ddd' : '#fff'
      }}
    >
      {items.map(story => (
        <li key={story.id}>
          {story.label}
        </li>
      ))}
    </ul>
  );
}
```

```css
ul {
  margin: 0;
  list-style-type: none;
  height: 100%;
  display: flex;
  flex-wrap: wrap;
  padding: 10px;
}

li {
  border: 1px solid #aaa;
  border-radius: 6px;
  float: left;
  margin: 5px;
  padding: 5px;
  width: 70px;
  height: 100px;
}
```

:::info[交互示例]
[在 React 官方原文章节中运行、编辑此示例](https://react.dev/reference/react/StrictMode#fixing-bugs-found-by-double-rendering-in-development)。
:::


注意，每次鼠标悬停在 `StoryTray` 组件上，列表里都会再添加一个「Create Story」。代码原本只想在末尾添加一次，但 `StoryTray` 直接修改了来自 props 的 `stories` 数组。因此它每次渲染都会在同一个数组末尾再次添加「Create Story」。换句话说，`StoryTray` 不是纯函数，运行多次会产生不同的结果。

要修复此问题，可以创建数组的副本，修改副本而非原始数组：

```js {2}
export default function StoryTray({ stories }) {
  const items = stories.slice(); // Clone the array
  // ✅ Good: Pushing into a new array
  items.push({ id: 'create', label: 'Create Story' });
```

这将[使 `StoryTray` 成为纯函数](/zh-doc-react/learn/keeping-components-pure/)。每次被调用时，它只会修改数组的新副本，不影响任何外部对象或变量。这解决了错误，但必须让组件更频繁地重新渲染，才能显现其行为异常。

**在最初的示例中，错误并不明显。现在将最初的（有错误的）代码包裹在 `<StrictMode>` 中：**

```js src/index.js
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './styles.css';

import App from './App';

const root = createRoot(document.getElementById("root"));
root.render(
  <StrictMode>
    <App />
  </StrictMode>
);
```

```js src/App.js
import { useState } from 'react';
import StoryTray from './StoryTray.js';

let initialStories = [
  {id: 0, label: "Ankit's Story" },
  {id: 1, label: "Taylor's Story" },
];

export default function App() {
  let [stories, setStories] = useState(initialStories)
  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        textAlign: 'center',
      }}
    >
      <StoryTray stories={stories} />
    </div>
  );
}
```

```js src/StoryTray.js active
export default function StoryTray({ stories }) {
  const items = stories;
  items.push({ id: 'create', label: 'Create Story' });
  return (
    <ul>
      {items.map(story => (
        <li key={story.id}>
          {story.label}
        </li>
      ))}
    </ul>
  );
}
```

```css
ul {
  margin: 0;
  list-style-type: none;
  height: 100%;
  display: flex;
  flex-wrap: wrap;
  padding: 10px;
}

li {
  border: 1px solid #aaa;
  border-radius: 6px;
  float: left;
  margin: 5px;
  padding: 5px;
  width: 70px;
  height: 100px;
}
```

:::info[交互示例]
[在 React 官方原文章节中运行、编辑此示例](https://react.dev/reference/react/StrictMode#fixing-bugs-found-by-double-rendering-in-development)。
:::


**严格模式*总是*调用渲染函数两次，因此立即就能看到错误**（「Create Story」出现两次）。这样就能在开发过程中尽早注意到此类错误。在严格模式中修复组件渲染时，也会*同时*修复许多未来可能发生在生产环境中的错误，例如先前的悬停功能：

```js src/index.js
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './styles.css';

import App from './App';

const root = createRoot(document.getElementById('root'));
root.render(
  <StrictMode>
    <App />
  </StrictMode>
);
```

```js src/App.js
import { useState } from 'react';
import StoryTray from './StoryTray.js';

let initialStories = [
  {id: 0, label: "Ankit's Story" },
  {id: 1, label: "Taylor's Story" },
];

export default function App() {
  let [stories, setStories] = useState(initialStories)
  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        textAlign: 'center',
      }}
    >
      <StoryTray stories={stories} />
    </div>
  );
}
```

```js src/StoryTray.js active
import { useState } from 'react';

export default function StoryTray({ stories }) {
  const [isHover, setIsHover] = useState(false);
  const items = stories.slice(); // Clone the array
  items.push({ id: 'create', label: 'Create Story' });
  return (
    <ul
      onPointerEnter={() => setIsHover(true)}
      onPointerLeave={() => setIsHover(false)}
      style={{
        backgroundColor: isHover ? '#ddd' : '#fff'
      }}
    >
      {items.map(story => (
        <li key={story.id}>
          {story.label}
        </li>
      ))}
    </ul>
  );
}
```

```css
ul {
  margin: 0;
  list-style-type: none;
  height: 100%;
  display: flex;
  flex-wrap: wrap;
  padding: 10px;
}

li {
  border: 1px solid #aaa;
  border-radius: 6px;
  float: left;
  margin: 5px;
  padding: 5px;
  width: 70px;
  height: 100px;
}
```

:::info[交互示例]
[在 React 官方原文章节中运行、编辑此示例](https://react.dev/reference/react/StrictMode#fixing-bugs-found-by-double-rendering-in-development)。
:::


没有严格模式时，直到添加更多重新渲染才容易注意到错误。严格模式使同一个错误立刻显现，帮助你在将错误推给团队和用户之前发现它们。

[阅读更多关于保持组件纯净的内容。](/zh-doc-react/learn/keeping-components-pure/)

:::info[注意]
如果安装了 [React DevTools](/zh-doc-react/learn/react-developer-tools/)，第二次渲染调用期间的任何 `console.log` 都会以略暗的色彩显示。React DevTools 还提供设置（默认关闭），可以完全隐藏它们。
:::

### 修复开发环境重新运行 Effect 发现的错误 {#fixing-bugs-found-by-re-running-effects-in-development}

严格模式也能帮助发现 [Effect](/zh-doc-react/learn/synchronizing-with-effects/) 中的错误。

每个 Effect 都有一些设置（setup）代码，也可能包含清理（cleanup）代码。通常，React 会在组件*挂载*（添加到屏幕上）时调用 setup，在组件*卸载*（从屏幕移除）时调用 cleanup。如果依赖项自上次渲染以来发生变化，React 还会再次调用 cleanup 和 setup。

开启严格模式后，React 在开发环境中还会为每个 Effect **额外执行一次 setup + cleanup 周期**。这可能让你感到意外，但有助于揭示难以手动捕获的细微错误。

**以下示例展示严格模式通过重新运行 Effect 如何帮助你尽早发现错误。**

考虑这个将组件连接到聊天室的示例：

```js src/index.js
import { createRoot } from 'react-dom/client';
import './styles.css';

import App from './App';

const root = createRoot(document.getElementById("root"));
root.render(<App />);
```

```js
import { useEffect } from 'react';
import { createConnection } from './chat.js';

const serverUrl = 'https://localhost:1234';
const roomId = 'general';

export default function ChatRoom() {
  useEffect(() => {
    const connection = createConnection(serverUrl, roomId);
    connection.connect();
  }, []);
  return <h1>Welcome to the {roomId} room!</h1>;
}
```

```js src/chat.js
let connections = 0;

export function createConnection(serverUrl, roomId) {
  // A real implementation would actually connect to the server
  return {
    connect() {
      console.log('✅ Connecting to "' + roomId + '" room at ' + serverUrl + '...');
      connections++;
      console.log('Active connections: ' + connections);
    },
    disconnect() {
      console.log('❌ Disconnected from "' + roomId + '" room at ' + serverUrl);
      connections--;
      console.log('Active connections: ' + connections);
    }
  };
}
```

```css
input { display: block; margin-bottom: 20px; }
button { margin-left: 10px; }
```

:::info[交互示例]
[在 React 官方原文章节中运行、编辑此示例](https://react.dev/reference/react/StrictMode#fixing-bugs-found-by-re-running-effects-in-development)。
:::


此代码存在问题，但可能不会立即显现。

为了使问题更明显，添加一个功能。在下面的示例中，`roomId` 不再是硬编码的。用户可以从下拉列表选择要连接的 `roomId`。点击「Open chat」，然后逐个选择不同的聊天室。留意控制台中的活跃连接数：

```js src/index.js
import { createRoot } from 'react-dom/client';
import './styles.css';

import App from './App';

const root = createRoot(document.getElementById("root"));
root.render(<App />);
```

```js
import { useState, useEffect } from 'react';
import { createConnection } from './chat.js';

const serverUrl = 'https://localhost:1234';

function ChatRoom({ roomId }) {
  useEffect(() => {
    const connection = createConnection(serverUrl, roomId);
    connection.connect();
  }, [roomId]);

  return <h1>Welcome to the {roomId} room!</h1>;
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
let connections = 0;

export function createConnection(serverUrl, roomId) {
  // A real implementation would actually connect to the server
  return {
    connect() {
      console.log('✅ Connecting to "' + roomId + '" room at ' + serverUrl + '...');
      connections++;
      console.log('Active connections: ' + connections);
    },
    disconnect() {
      console.log('❌ Disconnected from "' + roomId + '" room at ' + serverUrl);
      connections--;
      console.log('Active connections: ' + connections);
    }
  };
}
```

```css
input { display: block; margin-bottom: 20px; }
button { margin-left: 10px; }
```

:::info[交互示例]
[在 React 官方原文章节中运行、编辑此示例](https://react.dev/reference/react/StrictMode#fixing-bugs-found-by-re-running-effects-in-development)。
:::


你会注意到，打开的连接数一直不断增长。在真实应用中，这会导致性能和网络问题。原因是[你的 Effect 缺少清理函数](/zh-doc-react/learn/synchronizing-with-effects/#step-3-add-cleanup-if-needed)：

```js {4}
  useEffect(() => {
    const connection = createConnection(serverUrl, roomId);
    connection.connect();
    return () => connection.disconnect();
  }, [roomId]);
```

现在 Effect 能自行「清理」，并销毁过时的连接，泄漏问题就解决了。但注意，直到添加了更多功能（下拉选择框），问题才变得明显。

**在最初的示例中，错误并不明显。现在将最初的（有错误的）代码包裹在 `<StrictMode>` 中：**

```js src/index.js
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './styles.css';

import App from './App';

const root = createRoot(document.getElementById("root"));
root.render(
  <StrictMode>
    <App />
  </StrictMode>
);
```

```js
import { useState, useEffect } from 'react';
import { createConnection } from './chat.js';

const serverUrl = 'https://localhost:1234';
const roomId = 'general';

export default function ChatRoom() {
  useEffect(() => {
    const connection = createConnection(serverUrl, roomId);
    connection.connect();
  }, []);
  return <h1>Welcome to the {roomId} room!</h1>;
}
```

```js src/chat.js
let connections = 0;

export function createConnection(serverUrl, roomId) {
  // A real implementation would actually connect to the server
  return {
    connect() {
      console.log('✅ Connecting to "' + roomId + '" room at ' + serverUrl + '...');
      connections++;
      console.log('Active connections: ' + connections);
    },
    disconnect() {
      console.log('❌ Disconnected from "' + roomId + '" room at ' + serverUrl);
      connections--;
      console.log('Active connections: ' + connections);
    }
  };
}
```

```css
input { display: block; margin-bottom: 20px; }
button { margin-left: 10px; }
```

:::info[交互示例]
[在 React 官方原文章节中运行、编辑此示例](https://react.dev/reference/react/StrictMode#fixing-bugs-found-by-re-running-effects-in-development)。
:::


**借助严格模式，你可以立即发现问题**（活跃连接数跳到 2）。严格模式会为每个 Effect 额外执行一次 setup + cleanup 周期。这个 Effect 没有清理逻辑，因此它创建了一个额外的连接，但没有销毁它。这提示你缺少清理函数。

严格模式让你在开发过程的早期注意到这些错误。当在严格模式中为 Effect 添加清理函数进行修复时，也会*同时*修复许多未来可能出现在生产环境中的错误，例如先前的下拉选择框：

```js src/index.js
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './styles.css';

import App from './App';

const root = createRoot(document.getElementById("root"));
root.render(
  <StrictMode>
    <App />
  </StrictMode>
);
```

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
let connections = 0;

export function createConnection(serverUrl, roomId) {
  // A real implementation would actually connect to the server
  return {
    connect() {
      console.log('✅ Connecting to "' + roomId + '" room at ' + serverUrl + '...');
      connections++;
      console.log('Active connections: ' + connections);
    },
    disconnect() {
      console.log('❌ Disconnected from "' + roomId + '" room at ' + serverUrl);
      connections--;
      console.log('Active connections: ' + connections);
    }
  };
}
```

```css
input { display: block; margin-bottom: 20px; }
button { margin-left: 10px; }
```

:::info[交互示例]
[在 React 官方原文章节中运行、编辑此示例](https://react.dev/reference/react/StrictMode#fixing-bugs-found-by-re-running-effects-in-development)。
:::


注意控制台中的活跃连接数不再不断增长。

没有严格模式时，很容易忽略 Effect 需要清理。严格模式在开发环境中对 Effect 执行的是 *setup → cleanup → setup*，而不是仅执行 *setup*，从而使缺失的清理逻辑更容易被发现。

[阅读更多实现 Effect 清理的内容。](/zh-doc-react/learn/synchronizing-with-effects/#how-to-handle-the-effect-firing-twice-in-development)

### 修复开发环境重新运行 ref 回调发现的错误 {#fixing-bugs-found-by-re-running-ref-callbacks-in-development}

严格模式也可以帮助发现 [ref 回调](/zh-doc-react/learn/manipulating-the-dom-with-refs/)中的错误。

每个回调 ref 都包含一些 setup 代码，还可能有 cleanup 代码。通常，当元素被*创建*（添加到 DOM 中）时，React 调用 setup；当元素被*移除*（从 DOM 中移除）时，调用 cleanup。

开启严格模式后，React 还会在开发环境中为每个回调 ref **额外执行一次 setup + cleanup 周期**。这可能让你感到意外，但有助于揭示难以手动发现的细微错误。

考虑下面这个允许选择某类动物、并滚动到其中一只的示例。注意从「Cats」切换到「Dogs」时，控制台日志显示列表中的动物数量不断增长，而且「Scroll to」按钮失效了：

```js src/index.js
import { createRoot } from 'react-dom/client';
import './styles.css';

import App from './App';

const root = createRoot(document.getElementById("root"));
// ❌ Not using StrictMode.
root.render(<App />);
```

```js src/App.js active
import { useRef, useState } from "react";

export default function CatFriends() {
  const itemsRef = useRef([]);
  const [catList, setCatList] = useState(setupCatList);
  const [cat, setCat] = useState('neo');

  function scrollToCat(index) {
    const list = itemsRef.current;
    const {node} = list[index];
    node.scrollIntoView({
      behavior: "smooth",
      block: "nearest",
      inline: "center",
    });
  }

  const cats = catList.filter(c => c.type === cat)

  return (
    <>
      <nav>
        <button onClick={() => setCat('neo')}>Neo</button>
        <button onClick={() => setCat('millie')}>Millie</button>
      </nav>
      <hr />
      <nav>
        <span>Scroll to:</span>{cats.map((cat, index) => (
          <button key={cat.src} onClick={() => scrollToCat(index)}>
            {index}
          </button>
        ))}
      </nav>
      <div>
        <ul>
          {cats.map((cat) => (
            <li
              key={cat.src}
              ref={(node) => {
                const list = itemsRef.current;
                const item = {cat: cat, node};
                list.push(item);
                console.log(`✅ Adding cat to the map. Total cats: ${list.length}`);
                if (list.length > 10) {
                  console.log('❌ Too many cats in the list!');
                }
                return () => {
                  // 🚩 No cleanup, this is a bug!
                }
              }}
            >
              <img src={cat.src} />
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}

function setupCatList() {
  const catList = [];
  for (let i = 0; i < 10; i++) {
    catList.push({type: 'neo', src: "https://placecats.com/neo/320/240?" + i});
  }
  for (let i = 0; i < 10; i++) {
    catList.push({type: 'millie', src: "https://placecats.com/millie/320/240?" + i});
  }

  return catList;
}

```

```css
div {
  width: 100%;
  overflow: hidden;
}

nav {
  text-align: center;
}

button {
  margin: .25rem;
}

ul,
li {
  list-style: none;
  white-space: nowrap;
}

li {
  display: inline;
  padding: 0.5rem;
}
```

:::info[交互示例]
[在 React 官方原文章节中运行、编辑此示例](https://react.dev/reference/react/StrictMode#fixing-bugs-found-by-re-running-ref-callbacks-in-development)。
:::


**这是生产环境中的错误！** 由于 ref 回调未在清理时从列表中移除动物，因此动物列表不断增长。这是一个内存泄漏问题，会在真实应用中导致性能问题，也会破坏应用的正常行为。

问题在于 ref 回调没有自行清理：

```js {6-8}
<li
  ref={node => {
    const list = itemsRef.current;
    const item = {animal, node};
    list.push(item);
    return () => {
      // 🚩 No cleanup, this is a bug!
    }
  }}
</li>
```

现在将最初的（有错误的）代码包裹在 `<StrictMode>` 中：

```js src/index.js
import { createRoot } from 'react-dom/client';
import {StrictMode} from 'react';
import './styles.css';

import App from './App';

const root = createRoot(document.getElementById("root"));
// ✅ Using StrictMode.
root.render(
  <StrictMode>
    <App />
  </StrictMode>
);
```

```js src/App.js active
import { useRef, useState } from "react";

export default function CatFriends() {
  const itemsRef = useRef([]);
  const [catList, setCatList] = useState(setupCatList);
  const [cat, setCat] = useState('neo');

  function scrollToCat(index) {
    const list = itemsRef.current;
    const {node} = list[index];
    node.scrollIntoView({
      behavior: "smooth",
      block: "nearest",
      inline: "center",
    });
  }

  const cats = catList.filter(c => c.type === cat)

  return (
    <>
      <nav>
        <button onClick={() => setCat('neo')}>Neo</button>
        <button onClick={() => setCat('millie')}>Millie</button>
      </nav>
      <hr />
      <nav>
        <span>Scroll to:</span>{cats.map((cat, index) => (
          <button key={cat.src} onClick={() => scrollToCat(index)}>
            {index}
          </button>
        ))}
      </nav>
      <div>
        <ul>
          {cats.map((cat) => (
            <li
              key={cat.src}
              ref={(node) => {
                const list = itemsRef.current;
                const item = {cat: cat, node};
                list.push(item);
                console.log(`✅ Adding cat to the map. Total cats: ${list.length}`);
                if (list.length > 10) {
                  console.log('❌ Too many cats in the list!');
                }
                return () => {
                  // 🚩 No cleanup, this is a bug!
                }
              }}
            >
              <img src={cat.src} />
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}

function setupCatList() {
  const catList = [];
  for (let i = 0; i < 10; i++) {
    catList.push({type: 'neo', src: "https://placecats.com/neo/320/240?" + i});
  }
  for (let i = 0; i < 10; i++) {
    catList.push({type: 'millie', src: "https://placecats.com/millie/320/240?" + i});
  }

  return catList;
}

```

```css
div {
  width: 100%;
  overflow: hidden;
}

nav {
  text-align: center;
}

button {
  margin: .25rem;
}

ul,
li {
  list-style: none;
  white-space: nowrap;
}

li {
  display: inline;
  padding: 0.5rem;
}
```

:::info[交互示例]
[在 React 官方原文章节中运行、编辑此示例](https://react.dev/reference/react/StrictMode#fixing-bugs-found-by-re-running-ref-callbacks-in-development)。
:::


**借助严格模式，你可以立即发现问题。** 严格模式会为每个回调 ref 额外执行一次 setup + cleanup 周期。这个回调 ref 没有清理逻辑，所以只添加 ref 而不移除它们。这提示你缺少清理函数。

严格模式让你及早发现 ref 回调中的错误。当在严格模式中为回调添加清理函数进行修复时，也会*同时*修复许多未来可能出现在生产环境中的错误，例如之前的「Scroll to」错误：

```js src/index.js
import { createRoot } from 'react-dom/client';
import {StrictMode} from 'react';
import './styles.css';

import App from './App';

const root = createRoot(document.getElementById("root"));
// ✅ Using StrictMode.
root.render(
  <StrictMode>
    <App />
  </StrictMode>
);
```

```js src/App.js active
import { useRef, useState } from "react";

export default function CatFriends() {
  const itemsRef = useRef([]);
  const [catList, setCatList] = useState(setupCatList);
  const [cat, setCat] = useState('neo');

  function scrollToCat(index) {
    const list = itemsRef.current;
    const {node} = list[index];
    node.scrollIntoView({
      behavior: "smooth",
      block: "nearest",
      inline: "center",
    });
  }

  const cats = catList.filter(c => c.type === cat)

  return (
    <>
      <nav>
        <button onClick={() => setCat('neo')}>Neo</button>
        <button onClick={() => setCat('millie')}>Millie</button>
      </nav>
      <hr />
      <nav>
        <span>Scroll to:</span>{cats.map((cat, index) => (
          <button key={cat.src} onClick={() => scrollToCat(index)}>
            {index}
          </button>
        ))}
      </nav>
      <div>
        <ul>
          {cats.map((cat) => (
            <li
              key={cat.src}
              ref={(node) => {
                const list = itemsRef.current;
                const item = {cat: cat, node};
                list.push(item);
                console.log(`✅ Adding cat to the map. Total cats: ${list.length}`);
                if (list.length > 10) {
                  console.log('❌ Too many cats in the list!');
                }
                return () => {
                  list.splice(list.indexOf(item), 1);
                  console.log(`❌ Removing cat from the map. Total cats: ${itemsRef.current.length}`);
                }
              }}
            >
              <img src={cat.src} />
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}

function setupCatList() {
  const catList = [];
  for (let i = 0; i < 10; i++) {
    catList.push({type: 'neo', src: "https://placecats.com/neo/320/240?" + i});
  }
  for (let i = 0; i < 10; i++) {
    catList.push({type: 'millie', src: "https://placecats.com/millie/320/240?" + i});
  }

  return catList;
}

```

```css
div {
  width: 100%;
  overflow: hidden;
}

nav {
  text-align: center;
}

button {
  margin: .25rem;
}

ul,
li {
  list-style: none;
  white-space: nowrap;
}

li {
  display: inline;
  padding: 0.5rem;
}
```

:::info[交互示例]
[在 React 官方原文章节中运行、编辑此示例](https://react.dev/reference/react/StrictMode#fixing-bugs-found-by-re-running-ref-callbacks-in-development)。
:::


现在，在严格模式的初始挂载期间，所有 ref 回调都会执行 setup、cleanup，然后再次 setup：

```
...
✅ Adding animal to the map. Total animals: 10
...
❌ Removing animal from the map. Total animals: 0
...
✅ Adding animal to the map. Total animals: 10
```

**这是预期行为。** 严格模式确认 ref 回调得到了正确清理，因此列表大小始终不会超过预期。修复后不再存在内存泄漏，且所有功能均正常工作。

没有严格模式时，很容易忽略错误，直到在应用中四处点击后才注意到功能已经损坏。严格模式使错误立即显现，而无须等到代码推向生产环境。

### 修复严格模式启用的弃用警告 {#fixing-deprecation-warnings-enabled-by-strict-mode}

如果 `<StrictMode>` 树内的任一组件使用了下列已弃用 API，React 会发出警告：

- 以 `UNSAFE_` 开头的类组件生命周期方法，例如 [`UNSAFE_componentWillMount`](/zh-doc-react/reference/react/Component/#unsafe_componentwillmount)。[参见替代方案。](https://reactjs.org/blog/2018/03/27/update-on-async-rendering.html#migrating-from-legacy-lifecycles)

这些 API 主要用于较旧的[类组件](/zh-doc-react/reference/react/Component/)，因此很少出现在现代应用中。
