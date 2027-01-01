---
title: "startTransition"
slug: "reference/react/startTransition"
original: "https://react.dev/reference/react/startTransition"
sourceHash: "7d0092e80020dbba1c9a195ab973a0df0ef5b907200c9c152112265c5127917f"
---

<span id="starttransition-api"></span>

`startTransition` 让你在后台渲染 UI 的一部分。

```js
startTransition(action)
```

---

## API 参考 {#reference}

### `startTransition(action)` {#starttransition}

`startTransition` 函数让你将一次 state 更新标记为 Transition（过渡）。

```js {7,9}
import { startTransition } from 'react';

function TabContainer() {
  const [tab, setTab] = useState('about');

  function selectTab(nextTab) {
    startTransition(() => {
      setTab(nextTab);
    });
  }
  // ...
}
```

[参见下方的更多示例。](#usage)

#### 参数 {#parameters}

- `action`：通过调用一个或多个 [`set` 函数](/zh-doc-react/reference/react/useState/#setstate)来更新某些 state 的函数。React 立即调用 `action`，不传入任何参数，并将 `action` 函数调用期间同步安排的所有 state 更新标记为 Transition。`action` 中通过 await 等待的异步调用都会包含在 Transition 中，但目前仍需将 `await` 之后的任何 `set` 函数用额外的 `startTransition` 包裹（参见[故障排查](/zh-doc-react/reference/react/useTransition/#react-doesnt-treat-my-state-update-after-await-as-a-transition)）。被标记为 Transition 的 state 更新将是[非阻塞的](#marking-a-state-update-as-a-non-blocking-transition)，而且[不会显示不必要的加载指示器](/zh-doc-react/reference/react/useTransition/#preventing-unwanted-loading-indicators)。

#### 返回值 {#returns}

`startTransition` 没有返回值。

#### 注意事项 {#caveats}

- `startTransition` 不提供跟踪 Transition 是否处于等待状态的方式。要在 Transition 进行期间显示等待指示器，需要改用 [`useTransition`](/zh-doc-react/reference/react/useTransition/)。
- 仅当你可访问某个 state 的 `set` 函数时，才能将其更新包裹到 Transition 中。如果希望响应某个 prop 或自定义 Hook 的返回值启动 Transition，请尝试改用 [`useDeferredValue`](/zh-doc-react/reference/react/useDeferredValue/)。
- 传给 `startTransition` 的函数立即调用，将执行期间发生的所有 state 更新都标记为 Transition。例如，如果尝试在 `setTimeout` 中进行 state 更新，就不会将它们标记为 Transition。
- 必须将任何异步请求后的 state 更新用另一个 `startTransition` 包裹，才能将它们标记为 Transition。这是未来将修复的已知限制（参见[故障排查](/zh-doc-react/reference/react/useTransition/#react-doesnt-treat-my-state-update-after-await-as-a-transition)）。
- 标记为 Transition 的 state 更新会被其他 state 更新打断。例如，在 Transition 中更新图表组件，但在图表重新渲染期间开始在输入框中打字，React 会在处理输入框的 state 更新后，重新开始图表组件的渲染工作。
- 不能使用 Transition 更新控制文本输入框。
- 若同时有多个进行中的 Transition，React 目前会将它们批处理。这个限制可能在未来版本中移除。

---

## 用法 {#usage}

### 将 state 更新标记为非阻塞的 Transition {#marking-a-state-update-as-a-non-blocking-transition}

可以通过将 state 更新包裹在 `startTransition` 调用中，将其标记为 *Transition*：

```js {7,9}
import { startTransition } from 'react';

function TabContainer() {
  const [tab, setTab] = useState('about');

  function selectTab(nextTab) {
    startTransition(() => {
      setTab(nextTab);
    });
  }
  // ...
}
```

Transition 让你即使在较慢的设备上，也能保持用户界面更新时的响应性。

使用 Transition 时，UI 在重新渲染期间仍能保持响应。例如，用户点击一个标签页，随后改变主意点击另一个标签页，无需等待第一次重新渲染结束就可以完成操作。

:::info[注意]
`startTransition` 与 [`useTransition`](/zh-doc-react/reference/react/useTransition/) 非常类似，但它不提供跟踪 Transition 是否正在进行的 `isPending` 标志。这一独立函数也不会与组件关联，因此如果传入的函数抛出错误或返回被拒绝的 Promise，React 将通过 [`reportError`](https://developer.mozilla.org/en-US/docs/Web/API/Window/reportError) 报告错误。在无法使用 `useTransition` 时可以调用 `startTransition`。例如，`startTransition` 可以在组件外使用，比如在数据处理库中。

[在 `useTransition` 页面了解 Transition 并查看示例。](/zh-doc-react/reference/react/useTransition/)
:::
