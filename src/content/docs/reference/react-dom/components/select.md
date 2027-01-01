---
title: "<select>"
slug: "reference/react-dom/components/select"
original: "https://react.dev/reference/react-dom/components/select"
sourceHash: "611322930b6bb727549d23295d8b2aaa41362a5ec6fbae85c09ade21a2bf61d5"
---

<span id="react-select-title"></span>

[浏览器内置的 `<select>` 组件](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/select)可用于渲染带有选项的选择框。

```js
<select>
  <option value="someOption">Some option</option>
  <option value="otherOption">Other option</option>
</select>
```

## 参考 {#reference}

### `<select>` {#select}

要显示选择框，可以渲染[浏览器内置的 `<select>` 组件](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/select)。

```js
<select>
  <option value="someOption">Some option</option>
  <option value="otherOption">Other option</option>
</select>
```

[查看更多示例。](#usage)

#### Props {#props}

`<select>` 支持所有[通用元素 props](/zh-doc-react/reference/react-dom/components/common/#common-props)。

可以传入 `value` prop 来[使选择框成为受控组件](#controlling-a-select-box-with-a-state-variable)：

- `value`：字符串（当设置 [`multiple={true}`](#enabling-multiple-selection) 时为字符串数组）。控制选中的选项。每个值字符串必须与 `<select>` 内部某个 `<option>` 的 `value` 匹配。

传入 `value` 时，也必须传入一个用于更新该值的 `onChange` 处理函数。

如果 `<select>` 是非受控组件，可以改为传入 `defaultValue` prop：

- `defaultValue`：字符串（当设置 [`multiple={true}`](#enabling-multiple-selection) 时为字符串数组）。指定[初始选中的选项](#providing-an-initially-selected-option)。

以下 `<select>` props 同时适用于受控和非受控选择框：

- [`autoComplete`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/select#autocomplete)：字符串。指定一种可能的[自动填充行为](https://developer.mozilla.org/en-US/docs/Web/HTML/Attributes/autocomplete#values)。
- [`autoFocus`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/select#autofocus)：布尔值。如果为 `true`，React 会在挂载时聚焦该元素。
- `children`：`<select>` 接受 [`<option>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/option)、[`<optgroup>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/optgroup) 和 [`<datalist>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/datalist) 组件作为子元素。也可以传入你自己的组件，只要它们最终渲染上述允许的组件之一即可。如果你传入的自定义组件最终渲染 `<option>` 标签，每个渲染的 `<option>` 都必须具有 `value`。
- [`disabled`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/select#disabled)：布尔值。如果为 `true`，选择框将不可交互，并呈现灰显状态。
- [`form`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/select#form)：字符串。指定此选择框所属 `<form>` 的 `id`。如果省略，则为最近的父级表单。
- [`multiple`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/select#multiple)：布尔值。如果为 `true`，浏览器允许[多选](#enabling-multiple-selection)。
- [`name`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/select#name)：字符串。指定[随表单提交](#reading-the-select-box-value-when-submitting-a-form)的选择框名称。
- `onChange`：[`Event` 事件处理函数](/zh-doc-react/reference/react-dom/components/common/#event-handler)。[受控选择框](#controlling-a-select-box-with-a-state-variable)必须提供此函数。当用户选择不同选项时立即触发，行为与浏览器的 [`input` 事件](https://developer.mozilla.org/en-US/docs/Web/API/HTMLElement/input_event)相同。
- `onChangeCapture`：在[捕获阶段](/zh-doc-react/learn/responding-to-events/#capture-phase-events)触发的 `onChange` 版本。
- [`onInput`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLElement/input_event)：[`Event` 事件处理函数](/zh-doc-react/reference/react-dom/components/common/#event-handler)。用户更改值时立即触发。出于历史原因，React 惯用行为相似的 `onChange`。
- `onInputCapture`：在[捕获阶段](/zh-doc-react/learn/responding-to-events/#capture-phase-events)触发的 `onInput` 版本。
- [`onInvalid`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLInputElement/invalid_event)：[`Event` 事件处理函数](/zh-doc-react/reference/react-dom/components/common/#event-handler)。表单提交时输入未通过验证则触发。与浏览器内置的 `invalid` 事件不同，React 的 `onInvalid` 事件会冒泡。
- `onInvalidCapture`：在[捕获阶段](/zh-doc-react/learn/responding-to-events/#capture-phase-events)触发的 `onInvalid` 版本。
- [`required`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/select#required)：布尔值。如果为 `true`，必须提供值才能提交表单。
- [`size`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/select#size)：数字。对于 `multiple={true}` 的选择框，指定期望初始可见的选项数。

#### 注意事项 {#caveats}

- 与 HTML 不同，不支持为 `<option>` 传入 `selected` 属性。非受控选择框请使用 [`<select defaultValue>`](#providing-an-initially-selected-option)，受控选择框请使用 [`<select value>`](#controlling-a-select-box-with-a-state-variable)。
- 如果选择框接收到 `value` prop，它将被[视为受控组件](#controlling-a-select-box-with-a-state-variable)。
- 选择框不能同时是受控和非受控组件。
- 选择框在其生命周期内不能在受控与非受控之间切换。
- 每个受控选择框都需要一个同步更新其底层值的 `onChange` 事件处理函数。

## 用法 {#usage}

### 显示带选项的选择框 {#displaying-a-select-box-with-options}

渲染内部包含一组 `<option>` 组件的 `<select>`，以显示选择框。为每个 `<option>` 提供一个 `value`，代表随表单提交的数据。

```js
export default function FruitPicker() {
  return (
    <label>
      Pick a fruit:
      <select name="selectedFruit">
        <option value="apple">Apple</option>
        <option value="banana">Banana</option>
        <option value="orange">Orange</option>
      </select>
    </label>
  );
}
```

```css
select { margin: 5px; }
```

:::info[交互示例]
[在官网运行示例](https://react.dev/reference/react-dom/components/select#displaying-a-select-box-with-options)
:::


### 为选择框提供标签 {#providing-a-label-for-a-select-box}

通常，将每个 `<select>` 放在 [`<label>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/label) 标签内。这会告知浏览器该标签与选择框相关联。用户点击标签时，浏览器会自动聚焦选择框。这对于无障碍访问也至关重要：用户聚焦选择框时，屏幕阅读器会读出标签的文字。

如果无法将 `<select>` 嵌套在 `<label>` 内，可以向 `<select id>` 与 [`<label htmlFor>`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLLabelElement/htmlFor) 传入相同的 ID 以关联两者。为了避免同一组件的多个实例发生冲突，请通过 [`useId`](/zh-doc-react/reference/react/useId/) 生成 ID。

```js
import { useId } from 'react';

export default function Form() {
  const vegetableSelectId = useId();
  return (
    <>
      <label>
        Pick a fruit:
        <select name="selectedFruit">
          <option value="apple">Apple</option>
          <option value="banana">Banana</option>
          <option value="orange">Orange</option>
        </select>
      </label>
      <hr />
      <label htmlFor={vegetableSelectId}>
        Pick a vegetable:
      </label>
      <select id={vegetableSelectId} name="selectedVegetable">
        <option value="cucumber">Cucumber</option>
        <option value="corn">Corn</option>
        <option value="tomato">Tomato</option>
      </select>
    </>
  );
}
```

```css
select { margin: 5px; }
```

:::info[交互示例]
[在官网运行示例](https://react.dev/reference/react-dom/components/select#providing-a-label-for-a-select-box)
:::


### 提供初始选中的选项 {#providing-an-initially-selected-option}

默认情况下，浏览器会选中列表中的第一个 `<option>`。若要默认选中其他选项，将该 `<option>` 的 `value` 作为 `defaultValue` 传给 `<select>` 元素。

```js
export default function FruitPicker() {
  return (
    <label>
      Pick a fruit:
      <select name="selectedFruit" defaultValue="orange">
        <option value="apple">Apple</option>
        <option value="banana">Banana</option>
        <option value="orange">Orange</option>
      </select>
    </label>
  );
}
```

```css
select { margin: 5px; }
```

:::info[交互示例]
[在官网运行示例](https://react.dev/reference/react-dom/components/select#providing-an-initially-selected-option)
:::


:::warning[易错点]
与 HTML 不同，不支持为单个 `<option>` 传入 `selected` 属性。
:::

### 启用多选 {#enabling-multiple-selection}

向 `<select>` 传入 `multiple={true}`，让用户可以选择多个选项。这种情况下，如果还通过 `defaultValue` 指定初始选中的选项，则必须传入数组。

```js
export default function FruitPicker() {
  return (
    <label>
      Pick some fruits:
      <select
        name="selectedFruit"
        defaultValue={['orange', 'banana']}
        multiple={true}
      >
        <option value="apple">Apple</option>
        <option value="banana">Banana</option>
        <option value="orange">Orange</option>
      </select>
    </label>
  );
}
```

```css
select { display: block; margin-top: 10px; width: 200px; }
```

:::info[交互示例]
[在官网运行示例](https://react.dev/reference/react-dom/components/select#enabling-multiple-selection)
:::


### 在提交表单时读取选择框的值 {#reading-the-select-box-value-when-submitting-a-form}

在选择框外包裹 [`<form>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/form)，并在其中放置一个 [`<button type="submit">`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/button)。它会调用你的 `<form onSubmit>` 事件处理函数。默认情况下，浏览器会将表单数据发送到当前 URL 并刷新页面。可以调用 `e.preventDefault()` 覆盖该行为。使用 [`new FormData(e.target)`](https://developer.mozilla.org/en-US/docs/Web/API/FormData) 读取表单数据。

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
    // You can generate a URL out of it, as the browser does by default:
    console.log(new URLSearchParams(formData).toString());
    // You can work with it as a plain object.
    const formJson = Object.fromEntries(formData.entries());
    console.log(formJson); // (!) This doesn't include multiple select values
    // Or you can get an array of name-value pairs.
    console.log([...formData.entries()]);
  }

  return (
    <form method="post" onSubmit={handleSubmit}>
      <label>
        Pick your favorite fruit:
        <select name="selectedFruit" defaultValue="orange">
          <option value="apple">Apple</option>
          <option value="banana">Banana</option>
          <option value="orange">Orange</option>
        </select>
      </label>
      <label>
        Pick all your favorite vegetables:
        <select
          name="selectedVegetables"
          multiple={true}
          defaultValue={['corn', 'tomato']}
        >
          <option value="cucumber">Cucumber</option>
          <option value="corn">Corn</option>
          <option value="tomato">Tomato</option>
        </select>
      </label>
      <hr />
      <button type="reset">Reset</button>
      <button type="submit">Submit</button>
    </form>
  );
}
```

```css
label, select { display: block; }
label { margin-bottom: 20px; }
```

:::info[交互示例]
[在官网运行示例](https://react.dev/reference/react-dom/components/select#reading-the-select-box-value-when-submitting-a-form)
:::


:::info[注意]
为 `<select>` 提供 `name`，例如 `<select name="selectedFruit" />`。指定的 `name` 将作为表单数据中的键，例如 `{ selectedFruit: "orange" }`。

如果使用 `<select multiple={true}>`，从表单读取的 [`FormData`](https://developer.mozilla.org/en-US/docs/Web/API/FormData) 会将每个选中的值作为独立的名称-值对。仔细查看上述示例的控制台日志。
:::

:::warning[易错点]
默认情况下，`<form>` 内的*任何* `<button>` 都会提交表单。这可能出乎意料！如果有自定义的 React `Button` 组件，可以考虑返回 [`<button type="button">`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input/button)，而不是 `<button>`。然后，对于*确实*应提交表单的按钮，显式使用 `<button type="submit">`。
:::

### 使用状态变量控制选择框 {#controlling-a-select-box-with-a-state-variable}

像 `<select />` 这样的选择框是*非受控的*。即使[传入初始选中的值](#providing-an-initially-selected-option)，例如 `<select defaultValue="orange" />`，你的 JSX 也只指定了初始值，而不是当前值。

**要渲染一个_受控_选择框，请向其传入 `value` prop。** React 会强制选择框始终使用你传入的 `value`。通常可以通过声明[状态变量](/zh-doc-react/reference/react/useState/)来控制选择框：

```js {2,6,7}
function FruitPicker() {
  const [selectedFruit, setSelectedFruit] = useState('orange'); // Declare a state variable...
  // ...
  return (
    <select
      value={selectedFruit} // ...force the select's value to match the state variable...
      onChange={e => setSelectedFruit(e.target.value)} // ... and update the state variable on any change!
    >
      <option value="apple">Apple</option>
      <option value="banana">Banana</option>
      <option value="orange">Orange</option>
    </select>
  );
}
```

如果希望每次选择都触发 UI 的某部分重新渲染，这很有用。

```js
import { useState } from 'react';

export default function FruitPicker() {
  const [selectedFruit, setSelectedFruit] = useState('orange');
  const [selectedVegs, setSelectedVegs] = useState(['corn', 'tomato']);
  return (
    <>
      <label>
        Pick a fruit:
        <select
          value={selectedFruit}
          onChange={e => setSelectedFruit(e.target.value)}
        >
          <option value="apple">Apple</option>
          <option value="banana">Banana</option>
          <option value="orange">Orange</option>
        </select>
      </label>
      <hr />
      <label>
        Pick all your favorite vegetables:
        <select
          multiple={true}
          value={selectedVegs}
          onChange={e => {
            const options = [...e.target.selectedOptions];
            const values = options.map(option => option.value);
            setSelectedVegs(values);
          }}
        >
          <option value="cucumber">Cucumber</option>
          <option value="corn">Corn</option>
          <option value="tomato">Tomato</option>
        </select>
      </label>
      <hr />
      <p>Your favorite fruit: {selectedFruit}</p>
      <p>Your favorite vegetables: {selectedVegs.join(', ')}</p>
    </>
  );
}
```

```css
select { margin-bottom: 10px; display: block; }
```

:::info[交互示例]
[在官网运行示例](https://react.dev/reference/react-dom/components/select#controlling-a-select-box-with-a-state-variable)
:::


:::warning[易错点]
**如果传入 `value` 而不传入 `onChange`，就无法选择选项。** 通过传入某个 `value` 控制选择框时，你*强制*它始终使用传入的值。因此，如果将状态变量作为 `value` 传入，却忘记在 `onChange` 事件处理函数中同步更新该状态变量，React 会在每次按键后将选择框恢复为你指定的 `value`。

与 HTML 不同，不支持向单个 `<option>` 传入 `selected` 属性。
:::
