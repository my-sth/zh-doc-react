---
title: "requestFormReset"
slug: "reference/react-dom/requestFormReset"
original: "https://react.dev/reference/react-dom/requestFormReset"
sourceHash: "4f2be6bc3ea1f5a9b299dcacf405c0864889b1b5eb95e2f76b1582265cf05c17"
---

<span id="react-requestFormReset-title"></span>

`requestFormReset` 让你能够在 Action 或 Transition 完成之后重置由 React 管理的表单。

```js
requestFormReset(form)
```

## 参考 {#reference}

### `requestFormReset(form)` {#requestformreset}

调用 `requestFormReset`，请求在当前 Action 或 Transition 完成后重置表单。

```js
import { startTransition } from 'react';
import { requestFormReset } from 'react-dom';

function handleSubmit(form) {
  startTransition(async () => {
    const formData = new FormData(form);
    requestFormReset(form);
    await save(formData);
  });
}
```

[查看下方的更多示例。](#usage)

#### 参数 {#parameters}

* `form`：由 React 渲染的 [HTML form 元素](https://developer.mozilla.org/en-US/docs/Web/API/HTMLFormElement)。

#### 返回值 {#returns}

`requestFormReset` 没有返回值。

#### 注意事项 {#caveats}

* 请传入由 React 渲染的 form 元素。传入非 form 元素，或传入不由 React 管理的表单，会抛出错误。
* `requestFormReset` 适用于 Action 和 Transition。如果在 Action 或 Transition 之外调用，React 会在开发环境中发出警告并同步重置表单。
* 当你自行实现表单提交逻辑（例如使用 `onSubmit` + `startTransition`），但仍想使用 React 的表单重置行为时，`requestFormReset` 很有用。
* 此 API 请求重置非受控表单字段。对于受控字段，请通过更新状态（例如在 `onReset` 中）来处理重置。

## 用法 {#usage}

### 在自定义表单 Action 中请求重置 {#requesting-a-reset-in-a-custom-form-action}

React 会[在使用 <code v-pre>&lt;form action={...}&gt;</code> 成功提交表单后自动重置非受控字段](/zh-doc-react/reference/react-dom/components/form/#handle-form-submission-with-an-action-prop)。手动实现提交逻辑时，可以通过调用 `requestFormReset` 启用相同的行为。

```js
import { startTransition } from 'react';
import { requestFormReset } from 'react-dom';

function SearchForm() {
  async function onSubmit(event) {
    event.preventDefault();

    const form = event.currentTarget;
    const formData = new FormData(form);

    startTransition(async () => {
      requestFormReset(form);
      await submitSearch(formData);
    });
  }

  return (
    <form onSubmit={onSubmit}>
      <input name="query" defaultValue="react" />
      <button type="submit">Search</button>
    </form>
  );
}
```

如果表单提交使用了内置的 `<form action={...}>` 行为，就无需手动调用 `requestFormReset`。
