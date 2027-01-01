---
title: "<input>"
slug: "reference/react-dom/components/input"
original: "https://react.dev/reference/react-dom/components/input"
sourceHash: "452755484b8856746a91b574a5975e54404ea193f91b72257a2caf163da75544"
---

<span id="react-input-title"></span>

[浏览器内置的 `<input>` 组件](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input)让你能够渲染各种类型的表单输入控件。

```js
<input />
```

## 参考 {#reference}

### `<input>` {#input}

要显示输入控件，请渲染[浏览器内置的 `<input>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input) 组件。

```js
<input name="myInput" />
```

[查看更多示例。](#usage)

#### Props {#props}

`<input>` 支持所有[通用元素 props](/zh-doc-react/reference/react-dom/components/common/#common-props)。

- [`formAction`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input#formaction)：字符串或函数。对于 `type="submit"` 和 `type="image"`，覆盖父级 `<form action>`。当向 `action` 传入 URL 时，表单行为与标准 HTML 表单一致。传入函数作为 `formAction` 时，由该函数处理表单提交。参阅 [`<form action>`](/zh-doc-react/reference/react-dom/components/form/#props)。

可以通过传入以下任一 prop，使[输入控件成为受控组件](#controlling-an-input-with-a-state-variable)：

- [`checked`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLInputElement#checked)：布尔值。对于复选框或单选按钮，控制是否选中。
- [`value`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLInputElement#value)：字符串。对于文本输入框，控制其文本。（对于单选按钮，则指定其表单数据。）

传入其中任意一个 prop 时，还必须传入更新对应值的 `onChange` 处理函数。

以下 `<input>` props 仅与非受控输入控件有关：

- [`defaultChecked`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLInputElement#defaultChecked)：布尔值。指定 `type="checkbox"` 和 `type="radio"` 输入控件的[初始值](#providing-an-initial-value-for-an-input)。
- [`defaultValue`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLInputElement#defaultValue)：字符串。指定文本输入框的[初始值](#providing-an-initial-value-for-an-input)。

以下 `<input>` props 对非受控与受控输入控件均适用：

- [`accept`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input#accept)：字符串。指定 `type="file"` 输入控件接受的文件类型。
- [`alt`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input#alt)：字符串。指定 `type="image"` 输入控件的图像替代文本。
- [`capture`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input#capture)：字符串。指定 `type="file"` 输入控件采集的媒体（麦克风、视频或摄像头）。
- [`autoComplete`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input#autocomplete)：字符串。指定一种可用的[自动补全行为](https://developer.mozilla.org/en-US/docs/Web/HTML/Attributes/autocomplete#values)。
- [`autoFocus`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input#autofocus)：布尔值。如果为 `true`，React 会在元素挂载时使其获得焦点。
- [`dirname`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input#dirname)：字符串。指定表示该元素文字方向的表单字段名称。
- [`disabled`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input#disabled)：布尔值。如果为 `true`，该输入控件无法交互，并以暗淡样式显示。
- `children`：`<input>` 不接受 children。
- [`form`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input#form)：字符串。指定该输入控件所属 `<form>` 的 `id`。若省略，则为最近的父级表单。
- [`formAction`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input#formaction)：字符串。对于 `type="submit"` 和 `type="image"`，覆盖父级 `<form action>`。
- [`formEnctype`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input#formenctype)：字符串。对于 `type="submit"` 和 `type="image"`，覆盖父级 `<form enctype>`。
- [`formMethod`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input#formmethod)：字符串。对于 `type="submit"` 和 `type="image"`，覆盖父级 `<form method>`。
- [`formNoValidate`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input#formnovalidate)：字符串。对于 `type="submit"` 和 `type="image"`，覆盖父级 `<form noValidate>`。
- [`formTarget`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input#formtarget)：字符串。对于 `type="submit"` 和 `type="image"`，覆盖父级 `<form target>`。
- [`height`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input#height)：字符串。指定 `type="image"` 的图片高度。
- [`list`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input#list)：字符串。指定包含自动补全选项的 `<datalist>` 的 `id`。
- [`max`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input#max)：数字。指定数值和日期时间输入控件的最大值。
- [`maxLength`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input#maxlength)：数字。指定文本及其他输入控件的最大长度。
- [`min`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input#min)：数字。指定数值和日期时间输入控件的最小值。
- [`minLength`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input#minlength)：数字。指定文本及其他输入控件的最小长度。
- [`multiple`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input#multiple)：布尔值。指定是否允许 `type="file"` 与 `type="email"` 有多个值。
- [`name`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input#name)：字符串。指定该输入控件[随表单提交](#reading-the-input-values-when-submitting-a-form)的名称。
- `onChange`：[`Event` 处理函数](/zh-doc-react/reference/react-dom/components/common/#event-handler)。[受控输入控件](#controlling-an-input-with-a-state-variable)必需。用户修改输入控件的值时立即触发（例如每次按键都会触发）。其行为与浏览器的 [`input` 事件](https://developer.mozilla.org/en-US/docs/Web/API/HTMLElement/input_event)类似。
- `onChangeCapture`：`onChange` 的[捕获阶段](/zh-doc-react/learn/responding-to-events/#capture-phase-events)版本。
- [`onInput`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLElement/input_event)：[`Event` 处理函数](/zh-doc-react/reference/react-dom/components/common/#event-handler)。用户修改值时立即触发。出于历史原因，在 React 中习惯使用行为类似的 `onChange` 代替它。
- `onInputCapture`：`onInput` 的[捕获阶段](/zh-doc-react/learn/responding-to-events/#capture-phase-events)版本。
- [`onInvalid`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLInputElement/invalid_event)：[`Event` 处理函数](/zh-doc-react/reference/react-dom/components/common/#event-handler)。表单提交时，如果输入控件的验证失败，则触发。不同于浏览器内置的 `invalid` 事件，React 的 `onInvalid` 事件会冒泡。
- `onInvalidCapture`：`onInvalid` 的[捕获阶段](/zh-doc-react/learn/responding-to-events/#capture-phase-events)版本。
- [`onSelect`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLInputElement/select_event)：[`Event` 处理函数](/zh-doc-react/reference/react-dom/components/common/#event-handler)。`<input>` 内部选区发生变化后触发。React 扩展了 `onSelect` 事件，使其也会在空选区以及编辑（可能影响选区）时触发。
- `onSelectCapture`：`onSelect` 的[捕获阶段](/zh-doc-react/learn/responding-to-events/#capture-phase-events)版本。
- [`pattern`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input#pattern)：字符串。指定 `value` 必须匹配的模式。
- [`placeholder`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input#placeholder)：字符串。在输入值为空时以暗淡颜色显示。
- [`readOnly`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input#readonly)：布尔值。如果为 `true`，用户无法编辑输入控件。
- [`required`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input#required)：布尔值。如果为 `true`，必须提供值才能提交表单。
- [`size`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input#size)：数字。类似于设置宽度，但单位取决于控件。
- [`src`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input#src)：字符串。指定 `type="image"` 输入控件的图像来源。
- [`step`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input#step)：正数或字符串 `'any'`。指定有效值之间的间隔。
- [`type`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input#type)：字符串。[输入类型](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input#input_types)之一。
- [`width`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input#width)：字符串。指定 `type="image"` 输入控件的图像宽度。

#### 注意事项 {#caveats}

- 复选框需要 `checked`（或 `defaultChecked`），而不是 `value`（或 `defaultValue`）。
- 如果文本输入框接收字符串类型的 `value` prop，它会被[视为受控的](#controlling-an-input-with-a-state-variable)。
- 如果复选框或单选按钮接收布尔类型的 `checked` prop，它会被[视为受控的](#controlling-an-input-with-a-state-variable)。
- 输入控件不能同时是受控的和非受控的。
- 输入控件在其整个生命周期中不能在受控与非受控之间切换。
- 每个受控输入控件都需要一个同步更新其支撑值的 `onChange` 事件处理函数。

## 用法 {#usage}

### 显示不同类型的输入控件 {#displaying-inputs-of-different-types}

要显示输入控件，请渲染 `<input>` 组件。默认情况下，它是文本输入框。可以传入 `type="checkbox"` 显示复选框，传入 `type="radio"` 显示单选按钮，或者传入[其他任一输入类型](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input#input_types)。

```js
export default function MyForm() {
  return (
    <>
      <label>
        Text input: <input name="myInput" />
      </label>
      <hr />
      <label>
        Checkbox: <input type="checkbox" name="myCheckbox" />
      </label>
      <hr />
      <p>
        Radio buttons:
        <label>
          <input type="radio" name="myRadio" value="option1" />
          Option 1
        </label>
        <label>
          <input type="radio" name="myRadio" value="option2" />
          Option 2
        </label>
        <label>
          <input type="radio" name="myRadio" value="option3" />
          Option 3
        </label>
      </p>
    </>
  );
}
```

```css
label { display: block; }
input { margin: 5px; }
```

:::info[交互示例]
[在官网运行示例](https://react.dev/reference/react-dom/components/input#displaying-inputs-of-different-types)
:::

### 为输入控件提供标签 {#providing-a-label-for-an-input}

通常，你会将每个 `<input>` 放在 [`<label>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/label) 标签内。这告诉浏览器该标签与该输入控件关联。用户点击标签时，浏览器会自动让输入控件获得焦点。这对于无障碍访问也很重要：当用户聚焦关联的输入控件时，屏幕阅读器会朗读标签文本。

如果无法将 `<input>` 嵌套在 `<label>` 中，可以将相同的 ID 传给 `<input id>` 和 [`<label htmlFor>`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLLabelElement/htmlFor)，以建立关联。为避免同一组件多个实例之间的冲突，请使用 [`useId`](/zh-doc-react/reference/react/useId/) 生成此类 ID。

```js
import { useId } from 'react';

export default function Form() {
  const ageInputId = useId();
  return (
    <>
      <label>
        Your first name:
        <input name="firstName" />
      </label>
      <hr />
      <label htmlFor={ageInputId}>Your age:</label>
      <input id={ageInputId} name="age" type="number" />
    </>
  );
}
```

```css
input { margin: 5px; }
```

:::info[交互示例]
[在官网运行示例](https://react.dev/reference/react-dom/components/input#providing-a-label-for-an-input)
:::

### 为输入控件提供初始值 {#providing-an-initial-value-for-an-input}

可以选择为任何输入控件指定初始值。对于文本输入框，将其作为字符串传给 `defaultValue`。对于复选框和单选按钮，则应使用布尔类型的 `defaultChecked` 指定初始值。

```js
export default function MyForm() {
  return (
    <>
      <label>
        Text input: <input name="myInput" defaultValue="Some initial value" />
      </label>
      <hr />
      <label>
        Checkbox: <input type="checkbox" name="myCheckbox" defaultChecked={true} />
      </label>
      <hr />
      <p>
        Radio buttons:
        <label>
          <input type="radio" name="myRadio" value="option1" />
          Option 1
        </label>
        <label>
          <input
            type="radio"
            name="myRadio"
            value="option2"
            defaultChecked={true}
          />
          Option 2
        </label>
        <label>
          <input type="radio" name="myRadio" value="option3" />
          Option 3
        </label>
      </p>
    </>
  );
}
```

```css
label { display: block; }
input { margin: 5px; }
```

:::info[交互示例]
[在官网运行示例](https://react.dev/reference/react-dom/components/input#providing-an-initial-value-for-an-input)
:::

### 提交表单时读取输入值 {#reading-the-input-values-when-submitting-a-form}

在输入控件外添加一个 [`<form>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/form)，并在其中加入 [`<button type="submit">`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/button)。它会调用 `<form onSubmit>` 事件处理函数。默认情况下，浏览器会将表单数据发送到当前 URL 并刷新页面。可以通过调用 `e.preventDefault()` 覆盖该行为。使用 [`new FormData(e.target)`](https://developer.mozilla.org/en-US/docs/Web/API/FormData) 读取表单数据。

```js
export default function MyForm() {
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
        Text input: <input name="myInput" defaultValue="Some initial value" />
      </label>
      <hr />
      <label>
        Checkbox: <input type="checkbox" name="myCheckbox" defaultChecked={true} />
      </label>
      <hr />
      <p>
        Radio buttons:
        <label><input type="radio" name="myRadio" value="option1" /> Option 1</label>
        <label><input type="radio" name="myRadio" value="option2" defaultChecked={true} /> Option 2</label>
        <label><input type="radio" name="myRadio" value="option3" /> Option 3</label>
      </p>
      <hr />
      <button type="reset">Reset form</button>
      <button type="submit">Submit form</button>
    </form>
  );
}
```

```css
label { display: block; }
input { margin: 5px; }
```

:::info[交互示例]
[在官网运行示例](https://react.dev/reference/react-dom/components/input#reading-the-input-values-when-submitting-a-form)
:::

:::info[注意]
为每个 `<input>` 提供 `name`，例如 `<input name="firstName" defaultValue="Taylor" />`。指定的 `name` 会被用作表单数据中的键，例如 `{ firstName: "Taylor" }`。
:::

:::warning[易错点]
默认情况下，`<form>` 内不带 `type` 属性的 `<button>` 会提交表单。这可能出乎意料！如果你有自定义的 React `Button` 组件，考虑使用 [`<button type="button">`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/button)，而不是没有 type 的 `<button>`。然后对于*确实应该*提交表单的按钮，显式使用 `<button type="submit">`。
:::

### 使用 state 变量控制输入控件 {#controlling-an-input-with-a-state-variable}

类似 `<input />` 的输入控件是*非受控的*。即使你[传入初始值](#providing-an-initial-value-for-an-input)，如 `<input defaultValue="Initial text" />`，JSX 也只指定初始值，并不控制当前应有的值。

**要渲染*受控*输入控件，向其传入 `value` prop（复选框和单选按钮则为 `checked`）。** React 会强制输入控件始终具有你传入的 `value`。通常，你可以通过声明一个 [state 变量](/zh-doc-react/reference/react/useState/)来实现：

```js {2,6,7}
function Form() {
  const [firstName, setFirstName] = useState(''); // Declare a state variable...
  // ...
  return (
    <input
      value={firstName} // ...force the input's value to match the state variable...
      onChange={e => setFirstName(e.target.value)} // ... and update the state variable on any edits!
    />
  );
}
```

如果本来就需要 state，例如每次编辑时重新渲染 UI，则使用受控输入控件是合理的：

```js {2,9}
function Form() {
  const [firstName, setFirstName] = useState('');
  return (
    <>
      <label>
        First name:
        <input value={firstName} onChange={e => setFirstName(e.target.value)} />
      </label>
      {firstName !== '' && <p>Your name is {firstName}.</p>}
      ...
```

当你希望提供多种调整输入 state 的方式时（例如通过点击按钮），它也很有用：

```js {3-4,10-11,14}
function Form() {
  // ...
  const [age, setAge] = useState('');
  const ageAsNumber = Number(age);
  return (
    <>
      <label>
        Age:
        <input
          value={age}
          onChange={e => setAge(e.target.value)}
          type="number"
        />
        <button onClick={() => setAge(ageAsNumber + 10)}>
          Add 10 years
        </button>
```

传给受控组件的 `value` 不应为 `undefined` 或 `null`。若需要空的初始值（如下方的 `firstName` 字段），请将 state 变量初始化为空字符串（`''`）。

```js
import { useState } from 'react';

export default function Form() {
  const [firstName, setFirstName] = useState('');
  const [age, setAge] = useState('20');
  const ageAsNumber = Number(age);
  return (
    <>
      <label>
        First name:
        <input
          value={firstName}
          onChange={e => setFirstName(e.target.value)}
        />
      </label>
      <label>
        Age:
        <input
          value={age}
          onChange={e => setAge(e.target.value)}
          type="number"
        />
        <button onClick={() => setAge(ageAsNumber + 10)}>
          Add 10 years
        </button>
      </label>
      {firstName !== '' &&
        <p>Your name is {firstName}.</p>
      }
      {ageAsNumber > 0 &&
        <p>Your age is {ageAsNumber}.</p>
      }
    </>
  );
}
```

```css
label { display: block; }
input { margin: 5px; }
p { font-weight: bold; }
```

:::info[交互示例]
[在官网运行示例](https://react.dev/reference/react-dom/components/input#controlling-an-input-with-a-state-variable)
:::

:::warning[易错点]
**如果传入 `value` 却不传入 `onChange`，将无法在输入框中输入内容。** 传入某个 `value` 来控制输入控件时，你*强制*它始终保持传入的值。因此，如果将 state 变量作为 `value` 传入，却忘记在 `onChange` 事件处理函数中同步更新此 state 变量，React 会在每次按键后将输入值恢复为所指定的 `value`。
:::

### 优化每次按键时的重新渲染 {#optimizing-re-rendering-on-every-keystroke}

使用受控输入控件时，每次按键都会设置 state。如果包含该 state 的组件重新渲染一棵较大的树，就可能变慢。你可以采用几种方法优化重新渲染的性能。

例如，假设开始时有一个表单，每次按键都会重新渲染整个页面的内容：

```js {5-8}
function App() {
  const [firstName, setFirstName] = useState('');
  return (
    <>
      <form>
        <input value={firstName} onChange={e => setFirstName(e.target.value)} />
      </form>
      <PageContent />
    </>
  );
}
```

由于 `<PageContent />` 不依赖输入 state，可以将输入 state 移入独立的组件：

```js {4,10-17}
function App() {
  return (
    <>
      <SignupForm />
      <PageContent />
    </>
  );
}

function SignupForm() {
  const [firstName, setFirstName] = useState('');
  return (
    <form>
      <input value={firstName} onChange={e => setFirstName(e.target.value)} />
    </form>
  );
}
```

这会明显提升性能，因为现在每次按键只有 `SignupForm` 重新渲染。

如果无法避免重新渲染（例如 `PageContent` 依赖搜索框的值），[`useDeferredValue`](/zh-doc-react/reference/react/useDeferredValue/#deferring-re-rendering-for-a-part-of-the-ui) 能让受控输入框在大规模重新渲染期间也保持响应及时。

## 故障排查 {#troubleshooting}

### 输入文本时输入框没有更新 {#my-text-input-doesnt-update-when-i-type-into-it}

如果渲染带有 `value` 却没有 `onChange` 的输入框，会在控制台看到错误：

```js
// 🔴 Bug: controlled text input with no onChange handler
<input value={something} />
```

:::danger[控制台错误]
你给表单字段提供了 `value` prop，却没有 `onChange` 处理函数。这将渲染一个只读字段。如果该字段应当可以修改，请使用 `defaultValue`。否则，请设置 `onChange` 或 `readOnly`。
:::

如错误消息所示，如果仅想[指定*初始*值](#providing-an-initial-value-for-an-input)，改为传入 `defaultValue`：

```js
// ✅ Good: uncontrolled input with an initial value
<input defaultValue={something} />
```

若想[使用 state 变量控制此输入框](#controlling-an-input-with-a-state-variable)，请指定 `onChange` 处理函数：

```js
// ✅ Good: controlled input with onChange
<input value={something} onChange={e => setSomething(e.target.value)} />
```

如果有意让值只读，添加 `readOnly` prop 即可消除错误：

```js
// ✅ Good: readonly controlled input without on change
<input value={something} readOnly={true} />
```

### 点击复选框时没有更新 {#my-checkbox-doesnt-update-when-i-click-on-it}

如果渲染带有 `checked` 却没有 `onChange` 的复选框，会在控制台看到错误：

```js
// 🔴 Bug: controlled checkbox with no onChange handler
<input type="checkbox" checked={something} />
```

:::danger[控制台错误]
你给表单字段提供了 `checked` prop，却没有 `onChange` 处理函数。这将渲染一个只读字段。如果该字段应当可以修改，请使用 `defaultChecked`。否则，请设置 `onChange` 或 `readOnly`。
:::

如错误消息所示，如果仅想[指定*初始*值](#providing-an-initial-value-for-an-input)，改为传入 `defaultChecked`：

```js
// ✅ Good: uncontrolled checkbox with an initial value
<input type="checkbox" defaultChecked={something} />
```

若想[使用 state 变量控制此复选框](#controlling-an-input-with-a-state-variable)，请指定 `onChange` 处理函数：

```js
// ✅ Good: controlled checkbox with onChange
<input type="checkbox" checked={something} onChange={e => setSomething(e.target.checked)} />
```

:::warning[易错点]
对于复选框，需要读取 `e.target.checked`，而不是 `e.target.value`。
:::

如果有意让复选框只读，添加 `readOnly` prop 即可消除错误：

```js
// ✅ Good: readonly controlled input without on change
<input type="checkbox" checked={something} readOnly={true} />
```

### 输入框的插入光标在每次按键时都跳到开头 {#my-input-caret-jumps-to-the-beginning-on-every-keystroke}

如果[控制一个输入框](#controlling-an-input-with-a-state-variable)，必须在 `onChange` 期间将其 state 变量更新为来自 DOM 的输入值。

不能将其更新为 `e.target.value`（复选框则为 `e.target.checked`）之外的其他值：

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

请同步更新为 `e.target.value` 来修复代码：

```js
function handleChange(e) {
  // ✅ Updating a controlled input to e.target.value synchronously
  setFirstName(e.target.value);
}
```

如果这不能解决问题，可能是每次按键都会从 DOM 中移除输入框并重新添加。这可能是因为你在每次重新渲染时意外地[重置了 state](/zh-doc-react/learn/preserving-and-resetting-state/)，例如输入框或其父组件总是接收不同的 `key` 属性，或者嵌套定义组件函数（这既不受支持，又会导致“内部”组件始终被视为不同的树）。

### 我收到错误：“组件正在将非受控输入控件更改为受控输入控件” {#im-getting-an-error-a-component-is-changing-an-uncontrolled-input-to-be-controlled}

如果向组件提供 `value`，在其整个生命周期中都必须保持为字符串。

不能先传入 `value={undefined}`，之后再传入 `value="some string"`，因为 React 无法知道你想要非受控组件还是受控组件。受控组件应始终接收字符串 `value`，而不是 `null` 或 `undefined`。

如果 `value` 来自 API 或 state 变量，它可能被初始化为 `null` 或 `undefined`。此时，要么先把它设置为空字符串（`''`），要么传入 `value={someValue ?? ''}`，确保 `value` 为字符串。

同理，如果向复选框传入 `checked`，请确保它始终是布尔值。
