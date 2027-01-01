---
title: "<option>"
slug: "reference/react-dom/components/option"
original: "https://react.dev/reference/react-dom/components/option"
sourceHash: "93b3a95bd3c6a93f52fb9399a4f06af423d9b8542fccde8387d39428c456690b"
---

<span id="react-option-title"></span>

[浏览器内置的 `<option>` 组件](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/option)让你能够在 [`<select>`](/zh-doc-react/reference/react-dom/components/select/) 选择框中渲染选项。

```js
<select>
  <option value="someOption">Some option</option>
  <option value="otherOption">Other option</option>
</select>
```

## 参考 {#reference}

### `<option>` {#option}

[浏览器内置的 `<option>` 组件](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/option)让你能够在 [`<select>`](/zh-doc-react/reference/react-dom/components/select/) 选择框中渲染选项。

```js
<select>
  <option value="someOption">Some option</option>
  <option value="otherOption">Other option</option>
</select>
```

[查看更多示例。](#usage)

#### Props {#props}

`<option>` 支持所有[通用元素 props](/zh-doc-react/reference/react-dom/components/common/#common-props)。

除此之外，`<option>` 还支持以下 props：

- [`disabled`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/option#disabled)：布尔值。如果为 `true`，选项不可选，并以暗淡样式显示。
- [`label`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/option#label)：字符串。指定选项的含义。若未指定，则使用选项内部的文本。
- [`value`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/option#value)：当该选项被选中时，[在表单中提交父级 `<select>`](/zh-doc-react/reference/react-dom/components/select/#reading-the-select-box-value-when-submitting-a-form)所使用的值。

#### 注意事项 {#caveats}

- React 不支持 `<option>` 上的 `selected` 属性。对于非受控选择框，应将该选项的 `value` 传给父级 [`<select defaultValue>`](/zh-doc-react/reference/react-dom/components/select/#providing-an-initially-selected-option)；对于受控选择框，则传给 [`<select value>`](/zh-doc-react/reference/react-dom/components/select/#controlling-a-select-box-with-a-state-variable)。

## 用法 {#usage}

### 显示带选项的选择框 {#displaying-a-select-box-with-options}

渲染内部包含一系列 `<option>` 组件的 `<select>` 来显示选择框。为每个 `<option>` 指定 `value`，表示随表单提交的数据。

[进一步了解如何显示包含一系列 `<option>` 组件的 `<select>`。](/zh-doc-react/reference/react-dom/components/select/)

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
[在官网运行示例](https://react.dev/reference/react-dom/components/option#displaying-a-select-box-with-options)
:::
