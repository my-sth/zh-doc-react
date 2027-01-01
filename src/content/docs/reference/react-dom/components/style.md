---
title: "<style>"
slug: "reference/react-dom/components/style"
original: "https://react.dev/reference/react-dom/components/style"
sourceHash: "d827db5c7ce96826cd8d8b254da9bb4e7ea790aabdfc25ed4d5cd41c8f71157c"
---

<span id="react-style-title"></span>

[浏览器内置的 `<style>` 组件](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/style)使你能够向文档添加内联 CSS 样式表。

```js
<style>{` p { color: red; } `}</style>
```

## 参考 {#reference}

### `<style>` {#style}

要向文档添加内联样式，请渲染[浏览器内置的 `<style>` 组件](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/style)。可以在任何组件中渲染 `<style>`，[在某些情况下](#special-rendering-behavior)，React 会将其对应的 DOM 元素放入文档头部，并对相同样式去重。

```js
<style>{` p { color: red; } `}</style>
```

[查看下方的更多示例。](#usage)

#### Props {#props}

`<style>` 支持所有[通用元素 props](/zh-doc-react/reference/react-dom/components/common/#common-props)。

- `children`：字符串，必填。样式表的内容。
- `precedence`：字符串。告诉 React 如何排列文档 `<head>` 中的 `<style>` DOM 节点与其他此类节点的相对顺序，决定了样式表之间的覆盖顺序。React 会推断最先发现的 precedence 值较“低”，之后发现的值较“高”。许多样式系统只需使用一个 precedence 值就能良好工作，因为样式规则是原子化的。具有相同 precedence 值的样式表会放在一起，无论它们来自 `<link>`、内联 `<style>` 标签，还是通过 [`preinit`](/zh-doc-react/reference/react-dom/preinit/) 函数加载。
- `href`：字符串。允许 React [对具有相同 `href` 的样式进行去重](#special-rendering-behavior)。
- `media`：字符串。将样式表限制在特定的[媒体查询](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_media_queries/Using_media_queries)范围内。
- `nonce`：字符串。在使用严格的内容安全策略时，用于[允许该资源的加密 nonce](https://developer.mozilla.org/en-US/docs/Web/HTML/Global_attributes/nonce)。
- `title`：字符串。指定[备用样式表](https://developer.mozilla.org/en-US/docs/Web/CSS/Alternative_style_sheets)的名称。

**不建议**在 React 中使用的 props：

- `blocking`：字符串。如果设置为 `"render"`，通知浏览器在样式表加载完成之前不要渲染页面。React 通过 Suspense 提供更细粒度的控制。

#### 特殊渲染行为 {#special-rendering-behavior}

React 能够将 `<style>` 组件移至文档的 `<head>`、对相同样式表去重，并在样式表加载期间[挂起](/zh-doc-react/reference/react/Suspense/)。

要启用这种行为，请提供 `href` 和 `precedence` props。如果具有相同的 `href`，React 会对样式进行去重。precedence prop 告诉 React 如何排列文档 `<head>` 中的 `<style>` DOM 节点与其他此类节点的相对顺序，从而决定样式表之间的覆盖顺序。

这种特殊处理有三个需要注意的地方：

- 样式渲染之后，React 会忽略对 props 的更改。（如果发生这种情况，React 会在开发环境中发出警告。）
- 使用 `precedence` prop 时，React 会丢弃所有额外的 props（除 `href` 和 `precedence` 之外）。
- 即使渲染样式的组件已经卸载，React 也可能将样式保留在 DOM 中。

## 用法 {#usage}

### 渲染内联 CSS 样式表 {#rendering-an-inline-css-stylesheet}

如果一个组件依赖特定 CSS 样式才能正确显示，可以在组件内渲染一份内联样式表。

`href` prop 应当能够唯一标识样式表，因为 React 会对具有相同 `href` 的样式表去重。

如果提供了 `precedence` prop，React 会根据这些值在组件树中出现的顺序，重新排列内联样式表。

内联样式表加载期间不会触发 Suspense 边界，即使它们加载字体或图片等异步资源也不会。

```js src/App.js active
import ShowRenderedHTML from './ShowRenderedHTML.js';
import { useId } from 'react';

function PieChart({data, colors}) {
  const id = useId();
  const stylesheet = colors.map((color, index) =>
    `#${id} .color-${index}: \{ color: "${color}"; \}`
  ).join();
  return (
    <>
      <style href={"PieChart-" + JSON.stringify(colors)} precedence="medium">
        {stylesheet}
      </style>
      <svg id={id}>
        …
      </svg>
    </>
  );
}

export default function App() {
  return (
    <ShowRenderedHTML>
      <PieChart data="..." colors={['red', 'green', 'blue']} />
    </ShowRenderedHTML>
  );
}
```

:::info[交互示例]
[在官网运行示例](https://react.dev/reference/react-dom/components/style#rendering-an-inline-css-stylesheet)
:::
