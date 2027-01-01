---
title: "<title>"
slug: "reference/react-dom/components/title"
original: "https://react.dev/reference/react-dom/components/title"
sourceHash: "20fc828294d0f5424435bfbf9f98ab789b6935cfb15716992aecf57748f82a1b"
---

<span id="react-title-title"></span>

[浏览器内置的 `<title>` 组件](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/title)使你能够指定文档的标题。

```js
<title>My Blog</title>
```

## 参考 {#reference}

### `<title>` {#title}

要指定文档的标题，请渲染[浏览器内置的 `<title>` 组件](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/title)。可以在任何组件中渲染 `<title>`，React 始终会将其对应的 DOM 元素放在文档头部。

```js
<title>My Blog</title>
```

[查看下方的更多示例。](#usage)

#### Props {#props}

`<title>` 支持所有[通用元素 props](/zh-doc-react/reference/react-dom/components/common/#common-props)。

- `children`：`<title>` 只接受文本作为子元素。这段文本将成为文档的标题。也可以传入自己的组件，只要它们仅渲染文本即可。

#### 特殊渲染行为 {#special-rendering-behavior}

无论 `<title>` 组件在 React 树中的哪个位置渲染，React 都会将其对应的 DOM 元素放入文档的 `<head>` 中。`<head>` 是 `<title>` 在 DOM 中唯一有效的位置，但允许代表特定页面的组件自行渲染 `<title>`，既方便又保持了组件的可组合性。

以下两种情况例外：

- 如果 `<title>` 位于 `<svg>` 组件内部，则没有特殊行为，因为在这种情况下它并不代表文档的标题，而是 [SVG 图形的无障碍标注](https://developer.mozilla.org/en-US/docs/Web/SVG/Element/title)。
- 如果 `<title>` 具有 [`itemProp`](https://developer.mozilla.org/en-US/docs/Web/HTML/Global_attributes/itemprop) prop，则没有特殊行为，因为此时它不代表文档的标题，而是页面特定部分的元数据。

:::warning[注意事项]
同一时刻只渲染一个 `<title>`。如果多个组件同时渲染 `<title>` 标签，React 会将所有这些标题放入文档头部。发生这种情况时，浏览器和搜索引擎的行为未定义。
:::

## 用法 {#usage}

### 设置文档标题 {#set-the-document-title}

在任何组件中渲染 `<title>` 组件，将文本作为其 children。React 会将 `<title>` DOM 节点放入文档的 `<head>`。

```js src/App.js active
import ShowRenderedHTML from './ShowRenderedHTML.js';

export default function ContactUsPage() {
  return (
    <ShowRenderedHTML>
      <title>My Site: Contact Us</title>
      <h1>Contact Us</h1>
      <p>Email us at support@example.com</p>
    </ShowRenderedHTML>
  );
}
```

:::info[交互示例]
[在官网运行示例](https://react.dev/reference/react-dom/components/title#set-the-document-title)
:::

### 在标题中使用变量 {#use-variables-in-the-title}

`<title>` 组件的 children 必须是单个文本字符串（也可以是单个数字，或者具有 `toString` 方法的单个对象）。一个不太明显的地方是，下面这样使用 JSX 花括号：

```js
<title>Results page {pageNumber}</title> // 🔴 Problem: This is not a single string
```

……实际上会使 `<title>` 组件收到一个包含两个元素的数组作为其 children（字符串 `"Results page"` 以及 `pageNumber` 的值）。这会引发错误。应该改用字符串插值，向 `<title>` 传入单个字符串：

```js
<title>{`Results page ${pageNumber}`}</title>
```
