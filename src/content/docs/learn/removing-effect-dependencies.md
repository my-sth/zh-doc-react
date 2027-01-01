---
title: "移除 Effect 的依赖项"
slug: "learn/removing-effect-dependencies"
original: "https://react.dev/learn/removing-effect-dependencies"
sourceHash: "cf6db0f288ec7315cd61a89511536c4b1838df2a26f64d6058cecdc8ee49b37d"
---

编写 Effect 时，代码检查工具会验证你是否将 Effect 读取的每个响应式值（例如 props 和状态）都放到了 Effect 的依赖项列表中。这能确保 Effect 与组件最新的 props 和状态保持同步。不必要的依赖项可能让 Effect 运行得过于频繁，甚至造成无限循环。本文将指导你检查并移除 Effect 中不必要的依赖项。

:::tip[你将学到]
- 如何修复 Effect 依赖项导致的无限循环
- 想移除某个依赖项时该怎么做
- 如何在 Effect 中读取一个值，但不“响应”它的变化
- 如何避免对象与函数依赖项，以及这样做的原因
- 为什么禁止依赖项检查很危险，以及有哪些替代方案
:::

## 依赖项应该与代码一致 {#dependencies-should-match-the-code}

编写 Effect 时，首先要明确你希望这个 Effect 如何[开始和停止](/zh-doc-react/learn/lifecycle-of-reactive-effects/#the-lifecycle-of-an-effect)所执行的事情：

```js {5-7}
const serverUrl = 'https://localhost:1234';

function ChatRoom({ roomId }) {
  useEffect(() => {
    const connection = createConnection(serverUrl, roomId);
    connection.connect();
    return () => connection.disconnect();
  	// ...
}
```

接着，如果你将 Effect 的依赖项留空（`[]`），代码检查工具就会提示正确的依赖项：



```js
import { useState, useEffect } from 'react';
import { createConnection } from './chat.js';

const serverUrl = 'https://localhost:1234';

function ChatRoom({ roomId }) {
  useEffect(() => {
    const connection = createConnection(serverUrl, roomId);
    connection.connect();
    return () => connection.disconnect();
  }, []); // <-- Fix the mistake here!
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

:::info[交互示例]
[前往 React 官方文档运行或编辑示例 ↗](https://react.dev/learn/removing-effect-dependencies#dependencies-should-match-the-code)
:::

根据代码检查工具的提示填写依赖项：

```js {6}
function ChatRoom({ roomId }) {
  useEffect(() => {
    const connection = createConnection(serverUrl, roomId);
    connection.connect();
    return () => connection.disconnect();
  }, [roomId]); // ✅ All dependencies declared
  // ...
}
```

[Effect 会“响应”响应式值](/zh-doc-react/learn/lifecycle-of-reactive-effects/#effects-react-to-reactive-values)。因为 `roomId` 是响应式值（它可能因重新渲染而发生变化），代码检查工具会确保你已经将它指定为依赖项。若 `roomId` 接收到不同的值，React 就会重新同步 Effect，保证聊天始终连接到所选的聊天室，也就是说，它会“响应”下拉框的变化：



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

:::info[交互示例]
[前往 React 官方文档运行或编辑示例 ↗](https://react.dev/learn/removing-effect-dependencies#dependencies-should-match-the-code)
:::

### 想移除某个依赖项，就要证明它不需要成为依赖项 {#to-remove-a-dependency-prove-that-its-not-a-dependency}

注意，你无法自由“选择”Effect 的依赖项。Effect 代码所使用的每个**响应式值**都必须在依赖项列表中声明。依赖项列表是由周围的代码决定的：

```js [[2, 3, "roomId"], [2, 5, "roomId"], [2, 8, "roomId"]]
const serverUrl = 'https://localhost:1234';

function ChatRoom({ roomId }) { // This is a reactive value
  useEffect(() => {
    const connection = createConnection(serverUrl, roomId); // This Effect reads that reactive value
    connection.connect();
    return () => connection.disconnect();
  }, [roomId]); // ✅ So you must specify that reactive value as a dependency of your Effect
  // ...
}
```

[响应式值](/zh-doc-react/learn/lifecycle-of-reactive-effects/#all-variables-declared-in-the-component-body-are-reactive)包括 props，以及直接在组件内部声明的所有变量和函数。由于 `roomId` 是响应式值，你无法将它从依赖项列表中删除。代码检查工具不会允许这样做：

```js {8}
const serverUrl = 'https://localhost:1234';

function ChatRoom({ roomId }) {
  useEffect(() => {
    const connection = createConnection(serverUrl, roomId);
    connection.connect();
    return () => connection.disconnect();
  }, []); // 🔴 React Hook useEffect has a missing dependency: 'roomId'
  // ...
}
```

代码检查工具是对的！由于 `roomId` 可能随时间变化，这样做会给你的代码引入缺陷。

**要移除某个依赖项，就需要向代码检查工具“证明”它*没有必要*成为依赖项。** 例如，你可以将 `roomId` 移到组件外部，证明它不是响应式值，不会随着重新渲染发生变化：

```js {2,9}
const serverUrl = 'https://localhost:1234';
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

现在，`roomId` 不再是响应式值（重新渲染无法改变它），所以不需要成为依赖项：



```js
import { useState, useEffect } from 'react';
import { createConnection } from './chat.js';

const serverUrl = 'https://localhost:1234';
const roomId = 'music';

export default function ChatRoom() {
  useEffect(() => {
    const connection = createConnection(serverUrl, roomId);
    connection.connect();
    return () => connection.disconnect();
  }, []);
  return <h1>Welcome to the {roomId} room!</h1>;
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
[前往 React 官方文档运行或编辑示例 ↗](https://react.dev/learn/removing-effect-dependencies#to-remove-a-dependency-prove-that-its-not-a-dependency)
:::

这就是现在可以指定[空依赖项列表（`[]`）](https://react.dev/learn/lifecycle-of-reactive-effects#what-an-effect-with-empty-dependencies-means)的原因。Effect *确实不再*依赖任何响应式值，所以当组件的任何 props 或状态发生变化时，它*确实不需要*再次运行。

### 想改变依赖项，就先改变代码 {#to-change-the-dependencies-change-the-code}

你可能注意到了工作流程中的一个规律：

1. 首先，**改变 Effect 的代码**，或者改变响应式值的声明方式。
2. 然后根据代码检查工具的提示，调整依赖项以**匹配修改后的代码**。
3. 如果不满意依赖项列表，就**回到第一步**（再次修改代码）。

最后一点很重要。**如果想改变依赖项，应该先改变周围的代码。** 可以将依赖项列表理解为 [Effect 代码所使用的所有响应式值的列表](/zh-doc-react/learn/lifecycle-of-reactive-effects/#react-verifies-that-you-specified-every-reactive-value-as-a-dependency)。你不是在*选择*把什么放入列表，而是用列表来*描述*代码。要改变依赖项列表，就改变代码。

这有点像解方程：你可能先设定了某个目标（例如移除某项依赖），然后需要“找到”能够实现这个目标的代码。并非所有人都喜欢解方程，编写 Effect 也是如此！幸运的是，下面有一系列常见的解决方案可以尝试。

:::warning[陷阱]

如果你有一个现成的代码库，其中可能存在一些像下面这样禁用代码检查的 Effect：

```js {3-4}
useEffect(() => {
  // ...
  // 🔴 Avoid suppressing the linter like this:
  // eslint-ignore-next-line react-hooks/exhaustive-deps
}, []);
```

**当依赖项与代码不匹配时，引入缺陷的风险非常高。** 禁用代码检查相当于在 Effect 所依赖的值这一问题上向 React “撒谎”。

请改用下面介绍的技巧。

:::

::::details[深入理解：为什么禁用依赖项检查如此危险？]

#### 为什么禁用依赖项检查如此危险？ {#why-is-suppressing-the-dependency-linter-so-dangerous}

禁用代码检查会导致非常难以理解、难以发现和修复的缺陷。下面就是一个示例：



```js {expectedErrors: {'react-compiler': [14]}}
import { useState, useEffect } from 'react';

export default function Timer() {
  const [count, setCount] = useState(0);
  const [increment, setIncrement] = useState(1);

  function onTick() {
	setCount(count + increment);
  }

  useEffect(() => {
    const id = setInterval(onTick, 1000);
    return () => clearInterval(id);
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
[前往 React 官方文档运行或编辑示例 ↗](https://react.dev/learn/removing-effect-dependencies#why-is-suppressing-the-dependency-linter-so-dangerous)
:::

假设你想让 Effect “仅在挂载时”运行。你读到[空依赖项（`[]`）](https://react.dev/learn/lifecycle-of-reactive-effects#what-an-effect-with-empty-dependencies-means)能够实现这一点，因此决定忽略代码检查，强行将依赖项指定为 `[]`。

这个计数器本应每秒按两个按钮所配置的增量递增。然而，由于你向 React “撒谎”称此 Effect 不依赖任何内容，React 就始终沿用初次渲染时的 `onTick` 函数。[在那次渲染期间](/zh-doc-react/learn/state-as-a-snapshot/#rendering-takes-a-snapshot-in-time)，`count` 为 `0`，`increment` 为 `1`。因此，那次渲染的 `onTick` 每秒都调用 `setCount(0 + 1)`，你始终看到的是 `1`。这类缺陷若分散在多个组件中，会更加难以修复。

总有比忽略代码检查更好的解决方案！要修复这段代码，需要将 `onTick` 添加到依赖项列表中。（为了确保定时器只建立一次，[将 `onTick` 转换为 Effect Event](/zh-doc-react/learn/separating-events-from-effects/#reading-latest-props-and-state-with-effect-events)。）

**我们建议把依赖项检查错误当作编译错误来对待。不禁止它，就不会遇到此类缺陷。** 本页的其余部分将介绍这种情况以及其他情况的替代解决方案。

::::

## 移除不必要的依赖项 {#removing-unnecessary-dependencies}

每次调整 Effect 的依赖项以反映代码时，都看看依赖项列表。任何一个依赖项发生变化时，都让 Effect 再次运行，这样合理吗？有时，答案是否定的：

- 你可能希望在不同条件下重新执行 Effect 的*不同部分*。
- 你可能只想读取某个依赖项的*最新值*，而不希望“响应”它的变化。
- 某个依赖项可能因为是对象或函数，而*无意中*变化得过于频繁。

为了找到适合的解决方案，需要围绕 Effect 回答几个问题。接下来逐一讨论。

### 这段代码是否应该移到事件处理函数中？ {#should-this-code-move-to-an-event-handler}

首先应该考虑，这段代码究竟是否应该是 Effect。

设想有一个表单。提交时，你将 `submitted` 状态变量设置为 `true`。随后需要发送一个 POST 请求并显示一条通知。你将这段逻辑放在一个“响应” `submitted` 变为 `true` 的 Effect 中：

```js {6-8}
function Form() {
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (submitted) {
      // 🔴 Avoid: Event-specific logic inside an Effect
      post('/api/register');
      showNotification('Successfully registered!');
    }
  }, [submitted]);

  function handleSubmit() {
    setSubmitted(true);
  }

  // ...
}
```

后来，你希望按照当前主题设置通知消息的样式，因此读取了当前主题。因为 `theme` 在组件函数体中声明，所以它是响应式值，于是你将它也添加为依赖项：

```js {3,9,11}
function Form() {
  const [submitted, setSubmitted] = useState(false);
  const theme = useContext(ThemeContext);

  useEffect(() => {
    if (submitted) {
      // 🔴 Avoid: Event-specific logic inside an Effect
      post('/api/register');
      showNotification('Successfully registered!', theme);
    }
  }, [submitted, theme]); // ✅ All dependencies declared

  function handleSubmit() {
    setSubmitted(true);
  }

  // ...
}
```

由此引入了一个缺陷。假设先提交表单，再切换深色/浅色主题。`theme` 会变化，Effect 重新运行，于是会再次显示相同的通知！

**问题在于，这段代码原本就不应该是 Effect。** 你希望在*提交表单*这一特定交互发生时发送 POST 请求并显示通知。要在特定交互发生时运行代码，请将逻辑直接放在相应的事件处理函数中：

```js {6-7}
function Form() {
  const theme = useContext(ThemeContext);

  function handleSubmit() {
    // ✅ Good: Event-specific logic is called from event handlers
    post('/api/register');
    showNotification('Successfully registered!', theme);
  }

  // ...
}
```

现在代码已经位于事件处理函数中，不再具有响应性，因此只有用户提交表单时才会运行。进一步了解[如何在事件处理函数和 Effect 之间进行选择](/zh-doc-react/learn/separating-events-from-effects/#reactive-values-and-reactive-logic)，以及[如何删除不必要的 Effect](/zh-doc-react/learn/you-might-not-need-an-effect/)。

### Effect 是否正在做多件不相关的事情？ {#is-your-effect-doing-several-unrelated-things}

下一个应该问自己的问题是，Effect 是否同时做了几件互不相关的事。

假设你正在开发一个配送表单，用户需要选择城市和区域。你根据选中的 `country` 从服务器获取城市列表 `cities`，并在下拉框中显示：

```js
function ShippingForm({ country }) {
  const [cities, setCities] = useState(null);
  const [city, setCity] = useState(null);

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
  }, [country]); // ✅ All dependencies declared

  // ...
```

这是一个[在 Effect 中获取数据](/zh-doc-react/learn/you-might-not-need-an-effect/#fetching-data)的好例子。你正在按照 `country` prop，让 `cities` 状态与网络数据保持同步。不能在事件处理函数中完成这件事，因为一旦 `ShippingForm` 显示，以及每当 `country` 变化时（无论是哪种交互引起的），都需要获取数据。

现在假设要添加第二个选择框来选择城市的区域，它应该根据当前选中的 `city` 获取 `areas`。可能会先在同一个 Effect 中添加第二次 `fetch` 调用，来获取区域列表：

```js {15-24,28}
function ShippingForm({ country }) {
  const [cities, setCities] = useState(null);
  const [city, setCity] = useState(null);
  const [areas, setAreas] = useState(null);

  useEffect(() => {
    let ignore = false;
    fetch(`/api/cities?country=${country}`)
      .then(response => response.json())
      .then(json => {
        if (!ignore) {
          setCities(json);
        }
      });
    // 🔴 Avoid: A single Effect synchronizes two independent processes
    if (city) {
      fetch(`/api/areas?city=${city}`)
        .then(response => response.json())
        .then(json => {
          if (!ignore) {
            setAreas(json);
          }
        });
    }
    return () => {
      ignore = true;
    };
  }, [country, city]); // ✅ All dependencies declared

  // ...
```

但是，因为 Effect 现在使用了 `city` 状态变量，不得不将 `city` 添加到依赖项列表。随之产生一个问题：当用户选择另一个城市时，Effect 会再次运行并调用 `fetchCities(country)`。结果，你会毫无必要地多次重新获取城市列表。

**这段代码的问题在于，你正在同步两件不同且不相关的事情：**

1. 希望根据 `country` prop 让 `cities` 状态与网络数据保持同步。
2. 希望根据 `city` 状态让 `areas` 状态与网络数据保持同步。

将逻辑拆分为两个 Effect，让每个 Effect 只响应它需要同步的值：

```js {19-33}
function ShippingForm({ country }) {
  const [cities, setCities] = useState(null);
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
  }, [country]); // ✅ All dependencies declared

  const [city, setCity] = useState(null);
  const [areas, setAreas] = useState(null);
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
  }, [city]); // ✅ All dependencies declared

  // ...
```

现在第一个 Effect 仅在 `country` 变化时才再次运行，第二个 Effect 则在 `city` 变化时再次运行。你已经按目的将它们拆开：两件不同的事情由两个独立的 Effect 同步。两个独立的 Effect 拥有两份独立的依赖项列表，所以不会无意间互相触发。

最终的代码虽然比原来长，但这种拆分仍然是正确的。[每个 Effect 都应该代表一个独立的同步过程](/zh-doc-react/learn/lifecycle-of-reactive-effects/#each-effect-represents-a-separate-synchronization-process)。在本例中，删除一个 Effect 不会破坏另一个 Effect 的逻辑。这意味着它们*同步的是不同的事情*，将它们拆开是好的做法。如果担心重复，可以通过[将重复逻辑提取到自定义 Hook 中](/zh-doc-react/learn/reusing-logic-with-custom-hooks/#when-to-use-custom-hooks)来改进代码。

### 是否正在读取某个状态来计算下一次状态？ {#are-you-reading-some-state-to-calculate-the-next-state}

下面这个 Effect 每收到一条新消息，就会用一个新创建的数组更新 `messages` 状态变量：

```js {2,6-8}
function ChatRoom({ roomId }) {
  const [messages, setMessages] = useState([]);
  useEffect(() => {
    const connection = createConnection();
    connection.connect();
    connection.on('message', (receivedMessage) => {
      setMessages([...messages, receivedMessage]);
    });
    // ...
```

它使用 `messages` 变量[创建一个新数组](/zh-doc-react/learn/updating-arrays-in-state/)，其中先包含所有已有消息，然后在数组末尾添加新消息。但是，`messages` 是被 Effect 读取的响应式值，所以必须成为依赖项：

```js {7,10}
function ChatRoom({ roomId }) {
  const [messages, setMessages] = useState([]);
  useEffect(() => {
    const connection = createConnection();
    connection.connect();
    connection.on('message', (receivedMessage) => {
      setMessages([...messages, receivedMessage]);
    });
    return () => connection.disconnect();
  }, [roomId, messages]); // ✅ All dependencies declared
  // ...
```

而将 `messages` 设为依赖项会引入一个问题。

每次收到消息时，`setMessages()` 都会使组件使用包含新收到消息的 `messages` 数组重新渲染。然而，由于 Effect 现在依赖 `messages`，这*也会*让 Effect 重新同步。因此，每条新消息都会导致聊天室重新连接。用户可不会喜欢这种体验！

要解决这个问题，就不要在 Effect 内部读取 `messages`。改为向 `setMessages` 传递一个[更新函数](/zh-doc-react/reference/react/useState/#updating-state-based-on-the-previous-state)：

```js {7,10}
function ChatRoom({ roomId }) {
  const [messages, setMessages] = useState([]);
  useEffect(() => {
    const connection = createConnection();
    connection.connect();
    connection.on('message', (receivedMessage) => {
      setMessages(msgs => [...msgs, receivedMessage]);
    });
    return () => connection.disconnect();
  }, [roomId]); // ✅ All dependencies declared
  // ...
```

**注意，现在 Effect 完全没有读取 `messages` 变量。** 你只需传递像 `msgs => [...msgs, receivedMessage]` 这样的更新函数。React 会[将更新函数放入队列](/zh-doc-react/learn/queueing-a-series-of-state-updates/)，并在下一次渲染期间为它提供 `msgs` 参数。所以 Effect 本身不再需要依赖 `messages`。完成修复后，接收一条聊天消息不再导致聊天室重新连接。

### 是否想读取一个值，但不“响应”它的变化？ {#do-you-want-to-read-a-value-without-reacting-to-its-changes}

假设你希望用户每次收到新消息时都播放一个提示音，除非 `isMuted` 为 `true`：

```js {3,10-12}
function ChatRoom({ roomId }) {
  const [messages, setMessages] = useState([]);
  const [isMuted, setIsMuted] = useState(false);

  useEffect(() => {
    const connection = createConnection();
    connection.connect();
    connection.on('message', (receivedMessage) => {
      setMessages(msgs => [...msgs, receivedMessage]);
      if (!isMuted) {
        playSound();
      }
    });
    // ...
```

因为 Effect 现在使用了 `isMuted`，所以必须把它加入依赖项：

```js {10,15}
function ChatRoom({ roomId }) {
  const [messages, setMessages] = useState([]);
  const [isMuted, setIsMuted] = useState(false);

  useEffect(() => {
    const connection = createConnection();
    connection.connect();
    connection.on('message', (receivedMessage) => {
      setMessages(msgs => [...msgs, receivedMessage]);
      if (!isMuted) {
        playSound();
      }
    });
    return () => connection.disconnect();
  }, [roomId, isMuted]); // ✅ All dependencies declared
  // ...
```

问题在于，每当 `isMuted` 发生变化时（例如用户点击 “Muted” 开关），Effect 就会重新同步，并重新连接聊天室。这不是想要的用户体验！（本例中即使禁用代码检查也没有用，因为那样做会让 `isMuted` 永远“卡”在旧值上。）

为了解决问题，需要将不应该具有响应性的逻辑从 Effect 中提取出去。你不希望这个 Effect “响应” `isMuted` 的变化。[将这部分非响应式逻辑移到 Effect Event 中](/zh-doc-react/learn/separating-events-from-effects/#declaring-an-effect-event)：

```js {1,7-12,18,21}
import { useState, useEffect, useEffectEvent } from 'react';

function ChatRoom({ roomId }) {
  const [messages, setMessages] = useState([]);
  const [isMuted, setIsMuted] = useState(false);

  const onMessage = useEffectEvent(receivedMessage => {
    setMessages(msgs => [...msgs, receivedMessage]);
    if (!isMuted) {
      playSound();
    }
  });

  useEffect(() => {
    const connection = createConnection();
    connection.connect();
    connection.on('message', (receivedMessage) => {
      onMessage(receivedMessage);
    });
    return () => connection.disconnect();
  }, [roomId]); // ✅ All dependencies declared
  // ...
```

Effect Event 让你可以将 Effect 拆分为响应式部分（需要“响应” `roomId` 等响应式值及其变化）和非响应式部分（只读取它们的最新值，就像 `onMessage` 读取 `isMuted` 一样）。**现在 `isMuted` 是在 Effect Event 内部读取的，因此不需要成为 Effect 的依赖项。** 这样，开关 “Muted” 设置时就不会重新连接聊天室，原本的问题也就解决了！

#### 封装从 props 传入的事件处理函数 {#wrapping-an-event-handler-from-the-props}

当组件接收一个事件处理函数作为 prop 时，也可能遇到类似的问题：

```js {1,8,11}
function ChatRoom({ roomId, onReceiveMessage }) {
  const [messages, setMessages] = useState([]);

  useEffect(() => {
    const connection = createConnection();
    connection.connect();
    connection.on('message', (receivedMessage) => {
      onReceiveMessage(receivedMessage);
    });
    return () => connection.disconnect();
  }, [roomId, onReceiveMessage]); // ✅ All dependencies declared
  // ...
```

假设父组件每次渲染都传入一个*不同的* `onReceiveMessage` 函数：

```js {3-5}
<ChatRoom
  roomId={roomId}
  onReceiveMessage={receivedMessage => {
    // ...
  }}
/>
```

由于 `onReceiveMessage` 是依赖项，父组件每次重新渲染后都会导致 Effect 重新同步，让聊天室重新连接。要解决这个问题，请将调用包裹在 Effect Event 中：

```js {4-6,12,15}
function ChatRoom({ roomId, onReceiveMessage }) {
  const [messages, setMessages] = useState([]);

  const onMessage = useEffectEvent(receivedMessage => {
    onReceiveMessage(receivedMessage);
  });

  useEffect(() => {
    const connection = createConnection();
    connection.connect();
    connection.on('message', (receivedMessage) => {
      onMessage(receivedMessage);
    });
    return () => connection.disconnect();
  }, [roomId]); // ✅ All dependencies declared
  // ...
```

Effect Event 不具有响应性，因此不需要将它们指定为依赖项。这样，即使父组件每次重新渲染都传入一个不同的函数，聊天室也不会重新连接。

#### 分离响应式与非响应式代码 {#separating-reactive-and-non-reactive-code}

在本例中，你希望每次 `roomId` 发生变化时都记录一次访问日志。希望日志中包含当前的 `notificationCount`，但*不希望* `notificationCount` 的变化触发日志事件。

解决方案同样是将非响应式代码拆出来，放进 Effect Event：

```js {2-4,7}
function Chat({ roomId, notificationCount }) {
  const onVisit = useEffectEvent(visitedRoomId => {
    logVisit(visitedRoomId, notificationCount);
  });

  useEffect(() => {
    onVisit(roomId);
  }, [roomId]); // ✅ All dependencies declared
  // ...
}
```

你希望逻辑能够响应 `roomId`，因此在 Effect 内部读取 `roomId`。不过，不希望 `notificationCount` 的变化额外记录一次访问，所以在 Effect Event 内部读取 `notificationCount`。[进一步了解如何使用 Effect Event 在 Effect 中读取最新的 props 和状态](/zh-doc-react/learn/separating-events-from-effects/#reading-latest-props-and-state-with-effect-events)。

### 某个响应式值是否发生了意外变化？ {#does-some-reactive-value-change-unintentionally}

有时你*确实*希望 Effect “响应”某个值，但这个值的变化频率可能远高于你的预期，而且从用户角度看，可能没有任何实际变化。例如，假设你在组件函数体中创建一个 `options` 对象，并在 Effect 内部读取它：

```js {3-6,9}
function ChatRoom({ roomId }) {
  // ...
  const options = {
    serverUrl: serverUrl,
    roomId: roomId
  };

  useEffect(() => {
    const connection = createConnection(options);
    connection.connect();
    // ...
```

这个对象是在组件函数体中声明的，所以是一个[响应式值](/zh-doc-react/learn/lifecycle-of-reactive-effects/#effects-react-to-reactive-values)。在 Effect 内部读取这样的响应式值时，需要将它声明为依赖项，确保 Effect 会“响应”它的变化：

```js {3,6}
  // ...
  useEffect(() => {
    const connection = createConnection(options);
    connection.connect();
    return () => connection.disconnect();
  }, [options]); // ✅ All dependencies declared
  // ...
```

将它声明为依赖项非常重要！例如，这能保证 `roomId` 变化时，Effect 使用新的 `options` 重新连接聊天室。不过，上面的代码也有一个问题。为了观察这个问题，试着在下面的原文沙盒中向输入框输入文字，并查看控制台中的变化：



```js {expectedErrors: {'react-compiler': [10]}}
import { useState, useEffect } from 'react';
import { createConnection } from './chat.js';

const serverUrl = 'https://localhost:1234';

function ChatRoom({ roomId }) {
  const [message, setMessage] = useState('');

  // Temporarily disable the linter to demonstrate the problem
  // eslint-disable-next-line react-hooks/exhaustive-deps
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
[前往 React 官方文档运行或编辑示例 ↗](https://react.dev/learn/removing-effect-dependencies#does-some-reactive-value-change-unintentionally)
:::

在上面的沙盒中，输入框只更新了 `message` 状态变量。从用户角度看，这不应影响聊天连接。不过，每次更新 `message`，组件都会重新渲染。组件重新渲染时，它内部的代码会从头重新执行。

每次 `ChatRoom` 组件重新渲染时，都会重新创建一个新的 `options` 对象。React 发现这个 `options` 对象和上次渲染创建的 `options` 是*不同的对象*。这就是 React 重新同步依赖 `options` 的 Effect、导致聊天室随着输入不断重新连接的原因。

**这个问题仅影响对象和函数。在 JavaScript 中，每个新创建的对象和函数，都被认为不同于其他所有对象和函数。不管它们内部的内容是否相同！**

```js {7-8}
// During the first render
const options1 = { serverUrl: 'https://localhost:1234', roomId: 'music' };

// During the next render
const options2 = { serverUrl: 'https://localhost:1234', roomId: 'music' };

// These are two different objects!
console.log(Object.is(options1, options2)); // false
```

**对象和函数依赖项可能使 Effect 重新同步得比实际需要更频繁。**

因此，只要有可能，就应尽量避免将对象和函数作为 Effect 的依赖项。可以将它们移到组件外部、移入 Effect 内部，或从它们中提取原始类型的值。

#### 将静态对象和函数移到组件外部 {#move-static-objects-and-functions-outside-your-component}

如果对象不依赖任何 props 和状态，就可以将该对象移到组件外部：

```js {1-4,13}
const options = {
  serverUrl: 'https://localhost:1234',
  roomId: 'music'
};

function ChatRoom() {
  const [message, setMessage] = useState('');

  useEffect(() => {
    const connection = createConnection(options);
    connection.connect();
    return () => connection.disconnect();
  }, []); // ✅ All dependencies declared
  // ...
```

这样就向代码检查工具*证明*它不是响应式值。它不会因为重新渲染而变化，所以不必成为依赖项。现在 `ChatRoom` 重新渲染不会导致 Effect 重新同步。

这种方式同样适用于函数：

```js {1-6,12}
function createOptions() {
  return {
    serverUrl: 'https://localhost:1234',
    roomId: 'music'
  };
}

function ChatRoom() {
  const [message, setMessage] = useState('');

  useEffect(() => {
    const options = createOptions();
    const connection = createConnection(options);
    connection.connect();
    return () => connection.disconnect();
  }, []); // ✅ All dependencies declared
  // ...
```

因为 `createOptions` 在组件外部声明，它不是响应式值。因此，不需要在 Effect 的依赖项中指定它，它也永远不会导致 Effect 重新同步。

#### 将动态对象和函数移入 Effect 内部 {#move-dynamic-objects-and-functions-inside-your-effect}

如果对象依赖某个可能在重新渲染时变化的响应式值，例如 `roomId` prop，就不能将它移到组件*外部*。不过，可以将对象的创建移入 Effect 的代码*内部*：

```js {7-10,11,14}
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
  }, [roomId]); // ✅ All dependencies declared
  // ...
```

现在 `options` 在 Effect 内部声明，不再是这个 Effect 的依赖项。Effect 用到的唯一响应式值变成了 `roomId`。由于 `roomId` 不是对象或函数，可以确定它不会*无意中*变得不同。在 JavaScript 中，数字和字符串按实际值进行比较：

```js {7-8}
// During the first render
const roomId1 = 'music';

// During the next render
const roomId2 = 'music';

// These two strings are the same!
console.log(Object.is(roomId1, roomId2)); // true
```

由于这一修复，编辑输入框时聊天不再重新连接：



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

:::info[交互示例]
[前往 React 官方文档运行或编辑示例 ↗](https://react.dev/learn/removing-effect-dependencies#move-dynamic-objects-and-functions-inside-your-effect)
:::

不过，修改 `roomId` 下拉框时，它*会*按照预期重新连接。

这种方法同样适用于函数：

```js {7-12,14}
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
  }, [roomId]); // ✅ All dependencies declared
  // ...
```

可以编写自己的函数来组织 Effect 内部的部分逻辑。只要在 Effect *内部*声明它们，它们就不是响应式值，因此不需要成为 Effect 的依赖项。

#### 从对象读取原始类型的值 {#read-primitive-values-from-objects}

有时，可能从 props 接收一个对象：

```js {1,5,8}
function ChatRoom({ options }) {
  const [message, setMessage] = useState('');

  useEffect(() => {
    const connection = createConnection(options);
    connection.connect();
    return () => connection.disconnect();
  }, [options]); // ✅ All dependencies declared
  // ...
```

这里的风险是，父组件会在渲染期间创建这个对象：

```js {3-6}
<ChatRoom
  roomId={roomId}
  options={{
    serverUrl: serverUrl,
    roomId: roomId
  }}
/>
```

每次父组件重新渲染都会导致你的 Effect 重新连接。要解决这个问题，可以在 Effect *外部*从对象读取信息，避免对象和函数成为依赖项：

```js {4,7-8,12}
function ChatRoom({ options }) {
  const [message, setMessage] = useState('');

  const { roomId, serverUrl } = options;
  useEffect(() => {
    const connection = createConnection({
      roomId: roomId,
      serverUrl: serverUrl
    });
    connection.connect();
    return () => connection.disconnect();
  }, [roomId, serverUrl]); // ✅ All dependencies declared
  // ...
```

这样的逻辑有一点重复（先在 Effect 外部从对象读取一些值，再在 Effect 内部用相同的值创建对象）。但它非常明确地表达了 Effect *实际*依赖的信息。如果父组件无意间重新创建了对象，聊天室不会重新连接。不过，如果 `options.roomId` 或 `options.serverUrl` 真正发生了变化，聊天室就会重新连接。

#### 从函数计算原始类型的值 {#calculate-primitive-values-from-functions}

相同的方式也适用于函数。例如，假设父组件传入一个函数：

```js {3-8}
<ChatRoom
  roomId={roomId}
  getOptions={() => {
    return {
      serverUrl: serverUrl,
      roomId: roomId
    };
  }}
/>
```

为了避免它成为依赖项（并导致重新渲染时重新连接），可以在 Effect 外部调用它。这样就能获得不是对象的 `roomId` 和 `serverUrl` 值，然后在 Effect 内部读取它们：

```js {1,4}
function ChatRoom({ getOptions }) {
  const [message, setMessage] = useState('');

  const { roomId, serverUrl } = getOptions();
  useEffect(() => {
    const connection = createConnection({
      roomId: roomId,
      serverUrl: serverUrl
    });
    connection.connect();
    return () => connection.disconnect();
  }, [roomId, serverUrl]); // ✅ All dependencies declared
  // ...
```

只有[纯函数](/zh-doc-react/learn/keeping-components-pure/)才能这样处理，因为纯函数在渲染期间调用是安全的。如果你的函数是一个事件处理函数，但又不希望其变化导致 Effect 重新同步，那么应[将它包裹成 Effect Event](#do-you-want-to-read-a-value-without-reacting-to-its-changes)。

## 小结

- 依赖项应始终与代码一致。
- 对依赖项不满意时，需要修改的是代码。
- 禁用代码检查会导致非常令人困惑的缺陷，应始终避免这样做。
- 要移除某个依赖项，需要向代码检查工具“证明”它没有必要。
- 如果一段代码应该响应某个特定交互而运行，请将其移入事件处理函数。
- 如果 Effect 的不同部分应该基于不同原因再次执行，请将其拆分为多个 Effect。
- 如果想基于前一次状态更新某项状态，请传递一个更新函数。
- 如果想读取某个最新值而不“响应”它，请从 Effect 中提取 Effect Event。
- 在 JavaScript 中，不同时刻创建的对象和函数都被认为不同。
- 尽量避免对象和函数依赖项。将它们移到组件外部或 Effect 内部。

## 练习

#### 修复不断重置的周期定时器 {#fix-a-resetting-interval}

这个 Effect 建立了一个每秒触发一次的周期定时器。你注意到一个奇怪的现象：定时器似乎每次触发时都会被清除并重新创建。请修复代码，让定时器不再不断被重新创建。

:::tip[提示]

看起来这个 Effect 的代码依赖 `count`。有没有办法不需要这项依赖？应该有一种方式能够基于 `count` 的前一个值更新状态，而无须将这个值增加为依赖项。

:::



```js
import { useState, useEffect } from 'react';

export default function Timer() {
  const [count, setCount] = useState(0);

  useEffect(() => {
    console.log('✅ Creating an interval');
    const id = setInterval(() => {
      console.log('⏰ Interval tick');
      setCount(count + 1);
    }, 1000);
    return () => {
      console.log('❌ Clearing an interval');
      clearInterval(id);
    };
  }, [count]);

  return <h1>Counter: {count}</h1>
}
```

:::info[交互示例]
[前往 React 官方文档运行或编辑示例 ↗](https://react.dev/learn/removing-effect-dependencies#fix-a-resetting-interval)
:::

::::details[查看答案]

你希望从 Effect 内部将 `count` 状态更新为 `count + 1`。不过，这让 Effect 依赖了 `count`，而 `count` 每次触发时都会发生变化，所以定时器每次触发时都会重新创建。

为了解决这个问题，使用[更新函数](/zh-doc-react/reference/react/useState/#updating-state-based-on-the-previous-state)，将 `setCount(count + 1)` 改为 `setCount(c => c + 1)`：



```js
import { useState, useEffect } from 'react';

export default function Timer() {
  const [count, setCount] = useState(0);

  useEffect(() => {
    console.log('✅ Creating an interval');
    const id = setInterval(() => {
      console.log('⏰ Interval tick');
      setCount(c => c + 1);
    }, 1000);
    return () => {
      console.log('❌ Clearing an interval');
      clearInterval(id);
    };
  }, []);

  return <h1>Counter: {count}</h1>
}
```

:::info[交互示例]
[前往 React 官方文档运行或编辑示例 ↗](https://react.dev/learn/removing-effect-dependencies#fix-a-resetting-interval)
:::

不再从 Effect 内部读取 `count`，而是向 React 传递一项 `c => c + 1` 指令（“将这个数字加一！”）。React 会在下一次渲染时应用它。由于无须在 Effect 内部读取 `count` 的值，可以保持 Effect 的依赖项为空（`[]`）。这样就避免了每次定时器触发时都重新创建它。

::::

#### 修复反复触发的动画 {#fix-a-retriggering-animation}

在这个示例中，当你点击 “Show” 时，一条欢迎消息会淡入。动画持续一秒。点击 “Remove” 时，欢迎消息立即消失。淡入动画逻辑作为普通 JavaScript [动画循环](https://developer.mozilla.org/en-US/docs/Web/API/window/requestAnimationFrame)实现在 `animation.js` 文件中。你不必修改这段逻辑，可以将它视为第三方库。Effect 为 DOM 节点创建一个 `FadeInAnimation` 实例，再调用 `start(duration)` 或 `stop()` 控制动画。滑块控制 `duration`。调整滑块，观察动画的变化。

这段代码已经能工作，但有一处你想修改。目前，移动控制 `duration` 状态变量的滑块时，会重新触发动画。请修改其行为，使 Effect 不再“响应” `duration` 变量。当点击 “Show” 时，Effect 应使用滑块的当前 `duration`。然而，单独移动滑块不应再次触发动画。

:::tip[提示]

Effect 中是否有哪行代码不应该具有响应性？如何将非响应式代码移出 Effect？

:::



```js
import { useState, useEffect, useRef } from 'react';
import { useEffectEvent } from 'react';
import { FadeInAnimation } from './animation.js';

function Welcome({ duration }) {
  const ref = useRef(null);

  useEffect(() => {
    const animation = new FadeInAnimation(ref.current);
    animation.start(duration);
    return () => {
      animation.stop();
    };
  }, [duration]);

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
  const [duration, setDuration] = useState(1000);
  const [show, setShow] = useState(false);

  return (
    <>
      <label>
        <input
          type="range"
          min="100"
          max="3000"
          value={duration}
          onChange={e => setDuration(Number(e.target.value))}
        />
        <br />
        Fade in duration: {duration} ms
      </label>
      <button onClick={() => setShow(!show)}>
        {show ? 'Remove' : 'Show'}
      </button>
      <hr />
      {show && <Welcome duration={duration} />}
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

:::info[交互示例]
[前往 React 官方文档运行或编辑示例 ↗](https://react.dev/learn/removing-effect-dependencies#fix-a-retriggering-animation)
:::

::::details[查看答案]

Effect 需要读取 `duration` 的最新值，但不希望它“响应” `duration` 的变化。你使用 `duration` 来启动动画，但启动动画这件事并不具有响应性。将非响应式的那行代码提取到 Effect Event 中，再从 Effect 内部调用这个函数。



```js
import { useState, useEffect, useRef } from 'react';
import { FadeInAnimation } from './animation.js';
import { useEffectEvent } from 'react';

function Welcome({ duration }) {
  const ref = useRef(null);

  const onAppear = useEffectEvent(animation => {
    animation.start(duration);
  });

  useEffect(() => {
    const animation = new FadeInAnimation(ref.current);
    onAppear(animation);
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
  const [duration, setDuration] = useState(1000);
  const [show, setShow] = useState(false);

  return (
    <>
      <label>
        <input
          type="range"
          min="100"
          max="3000"
          value={duration}
          onChange={e => setDuration(Number(e.target.value))}
        />
        <br />
        Fade in duration: {duration} ms
      </label>
      <button onClick={() => setShow(!show)}>
        {show ? 'Remove' : 'Show'}
      </button>
      <hr />
      {show && <Welcome duration={duration} />}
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
    this.onProgress(0);
    this.startTime = performance.now();
    this.frameId = requestAnimationFrame(() => this.onFrame());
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

:::info[交互示例]
[前往 React 官方文档运行或编辑示例 ↗](https://react.dev/learn/removing-effect-dependencies#fix-a-retriggering-animation)
:::

像 `onAppear` 这样的 Effect Event 不具有响应性，因此可以在其中读取 `duration`，而不会再次触发动画。

::::

#### 修复反复重新连接的聊天室 {#fix-a-reconnecting-chat}

在这个示例中，每次点击 “Toggle theme”，聊天室都会重新连接。这是为什么？请修复错误，使聊天室仅在你编辑服务器 URL 或选择不同的聊天室时重新连接。

将 `chat.js` 视为外部第三方库：可以查阅它来了解 API，但不要编辑它。

:::tip[提示]

修复的方法不止一种，但最终都应避免将对象作为依赖项。

:::



```js src/App.js
import { useState } from 'react';
import ChatRoom from './ChatRoom.js';

export default function App() {
  const [isDark, setIsDark] = useState(false);
  const [roomId, setRoomId] = useState('general');
  const [serverUrl, setServerUrl] = useState('https://localhost:1234');

  const options = {
    serverUrl: serverUrl,
    roomId: roomId
  };

  return (
    <div className={isDark ? 'dark' : 'light'}>
      <button onClick={() => setIsDark(!isDark)}>
        Toggle theme
      </button>
      <label>
        Server URL:{' '}
        <input
          value={serverUrl}
          onChange={e => setServerUrl(e.target.value)}
        />
      </label>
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
      <ChatRoom options={options} />
    </div>
  );
}
```

```js src/ChatRoom.js active
import { useEffect } from 'react';
import { createConnection } from './chat.js';

export default function ChatRoom({ options }) {
  useEffect(() => {
    const connection = createConnection(options);
    connection.connect();
    return () => connection.disconnect();
  }, [options]);

  return <h1>Welcome to the {options.roomId} room!</h1>;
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
label, button { display: block; margin-bottom: 5px; }
.dark { background: #222; color: #eee; }
```

:::info[交互示例]
[前往 React 官方文档运行或编辑示例 ↗](https://react.dev/learn/removing-effect-dependencies#fix-a-reconnecting-chat)
:::

::::details[查看答案]

Effect 之所以再次运行，是因为它依赖 `options` 对象。对象可能会被无意间重新创建，因此应尽可能避免将它们作为 Effect 的依赖项。

改动最小的修复方法是在 Effect 外部读取 `roomId` 和 `serverUrl`，然后让 Effect 依赖这些不会无意间变化的原始类型的值。再在 Effect 内部创建对象，并将其传给 `createConnection`：



```js src/App.js
import { useState } from 'react';
import ChatRoom from './ChatRoom.js';

export default function App() {
  const [isDark, setIsDark] = useState(false);
  const [roomId, setRoomId] = useState('general');
  const [serverUrl, setServerUrl] = useState('https://localhost:1234');

  const options = {
    serverUrl: serverUrl,
    roomId: roomId
  };

  return (
    <div className={isDark ? 'dark' : 'light'}>
      <button onClick={() => setIsDark(!isDark)}>
        Toggle theme
      </button>
      <label>
        Server URL:{' '}
        <input
          value={serverUrl}
          onChange={e => setServerUrl(e.target.value)}
        />
      </label>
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
      <ChatRoom options={options} />
    </div>
  );
}
```

```js src/ChatRoom.js active
import { useEffect } from 'react';
import { createConnection } from './chat.js';

export default function ChatRoom({ options }) {
  const { roomId, serverUrl } = options;
  useEffect(() => {
    const connection = createConnection({
      roomId: roomId,
      serverUrl: serverUrl
    });
    connection.connect();
    return () => connection.disconnect();
  }, [roomId, serverUrl]);

  return <h1>Welcome to the {options.roomId} room!</h1>;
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
label, button { display: block; margin-bottom: 5px; }
.dark { background: #222; color: #eee; }
```

:::info[交互示例]
[前往 React 官方文档运行或编辑示例 ↗](https://react.dev/learn/removing-effect-dependencies#fix-a-reconnecting-chat)
:::

更好的做法是用含义更具体的 `roomId` 和 `serverUrl` props 替代对象形式的 `options` prop：



```js src/App.js
import { useState } from 'react';
import ChatRoom from './ChatRoom.js';

export default function App() {
  const [isDark, setIsDark] = useState(false);
  const [roomId, setRoomId] = useState('general');
  const [serverUrl, setServerUrl] = useState('https://localhost:1234');

  return (
    <div className={isDark ? 'dark' : 'light'}>
      <button onClick={() => setIsDark(!isDark)}>
        Toggle theme
      </button>
      <label>
        Server URL:{' '}
        <input
          value={serverUrl}
          onChange={e => setServerUrl(e.target.value)}
        />
      </label>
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
        serverUrl={serverUrl}
      />
    </div>
  );
}
```

```js src/ChatRoom.js active
import { useState, useEffect } from 'react';
import { createConnection } from './chat.js';

export default function ChatRoom({ roomId, serverUrl }) {
  useEffect(() => {
    const connection = createConnection({
      roomId: roomId,
      serverUrl: serverUrl
    });
    connection.connect();
    return () => connection.disconnect();
  }, [roomId, serverUrl]);

  return <h1>Welcome to the {roomId} room!</h1>;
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
label, button { display: block; margin-bottom: 5px; }
.dark { background: #222; color: #eee; }
```

:::info[交互示例]
[前往 React 官方文档运行或编辑示例 ↗](https://react.dev/learn/removing-effect-dependencies#fix-a-reconnecting-chat)
:::

尽可能使用原始类型的 props，可以让以后优化组件变得容易。

::::

#### 再次修复反复重新连接的聊天室 {#fix-a-reconnecting-chat-again}

这个示例既能使用加密连接，也能使用未加密的连接。切换复选框，注意开启和关闭加密时控制台中的不同消息。试着切换聊天室，再切换主题。连接到聊天室后，每隔几秒就会收到一条消息。确认消息的颜色与你所选的主题一致。

这个示例中，每次尝试改变主题时，聊天室都会重新连接。请修复它。修复后，改变主题不应重新连接聊天室，但切换加密设置或更换聊天室时应当重新连接。

不要修改 `chat.js` 中的任何代码。除此以外，只要保持相同的行为，就可以修改任意代码。例如，可能适合调整向下传递哪些 props。

:::tip[提示]

你向下传递了两个函数：`onMessage` 和 `createConnection`。每次 `App` 重新渲染时，两者都会被重新创建。每次都会被视为新的值，也因此会再次触发 Effect。

其中一个函数是事件处理函数。你是否知道某种方式，能够在 Effect 中调用事件处理函数，但不“响应”事件处理函数的新值？这在此处会很有帮助！

另一个函数的存在，只是为了将某些状态传给导入的 API 方法。这个函数真的有必要吗？向下传递的核心信息到底是什么？你可能需要将一些 import 从 `App.js` 移到 `ChatRoom.js`。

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

```js src/App.js
import { useState } from 'react';
import ChatRoom from './ChatRoom.js';
import {
  createEncryptedConnection,
  createUnencryptedConnection,
} from './chat.js';
import { showNotification } from './notifications.js';

export default function App() {
  const [isDark, setIsDark] = useState(false);
  const [roomId, setRoomId] = useState('general');
  const [isEncrypted, setIsEncrypted] = useState(false);

  return (
    <>
      <label>
        <input
          type="checkbox"
          checked={isDark}
          onChange={e => setIsDark(e.target.checked)}
        />
        Use dark theme
      </label>
      <label>
        <input
          type="checkbox"
          checked={isEncrypted}
          onChange={e => setIsEncrypted(e.target.checked)}
        />
        Enable encryption
      </label>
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
        onMessage={msg => {
          showNotification('New message: ' + msg, isDark ? 'dark' : 'light');
        }}
        createConnection={() => {
          const options = {
            serverUrl: 'https://localhost:1234',
            roomId: roomId
          };
          if (isEncrypted) {
            return createEncryptedConnection(options);
          } else {
            return createUnencryptedConnection(options);
          }
        }}
      />
    </>
  );
}
```

```js src/ChatRoom.js active
import { useState, useEffect } from 'react';
import { useEffectEvent } from 'react';

export default function ChatRoom({ roomId, createConnection, onMessage }) {
  useEffect(() => {
    const connection = createConnection();
    connection.on('message', (msg) => onMessage(msg));
    connection.connect();
    return () => connection.disconnect();
  }, [createConnection, onMessage]);

  return <h1>Welcome to the {roomId} room!</h1>;
}
```

```js src/chat.js
export function createEncryptedConnection({ serverUrl, roomId }) {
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
      console.log('✅ 🔐 Connecting to "' + roomId + '" room... (encrypted)');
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
      console.log('❌ 🔐 Disconnected from "' + roomId + '" room (encrypted)');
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

export function createUnencryptedConnection({ serverUrl, roomId }) {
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
      console.log('✅ Connecting to "' + roomId + '" room (unencrypted)...');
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
      console.log('❌ Disconnected from "' + roomId + '" room (unencrypted)');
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
label, button { display: block; margin-bottom: 5px; }
```

:::info[交互示例]
[前往 React 官方文档运行或编辑示例 ↗](https://react.dev/learn/removing-effect-dependencies#fix-a-reconnecting-chat-again)
:::

::::details[查看答案]

正确的解决办法不止一种，下面是其中一种。

在原始示例中，切换主题会创建并向下传递不同的 `onMessage` 和 `createConnection` 函数。由于 Effect 依赖这些函数，所以每次切换主题时聊天室都会重新连接。

要解决 `onMessage` 引起的问题，需要将它包裹成 Effect Event：

```js {1,2,6}
export default function ChatRoom({ roomId, createConnection, onMessage }) {
  const onReceiveMessage = useEffectEvent(onMessage);

  useEffect(() => {
    const connection = createConnection();
    connection.on('message', (msg) => onReceiveMessage(msg));
    // ...
```

与 `onMessage` prop 不同，`onReceiveMessage` Effect Event 不具有响应性。这就是它不必成为 Effect 依赖项的原因。因此，`onMessage` 变化时就不会导致聊天室重新连接。

不能用相同的方式处理 `createConnection`，因为它*应该*具有响应性。用户在加密和未加密连接之间切换时，或者切换当前聊天室时，你*确实希望* Effect 再次触发。不过，由于 `createConnection` 是函数，无法确认它读取的信息是否*实际上*发生了变化。为了解决这个问题，不要从 `App` 组件向下传递 `createConnection`，改为直接传递原始的 `roomId` 和 `isEncrypted` 值：

```js {2-3}
      <ChatRoom
        roomId={roomId}
        isEncrypted={isEncrypted}
        onMessage={msg => {
          showNotification('New message: ' + msg, isDark ? 'dark' : 'light');
        }}
      />
```

现在可以将 `createConnection` 函数移入 Effect *内部*，而不是从 `App` 向下传递：

```js {1-4,6,10-20}
import {
  createEncryptedConnection,
  createUnencryptedConnection,
} from './chat.js';

export default function ChatRoom({ roomId, isEncrypted, onMessage }) {
  const onReceiveMessage = useEffectEvent(onMessage);

  useEffect(() => {
    function createConnection() {
      const options = {
        serverUrl: 'https://localhost:1234',
        roomId: roomId
      };
      if (isEncrypted) {
        return createEncryptedConnection(options);
      } else {
        return createUnencryptedConnection(options);
      }
    }
    // ...
```

经过这两处修改，Effect 不再依赖任何函数值：

```js {1,8,10,21}
export default function ChatRoom({ roomId, isEncrypted, onMessage }) { // Reactive values
  const onReceiveMessage = useEffectEvent(onMessage); // Not reactive

  useEffect(() => {
    function createConnection() {
      const options = {
        serverUrl: 'https://localhost:1234',
        roomId: roomId // Reading a reactive value
      };
      if (isEncrypted) { // Reading a reactive value
        return createEncryptedConnection(options);
      } else {
        return createUnencryptedConnection(options);
      }
    }

    const connection = createConnection();
    connection.on('message', (msg) => onReceiveMessage(msg));
    connection.connect();
    return () => connection.disconnect();
  }, [roomId, isEncrypted]); // ✅ All dependencies declared
```

因此，只有发生有意义的变化（`roomId` 或 `isEncrypted`）时，聊天室才会重新连接：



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

```js src/App.js
import { useState } from 'react';
import ChatRoom from './ChatRoom.js';

import { showNotification } from './notifications.js';

export default function App() {
  const [isDark, setIsDark] = useState(false);
  const [roomId, setRoomId] = useState('general');
  const [isEncrypted, setIsEncrypted] = useState(false);

  return (
    <>
      <label>
        <input
          type="checkbox"
          checked={isDark}
          onChange={e => setIsDark(e.target.checked)}
        />
        Use dark theme
      </label>
      <label>
        <input
          type="checkbox"
          checked={isEncrypted}
          onChange={e => setIsEncrypted(e.target.checked)}
        />
        Enable encryption
      </label>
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
        isEncrypted={isEncrypted}
        onMessage={msg => {
          showNotification('New message: ' + msg, isDark ? 'dark' : 'light');
        }}
      />
    </>
  );
}
```

```js src/ChatRoom.js active
import { useState, useEffect } from 'react';
import { useEffectEvent } from 'react';
import {
  createEncryptedConnection,
  createUnencryptedConnection,
} from './chat.js';

export default function ChatRoom({ roomId, isEncrypted, onMessage }) {
  const onReceiveMessage = useEffectEvent(onMessage);

  useEffect(() => {
    function createConnection() {
      const options = {
        serverUrl: 'https://localhost:1234',
        roomId: roomId
      };
      if (isEncrypted) {
        return createEncryptedConnection(options);
      } else {
        return createUnencryptedConnection(options);
      }
    }

    const connection = createConnection();
    connection.on('message', (msg) => onReceiveMessage(msg));
    connection.connect();
    return () => connection.disconnect();
  }, [roomId, isEncrypted]);

  return <h1>Welcome to the {roomId} room!</h1>;
}
```

```js src/chat.js
export function createEncryptedConnection({ serverUrl, roomId }) {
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
      console.log('✅ 🔐 Connecting to "' + roomId + '" room... (encrypted)');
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
      console.log('❌ 🔐 Disconnected from "' + roomId + '" room (encrypted)');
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

export function createUnencryptedConnection({ serverUrl, roomId }) {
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
      console.log('✅ Connecting to "' + roomId + '" room (unencrypted)...');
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
      console.log('❌ Disconnected from "' + roomId + '" room (unencrypted)');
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
label, button { display: block; margin-bottom: 5px; }
```

:::info[交互示例]
[前往 React 官方文档运行或编辑示例 ↗](https://react.dev/learn/removing-effect-dependencies#fix-a-reconnecting-chat-again)
:::

::::
