---
title: "响应式 Effect 的生命周期"
slug: "learn/lifecycle-of-reactive-effects"
original: "https://react.dev/learn/lifecycle-of-reactive-effects"
sourceHash: "c176fd7a08fce6f9fdce2a271836fca03e4a4838f9e0926ffbf2eb3e6782e949"
---

Effect 与组件的生命周期并不相同。组件可能会挂载、更新或卸载。Effect 只会做两件事：开始同步某项内容，以及之后停止同步。如果你的 Effect 依赖于随时间改变的 props 和 state，这个周期可能会发生多次。React 提供了一条代码检查规则，用于检查你是否正确指定了 Effect 的依赖项。这样就能使 Effect 与最新的 props 和 state 保持同步。

:::info[你将学习]
- Effect 的生命周期与组件的有何不同
- 如何独立思考每一个 Effect
- Effect 什么时候需要重新同步，以及为什么
- Effect 的依赖项如何确定
- 一个值是响应式的意味着什么
- 空依赖项数组意味着什么
- React 如何使用代码检查工具验证依赖项的正确性
- 不认同代码检查工具的意见时该怎么办
:::

## Effect 的生命周期 {#the-lifecycle-of-an-effect}

每一个 React 组件都会经历相同的生命周期：

- 当组件被添加到屏幕上时，组件*挂载*。
- 组件收到新的 props 或 state 时，通常是响应交互而*更新*。
- 当组件从屏幕上移除时，组件*卸载*。

**这样思考组件是有益的，但*不适用于* Effect。** 相反，试着脱离组件的生命周期，独立思考其中每个 Effect。Effect 描述如何让[某个外部系统与当前 props 和 state 保持同步](/zh-doc-react/learn/synchronizing-with-effects/)。随着代码发生变化，同步需要发生的频率也会增加或降低。

为了阐明这一点，考虑下面这个将组件连接到聊天服务器的 Effect：

```js
const serverUrl = 'https://localhost:1234';

function ChatRoom({ roomId }) {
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

Effect 的函数体指定如何**开始同步**：

```js {2-3}
    // ...
    const connection = createConnection(serverUrl, roomId);
    connection.connect();
    return () => {
      connection.disconnect();
    };
    // ...
```

Effect 返回的清理函数指定如何**停止同步**：

```js {5}
    // ...
    const connection = createConnection(serverUrl, roomId);
    connection.connect();
    return () => {
      connection.disconnect();
    };
    // ...
```

按照直觉，你可能会认为 React 会在组件挂载时**开始同步**，并在组件卸载时**停止同步**。然而，事情并不止于此！有时，当组件保持挂载状态时，可能还需要**多次开始和停止同步**。

来看看*为何*需要这样做，*什么时候*会发生，以及你*怎样*控制此行为。

:::tip[注意]
有些 Effect 根本不会返回清理函数。[更多时候](/zh-doc-react/learn/synchronizing-with-effects/#how-to-handle-the-effect-firing-twice-in-development)，你都应该返回一个清理函数。如果没有返回，React 的行为就好像返回了一个空的清理函数。
:::

### 为什么可能需要多次同步 {#why-synchronization-may-need-to-happen-more-than-once}

想象此 `ChatRoom` 组件接收一个由用户在下拉列表中选择的 `roomId` prop。假设用户最初选择 `"general"` 聊天室作为 `roomId`。你的应用显示 `"general"` 聊天室：

```js {3}
const serverUrl = 'https://localhost:1234';

function ChatRoom({ roomId /* "general" */ }) {
  // ...
  return <h1>Welcome to the {roomId} room!</h1>;
}
```

UI 显示之后，React 会运行 Effect 来**开始同步**。它会连接到 `"general"` 聊天室：

```js {3,4}
function ChatRoom({ roomId /* "general" */ }) {
  useEffect(() => {
    const connection = createConnection(serverUrl, roomId); // Connects to the "general" room
    connection.connect();
    return () => {
      connection.disconnect(); // Disconnects from the "general" room
    };
  }, [roomId]);
  // ...
```

目前一切正常。

之后，用户在下拉列表中选择不同的聊天室（例如 `"travel"`）。首先，React 将更新 UI：

```js {1}
function ChatRoom({ roomId /* "travel" */ }) {
  // ...
  return <h1>Welcome to the {roomId} room!</h1>;
}
```

思考接下来应该发生什么。用户在 UI 中看到的选中聊天室是 `"travel"`。不过，上次运行的 Effect 仍旧连接着 `"general"` 聊天室。**`roomId` prop 已经改变，因此 Effect 之前执行的操作（连接到 `"general"` 聊天室）与 UI 已经不匹配。**

此时，你希望 React 执行两件事：

1. 停止与旧的 `roomId` 同步（断开与 `"general"` 聊天室的连接）。
2. 开始与新的 `roomId` 同步（连接到 `"travel"` 聊天室）。

**幸运的是，你已经教会了 React 这两种操作的实现方式！** Effect 的函数体指定了如何开始同步，而你的清理函数指定如何停止同步。现在 React 只需要以正确的顺序及正确的 props 和 state 调用两者。来看看具体是怎么发生的。

### React 如何重新同步 Effect {#how-react-re-synchronizes-your-effect}

回顾一下，你的 `ChatRoom` 组件已经收到 `roomId` prop 的新值。之前是 `"general"`，现在是 `"travel"`。React 需要重新同步这个 Effect，从而连接到另一个聊天室。

为了**停止同步**，React 会调用 Effect 在连接到 `"general"` 聊天室后返回的清理函数。因为当时 `roomId` 是 `"general"`，所以清理函数将断开与 `"general"` 聊天室的连接：

```js {6}
function ChatRoom({ roomId /* "general" */ }) {
  useEffect(() => {
    const connection = createConnection(serverUrl, roomId); // Connects to the "general" room
    connection.connect();
    return () => {
      connection.disconnect(); // Disconnects from the "general" room
    };
    // ...
```

然后，React 会运行这次渲染中提供的 Effect。这一次，`roomId` 是 `"travel"`，所以它将**开始与 `"travel"` 聊天室同步**（直到最终调用此次 Effect 的清理函数）：

```js {3,4}
function ChatRoom({ roomId /* "travel" */ }) {
  useEffect(() => {
    const connection = createConnection(serverUrl, roomId); // Connects to the "travel" room
    connection.connect();
    // ...
```

得益于此，你现在连接的聊天室正是用户在 UI 中所选择的聊天室。避免了一场灾难！

每当组件使用不同的 `roomId` 重新渲染之后，Effect 都会重新同步。例如，假设用户将 `roomId` 的值从 `"travel"` 改为 `"music"`。React 将再次通过调用清理函数来**停止同步** Effect（这会断开与 `"travel"` 聊天室的连接）。然后，再次以新的 `roomId` prop 运行 Effect 的函数体，从而重新**开始同步**（连接到 `"music"` 聊天室）。

最后，当用户进入另一个界面时，`ChatRoom` 组件卸载。现在完全不需要保持连接了。React 会最后一次**停止同步** Effect，并断开与 `"music"` 聊天室的连接。

### 从 Effect 的视角思考 {#thinking-from-the-effects-perspective}

从 `ChatRoom` 组件的角度回顾一遍所有发生的事情：

1. `ChatRoom` 挂载，`roomId` 设为 `"general"`。
2. `ChatRoom` 更新，`roomId` 设为 `"travel"`。
3. `ChatRoom` 更新，`roomId` 设为 `"music"`。
4. `ChatRoom` 卸载。

在组件生命周期中上述各个时间点，你的 Effect 会做不同的事情：

1. Effect 连接到 `"general"` 聊天室。
2. Effect 断开与 `"general"` 聊天室的连接，并连接到 `"travel"` 聊天室。
3. Effect 断开与 `"travel"` 聊天室的连接，并连接到 `"music"` 聊天室。
4. Effect 断开与 `"music"` 聊天室的连接。

现在，从 Effect 自身的角度思考发生了什么：

```js
  useEffect(() => {
    // Your Effect connected to the room specified with roomId...
    const connection = createConnection(serverUrl, roomId);
    connection.connect();
    return () => {
      // ...until it disconnected
      connection.disconnect();
    };
  }, [roomId]);
```

这段代码的结构可能启发你将发生的事情视为一系列互不重叠的时间段：

1. Effect 连接到 `"general"` 聊天室（直到断开连接）。
2. Effect 连接到 `"travel"` 聊天室（直到断开连接）。
3. Effect 连接到 `"music"` 聊天室（直到断开连接）。

之前，你是在从组件的角度思考问题。当从组件的视角观察时，容易把 Effect 想成在特定时机（如“渲染之后”或“卸载之前”）触发的“回调”或“生命周期事件”。这种思维方式会很快变得复杂，最好避免采用这种方式。

**相反，请始终一次专注于单个开始/停止的周期。组件正在挂载、更新还是卸载并不重要。你只需要描述如何开始同步，以及怎样停止同步。如果这两件事做得好，无论需要开始和停止多少次，Effect 都能正常工作。**

这可能会让你想起，编写生成 JSX 的渲染逻辑时，你同样不需要考虑组件正在挂载还是更新。只需要描述屏幕上应该有什么，React 会[处理其余部分](/zh-doc-react/learn/reacting-to-input-with-state/)。

### React 如何验证 Effect 能够重新同步 {#how-react-verifies-that-your-effect-can-re-synchronize}

下面是一个可以试用的实时示例。按下“Open chat”来挂载 `ChatRoom` 组件：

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

:::info[交互示例]
[前往 React 官方文档运行示例 ↗](https://react.dev/learn/lifecycle-of-reactive-effects#how-react-verifies-that-your-effect-can-re-synchronize)
:::

注意，初次挂载组件时，会看到三条日志：

1. `✅ Connecting to "general" room at https://localhost:1234...`（*仅开发环境下*）
2. `❌ Disconnected from "general" room at https://localhost:1234.`（*仅开发环境下*）
3. `✅ Connecting to "general" room at https://localhost:1234...`

前两条日志仅在开发环境下出现。在开发环境中，React 始终会重新挂载每个组件一次。

**在开发环境下，React 通过强制 Effect 立即重新同步，来验证 Effect 能够重新同步。** 这可能会让你想起为了检查门锁是否正常，而额外多开关一次门。React 在开发环境中多开始和停止一次你的 Effect，以检查[清理操作是否实现得当](/zh-doc-react/learn/synchronizing-with-effects/#how-to-handle-the-effect-firing-twice-in-development)。

在实践中，Effect 重新同步最主要的原因是它使用的某些数据发生了变化。在上面的沙盒中，更改选中的聊天室。注意，当 `roomId` 改变时，Effect 会重新同步。

不过，也存在一些不太常见的情况下需要重新同步。例如，尝试在上面的沙盒中打开聊天窗口时编辑 `serverUrl`。注意 Effect 如何响应你对代码的修改而重新同步。未来，React 可能会增加更多依赖于重新同步的功能。

### React 如何知道需要重新同步 Effect {#how-react-knows-that-it-needs-to-re-synchronize-the-effect}

你可能会想，React 是如何知道在 `roomId` 改变之后，需要让 Effect 重新同步的呢？这是因为*你告诉了 React*，将 `roomId` 包含在[依赖项列表](/zh-doc-react/learn/synchronizing-with-effects/#step-2-specify-the-effect-dependencies)中，说明 Effect 的代码依赖于它：

```js {1,3,8}
function ChatRoom({ roomId }) { // The roomId prop may change over time
  useEffect(() => {
    const connection = createConnection(serverUrl, roomId); // This Effect reads roomId
    connection.connect();
    return () => {
      connection.disconnect();
    };
  }, [roomId]); // So you tell React that this Effect "depends on" roomId
  // ...
```

工作原理如下：

1. 你知道 `roomId` 是一个 prop，也就是说，它可以随时间发生变化。
2. 你知道 Effect 读取了 `roomId`（所以其逻辑依赖一个之后可能会改变的值）。
3. 因此你将它指定为 Effect 的依赖项（使得 `roomId` 变化时，Effect 可以重新同步）。

每当组件重新渲染之后，React 都会查看你传入的依赖项数组。如果数组中的任意值与上一次渲染时传入同一位置的值不同，React 就会重新同步 Effect。

例如，如果在初次渲染期间传入的是 `["general"]`，之后下次渲染期间传入的是 `["travel"]`，React 就会比较 `"general"` 和 `"travel"`。这两个值不同（使用 [`Object.is`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/is) 比较），所以 React 将重新同步 Effect。另一方面，如果组件重新渲染但 `roomId` 没有改变，Effect 就会保持和同一个聊天室的连接。

### 每个 Effect 代表一个单独的同步过程 {#each-effect-represents-a-separate-synchronization-process}

不要仅仅因为某段无关逻辑需要和已编写的 Effect 同时运行，就将该逻辑添加到 Effect 中。例如，假设你希望用户访问聊天室时发送一个分析事件。已经有一个依赖 `roomId` 的 Effect，于是你可能会很想把分析调用加在那里：

```js {3}
function ChatRoom({ roomId }) {
  useEffect(() => {
    logVisit(roomId);
    const connection = createConnection(serverUrl, roomId);
    connection.connect();
    return () => {
      connection.disconnect();
    };
  }, [roomId]);
  // ...
}
```

不过，想象之后你给这个 Effect 添加了另一个需要重新建立连接的依赖项。如果 Effect 重新同步，它也会为同一个聊天室调用 `logVisit(roomId)`，而这是你不希望发生的。记录访问与建立连接**是两个独立的过程**。应该将它们编写为两个独立的 Effect：

```js {2-4}
function ChatRoom({ roomId }) {
  useEffect(() => {
    logVisit(roomId);
  }, [roomId]);

  useEffect(() => {
    const connection = createConnection(serverUrl, roomId);
    // ...
  }, [roomId]);
  // ...
}
```

**代码中的每个 Effect 都应该代表一个单独且独立的同步过程。**

在上述示例中，删除其中一个 Effect 不会破坏另一个 Effect 的逻辑。这很好地说明了它们在同步不同的事物，所以将其拆分是合理的。另一方面，如果把一段连贯的逻辑拆成多个 Effect，代码看起来可能“更整洁”，但会[更难维护](/zh-doc-react/learn/you-might-not-need-an-effect/#chains-of-computations)。因此，应考虑过程是否为同一个或相互独立，而不是代码看起来是否更加整洁。

## Effect 会对响应式值作出“响应” {#effects-react-to-reactive-values}

你的 Effect 读取两个变量（`serverUrl` 和 `roomId`），但只将 `roomId` 指定为依赖项：

```js {5,10}
const serverUrl = 'https://localhost:1234';

function ChatRoom({ roomId }) {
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

为什么不需要将 `serverUrl` 作为依赖项呢？

这是因为 `serverUrl` 永远不会因重新渲染而改变。无论组件因何原因重新渲染多少次，它总是相同的。既然 `serverUrl` 从不变化，将其指定为依赖项就没有意义。毕竟，只有当依赖项随时间改变时才会起作用！

另一方面，`roomId` 可能在重新渲染时有所不同。**props、state 及组件中声明的其他值都是*响应式的*，因为它们在渲染期间计算，并参与 React 的数据流。**

如果 `serverUrl` 是一个 state 变量，它就是响应式的。响应式值必须包含在依赖项中：

```js {2,5,10}
function ChatRoom({ roomId }) { // Props change over time
  const [serverUrl, setServerUrl] = useState('https://localhost:1234'); // State may change over time

  useEffect(() => {
    const connection = createConnection(serverUrl, roomId); // Your Effect reads props and state
    connection.connect();
    return () => {
      connection.disconnect();
    };
  }, [roomId, serverUrl]); // So you tell React that this Effect "depends on" on props and state
  // ...
}
```

将 `serverUrl` 作为依赖项，就可以确保 Effect 在其发生变化之后会重新同步。

试着在这个沙盒中更改选中的聊天室或者编辑服务器 URL：

```js
import { useState, useEffect } from 'react';
import { createConnection } from './chat.js';

function ChatRoom({ roomId }) {
  const [serverUrl, setServerUrl] = useState('https://localhost:1234');

  useEffect(() => {
    const connection = createConnection(serverUrl, roomId);
    connection.connect();
    return () => connection.disconnect();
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

:::info[交互示例]
[前往 React 官方文档运行示例 ↗](https://react.dev/learn/lifecycle-of-reactive-effects#effects-react-to-reactive-values)
:::

每当你更改 `roomId` 或 `serverUrl` 这类响应式值时，Effect 就会重新连接到聊天服务器。

### 带有空依赖项的 Effect 意味着什么 {#what-an-effect-with-empty-dependencies-means}

如果将 `serverUrl` 和 `roomId` 都移到组件之外，会发生什么？

```js {1,2}
const serverUrl = 'https://localhost:1234';
const roomId = 'general';

function ChatRoom() {
  useEffect(() => {
    const connection = createConnection(serverUrl, roomId);
    connection.connect();
    return () => {
      connection.disconnect();
    };
  }, []); // ✅ All dependencies declared
  // ...
}
```

此时，Effect 的代码未使用*任何*响应式值，因此它的依赖项可以为空（`[]`）。

从组件的视角思考，空的 `[]` 依赖项数组意味着此 Effect 仅在组件挂载时连接聊天室，且仅在组件卸载时断开连接。（请注意，React 仍会在开发环境中[使其额外重新同步一次](#how-react-verifies-that-your-effect-can-re-synchronize)，以对你的逻辑进行压力测试。）

```js
import { useState, useEffect } from 'react';
import { createConnection } from './chat.js';

const serverUrl = 'https://localhost:1234';
const roomId = 'general';

function ChatRoom() {
  useEffect(() => {
    const connection = createConnection(serverUrl, roomId);
    connection.connect();
    return () => connection.disconnect();
  }, []);
  return <h1>Welcome to the {roomId} room!</h1>;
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

```css
input { display: block; margin-bottom: 20px; }
button { margin-left: 10px; }
```

:::info[交互示例]
[前往 React 官方文档运行示例 ↗](https://react.dev/learn/lifecycle-of-reactive-effects#what-an-effect-with-empty-dependencies-means)
:::

不过，如果[从 Effect 的角度思考](#thinking-from-the-effects-perspective)，就完全不需要考虑挂载和卸载。重要的是，你已经指定了 Effect 怎样开始和停止同步。目前，它没有响应式依赖项。不过，如果之后希望让用户可以随时间更改 `roomId` 或 `serverUrl`（并使它们成为响应式值），Effect 代码也不用改变。只需要将它们添加到依赖项中。

### 组件函数体中声明的所有变量都是响应式的 {#all-variables-declared-in-the-component-body-are-reactive}

props 和 state 并不是唯一的响应式值。根据它们计算得到的值也是响应式的。如果 props 或 state 发生变化，组件会重新渲染，由它们计算得到的值也将发生变化。这就是为什么 Effect 使用的、来自组件函数体中的所有变量都应在 Effect 依赖项列表内。

假设用户可以在下拉列表中选择聊天服务器，同时也可以在设置中配置默认服务器。假设你已经将设置 state 放在一个 [context](/zh-doc-react/learn/scaling-up-with-reducer-and-context/) 中，所以你从 context 读取 `settings`。现在根据 props 中选中的服务器与默认服务器来计算 `serverUrl`：

```js {3,5,10}
function ChatRoom({ roomId, selectedServerUrl }) { // roomId is reactive
  const settings = useContext(SettingsContext); // settings is reactive
  const serverUrl = selectedServerUrl ?? settings.defaultServerUrl; // serverUrl is reactive
  useEffect(() => {
    const connection = createConnection(serverUrl, roomId); // Your Effect reads roomId and serverUrl
    connection.connect();
    return () => {
      connection.disconnect();
    };
  }, [roomId, serverUrl]); // So it needs to re-synchronize when either of them changes!
  // ...
}
```

在这个例子中，`serverUrl` 不是 prop 或 state 变量，而是你在渲染期间计算得到的一个普通变量。不过，它是在渲染期间计算的，所以可能因为重新渲染而改变。这就是它属于响应式值的原因。

**组件内部的所有值（包括 props、state 及组件函数体中的变量）都是响应式的。任意响应式值都可能在重新渲染时改变，因此需要将响应式值包含在 Effect 的依赖项中。**

换句话说，Effect 会对组件函数体中的所有值作出“响应”。

:::details[深入了解]
#### 全局值或可变值能成为依赖项吗？ {#can-global-or-mutable-values-be-dependencies}

可变值（包括全局变量）并不是响应式的。

**像 [`location.pathname`](https://developer.mozilla.org/en-US/docs/Web/API/Location/pathname) 这样的可变值不能作为依赖项。** 它是可变的，因此可能完全在 React 的渲染数据流之外随时发生变化。更改它不会触发组件重新渲染。因此，即使在依赖项中指定了它，React 也*不会知道*在它改变时需要重新同步 Effect。这同样违反了 React 的规则，因为在渲染期间读取可变数据（即计算依赖项时）会破坏[渲染的纯净性](/zh-doc-react/learn/keeping-components-pure/)。相反，你应使用 [`useSyncExternalStore`](/zh-doc-react/learn/you-might-not-need-an-effect/#subscribing-to-an-external-store) 来读取并订阅外部可变值。

**像 [`ref.current`](/zh-doc-react/reference/react/useRef/#reference) 这样的可变值，或者从中读取的东西，也无法成为依赖项。** `useRef` 返回的 ref 对象本身可以成为依赖项，但其 `current` 属性刻意设计成可变的。它让你可以[追踪某些内容而不触发重新渲染](/zh-doc-react/learn/referencing-values-with-refs/)。不过，由于更改它不会触发重新渲染，因此它并不是响应式值，React 在它变化时也不知道需要重新运行 Effect。

如本文下面将介绍的那样，代码检查工具会自动检查这些问题。
:::

### React 验证是否将每个响应式值都指定为依赖项 {#react-verifies-that-you-specified-every-reactive-value-as-a-dependency}

如果已经[为 React 配置代码检查工具](/zh-doc-react/learn/editor-setup/#linting)，它将检查 Effect 代码使用的每个响应式值是否都被声明为依赖项。例如，下面是一处代码检查错误，因为 `roomId` 和 `serverUrl` 均为响应式值：

```js
import { useState, useEffect } from 'react';
import { createConnection } from './chat.js';

function ChatRoom({ roomId }) { // roomId is reactive
  const [serverUrl, setServerUrl] = useState('https://localhost:1234'); // serverUrl is reactive

  useEffect(() => {
    const connection = createConnection(serverUrl, roomId);
    connection.connect();
    return () => connection.disconnect();
  }, []); // <-- Something's wrong here!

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

:::info[交互示例]
[前往 React 官方文档运行示例 ↗](https://react.dev/learn/lifecycle-of-reactive-effects#react-verifies-that-you-specified-every-reactive-value-as-a-dependency)
:::

这看起来可能像是 React 自身的错误，但实际上 React 是在指出你代码中的 bug。`roomId` 和 `serverUrl` 都可能随时间改变，但你忘记在它们改变时重新同步 Effect。即使用户在 UI 中选择了不同的值，你依然会连接到最初的 `roomId` 和 `serverUrl`。

要修复这个错误，请遵循代码检查工具的建议，将 `roomId` 和 `serverUrl` 指定为 Effect 的依赖项：

```js {9}
function ChatRoom({ roomId }) { // roomId is reactive
  const [serverUrl, setServerUrl] = useState('https://localhost:1234'); // serverUrl is reactive
  useEffect(() => {
    const connection = createConnection(serverUrl, roomId);
    connection.connect();
    return () => {
      connection.disconnect();
    };
  }, [serverUrl, roomId]); // ✅ All dependencies declared
  // ...
}
```

在上面的沙盒中试用此修复。确认代码检查错误已消失，并且聊天服务器在必要时能够重新连接。

:::tip[注意]
在某些情况下，尽管一个值在组件内部声明，但 React *知道*它永远不会改变。例如，`useState` 返回的 [`set` 函数](/zh-doc-react/reference/react/useState/#setstate)以及 [`useRef`](/zh-doc-react/reference/react/useRef/) 返回的 ref 对象都是*稳定的*——它们保证不会在重新渲染时改变。稳定值并不是响应式的，所以可以将它们从列表中省略。当然也允许包含它们：它们不会发生改变，因此无关紧要。
:::

### 不希望重新同步时该怎么办 {#what-to-do-when-you-dont-want-to-re-synchronize}

在前一个示例中，你通过将 `roomId` 和 `serverUrl` 列为依赖项修复了代码检查错误。

**不过，你也可以向代码检查工具“证明”这些值并不是响应式值，** 即它们*无法*因为重新渲染而改变。例如，如果 `serverUrl` 和 `roomId` 并不依赖于渲染，并且值总是一样，就可以将它们移到组件之外。现在便不需要把它们作为依赖项了：

```js {1,2,11}
const serverUrl = 'https://localhost:1234'; // serverUrl is not reactive
const roomId = 'general'; // roomId is not reactive

function ChatRoom() {
  useEffect(() => {
    const connection = createConnection(serverUrl, roomId);
    connection.connect();
    return () => {
      connection.disconnect();
    };
  }, []); // ✅ All dependencies declared
  // ...
}
```

你也可以把它们移到 *Effect 内部*。它们不在渲染期间计算，因此不是响应式的：

```js {3,4,10}
function ChatRoom() {
  useEffect(() => {
    const serverUrl = 'https://localhost:1234'; // serverUrl is not reactive
    const roomId = 'general'; // roomId is not reactive
    const connection = createConnection(serverUrl, roomId);
    connection.connect();
    return () => {
      connection.disconnect();
    };
  }, []); // ✅ All dependencies declared
  // ...
}
```

**Effect 是响应式代码块。** 当它们读取的值发生变化时，就会重新同步。与每次交互只运行一次的事件处理函数不同，Effect 会在每次需要同步时运行。

**你无法“选择”依赖项。** 依赖项必须包含你在 Effect 中读取的每一个[响应式值](#all-variables-declared-in-the-component-body-are-reactive)。代码检查工具会强制执行此规则。有时，这可能导致无限循环等问题，以及 Effect 重新同步过于频繁。不要通过屏蔽代码检查工具来解决这些问题！可以尝试以下做法：

- **检查 Effect 是否代表一个独立的同步过程。** 如果 Effect 没有同步任何事物，[它可能是不必要的](/zh-doc-react/learn/you-might-not-need-an-effect/)。如果它同步多个相互独立的事物，[就将其拆分](#each-effect-represents-a-separate-synchronization-process)。
- **如果想要读取 props 或 state 的最新值，但不希望“响应”它而使 Effect 重新同步，** 可以将 Effect 拆分成响应式部分（保留在 Effect 中）和非响应式部分（提取成一个称为 *Effect Event* 的东西）。[了解如何将事件与 Effect 分离](/zh-doc-react/learn/separating-events-from-effects/)。
- **避免依赖对象和函数。** 如果在渲染期间创建对象或函数，然后在 Effect 中读取它们，那么它们每次渲染时都不同。这会导致你的 Effect 每次都重新同步。[了解更多关于移除 Effect 不必要依赖项的内容](/zh-doc-react/learn/removing-effect-dependencies/)。

:::warning[易错点]
代码检查工具是你的朋友，但它的能力有限。它只知道依赖项何时是*错误的*，却不知道每种情况的*最佳*解决办法。如果代码检查工具建议增加一个依赖项，但添加之后导致循环，并不意味着应该忽略它。你需要更改 Effect 内部（或外部）的代码，让该值不再是响应式的，因而不*需要*成为依赖项。

如果你已经有一个代码库，里面可能存在像下面这样屏蔽代码检查工具的 Effect：

```js {3-4}
useEffect(() => {
  // ...
  // 🔴 Avoid suppressing the linter like this:
  // eslint-ignore-next-line react-hooks/exhaustive-deps
}, []);
```

在下面[几](/zh-doc-react/learn/separating-events-from-effects/)[篇](/zh-doc-react/learn/removing-effect-dependencies/)中，你将学习如何在不破坏规则的情况下修复这样的代码。这总是值得修复的！
:::

:::tip[回顾]
- 组件可以挂载、更新和卸载。
- 每个 Effect 都有一个独立于其所在组件的生命周期。
- 每个 Effect 都描述一个单独的可以*开始*和*停止*的同步过程。
- 编写和阅读 Effect 时，应从每个独立 Effect 的视角（如何开始和停止同步）思考，而不是从组件的视角（如何挂载、更新或卸载）思考。
- 组件函数体中声明的值都是“响应式的”。
- 因为响应式值会随时间改变，所以响应式值的变化应该让 Effect 重新同步。
- 代码检查工具会验证 Effect 内使用的所有响应式值是否都被指定为依赖项。
- 代码检查工具标记出的错误都是真实存在的。总有一种修复代码的方法可以不违反规则。
:::

### 挑战

#### 修复每次按键都重新连接的问题 {#fix-reconnecting-on-every-keystroke}

此示例中的 `ChatRoom` 组件挂载时连接聊天室，卸载时断开连接，选择不同的聊天室时重新连接。这样的行为是正确的，因此需要保持正常运行。

不过有一个问题。每当你在底部消息输入框中输入时，`ChatRoom` *还*会重新连接聊天室。（清空控制台并在输入框中键入文字，即可看到这个问题。）修复这个问题，使它不再发生。

:::tip[提示]
可能需要为 Effect 添加依赖项数组。那么里面应有哪些依赖项呢？
:::

```js
import { useState, useEffect } from 'react';
import { createConnection } from './chat.js';

const serverUrl = 'https://localhost:1234';

function ChatRoom({ roomId }) {
  const [message, setMessage] = useState('');

  useEffect(() => {
    const connection = createConnection(serverUrl, roomId);
    connection.connect();
    return () => connection.disconnect();
  });

  return (
    <>
      <h1>Welcome to the {roomId} room!</h1>
      <input
        value={message}
        onChange={e => setMessage(e.target.value)}
      />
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

:::info[交互示例]
[前往 React 官方文档进行挑战 ↗](https://react.dev/learn/lifecycle-of-reactive-effects#fix-reconnecting-on-every-keystroke)
:::

:::details[参考答案]
此 Effect 完全没有依赖项数组，因此每次重新渲染之后都会重新同步。首先，添加一个依赖项数组。然后确保 Effect 使用的每一个响应式值都被指定在数组中。例如，`roomId` 是响应式的（因为是 prop），所以它应当包含在数组中。这样能确保用户选择不同聊天室时，聊天连接可以重新建立。另一方面，`serverUrl` 在组件外定义，因此不需要在数组中。

```js
import { useState, useEffect } from 'react';
import { createConnection } from './chat.js';

const serverUrl = 'https://localhost:1234';

function ChatRoom({ roomId }) {
  const [message, setMessage] = useState('');

  useEffect(() => {
    const connection = createConnection(serverUrl, roomId);
    connection.connect();
    return () => connection.disconnect();
  }, [roomId]);

  return (
    <>
      <h1>Welcome to the {roomId} room!</h1>
      <input
        value={message}
        onChange={e => setMessage(e.target.value)}
      />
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

[前往 React 官方文档运行参考答案 ↗](https://react.dev/learn/lifecycle-of-reactive-effects#fix-reconnecting-on-every-keystroke)
:::

#### 打开和关闭同步 {#switch-synchronization-on-and-off}

在本例中，一个 Effect 订阅 window 的 [`pointermove`](https://developer.mozilla.org/en-US/docs/Web/API/Element/pointermove_event) 事件，以移动屏幕上的粉色圆点。试着将指针悬停并移动到预览区域内（如果使用移动设备，则触摸屏幕），观察粉色圆点如何跟随你的移动。

其中还有一个复选框。勾选复选框会切换 `canMove` state 变量，但代码中并没有在任何地方使用此 state 变量。任务是修改代码，使 `canMove` 为 `false`（复选框被取消勾选）时圆点停止移动。重新勾选复选框后（并将 `canMove` 设置为 `true`），圆点应该再次跟随移动。换句话说，圆点是否能够移动，应当与复选框是否勾选保持同步。

:::tip[提示]
你不能有条件地声明 Effect。不过，Effect 内部的代码可以使用条件！
:::

```js
import { useState, useEffect } from 'react';

export default function App() {
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [canMove, setCanMove] = useState(true);

  useEffect(() => {
    function handleMove(e) {
      setPosition({ x: e.clientX, y: e.clientY });
    }
    window.addEventListener('pointermove', handleMove);
    return () => window.removeEventListener('pointermove', handleMove);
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
[前往 React 官方文档进行挑战 ↗](https://react.dev/learn/lifecycle-of-reactive-effects#switch-synchronization-on-and-off)
:::

:::details[参考答案]
一种解决办法是将 `setPosition` 调用包入 `if (canMove) { ... }` 条件：

```js
import { useState, useEffect } from 'react';

export default function App() {
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [canMove, setCanMove] = useState(true);

  useEffect(() => {
    function handleMove(e) {
      if (canMove) {
        setPosition({ x: e.clientX, y: e.clientY });
      }
    }
    window.addEventListener('pointermove', handleMove);
    return () => window.removeEventListener('pointermove', handleMove);
  }, [canMove]);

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

[前往 React 官方文档运行参考答案 ↗](https://react.dev/learn/lifecycle-of-reactive-effects#switch-synchronization-on-and-off)

或者，你也可以将*事件订阅*逻辑包在 `if (canMove) { ... }` 条件中：

```js
import { useState, useEffect } from 'react';

export default function App() {
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [canMove, setCanMove] = useState(true);

  useEffect(() => {
    function handleMove(e) {
      setPosition({ x: e.clientX, y: e.clientY });
    }
    if (canMove) {
      window.addEventListener('pointermove', handleMove);
      return () => window.removeEventListener('pointermove', handleMove);
    }
  }, [canMove]);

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

[前往 React 官方文档运行第二种参考答案 ↗](https://react.dev/learn/lifecycle-of-reactive-effects#switch-synchronization-on-and-off)

这两种情况下，`canMove` 都是你在 Effect 内读取的响应式变量。因此它必须被指定在 Effect 的依赖项列表中。这确保 Effect 在其值每次改变之后都会重新同步。
:::

#### 调查值过时的错误 {#investigate-a-stale-value-bug}

此示例中，复选框开启时，粉色圆点应该移动，复选框关闭时则应该停止移动。相关逻辑已经实现：`handleMove` 事件处理函数会检查 `canMove` state 变量。

然而，不知为何，`handleMove` 内的 `canMove` state 变量似乎是“过时的”：即使取消勾选复选框，它也始终为 `true`。这怎么可能呢？找出代码中的错误，并予以修复。

:::tip[提示]
如果发现代码检查规则被屏蔽了，就移除这个屏蔽！那里通常就是错误所在之处。
:::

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
[前往 React 官方文档进行挑战 ↗](https://react.dev/learn/lifecycle-of-reactive-effects#investigate-a-stale-value-bug)
:::

:::details[参考答案]
原始代码的问题是屏蔽了依赖项检查规则。如果移除屏蔽，会看到 Effect 依赖 `handleMove` 函数。这是有道理的：`handleMove` 声明在组件函数体中，这就使它成为响应式值。每个响应式值都必须被指定为依赖项，否则可能随着时间而变得过时！

原始代码的作者向 React “撒谎”，声称 Effect 不依赖（`[]`）任何响应式值。因此，在 `canMove`（以及随之变化的 `handleMove`）变化之后，React 没有重新同步 Effect。由于 React 没有重新同步 Effect，作为监听函数绑定的 `handleMove` 是在初次渲染期间创建的函数。初次渲染时，`canMove` 为 `true`，这就是为什么初次渲染产生的 `handleMove` 始终只能看到那个值。

**如果从不屏蔽代码检查工具，就永远不会看到值过时的问题。** 有几种不同的方式可以解决此错误，但总是应该首先移除代码检查规则的屏蔽，然后修改代码以修复代码检查错误。

可以将 Effect 的依赖项改成 `[handleMove]`，但因为它是每次渲染期间都会重新定义的函数，干脆完全移除依赖项数组也可以。这样 Effect *就会*在每次重新渲染之后重新同步：

```js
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
  });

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

[前往 React 官方文档运行参考答案 ↗](https://react.dev/learn/lifecycle-of-reactive-effects#investigate-a-stale-value-bug)

这种解决方案能够工作，但并不理想。如果将 `console.log('Resubscribing')` 放入 Effect 中，会注意到每次重新渲染之后都会重新订阅。重新订阅很快，但仍然希望可以避免如此频繁地执行它。

更好的修复方式，是把 `handleMove` 函数移到 *Effect 内部*。这样 `handleMove` 就不再是响应式值，因此 Effect 不会依赖一个函数。相反，它需要依赖于现在从 Effect 内读取的 `canMove`。这符合你想要的行为，因为此时 Effect 将与 `canMove` 的值保持同步：

```js
import { useState, useEffect } from 'react';

export default function App() {
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [canMove, setCanMove] = useState(true);

  useEffect(() => {
    function handleMove(e) {
      if (canMove) {
        setPosition({ x: e.clientX, y: e.clientY });
      }
    }

    window.addEventListener('pointermove', handleMove);
    return () => window.removeEventListener('pointermove', handleMove);
  }, [canMove]);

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

[前往 React 官方文档运行第二种参考答案 ↗](https://react.dev/learn/lifecycle-of-reactive-effects#investigate-a-stale-value-bug)

尝试在 Effect 函数体内添加 `console.log('Resubscribing')`，注意此时只有在切换复选框（`canMove` 改变）或者编辑代码时才会重新订阅。这比此前每次都重新订阅的做法更好。

你将在[将事件与 Effect 分离](/zh-doc-react/learn/separating-events-from-effects/)中学到一种更通用的方法来解决这类问题。
:::

#### 修复连接切换问题 {#fix-a-connection-switch}

此示例中，`chat.js` 的聊天服务暴露了两个不同的 API：`createEncryptedConnection` 和 `createUnencryptedConnection`。根 `App` 组件允许用户选择是否使用加密，然后将相应的 API 方法作为 `createConnection` prop 传给子组件 `ChatRoom`。

注意，最初的控制台日志显示连接没有加密。尝试勾选复选框：什么都不会发生。然而，如果之后更改选中的聊天室，聊天服务器就会重新连接，*并且*启用加密（可以在控制台消息中看到）。这是一个错误。修复它，让切换复选框*也*能导致聊天服务器重新连接。

:::tip[提示]
屏蔽代码检查工具总是值得怀疑的。这会不会就是错误所在？
:::

```js src/App.js
import { useState } from 'react';
import ChatRoom from './ChatRoom.js';
import {
  createEncryptedConnection,
  createUnencryptedConnection,
} from './chat.js';

export default function App() {
  const [roomId, setRoomId] = useState('general');
  const [isEncrypted, setIsEncrypted] = useState(false);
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
          checked={isEncrypted}
          onChange={e => setIsEncrypted(e.target.checked)}
        />
        Enable encryption
      </label>
      <hr />
      <ChatRoom
        roomId={roomId}
        createConnection={isEncrypted ?
          createEncryptedConnection :
          createUnencryptedConnection
        }
      />
    </>
  );
}
```

```js {expectedErrors: {'react-compiler': [8]}} src/ChatRoom.js active
import { useEffect } from 'react';

export default function ChatRoom({ roomId, createConnection }) {
  useEffect(() => {
    const connection = createConnection(roomId);
    connection.connect();
    return () => connection.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roomId]);

  return <h1>Welcome to the {roomId} room!</h1>;
}
```

```js src/chat.js
export function createEncryptedConnection(roomId) {
  // A real implementation would actually connect to the server
  return {
    connect() {
      console.log('✅ 🔐 Connecting to "' + roomId + '... (encrypted)');
    },
    disconnect() {
      console.log('❌ 🔐 Disconnected from "' + roomId + '" room (encrypted)');
    }
  };
}

export function createUnencryptedConnection(roomId) {
  // A real implementation would actually connect to the server
  return {
    connect() {
      console.log('✅ Connecting to "' + roomId + '... (unencrypted)');
    },
    disconnect() {
      console.log('❌ Disconnected from "' + roomId + '" room (unencrypted)');
    }
  };
}
```

```css
label { display: block; margin-bottom: 10px; }
```

:::info[交互示例]
[前往 React 官方文档进行挑战 ↗](https://react.dev/learn/lifecycle-of-reactive-effects#fix-a-connection-switch)
:::

:::details[参考答案]
如果移除代码检查工具屏蔽，会看到一条代码检查错误。问题在于，`createConnection` 是一个 prop，所以是响应式值，可能随时间发生变化！（事实上，它也应该变化——用户勾选复选框时，父组件会传入不同的 `createConnection` prop 值。）因此，它应该作为依赖项。将它包含在列表中即可修复错误：

```js src/App.js
import { useState } from 'react';
import ChatRoom from './ChatRoom.js';
import {
  createEncryptedConnection,
  createUnencryptedConnection,
} from './chat.js';

export default function App() {
  const [roomId, setRoomId] = useState('general');
  const [isEncrypted, setIsEncrypted] = useState(false);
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
          checked={isEncrypted}
          onChange={e => setIsEncrypted(e.target.checked)}
        />
        Enable encryption
      </label>
      <hr />
      <ChatRoom
        roomId={roomId}
        createConnection={isEncrypted ?
          createEncryptedConnection :
          createUnencryptedConnection
        }
      />
    </>
  );
}
```

```js src/ChatRoom.js active
import { useEffect } from 'react';

export default function ChatRoom({ roomId, createConnection }) {
  useEffect(() => {
    const connection = createConnection(roomId);
    connection.connect();
    return () => connection.disconnect();
  }, [roomId, createConnection]);

  return <h1>Welcome to the {roomId} room!</h1>;
}
```

```js src/chat.js
export function createEncryptedConnection(roomId) {
  // A real implementation would actually connect to the server
  return {
    connect() {
      console.log('✅ 🔐 Connecting to "' + roomId + '... (encrypted)');
    },
    disconnect() {
      console.log('❌ 🔐 Disconnected from "' + roomId + '" room (encrypted)');
    }
  };
}

export function createUnencryptedConnection(roomId) {
  // A real implementation would actually connect to the server
  return {
    connect() {
      console.log('✅ Connecting to "' + roomId + '... (unencrypted)');
    },
    disconnect() {
      console.log('❌ Disconnected from "' + roomId + '" room (unencrypted)');
    }
  };
}
```

```css
label { display: block; margin-bottom: 10px; }
```

[前往 React 官方文档运行参考答案 ↗](https://react.dev/learn/lifecycle-of-reactive-effects#fix-a-connection-switch)

将 `createConnection` 作为依赖项是正确的。不过，此代码有一点脆弱，因为某个人可能修改 `App` 组件，使其将内联函数作为该 prop 的值传入。在这种情况下，每次 `App` 组件重新渲染时，prop 的值都会有所不同，Effect 可能重新同步得过于频繁。为避免这一点，可以改为将 `isEncrypted` 向下传递：

```js src/App.js
import { useState } from 'react';
import ChatRoom from './ChatRoom.js';

export default function App() {
  const [roomId, setRoomId] = useState('general');
  const [isEncrypted, setIsEncrypted] = useState(false);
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
          checked={isEncrypted}
          onChange={e => setIsEncrypted(e.target.checked)}
        />
        Enable encryption
      </label>
      <hr />
      <ChatRoom
        roomId={roomId}
        isEncrypted={isEncrypted}
      />
    </>
  );
}
```

```js src/ChatRoom.js active
import { useEffect } from 'react';
import {
  createEncryptedConnection,
  createUnencryptedConnection,
} from './chat.js';

export default function ChatRoom({ roomId, isEncrypted }) {
  useEffect(() => {
    const createConnection = isEncrypted ?
      createEncryptedConnection :
      createUnencryptedConnection;
    const connection = createConnection(roomId);
    connection.connect();
    return () => connection.disconnect();
  }, [roomId, isEncrypted]);

  return <h1>Welcome to the {roomId} room!</h1>;
}
```

```js src/chat.js
export function createEncryptedConnection(roomId) {
  // A real implementation would actually connect to the server
  return {
    connect() {
      console.log('✅ 🔐 Connecting to "' + roomId + '... (encrypted)');
    },
    disconnect() {
      console.log('❌ 🔐 Disconnected from "' + roomId + '" room (encrypted)');
    }
  };
}

export function createUnencryptedConnection(roomId) {
  // A real implementation would actually connect to the server
  return {
    connect() {
      console.log('✅ Connecting to "' + roomId + '... (unencrypted)');
    },
    disconnect() {
      console.log('❌ Disconnected from "' + roomId + '" room (unencrypted)');
    }
  };
}
```

```css
label { display: block; margin-bottom: 10px; }
```

[前往 React 官方文档运行第二种参考答案 ↗](https://react.dev/learn/lifecycle-of-reactive-effects#fix-a-connection-switch)

此版本中，`App` 组件传递的是布尔 prop，而不是函数。在 Effect 内部决定应该使用哪个函数。由于 `createEncryptedConnection` 和 `createUnencryptedConnection` 都在组件之外声明，所以它们不是响应式的，因而不需要成为依赖项。你会在[移除 Effect 的依赖项](/zh-doc-react/learn/removing-effect-dependencies/)中进一步学习这些内容。
:::

#### 填充一系列关联的下拉选择框 {#populate-a-chain-of-select-boxes}

此示例中存在两个下拉选择框。第一个让用户选择一颗行星，而另一个让用户选择*那颗行星上的地点*。第二个选择框目前尚不能工作。任务是使它展示所选行星上的地点。

观察第一个选择框如何工作。它使用调用 `"/planets"` API 的结果填充 `planetList` state。当前所选行星的 ID 保存在 `planetId` state 变量中。你需要找到适合添加额外代码的位置，使 `placeList` state 变量能够用调用 `"/planets/" + planetId + "/places"` API 的结果填充。

如果实现正确，选择一颗行星会填充地点列表。切换行星应该会改变地点列表。

:::tip[提示]
如果有两个独立的同步过程，你就需要编写两个独立的 Effect。
:::

```js src/App.js
import { useState, useEffect } from 'react';
import { fetchData } from './api.js';

export default function Page() {
  const [planetList, setPlanetList] = useState([])
  const [planetId, setPlanetId] = useState('');

  const [placeList, setPlaceList] = useState([]);
  const [placeId, setPlaceId] = useState('');

  useEffect(() => {
    let ignore = false;
    fetchData('/planets').then(result => {
      if (!ignore) {
        console.log('Fetched a list of planets.');
        setPlanetList(result);
        setPlanetId(result[0].id); // Select the first planet
      }
    });
    return () => {
      ignore = true;
    }
  }, []);

  return (
    <>
      <label>
        Pick a planet:{' '}
        <select value={planetId} onChange={e => {
          setPlanetId(e.target.value);
        }}>
          {planetList.map(planet =>
            <option key={planet.id} value={planet.id}>{planet.name}</option>
          )}
        </select>
      </label>
      <label>
        Pick a place:{' '}
        <select value={placeId} onChange={e => {
          setPlaceId(e.target.value);
        }}>
          {placeList.map(place =>
            <option key={place.id} value={place.id}>{place.name}</option>
          )}
        </select>
      </label>
      <hr />
      <p>You are going to: {placeId || '???'} on {planetId || '???'} </p>
    </>
  );
}
```

```js src/api.js hidden
export function fetchData(url) {
  if (url === '/planets') {
    return fetchPlanets();
  } else if (url.startsWith('/planets/')) {
    const match = url.match(/^\/planets\/([\w-]+)\/places(\/)?$/);
    if (!match || !match[1] || !match[1].length) {
      throw Error('Expected URL like "/planets/earth/places". Received: "' + url + '".');
    }
    return fetchPlaces(match[1]);
  } else throw Error('Expected URL like "/planets" or "/planets/earth/places". Received: "' + url + '".');
}

async function fetchPlanets() {
  return new Promise(resolve => {
    setTimeout(() => {
      resolve([{
        id: 'earth',
        name: 'Earth'
      }, {
        id: 'venus',
        name: 'Venus'
      }, {
        id: 'mars',
        name: 'Mars'
      }]);
    }, 1000);
  });
}

async function fetchPlaces(planetId) {
  if (typeof planetId !== 'string') {
    throw Error(
      'fetchPlaces(planetId) expects a string argument. ' +
      'Instead received: ' + planetId + '.'
    );
  }
  return new Promise(resolve => {
    setTimeout(() => {
      if (planetId === 'earth') {
        resolve([{
          id: 'laos',
          name: 'Laos'
        }, {
          id: 'spain',
          name: 'Spain'
        }, {
          id: 'vietnam',
          name: 'Vietnam'
        }]);
      } else if (planetId === 'venus') {
        resolve([{
          id: 'aurelia',
          name: 'Aurelia'
        }, {
          id: 'diana-chasma',
          name: 'Diana Chasma'
        }, {
          id: 'kumsong-vallis',
          name: 'Kŭmsŏng Vallis'
        }]);
      } else if (planetId === 'mars') {
        resolve([{
          id: 'aluminum-city',
          name: 'Aluminum City'
        }, {
          id: 'new-new-york',
          name: 'New New York'
        }, {
          id: 'vishniac',
          name: 'Vishniac'
        }]);
      } else throw Error('Unknown planet ID: ' + planetId);
    }, 1000);
  });
}
```

```css
label { display: block; margin-bottom: 10px; }
```

:::info[交互示例]
[前往 React 官方文档进行挑战 ↗](https://react.dev/learn/lifecycle-of-reactive-effects#populate-a-chain-of-select-boxes)
:::

:::details[参考答案]
这里存在两个独立的同步过程：

- 第一个选择框与远程行星列表保持同步。
- 第二个选择框与当前 `planetId` 对应的远程地点列表保持同步。

因此，使用两个独立的 Effect 描述它们才是合理的。你可以参照此例实现：

```js src/App.js
import { useState, useEffect } from 'react';
import { fetchData } from './api.js';

export default function Page() {
  const [planetList, setPlanetList] = useState([])
  const [planetId, setPlanetId] = useState('');

  const [placeList, setPlaceList] = useState([]);
  const [placeId, setPlaceId] = useState('');

  useEffect(() => {
    let ignore = false;
    fetchData('/planets').then(result => {
      if (!ignore) {
        console.log('Fetched a list of planets.');
        setPlanetList(result);
        setPlanetId(result[0].id); // Select the first planet
      }
    });
    return () => {
      ignore = true;
    }
  }, []);

  useEffect(() => {
    if (planetId === '') {
      // Nothing is selected in the first box yet
      return;
    }

    let ignore = false;
    fetchData('/planets/' + planetId + '/places').then(result => {
      if (!ignore) {
        console.log('Fetched a list of places on "' + planetId + '".');
        setPlaceList(result);
        setPlaceId(result[0].id); // Select the first place
      }
    });
    return () => {
      ignore = true;
    }
  }, [planetId]);

  return (
    <>
      <label>
        Pick a planet:{' '}
        <select value={planetId} onChange={e => {
          setPlanetId(e.target.value);
        }}>
          {planetList.map(planet =>
            <option key={planet.id} value={planet.id}>{planet.name}</option>
          )}
        </select>
      </label>
      <label>
        Pick a place:{' '}
        <select value={placeId} onChange={e => {
          setPlaceId(e.target.value);
        }}>
          {placeList.map(place =>
            <option key={place.id} value={place.id}>{place.name}</option>
          )}
        </select>
      </label>
      <hr />
      <p>You are going to: {placeId || '???'} on {planetId || '???'} </p>
    </>
  );
}
```

```js src/api.js hidden
export function fetchData(url) {
  if (url === '/planets') {
    return fetchPlanets();
  } else if (url.startsWith('/planets/')) {
    const match = url.match(/^\/planets\/([\w-]+)\/places(\/)?$/);
    if (!match || !match[1] || !match[1].length) {
      throw Error('Expected URL like "/planets/earth/places". Received: "' + url + '".');
    }
    return fetchPlaces(match[1]);
  } else throw Error('Expected URL like "/planets" or "/planets/earth/places". Received: "' + url + '".');
}

async function fetchPlanets() {
  return new Promise(resolve => {
    setTimeout(() => {
      resolve([{
        id: 'earth',
        name: 'Earth'
      }, {
        id: 'venus',
        name: 'Venus'
      }, {
        id: 'mars',
        name: 'Mars'
      }]);
    }, 1000);
  });
}

async function fetchPlaces(planetId) {
  if (typeof planetId !== 'string') {
    throw Error(
      'fetchPlaces(planetId) expects a string argument. ' +
      'Instead received: ' + planetId + '.'
    );
  }
  return new Promise(resolve => {
    setTimeout(() => {
      if (planetId === 'earth') {
        resolve([{
          id: 'laos',
          name: 'Laos'
        }, {
          id: 'spain',
          name: 'Spain'
        }, {
          id: 'vietnam',
          name: 'Vietnam'
        }]);
      } else if (planetId === 'venus') {
        resolve([{
          id: 'aurelia',
          name: 'Aurelia'
        }, {
          id: 'diana-chasma',
          name: 'Diana Chasma'
        }, {
          id: 'kumsong-vallis',
          name: 'Kŭmsŏng Vallis'
        }]);
      } else if (planetId === 'mars') {
        resolve([{
          id: 'aluminum-city',
          name: 'Aluminum City'
        }, {
          id: 'new-new-york',
          name: 'New New York'
        }, {
          id: 'vishniac',
          name: 'Vishniac'
        }]);
      } else throw Error('Unknown planet ID: ' + planetId);
    }, 1000);
  });
}
```

```css
label { display: block; margin-bottom: 10px; }
```

[前往 React 官方文档运行参考答案 ↗](https://react.dev/learn/lifecycle-of-reactive-effects#populate-a-chain-of-select-boxes)

这个代码有一点重复。然而，这并不是将其合并到一个 Effect 中的好理由！如果这样做，就需要把两个 Effect 的依赖项合并到同一个列表中，这样切换行星也会导致重新获取所有行星列表。Effect 并不是用于复用代码的工具。

相反，为减少重复，可以将某些逻辑提取到像下面的 `useSelectOptions` 一样的自定义 Hook 中：

```js src/App.js
import { useState } from 'react';
import { useSelectOptions } from './useSelectOptions.js';

export default function Page() {
  const [
    planetList,
    planetId,
    setPlanetId
  ] = useSelectOptions('/planets');

  const [
    placeList,
    placeId,
    setPlaceId
  ] = useSelectOptions(planetId ? `/planets/${planetId}/places` : null);

  return (
    <>
      <label>
        Pick a planet:{' '}
        <select value={planetId} onChange={e => {
          setPlanetId(e.target.value);
        }}>
          {planetList?.map(planet =>
            <option key={planet.id} value={planet.id}>{planet.name}</option>
          )}
        </select>
      </label>
      <label>
        Pick a place:{' '}
        <select value={placeId} onChange={e => {
          setPlaceId(e.target.value);
        }}>
          {placeList?.map(place =>
            <option key={place.id} value={place.id}>{place.name}</option>
          )}
        </select>
      </label>
      <hr />
      <p>You are going to: {placeId || '...'} on {planetId || '...'} </p>
    </>
  );
}
```

```js src/useSelectOptions.js
import { useState, useEffect } from 'react';
import { fetchData } from './api.js';

export function useSelectOptions(url) {
  const [list, setList] = useState(null);
  const [selectedId, setSelectedId] = useState('');
  useEffect(() => {
    if (url === null) {
      return;
    }

    let ignore = false;
    fetchData(url).then(result => {
      if (!ignore) {
        setList(result);
        setSelectedId(result[0].id);
      }
    });
    return () => {
      ignore = true;
    }
  }, [url]);
  return [list, selectedId, setSelectedId];
}
```

```js src/api.js hidden
export function fetchData(url) {
  if (url === '/planets') {
    return fetchPlanets();
  } else if (url.startsWith('/planets/')) {
    const match = url.match(/^\/planets\/([\w-]+)\/places(\/)?$/);
    if (!match || !match[1] || !match[1].length) {
      throw Error('Expected URL like "/planets/earth/places". Received: "' + url + '".');
    }
    return fetchPlaces(match[1]);
  } else throw Error('Expected URL like "/planets" or "/planets/earth/places". Received: "' + url + '".');
}

async function fetchPlanets() {
  return new Promise(resolve => {
    setTimeout(() => {
      resolve([{
        id: 'earth',
        name: 'Earth'
      }, {
        id: 'venus',
        name: 'Venus'
      }, {
        id: 'mars',
        name: 'Mars'
      }]);
    }, 1000);
  });
}

async function fetchPlaces(planetId) {
  if (typeof planetId !== 'string') {
    throw Error(
      'fetchPlaces(planetId) expects a string argument. ' +
      'Instead received: ' + planetId + '.'
    );
  }
  return new Promise(resolve => {
    setTimeout(() => {
      if (planetId === 'earth') {
        resolve([{
          id: 'laos',
          name: 'Laos'
        }, {
          id: 'spain',
          name: 'Spain'
        }, {
          id: 'vietnam',
          name: 'Vietnam'
        }]);
      } else if (planetId === 'venus') {
        resolve([{
          id: 'aurelia',
          name: 'Aurelia'
        }, {
          id: 'diana-chasma',
          name: 'Diana Chasma'
        }, {
          id: 'kumsong-vallis',
          name: 'Kŭmsŏng Vallis'
        }]);
      } else if (planetId === 'mars') {
        resolve([{
          id: 'aluminum-city',
          name: 'Aluminum City'
        }, {
          id: 'new-new-york',
          name: 'New New York'
        }, {
          id: 'vishniac',
          name: 'Vishniac'
        }]);
      } else throw Error('Unknown planet ID: ' + planetId);
    }, 1000);
  });
}
```

```css
label { display: block; margin-bottom: 10px; }
```

[前往 React 官方文档运行第二种参考答案 ↗](https://react.dev/learn/lifecycle-of-reactive-effects#populate-a-chain-of-select-boxes)

在沙盒中查看 `useSelectOptions.js` 标签页，看看它如何工作。理想情况下，应用中的大部分 Effect 最终都应该由自定义 Hook 替代，无论是你自己编写的还是社区提供的 Hook。自定义 Hook 隐藏了同步逻辑，因此调用它的组件并不知道 Effect 的存在。随着应用持续开发，你会逐渐积累可供选择的各种 Hook，最终就不需要经常在组件中编写 Effect 了。
:::
