---
title: "cacheSignal"
slug: "reference/react/cacheSignal"
original: "https://react.dev/reference/react/cacheSignal"
sourceHash: "cdd8df4c1625a7807333aabc6f3e4fd799f446e4fc67d8091b84453073f59605"
---

<span id="cachesignal-api"></span>

:::info[React 服务端组件]
`cacheSignal` 目前仅用于 [React 服务端组件](https://react.dev/blog/2023/03/22/react-labs-what-we-have-been-working-on-march-2023#react-server-components)。
:::

`cacheSignal` 让你知道 `cache()` 的生命周期何时结束。

```js
const signal = cacheSignal();
```

---

## API 参考 {#reference}

### `cacheSignal` {#cachesignal}

调用 `cacheSignal` 来获取一个 `AbortSignal`。

```js {3,7}
import {cacheSignal} from 'react';
async function Component() {
  await fetch(url, { signal: cacheSignal() });
}
```

当 React 完成渲染时，`AbortSignal` 会被中止。这样，你就可以取消不再需要的、仍在进行的工作。

以下情况均视为渲染结束：

- React 已成功完成渲染。
- 渲染被中止。
- 渲染失败。

#### 参数 {#parameters}

此函数不接收任何参数。

#### 返回值 {#returns}

在渲染期间调用时，`cacheSignal` 返回一个 `AbortSignal`。否则，`cacheSignal()` 返回 `null`。

#### 注意事项 {#caveats}

- `cacheSignal` 目前仅用于 [React 服务端组件](/zh-doc-react/reference/rsc/server-components/)。在客户端组件中，它始终返回 `null`。未来，当客户端缓存刷新或失效时，客户端组件也将使用它。不要假定它在客户端永远返回 null。
- 如果在渲染之外调用，`cacheSignal` 会返回 `null`，以明确表明当前作用域并不会被永久缓存。

---

## 用法 {#usage}

### 取消正在进行的请求 {#cancel-in-flight-requests}

调用 ① `cacheSignal` 来中止正在进行的请求。

```js [[1, 4, "cacheSignal()"]]
import {cache, cacheSignal} from 'react';
const dedupedFetch = cache(fetch);
async function Component() {
  await dedupedFetch(url, { signal: cacheSignal() });
}
```

:::warning[陷阱]
不能使用 `cacheSignal` 中止在渲染之外启动的异步工作，例如：

```js
import {cacheSignal} from 'react';
// 🚩 Pitfall: The request will not actually be aborted if the rendering of `Component` is finished.
const response = fetch(url, { signal: cacheSignal() });
async function Component() {
  await response;
}
```
:::

### 忽略 React 完成渲染后发生的错误 {#ignore-errors-after-react-has-finished-rendering}

如果某个函数抛出错误，可能是因为取消操作（例如 ① 数据库连接已关闭）。你可以通过 ② `aborted` 属性判断错误是由取消操作引起的，还是真正的错误。对于因取消操作产生的错误，你可能希望 ③ 将其忽略。

```js [[1, 2, "./database"], [2, 8, "cacheSignal()?.aborted"], [3, 12, "return null"]]
import {cacheSignal} from "react";
import {queryDatabase, logError} from "./database";

async function getData(id) {
  try {
     return await queryDatabase(id);
  } catch (x) {
     if (!cacheSignal()?.aborted) {
        // only log if it's a real error and not due to cancellation
       logError(x);
     }
     return null;
  }
}

async function Component({id}) {
  const data = await getData(id);
  if (data === null) {
    return <div>No data available</div>;
  }
  return <div>{data.name}</div>;
}
```
