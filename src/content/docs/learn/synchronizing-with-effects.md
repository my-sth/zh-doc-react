---
title: "使用 Effect 同步"
slug: "learn/synchronizing-with-effects"
original: "https://react.dev/learn/synchronizing-with-effects"
sourceHash: "64a36b73ed2aeac4822f32fb609255562c6e66890f0bb149394eacd4a9c606e7"
---

有些组件需要与外部系统同步。例如，你可能想根据 React 的 state 控制非 React 组件、建立服务器连接，或者在组件出现在屏幕上时发送分析日志。*Effect* 让你可以在渲染之后执行一些代码，从而将组件与 React 之外的某个系统同步。

:::info[你将学习]
- 什么是 Effect
- Effect 和事件有什么区别
- 如何在组件中声明 Effect
- 如何跳过不必要的 Effect 重新运行
- 为什么开发环境中 Effect 会运行两次，以及如何修复问题
:::

## Effect 是什么？它与事件有何区别？ {#what-are-effects-and-how-are-they-different-from-events}

在了解 Effect 之前，需要熟悉 React 组件内的两类逻辑：

- **渲染代码**（在[描述用户界面](/zh-doc-react/learn/describing-the-ui/)中介绍过）位于组件顶层。在这里，你获取 props 和 state，对它们进行转换，并返回希望显示在屏幕上的 JSX。[渲染代码必须是纯净的](/zh-doc-react/learn/keeping-components-pure/)。就像数学公式一样，它只应*计算*结果，不应执行任何其他操作。
- **事件处理函数**（在[添加交互](/zh-doc-react/learn/adding-interactivity/)中介绍过）是嵌套在组件中的函数，它们*执行*操作，而不仅仅是计算结果。事件处理函数可能更新输入框、提交 HTTP POST 请求以购买商品，或让用户跳转到另一个界面。事件处理函数包含由特定用户操作（例如点击按钮或输入文字）引发的[“副作用”](https://en.wikipedia.org/wiki/Side_effect_(computer_science))（改变程序状态）。

有时，这还不够。设想一个 `ChatRoom` 组件，每当它显示在屏幕上时，就必须连接到聊天服务器。连接服务器并不是纯计算（它属于副作用），因此不能在渲染期间发生。然而，并不存在某个引发 `ChatRoom` 显示的特定单一事件，比如一次点击。

***Effect* 让你能够指定由渲染本身、而不是某个特定事件引发的副作用。** 在聊天室中发送一条消息属于*事件*，因为它是由用户点击某个特定按钮直接引发的。而建立服务器连接属于*Effect*，因为无论是什么交互使组件出现，都应该建立连接。Effect 在屏幕更新之后、[提交](/zh-doc-react/learn/render-and-commit/)结束时运行。这是让 React 组件与某个外部系统（例如网络或第三方库）同步的好时机。

:::tip[注意]
在此处及本文后续内容中，大写开头的“Effect”特指 React 中上述定义，即由渲染引发的副作用。如果指的是更广泛的编程概念，我们将使用“副作用”（side effect）这个词。
:::

## 你可能不需要 Effect {#you-might-not-need-an-effect}

**不要急着给组件添加 Effect。** 请记住，Effect 通常用于“走出” React 代码，与某个*外部*系统保持同步，例如浏览器 API、第三方部件、网络等。如果你的 Effect 只是根据其他 state 调整某些 state，[你可能根本不需要 Effect](/zh-doc-react/learn/you-might-not-need-an-effect/)。

## 如何编写 Effect {#how-to-write-an-effect}

编写 Effect 时，请遵循以下三个步骤：

1. **声明 Effect。** 默认情况下，Effect 将在每次[提交](/zh-doc-react/learn/render-and-commit/)之后运行。
2. **指定 Effect 的依赖项。** 大多数 Effect 应该仅在*必要时*重新运行，而不是每次渲染之后都运行。例如，淡入动画应该仅在组件出现时触发。连接和断开聊天室应该仅在组件出现和消失时或聊天室改变时发生。你将学习如何通过指定*依赖项*来控制这个行为。
3. **必要时添加清理操作。** 有些 Effect 需要指定如何停止、撤销或清理正在执行的操作。例如，“连接”需要“断开连接”，“订阅”需要“取消订阅”，“获取数据”需要“取消”或“忽略”。你将学习如何通过返回*清理函数*来实现这些操作。

让我们逐一详细了解这些步骤。

### 第一步：声明 Effect {#step-1-declare-an-effect}

要在组件中声明 Effect，首先从 React 导入 [`useEffect` Hook](/zh-doc-react/reference/react/useEffect/)：

```js
import { useEffect } from 'react';
```

然后，在组件顶层调用它，并将一些代码放入 Effect 内：

```js {2-4}
function MyComponent() {
  useEffect(() => {
    // Code here will run after *every* render
  });
  return <div />;
}
```

每次组件渲染时，React 都会更新屏幕，*然后*运行 `useEffect` 中的代码。换句话说，**`useEffect` 会将一段代码的执行“延迟”到此次渲染反映在屏幕上之后。**

来看看如何利用 Effect 与外部系统同步。考虑一个名为 `<VideoPlayer>` 的 React 组件。如果可以通过传入 `isPlaying` prop 来控制播放或暂停，就很方便：

```js
<VideoPlayer isPlaying={isPlaying} />;
```

你的自定义 `VideoPlayer` 组件渲染浏览器内置的 [`<video>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/video) 标签：

```js
function VideoPlayer({ src, isPlaying }) {
  // TODO: do something with isPlaying
  return <video src={src} />;
}
```

不过，浏览器的 `<video>` 标签并没有 `isPlaying` prop。控制它的唯一方式是手动调用其 DOM 元素上的 [`play()`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLMediaElement/play) 和 [`pause()`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLMediaElement/pause) 方法。**你需要将 `isPlaying` prop 的值（表示视频当前*应该*播放还是暂停）与 `play()` 和 `pause()` 之类的调用同步起来。**

首先，需要[获得引用](/zh-doc-react/learn/manipulating-the-dom-with-refs/)指向 `<video>` DOM 节点。

你可能会想在渲染期间调用 `play()` 或 `pause()`，但这是不正确的：

```js {expectedErrors: {'react-compiler': [7, 9]}}
import { useState, useRef, useEffect } from 'react';

function VideoPlayer({ src, isPlaying }) {
  const ref = useRef(null);

  if (isPlaying) {
    ref.current.play();  // Calling these while rendering isn't allowed.
  } else {
    ref.current.pause(); // Also, this crashes.
  }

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
[前往 React 官方文档运行示例 ↗](https://react.dev/learn/synchronizing-with-effects#step-1-declare-an-effect)
:::

这段代码不正确的原因在于，它试图在渲染期间对 DOM 节点执行某些操作。在 React 中，[渲染应该是纯计算](/zh-doc-react/learn/keeping-components-pure/)，只负责计算 JSX，不应包含修改 DOM 等副作用。

此外，第一次调用 `VideoPlayer` 时，它的 DOM 尚不存在！此时没有 DOM 节点可供调用 `play()` 或 `pause()`，因为在你返回 JSX 之前，React 不知道应该创建怎样的 DOM。

这里的解决办法是**使用 `useEffect` 包裹副作用，将其移出渲染计算过程：**

```js {6,12}
import { useEffect, useRef } from 'react';

function VideoPlayer({ src, isPlaying }) {
  const ref = useRef(null);

  useEffect(() => {
    if (isPlaying) {
      ref.current.play();
    } else {
      ref.current.pause();
    }
  });

  return <video ref={ref} src={src} loop playsInline />;
}
```

把 DOM 更新包裹到 Effect 内，你就可以让 React 先更新屏幕，然后才运行 Effect。

当 `VideoPlayer` 组件渲染时（无论是第一次渲染还是重新渲染），会发生几件事。首先，React 更新屏幕，确保 DOM 内存在具有正确 props 的 `<video>` 标签。然后 React 运行 Effect。最后，Effect 根据 `isPlaying` 的值调用 `play()` 或 `pause()`。

多次按下播放/暂停按钮，观察视频播放器如何与 `isPlaying` 的值保持同步：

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
  });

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
[前往 React 官方文档运行示例 ↗](https://react.dev/learn/synchronizing-with-effects#step-1-declare-an-effect)
:::

在这个例子中，你让 React state 与之同步的“外部系统”是浏览器媒体 API。你可以用类似的方式把遗留的非 React 代码（例如 jQuery 插件）包装成声明式的 React 组件。

注意，在实践中，控制视频播放器要复杂得多。调用 `play()` 可能失败，用户可能使用浏览器内置控件播放或暂停，等等。这个示例经过了高度简化，并不完整。

:::warning[易错点]
默认情况下，Effect 在*每次*渲染之后运行。这就是下面的代码会**产生无限循环**的原因：

```js
const [count, setCount] = useState(0);
useEffect(() => {
  setCount(count + 1);
});
```

Effect 是渲染的*结果*，而设置 state 会*触发*渲染。在 Effect 中立即设置 state 就好比将电源插座插入它自身。Effect 运行并设置 state，引发组件重新渲染，然后又使 Effect 运行并再次设置 state，引发又一次重新渲染，循环往复。

Effect 通常应该用于将组件与某个*外部*系统同步。如果没有外部系统，只是想根据其他 state 调整某些 state，[你可能不需要 Effect](/zh-doc-react/learn/you-might-not-need-an-effect/)。
:::

### 第二步：指定 Effect 的依赖项 {#step-2-specify-the-effect-dependencies}

默认情况下，Effect 在*每次*渲染之后运行。通常，**这并不是你想要的：**

- 有时这会导致运行缓慢。与外部系统同步不一定能瞬间完成，因此你可能希望仅在必要时才同步。例如，你不会希望每次按键都重新连接聊天服务器。
- 有时这样做是错误的。例如，你不会希望每次按键都触发组件的淡入动画。动画仅应在组件第一次出现时播放一次。

为演示此问题，下面是前一个示例，其中添加了几处 `console.log` 调用和一个更新父组件 state 的文本输入框。注意输入文本会使 Effect 重新运行：

```js
import { useState, useRef, useEffect } from 'react';

function VideoPlayer({ src, isPlaying }) {
  const ref = useRef(null);

  useEffect(() => {
    if (isPlaying) {
      console.log('Calling video.play()');
      ref.current.play();
    } else {
      console.log('Calling video.pause()');
      ref.current.pause();
    }
  });

  return <video ref={ref} src={src} loop playsInline />;
}

export default function App() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [text, setText] = useState('');
  return (
    <>
      <input value={text} onChange={e => setText(e.target.value)} />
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
input, button { display: block; margin-bottom: 20px; }
video { width: 250px; }
```

:::info[交互示例]
[前往 React 官方文档运行示例 ↗](https://react.dev/learn/synchronizing-with-effects#step-2-specify-the-effect-dependencies)
:::

可以将一个*依赖项*数组作为调用 `useEffect` 时的第二个参数，告诉 React **跳过不必要的 Effect 重新运行**。先尝试在上述示例第 14 行添加一个空的 `[]` 数组：

```js {3}
  useEffect(() => {
    // ...
  }, []);
```

你将看到一条错误消息：`React Hook useEffect has a missing dependency: 'isPlaying'`：

```js
import { useState, useRef, useEffect } from 'react';

function VideoPlayer({ src, isPlaying }) {
  const ref = useRef(null);

  useEffect(() => {
    if (isPlaying) {
      console.log('Calling video.play()');
      ref.current.play();
    } else {
      console.log('Calling video.pause()');
      ref.current.pause();
    }
  }, []); // This causes an error

  return <video ref={ref} src={src} loop playsInline />;
}

export default function App() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [text, setText] = useState('');
  return (
    <>
      <input value={text} onChange={e => setText(e.target.value)} />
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
input, button { display: block; margin-bottom: 20px; }
video { width: 250px; }
```

:::info[交互示例]
[前往 React 官方文档运行示例 ↗](https://react.dev/learn/synchronizing-with-effects#step-2-specify-the-effect-dependencies)
:::

问题在于，Effect 内部的代码需要*依赖* `isPlaying` prop 来决定该做什么，却没有显式声明这个依赖项。要修复此问题，将 `isPlaying` 添加到依赖项数组中：

```js {2,7}
  useEffect(() => {
    if (isPlaying) { // It's used here...
      // ...
    } else {
      // ...
    }
  }, [isPlaying]); // ...so it must be declared here!
```

现在所有依赖项都已经声明了，所以没有错误。将 `[isPlaying]` 指定为依赖项数组，可以告诉 React：如果 `isPlaying` 与上一次渲染时相同，就跳过此次 Effect 的重新运行。这样一来，在输入框中输入文字不会导致 Effect 重新运行，但按下播放/暂停按钮则会：

```js
import { useState, useRef, useEffect } from 'react';

function VideoPlayer({ src, isPlaying }) {
  const ref = useRef(null);

  useEffect(() => {
    if (isPlaying) {
      console.log('Calling video.play()');
      ref.current.play();
    } else {
      console.log('Calling video.pause()');
      ref.current.pause();
    }
  }, [isPlaying]);

  return <video ref={ref} src={src} loop playsInline />;
}

export default function App() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [text, setText] = useState('');
  return (
    <>
      <input value={text} onChange={e => setText(e.target.value)} />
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
input, button { display: block; margin-bottom: 20px; }
video { width: 250px; }
```

:::info[交互示例]
[前往 React 官方文档运行示例 ↗](https://react.dev/learn/synchronizing-with-effects#step-2-specify-the-effect-dependencies)
:::

依赖项数组可以包含多个依赖项。只有当你指定的*所有*依赖项的值与上一次渲染时完全相同，React 才会跳过重新运行 Effect。React 使用 [`Object.is`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/is) 比较依赖项的值。详情请参阅 [`useEffect` 参考文档](/zh-doc-react/reference/react/useEffect/#reference)。

**注意，你无法“选择”依赖项。** 如果你指定的依赖项与 React 根据 Effect 内的代码所预期的依赖项不符，就会收到代码检查错误。这有助于发现代码中的许多错误。如果不希望某些代码重新运行，可以[*修改 Effect 代码自身*，使其不再“需要”那个依赖项](/zh-doc-react/learn/lifecycle-of-reactive-effects/#what-to-do-when-you-dont-want-to-re-synchronize)。

:::warning[易错点]
没有依赖项数组和传入*空的* `[]` 依赖项数组，行为有所不同：

```js {3,7,11}
useEffect(() => {
  // This runs after every render
});

useEffect(() => {
  // This runs only on mount (when the component appears)
}, []);

useEffect(() => {
  // This runs on mount *and also* if either a or b have changed since the last render
}, [a, b]);
```

下一步我们会详细了解“挂载”的含义。
:::

:::details[深入了解]
#### 为什么依赖项数组中省略了 ref？ {#why-was-the-ref-omitted-from-the-dependency-array}

此 Effect *既*使用了 `ref`，*又*使用了 `isPlaying`，但是仅声明了 `isPlaying` 这个依赖项：

```js {9}
function VideoPlayer({ src, isPlaying }) {
  const ref = useRef(null);
  useEffect(() => {
    if (isPlaying) {
      ref.current.play();
    } else {
      ref.current.pause();
    }
  }, [isPlaying]);
```

这是因为 `ref` 对象具有*稳定的标识*：React 保证每次渲染期间，来自同一个 `useRef` 调用的都会是[同一个对象](/zh-doc-react/reference/react/useRef/#returns)。它从不改变，所以它本身不会引起 Effect 的重新运行。因此，是否将它包含进去都没有关系。将它包含进去也没问题：

```js {9}
function VideoPlayer({ src, isPlaying }) {
  const ref = useRef(null);
  useEffect(() => {
    if (isPlaying) {
      ref.current.play();
    } else {
      ref.current.pause();
    }
  }, [isPlaying, ref]);
```

`useState` 返回的 [`set` 函数](/zh-doc-react/reference/react/useState/#setstate) 也具有稳定的标识，所以你也经常会看到它们从依赖项中省略。如果代码检查工具允许省略某个依赖项而不报错，那么可以放心这么做。

只有在代码检查工具能够“看出”对象是稳定的时候，才可以省略始终稳定的依赖项。例如，如果 `ref` 是从父组件传入的，就必须将其指定在依赖项数组中。不过，这样做是合理的，因为你无法知道父组件是否始终传入同一个 ref，还是根据条件在多个 ref 中选择一个传入。因此，Effect *确实*会依赖于传入的是哪个 ref。
:::

### 第三步：必要时添加清理操作 {#step-3-add-cleanup-if-needed}

考虑另一个示例。你正在编写一个 `ChatRoom` 组件，它需要在出现时连接聊天服务器。你获得一个 `createConnection()` API，它返回一个具有 `connect()` 和 `disconnect()` 方法的对象。如何让组件在展示给用户期间始终保持连接？

先编写 Effect 的逻辑：

```js
useEffect(() => {
  const connection = createConnection();
  connection.connect();
});
```

每次重新渲染之后都连接到聊天服务器会很慢，所以添加依赖项数组：

```js {4}
useEffect(() => {
  const connection = createConnection();
  connection.connect();
}, []);
```

**Effect 内的代码没有使用任何 props 或 state，因此依赖项数组是（空的）`[]`。这告诉 React 仅在组件“挂载”时（即首次出现在屏幕上时）运行这段代码。**

让我们试着运行这段代码：

```js
import { useEffect } from 'react';
import { createConnection } from './chat.js';

export default function ChatRoom() {
  useEffect(() => {
    const connection = createConnection();
    connection.connect();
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

:::info[交互示例]
[前往 React 官方文档运行示例 ↗](https://react.dev/learn/synchronizing-with-effects#step-3-add-cleanup-if-needed)
:::

此 Effect 仅在挂载时运行，所以你可能希望控制台只打印一次 `"✅ Connecting..."`。**然而，查看控制台时会发现 `"✅ Connecting..."` 打印了两次。为什么会这样？**

想象 `ChatRoom` 组件是某个具有许多不同界面的较大应用的一部分。用户首先来到 `ChatRoom` 页面。组件挂载并调用 `connection.connect()`。然后用户跳转到另一个界面（例如 Settings 设置页面），`ChatRoom` 组件卸载。最后用户点击返回，`ChatRoom` 再次挂载。这样将建立第二个连接——但第一个连接从未被销毁！用户在应用中不断导航，连接就会不断累积。

如果不进行大量手动测试，这类错误很容易被遗漏。为了帮助你快速发现错误，React 在开发环境下会在每个组件初次挂载后，立即再重新挂载一次。

看到 `"✅ Connecting..."` 日志出现两次，可以帮助你注意到真正的问题：代码没有在组件卸载时关闭连接。

要修复此问题，请从 Effect 中返回一个*清理函数*：

```js {4-6}
  useEffect(() => {
    const connection = createConnection();
    connection.connect();
    return () => {
      connection.disconnect();
    };
  }, []);
```

React 会在 Effect 每次再次运行之前调用清理函数，并在组件卸载（即被移除）时最后再调用一次。来看看实现清理函数后会发生什么：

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

:::info[交互示例]
[前往 React 官方文档运行示例 ↗](https://react.dev/learn/synchronizing-with-effects#step-3-add-cleanup-if-needed)
:::

现在开发环境中会得到三条控制台日志：

1. `"✅ Connecting..."`
2. `"❌ Disconnected."`
3. `"✅ Connecting..."`

**这才是开发环境下的正确行为。** 通过重新挂载组件，React 验证了跳转离开再返回不会使代码出错。断开连接再重新连接正是应该发生的！如果清理操作实现得当，那么运行 Effect 一次，或者先运行、清理、再运行，用户都不会感受到任何差别。之所以多了一对连接/断开连接调用，是因为 React 正在开发环境下主动探测代码中的错误。这是正常的，不要试图让它消失！

**在生产环境中，你只会看到一次 `"✅ Connecting..."` 输出。** 重新挂载组件只在开发环境下发生，用来帮助你发现需要清理的 Effect。可以关闭[严格模式](/zh-doc-react/reference/react/StrictMode/)来取消这种开发环境行为，但我们建议保持开启。这能让你发现许多像上述那样的错误。

## 如何处理 Effect 在开发环境中触发两次？ {#how-to-handle-the-effect-firing-twice-in-development}

React 有意在开发环境中重新挂载组件，以发现上一个示例中的错误。**正确的问题并不是“如何让 Effect 运行一次”，而是“如何修复 Effect，使其在重新挂载之后也能正常工作”。**

通常，答案是实现清理函数。清理函数应停止或撤销 Effect 正在执行的任何操作。一个经验法则是：用户不应该能区分运行一次 Effect（生产环境下的行为）和 _建立 → 清理 → 再次建立_ 的过程（开发环境下的行为）。

你编写的大多数 Effect 都会属于下列某种常见模式。

:::warning[易错点]
#### 不要使用 ref 阻止 Effect 触发 {#dont-use-refs-to-prevent-effects-from-firing}

为避免开发环境中的 Effect 触发两次，一个常见的错误是使用 `ref` 阻止 Effect 运行多次。例如，你可能会用 `useRef` “修复”上述问题：

```js {1,3-4}
  const connectionRef = useRef(null);
  useEffect(() => {
    // 🚩 This wont fix the bug!!!
    if (!connectionRef.current) {
      connectionRef.current = createConnection();
      connectionRef.current.connect();
    }
  }, []);
```

这让你在开发环境下只看到一次 `"✅ Connecting..."`，但没有解决真正的问题。

当用户跳转离开时，连接依然不会关闭；用户返回时，就会创建新连接。用户在应用中不断导航，连接会不断累积，与“修复”之前的行为完全一样。

要修复这个错误，仅仅让 Effect 运行一次是不够的。Effect 需要在重新挂载后仍然正常工作，这意味着需要像上面的解决方案一样清理连接。

查看下面的示例，了解如何处理常见模式。
:::

### 控制非 React 部件 {#controlling-non-react-widgets}

有时候需要添加并非用 React 编写的 UI 部件。例如，假设你在页面中添加地图组件，它具有 `setZoomLevel()` 方法，而你希望其缩放等级与 React 代码中的 `zoomLevel` state 变量保持同步。Effect 会类似于这样：

```js
useEffect(() => {
  const map = mapRef.current;
  map.setZoomLevel(zoomLevel);
}, [zoomLevel]);
```

注意，这种情况下不需要清理操作。在开发环境下 React 会调用 Effect 两次，但这没有问题，因为使用相同的值调用两次 `setZoomLevel` 不会产生任何额外效果。它可能略慢一些，不过没有关系，因为生产环境中不会无端重新挂载。

某些 API 可能不允许连续调用两次。例如，内置 [`<dialog>`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLDialogElement) 元素的 [`showModal`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLDialogElement/showModal) 方法，在调用两次时将抛出错误。实现清理函数，让它关闭对话框：

```js {4}
useEffect(() => {
  const dialog = dialogRef.current;
  dialog.showModal();
  return () => dialog.close();
}, []);
```

开发环境下，Effect 将首先调用 `showModal()`，接着立即调用 `close()`，然后再次调用 `showModal()`。这与生产环境中仅调用一次 `showModal()` 的用户可见行为相同。

### 订阅事件 {#subscribing-to-events}

如果 Effect 订阅了某些事物，那么清理函数就应该取消订阅：

```js {6}
useEffect(() => {
  function handleScroll(e) {
    console.log(window.scrollX, window.scrollY);
  }
  window.addEventListener('scroll', handleScroll);
  return () => window.removeEventListener('scroll', handleScroll);
}, []);
```

在开发环境下，Effect 将调用 `addEventListener()`，紧接着立即调用 `removeEventListener()`，随后再次使用同一个处理函数调用 `addEventListener()`。因此，同一时刻只有一个有效的订阅。这与生产环境下仅调用一次 `addEventListener()` 的用户可见行为相同。

### 触发动画 {#triggering-animations}

如果 Effect 以动画形式展示某些内容，清理函数就应该将动画重置到初始值：

```js {4-6}
useEffect(() => {
  const node = ref.current;
  node.style.opacity = 1; // Trigger the animation
  return () => {
    node.style.opacity = 0; // Reset to the initial value
  };
}, []);
```

在开发环境下，不透明度会被设为 `1`，然后设为 `0`，再设为 `1`。这应该与直接将其设为 `1`（生产环境中的行为）产生相同的用户可见结果。如果使用支持补间动画的第三方动画库，清理函数就应将动画时间轴重置到初始状态。

### 获取数据 {#fetching-data}

如果 Effect 获取某些数据，清理函数就应该[中止请求](https://developer.mozilla.org/en-US/docs/Web/API/AbortController)或忽略请求结果：

```js {2,6,13-15}
useEffect(() => {
  let ignore = false;

  async function startFetching() {
    const json = await fetchTodos(userId);
    if (!ignore) {
      setTodos(json);
    }
  }

  startFetching();

  return () => {
    ignore = true;
  };
}, [userId]);
```

你无法“撤销”已经发生的网络请求，但清理函数应确保*已经不再相关*的请求不会继续影响应用。如果 `userId` 从 `'Alice'` 变为 `'Bob'`，清理函数应确保即使 `'Alice'` 的响应在 `'Bob'` 之后到达，也会被忽略。

**在开发环境下，你将在网络（Network）面板中看到两次获取请求。** 这并不是错误。使用上述做法，第一个 Effect 会立即得到清理，因此它自己那一份 `ignore` 变量将被设为 `true`。即使存在额外请求，得益于 `if (!ignore)` 检查，它也不会影响 state。

**在生产环境中，只会有一次请求。** 如果开发环境中的第二次请求让你困扰，最佳解决方式是使用能够在组件之间对请求去重并缓存响应结果的方案：

```js
function TodoList() {
  const todos = useSomeDataLibrary(`/api/user/${userId}/todos`);
  // ...
```

这样不仅能改善开发体验，也会让应用感觉更加快速。例如，用户按返回按钮时不必再次等待某些数据加载，因为数据已经缓存。你可以自己实现类似的缓存，也可以使用众多替代方案来避免在 Effect 中手动获取数据。

:::details[深入了解]
#### 有哪些可以替代在 Effect 中获取数据的好方法？ {#what-are-good-alternatives-to-data-fetching-in-effects}

在 Effect 中编写 `fetch` 调用是[一种流行的数据获取方式](https://www.robinwieruch.de/react-hooks-fetch-data/)，尤其在纯客户端应用中。不过，这种做法非常依赖手工实现，并存在明显的缺点：

- **Effect 不在服务端运行。** 这意味着初次服务端渲染的 HTML 只包含没有数据的加载状态。客户端设备必须下载全部 JavaScript 并渲染应用，结果才发现接下来需要加载数据。这种做法效率不高。
- **直接在 Effect 中获取数据容易造成“网络瀑布”。** 渲染父组件，获取一些数据，再渲染子组件，接着它们才开始获取自身的数据。如果网络不是很快，这明显比并行获取所有数据慢得多。
- **直接在 Effect 中获取数据通常意味着不会预加载或缓存数据。** 例如，如果组件卸载后又重新挂载，就不得不重新获取数据。
- **开发体验并不友好。** 要编写不存在[竞态条件](https://maxrozen.com/race-conditions-fetching-data-react-with-useeffect)等错误的 `fetch` 调用，需要大量样板代码。

这些缺点并非 React 所独有。无论使用哪个库，在挂载时获取数据都会面临这些问题。和路由一样，做好数据获取并不简单，因此我们推荐以下方式：

- **如果使用了[框架](/zh-doc-react/learn/creating-a-react-app/#full-stack-frameworks)，请使用其内置的数据获取机制。** 现代 React 框架集成的数据获取机制效率很高，并且不存在上述问题。
- **否则，考虑使用或构建客户端缓存。** 流行的开源方案包括 [TanStack Query](https://tanstack.com/query/latest)、[useSWR](https://swr.vercel.app/) 和 [React Router](https://reactrouter.com/)。你也可以自行实现这种方案，在底层继续使用 Effect，但增加请求去重、响应缓存，以及避免网络瀑布（通过预加载数据或将数据需求提升到路由）等逻辑。

如果这两种方式都不适合你，也可以继续直接在 Effect 中获取数据。
:::

### 发送分析数据 {#sending-analytics}

考虑下面这段代码，它在页面被访问时发送一个分析事件：

```js
useEffect(() => {
  logVisit(url); // Sends a POST request
}, [url]);
```

在开发环境下，每个 URL 会触发两次 `logVisit` 调用，因此你可能会忍不住试图修复这个问题。**我们建议保持代码原样。** 与之前的例子类似，调用一次和调用两次之间不存在*用户可见的*行为差异。从实际使用角度看，`logVisit` 在开发环境下本就不应该执行任何操作，因为你不希望开发设备产生的日志影响生产指标。另外，每次保存组件文件时组件都会重新挂载，因此在开发环境下本来就会多记录访问。

**在生产环境下，不会出现重复的访问日志。**

要调试正在发送的分析事件，可以将应用部署到预发布环境（以生产模式运行），或暂时退出[严格模式](/zh-doc-react/reference/react/StrictMode/)，关闭仅开发环境下的重新挂载检查。也可以从路由变化事件处理函数发送分析数据，而不是从 Effect 发送。为了获得更精确的分析数据，可以使用 [Intersection Observer](https://developer.mozilla.org/en-US/docs/Web/API/Intersection_Observer_API) 来追踪哪些组件位于视口内，以及它们持续可见的时间。

### 不属于 Effect：初始化应用 {#not-an-effect-initializing-the-application}

某些逻辑只应该在应用启动时运行一次。可以将它放在组件之外：

```js {2-3}
if (typeof window !== 'undefined') { // Check if we're running in the browser.
  checkAuthToken();
  loadDataFromLocalStorage();
}

function App() {
  // ...
}
```

这保证了此类逻辑在浏览器加载页面之后只运行一次。

### 不属于 Effect：购买商品 {#not-an-effect-buying-a-product}

有时，即便编写了清理函数，仍然无法防止运行 Effect 两次所导致的用户可见后果。例如，Effect 可能发送类似购买商品的 POST 请求：

```js {2-3}
useEffect(() => {
  // 🔴 Wrong: This Effect fires twice in development, exposing a problem in the code.
  fetch('/api/buy', { method: 'POST' });
}, []);
```

你不会希望买两次商品。不过，这也正是不能将该逻辑放入 Effect 中的原因。如果用户跳转到另一个页面，再点击返回会怎么样？Effect 会再次运行。你并不希望用户*访问*页面时购买商品，而是希望用户*点击* Buy 按钮时购买商品。

购买商品并不是渲染引起的，而是由某个特定交互引发的。只有用户按下按钮时才应该执行购买。**删除此 Effect，并将 `/api/buy` 请求移入 Buy 按钮的事件处理函数：**

```js {2-3}
  function handleClick() {
    // ✅ Buying is an event because it is caused by a particular interaction.
    fetch('/api/buy', { method: 'POST' });
  }
```

**这个例子表明，如果重新挂载会破坏应用逻辑，通常意味着暴露了原本就存在的错误。** 从用户角度来看，访问一个页面，与访问该页面、点击链接然后按返回按钮再次查看该页面，应该没有区别。React 通过在开发环境中重新挂载一次组件，验证组件是否遵循此原则。

## 将所有内容结合起来 {#putting-it-all-together}

这个练习场可以帮助你对 Effect 在实践中的工作方式建立“感觉”。

此示例使用 [`setTimeout`](https://developer.mozilla.org/en-US/docs/Web/API/setTimeout)，在 Effect 运行三秒后安排控制台打印输入文字。清理函数会取消待执行的定时器。首先按下“Mount the component”：

```js
import { useState, useEffect } from 'react';

function Playground() {
  const [text, setText] = useState('a');

  useEffect(() => {
    function onTimeout() {
      console.log('⏰ ' + text);
    }

    console.log('🔵 Schedule "' + text + '" log');
    const timeoutId = setTimeout(onTimeout, 3000);

    return () => {
      console.log('🟡 Cancel "' + text + '" log');
      clearTimeout(timeoutId);
    };
  }, [text]);

  return (
    <>
      <label>
        What to log:{' '}
        <input
          value={text}
          onChange={e => setText(e.target.value)}
        />
      </label>
      <h1>{text}</h1>
    </>
  );
}

export default function App() {
  const [show, setShow] = useState(false);
  return (
    <>
      <button onClick={() => setShow(!show)}>
        {show ? 'Unmount' : 'Mount'} the component
      </button>
      {show && <hr />}
      {show && <Playground />}
    </>
  );
}
```

:::info[交互示例]
[前往 React 官方文档运行示例 ↗](https://react.dev/learn/synchronizing-with-effects#putting-it-all-together)
:::

开始时你会看到三条日志：`Schedule "a" log`、`Cancel "a" log` 和再次出现的 `Schedule "a" log`。三秒之后还会看到一条打印 `a` 的日志。如前所述，额外的调度/取消操作之所以成对出现，是因为 React 在开发环境中重新挂载组件一次，以验证清理操作是否实现得当。

现在编辑输入框，使之显示 `abc`。如果操作得足够快，会看到 `Schedule "ab" log` 紧接着是 `Cancel "ab" log` 和 `Schedule "abc" log`。**React 总会在下一次渲染的 Effect 运行之前，先清理上一次渲染的 Effect。** 因此，即使你快速输入文字，同一时刻也最多安排了一个定时器。多编辑几次输入框并观察控制台，感受 Effect 是怎样被清理的。

在输入框中输入一些内容，然后立即按下“Unmount the component”。注意，卸载时会清理最后一次渲染的 Effect。这里，在最后一个定时器有机会触发之前，就已经将其清除。

最后，编辑上述组件，将清理函数注释掉，使定时器不会被取消。试着快速输入 `abcde`。你预计三秒后会发生什么？定时器内的 `console.log(text)` 会打印*最新*的 `text`，产生五条 `abcde` 日志吗？试一试，检查自己的直觉！

三秒之后，你应该看到一连串日志（`a`、`ab`、`abc`、`abcd` 和 `abcde`），而不是五条 `abcde` 日志。**每个 Effect 都会“捕获”其对应渲染的 `text` 值。** `text` state 发生变化并不重要：来自 `text = 'ab'` 那次渲染的 Effect 永远都会看到 `'ab'`。换句话说，每次渲染的 Effect 彼此隔离。如果好奇其中原理，可以阅读[闭包](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Closures)相关知识。

:::details[深入了解]

#### 每次渲染都有自己的 Effect {#each-render-has-its-own-effects}

你可以将 `useEffect` 理解为给渲染输出“附加”了一段行为。考虑此 Effect：

```js
export default function ChatRoom({ roomId }) {
  useEffect(() => {
    const connection = createConnection(roomId);
    connection.connect();
    return () => connection.disconnect();
  }, [roomId]);

  return <h1>Welcome to {roomId}!</h1>;
}
```

来看看用户在应用内导航时，到底会发生什么。

#### 初次渲染 {#initial-render}

用户访问 `<ChatRoom roomId="general" />`。在脑中[将 `roomId` 替换为 `'general'`](/zh-doc-react/learn/state-as-a-snapshot/#rendering-takes-a-snapshot-in-time)：

```js
  // JSX for the first render (roomId = "general")
  return <h1>Welcome to general!</h1>;
```

**Effect *也是*渲染输出的一部分。** 初次渲染的 Effect 变为：

```js
  // Effect for the first render (roomId = "general")
  () => {
    const connection = createConnection('general');
    connection.connect();
    return () => connection.disconnect();
  },
  // Dependencies for the first render (roomId = "general")
  ['general']
```

React 运行这个 Effect，连接到 `'general'` 聊天室。

#### 依赖项相同的重新渲染 {#re-render-with-same-dependencies}

假设 `<ChatRoom roomId="general" />` 重新渲染。JSX 输出保持不变：

```js
  // JSX for the second render (roomId = "general")
  return <h1>Welcome to general!</h1>;
```

React 发现渲染输出没有改变，因此不会更新 DOM。

第二次渲染的 Effect 如下所示：

```js
  // Effect for the second render (roomId = "general")
  () => {
    const connection = createConnection('general');
    connection.connect();
    return () => connection.disconnect();
  },
  // Dependencies for the second render (roomId = "general")
  ['general']
```

React 将第二次渲染的 `['general']` 与第一次渲染的 `['general']` 进行比较。**因为所有依赖项都相同，所以 React 会*忽略*第二次渲染的 Effect。** 它永远不会被调用。

#### 依赖项不同的重新渲染 {#re-render-with-different-dependencies}

随后，用户访问 `<ChatRoom roomId="travel" />`。这次组件返回不同的 JSX：

```js
  // JSX for the third render (roomId = "travel")
  return <h1>Welcome to travel!</h1>;
```

React 更新 DOM，将 `"Welcome to general"` 改成 `"Welcome to travel"`。

第三次渲染的 Effect 如下所示：

```js
  // Effect for the third render (roomId = "travel")
  () => {
    const connection = createConnection('travel');
    connection.connect();
    return () => connection.disconnect();
  },
  // Dependencies for the third render (roomId = "travel")
  ['travel']
```

React 将第三次渲染的 `['travel']` 与第二次渲染的 `['general']` 进行比较。其中一个依赖项有所不同：`Object.is('travel', 'general')` 为 `false`。所以无法跳过此 Effect。

**在 React 应用第三次渲染的 Effect 之前，需要清理上一次*实际运行过的* Effect。** 第二次渲染的 Effect 已被跳过，因此 React 需要清理第一次渲染的 Effect。向上滚动到第一次渲染时，会看到它的清理过程会对使用 `createConnection('general')` 创建的连接调用 `disconnect()`，使应用与 `'general'` 聊天室断开连接。

此后，React 运行第三次渲染的 Effect，连接到 `'travel'` 聊天室。

#### 卸载 {#unmount}

最后，假设用户跳转离开，`ChatRoom` 组件卸载。React 运行最后一个 Effect 的清理函数。最后一个 Effect 来自第三次渲染。第三次渲染的清理操作会销毁 `createConnection('travel')` 建立的连接。因此应用与 `'travel'` 聊天室断开连接。

#### 仅开发环境下的行为 {#development-only-behaviors}

当[严格模式](/zh-doc-react/reference/react/StrictMode/)开启时，React 会在每个组件挂载后重新挂载一次（state 和 DOM 会被保留）。这[有助于发现需要清理的 Effect](#step-3-add-cleanup-if-needed)，并尽早暴露竞态条件等错误。此外，在开发环境下每当你保存文件时，React 也会重新挂载 Effect。这两种行为都只在开发环境下发生。
:::

:::tip[回顾]
- 与事件不同，Effect 由渲染本身而不是某个特定交互引起。
- Effect 可以让你将组件与某个外部系统（第三方 API、网络等）同步。
- 默认情况下，Effect 在每次渲染（包括初次渲染）之后运行。
- 如果 Effect 的所有依赖项的值与上次渲染时相同，React 就会跳过该 Effect。
- 你无法“选择”依赖项。它们由 Effect 内的代码决定。
- 空依赖项数组（`[]`）对应组件“挂载”，即被添加到屏幕上。
- 在严格模式中，React 会挂载组件两次（仅在开发环境下！），以对 Effect 进行压力测试。
- 如果 Effect 因重新挂载而出现错误，就需要实现清理函数。
- React 会在 Effect 下次运行之前以及卸载时调用清理函数。
:::

### 挑战

#### 挂载时聚焦文本框 {#focus-a-field-on-mount}

在此示例中，表单会渲染一个 `<MyInput />` 组件。

使用输入框的 [`focus()`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLElement/focus) 方法，使 `MyInput` 在出现在屏幕上时自动获得焦点。已有一份被注释掉的实现，但它不能正常工作。弄清原因并修复它。（如果你熟悉 `autoFocus` 属性，请假设它不存在：我们在从头重新实现相同的功能。）

```js src/MyInput.js active
import { useEffect, useRef } from 'react';

export default function MyInput({ value, onChange }) {
  const ref = useRef(null);

  // TODO: This doesn't quite work. Fix it.
  // ref.current.focus()

  return (
    <input
      ref={ref}
      value={value}
      onChange={onChange}
    />
  );
}
```

```js src/App.js hidden
import { useState } from 'react';
import MyInput from './MyInput.js';

export default function Form() {
  const [show, setShow] = useState(false);
  const [name, setName] = useState('Taylor');
  const [upper, setUpper] = useState(false);
  return (
    <>
      <button onClick={() => setShow(s => !s)}>{show ? 'Hide' : 'Show'} form</button>
      <br />
      <hr />
      {show && (
        <>
          <label>
            Enter your name:
            <MyInput
              value={name}
              onChange={e => setName(e.target.value)}
            />
          </label>
          <label>
            <input
              type="checkbox"
              checked={upper}
              onChange={e => setUpper(e.target.checked)}
            />
            Make it uppercase
          </label>
          <p>Hello, <b>{upper ? name.toUpperCase() : name}</b></p>
        </>
      )}
    </>
  );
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

:::info[交互示例]
[前往 React 官方文档进行挑战 ↗](https://react.dev/learn/synchronizing-with-effects#focus-a-field-on-mount)
:::

要确认你的解决方案正常工作，请按下“Show form”并确认输入框获得焦点（输入框高亮，光标位于其中）。按下“Hide form”，然后再次按下“Show form”。确认输入框再次高亮。

`MyInput` 应该只在*挂载时*获得焦点，而不是在每次渲染之后都获得焦点。要确认行为正确，按下“Show form”，然后反复勾选“Make it uppercase”复选框。点击复选框时*不应该*让其上方的输入框获得焦点。

:::details[参考答案]
渲染期间调用 `ref.current.focus()` 是错误的，因为它是一个*副作用*。副作用应当放进事件处理函数内，或者使用 `useEffect` 声明。在这种情况下，副作用是由组件出现本身*引发的*，而不是由某个特定交互引发，所以应将其放进 Effect 中。

要修复错误，用 Effect 声明包裹 `ref.current.focus()` 调用。接着，为确保 Effect 仅在挂载时运行，而不是在每次渲染之后运行，添加空的 `[]` 依赖项。

```js src/MyInput.js active
import { useEffect, useRef } from 'react';

export default function MyInput({ value, onChange }) {
  const ref = useRef(null);

  useEffect(() => {
    ref.current.focus();
  }, []);

  return (
    <input
      ref={ref}
      value={value}
      onChange={onChange}
    />
  );
}
```

```js src/App.js hidden
import { useState } from 'react';
import MyInput from './MyInput.js';

export default function Form() {
  const [show, setShow] = useState(false);
  const [name, setName] = useState('Taylor');
  const [upper, setUpper] = useState(false);
  return (
    <>
      <button onClick={() => setShow(s => !s)}>{show ? 'Hide' : 'Show'} form</button>
      <br />
      <hr />
      {show && (
        <>
          <label>
            Enter your name:
            <MyInput
              value={name}
              onChange={e => setName(e.target.value)}
            />
          </label>
          <label>
            <input
              type="checkbox"
              checked={upper}
              onChange={e => setUpper(e.target.checked)}
            />
            Make it uppercase
          </label>
          <p>Hello, <b>{upper ? name.toUpperCase() : name}</b></p>
        </>
      )}
    </>
  );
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

[前往 React 官方文档运行参考答案 ↗](https://react.dev/learn/synchronizing-with-effects#focus-a-field-on-mount)
:::

#### 有条件地聚焦文本框 {#focus-a-field-conditionally}

此表单渲染两个 `<MyInput />` 组件。

按下“Show form”，注意第二个文本框会自动获得焦点。这是因为两个 `<MyInput />` 组件都试图聚焦自己内部的文本框。当连续对两个输入框调用 `focus()` 时，最后一个总会“赢”。

假设你希望聚焦第一个文本框。第一个 `MyInput` 组件目前接收了一个设为 `true` 的布尔 `shouldFocus` prop。修改逻辑，使得仅当 `MyInput` 接收到的 `shouldFocus` prop 为 `true` 时才调用 `focus()`。

```js src/MyInput.js active
import { useEffect, useRef } from 'react';

export default function MyInput({ shouldFocus, value, onChange }) {
  const ref = useRef(null);

  // TODO: call focus() only if shouldFocus is true.
  useEffect(() => {
    ref.current.focus();
  }, []);

  return (
    <input
      ref={ref}
      value={value}
      onChange={onChange}
    />
  );
}
```

```js src/App.js hidden
import { useState } from 'react';
import MyInput from './MyInput.js';

export default function Form() {
  const [show, setShow] = useState(false);
  const [firstName, setFirstName] = useState('Taylor');
  const [lastName, setLastName] = useState('Swift');
  const [upper, setUpper] = useState(false);
  const name = firstName + ' ' + lastName;
  return (
    <>
      <button onClick={() => setShow(s => !s)}>{show ? 'Hide' : 'Show'} form</button>
      <br />
      <hr />
      {show && (
        <>
          <label>
            Enter your first name:
            <MyInput
              value={firstName}
              onChange={e => setFirstName(e.target.value)}
              shouldFocus={true}
            />
          </label>
          <label>
            Enter your last name:
            <MyInput
              value={lastName}
              onChange={e => setLastName(e.target.value)}
              shouldFocus={false}
            />
          </label>
          <p>Hello, <b>{upper ? name.toUpperCase() : name}</b></p>
        </>
      )}
    </>
  );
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

:::info[交互示例]
[前往 React 官方文档进行挑战 ↗](https://react.dev/learn/synchronizing-with-effects#focus-a-field-conditionally)
:::

要验证解决方案，可以反复按下“Show form”和“Hide form”。表单出现时，应该只有*第一个*输入框获得焦点。这是因为父组件渲染第一个输入框时传入 `shouldFocus={true}`，渲染第二个输入框时传入 `shouldFocus={false}`。同时检查两个输入框依然能正常工作，能够在其中输入文字。

:::tip[提示]
无法有条件地声明 Effect，但 Effect 可以包含条件逻辑。
:::

:::details[参考答案]
将条件逻辑放入 Effect 内。你需要将 `shouldFocus` 指定为依赖项，因为 Effect 使用了它。（这意味着如果某个输入框的 `shouldFocus` 从 `false` 变为 `true`，挂载后也会获得焦点。）

```js src/MyInput.js active
import { useEffect, useRef } from 'react';

export default function MyInput({ shouldFocus, value, onChange }) {
  const ref = useRef(null);

  useEffect(() => {
    if (shouldFocus) {
      ref.current.focus();
    }
  }, [shouldFocus]);

  return (
    <input
      ref={ref}
      value={value}
      onChange={onChange}
    />
  );
}
```

```js src/App.js hidden
import { useState } from 'react';
import MyInput from './MyInput.js';

export default function Form() {
  const [show, setShow] = useState(false);
  const [firstName, setFirstName] = useState('Taylor');
  const [lastName, setLastName] = useState('Swift');
  const [upper, setUpper] = useState(false);
  const name = firstName + ' ' + lastName;
  return (
    <>
      <button onClick={() => setShow(s => !s)}>{show ? 'Hide' : 'Show'} form</button>
      <br />
      <hr />
      {show && (
        <>
          <label>
            Enter your first name:
            <MyInput
              value={firstName}
              onChange={e => setFirstName(e.target.value)}
              shouldFocus={true}
            />
          </label>
          <label>
            Enter your last name:
            <MyInput
              value={lastName}
              onChange={e => setLastName(e.target.value)}
              shouldFocus={false}
            />
          </label>
          <p>Hello, <b>{upper ? name.toUpperCase() : name}</b></p>
        </>
      )}
    </>
  );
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

[前往 React 官方文档运行参考答案 ↗](https://react.dev/learn/synchronizing-with-effects#focus-a-field-conditionally)
:::

#### 修复触发两次的间隔定时器 {#fix-an-interval-that-fires-twice}

`Counter` 组件显示一个应该每秒递增一次的计数器。挂载时，它调用 [`setInterval`](https://developer.mozilla.org/en-US/docs/Web/API/setInterval)。这会使 `onTick` 每秒运行一次。`onTick` 函数递增计数器。

然而，计数器并非每秒递增一次，而是每秒递增两次。为什么会这样？找出错误的原因并修复它。

:::tip[提示]
请记住，`setInterval` 会返回间隔定时器 ID，你可以将其传给 [`clearInterval`](https://developer.mozilla.org/en-US/docs/Web/API/clearInterval) 来停止定时器。
:::

```js src/Counter.js active
import { useState, useEffect } from 'react';

export default function Counter() {
  const [count, setCount] = useState(0);

  useEffect(() => {
    function onTick() {
      setCount(c => c + 1);
    }

    setInterval(onTick, 1000);
  }, []);

  return <h1>{count}</h1>;
}
```

```js src/App.js hidden
import { useState } from 'react';
import Counter from './Counter.js';

export default function Form() {
  const [show, setShow] = useState(false);
  return (
    <>
      <button onClick={() => setShow(s => !s)}>{show ? 'Hide' : 'Show'} counter</button>
      <br />
      <hr />
      {show && <Counter />}
    </>
  );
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

:::info[交互示例]
[前往 React 官方文档进行挑战 ↗](https://react.dev/learn/synchronizing-with-effects#fix-an-interval-that-fires-twice)
:::

:::details[参考答案]
当[严格模式](/zh-doc-react/reference/react/StrictMode/)开启时（例如官网提供的沙盒），React 会在开发环境中重新挂载每个组件一次。这导致间隔定时器被建立两次，因此计数器每秒递增两次。

但是，React 的行为并不是错误的*原因*：错误原本就存在于代码中。React 的行为让错误更加明显。真正的原因是此 Effect 启动了一个流程，却没有提供清理的方法。

要修复这段代码，请保存 `setInterval` 返回的定时器 ID，并使用 [`clearInterval`](https://developer.mozilla.org/en-US/docs/Web/API/clearInterval) 实现清理函数：

```js src/Counter.js active
import { useState, useEffect } from 'react';

export default function Counter() {
  const [count, setCount] = useState(0);

  useEffect(() => {
    function onTick() {
      setCount(c => c + 1);
    }

    const intervalId = setInterval(onTick, 1000);
    return () => clearInterval(intervalId);
  }, []);

  return <h1>{count}</h1>;
}
```

```js src/App.js hidden
import { useState } from 'react';
import Counter from './Counter.js';

export default function App() {
  const [show, setShow] = useState(false);
  return (
    <>
      <button onClick={() => setShow(s => !s)}>{show ? 'Hide' : 'Show'} counter</button>
      <br />
      <hr />
      {show && <Counter />}
    </>
  );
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

[前往 React 官方文档运行参考答案 ↗](https://react.dev/learn/synchronizing-with-effects#fix-an-interval-that-fires-twice)

在开发环境下，React 仍然会重新挂载组件一次以确认清理操作实现得当。因此会先有一次 `setInterval` 调用，紧接着调用 `clearInterval`，然后再次调用 `setInterval`。在生产环境中，只会存在一次 `setInterval` 调用。两种情况下的用户可见行为相同：计数器每秒递增一次。
:::

#### 修复在 Effect 中获取数据的问题 {#fix-fetching-inside-an-effect}

此组件展示选中人物的传记。它在挂载时以及 `person` 每次改变时调用异步函数 `fetchBio(person)` 加载传记。该异步函数返回一个最终兑现为字符串的 [Promise](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise)。完成数据获取时，它会调用 `setBio`，将该字符串显示在选择框下方。

```js {expectedErrors: {'react-compiler': [9]}} src/App.js
import { useState, useEffect } from 'react';
import { fetchBio } from './api.js';

export default function Page() {
  const [person, setPerson] = useState('Alice');
  const [bio, setBio] = useState(null);

  useEffect(() => {
    setBio(null);
    fetchBio(person).then(result => {
      setBio(result);
    });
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

:::info[交互示例]
[前往 React 官方文档进行挑战 ↗](https://react.dev/learn/synchronizing-with-effects#fix-fetching-inside-an-effect)
:::

这段代码存在错误。先选择“Alice”，然后选择“Bob”，紧接着立即选择“Taylor”。如果操作得足够快，就会发现错误：选中的是 Taylor，但下面的段落却显示“This is Bob's bio.”。

为什么会这样？修复此 Effect 中的错误。

:::tip[提示]
如果 Effect 异步获取某些数据，通常就需要清理操作。
:::

:::details[参考答案]
触发此错误需要依次发生以下事情：

- 选择 `'Bob'` 会触发 `fetchBio('Bob')`
- 选择 `'Taylor'` 会触发 `fetchBio('Taylor')`
- **获取 `'Taylor'` 的数据*早于*获取 `'Bob'` 的数据完成**
- 来自 `'Taylor'` 那次渲染的 Effect 调用 `setBio('This is Taylor’s bio')`
- 获取 `'Bob'` 的数据完成
- 来自 `'Bob'` 那次渲染的 Effect 调用 `setBio('This is Bob’s bio')`

这就是选中 Taylor 却看到 Bob 传记的原因。这类错误称为[竞态条件](https://en.wikipedia.org/wiki/Race_condition)，因为两个异步操作正在相互“竞赛”，它们可能按出人意料的顺序到达。

要修复这个竞态条件，请添加清理函数：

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

[前往 React 官方文档运行参考答案 ↗](https://react.dev/learn/synchronizing-with-effects#fix-fetching-inside-an-effect)

每次渲染的 Effect 都有自己的 `ignore` 变量。最初 `ignore` 变量的值设为 `false`。不过，如果 Effect 得到清理（例如选择了其他人物时），它的 `ignore` 变量就会变为 `true`。因此，现在请求完成的顺序并不重要。只有最后选择的人物对应的 Effect 中 `ignore` 为 `false`，所以它会调用 `setBio(result)`。之前的 Effect 已被清理，因此 `if (!ignore)` 检查会阻止它们调用 `setBio`：

- 选择 `'Bob'` 会触发 `fetchBio('Bob')`
- 选择 `'Taylor'` 会触发 `fetchBio('Taylor')`，**并清理先前（Bob 的）Effect**
- 获取 `'Taylor'` 的数据*早于*获取 `'Bob'` 的数据完成
- 来自 `'Taylor'` 那次渲染的 Effect 调用 `setBio('This is Taylor’s bio')`
- 获取 `'Bob'` 的数据完成
- 来自 `'Bob'` 那次渲染的 Effect **不会执行任何操作，因为其 `ignore` 标志已被设为 `true`**

除了忽略已过时的 API 调用的结果，还可以使用 [`AbortController`](https://developer.mozilla.org/en-US/docs/Web/API/AbortController) 来取消不再需要的请求。不过，单凭这一点还不足以防止竞态条件。获取请求之后可能还链接着更多异步步骤，因此使用 `ignore` 一类的显式标志才是解决这类问题最可靠的方法。
:::
