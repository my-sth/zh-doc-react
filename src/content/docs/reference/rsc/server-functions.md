---
title: "服务端函数（Server Functions）"
slug: "reference/rsc/server-functions"
original: "https://react.dev/reference/rsc/server-functions"
sourceHash: "6d46d797aa4704cf8444e681a373ef9b77c1a6221b737f0b23020eada049d31a"
---

<span id="react-server-functions-title"></span>

:::info[React Server Components]
服务端函数用于 [React Server Components](/zh-doc-react/reference/rsc/server-components/)。

**注意：** 在 2024 年 9 月之前，我们将所有服务端函数称为“Server Actions”。如果某个服务端函数被传入一个 action prop，或从 action 内部调用，那么它就是一个 Server Action，但并非所有服务端函数都是 Server Action。本篇文档已更新命名，以体现服务端函数可以有多种用途。
:::

服务端函数允许客户端组件调用在服务端执行的异步函数。

:::info[注意]

#### 如何实现对服务端函数的支持？ {#how-do-i-build-support-for-server-functions}

虽然 React 19 中的服务端函数已经稳定，并且不会在次版本之间产生破坏性变更，但是在 React Server Components 打包器或框架中用于实现服务端函数的底层 API 不遵循语义化版本规范（semver），在 React 19.x 的不同次版本之间可能产生破坏性变更。

如果要作为打包器或框架支持服务端函数，我们建议固定到某个特定的 React 版本，或使用 Canary 版本。未来我们将继续与打包器和框架协作，使实现服务端函数所需的 API 趋于稳定。

:::

使用 [`"use server"` 指令](/zh-doc-react/reference/rsc/use-server/)定义服务端函数时，框架会自动创建该服务端函数的引用，并将这个引用传给客户端组件。当客户端调用该函数时，React 会向服务端发送请求以执行函数，并返回结果。

可以在服务端组件中创建服务端函数并将它们作为 props 传给客户端组件，也可以在客户端组件中导入并使用服务端函数。

## 用法 {#usage}

### 在服务端组件中创建服务端函数 {#creating-a-server-function-from-a-server-component}

服务端组件可以使用 `"use server"` 指令定义服务端函数：

```js [[2, 7, "'use server'"], [1, 5, "createNoteAction"], [1, 12, "createNoteAction"]]
// Server Component
import Button from './Button';

function EmptyNote() {
  async function createNoteAction() {
    // Server Function
    'use server';

    await db.notes.create();
  }

  return <Button onClick={createNoteAction} />;
}
```

React 渲染 `EmptyNote` 服务端组件时，会创建 `createNoteAction` 函数的引用，并将它传递给 `Button` 客户端组件。点击按钮时，React 会利用提供的引用向服务端发送请求，执行 `createNoteAction` 函数：

```js {5}
"use client";

export default function Button({onClick}) {
  console.log(onClick);
  // {$$typeof: Symbol.for("react.server.reference"), $$id: 'createNoteAction'}
  return <button onClick={() => onClick()}>Create Empty Note</button>;
}
```

更多信息参见 [`"use server"`](/zh-doc-react/reference/rsc/use-server/) 文档。

### 在客户端组件中导入服务端函数 {#importing-server-functions-from-client-components}

客户端组件可以从使用了 `"use server"` 指令的文件中导入服务端函数：

```js [[1, 4, "createNote"]]
// actions.js
"use server";

export async function createNote() {
  await db.notes.create();
}
```

当打包器构建 `EmptyNote` 客户端组件时，会在 bundle 中创建 `createNote` 函数的引用。在点击 `button` 时，React 会利用提供的引用向服务端发送请求，执行 `createNote` 函数：

```js [[1, 4, "createNote"], [1, 7, "createNote"], [1, 9, "createNote"]]
// EmptyNote.js
"use client";

import {createNote} from './actions';

function EmptyNote() {
  console.log(createNote);
  // {$$typeof: Symbol.for("react.server.reference"), $$id: 'createNote'}
  return <button onClick={() => createNote()}>Create Empty Note</button>;
}
```

更多信息参见 [`"use server"`](/zh-doc-react/reference/rsc/use-server/) 文档。

### 从 Action 中调用服务端函数 {#server-functions-with-actions}

可以从客户端的 Action 中调用服务端函数：

```js [[1, 4, "updateName"]]
// actions.js
"use server";

export async function updateName(name) {
  if (!name) {
    return {error: 'Name is required'};
  }
  await db.users.updateName(name);
  return {error: null};
}
```

```js [[1, 5, "updateName"], [1, 15, "updateName"], [2, 13, "submitAction"], [2, 28, "submitAction"]]
// UpdateName.js
"use client";

import {useState, useTransition} from 'react';
import {updateName} from './actions';

function UpdateName() {
  const [name, setName] = useState('');
  const [error, setError] = useState(null);

  const [isPending, startTransition] = useTransition();

  function submitAction() {
    startTransition(async () => {
      const {error} = await updateName(name);
      // State updates after await aren't automatically marked as Transitions,
      // so wrap them in another startTransition.
      startTransition(() => {
        setError(error);
        if (!error) {
          setName('');
        }
      });
    });
  }

  return (
    <form action={submitAction}>
      <input
        type="text"
        name="name"
        value={name}
        onChange={event => setName(event.target.value)}
        disabled={isPending}
      />
      {error && <span>Failed: {error}</span>}
    </form>
  );
}
```

在客户端将服务端函数包裹于 Action 中，就可以访问服务端函数的 `isPending` 状态。

更多信息参见[在 `<form>` 外部调用服务端函数](/zh-doc-react/reference/rsc/use-server/#calling-a-server-function-outside-of-form)文档。

### 将服务端函数传给 `<form>` 的 `action` prop {#using-server-functions-with-form-actions}

服务端函数能够配合 React 19 中的新 Form 特性使用。

将服务端函数传给 `<form>` 的 `action` prop，即可将表单提交到服务端。React 会将已提交的 [`FormData`](https://developer.mozilla.org/en-US/docs/Web/API/FormData) 作为第一个参数传给服务端函数：

```js [[1, 4, "updateName"]]
// actions.js
"use server";

export async function updateName(formData) {
  const name = formData.get('name');
  if (typeof name !== 'string' || !name) {
    throw new Error('Name is required');
  }
  await db.users.updateName(name);
}
```

```js [[1, 4, "updateName"], [1, 8, "updateName"]]
// UpdateName.js
"use client";

import {updateName} from './actions';

function UpdateName() {
  return (
    <form action={updateName}>
      <input type="text" name="name" />
    </form>
  );
}
```

传给 `<form>` 的 `action` prop 的服务端函数成功执行后，React 会自动重置表单的非受控字段。在 JavaScript bundle 加载之前，用户就可以提交表单。使用 `useActionState` 可以访问 Action 的等待状态（pending state）与最近的返回值。

更多信息参见[表单中的服务端函数](/zh-doc-react/reference/rsc/use-server/#server-functions-in-forms)文档。

### 使用 `useActionState` 调用服务端函数 {#server-functions-with-use-action-state}

使用 `useActionState` 调用服务端函数，就可以访问 Action 的等待状态与最近的返回值。服务端函数接收之前的 state 作为第一个参数，以及已提交的 [`FormData`](https://developer.mozilla.org/en-US/docs/Web/API/FormData) 作为第二个参数。它的返回值会成为下一次的 state：

```js [[1, 4, "updateName"]]
// actions.js
"use server";

export async function updateName(previousState, formData) {
  const name = formData.get('name');
  if (typeof name !== 'string' || !name) {
    return {error: 'Name is required'};
  }
  await db.users.updateName(name);
  return {error: null};
}
```

```js [[1, 5, "updateName"], [1, 8, "updateName"], [2, 8, "submitAction"], [2, 11, "submitAction"]]
// UpdateName.js
"use client";

import {useActionState} from 'react';
import {updateName} from './actions';

function UpdateName() {
  const [state, submitAction, isPending] = useActionState(updateName, {error: null});

  return (
    <form action={submitAction}>
      <input type="text" name="name" disabled={isPending} />
      {state.error && <span>Failed: {state.error}</span>}
    </form>
  );
}
```

当传给 `useActionState` 的函数是服务端函数时，用户可以在水合完成前提交表单。React 可以在 JavaScript 加载之前展示服务端函数的返回值。

更多信息参见 [`useActionState`](/zh-doc-react/reference/react/useActionState/) 文档。

若要保留已提交的值或控制何时重置表单，请参阅 [Action 后保留表单值](/zh-doc-react/reference/react-dom/components/form/#preserve-form-values-after-an-action)。

### 借助 `useActionState` 支持渐进增强 {#progressive-enhancement-with-useactionstate}

服务端函数也可以通过 `useActionState` 的第三个参数支持渐进增强。

```js [[1, 5, "updateName"], [1, 8, "updateName"], [2, 8, "/name/update"], [3, 8, "submitAction"], [3, 11, "submitAction"]]
// UpdateName.js
"use client";

import {useActionState} from 'react';
import {updateName} from './actions';

function UpdateName() {
  const [, submitAction] = useActionState(updateName, {error: null}, `/name/update`);

  return (
    <form action={submitAction}>
      ...
    </form>
  );
}
```

如果将（步骤 2）`permalink` 传给 `useActionState`，在 JavaScript bundle 加载之前提交表单时，浏览器会导航到该 URL。在目标页面，应当用相同的服务端函数与 `permalink` 渲染同一个表单组件，以便 React 将返回的 state 传递给它。

更多信息参见 [`useActionState`](/zh-doc-react/reference/react/useActionState/) 文档。
