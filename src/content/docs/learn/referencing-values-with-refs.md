---
title: "使用 ref 引用值"
slug: "learn/referencing-values-with-refs"
original: "https://react.dev/learn/referencing-values-with-refs"
sourceHash: "4561ead98688cf4eafef45705fcc2436aef55c8cd903d9f1e6273e1e95fb8eab"
---

如果希望组件“记住”某些信息，却不希望这些信息[触发新的渲染](/zh-doc-react/learn/render-and-commit/)，就可以使用 *ref*。

:::info[你将学习]
- 如何向组件添加 ref
- 如何更新 ref 的值
- ref 与 state 的区别
- 如何安全地使用 ref
:::

## 向组件添加 ref {#adding-a-ref-to-your-component}

你可以从 React 导入 `useRef` Hook，向组件添加一个 ref：

```js
import { useRef } from 'react';
```

在组件内部调用 `useRef` Hook，将你想引用的初始值作为唯一参数传入。例如，下面是一个引用值 `0` 的 ref：

```js
const ref = useRef(0);
```

`useRef` 会返回一个类似这样的对象：

```js
{
  current: 0 // The value you passed to useRef
}
```

![一支写着 current 的箭头放入写着 ref 的口袋。](https://react.dev/images/docs/illustrations/i_ref.png)

可以通过 `ref.current` 属性访问 ref 的当前值。这是一个刻意设计成可变的值，意味着你既可以读取它，也可以修改它。它就像组件的一个秘密口袋，React 并不会追踪它。（这就是它能成为 React 单向数据流“逃生舱”的原因——稍后会详细说明！）

这里，每次点击按钮都会增加 `ref.current`：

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
[前往 React 官方文档运行示例 ↗](https://react.dev/learn/referencing-values-with-refs#adding-a-ref-to-your-component)
:::

ref 指向一个数字，但是和 [state](/zh-doc-react/learn/state-a-components-memory/) 一样，你可以让它指向任意内容：字符串、对象，甚至函数。与 state 不同的是，ref 是一个普通的 JavaScript 对象，其中的 `current` 属性可以读取和修改。

注意，**组件并不会在每次递增时都重新渲染。** 与 state 一样，React 会在多次重新渲染之间保留 ref。然而，设置 state 会使组件重新渲染，而更改 ref 不会！

## 示例：构建秒表 {#example-building-a-stopwatch}

你可以在一个组件中将 ref 和 state 结合使用。例如，让我们实现一个秒表，使用户能够按按钮启动或停止它。为了显示自用户按下“Start”以来经过的时间，你需要记录用户何时按下 Start 按钮，以及当前时间是多少。**渲染时需要使用这些信息，因此应将其存放在 state 中：**

```js
const [startTime, setStartTime] = useState(null);
const [now, setNow] = useState(null);
```

当用户按下“Start”时，你会使用 [`setInterval`](https://developer.mozilla.org/docs/Web/API/setInterval)，每隔 10 毫秒更新时间：

```js
import { useState } from 'react';

export default function Stopwatch() {
  const [startTime, setStartTime] = useState(null);
  const [now, setNow] = useState(null);

  function handleStart() {
    // Start counting.
    setStartTime(Date.now());
    setNow(Date.now());

    setInterval(() => {
      // Update the current time every 10ms.
      setNow(Date.now());
    }, 10);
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
    </>
  );
}
```

:::info[交互示例]
[前往 React 官方文档运行示例 ↗](https://react.dev/learn/referencing-values-with-refs#example-building-a-stopwatch)
:::

按下“Stop”按钮时，你需要取消现有的间隔定时器，使其停止更新 `now` state 变量。你可以通过调用 [`clearInterval`](https://developer.mozilla.org/en-US/docs/Web/API/clearInterval) 实现这一点，不过需要向它提供用户先前按下 Start 按钮时调用 `setInterval` 所返回的定时器 ID。你需要将这个 ID 存放在某处。**因为间隔定时器 ID 不用于渲染，所以可以将它存放在 ref 中：**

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
[前往 React 官方文档运行示例 ↗](https://react.dev/learn/referencing-values-with-refs#example-building-a-stopwatch)
:::

如果某项信息用于渲染，就将它存放在 state 中。如果某项信息只在事件处理函数中需要，更改它也不需要重新渲染，那么使用 ref 可能更加高效。

## ref 与 state 的区别 {#differences-between-refs-and-state}

你可能会觉得 ref 看起来没有 state 那么“严格”——例如，你可以直接修改它，而不必总是使用 state 设置函数。但在绝大多数情况下，你还是会希望使用 state。ref 是一个不常需要的“逃生舱”。以下是 state 与 ref 的比较：

| ref | state |
| --- | --- |
| `useRef(initialValue)` 返回 `{ current: initialValue }`。 | `useState(initialValue)` 返回 state 变量的当前值，以及一个 state 设置函数（即 `[value, setValue]`）。 |
| 更改时不触发重新渲染。 | 更改时触发重新渲染。 |
| 可变：你可以在渲染过程之外修改和更新 `current` 的值。 | “不可变”：必须使用 state 设置函数修改 state 变量，以便将重新渲染加入队列。 |
| 不应在渲染期间读取（或写入）`current` 的值。 | 可以随时读取 state。不过，每次渲染都有自己的、不会改变的 state [快照](/zh-doc-react/learn/state-as-a-snapshot/)。 |

下面是使用 state 实现的计数按钮：

```js
import { useState } from 'react';

export default function Counter() {
  const [count, setCount] = useState(0);

  function handleClick() {
    setCount(count + 1);
  }

  return (
    <button onClick={handleClick}>
      You clicked {count} times
    </button>
  );
}
```

:::info[交互示例]
[前往 React 官方文档运行示例 ↗](https://react.dev/learn/referencing-values-with-refs#differences-between-refs-and-state)
:::

因为 `count` 的值会被显示出来，所以将其作为 state 值是合理的。使用 `setCount()` 设置计数器的值时，React 会重新渲染组件，并更新屏幕以反映新的计数。

如果试图使用 ref 实现，React 将不会重新渲染组件，因此你永远看不到计数变化！观察点击这个按钮时为何**不会更新按钮文字**：

```js {expectedErrors: {'react-compiler': [13]}}
import { useRef } from 'react';

export default function Counter() {
  let countRef = useRef(0);

  function handleClick() {
    // This doesn't re-render the component!
    countRef.current = countRef.current + 1;
  }

  return (
    <button onClick={handleClick}>
      You clicked {countRef.current} times
    </button>
  );
}
```

:::info[交互示例]
[前往 React 官方文档运行示例 ↗](https://react.dev/learn/referencing-values-with-refs#differences-between-refs-and-state)
:::

这就是为什么渲染期间读取 `ref.current` 会导致代码不可靠。如果你有这种需求，应该使用 state。

:::details[深入了解]
#### useRef 的内部工作方式是什么？ {#how-does-use-ref-work-inside}

尽管 `useState` 和 `useRef` 都由 React 提供，但原则上可以在 `useState` 的*基础之上*实现 `useRef`。可以想象 React 内部的 `useRef` 类似这样实现：

```js
// Inside of React
function useRef(initialValue) {
  const [ref, unused] = useState({ current: initialValue });
  return ref;
}
```

第一次渲染期间，`useRef` 返回 `{ current: initialValue }`。React 会保存该对象，因此下次渲染时也会返回同一个对象。注意，在此示例中并没有使用 state 设置函数。它并无必要，因为 `useRef` 始终需要返回同一个对象！

React 提供了内置版本的 `useRef`，因为这种需求在实践中十分常见。但你可以将其视为不带设置函数的普通 state 变量。如果你熟悉面向对象编程，ref 可能会让你想起实例字段——只是你不再写 `this.something`，而要写 `somethingRef.current`。
:::

## 何时使用 ref {#when-to-use-refs}

通常，组件需要“走出” React 并与外部 API 通信时，你才会使用 ref——这通常是不会影响组件外观的浏览器 API。以下是几种不常见的情况：

- 存储[定时器 ID](https://developer.mozilla.org/docs/Web/API/setTimeout)。
- 存储和操作 [DOM 元素](https://developer.mozilla.org/docs/Web/API/Element)，将在[下一篇](/zh-doc-react/learn/manipulating-the-dom-with-refs/)讨论。
- 存储其他计算 JSX 时不需要的对象。

如果组件需要存储某个值，但该值不会影响渲染逻辑，就选择 ref。

## ref 的最佳实践 {#best-practices-for-refs}

遵循以下原则可以让组件的行为更容易预测：

- **将 ref 当作逃生舱。** 在与外部系统或浏览器 API 打交道时，ref 很有用。如果应用逻辑和数据流的大部分都依赖 ref，你可能需要重新考虑实现方式。
- **不要在渲染期间读取或写入 `ref.current`。** 如果渲染时需要某些信息，应改用 [state](/zh-doc-react/learn/state-a-components-memory/)。React 不知道 `ref.current` 何时改变，因此即便在渲染时仅仅读取它，也会使组件的行为难以预测。（唯一的例外是类似 `if (!ref.current) ref.current = new Thing()` 的代码，它只会在第一次渲染时设置一次 ref。）

React state 的限制不适用于 ref。例如，state 就像[每次渲染的快照](/zh-doc-react/learn/state-as-a-snapshot/)，并且[不会同步更新](/zh-doc-react/learn/queueing-a-series-of-state-updates/)。但是当你修改 ref 的当前值时，它会立即改变：

```js
ref.current = 5;
console.log(ref.current); // 5
```

这是因为 **ref 本身就是一个普通的 JavaScript 对象**，它也具有普通对象的行为。

使用 ref 时，也无需担心[避免修改对象](/zh-doc-react/learn/updating-objects-in-state/)的问题。只要你正在修改的对象不用于渲染，React 就不关心你如何处理 ref 或其中的内容。

## ref 与 DOM {#refs-and-the-dom}

你可以让 ref 指向任意值。不过，ref 最常见的用途是访问 DOM 元素。例如，如果你希望通过编程方式使某个输入框获得焦点，ref 就很方便。当你在 JSX 中把 ref 传给 `ref` 属性，例如 `<div ref={myRef}>`，React 会把相应的 DOM 元素放入 `myRef.current`。一旦该元素从 DOM 中移除，React 就会将 `myRef.current` 更新为 `null`。你可以在[使用 ref 操作 DOM](/zh-doc-react/learn/manipulating-the-dom-with-refs/)中进一步了解相关知识。

:::tip[回顾]
- ref 是一个逃生舱，用于保留不参与渲染的值。你不需要频繁使用它们。
- ref 是普通的 JavaScript 对象，包含一个称为 `current` 的属性，可以读取或设置它。
- 通过调用 `useRef` Hook，可以让 React 提供一个 ref。
- 与 state 一样，ref 允许你在组件多次重新渲染之间保留信息。
- 与 state 不同，设置 ref 的 `current` 值不会触发重新渲染。
- 不要在渲染期间读取或写入 `ref.current`。这会让组件变得难以预测。
:::

### 挑战

#### 修复有问题的聊天输入框 {#fix-a-broken-chat-input}

输入一条消息，然后点击“Send”。你会发现三秒之后才会出现“Sent!”提示。在等待期间，你会看到一个“Undo”按钮。点击这个按钮。该“Undo”按钮本应阻止“Sent!”消息出现。它会对 `handleSend` 中保存的定时器 ID 调用 [`clearTimeout`](https://developer.mozilla.org/en-US/docs/Web/API/clearTimeout)。然而，即使点击了“Undo”，“Sent!”消息仍然出现。找出它不起作用的原因，并予以修复。

:::tip[提示]
像 `let timeoutID` 这样的普通变量无法在多次重新渲染之间“存活”，因为每次渲染都会从头开始运行组件（并初始化它的变量）。是不是应该将定时器 ID 存放在别的地方？
:::

```js {expectedErrors: {'react-compiler': [10]}}
import { useState } from 'react';

export default function Chat() {
  const [text, setText] = useState('');
  const [isSending, setIsSending] = useState(false);
  let timeoutID = null;

  function handleSend() {
    setIsSending(true);
    timeoutID = setTimeout(() => {
      alert('Sent!');
      setIsSending(false);
    }, 3000);
  }

  function handleUndo() {
    setIsSending(false);
    clearTimeout(timeoutID);
  }

  return (
    <>
      <input
        disabled={isSending}
        value={text}
        onChange={e => setText(e.target.value)}
      />
      <button
        disabled={isSending}
        onClick={handleSend}>
        {isSending ? 'Sending...' : 'Send'}
      </button>
      {isSending &&
        <button onClick={handleUndo}>
          Undo
        </button>
      }
    </>
  );
}
```

:::info[交互示例]
[前往 React 官方文档进行挑战 ↗](https://react.dev/learn/referencing-values-with-refs#fix-a-broken-chat-input)
:::

:::details[参考答案]
每当组件重新渲染（例如设置 state 时），所有局部变量都会从头开始初始化。这就是为什么你不能将定时器 ID 存在 `timeoutID` 这样的局部变量中，然后期望未来另一个事件处理函数能够“看到”它。相反，将它存放在 ref 中，React 会在多次渲染之间保留 ref。

```js
import { useState, useRef } from 'react';

export default function Chat() {
  const [text, setText] = useState('');
  const [isSending, setIsSending] = useState(false);
  const timeoutRef = useRef(null);

  function handleSend() {
    setIsSending(true);
    timeoutRef.current = setTimeout(() => {
      alert('Sent!');
      setIsSending(false);
    }, 3000);
  }

  function handleUndo() {
    setIsSending(false);
    clearTimeout(timeoutRef.current);
  }

  return (
    <>
      <input
        disabled={isSending}
        value={text}
        onChange={e => setText(e.target.value)}
      />
      <button
        disabled={isSending}
        onClick={handleSend}>
        {isSending ? 'Sending...' : 'Send'}
      </button>
      {isSending &&
        <button onClick={handleUndo}>
          Undo
        </button>
      }
    </>
  );
}
```

[前往 React 官方文档运行参考答案 ↗](https://react.dev/learn/referencing-values-with-refs#fix-a-broken-chat-input)
:::

#### 修复未能重新渲染的组件 {#fix-a-component-failing-to-re-render}

此按钮原本应该在显示“On”和“Off”之间切换。然而，它总是显示“Off”。这段代码哪里出了问题？修复它。

```js {expectedErrors: {'react-compiler': [10]}}
import { useRef } from 'react';

export default function Toggle() {
  const isOnRef = useRef(false);

  return (
    <button onClick={() => {
      isOnRef.current = !isOnRef.current;
    }}>
      {isOnRef.current ? 'On' : 'Off'}
    </button>
  );
}
```

:::info[交互示例]
[前往 React 官方文档进行挑战 ↗](https://react.dev/learn/referencing-values-with-refs#fix-a-component-failing-to-re-render)
:::

:::details[参考答案]
在这个示例中，ref 的当前值用于计算渲染输出：`{isOnRef.current ? 'On' : 'Off'}`。这表明这项信息不应该保存在 ref 中，而应该保存在 state 中。要解决问题，请移除 ref 并改用 state：

```js
import { useState } from 'react';

export default function Toggle() {
  const [isOn, setIsOn] = useState(false);

  return (
    <button onClick={() => {
      setIsOn(!isOn);
    }}>
      {isOn ? 'On' : 'Off'}
    </button>
  );
}
```

[前往 React 官方文档运行参考答案 ↗](https://react.dev/learn/referencing-values-with-refs#fix-a-component-failing-to-re-render)
:::

#### 修复防抖功能 {#fix-debouncing}

在此示例中，所有按钮的点击处理函数都实现了[“防抖”](https://kettanaito.com/blog/debounce-vs-throttle)。要了解这意味着什么，可以按下一个按钮。注意消息会在一秒后出现。如果等待消息时再次按下按钮，定时器将被重置。因此，如果快速连续点击同一个按钮很多次，消息会在你停止点击*之后*一秒才出现。防抖功能可以让你延迟某个操作，直至用户“停止操作”。

这个示例能够运行，但并不完全符合预期。按钮并非彼此独立。要看出问题，点击其中一个按钮，然后立即点击另一个按钮。你原本会期待经过一段延迟之后，两个按钮的消息都会出现。但实际上只出现最后一个按钮的消息，而第一个按钮的消息丢失了。

为什么这两个按钮会互相干扰？找出并修复问题。

:::tip[提示]
所有 `DebouncedButton` 组件共享保存最后一个定时器 ID 的变量。这就是为什么点击一个按钮会重置另一个按钮的定时器。你能否为每个按钮分别存储一个定时器 ID？
:::

```js
let timeoutID;

function DebouncedButton({ onClick, children }) {
  return (
    <button onClick={() => {
      clearTimeout(timeoutID);
      timeoutID = setTimeout(() => {
        onClick();
      }, 1000);
    }}>
      {children}
    </button>
  );
}

export default function Dashboard() {
  return (
    <>
      <DebouncedButton
        onClick={() => alert('Spaceship launched!')}
      >
        Launch the spaceship
      </DebouncedButton>
      <DebouncedButton
        onClick={() => alert('Soup boiled!')}
      >
        Boil the soup
      </DebouncedButton>
      <DebouncedButton
        onClick={() => alert('Lullaby sung!')}
      >
        Sing a lullaby
      </DebouncedButton>
    </>
  )
}
```

```css
button { display: block; margin: 10px; }
```

:::info[交互示例]
[前往 React 官方文档进行挑战 ↗](https://react.dev/learn/referencing-values-with-refs#fix-debouncing)
:::

:::details[参考答案]
所有组件共享一个类似 `timeoutID` 的变量。因此，点击第二个按钮会重置第一个按钮尚未执行的定时器。要修复这个问题，可以将定时器保存在 ref 中。每个按钮都会获得自身的 ref，所以不会发生冲突。注意，快速点击两个按钮时，两个消息都会显示出来。

```js
import { useRef } from 'react';

function DebouncedButton({ onClick, children }) {
  const timeoutRef = useRef(null);
  return (
    <button onClick={() => {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = setTimeout(() => {
        onClick();
      }, 1000);
    }}>
      {children}
    </button>
  );
}

export default function Dashboard() {
  return (
    <>
      <DebouncedButton
        onClick={() => alert('Spaceship launched!')}
      >
        Launch the spaceship
      </DebouncedButton>
      <DebouncedButton
        onClick={() => alert('Soup boiled!')}
      >
        Boil the soup
      </DebouncedButton>
      <DebouncedButton
        onClick={() => alert('Lullaby sung!')}
      >
        Sing a lullaby
      </DebouncedButton>
    </>
  )
}
```

```css
button { display: block; margin: 10px; }
```

[前往 React 官方文档运行参考答案 ↗](https://react.dev/learn/referencing-values-with-refs#fix-debouncing)
:::

#### 读取最新的 state {#read-the-latest-state}

在此示例中，按下“Send”之后，消息会稍作延迟才显示。输入“hello”，按 Send，然后迅速再次编辑输入框。即便进行了编辑，提示仍然会显示“hello”（即点击按钮[当时](/zh-doc-react/learn/state-as-a-snapshot/#state-over-time)的 state 值）。

通常，这才是应用中希望看到的行为。不过，偶尔也可能需要某些异步代码读取某个 state 的*最新*版本。你能想出一个办法，让提示显示*当前*输入框中的文字，而不是点击时的文字吗？

```js
import { useState, useRef } from 'react';

export default function Chat() {
  const [text, setText] = useState('');

  function handleSend() {
    setTimeout(() => {
      alert('Sending: ' + text);
    }, 3000);
  }

  return (
    <>
      <input
        value={text}
        onChange={e => setText(e.target.value)}
      />
      <button
        onClick={handleSend}>
        Send
      </button>
    </>
  );
}
```

:::info[交互示例]
[前往 React 官方文档进行挑战 ↗](https://react.dev/learn/referencing-values-with-refs#read-the-latest-state)
:::

:::details[参考答案]
state 的工作方式[就像快照](/zh-doc-react/learn/state-as-a-snapshot/)，因此无法从定时器等异步操作中读取最新的 state。不过，你可以将最新输入文字存放在 ref 中。ref 是可变的，所以你可以随时读取 `current` 属性。因为当前文字也用于渲染，所以在此示例中，你*既*需要 state 变量（用于渲染），*又*需要 ref（用于在定时器中读取它）。你需要手动更新 ref 的当前值。

```js
import { useState, useRef } from 'react';

export default function Chat() {
  const [text, setText] = useState('');
  const textRef = useRef(text);

  function handleChange(e) {
    setText(e.target.value);
    textRef.current = e.target.value;
  }

  function handleSend() {
    setTimeout(() => {
      alert('Sending: ' + textRef.current);
    }, 3000);
  }

  return (
    <>
      <input
        value={text}
        onChange={handleChange}
      />
      <button
        onClick={handleSend}>
        Send
      </button>
    </>
  );
}
```

[前往 React 官方文档运行参考答案 ↗](https://react.dev/learn/referencing-values-with-refs#read-the-latest-state)
:::
