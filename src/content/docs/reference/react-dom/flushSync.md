---
title: "flushSync"
slug: "reference/react-dom/flushSync"
original: "https://react.dev/reference/react-dom/flushSync"
sourceHash: "439406f6565ea5fab5102741aa760e66016d56e285ecf1426301904c45abcbe9"
---

<span id="react-flushSync-title"></span>

:::warning[陷阱]
`flushSync` 并不常用，而且可能损害应用的性能。
:::

`flushSync` 让你能够强制 React 同步处理所提供回调中的任何更新，确保 DOM 立即更新。

```js
flushSync(callback)
```

## 参考 {#reference}

### `flushSync(callback)` {#flushsync}

调用 `flushSync`，可以强制 React 立即处理尚未完成的工作并同步更新 DOM。

```js
import { flushSync } from 'react-dom';

flushSync(() => {
  setSomething(123);
});
```

大多数情况下，可以避免使用 `flushSync`。只有别无选择时才使用它。

[查看下方的更多示例。](#usage)

#### 参数 {#parameters}

* `callback`：一个函数。React 会立即调用此回调，并同步处理其中的任何更新。它也可能处理尚未完成的更新、Effect 或 Effect 中的更新。如果某次更新由于此次 `flushSync` 调用而挂起，后备内容可能会重新显示。

#### 返回值 {#returns}

`flushSync` 返回 `undefined`。

#### 注意事项 {#caveats}

* `flushSync` 可能会显著损害性能，请尽量少用。
* `flushSync` 可能强制尚未完成的 Suspense 边界显示其 `fallback` 状态。
* `flushSync` 可能会在返回之前运行尚未执行的 Effect，并同步应用其中的任何更新。
* 如有必要，为了处理回调内的更新，`flushSync` 可能也会处理回调外的更新。例如，如果某次点击产生了尚未处理的更新，React 可能会先处理这些更新，再处理回调内的更新。

## 用法 {#usage}

### 为第三方集成同步处理更新 {#flushing-updates-for-third-party-integrations}

与浏览器 API 或 UI 库等第三方代码集成时，有时需要强制 React 立即处理更新。使用 `flushSync` 可以强制 React 同步处理回调内的任何状态更新（见下方代码中的第 1 步）：

```js [[1, 2, "setSomething(123)"]]
flushSync(() => {
  setSomething(123);
});
// By this line, the DOM is updated.
```

这样可以确保运行下一行代码时，React 已经更新了 DOM。

**`flushSync` 并不常用，频繁使用它可能会显著损害应用的性能。** 如果应用只使用 React API，而不集成第三方库，就不应该需要 `flushSync`。

不过，在与浏览器 API 等第三方代码集成时，它可能很有用。

一些浏览器 API 要求在回调结束时，回调内的结果已经同步写入 DOM，以便浏览器能对渲染后的 DOM 执行操作。大多数情况下，React 会自动处理这些问题。但在某些情况下，可能需要强制同步更新。

例如，浏览器的 `onbeforeprint` API 允许在打印对话框打开之前立即更改页面。这对于应用自定义打印样式、让文档在打印时显示得更好很有用。在下面的示例中，你会在 `onbeforeprint` 回调内使用 `flushSync`，立即将 React 状态更新到 DOM。这样，当打印对话框打开时，`isPrinting` 就会显示为“yes”：

```js src/App.js active
import { useState, useEffect } from 'react';
import { flushSync } from 'react-dom';

export default function PrintApp() {
  const [isPrinting, setIsPrinting] = useState(false);

  useEffect(() => {
    function handleBeforePrint() {
      flushSync(() => {
        setIsPrinting(true);
      })
    }

    function handleAfterPrint() {
      setIsPrinting(false);
    }

    window.addEventListener('beforeprint', handleBeforePrint);
    window.addEventListener('afterprint', handleAfterPrint);
    return () => {
      window.removeEventListener('beforeprint', handleBeforePrint);
      window.removeEventListener('afterprint', handleAfterPrint);
    }
  }, []);

  return (
    <>
      <h1>isPrinting: {isPrinting ? 'yes' : 'no'}</h1>
      <button onClick={() => window.print()}>
        Print
      </button>
    </>
  );
}
```

:::info[交互示例]
[在官网运行示例](https://react.dev/reference/react-dom/flushSync#flushing-updates-for-third-party-integrations)
:::

如果不使用 `flushSync`，打印对话框会将 `isPrinting` 显示为“no”。这是因为 React 会异步地批量处理更新，而打印对话框会在状态更新之前显示。

:::warning[陷阱]
`flushSync` 可能显著损害性能，还可能意外地强制尚未完成的 Suspense 边界显示其后备状态。

大多数情况下，都可以避免使用 `flushSync`，因此只有别无选择时才使用它。
:::

## 故障排查 {#troubleshooting}

### 我收到错误：“flushSync was called from inside a lifecycle method” {#im-getting-an-error-flushsync-was-called-from-inside-a-lifecycle-method}

React 无法在渲染进行到一半时执行 `flushSync`。如果这样做，调用不会产生效果，并会发出警告：

> Warning: flushSync was called from inside a lifecycle method. React cannot flush when React is already rendering. Consider moving this call to a scheduler task or micro task.

这条警告表示：在生命周期方法内调用了 flushSync。React 正在渲染时无法立即处理更新，请考虑将此调用移到调度器任务或微任务中。

包括在以下位置调用 `flushSync`：

- 渲染组件时。
- `useLayoutEffect` 或 `useEffect` Hook 内部。
- 类组件生命周期方法内部。

例如，在 Effect 中调用 `flushSync` 不会产生效果，并会发出警告：

```js
import { useEffect } from 'react';
import { flushSync } from 'react-dom';

function MyComponent() {
  useEffect(() => {
    // 🚩 Wrong: calling flushSync inside an effect
    flushSync(() => {
      setSomething(newValue);
    });
  }, []);

  return <div>{/* ... */}</div>;
}
```

要修复这一问题，通常应将 `flushSync` 调用移到事件处理函数中：

```js
function handleClick() {
  // ✅ Correct: flushSync in event handlers is safe
  flushSync(() => {
    setSomething(newValue);
  });
}
```

如果难以移到事件处理函数中，可以在微任务中延迟执行 `flushSync`：

```js {3,7}
useEffect(() => {
  // ✅ Correct: defer flushSync to a microtask
  queueMicrotask(() => {
    flushSync(() => {
      setSomething(newValue);
    });
  });
}, []);
```

这样可以让当前渲染完成，并安排另一次同步渲染来立即处理更新。

:::warning[陷阱]
`flushSync` 可能显著损害性能，而这种特定用法对性能的影响更大。只有在尝试过所有其他方案之后，才应将微任务内调用 `flushSync` 作为逃生口。
:::
