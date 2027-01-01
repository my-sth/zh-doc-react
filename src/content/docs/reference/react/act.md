---
title: "act"
slug: "reference/react/act"
original: "https://react.dev/reference/react/act"
sourceHash: "adf55dd299b987d99c7e1ab9b5d1459f197d43e2a7da22305de15503aff22a88"
---

`act` 是一个测试辅助函数，用于在执行断言前应用 React 中尚未处理的更新。

```js
await act(async actFn)
```

为了准备好组件以便执行断言，请将渲染组件和执行更新的代码包裹在 `await act()` 调用中。这让测试运行方式更接近 React 在浏览器中的实际工作方式。

:::info[提示]
你可能会觉得直接使用 `act()` 有些冗长。为避免编写部分样板代码，可以使用 [React Testing Library](https://testing-library.com/docs/react-testing-library/intro) 等库，其辅助函数已经用 `act()` 包裹。
:::

---

## API 参考 {#reference}

### `await act(async actFn)` {#await-act-async-actfn}

编写 UI 测试时，可以将渲染、用户事件或获取数据等任务视为与用户界面进行交互的一个个“单元”。React 提供名为 `act()` 的辅助函数，保证在执行任何断言前，与这些“单元”有关的所有更新都已处理并应用到 DOM。

`act` 的名称源于 [Arrange-Act-Assert](https://wiki.c2.com/?ArrangeActAssert)（准备、执行、断言）模式。

```js {2,4}
it ('renders with button disabled', async () => {
  await act(async () => {
    root.render(<TestComponent />)
  });
  expect(container.querySelector('button')).toBeDisabled();
});
```

:::info[提示]
我们推荐将 `act` 与 `await` 和 `async` 函数配合使用。虽然同步版本在很多情况下都能工作，但它并非适用于所有情况。由于 React 内部调度更新的方式，很难预测何时可以使用同步版本。

未来我们会弃用并移除同步版本。
:::

#### 参数 {#parameters}

- `async actFn`：一个异步函数，包裹被测试组件的渲染或交互。`actFn` 内触发的任何更新都会加入内部 act 队列，然后一起刷新，以处理并将所有变更应用到 DOM。由于该函数是异步的，React 也会运行跨越异步边界的代码，并刷新其中调度的更新。

#### 返回值 {#returns}

`act` 不返回任何值。

## 用法 {#usage}

测试组件时，可以使用 `act` 对其输出执行断言。

例如，假设我们有以下 `Counter` 组件，下方的用法示例展示如何测试它：

```js
function Counter() {
  const [count, setCount] = useState(0);
  const handleClick = () => {
    setCount(prev => prev + 1);
  }

  useEffect(() => {
    document.title = `You clicked ${count} times`;
  }, [count]);

  return (
    <div>
      <p>You clicked {count} times</p>
      <button onClick={handleClick}>
        Click me
      </button>
    </div>
  )
}
```

### 在测试中渲染组件 {#rendering-components-in-tests}

要测试组件的渲染输出，请将渲染包裹在 `act()` 内：

```js  {10,12}
import {act} from 'react';
import ReactDOMClient from 'react-dom/client';
import Counter from './Counter';

it('can render and update a counter', async () => {
  container = document.createElement('div');
  document.body.appendChild(container);

  // ✅ Render the component inside act().
  await act(() => {
    ReactDOMClient.createRoot(container).render(<Counter />);
  });

  const button = container.querySelector('button');
  const label = container.querySelector('p');
  expect(label.textContent).toBe('You clicked 0 times');
  expect(document.title).toBe('You clicked 0 times');
});
```

这里，我们创建一个容器，将它追加到文档中，然后在 `act()` 内渲染 `Counter` 组件。这保证了在执行断言之前，组件已经渲染，且其 Effect 已经应用。

使用 `act` 能够确保所有更新在执行断言前都已经应用。

### 在测试中派发事件 {#dispatching-events-in-tests}

要测试事件，请将事件派发包裹在 `act()` 内：

```js {17-19}
import {act} from 'react';
import ReactDOMClient from 'react-dom/client';
import Counter from './Counter';

it('can render and update a counter', async () => {
  const container = document.createElement('div');
  document.body.appendChild(container);

  await act(async () => {
    ReactDOMClient.createRoot(container).render(<Counter />);
  });

  const button = container.querySelector('button');
  const label = container.querySelector('p');

  // ✅ Dispatch the event inside act().
  await act(async () => {
    button.dispatchEvent(new MouseEvent('click', { bubbles: true }));
  });

  expect(label.textContent).toBe('You clicked 1 times');
  expect(document.title).toBe('You clicked 1 times');
});
```

这里，我们先使用 `act` 渲染组件，然后在另一个 `act()` 调用内派发事件。这保证了在执行断言之前，由该事件引起的所有更新都已应用。

:::warning[易错点]
不要忘记，只有在 DOM 容器添加到文档中后，派发 DOM 事件才能正常工作。你可以使用 [React Testing Library](https://testing-library.com/docs/react-testing-library/intro) 等库减少样板代码。
:::

## 故障排查 {#troubleshooting}

### 出现错误：“The current testing environment is not configured to support act(...)” {#error-the-current-testing-environment-is-not-configured-to-support-act}

使用 `act` 需要在测试环境中设置 `global.IS_REACT_ACT_ENVIRONMENT=true`，以确保 `act` 仅在正确的环境中使用。

如果未设置这个全局变量，你会看到类似以下的错误：

<pre><code>Warning: The current testing environment is not configured to support act(...)</code></pre>

要解决问题，请将以下代码添加到 React 测试的全局设置文件：

```js
global.IS_REACT_ACT_ENVIRONMENT=true
```

:::info[提示]
在使用 [React Testing Library](https://testing-library.com/docs/react-testing-library/intro) 等测试框架时，`IS_REACT_ACT_ENVIRONMENT` 已经为你设置好了。
:::
