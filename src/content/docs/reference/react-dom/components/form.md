---
title: "<form>"
slug: "reference/react-dom/components/form"
original: "https://react.dev/reference/react-dom/components/form"
sourceHash: "ce19fa42ad559e7b678cc71a5cb30f7ec474da0cf7be1a1f78a6f6c4870a6d3c"
---

<span id="react-form-title"></span>

[浏览器内置的 `<form>` 组件](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/form)让你能够创建用于提交信息的交互式控件。

```js
<form action={search}>
    <input name="query" />
    <button type="submit">Search</button>
</form>
```

## 参考 {#reference}

### `<form>` {#form}

要创建用于提交信息的交互式控件，请渲染[浏览器内置的 `<form>` 组件](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/form)。

```js
<form action={search}>
    <input name="query" />
    <button type="submit">Search</button>
</form>
```

[查看更多示例。](#usage)

#### Props {#props}

`<form>` 支持所有[通用元素 props](/zh-doc-react/reference/react-dom/components/common/#common-props)。

- [`action`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/form#action)：包含 URL 的字符串或函数。传入 URL 时，表单的行为与标准 HTML 表单一致。传入函数时，该函数负责处理提交。参阅[使用 action prop 处理表单提交](#handle-form-submission-with-an-action-prop)。
  - 如果向 `action` 传入函数，React 会遵循 [Action prop 模式](/zh-doc-react/reference/react/useTransition/#exposing-action-props-from-components)，在 [Transition](/zh-doc-react/reference/react/useTransition/) 中运行它。
  - 函数可以是异步的。React 调用时传入一个参数，其中包含所提交表单的[表单数据](https://developer.mozilla.org/en-US/docs/Web/API/FormData)。
  - `<button>`、`<input type="submit">` 或 `<input type="image">` 上的 `formAction` prop 会覆盖此 `action`。
- [`method`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/form#method)：字符串，指定 `action` 为 URL 时所使用的 HTTP 方法。默认值为 `get`。
- `onSubmit`：[`Event` 处理函数](/zh-doc-react/reference/react-dom/components/common/#react-event-object)。表单提交时触发。参阅[使用事件处理函数处理表单提交](#handle-form-submission-with-an-event-handler)。

#### 注意事项 {#caveats}

- 如果向 `action` 或 `formAction` 传入函数，无论 `method` prop 的值是什么，HTTP 方法均为 `POST`。
- 如果向 `action` 或 `formAction` 传入函数，当 Action 成功后，React 会重置所有[非受控](/zh-doc-react/reference/react-dom/components/input/#reading-the-input-values-when-submitting-a-form)表单字段元素。参阅 [Action 后保留表单值](#preserve-form-values-after-an-action)。

## 用法 {#usage}

### 使用事件处理函数处理表单提交 {#handle-form-submission-with-an-event-handler}

向 `onSubmit` 事件处理函数传入函数，使其在表单提交时运行代码。默认情况下，浏览器将表单数据发送到当前 URL 并刷新页面。在事件处理函数中调用 [`e.preventDefault()`](https://developer.mozilla.org/en-US/docs/Web/API/Event/preventDefault) 即可覆盖此行为。

如果同时向 `action` 传入函数，React 会在 `onSubmit` 之后运行该函数，除非 `onSubmit` 调用了 `e.preventDefault()`。

```js src/App.js
export default function Search() {
  function handleSubmit(e) {
    // Prevent the browser from reloading the page
    e.preventDefault();
    const form = e.target;
    const formData = new FormData(form);
    const query = formData.get('query');
    alert(`You searched for '${query}'`);
  }

  return (
    <form onSubmit={handleSubmit}>
      <input name="query" />
      <button type="submit">Search</button>
    </form>
  );
}
```

:::info[交互示例]
[在官网运行示例](https://react.dev/reference/react-dom/components/form#handle-form-submission-with-an-event-handler)
:::

:::info[注意]
`onSubmit` 在所有 React 版本中均可使用，并让你直接访问 [submit 事件](https://developer.mozilla.org/en-US/docs/Web/API/HTMLFormElement/submit_event)。从 React 19 起，[`action` prop](#handle-form-submission-with-an-action-prop) 是提交表单的首选 API。使用 `action` 时，React 在 [Transition](/zh-doc-react/reference/react/useTransition/) 中执行提交，并管理多个提交之间的等待状态与并发。还可以使用乐观更新、错误边界以及[服务端函数](/zh-doc-react/reference/rsc/server-functions/)。
:::

### 使用 action prop 处理表单提交 {#handle-form-submission-with-an-action-prop}

向 `action` prop 传入函数，使其在提交表单时运行。React 调用该函数时传入一个 [`FormData`](https://developer.mozilla.org/en-US/docs/Web/API/FormData) 对象，其中包含所有带有 `name` 属性的输入控件的值。输入控件可以是[非受控的](/zh-doc-react/reference/react-dom/components/input/#reading-the-input-values-when-submitting-a-form)。你不需要成对使用 `value`/`onChange`、`onSubmit` 处理函数或 `e.preventDefault()`。

向 `action` 传入函数时，React：

- 在 [Transition](/zh-doc-react/reference/react/useTransition/) 中运行函数。
- 通过 [`useFormStatus`](/zh-doc-react/reference/react-dom/hooks/useFormStatus/) 让子组件访问等待状态。
- 将所有错误传播到最近的错误边界。
- 函数成功时重置表单的非受控字段。若要保留字段值，参阅 [Action 后保留表单值](#preserve-form-values-after-an-action)。

如果手动处理提交，可以[通过 `requestFormReset` 请求相同的重置行为](/zh-doc-react/reference/react-dom/requestFormReset/#requesting-a-reset-in-a-custom-form-action)。

由于 Action 在 Transition 中运行，还可以使用 [`useActionState`](/zh-doc-react/reference/react/useActionState/) 管理表单状态，并使用 [`useOptimistic`](/zh-doc-react/reference/react/useOptimistic/) 实现乐观 UI。关于[服务端函数](/zh-doc-react/reference/rsc/server-functions/)与渐进增强，参阅[使用服务端函数处理表单提交](#handle-form-submission-with-a-server-function)。

```js src/App.js
export default function Search() {
  function search(formData) {
    const query = formData.get('query');
    alert(`You searched for '${query}'`);
  }
  return (
    <form action={search}>
      <input name="query" />
      <button type="submit">Search</button>
    </form>
  );
}
```

:::info[交互示例]
[在官网运行示例](https://react.dev/reference/react-dom/components/form#handle-form-submission-with-an-action-prop)
:::

### 使用服务端函数处理表单提交 {#handle-form-submission-with-a-server-function}

用户提交表单时，`<form>` 的 `action` prop 可以运行一个服务端函数（通过 [`'use server'`](/zh-doc-react/reference/rsc/use-server/) 标记的函数）。用户可以在 JavaScript 加载之前提交该表单，也可以在禁用 JavaScript 时提交。这与向 `action` 传入 URL 时的表单行为一致。

React 调用服务端函数时传入表单的 [`FormData`](https://developer.mozilla.org/en-US/docs/Web/API/FormData)，其中包含每个具有 `name` 属性的输入控件。若要传递额外数据，例如来自 props 的 ID，请参阅[向 Action 传递额外数据](#passing-extra-data-to-an-action)。

```jsx
import { addComment } from './actions.js';

function CommentForm() {
  return (
    <form action={addComment}>
      <textarea name="comment" />
      <button type="submit">Comment</button>
    </form>
  );
}
```

```js
// actions.js
'use server';

export async function addComment(formData) {
  const comment = formData.get('comment');
  // ...
}
```

::::details[深入探讨：向 Action 传递额外数据]

#### 向 Action 传递额外数据 {#passing-extra-data-to-an-action}

Action 接收提交的 [`FormData`](https://developer.mozilla.org/en-US/docs/Web/API/FormData)。如果要包含用户未输入的数据（如来自 props 的 ID），可以采用以下方式之一：

- **隐藏字段**将值添加到 `FormData` 中。该值出现在 HTML 中，`formData.get` 返回字符串。用户可以在 JavaScript 加载前提交表单。
- **使用 `bind` 绑定**，将值作为参数传递给服务端函数，位于 `formData` 之前。参数保留原始类型，因此数字依然是数字。该值必须[可序列化](/zh-doc-react/reference/rsc/use-server/#serializable-parameters-and-return-values)。用户可以在 JavaScript 加载前提交表单。
- **组件中的函数**直接读取 props 和 state。它在 JavaScript 加载之后运行，再用这些值调用服务端函数。

客户端会发送隐藏字段值和绑定的参数。在服务端检查已登录的用户是否被允许执行该 Action。参阅[安全注意事项](/zh-doc-react/reference/rsc/use-server/#security)。

#### 隐藏字段 {#passing-extra-data-hidden-fields}

在服务端组件中，渲染带有 `name` 和 `value` 的 `<input type="hidden">`。React 会将此值添加到传入 Action 的 `FormData` 中。

```jsx
// Server Component
import { updateCart } from './lib.js';

function AddToCart({ productId }) {
  async function addToCart(formData) {
    'use server';
    await updateCart(formData.get('productId'));
  }
  return (
    <form action={addToCart}>
      <input type="hidden" name="productId" value={productId} />
      <button type="submit">Add to Cart</button>
    </form>
  );
}
```

当提交按钮触发表单提交时，React 会将该按钮的 `name` 和 `value` 包含在 `FormData` 中。

#### 使用 bind 绑定 {#passing-extra-data-bind}

在服务端组件中，对服务端函数调用 [`bind`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Function/bind)，并将绑定后的函数传给 `action`。将 `null` 作为 `bind` 的第一个参数。`null` 后面的每一个参数都位于表单提交时 React 传入的 `formData` 参数之前。

```jsx
// Server Component
import { updateCart } from './lib.js';

function AddToCart({ productId }) {
  async function addToCart(productId, formData) {
    'use server';
    await updateCart(productId);
  }
  const addProductToCart = addToCart.bind(null, productId);
  return (
    <form action={addProductToCart}>
      <button type="submit">Add to Cart</button>
    </form>
  );
}
```

表单提交时，React 调用 `addProductToCart(formData)`，后者再调用 `addToCart(productId, formData)`。

如果还使用 [`useActionState`](/zh-doc-react/reference/react/useActionState/)，服务端函数会依次接收 `productId`、`previousState` 和 `formData`。在单独的文件中定义此函数，再从客户端组件进行绑定。

#### 组件中的函数 {#passing-extra-data-function}

在客户端组件中定义传给 `action` 的函数，让它能够读取组件的 props 或 state。该函数再将这些值传给服务端函数。

```jsx
// AddToCart.js
'use client';

import { updateCart } from './actions.js';

function AddToCart({ productId }) {
  async function addToCart(formData) {
    await updateCart(productId, formData);
  }
  return (
    <form action={addToCart}>
      <button type="submit">Add to Cart</button>
    </form>
  );
}
```

```js
// actions.js
'use server';

export async function updateCart(productId, formData) {
  // ...
}
```

由于 `addToCart` 在浏览器中运行，组件的 JavaScript 必须加载完成后才能提交表单。

::::

### 表单提交期间显示等待状态 {#display-a-pending-state-during-form-submission}

若要在表单提交时显示等待状态，可以在 `<form>` 内部渲染的组件中调用 [`useFormStatus`](/zh-doc-react/reference/react-dom/hooks/useFormStatus/) Hook，并读取其返回的 `pending` 属性。

这里，我们使用 `pending` 属性指示表单正在提交。

```js src/App.js
import { useFormStatus } from 'react-dom';
import { submitForm } from './actions.js';

function Submit() {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending}>
      {pending ? 'Submitting...' : 'Submit'}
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
export async function submitForm(formData) {
  await new Promise((res) => setTimeout(res, 1000));
}
```

:::info[交互示例]
[在官网运行示例](https://react.dev/reference/react-dom/components/form#display-a-pending-state-during-form-submission)
:::

要进一步了解 `useFormStatus` Hook，请参阅[参考文档](/zh-doc-react/reference/react-dom/hooks/useFormStatus/)。

### 乐观地更新表单数据 {#optimistically-updating-form-data}

[`useOptimistic`](/zh-doc-react/reference/react/useOptimistic/) Hook 提供一种在后台操作（例如网络请求）完成之前，乐观地更新用户界面的方式。在表单场景中，这项技术有助于让应用响应更及时。当用户提交表单时，无需等待服务端响应才反映变更，界面会立即以预期结果更新。

例如，用户在表单中输入消息并点击“Send”按钮时，`useOptimistic` Hook 允许消息立即出现在列表中，并附带“Sending...”标签，即使该消息尚未真正发送至服务端。此“乐观”方式带来快速且及时的响应体验。随后表单在后台尝试真正发送消息。服务端确认已收到消息后，移除“Sending...”标签。

```js src/App.js
import { startTransition, useOptimistic, useState, useRef } from 'react';
import { deliverMessage } from './actions.js';

function Thread({ messages, sendMessage }) {
  const formRef = useRef(null);
  async function formAction(formData) {
    addOptimisticMessage(formData.get('message'));
    formRef.current.reset();
    await sendMessage(formData);
  }
  const [optimisticMessages, addOptimisticMessage] = useOptimistic(
    messages,
    (state, newMessage) => [
      ...state,
      {
        text: newMessage,
        sending: true
      }
    ]
  );

  return (
    <>
      {optimisticMessages.map((message, index) => (
        <div key={index}>
          {message.text}
          {!!message.sending && <small> (Sending...)</small>}
        </div>
      ))}
      <form action={formAction} ref={formRef}>
        <input type="text" name="message" placeholder="Hello!" />
        <button type="submit">Send</button>
      </form>
    </>
  );
}

export default function App() {
  const [messages, setMessages] = useState([
    { text: 'Hello there!', sending: false, key: 1 }
  ]);
  async function sendMessage(formData) {
    const sentMessage = await deliverMessage(formData.get('message'));
    startTransition(() => {
      setMessages((messages) => [...messages, { text: sentMessage }]);
    });
  }
  return <Thread messages={messages} sendMessage={sendMessage} />;
}
```

```js src/actions.js
export async function deliverMessage(message) {
  // Simulate a message delivery delay
  await new Promise((res) => setTimeout(res, 1000));
  return message;
}
```

:::info[交互示例]
[在官网运行示例](https://react.dev/reference/react-dom/components/form#optimistically-updating-form-data)
:::

要进一步了解 `useOptimistic` Hook，请参阅[参考文档](/zh-doc-react/reference/react/useOptimistic/)。

### 处理表单提交错误 {#handling-form-submission-errors}

要处理传给 `<form>` 的 `action` prop 的函数抛出的错误，请将表单包裹在[错误边界](/zh-doc-react/reference/react/Component/#catching-rendering-errors-with-an-error-boundary)内。函数抛出错误时，React 会显示边界的 fallback。

```js src/App.js
import { ErrorBoundary } from 'react-error-boundary';

export default function Search() {
  function search() {
    throw new Error('search error');
  }
  return (
    <ErrorBoundary
      fallback={<p>There was an error while submitting the form</p>}
    >
      <form action={search}>
        <input name="query" />
        <button type="submit">Search</button>
      </form>
    </ErrorBoundary>
  );
}
```

```json package.json hidden
{
  "dependencies": {
    "react": "latest",
    "react-dom": "latest",
    "react-scripts": "latest",
    "react-error-boundary": "4.0.3"
  },
  "main": "/index.js"
}
```

:::info[交互示例]
[在官网运行示例](https://react.dev/reference/react-dom/components/form#handling-form-submission-errors)
:::

#### 在 JavaScript 加载之前处理表单提交错误 {#display-a-form-submission-error-without-javascript}

为了实现渐进增强，在 JavaScript bundle 加载之前显示表单提交错误消息需要满足以下条件：

1. `<form>` 由[客户端组件](/zh-doc-react/reference/rsc/use-client/)渲染。
2. 传给 `<form>` 的 `action` prop 的函数是[服务端函数](/zh-doc-react/reference/rsc/server-functions/)。
3. 使用 [`useActionState`](/zh-doc-react/reference/react/useActionState/) Hook 显示错误消息。

在具有 [`'use server'`](/zh-doc-react/reference/rsc/use-server/) 指令的单独文件中定义服务端函数。其接收上一个状态，随后是已提交的 `FormData`：

```js
// actions.js
'use server';

import { signUpNewUser } from './api.js';

export async function signup(previousState, formData) {
  const email = formData.get('email');
  try {
    await signUpNewUser(email);
    return null;
  } catch (error) {
    return error.message;
  }
}
```

在客户端组件中，将服务端函数传给 `useActionState`。将返回的 Action 传给表单的 `action` prop，并渲染返回的状态：

```js
// Signup.js
'use client';

import { useActionState } from 'react';
import { signup } from './actions.js';

export default function Signup() {
  const [message, signupAction] = useActionState(signup, null);
  return (
    <form action={signupAction}>
      <label htmlFor="email">Email: </label>
      <input name="email" id="email" placeholder="react@example.com" />
      <button>Sign up</button>
      {message && <p>{message}</p>}
    </form>
  );
}
```

如果在 JavaScript 加载前提交表单，React 会在服务端渲染的响应中包含服务端函数返回的错误消息。

### Action 后保留表单值 {#preserve-form-values-after-an-action}

当传给 `action` 或 `formAction` 的函数正常完成且未抛出错误时，React 会重置表单的[非受控字段](/zh-doc-react/reference/react-dom/components/input/#reading-the-input-values-when-submitting-a-form)。保存编辑内容之后，或者 Action 返回[验证错误](/zh-doc-react/reference/react/useActionState/#displaying-validation-errors-and-preserving-form-values)时，你可能希望保留提交的值。

要保留这些值，可以通过 [`useState`](/zh-doc-react/reference/react/useState/) 存储它们，并将其传入各字段的 [`defaultValue`](/zh-doc-react/reference/react-dom/components/input/#providing-an-initial-value-for-an-input)。在 Action 完成时更新 state。React 在重置表单之前应用已更新的默认值，因此字段会保留这些值。

试着修改标题并点击 **Save**。在这个示例中，[`useFormStatus`](/zh-doc-react/reference/react-dom/hooks/useFormStatus/) 会在模拟的一秒请求期间显示“Saving...”。随后 `setTitle` 更新已保存的标题，并在输入框中保留它。

```js src/App.js
import { startTransition, useState } from 'react';
import SaveButton from './SaveButton.js';

export default function EditForm() {
  const [title, setTitle] = useState('My draft');

  async function saveAction(formData) {
    await new Promise((res) => setTimeout(res, 1000));
    startTransition(() => {
      setTitle(formData.get('title'));
    });
  }

  return (
    <form action={saveAction}>
      <input name="title" defaultValue={title} />
      <SaveButton />
      <p>Saved title: {title}</p>
    </form>
  );
}
```

```js src/SaveButton.js hidden
import { useFormStatus } from 'react-dom';

export default function SaveButton() {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending}>
      {pending ? 'Saving...' : 'Save'}
    </button>
  );
}
```

:::info[交互示例]
[在官网运行示例](https://react.dev/reference/react-dom/components/form#preserve-form-values-after-an-action)
:::

[`await` 之后](/zh-doc-react/reference/react/useTransition/#react-doesnt-treat-my-state-update-after-await-as-a-transition)调用 `setTitle` 需要使用另一个 [`startTransition`](/zh-doc-react/reference/react/startTransition/) 将其标记为 Transition 更新。

`saveAction` 也可以调用[服务端函数](/zh-doc-react/reference/rsc/server-functions/)，并存储其返回值：

```js
// actions.js
'use server';

import { saveTitle } from './api.js';

export async function submitTitle(formData) {
  const title = formData.get('title');
  await saveTitle(title);
  return title;
}
```

在组件文件顶部添加 [`'use client'`](/zh-doc-react/reference/rsc/use-client/)，导入 `submitTitle` 并替换 `saveAction`。表单其他部分保持不变：

```js
import { submitTitle } from './actions.js';

async function saveAction(formData) {
  const savedTitle = await submitTitle(formData);
  startTransition(() => {
    setTitle(savedTitle);
  });
}
```

#### 在 JavaScript 加载前保留表单值 {#preserving-form-values-before-javascript-loads}

使用 [`useActionState`](/zh-doc-react/reference/react/useActionState/)，React 可以在 hydration 完成前显示[服务端函数](/zh-doc-react/reference/rsc/server-functions/)返回的值。表单可以将这些值作为新的默认值。在[客户端组件](/zh-doc-react/reference/rsc/use-client/)中，`useActionState` 接收服务端函数，并返回用于表单 `action` prop 的 Action。

关于错误场景下的相同行为，参阅[在 JavaScript 加载之前处理表单提交错误](#display-a-form-submission-error-without-javascript)。

服务端函数接收上一个状态，随后是提交的 `FormData`。在此示例中，`updateTitle` 保存标题并返回 `{ title }`，该结果成为新的状态。将 `state.title` 传给 `defaultValue` 可以使重置后保留已保存的标题：

```js
// actions.js
'use server';

import { saveTitle } from './api.js';

export async function updateTitle(previousState, formData) {
  const title = formData.get('title');
  await saveTitle(title);
  return { title };
}
```

```js
// EditForm.js
'use client';

import { useActionState } from 'react';
import { updateTitle } from './actions.js';

export default function EditForm() {
  const [state, updateTitleAction, isPending] = useActionState(updateTitle, {
    title: 'My draft',
  });

  return (
    <form action={updateTitleAction}>
      <input name="title" defaultValue={state.title} />
      <button type="submit" disabled={isPending}>
        {isPending ? 'Saving...' : 'Save'}
      </button>
    </form>
  );
}
```

::::details[深入探讨：控制表单重置的其他方式]

#### 控制表单重置的其他方式 {#other-ways-to-control-form-resets}

上述示例通过在重置前存储每个提交的值来保留它们。还可以选择保留哪些值，或者何时执行重置：

- **仅在验证失败时保留值。** 每次提交都返回相同的状态结构。验证失败时，包含提交的 `FormData`，通过 `state.submitted?.get('title') ?? ''` 读取各字段。验证成功时将该 `FormData` 设置为 `null`，使重置清除这些字段。[`useActionState`](/zh-doc-react/reference/react/useActionState/#displaying-validation-errors-and-preserving-form-values) 展示了此模式。

- **使用 `onSubmit` 跳过重置。** 在 `onSubmit` 中处理提交，调用 `e.preventDefault()`，并在 [`startTransition`](/zh-doc-react/reference/react/useTransition/) 内运行 Action。由于表单的 `action` 不会运行，React 也不会重置表单。

- **在特定时刻重置。** 调用表单元素的 [`reset()`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLFormElement/reset) 方法立即将非受控字段重置为默认值。若要在 Action 或 Transition 中安排重置，请改为调用来自 `react-dom` 的 [`requestFormReset`](/zh-doc-react/reference/react-dom/requestFormReset/)。

- **同时重置表单和组件 state。** 更改渲染表单的组件的 [`key`](/zh-doc-react/learn/preserving-and-resetting-state/#resetting-a-form-with-a-key)。React 会重新创建组件及其 DOM，从而重置字段与所有本地 state。

::::

### 处理多种提交方式 {#handling-multiple-submission-types}

一个表单可以有多个提交按钮，各自运行不同的 Action。不带 `formAction` 的按钮会运行表单的 `action`；带有 `formAction` 的按钮则运行自己的 Action。例如，以下表单默认发布文章，但其 **Save draft** 按钮保存当前内容而不发布。它使用 [`useActionState`](/zh-doc-react/reference/react/useActionState/) 保留已保存的草稿：

```js src/App.js
import { useActionState } from 'react';

export default function ArticleForm() {
  // Preserve the saved draft after submission
  const [formState, dispatchFormState] = useActionState((state, payload) => {
    const content = payload.data.get('content');
    switch (payload.type) {
      case 'save':
        alert(`Your draft of '${content}' was saved!`);
        return payload.data;
      case 'publish':
        alert(`'${content}' was published!`);
        return new FormData();
      default:
        return state;
    }
  }, new FormData());

  function publish(formData) {
    dispatchFormState({
      type: 'publish',
      data: formData,
    });
  }

  function save(formData) {
    dispatchFormState({
      type: 'save',
      data: formData,
    });
  }

  return (
    <form action={publish}>
      <textarea
        name="content"
        rows={4}
        cols={40}
        defaultValue={formState?.get('content') || ''}
      />
      <br />
      <button type="submit" name="button" value="submit">Publish</button>
      <button formAction={save}>Save draft</button>
    </form>
  );
}
```

:::info[交互示例]
[在官网运行示例](https://react.dev/reference/react-dom/components/form#handling-multiple-submission-types)
:::

## 故障排查 {#troubleshooting}

### 提交后表单字段被清空 {#my-form-fields-are-cleared-after-submission}

当传给 `action` 或 `formAction` 的函数成功时，React 会将表单的非受控字段重置为默认值。没有 `defaultValue` 的文本字段将变为空。返回验证错误而不抛出错误，也会触发重置。

要保留提交值，将其存储在 state 中并传给字段的 `defaultValue`。参阅 [Action 后保留表单值](#preserve-form-values-after-an-action)中的示例，或[验证失败时保留值](/zh-doc-react/reference/react/useActionState/#displaying-validation-errors-and-preserving-form-values)。
