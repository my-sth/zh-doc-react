---
title: "useRef"
slug: "reference/react/useRef"
original: "https://react.dev/reference/react/useRef"
sourceHash: "99f33fa0551558fbb8b9feb2062cb58e4d10749ac48c8a5ca0c56863794c00f6"
---

<span id="react-useref-page"></span>

`useRef` 是一个 React Hook，用于引用渲染不需要的值。

```js
const ref = useRef(initialValue)
```

## API 参考 {#reference}

### `useRef(initialValue)` {#useref}

在组件顶层调用 `useRef`，声明一个 [ref](/zh-doc-react/learn/referencing-values-with-refs/)。

```js
import { useRef } from 'react';

function MyComponent() {
  const intervalRef = useRef(0);
  const inputRef = useRef(null);
  // ...
```

[参见下文的更多示例。](#usage)

#### 参数 {#parameters}

- `initialValue`：希望作为 ref 对象的 `current` 属性初始值的值。它可以是任意类型。首次渲染后，此参数会被忽略。

#### 返回值 {#returns}

`useRef` 返回一个只有一个属性的对象：

- `current`：最初设为你传入的 `initialValue`。之后可以将它设为其他值。如果把 ref 对象作为 JSX 节点的 `ref` 属性传给 React，React 会设置它的 `current` 属性。

后续渲染中，`useRef` 将返回同一个对象。

#### 注意事项 {#caveats}

- 可以修改 `ref.current` 属性。与 state 不同，它是可变的。然而，如果其中保存的是用于渲染的对象（例如你的状态中的一部分），则不应修改该对象。
- 修改 `ref.current` 属性时，React 不会重新渲染组件。ref 是普通的 JavaScript 对象，所以 React 不知道你何时修改了它。
- 不要在渲染期间写入**或读取** `ref.current`，但[初始化](#avoiding-recreating-the-ref-contents)除外。否则组件的行为将变得不可预测。
- 在严格模式下，React 会**调用组件函数两次**，以[帮助你发现意外引入的非纯逻辑](/zh-doc-react/reference/react/useState/#my-initializer-or-updater-function-runs-twice)。此行为仅发生在开发环境，不影响生产环境。每个 ref 对象会创建两次，其中一个版本将被丢弃。如果组件函数是纯函数（本来就应该如此），则不会影响其行为。

## 使用方法 {#usage}

### 使用 ref 引用一个值 {#referencing-a-value-with-a-ref}

在组件顶层调用 `useRef`，声明一个或多个 [ref](/zh-doc-react/learn/referencing-values-with-refs/)。

```js [[1, 4, "intervalRef"], [3, 4, "0"]]
import { useRef } from 'react';

function Stopwatch() {
  const intervalRef = useRef(0);
  // ...
```

`useRef` 返回一个 **ref 对象（①）**，其中只有一个 **`current` 属性（②）**，初始值为你提供的**初始值（③）**。

后续渲染中，`useRef` 将返回同一个对象。你可以改变它的 `current` 属性以保存信息，之后再读取。这可能会让你联想到 [state](/zh-doc-react/reference/react/useState/)，但二者存在一个重要区别。

**修改 ref 不会触发重新渲染。** 因此，ref 非常适合保存不会影响组件视觉输出的信息。例如，如果需要保存一个[定时器 ID](https://developer.mozilla.org/en-US/docs/Web/API/setInterval) 并在之后读取它，可以将它放进 ref。要更新 ref 中的值，需要手动修改它的 **`current` 属性（②）**：

```js [[2, 5, "intervalRef.current"]]
function handleStartClick() {
  const intervalId = setInterval(() => {
    // ...
  }, 1000);
  intervalRef.current = intervalId;
}
```

之后，可以从 ref 读取定时器 ID，以便[清除该定时器](https://developer.mozilla.org/en-US/docs/Web/API/clearInterval)：

```js [[2, 2, "intervalRef.current"]]
function handleStopClick() {
  const intervalId = intervalRef.current;
  clearInterval(intervalId);
}
```

使用 ref，可以确保：

- 在多次重新渲染之间**保存信息**（不同于每次渲染都重置的普通变量）。
- 修改 ref **不会触发重新渲染**（不同于会触发重新渲染的状态变量）。
- **信息仅属于各个组件实例**（不同于组件外部的共享变量）。

修改 ref 不会触发重新渲染，因此 ref 不适合保存希望显示在屏幕上的信息。此时应该用 state。了解更多[如何在 `useRef` 和 `useState` 之间选择](/zh-doc-react/learn/referencing-values-with-refs/#differences-between-refs-and-state)。

### 使用 useRef 引用值的示例 {#examples-value}

#### 点击计数器 {#click-counter}

这个组件使用 ref 记录按钮被点击的次数。注意，此处使用 ref 而非 state 是可以的，因为点击次数只在事件处理函数中读写。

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

:::info[交互示例]
[在 React 官方原文章节中运行、编辑此示例](https://react.dev/reference/react/useRef#click-counter)。
:::

如果在 JSX 中显示 `{ref.current}`，点击后数字将不会更新。这是因为设置 `ref.current` 不会触发重新渲染。用于渲染的信息应该保存在 state 中。

#### 秒表 {#a-stopwatch}

这个示例结合了 state 和 ref。由于用于渲染，`startTime` 和 `now` 都是状态变量。但还需要保存一个[定时器 ID](https://developer.mozilla.org/en-US/docs/Web/API/setInterval)，以便按下按钮时停止定时器。由于定时器 ID 不用于渲染，适合将它存入 ref 并手动更新。

```js
import { useState, useRef } from 'react';

export default function Stopwatch() {
  const [startTime, setStartTime] = useState(null);
  const [now, setNow] = useState(null);
  const intervalRef = useRef(null);

  function handleStart() {
    setStartTime(Date.now());
    setNow(Date.now());

    clearInterval(intervalRef.current);
    intervalRef.current = setInterval(() => {
      setNow(Date.now());
    }, 10);
  }

  function handleStop() {
    clearInterval(intervalRef.current);
  }

  let secondsPassed = 0;
  if (startTime != null && now != null) {
    secondsPassed = (now - startTime) / 1000;
  }

  return (
    <>
      <h1>Time passed: {secondsPassed.toFixed(3)}</h1>
      <button onClick={handleStart}>
        Start
      </button>
      <button onClick={handleStop}>
        Stop
      </button>
    </>
  );
}
```

:::info[交互示例]
[在 React 官方原文章节中运行、编辑此示例](https://react.dev/reference/react/useRef#a-stopwatch)。
:::

:::warning[易错点]
**不要在渲染期间写入或读取 `ref.current`。**

React 期望组件函数体[表现得像纯函数](/zh-doc-react/learn/keeping-components-pure/)：

- 如果输入（[props](/zh-doc-react/learn/passing-props-to-a-component/)、[state](/zh-doc-react/learn/state-a-components-memory/) 和 [context](/zh-doc-react/learn/passing-data-deeply-with-context/)）相同，就应该返回完全相同的 JSX。
- 以不同顺序或不同参数调用它，不应影响其他调用的结果。

在**渲染期间**读写 ref 会违背这些预期。

```js {expectedErrors: {'react-compiler': [4]}} {3-4,6-7}
function MyComponent() {
  // ...
  // 🚩 Don't write a ref during rendering
  myRef.current = 123;
  // ...
  // 🚩 Don't read a ref during rendering
  return <h1>{myOtherRef.current}</h1>;
}
```

你可以改在**事件处理函数或 Effect 中**读写 ref。

```js {4-5,9-10}
function MyComponent() {
  // ...
  useEffect(() => {
    // ✅ You can read or write refs in effects
    myRef.current = 123;
  });
  // ...
  function handleClick() {
    // ✅ You can read or write refs in event handlers
    doSomething(myOtherRef.current);
  }
  // ...
}
```

如果*必须*在渲染期间读取[或写入](/zh-doc-react/reference/react/useState/#storing-information-from-previous-renders)某些信息，请改用 [state](/zh-doc-react/reference/react/useState/)。

违反这些规则时，组件可能仍然可以工作，但 React 正在加入的大多数新特性都依赖这些预期。了解更多[如何保持组件纯净](/zh-doc-react/learn/keeping-components-pure/#where-you-_can_-cause-side-effects)。
:::

### 使用 ref 操作 DOM {#manipulating-the-dom-with-a-ref}

使用 ref 操作 [DOM](https://developer.mozilla.org/en-US/docs/Web/API/HTML_DOM_API) 是特别常见的用途，React 对此提供内置支持。

首先声明一个 **ref 对象（①）**，其**初始值（③）**为 `null`：

```js [[1, 4, "inputRef"], [3, 4, "null"]]
import { useRef } from 'react';

function MyComponent() {
  const inputRef = useRef(null);
  // ...
```

然后将 ref 对象作为 `ref` 属性传给希望操作的 DOM 节点的 JSX：

```js [[1, 2, "inputRef"]]
  // ...
  return <input ref={inputRef} />;
```

当 React 创建 DOM 节点并将其显示在屏幕上后，会将 ref 对象的 **`current` 属性（②）**设为该 DOM 节点。现在你就能访问 `<input>` 的 DOM 节点，调用 [`focus()`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLElement/focus) 等方法：

```js [[2, 2, "inputRef.current"]]
  function handleClick() {
    inputRef.current.focus();
  }
```

节点从屏幕中移除时，React 会将 `current` 属性重新设为 `null`。

了解更多[如何用 ref 操作 DOM](/zh-doc-react/learn/manipulating-the-dom-with-refs/)。

### 使用 useRef 操作 DOM 的示例 {#examples-dom}

#### 聚焦文本输入框 {#focusing-a-text-input}

在这个示例中，点击按钮将使输入框获得焦点：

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
[在 React 官方原文章节中运行、编辑此示例](https://react.dev/reference/react/useRef#focusing-a-text-input)。
:::

#### 将图片滚动到可视区域 {#scrolling-an-image-into-view}

在这个示例中，点击按钮将使图片滚动到可视区域。它使用指向列表 DOM 节点的 ref，再调用 DOM 的 [`querySelectorAll`](https://developer.mozilla.org/en-US/docs/Web/API/Document/querySelectorAll) API，找出要滚动到的图片。

```js
import { useRef } from 'react';

export default function CatFriends() {
  const listRef = useRef(null);

  function scrollToIndex(index) {
    const listNode = listRef.current;
    // This line assumes a particular DOM structure:
    const imgNode = listNode.querySelectorAll('li > img')[index];
    imgNode.scrollIntoView({
      behavior: 'smooth',
      block: 'nearest',
      inline: 'center'
    });
  }

  return (
    <>
      <nav>
        <button onClick={() => scrollToIndex(0)}>
          Neo
        </button>
        <button onClick={() => scrollToIndex(1)}>
          Millie
        </button>
        <button onClick={() => scrollToIndex(2)}>
          Bella
        </button>
      </nav>
      <div>
        <ul ref={listRef}>
          <li>
            <img
              src="https://placecats.com/neo/300/200"
              alt="Neo"
            />
          </li>
          <li>
            <img
              src="https://placecats.com/millie/200/200"
              alt="Millie"
            />
          </li>
          <li>
            <img
              src="https://placecats.com/bella/199/200"
              alt="Bella"
            />
          </li>
        </ul>
      </div>
    </>
  );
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
[在 React 官方原文章节中运行、编辑此示例](https://react.dev/reference/react/useRef#scrolling-an-image-into-view)。
:::

#### 播放和暂停视频 {#playing-and-pausing-a-video}

这个示例使用 ref 调用 `<video>` DOM 节点的 [`play()`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLMediaElement/play) 和 [`pause()`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLMediaElement/pause)。

```js
import { useState, useRef } from 'react';

export default function VideoPlayer() {
  const [isPlaying, setIsPlaying] = useState(false);
  const ref = useRef(null);

  function handleClick() {
    const nextIsPlaying = !isPlaying;
    setIsPlaying(nextIsPlaying);

    if (nextIsPlaying) {
      ref.current.play();
    } else {
      ref.current.pause();
    }
  }

  return (
    <>
      <button onClick={handleClick}>
        {isPlaying ? 'Pause' : 'Play'}
      </button>
      <video
        width="250"
        ref={ref}
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
      >
        <source
          src="https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4"
          type="video/mp4"
        />
      </video>
    </>
  );
}
```

```css
button { display: block; margin-bottom: 20px; }
```

:::info[交互示例]
[在 React 官方原文章节中运行、编辑此示例](https://react.dev/reference/react/useRef#playing-and-pausing-a-video)。
:::

#### 在自定义组件中暴露 ref {#exposing-a-ref-to-your-own-component}

有时，你可能希望父组件能够操作你的组件内部的 DOM。例如，你正在编写 `MyInput` 组件，却希望父组件能够聚焦其中的输入框（父组件无权直接访问它）。你可以在父组件中创建一个 `ref`，并将其作为 prop 传给子组件。这里有一份[详细讲解](/zh-doc-react/learn/manipulating-the-dom-with-refs/#accessing-another-components-dom-nodes)。

```js
import { useRef } from 'react';

function MyInput({ ref }) {
  return <input ref={ref} />;
};

export default function Form() {
  const inputRef = useRef(null);

  function handleClick() {
    inputRef.current.focus();
  }

  return (
    <>
      <MyInput ref={inputRef} />
      <button onClick={handleClick}>
        Focus the input
      </button>
    </>
  );
}
```

:::info[交互示例]
[在 React 官方原文章节中运行、编辑此示例](https://react.dev/reference/react/useRef#exposing-a-ref-to-your-own-component)。
:::

### 避免重复创建 ref 的内容 {#avoiding-recreating-the-ref-contents}

React 只保存一次 ref 的初始值，在后续渲染中会忽略它。

```js
function Video() {
  const playerRef = useRef(new VideoPlayer());
  // ...
```

尽管 `new VideoPlayer()` 的结果仅用于首次渲染，你仍在每次渲染时调用这个函数。如果它创建的是开销很大的对象，就可能造成浪费。

为解决此问题，可以改为采用以下方式初始化 ref：

```js
function Video() {
  const playerRef = useRef(null);
  if (playerRef.current === null) {
    playerRef.current = new VideoPlayer();
  }
  // ...
```

通常，在渲染期间写入或读取 `ref.current` 是不允许的。不过本例没有问题，因为结果始终相同，并且条件分支只在初始化期间执行，所以行为完全可预测。

#### 延迟初始化 useRef 时如何避免 null 检查 {#how-to-avoid-null-checks-when-initializing-use-ref-later}

如果使用类型检查器，又不想总是检查 `null`，可以尝试下面的模式：

```js
function Video() {
  const playerRef = useRef(null);

  function getPlayer() {
    if (playerRef.current !== null) {
      return playerRef.current;
    }
    const player = new VideoPlayer();
    playerRef.current = player;
    return player;
  }

  // ...
```

此处 `playerRef` 本身是可空的。不过你应该能够让类型检查器确定 `getPlayer()` 不会返回 `null`。然后在事件处理函数中使用 `getPlayer()`。

## 常见问题排查 {#troubleshooting}

### 无法取得自定义组件的 ref {#i-cant-get-a-ref-to-a-custom-component}

如果尝试像下面这样将 `ref` 传给自己的组件：

```js
const inputRef = useRef(null);

return <MyInput ref={inputRef} />;
```

控制台中可能会出现错误：

> TypeError: Cannot read properties of null

默认情况下，你自定义的组件不会暴露其内部 DOM 节点的 ref。

要解决这个问题，先找到希望取得 ref 的组件：

```js
export default function MyInput({ value, onChange }) {
  return (
    <input
      value={value}
      onChange={onChange}
    />
  );
}
```

然后将 `ref` 加入组件接受的 props 中，再将 `ref` 作为 prop 传给相关的子级[内置组件](/zh-doc-react/reference/react-dom/components/common/)，如下：

```js {1,6}
function MyInput({ value, onChange, ref }) {
  return (
    <input
      value={value}
      onChange={onChange}
      ref={ref}
    />
  );
};

export default MyInput;
```

这样，父组件就能取得该节点的 ref。

了解更多[如何访问其他组件的 DOM 节点](/zh-doc-react/learn/manipulating-the-dom-with-refs/#accessing-another-components-dom-nodes)。
