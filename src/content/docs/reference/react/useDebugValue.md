---
title: "useDebugValue"
slug: "reference/react/useDebugValue"
original: "https://react.dev/reference/react/useDebugValue"
sourceHash: "1a354cbcb433363818b211db0a9421191b844aa032f06758f6a293065f8ac69f"
---

<span id="react-usedebugvalue-title"></span>

`useDebugValue` 是一个 React Hook，可让你在 [React DevTools](/zh-doc-react/learn/react-developer-tools/) 中为自定义 Hook 添加标签。

```js
useDebugValue(value, format?)
```

## API 参考 {#reference}

### `useDebugValue(value, format?)` {#usedebugvalue}

在[自定义 Hook](/zh-doc-react/learn/reusing-logic-with-custom-hooks/) 的顶层调用 `useDebugValue`，以显示易读的调试值：

```js
import { useDebugValue } from 'react';

function useOnlineStatus() {
  // ...
  useDebugValue(isOnline ? 'Online' : 'Offline');
  // ...
}
```

[在下方查看更多示例。](#usage)

#### 参数 {#parameters}

* `value`：希望在 React DevTools 中显示的值。它可以是任意类型。
* **可选** `format`：格式化函数。检查组件时，React DevTools 将使用 `value` 作为参数调用该格式化函数，然后显示其返回的格式化值（可以是任意类型）。如果不指定格式化函数，将显示原始的 `value` 本身。

#### 返回值 {#returns}

`useDebugValue` 不返回任何内容。

## 用法 {#usage}

### 为自定义 Hook 添加标签 {#adding-a-label-to-a-custom-hook}

在[自定义 Hook](/zh-doc-react/learn/reusing-logic-with-custom-hooks/) 的顶层调用 `useDebugValue`，为 [React DevTools](/zh-doc-react/learn/react-developer-tools/) 显示易读的**调试值**（步骤 1）。

```js [[1, 5, "isOnline ? 'Online' : 'Offline'"]]
import { useDebugValue } from 'react';

function useOnlineStatus() {
  // ...
  useDebugValue(isOnline ? 'Online' : 'Offline');
  // ...
}
```

这会让调用 `useOnlineStatus` 的组件在被检查时获得类似 `OnlineStatus: "Online"` 的标签：

![React DevTools 中显示调试值的截图](/zh-doc-react/images/docs/react-devtools-usedebugvalue.png)

若没有调用 `useDebugValue`，只会显示底层数据（在这个示例中是 `true`）。

:::info[交互示例]
[在 React 官方原文章节中运行、编辑此示例](https://react.dev/reference/react/useDebugValue#adding-a-label-to-a-custom-hook)。

以下保留完整示例代码。
:::

```js
import { useOnlineStatus } from './useOnlineStatus.js';

function StatusBar() {
  const isOnline = useOnlineStatus();
  return <h1>{isOnline ? '✅ Online' : '❌ Disconnected'}</h1>;
}

export default function App() {
  return <StatusBar />;
}
```

```js src/useOnlineStatus.js active
import { useSyncExternalStore, useDebugValue } from 'react';

export function useOnlineStatus() {
  const isOnline = useSyncExternalStore(subscribe, () => navigator.onLine, () => true);
  useDebugValue(isOnline ? 'Online' : 'Offline');
  return isOnline;
}

function subscribe(callback) {
  window.addEventListener('online', callback);
  window.addEventListener('offline', callback);
  return () => {
    window.removeEventListener('online', callback);
    window.removeEventListener('offline', callback);
  };
}
```

:::info[注意]
不要给每个自定义 Hook 都添加调试值。对于属于共享库、且内部数据结构复杂而难以检查的自定义 Hook，它最有价值。
:::

### 延迟格式化调试值 {#deferring-formatting-of-a-debug-value}

也可以将格式化函数作为 `useDebugValue` 的第二个参数传入：

```js [[1, 1, "date", 18], [2, 1, "date.toDateString()"]]
useDebugValue(date, date => date.toDateString());
```

格式化函数将以**调试值**（步骤 1）作为参数，并应返回**格式化后的显示值**（步骤 2）。检查组件时，React DevTools 会调用此函数并显示其结果。

这样就避免了在组件未被实际检查时运行可能代价较高的格式化逻辑。例如，如果 `date` 是一个 Date 值，这能避免每次渲染都对它调用 `toDateString()`。
