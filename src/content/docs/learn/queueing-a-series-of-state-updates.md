---
title: "将一系列状态更新加入队列"
slug: "learn/queueing-a-series-of-state-updates"
original: "https://react.dev/learn/queueing-a-series-of-state-updates"
sourceHash: "31227dbb30c6240e7cfa22b0619be7238a567205fc83d03307f281b30efa9c4d"
---

设置一个状态变量会将一次新的渲染加入队列。但有时，你可能想在安排下一次渲染之前，对这个值执行多个操作。要做到这一点，理解 React 如何批量处理状态更新会很有帮助。

:::tip[你将学到]

- 什么是“批处理”，React 如何利用它处理多次状态更新
- 如何连续对同一个状态变量应用多次更新

:::

## React 批量处理状态更新 {#react-batches-state-updates}

你可能预期，点击“+3”按钮会让计数器增加三次，因为它调用了三次 `setNumber(number + 1)`：

```js
import { useState } from 'react';

export default function Counter() {
  const [number, setNumber] = useState(0);

  return (
    <>
      <h1>{number}</h1>
      <button onClick={() => {
        setNumber(number + 1);
        setNumber(number + 1);
        setNumber(number + 1);
      }}>+3</button>
    </>
  )
}
```

```css
button { display: inline-block; margin: 10px; font-size: 20px; }
h1 { display: inline-block; margin: 10px; width: 30px; text-align: center; }
```

:::info[交互示例]
[前往 React 官方文档运行示例](https://react.dev/learn/queueing-a-series-of-state-updates#react-batches-state-updates)
:::

然而，你可能记得上一节中讲到，[每次渲染的状态值都是固定的](/zh-doc-react/learn/state-as-a-snapshot/#rendering-takes-a-snapshot-in-time)，所以无论你调用多少次 `setNumber(1)`，首次渲染的事件处理函数里的 `number` 值始终是 `0`：

```js
setNumber(0 + 1);
setNumber(0 + 1);
setNumber(0 + 1);
```

不过，还有另一个因素在起作用。**React 会等待事件处理函数中的*所有*代码运行完毕，再处理你的状态更新。** 因此，重新渲染只会在所有这些 `setNumber()` 调用*之后*发生。

这可能让你想起餐厅服务员接受点单的情形。你刚说出第一道菜，服务员是不会马上跑到厨房去的！他们会让你点完菜，允许你更改点单，甚至会接受同一桌其他人的点单。

![餐厅里一位光标形象的顾客多次向担任服务员的 React 点单，她多次调用 setState()，服务员最终记录她最后一次提出的订单。](/zh-doc-react/images/i_react-batching.png)

这样，你就可以更新多个状态变量，甚至来自多个组件，而不会触发过多的[重新渲染](/zh-doc-react/learn/render-and-commit/#re-renders-when-state-updates)。但这也意味着，要等事件处理函数以及其中所有代码执行完毕*之后*，UI 才会更新。这种行为也称为**批处理（batching）**，能让 React 应用运行得更快，同时避免出现只有部分变量更新的、令人困惑的“半成品”渲染。

**React 不会对*多次*刻意触发的事件（例如点击）进行跨事件批处理**，每次点击都会单独处理。你可以放心，React 只会在通常安全的情况下进行批处理。例如，这能保证第一次点击按钮禁用表单后，第二次点击不会再次提交表单。

## 在下一次渲染前多次更新同一个状态 {#updating-the-same-state-multiple-times-before-the-next-render}

这种使用场景并不常见，但如果你想在下一次渲染之前多次更新同一个状态变量，不妨传递一个根据队列中的前一个状态计算下一状态的*函数*（例如 `setNumber(n => n + 1)`），而不是直接传递*下一个状态值*（例如 `setNumber(number + 1)`）。这是一种告诉 React“用状态值做某些操作”的方式，而不是简单替换它。

现在试试增加计数器吧：

```js
import { useState } from 'react';

export default function Counter() {
  const [number, setNumber] = useState(0);

  return (
    <>
      <h1>{number}</h1>
      <button onClick={() => {
        setNumber(n => n + 1);
        setNumber(n => n + 1);
        setNumber(n => n + 1);
      }}>+3</button>
    </>
  )
}
```

```css
button { display: inline-block; margin: 10px; font-size: 20px; }
h1 { display: inline-block; margin: 10px; width: 30px; text-align: center; }
```

:::info[交互示例]
[前往 React 官方文档运行示例](https://react.dev/learn/queueing-a-series-of-state-updates#updating-the-same-state-multiple-times-before-the-next-render)
:::

这里的 `n => n + 1` 称为**更新函数（updater function）**。将它传给状态设置函数时：

1. React 将该函数加入队列，等事件处理函数中的其余代码运行完后再处理它。
2. 下一次渲染期间，React 遍历队列，并提供最终更新后的状态。

```js
setNumber(n => n + 1);
setNumber(n => n + 1);
setNumber(n => n + 1);
```

以下是 React 在执行事件处理函数过程中如何处理这几行代码的：

1. `setNumber(n => n + 1)`：`n => n + 1` 是一个函数。React 将它加入队列。
2. `setNumber(n => n + 1)`：`n => n + 1` 是一个函数。React 将它加入队列。
3. `setNumber(n => n + 1)`：`n => n + 1` 是一个函数。React 将它加入队列。

下一次渲染期间调用 `useState` 时，React 会遍历队列。之前的 `number` 状态为 `0`，所以 React 会将它作为参数 `n` 传给第一个更新函数。然后，React 将前一个更新函数的返回值作为 `n` 传给下一个更新函数，以此类推：

| 排入队列的更新 | `n` | 返回 |
| --- | --- | --- |
| `n => n + 1` | `0` | `0 + 1 = 1` |
| `n => n + 1` | `1` | `1 + 1 = 2` |
| `n => n + 1` | `2` | `2 + 1 = 3` |

React 将 `3` 保存为最终结果，并通过 `useState` 返回它。

这就是为什么在上面的示例中，点击“+3”可以正确地将值增加 3。

### 替换状态后再对其执行更新，会发生什么？ {#what-happens-if-you-update-state-after-replacing-it}

下面这个事件处理函数又会发生什么？你觉得下一次渲染时 `number` 的值是多少？

```js
<button onClick={() => {
  setNumber(number + 5);
  setNumber(n => n + 1);
}}>
```

```js
import { useState } from 'react';

export default function Counter() {
  const [number, setNumber] = useState(0);

  return (
    <>
      <h1>{number}</h1>
      <button onClick={() => {
        setNumber(number + 5);
        setNumber(n => n + 1);
      }}>Increase the number</button>
    </>
  )
}
```

```css
button { display: inline-block; margin: 10px; font-size: 20px; }
h1 { display: inline-block; margin: 10px; width: 30px; text-align: center; }
```

:::info[交互示例]
[前往 React 官方文档运行示例](https://react.dev/learn/queueing-a-series-of-state-updates#what-happens-if-you-update-state-after-replacing-it)
:::

下面说明了这个事件处理函数告诉 React 做什么：

1. `setNumber(number + 5)`：`number` 为 `0`，也就是 `setNumber(0 + 5)`。React 将*“替换为 `5`”*加入队列。
2. `setNumber(n => n + 1)`：`n => n + 1` 是一个更新函数。React 将*那个函数*加入队列。

在下一次渲染期间，React 遍历状态队列：

| 排入队列的更新 | `n` | 返回 |
| --- | --- | --- |
| “替换为 `5`” | `0`（未使用） | `5` |
| `n => n + 1` | `5` | `5 + 1 = 6` |

React 将 `6` 保存为最终结果，并通过 `useState` 返回它。

:::tip[注意]

你可能已经注意到，`setState(5)` 实际上就像 `setState(n => 5)`，只不过未使用 `n`！

:::

### 更新状态后再替换它，会发生什么？ {#what-happens-if-you-replace-state-after-updating-it}

我们再试一个示例。你觉得下一次渲染时 `number` 会是多少？

```js
<button onClick={() => {
  setNumber(number + 5);
  setNumber(n => n + 1);
  setNumber(42);
}}>
```

```js
import { useState } from 'react';

export default function Counter() {
  const [number, setNumber] = useState(0);

  return (
    <>
      <h1>{number}</h1>
      <button onClick={() => {
        setNumber(number + 5);
        setNumber(n => n + 1);
        setNumber(42);
      }}>Increase the number</button>
    </>
  )
}
```

```css
button { display: inline-block; margin: 10px; font-size: 20px; }
h1 { display: inline-block; margin: 10px; width: 30px; text-align: center; }
```

:::info[交互示例]
[前往 React 官方文档运行示例](https://react.dev/learn/queueing-a-series-of-state-updates#what-happens-if-you-replace-state-after-updating-it)
:::

下面是 React 在执行该事件处理函数时如何处理这几行代码的：

1. `setNumber(number + 5)`：`number` 为 `0`，也就是 `setNumber(0 + 5)`。React 将*“替换为 `5`”*加入队列。
2. `setNumber(n => n + 1)`：`n => n + 1` 是一个更新函数。React 将*那个函数*加入队列。
3. `setNumber(42)`：React 将*“替换为 `42`”*加入队列。

在下一次渲染期间，React 遍历状态队列：

| 排入队列的更新 | `n` | 返回 |
| --- | --- | --- |
| “替换为 `5`” | `0`（未使用） | `5` |
| `n => n + 1` | `5` | `5 + 1 = 6` |
| “替换为 `42`” | `6`（未使用） | `42` |

然后，React 将 `42` 保存为最终结果，并通过 `useState` 返回它。

总结来说，可以这样理解你传给状态设置函数 `setNumber` 的内容：

- **更新函数**（例如 `n => n + 1`）会被加入队列。
- **任何其他的值**（例如数字 `5`）都会把“替换为 `5`”加入队列，忽略队列中已有内容的计算结果。

事件处理函数运行完毕后，React 会触发重新渲染。在重新渲染期间，React 会处理队列。更新函数在渲染过程中运行，所以**更新函数必须是[纯函数](/zh-doc-react/learn/keeping-components-pure/)**，且只应*返回*结果。不要在它内部尝试设置状态或执行其他副作用。在严格模式中，React 会执行每个更新函数两次（但丢弃第二次结果），帮助你发现错误。

### 命名惯例 {#naming-conventions}

通常，更新函数的参数会使用对应状态变量名称的首字母：

```js
setEnabled(e => !e);
setLastName(ln => ln.reverse());
setFriendCount(fc => fc * 2);
```

如果你喜欢更详尽的代码，另一个常见惯例是重复完整的状态变量名称，例如 `setEnabled(enabled => !enabled)`；或者使用前缀，例如 `setEnabled(prevEnabled => !prevEnabled)`。

:::tip[小结]

- 设置状态不会改变已有渲染中的变量，但会请求一次新渲染。
- React 在事件处理函数执行完毕后处理状态更新。这称为批处理。
- 要在一次事件中多次更新某个状态，可以使用 `setNumber(n => n + 1)` 这样的更新函数。

:::

## 试试这些挑战

#### 修复请求计数器 {#fix-a-request-counter}

你正在开发一个艺术品交易应用，它让用户可以同时提交同一件艺术品的多份订单。每当用户按下“Buy”按钮时，“Pending”计数器都应该加一。三秒后，“Pending”计数器应该减一，“Completed”计数器应加一。

但是，“Pending”计数器并没有按照预期运行。按下“Buy”时，它会降低到 `-1`（这应该不可能！）。如果快速点击两次，两个计数器的行为似乎都不可预测。

为什么会这样？请修复两个计数器。

```js
import { useState } from 'react';

export default function RequestTracker() {
  const [pending, setPending] = useState(0);
  const [completed, setCompleted] = useState(0);

  async function handleClick() {
    setPending(pending + 1);
    await delay(3000);
    setPending(pending - 1);
    setCompleted(completed + 1);
  }

  return (
    <>
      <h3>
        Pending: {pending}
      </h3>
      <h3>
        Completed: {completed}
      </h3>
      <button onClick={handleClick}>
        Buy
      </button>
    </>
  );
}

function delay(ms) {
  return new Promise(resolve => {
    setTimeout(resolve, ms);
  });
}
```

:::info[交互示例]
[前往 React 官方文档完成挑战](https://react.dev/learn/queueing-a-series-of-state-updates#fix-a-request-counter)
:::

<details>
<summary>解答</summary>

在 `handleClick` 事件处理函数内，`pending` 和 `completed` 的值对应点击事件发生时的值。首次渲染时，`pending` 为 `0`，所以 `setPending(pending - 1)` 变成了 `setPending(-1)`，这是错误的。由于你想对计数器进行*递增*或*递减*，而不是将其设为点击时就确定的某个具体值，因此可以改用更新函数：

```js
import { useState } from 'react';

export default function RequestTracker() {
  const [pending, setPending] = useState(0);
  const [completed, setCompleted] = useState(0);

  async function handleClick() {
    setPending(p => p + 1);
    await delay(3000);
    setPending(p => p - 1);
    setCompleted(c => c + 1);
  }

  return (
    <>
      <h3>
        Pending: {pending}
      </h3>
      <h3>
        Completed: {completed}
      </h3>
      <button onClick={handleClick}>
        Buy
      </button>
    </>
  );
}

function delay(ms) {
  return new Promise(resolve => {
    setTimeout(resolve, ms);
  });
}
```

:::info[交互示例]
[前往 React 官方文档查看解答](https://react.dev/learn/queueing-a-series-of-state-updates#fix-a-request-counter)
:::

这样就能确保增加或减少计数器时，依据的是其*最新*状态，而非点击发生时的状态。

</details>

#### 自己实现状态队列 {#implement-the-state-queue-yourself}

在这个挑战中，你将从零实现 React 的一小部分功能！这并没有听起来那么难。

滚动查看沙盒预览。注意它显示了**四个测试用例**。这些用例对应你在本页早些时候看到的示例。你的任务是实现 `getFinalState` 函数，使它为每个用例返回正确结果。如果正确实现了它，四个测试都应该通过。

你将收到两个参数：`baseState` 是初始状态（例如 `0`）；`queue` 是一个数组，其中混合包含按加入顺序排列的数字（例如 `5`）和更新函数（例如 `n => n + 1`）。

你的任务是返回最终状态，就像本页表格展示的那样！

<details>
<summary>提示</summary>

如果遇到困难，可以从这个代码结构开始：

```js
export function getFinalState(baseState, queue) {
  let finalState = baseState;

  for (let update of queue) {
    if (typeof update === 'function') {
      // TODO: apply the updater function
    } else {
      // TODO: replace the state
    }
  }

  return finalState;
}
```

补全缺失的代码！

</details>

```js src/processQueue.js active
export function getFinalState(baseState, queue) {
  let finalState = baseState;

  // TODO: do something with the queue...

  return finalState;
}
```

```js src/App.js
import { getFinalState } from './processQueue.js';

function increment(n) {
  return n + 1;
}
increment.toString = () => 'n => n+1';

export default function App() {
  return (
    <>
      <TestCase
        baseState={0}
        queue={[1, 1, 1]}
        expected={1}
      />
      <hr />
      <TestCase
        baseState={0}
        queue={[
          increment,
          increment,
          increment
        ]}
        expected={3}
      />
      <hr />
      <TestCase
        baseState={0}
        queue={[
          5,
          increment,
        ]}
        expected={6}
      />
      <hr />
      <TestCase
        baseState={0}
        queue={[
          5,
          increment,
          42,
        ]}
        expected={42}
      />
    </>
  );
}

function TestCase({
  baseState,
  queue,
  expected
}) {
  const actual = getFinalState(baseState, queue);
  return (
    <>
      <p>Base state: <b>{baseState}</b></p>
      <p>Queue: <b>[{queue.join(', ')}]</b></p>
      <p>Expected result: <b>{expected}</b></p>
      <p style={{
        color: actual === expected ?
          'green' :
          'red'
      }}>
        Your result: <b>{actual}</b>
        {' '}
        ({actual === expected ?
          'correct' :
          'wrong'
        })
      </p>
    </>
  );
}
```

:::info[交互示例]
[前往 React 官方文档完成挑战](https://react.dev/learn/queueing-a-series-of-state-updates#implement-the-state-queue-yourself)
:::

<details>
<summary>解答</summary>

这就是本页描述的、React 用来计算最终状态的确切算法：

```js src/processQueue.js active
export function getFinalState(baseState, queue) {
  let finalState = baseState;

  for (let update of queue) {
    if (typeof update === 'function') {
      // Apply the updater function.
      finalState = update(finalState);
    } else {
      // Replace the next state.
      finalState = update;
    }
  }

  return finalState;
}
```

```js src/App.js
import { getFinalState } from './processQueue.js';

function increment(n) {
  return n + 1;
}
increment.toString = () => 'n => n+1';

export default function App() {
  return (
    <>
      <TestCase
        baseState={0}
        queue={[1, 1, 1]}
        expected={1}
      />
      <hr />
      <TestCase
        baseState={0}
        queue={[
          increment,
          increment,
          increment
        ]}
        expected={3}
      />
      <hr />
      <TestCase
        baseState={0}
        queue={[
          5,
          increment,
        ]}
        expected={6}
      />
      <hr />
      <TestCase
        baseState={0}
        queue={[
          5,
          increment,
          42,
        ]}
        expected={42}
      />
    </>
  );
}

function TestCase({
  baseState,
  queue,
  expected
}) {
  const actual = getFinalState(baseState, queue);
  return (
    <>
      <p>Base state: <b>{baseState}</b></p>
      <p>Queue: <b>[{queue.join(', ')}]</b></p>
      <p>Expected result: <b>{expected}</b></p>
      <p style={{
        color: actual === expected ?
          'green' :
          'red'
      }}>
        Your result: <b>{actual}</b>
        {' '}
        ({actual === expected ?
          'correct' :
          'wrong'
        })
      </p>
    </>
  );
}
```

:::info[交互示例]
[前往 React 官方文档查看解答](https://react.dev/learn/queueing-a-series-of-state-updates#implement-the-state-queue-yourself)
:::

现在你已经知道 React 的这部分功能是如何运行的了！

</details>
