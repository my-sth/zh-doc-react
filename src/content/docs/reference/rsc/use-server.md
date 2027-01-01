---
title: "'use server'"
slug: "reference/rsc/use-server"
original: "https://react.dev/reference/rsc/use-server"
sourceHash: "22b6d2af3587d992f3f0a157cf55a1d48d0ef8ceff3e3621304b1181ae7e407c"
---

<span id="react-use-server-title"></span>

:::info[React Server Components]
`'use server'` 用于 [React Server Components](/zh-doc-react/reference/rsc/server-components/)。
:::

`'use server'` 标记可以从客户端代码调用的服务端函数。

---

## 参考 {#reference}

### `'use server'` {#use-server}

在 async 函数体的顶部添加 `'use server'`，将该函数标记为可由客户端调用。我们将这些函数称为[*服务端函数（Server Functions）*](/zh-doc-react/reference/rsc/server-functions/)。

```js {2}
async function addToCart(data) {
  'use server';
  // ...
}
```

在客户端调用服务端函数时，会向服务端发起一个网络请求，其中包含所传入参数的序列化副本。如果服务端函数返回一个值，该值将被序列化并返回给客户端。

除了单独用 `'use server'` 标记函数，还可以在文件顶部添加指令，标记该文件中的所有导出都是可以在任何位置使用的服务端函数，包括从客户端代码导入它们。

#### 注意事项 {#caveats}

- `'use server'` 必须位于函数或模块的最开头，置于其他任何代码（包括 import）之前（指令之前可以写注释）。它必须使用单引号或双引号，不能使用反引号。
- `'use server'` 只能用于服务端文件。由此得到的服务端函数可以通过 props 传递给客户端组件。参阅受支持的[可序列化类型](#serializable-parameters-and-return-values)。
- 如果要从[客户端代码](/zh-doc-react/reference/rsc/use-client/)导入服务端函数，该指令必须用在模块层级。
- 由于底层网络调用始终是异步的，`'use server'` 只能用于 async 函数。
- 始终将服务端函数的参数视为不可信输入，并对任何数据修改操作进行授权。请参阅[安全注意事项](#security)。
- 服务端函数应该在 [Transition](/zh-doc-react/reference/react/useTransition/) 中调用。传递给 [`<form action>`](/zh-doc-react/reference/react-dom/components/form/#props) 或 [`formAction`](/zh-doc-react/reference/react-dom/components/input/#props) 的服务端函数会自动在 Transition 中调用。
- 服务端函数是为更新服务端 state 的修改操作设计的，不推荐用于数据获取。因此，实现服务端函数的框架通常一次只处理一个 action，也没有缓存返回值的机制。

### 安全注意事项 {#security}

服务端函数的参数完全由客户端控制。出于安全考虑，始终将这些参数视为不可信输入，并确保根据需要进行验证和转义。

在任何服务端函数中，都要确保验证已登录用户是否有权执行该操作。

:::warning[开发中]
为了防止通过服务端函数发送敏感数据，有一些实验性的 taint API（污点 API），可防止唯一值和对象被传递给客户端代码。

参阅 [experimental_taintUniqueValue](/zh-doc-react/reference/react/experimental_taintUniqueValue/) 和 [experimental_taintObjectReference](/zh-doc-react/reference/react/experimental_taintObjectReference/)。
:::

### 可序列化参数与返回值 {#serializable-parameters-and-return-values}

由于客户端代码通过网络调用服务端函数，传入的任何参数都需要是可序列化的。

以下是服务端函数参数支持的类型：

- 原始类型
  - [string](https://developer.mozilla.org/en-US/docs/Glossary/String)
  - [number](https://developer.mozilla.org/en-US/docs/Glossary/Number)
  - [bigint](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/BigInt)
  - [boolean](https://developer.mozilla.org/en-US/docs/Glossary/Boolean)
  - [undefined](https://developer.mozilla.org/en-US/docs/Glossary/Undefined)
  - [null](https://developer.mozilla.org/en-US/docs/Glossary/Null)
  - [symbol](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Symbol)，仅限通过 [`Symbol.for`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Symbol/for) 注册到全局 Symbol 注册表的 Symbol
- 包含可序列化值的可迭代对象
  - [String](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String)
  - [Array](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array)
  - [Map](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Map)
  - [Set](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Set)
  - [TypedArray](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/TypedArray) 和 [ArrayBuffer](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/ArrayBuffer)
- [Date](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Date)
- [FormData](https://developer.mozilla.org/en-US/docs/Web/API/FormData) 实例
- 普通[对象](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object)：使用[对象初始化器](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Object_initializer)创建、且属性可序列化的对象
- 属于服务端函数的函数
- [Promise](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise)

特别需要注意的是，以下类型不受支持：

- React 元素或 [JSX](/zh-doc-react/learn/writing-markup-with-jsx/)
- 函数，包括组件函数或任何不是服务端函数的其他函数
- [类](https://developer.mozilla.org/en-US/docs/Learn/JavaScript/Objects/Classes_in_JavaScript)
- 任何类的实例对象（上述内置类型除外），或者具有 [null 原型](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object#null-prototype_objects)的对象
- 未注册到全局的 Symbol，例如 `Symbol('my new symbol')`
- 事件处理函数中的 event 对象

受支持的可序列化返回值类型，与作为服务端和客户端边界的客户端组件的[可序列化 props](/zh-doc-react/reference/rsc/use-client/#serializable-types) 相同。

## 用法 {#usage}

### 表单中的服务端函数 {#server-functions-in-forms}

服务端函数最常见的使用场景是调用修改数据的函数。在浏览器中，[HTML form 元素](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/form)是用户提交修改操作的传统方式。借助 React Server Components，React 对将服务端函数作为[表单](/zh-doc-react/reference/react-dom/components/form/)中的 Action 提供了一等支持。

下面是一个允许用户申请用户名的表单。

```js [[1, 3, "formData"]]
// App.js

async function requestUsername(formData) {
  'use server';
  const username = formData.get('username');
  // ...
}

export default function App() {
  return (
    <form action={requestUsername}>
      <input type="text" name="username" />
      <button type="submit">Request</button>
    </form>
  );
}
```

此例中，`requestUsername` 是一个传给 `<form>` 的服务端函数。用户提交此表单时，会向服务端函数 `requestUsername` 发送网络请求。当在表单中调用服务端函数时，React 会将表单的（步骤 1）[FormData](https://developer.mozilla.org/en-US/docs/Web/API/FormData) 作为第一个参数传给服务端函数。

通过向表单的 `action` 传入服务端函数，React 可以对表单实现[渐进增强](https://developer.mozilla.org/en-US/docs/Glossary/Progressive_Enhancement)。这意味着，可以在 JavaScript bundle 加载之前提交表单。

#### 处理表单中的返回值 {#handling-return-values}

在申请用户名的表单中，用户名可能不可用。`requestUsername` 应当告诉我们操作是否失败。

要在支持渐进增强的同时，依据服务端函数的结果更新 UI，请使用 [`useActionState`](/zh-doc-react/reference/react/useActionState/)。

```js
// requestUsername.js
'use server';

export default async function requestUsername(prevState, formData) {
  const username = formData.get('username');
  if (canRequest(username)) {
    // ...
    return 'successful';
  }
  return 'failed';
}
```

```js {4,8}, [[2, 2, "'use client'"]]
// UsernameForm.js
'use client';

import { useActionState } from 'react';
import requestUsername from './requestUsername';

function UsernameForm() {
  const [state, action] = useActionState(requestUsername, null, 'n/a');

  return (
    <>
      <form action={action}>
        <input type="text" name="username" />
        <button type="submit">Request</button>
      </form>
      <p>Last submission request returned: {state}</p>
    </>
  );
}
```

注意，与大多数 Hook 一样，`useActionState` 只能在（步骤 1）[客户端代码](/zh-doc-react/reference/rsc/use-client/)中调用。

### 在 `<form>` 外部调用服务端函数 {#calling-a-server-function-outside-of-form}

服务端函数是对外暴露的服务端端点，可以在客户端代码中的任何位置调用。

在[表单](/zh-doc-react/reference/react-dom/components/form/)之外使用服务端函数时，请在 [Transition](/zh-doc-react/reference/react/useTransition/) 中调用它。这样你就能够展示加载指示器、呈现[乐观状态更新](/zh-doc-react/reference/react/useOptimistic/)，并处理意外错误。表单会自动将服务端函数包裹在 Transition 中。

```js {9-14}
import incrementLike from './actions';
import { useState, useTransition } from 'react';

function LikeButton() {
  const [isPending, startTransition] = useTransition();
  const [likeCount, setLikeCount] = useState(0);

  const onClick = () => {
    startTransition(async () => {
      const currentCount = await incrementLike();
      startTransition(() => {
        setLikeCount(currentCount);
      });
    });
  };

  return (
    <>
      <p>Total Likes: {likeCount}</p>
      <button onClick={onClick} disabled={isPending}>Like</button>
    </>
  );
}
```

```js
// actions.js
'use server';

let likeCount = 0;
export default async function incrementLike() {
  likeCount++;
  return likeCount;
}
```

要读取服务端函数的返回值，需要使用 `await` 等待所返回的 Promise。
