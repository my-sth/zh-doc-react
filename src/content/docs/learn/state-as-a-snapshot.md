---
title: "状态是快照"
slug: "learn/state-as-a-snapshot"
original: "https://react.dev/learn/state-as-a-snapshot"
sourceHash: "79840d502106ac4a8e3abd6d68138e345d7e67926312062ccb205ab907e1ed35"
---

状态变量可能看起来和可读可写的普通 JavaScript 变量一样。然而，状态的行为更像快照。设置状态并不会改变你已经拿到的状态变量，而是触发重新渲染。

:::tip[你将学到]

- 设置状态如何触发重新渲染
- 状态何时以及如何更新
- 为什么设置状态后它不会立即更新
- 事件处理函数如何访问状态的“快照”

:::

## 设置状态触发渲染 {#setting-state-triggers-renders}

你可能认为，用户界面会直接响应点击等用户事件而发生变化。在 React 中，实际情况和这个思维模型略有不同。上一页中你已经看到，[设置状态会向 React 请求一次重新渲染](/zh-doc-react/learn/render-and-commit/#step-1-trigger-a-render)。这意味着，如果要让界面响应事件，你需要*更新状态*。

在这个示例中，点击“send”时，`setIsSent(true)` 告诉 React 重新渲染 UI：

```js
import { useState } from 'react';

export default function Form() {
  const [isSent, setIsSent] = useState(false);
  const [message, setMessage] = useState('Hi!');
  if (isSent) {
    return <h1>Your message is on its way!</h1>
  }
  return (
    <form onSubmit={(e) => {
      e.preventDefault();
      setIsSent(true);
      sendMessage(message);
    }}>
      <textarea
        placeholder="Message"
        value={message}
        onChange={e => setMessage(e.target.value)}
      />
      <button type="submit">Send</button>
    </form>
  );
}

function sendMessage(message) {
  // ...
}
```

```css
label, textarea { margin-bottom: 10px; display: block; }
```

:::info[交互示例]
[前往 React 官方文档运行示例](https://react.dev/learn/state-as-a-snapshot#setting-state-triggers-renders)
:::

下面是点击按钮后发生的事情：

1. 执行 `onSubmit` 事件处理函数。
2. `setIsSent(true)` 将 `isSent` 设置为 `true`，并将一次新的渲染加入队列。
3. React 根据新的 `isSent` 值重新渲染组件。

让我们进一步了解状态和渲染的关系。

## 渲染获取某一时刻的快照 {#rendering-takes-a-snapshot-in-time}

[“渲染”](/zh-doc-react/learn/render-and-commit/#step-2-react-renders-your-components)意味着 React 调用你的组件，也就是一个函数。函数返回的 JSX 就像某个时刻的 UI 快照。它的 props、事件处理函数和局部变量都是**利用渲染时的状态计算得到的**。

与照片或电影的单帧画面不同，你返回的 UI“快照”可以进行交互。它包含事件处理函数等逻辑，用于指定响应输入时发生的事情。React 更新屏幕，让它和这个快照一致，并连接事件处理函数。因此，点击按钮会触发 JSX 中的点击处理函数。

当 React 重新渲染一个组件时：

1. React 再次调用你的函数。
2. 你的函数返回一个新的 JSX 快照。
3. React 随后更新屏幕，使其与函数返回的快照一致。

<div class="react-diagram-group">
  <figure class="react-doc-diagram"><img src="/zh-doc-react/images/i_render1.png" alt="React 执行函数。" loading="lazy" /><figcaption>React 执行函数</figcaption></figure>
  <figure class="react-doc-diagram"><img src="/zh-doc-react/images/i_render2.png" alt="计算快照。" loading="lazy" /><figcaption>计算快照</figcaption></figure>
  <figure class="react-doc-diagram"><img src="/zh-doc-react/images/i_render3.png" alt="更新 DOM 树。" loading="lazy" /><figcaption>更新 DOM 树</figcaption></figure>
</div>

状态作为组件的记忆，不像函数返回之后就消失的普通变量。状态实际上“存放”在 React 内部，就像放在架子上一样，处于你的函数之外。React 调用你的组件时，会提供那次特定渲染所对应的状态快照。你的组件返回一个 UI 快照，其 JSX 包含一组新的 props 和事件处理函数，**这些都是利用那次渲染的状态值计算得到的！**

<div class="react-diagram-group">
  <figure class="react-doc-diagram"><img src="/zh-doc-react/images/i_state-snapshot1.png" alt="你告诉 React 更新状态。" loading="lazy" /><figcaption>你告诉 React 更新状态</figcaption></figure>
  <figure class="react-doc-diagram"><img src="/zh-doc-react/images/i_state-snapshot2.png" alt="React 更新状态值。" loading="lazy" /><figcaption>React 更新状态值</figcaption></figure>
  <figure class="react-doc-diagram"><img src="/zh-doc-react/images/i_state-snapshot3.png" alt="React 将状态值的快照传入组件。" loading="lazy" /><figcaption>React 将状态值的快照传入组件</figcaption></figure>
</div>

这里有一个小实验，展示这种机制是如何运作的。你可能预期，在下面这个示例中点击“+3”按钮时，计数器会增加三次，因为函数调用了三次 `setNumber(number + 1)`。

看看点击“+3”按钮会发生什么：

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
[前往 React 官方文档运行示例](https://react.dev/learn/state-as-a-snapshot#rendering-takes-a-snapshot-in-time)
:::

注意，每次点击只会让 `number` 增加一次！

**设置状态只会改变*下一次*渲染的状态。** 首次渲染期间，`number` 是 `0`。因此，在*那一次渲染*的 `onClick` 处理函数中，即使调用了 `setNumber(number + 1)`，`number` 的值仍然是 `0`：

```js
<button onClick={() => {
  setNumber(number + 1);
  setNumber(number + 1);
  setNumber(number + 1);
}}>+3</button>
```

这个按钮的点击处理函数告诉 React 做下面这些事：

1. `setNumber(number + 1)`：`number` 是 `0`，也就是 `setNumber(0 + 1)`。
   - React 准备在下一次渲染时将 `number` 改为 `1`。
2. `setNumber(number + 1)`：`number` 是 `0`，也就是 `setNumber(0 + 1)`。
   - React 准备在下一次渲染时将 `number` 改为 `1`。
3. `setNumber(number + 1)`：`number` 是 `0`，也就是 `setNumber(0 + 1)`。
   - React 准备在下一次渲染时将 `number` 改为 `1`。

即使调用了三次 `setNumber(number + 1)`，在*这次渲染*的事件处理函数中 `number` 始终为 `0`，所以你将状态设置为 `1` 三次。这就是为什么事件处理函数运行结束后，React 重新渲染组件时，`number` 等于 `1` 而不是 `3`。

还可以在脑海中将代码里的状态变量替换为它们的值，来理解这一过程。因为对于*这次渲染*，状态变量 `number` 为 `0`，所以它的事件处理函数相当于：

```js
<button onClick={() => {
  setNumber(0 + 1);
  setNumber(0 + 1);
  setNumber(0 + 1);
}}>+3</button>
```

下一次渲染时，`number` 是 `1`，所以*那次渲染*的点击处理函数相当于：

```js
<button onClick={() => {
  setNumber(1 + 1);
  setNumber(1 + 1);
  setNumber(1 + 1);
}}>+3</button>
```

这就是为什么再次点击按钮会把计数器设为 `2`，下一次点击则会把它设为 `3`，以此类推。

## 状态随时间变化 {#state-over-time}

挺有意思吧。试着猜一下，点击下面这个按钮，提示框会显示什么：

```js
import { useState } from 'react';

export default function Counter() {
  const [number, setNumber] = useState(0);

  return (
    <>
      <h1>{number}</h1>
      <button onClick={() => {
        setNumber(number + 5);
        alert(number);
      }}>+5</button>
    </>
  )
}
```

```css
button { display: inline-block; margin: 10px; font-size: 20px; }
h1 { display: inline-block; margin: 10px; width: 30px; text-align: center; }
```

:::info[交互示例]
[前往 React 官方文档运行示例](https://react.dev/learn/state-as-a-snapshot#state-over-time)
:::

使用之前的代入方法，你可以猜到提示框会显示“0”：

```js
setNumber(0 + 5);
alert(0);
```

但是，如果给提示框加一个定时器，让它在组件重新渲染*之后*才弹出，会发生什么？它会显示“0”还是“5”？先猜猜看！

```js
import { useState } from 'react';

export default function Counter() {
  const [number, setNumber] = useState(0);

  return (
    <>
      <h1>{number}</h1>
      <button onClick={() => {
        setNumber(number + 5);
        setTimeout(() => {
          alert(number);
        }, 3000);
      }}>+5</button>
    </>
  )
}
```

```css
button { display: inline-block; margin: 10px; font-size: 20px; }
h1 { display: inline-block; margin: 10px; width: 30px; text-align: center; }
```

:::info[交互示例]
[前往 React 官方文档运行示例](https://react.dev/learn/state-as-a-snapshot#state-over-time)
:::

觉得意外吗？使用代入法，你可以看到传给提示框的状态“快照”。

```js
setNumber(0 + 5);
setTimeout(() => {
  alert(0);
}, 3000);
```

提示框出现时，React 中存储的状态可能已经改变了，但安排这个提示框出现时，用的是用户进行交互那一刻的状态快照！

**一个状态变量的值在一次渲染中永远不会发生变化，** 即使它的事件处理函数代码是异步的。在*那次渲染*的 `onClick` 中，即使调用了 `setNumber(number + 5)`，`number` 的值也依然是 `0`。在 React 调用组件给 UI“拍快照”的时候，这个值就已经“固定”了。

下面展示了这种行为如何让事件处理函数更不容易受到时序问题影响。下面是一个延迟五秒发送消息的表单。想象这样一个场景：

1. 按下“Send”按钮，向 Alice 发送“Hello”。
2. 五秒延迟结束前，将“To”字段的值切换为“Bob”。

你预期 `alert` 会显示什么？会显示“You said Hello to Alice”，还是“You said Hello to Bob”？根据你刚学到的知识猜一下，再亲自试试：

```js
import { useState } from 'react';

export default function Form() {
  const [to, setTo] = useState('Alice');
  const [message, setMessage] = useState('Hello');

  function handleSubmit(e) {
    e.preventDefault();
    setTimeout(() => {
      alert(`You said ${message} to ${to}`);
    }, 5000);
  }

  return (
    <form onSubmit={handleSubmit}>
      <label>
        To:{' '}
        <select
          value={to}
          onChange={e => setTo(e.target.value)}>
          <option value="Alice">Alice</option>
          <option value="Bob">Bob</option>
        </select>
      </label>
      <textarea
        placeholder="Message"
        value={message}
        onChange={e => setMessage(e.target.value)}
      />
      <button type="submit">Send</button>
    </form>
  );
}
```

```css
label, textarea { margin-bottom: 10px; display: block; }
```

:::info[交互示例]
[前往 React 官方文档运行示例](https://react.dev/learn/state-as-a-snapshot#state-over-time)
:::

**React 会在一次渲染的事件处理函数内将状态值保持“固定”。** 无须担心代码运行期间状态是否已经发生变化。

不过，如果你想要在重新渲染前读取最新状态，该怎么办？你需要使用[状态更新函数](/zh-doc-react/learn/queueing-a-series-of-state-updates/)，下一页会介绍！

:::tip[小结]

- 设置状态会请求一次新渲染。
- React 将状态存储在组件外部，就像放在架子上一样。
- 调用 `useState` 时，React 会提供*那次渲染*的状态快照。
- 变量和事件处理函数不会“跨越”重新渲染继续存在。每一次渲染都有各自的事件处理函数。
- 每一次渲染（以及其中的函数）总能“看到”React 提供给*那次*渲染的状态快照。
- 就像思考渲染后的 JSX 一样，你也可以在心中将事件处理函数里的状态变量替换为其值。
- 过去创建的事件处理函数持有创建它们的那次渲染的状态值。

:::

## 试试这些挑战

#### 实现一个交通信号灯 {#implement-a-traffic-light}

这是一个人行横道交通信号灯组件，点击按钮时会切换状态：

```js
import { useState } from 'react';

export default function TrafficLight() {
  const [walk, setWalk] = useState(true);

  function handleClick() {
    setWalk(!walk);
  }

  return (
    <>
      <button onClick={handleClick}>
        Change to {walk ? 'Stop' : 'Walk'}
      </button>
      <h1 style={{
        color: walk ? 'darkgreen' : 'darkred'
      }}>
        {walk ? 'Walk' : 'Stop'}
      </h1>
    </>
  );
}
```

```css
h1 { margin-top: 20px; }
```

:::info[交互示例]
[前往 React 官方文档完成挑战](https://react.dev/learn/state-as-a-snapshot#implement-a-traffic-light)
:::

在点击处理函数中添加一个 `alert`。信号灯为绿色，显示“Walk”时，点击按钮应该提示“Stop is next”。信号灯为红色，显示“Stop”时，点击按钮应该提示“Walk is next”。

你将 `alert` 放在调用 `setWalk` 之前还是之后，会有区别吗？

<details>
<summary>解答</summary>

你的 `alert` 应该是这样的：

```js
import { useState } from 'react';

export default function TrafficLight() {
  const [walk, setWalk] = useState(true);

  function handleClick() {
    setWalk(!walk);
    alert(walk ? 'Stop is next' : 'Walk is next');
  }

  return (
    <>
      <button onClick={handleClick}>
        Change to {walk ? 'Stop' : 'Walk'}
      </button>
      <h1 style={{
        color: walk ? 'darkgreen' : 'darkred'
      }}>
        {walk ? 'Walk' : 'Stop'}
      </h1>
    </>
  );
}
```

```css
h1 { margin-top: 20px; }
```

:::info[交互示例]
[前往 React 官方文档查看解答](https://react.dev/learn/state-as-a-snapshot#implement-a-traffic-light)
:::

放在调用 `setWalk` 之前还是之后都没有区别。那次渲染的 `walk` 值已经固定。调用 `setWalk` 只会改变*下一次*渲染的值，不会影响上一次渲染的事件处理函数。

下面这行代码起初可能让你觉得不合直觉：

```js
alert(walk ? 'Stop is next' : 'Walk is next');
```

但是，如果你将它理解为“当信号灯显示‘Walk now’时，提示消息应该是‘Stop is next’”，就很合理了。你的事件处理函数中 `walk` 变量与那次渲染的 `walk` 值相同，并且不会改变。

可以通过代入法验证这一点。当 `walk` 是 `true` 时，你得到：

```js
<button onClick={() => {
  setWalk(false);
  alert('Stop is next');
}}>
  Change to Stop
</button>
<h1 style={{color: 'darkgreen'}}>
  Walk
</h1>
```

因此，点击“Change to Stop”会安排一次将 `walk` 设为 `false` 的渲染，并提示“Stop is next”。

</details>
