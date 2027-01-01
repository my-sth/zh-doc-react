---
title: "<textarea>"
slug: "reference/react-dom/components/textarea"
original: "https://react.dev/reference/react-dom/components/textarea"
sourceHash: "9d4c5b3cdd13d1b990f0abe5bd4d5f33fd813ec094d0b30a9188e91c5c1b25ac"
---

<span id="react-textarea-title"></span>

[浏览器内置的 `<textarea>` 组件](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/textarea)可用于渲染多行文本输入框。

```js
<textarea />
```

## 参考 {#reference}

### `<textarea>` {#textarea}

要显示多行文本框，可以渲染[浏览器内置的 `<textarea>` 组件](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/textarea)。

```js
<textarea name="postContent" />
```

[查看更多示例。](#usage)

#### Props {#props}

`<textarea>` 支持所有[通用元素 props](/zh-doc-react/reference/react-dom/components/common/#common-props)。

可以传入 `value` prop 来[使多行文本框成为受控组件](#controlling-a-text-area-with-a-state-variable)：

- `value`：字符串。控制多行文本框内的文本。

传入 `value` 时，也必须传入一个用于更新该值的 `onChange` 处理函数。

如果 `<textarea>` 是非受控组件，可以改为传入 `defaultValue` prop：

- `defaultValue`：字符串。指定多行文本框的[初始值](#providing-an-initial-value-for-a-text-area)。

以下 `<textarea>` props 同时适用于受控和非受控多行文本框：

- [`autoComplete`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/textarea#autocomplete)：`'on'` 或 `'off'`。指定自动填充行为。
- [`autoFocus`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/textarea#autofocus)：布尔值。如果为 `true`，React 会在挂载时聚焦该元素。
- `children`：`<textarea>` 不接受子元素。要设置初始值，请使用 `defaultValue`。
- [`cols`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/textarea#cols)：数字。以平均字符宽度为单位指定默认宽度，默认为 `20`。
- [`disabled`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/textarea#disabled)：布尔值。如果为 `true`，输入框将不可交互，并呈现灰显状态。
- [`form`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/textarea#form)：字符串。指定该输入框所属 `<form>` 的 `id`。如果省略，则为最近的父级表单。
- [`maxLength`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/textarea#maxlength)：数字。指定文本的最大长度。
- [`minLength`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/textarea#minlength)：数字。指定文本的最小长度。
- [`name`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input#name)：字符串。指定[随表单提交](#reading-the-text-area-value-when-submitting-a-form)的输入框名称。
- `onChange`：[`Event` 事件处理函数](/zh-doc-react/reference/react-dom/components/common/#event-handler)。[受控多行文本框](#controlling-a-text-area-with-a-state-variable)必须提供此函数。当用户更改输入值时立即触发（例如每次击键时触发）。行为与浏览器的 [`input` 事件](https://developer.mozilla.org/en-US/docs/Web/API/HTMLElement/input_event)相同。
- `onChangeCapture`：在[捕获阶段](/zh-doc-react/learn/responding-to-events/#capture-phase-events)触发的 `onChange` 版本。
- [`onInput`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLElement/input_event)：[`Event` 事件处理函数](/zh-doc-react/reference/react-dom/components/common/#event-handler)。用户更改值时立即触发。出于历史原因，React 惯用行为相似的 `onChange`。
- `onInputCapture`：在[捕获阶段](/zh-doc-react/learn/responding-to-events/#capture-phase-events)触发的 `onInput` 版本。
- [`onInvalid`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLInputElement/invalid_event)：[`Event` 事件处理函数](/zh-doc-react/reference/react-dom/components/common/#event-handler)。表单提交时输入未通过验证则触发。与内置的 `invalid` 事件不同，React 的 `onInvalid` 事件会冒泡。
- `onInvalidCapture`：在[捕获阶段](/zh-doc-react/learn/responding-to-events/#capture-phase-events)触发的 `onInvalid` 版本。
- [`onSelect`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLTextAreaElement/select_event)：[`Event` 事件处理函数](/zh-doc-react/reference/react-dom/components/common/#event-handler)。在 `<textarea>` 内的文本选区变化后触发。React 扩展了 `onSelect` 事件，使其在选区为空以及编辑内容（可能影响选区）时也会触发。
- `onSelectCapture`：在[捕获阶段](/zh-doc-react/learn/responding-to-events/#capture-phase-events)触发的 `onSelect` 版本。
- [`placeholder`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/textarea#placeholder)：字符串。多行文本框的值为空时，以较淡的颜色显示。
- [`readOnly`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/textarea#readonly)：布尔值。如果为 `true`，用户无法编辑多行文本框。
- [`required`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/textarea#required)：布尔值。如果为 `true`，必须提供值才能提交表单。
- [`rows`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/textarea#rows)：数字。以平均字符高度为单位指定默认高度，默认为 `2`。
- [`wrap`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/textarea#wrap)：`'hard'`、`'soft'` 或 `'off'`。指定提交表单时如何对文本换行。

#### 注意事项 {#caveats}

- 不允许像 `<textarea>something</textarea>` 这样传入子元素。[使用 `defaultValue` 设置初始内容](#providing-an-initial-value-for-a-text-area)。
- 如果多行文本框接收到字符串类型的 `value` prop，它将被[视为受控组件](#controlling-a-text-area-with-a-state-variable)。
- 多行文本框不能同时是受控和非受控组件。
- 多行文本框在其生命周期内不能在受控与非受控之间切换。
- 每个受控多行文本框都需要一个同步更新其底层值的 `onChange` 事件处理函数。

## 用法 {#usage}

### 显示多行文本框 {#displaying-a-text-area}

渲染 `<textarea>` 以显示多行文本框。可以通过 [`rows`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/textarea#rows) 和 [`cols`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/textarea#cols) 属性指定其默认尺寸，但默认情况下用户可以调整其大小。要禁止调整大小，可以在 CSS 中指定 `resize: none`。

```js
export default function NewPost() {
  return (
    <label>
      Write your post:
      <textarea name="postContent" rows={4} cols={40} />
    </label>
  );
}
```

```css
input { margin-left: 5px; }
textarea { margin-top: 10px; }
label { margin: 10px; }
label, textarea { display: block; }
```

:::info[交互示例]
[在官网运行示例](https://react.dev/reference/react-dom/components/textarea#displaying-a-text-area)
:::


### 为多行文本框提供标签 {#providing-a-label-for-a-text-area}

通常，将每个 `<textarea>` 放在 [`<label>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/label) 标签内。这会告知浏览器该标签与多行文本框相关联。用户点击标签时，浏览器会聚焦多行文本框。这对于无障碍访问也至关重要：用户聚焦多行文本框时，屏幕阅读器会读出标签文字。

如果无法将 `<textarea>` 嵌套在 `<label>` 内，可以向 `<textarea id>` 与 [`<label htmlFor>`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLLabelElement/htmlFor) 传入相同的 ID 以关联两者。为了避免同一组件的不同实例发生冲突，请通过 [`useId`](/zh-doc-react/reference/react/useId/) 生成 ID。

```js
import { useId } from 'react';

export default function Form() {
  const postTextAreaId = useId();
  return (
    <>
      <label htmlFor={postTextAreaId}>
        Write your post:
      </label>
      <textarea
        id={postTextAreaId}
        name="postContent"
        rows={4}
        cols={40}
      />
    </>
  );
}
```

```css
input { margin: 5px; }
```

:::info[交互示例]
[在官网运行示例](https://react.dev/reference/react-dom/components/textarea#providing-a-label-for-a-text-area)
:::


### 为多行文本框提供初始值 {#providing-an-initial-value-for-a-text-area}

可以选择为多行文本框指定初始值，将它作为 `defaultValue` 字符串传入。

```js
export default function EditPost() {
  return (
    <label>
      Edit your post:
      <textarea
        name="postContent"
        defaultValue="I really enjoyed biking yesterday!"
        rows={4}
        cols={40}
      />
    </label>
  );
}
```

```css
input { margin-left: 5px; }
textarea { margin-top: 10px; }
label { margin: 10px; }
label, textarea { display: block; }
```

:::info[交互示例]
[在官网运行示例](https://react.dev/reference/react-dom/components/textarea#providing-an-initial-value-for-a-text-area)
:::


:::warning[易错点]
与 HTML 不同，不支持像 `<textarea>Some content</textarea>` 这样传入初始文本。
:::

### 在提交表单时读取多行文本框的值 {#reading-the-text-area-value-when-submitting-a-form}

在 textarea 外包裹 [`<form>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/form)，并在其中放置一个 [`<button type="submit">`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/button)。它会调用你的 `<form onSubmit>` 事件处理函数。默认情况下，浏览器会将表单数据发送到当前 URL 并刷新页面。可以调用 `e.preventDefault()` 覆盖该行为。使用 [`new FormData(e.target)`](https://developer.mozilla.org/en-US/docs/Web/API/FormData) 读取表单数据。

```js
export default function EditPost() {
  function handleSubmit(e) {
    // Prevent the browser from reloading the page
    e.preventDefault();

    // Read the form data
    const form = e.target;
    const formData = new FormData(form);

    // You can pass formData as a fetch body directly:
    fetch('/some-api', { method: form.method, body: formData });

    // Or you can work with it as a plain object:
    const formJson = Object.fromEntries(formData.entries());
    console.log(formJson);
  }

  return (
    <form method="post" onSubmit={handleSubmit}>
      <label>
        Post title: <input name="postTitle" defaultValue="Biking" />
      </label>
      <label>
        Edit your post:
        <textarea
          name="postContent"
          defaultValue="I really enjoyed biking yesterday!"
          rows={4}
          cols={40}
        />
      </label>
      <hr />
      <button type="reset">Reset edits</button>
      <button type="submit">Save post</button>
    </form>
  );
}
```

```css
label { display: block; }
input { margin: 5px; }
```

:::info[交互示例]
[在官网运行示例](https://react.dev/reference/react-dom/components/textarea#reading-the-text-area-value-when-submitting-a-form)
:::


:::info[注意]
为 `<textarea>` 提供 `name`，例如 `<textarea name="postContent" />`。指定的 `name` 将作为表单数据中的键，例如 `{ postContent: "Your post" }`。
:::

:::warning[易错点]
默认情况下，`<form>` 内的*任何* `<button>` 都会提交表单。这可能出乎意料！如果有自定义的 React `Button` 组件，可以考虑返回 [`<button type="button">`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input/button)，而不是 `<button>`。然后，对于*确实*应提交表单的按钮，显式使用 `<button type="submit">`。
:::

### 使用状态变量控制多行文本框 {#controlling-a-text-area-with-a-state-variable}

像 `<textarea />` 这样的多行文本框是*非受控的*。即使[传入了初始值](#providing-an-initial-value-for-a-text-area)，例如 `<textarea defaultValue="Initial text" />`，你的 JSX 也只指定了初始值，而不是当前值。

**要渲染_受控_多行文本框，请向其传入 `value` prop。** React 会强制多行文本框始终使用你传入的 `value`。通常可以通过声明[状态变量](/zh-doc-react/reference/react/useState/)来控制多行文本框：

```js {2,6,7}
function NewPost() {
  const [postContent, setPostContent] = useState(''); // Declare a state variable...
  // ...
  return (
    <textarea
      value={postContent} // ...force the input's value to match the state variable...
      onChange={e => setPostContent(e.target.value)} // ... and update the state variable on any edits!
    />
  );
}
```

如果希望每次击键都触发 UI 的某部分重新渲染，这很有用。

```js
import { useState } from 'react';
import MarkdownPreview from './MarkdownPreview.js';

export default function MarkdownEditor() {
  const [postContent, setPostContent] = useState('_Hello,_ **Markdown**!');
  return (
    <>
      <label>
        Enter some markdown:
        <textarea
          value={postContent}
          onChange={e => setPostContent(e.target.value)}
        />
      </label>
      <hr />
      <MarkdownPreview markdown={postContent} />
    </>
  );
}
```

```js src/MarkdownPreview.js
import { Remarkable } from 'remarkable';

const md = new Remarkable();

export default function MarkdownPreview({ markdown }) {
  const renderedHTML = md.render(markdown);
  return <div dangerouslySetInnerHTML={{__html: renderedHTML}} />;
}
```

```json package.json
{
  "dependencies": {
    "react": "latest",
    "react-dom": "latest",
    "react-scripts": "latest",
    "remarkable": "2.0.1"
  },
  "scripts": {
    "start": "react-scripts start",
    "build": "react-scripts build",
    "test": "react-scripts test --env=jsdom",
    "eject": "react-scripts eject"
  }
}
```

```css
textarea { display: block; margin-top: 5px; margin-bottom: 10px; }
```

:::info[交互示例]
[在官网运行示例](https://react.dev/reference/react-dom/components/textarea#controlling-a-text-area-with-a-state-variable)
:::


:::warning[易错点]
**如果传入 `value` 而没有 `onChange`，就无法在多行文本框中输入。** 通过传入某个 `value` 控制多行文本框时，你*强制*它始终使用传入的值。因此，如果将状态变量作为 `value` 传入，却忘记在 `onChange` 事件处理函数中同步更新该状态变量，React 会在每次击键后将多行文本框恢复为你指定的 `value`。
:::

## 故障排查 {#troubleshooting}

### 输入时，多行文本框不更新 {#my-text-area-doesnt-update-when-i-type-into-it}

如果渲染带有 `value` 但没有 `onChange` 的多行文本框，会在控制台中看到错误：

```js
// 🔴 Bug: controlled text area with no onChange handler
<textarea value={something} />
```

:::danger[控制台错误]
You provided a `value` prop to a form field without an `onChange` handler. This will render a read-only field. If the field should be mutable use `defaultValue`. Otherwise, set either `onChange` or `readOnly`.

你向表单字段提供了 `value` prop，却没有提供 `onChange` 处理函数。这将渲染一个只读字段。如果该字段应当可修改，请使用 `defaultValue`；否则，请设置 `onChange` 或 `readOnly`。
:::

正如错误消息提示的，如果只想[指定*初始*值](#providing-an-initial-value-for-a-text-area)，请改为传入 `defaultValue`：

```js
// ✅ Good: uncontrolled text area with an initial value
<textarea defaultValue={something} />
```

如果你想[使用状态变量控制多行文本框](#controlling-a-text-area-with-a-state-variable)，请指定 `onChange` 处理函数：

```js
// ✅ Good: controlled text area with onChange
<textarea value={something} onChange={e => setSomething(e.target.value)} />
```

如果有意将值设为只读，请添加 `readOnly` prop 以消除错误：

```js
// ✅ Good: readonly controlled text area without on change
<textarea value={something} readOnly={true} />
```

### 每次击键时多行文本框的光标都跳到开头 {#my-text-area-caret-jumps-to-the-beginning-on-every-keystroke}

如果[控制多行文本框](#controlling-a-text-area-with-a-state-variable)，则必须在 `onChange` 中使用来自 DOM 的多行文本框的值更新其状态变量。

不能将它更新为 `e.target.value` 以外的内容：

```js
function handleChange(e) {
  // 🔴 Bug: updating an input to something other than e.target.value
  setFirstName(e.target.value.toUpperCase());
}
```

也不能异步更新：

```js
function handleChange(e) {
  // 🔴 Bug: updating an input asynchronously
  setTimeout(() => {
    setFirstName(e.target.value);
  }, 100);
}
```

要修复代码，请同步将它更新为 `e.target.value`：

```js
function handleChange(e) {
  // ✅ Updating a controlled input to e.target.value synchronously
  setFirstName(e.target.value);
}
```

如果仍无法解决问题，可能是多行文本框在每次击键时都被从 DOM 中移除并重新添加。如果你不小心在每次重新渲染时[重置了状态](/zh-doc-react/learn/preserving-and-resetting-state/)，就可能发生这种情况。例如，多行文本框或其某个父级总是收到不同的 `key` 属性时，或者当你嵌套定义组件时（React 不允许这样做，会导致“内部”组件在每次渲染时重新挂载）。

### 我遇到了错误：“A component is changing an uncontrolled input to be controlled” {#im-getting-an-error-a-component-is-changing-an-uncontrolled-input-to-be-controlled}

如果为组件提供了 `value`，则它在整个组件生命周期中都必须保持为字符串。

不能先传入 `value={undefined}`，之后再传入 `value="some string"`，因为 React 无法判断你究竟想让组件成为非受控还是受控组件。受控组件应始终接收字符串类型的 `value`，而不是 `null` 或 `undefined`。

如果 `value` 来自 API 或状态变量，其初始值可能为 `null` 或 `undefined`。这种情况下，将初始值设置为空字符串（`''`），或者传入 `value={someValue ?? ''}`，确保 `value` 是字符串。
