---
title: "useFormStatus"
slug: "reference/react-dom/hooks/useFormStatus"
original: "https://react.dev/reference/react-dom/hooks/useFormStatus"
sourceHash: "3e87f94b240b527cfde69d1dc6d60d9bc5d9e92e8e3af95d71f83ed5074de894"
---

`useFormStatus` 是一个 Hook，可以提供上一次表单提交的状态信息。

```js
const { pending, data, method, action } = useFormStatus();
```

## 参考 {#reference}

### `useFormStatus()` {#use-form-status}

`useFormStatus` Hook 提供上一次表单提交的状态信息。

```js {5},[[1, 6, "status.pending"]]
import { useFormStatus } from "react-dom";
import action from './actions';

function Submit() {
  const status = useFormStatus();
  return <button disabled={status.pending}>Submit</button>
}

export default function App() {
  return (
    <form action={action}>
      <Submit />
    </form>
  );
}
```

为获取状态信息，`Submit` 组件必须在 `<form>` 内部渲染。该 Hook 会返回一些信息，例如 ① `pending` 属性，它告诉你表单是否正在提交。

在上述示例中，`Submit` 使用这一信息在表单提交期间禁止点击 `<button>`。

[查看下方更多示例。](#usage)

#### 参数 {#parameters}

`useFormStatus` 不接受任何参数。

#### 返回值 {#returns}

返回一个含有以下属性的 `status` 对象：

- `pending`：布尔值。当父级 `<form>` 正在提交 Action 或[从 `onSubmit` 运行 Transition](#display-a-pending-state-with-an-onsubmit-handler)时为 `true`，否则为 `false`。
- `data`：实现了 [`FormData` 接口](https://developer.mozilla.org/en-US/docs/Web/API/FormData)的对象，包含父级 `<form>` 正在提交的数据。如果当前没有提交正在进行，或者不存在父级 `<form>`，则为 `null`。
- `method`：值为 `'get'` 或 `'post'` 的字符串，表示父级 `<form>` 使用 `GET` 还是 `POST` [HTTP 方法](https://developer.mozilla.org/en-US/docs/Web/HTTP/Methods)提交。`<form>` 默认使用 `GET` 方法，也可以通过 [`method`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/form#method) 属性指定。
- `action`：传给父级 `<form>` 的 `action` prop 的函数引用。如果不存在父级 `<form>`，该属性为 `null`。如果为 `action` prop 提供的是 URI 值，或者未指定 `action` prop，则 `status.action` 为 `null`。

#### 注意事项 {#caveats}

- `useFormStatus` Hook 必须在渲染于 `<form>` 内部的组件中调用。
- `useFormStatus` 只会返回父级 `<form>` 的状态信息，而不会返回同一组件或其子组件中渲染的任何 `<form>` 的状态信息。

## 用法 {#usage}

### 使用 action prop 展示等待状态 {#display-a-pending-state-during-form-submission}

要在表单提交期间展示等待状态，可以在渲染于 `<form>` 内部的组件中调用 `useFormStatus` Hook，并读取它返回的 `pending` 属性。

下面我们使用 `pending` 属性表示表单正在提交。

```js src/App.js
import { useFormStatus } from "react-dom";
import { submitForm } from "./actions.js";

function Submit() {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending}>
      {pending ? "Submitting..." : "Submit"}
    </button>
  );
}

function Form({ action }) {
  return (
    <form action={action}>
      <Submit />
    </form>
  );
}

export default function App() {
  return <Form action={submitForm} />;
}
```

```js src/actions.js hidden
export async function submitForm(query) {
    await new Promise((res) => setTimeout(res, 1000));
}
```

:::info[交互示例]
[在官网运行示例](https://react.dev/reference/react-dom/hooks/useFormStatus#display-a-pending-state-during-form-submission)
:::

### 使用 onSubmit 处理函数展示等待状态 {#display-a-pending-state-with-an-onsubmit-handler}

如果需要在 `onSubmit` 事件处理函数中处理表单提交，而不是将函数传给 [`<form action>` prop](/zh-doc-react/reference/react-dom/components/form/#handle-form-submission-with-an-action-prop)，请在同一个事件处理函数中调用 [`event.preventDefault()`](https://developer.mozilla.org/en-US/docs/Web/API/Event/preventDefault) 并[启动一个 Transition](/zh-doc-react/reference/react/startTransition/)。这样，在表单内部的组件就可以使用 `useFormStatus` 在 Action 运行时读取等待状态。

```js src/App.js
import { startTransition } from 'react';
import { useFormStatus } from 'react-dom';
import { submitForm } from './submitForm.js';

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button type='submit' disabled={pending}>
      {pending ? 'Submitting...' : 'Submit'}
    </button>
  );
}

function Form({ submitAction }) {
  function handleSubmit(e) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    startTransition(async () => {
      await submitAction(formData);
    });
  }

  return (
    <form onSubmit={handleSubmit}>
      <input name='query' />
      <SubmitButton />
    </form>
  );
}

export default function App() {
  async function submitAction(formData) {
    await submitForm(formData);
  }

  return <Form submitAction={submitAction} />;
}
```

```js src/submitForm.js hidden
export async function submitForm(formData) {
  await new Promise((resolve) => setTimeout(resolve, 1000));
}
```

:::info[交互示例]
[在官网运行示例](https://react.dev/reference/react-dom/hooks/useFormStatus#display-a-pending-state-with-an-onsubmit-handler)
:::

与传递给 `<form action>` prop 的函数不同，以这种方式处理提交[不会自动重置表单](/zh-doc-react/reference/react-dom/components/form/#other-ways-to-control-form-resets)。

:::warning[陷阱]
##### `useFormStatus` 不会返回同一组件中渲染的表单的状态信息 {#useformstatus-will-not-return-status-information-for-a-form-rendered-in-the-same-component}

`useFormStatus` Hook 只会返回父级 `<form>` 的状态信息，不会返回调用该 Hook 的同一组件或子组件中渲染的任何 `<form>` 的状态信息。

```js
function Form() {
  // 🚩 `pending` will never be true
  // useFormStatus does not track the form rendered in this component
  const { pending } = useFormStatus();
  return <form action={submit}></form>;
}
```

正确的做法是在位于 `<form>` 内部的组件中调用 `useFormStatus`。

```js
function Submit() {
  // ✅ `pending` will be derived from the form that wraps the Submit component
  const { pending } = useFormStatus();
  return <button disabled={pending}>...</button>;
}

function Form() {
  // This is the <form> `useFormStatus` tracks
  return (
    <form action={submit}>
      <Submit />
    </form>
  );
}
```
:::

### 读取正在提交的表单数据 {#read-form-data-being-submitted}

你可以使用 `useFormStatus` 所返回状态信息的 `data` 属性，展示用户正在提交的数据。

在这里，我们有一个允许用户申请用户名的表单。可以使用 `useFormStatus` 展示一条临时状态消息，确认用户申请了哪个用户名。

```js src/UsernameForm.js active
import {useState, useMemo, useRef} from 'react';
import {useFormStatus} from 'react-dom';

export default function UsernameForm() {
  const {pending, data} = useFormStatus();

  return (
    <div>
      <h3>Request a Username: </h3>
      <input type="text" name="username" disabled={pending}/>
      <button type="submit" disabled={pending}>
        Submit
      </button>
      <br />
      <p>{data ? `Requesting ${data?.get("username")}...`: ''}</p>
    </div>
  );
}
```

```js src/App.js
import UsernameForm from './UsernameForm';
import { submitForm } from "./actions.js";
import {useRef} from 'react';

export default function App() {
  const ref = useRef(null);
  return (
    <form ref={ref} action={async (formData) => {
      await submitForm(formData);
      ref.current.reset();
    }}>
      <UsernameForm />
    </form>
  );
}
```

```js src/actions.js hidden
export async function submitForm(query) {
    await new Promise((res) => setTimeout(res, 2000));
}
```

```css
p {
    height: 14px;
    padding: 0;
    margin: 2px 0 0 0 ;
    font-size: 14px
}

button {
    margin-left: 2px;
}

```

:::info[交互示例]
[在官网运行示例](https://react.dev/reference/react-dom/hooks/useFormStatus#read-form-data-being-submitted)
:::

## 疑难解答 {#troubleshooting}

### `status.pending` 始终不是 `true` {#pending-is-never-true}

`useFormStatus` 只会返回父级 `<form>` 的状态信息。

如果调用 `useFormStatus` 的组件不在 `<form>` 内部，`status.pending` 将始终返回 `false`。请确认 `useFormStatus` 在作为 `<form>` 元素子组件的组件中调用。

`useFormStatus` 不会追踪同一组件中渲染的 `<form>` 的状态。请查看[陷阱](#useformstatus-will-not-return-status-information-for-a-form-rendered-in-the-same-component)了解更多细节。
