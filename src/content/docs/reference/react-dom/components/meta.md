---
title: "<meta>"
slug: "reference/react-dom/components/meta"
original: "https://react.dev/reference/react-dom/components/meta"
sourceHash: "401aa318370fd1d478b18c688e5b4742dabdf4dd21ee6ea1ae942ab2a740c080"
---

<span id="react-meta-title"></span>

[浏览器内置的 `<meta>` 组件](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/meta)使你能够向文档添加元数据。

```js
<meta name="keywords" content="React, JavaScript, semantic markup, html" />
```

## 参考 {#reference}

### `<meta>` {#meta}

要添加文档元数据，请渲染[浏览器内置的 `<meta>` 组件](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/meta)。可以在任何组件中渲染 `<meta>`，React 始终会将对应的 DOM 元素放到文档头部。

```js
<meta name="keywords" content="React, JavaScript, semantic markup, html" />
```

[查看下方的更多示例。](#usage)

#### Props {#props}

`<meta>` 支持所有[通用元素 props](/zh-doc-react/reference/react-dom/components/common/#common-props)。

它应当*恰好包含*以下 props 中的一项：`name`、`httpEquiv`、`charset`、`itemProp`。`<meta>` 组件会依据所指定的 prop 执行不同的操作。

- `name`：字符串。指定要附加到文档的[元数据类型](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/meta/name)。
- `charset`：字符串。指定文档使用的字符集。唯一有效的值是 `"utf-8"`。
- `httpEquiv`：字符串。指定用于处理文档的指令。
- `itemProp`：字符串。指定文档中某个特定条目的元数据，而非整个文档的元数据。
- `content`：字符串。与 `name` 或 `itemProp` prop 一起使用时，指定要附加的元数据；与 `httpEquiv` prop 一起使用时，指定指令的行为。

#### 特殊渲染行为 {#special-rendering-behavior}

无论 `<meta>` 组件在 React 树中的哪个位置渲染，React 都会将其对应的 DOM 元素放入文档的 `<head>` 中。`<head>` 是 `<meta>` 在 DOM 中唯一有效的位置，但允许代表特定页面的组件自行渲染 `<meta>`，既方便又保持了组件的可组合性。

唯一的例外是：如果 `<meta>` 具有 [`itemProp`](https://developer.mozilla.org/en-US/docs/Web/HTML/Global_attributes/itemprop) prop，就不会有特殊行为，因为此时它并不表示整个文档的元数据，而是表示页面中特定部分的元数据。

## 用法 {#usage}

### 为文档添加元数据 {#annotating-the-document-with-metadata}

可以为文档添加关键词、摘要、作者姓名等元数据。无论在 React 树中的哪个位置渲染，React 都会将这些元数据放入文档的 `<head>` 中。

```html
<meta name="author" content="John Smith" />
<meta name="keywords" content="React, JavaScript, semantic markup, html" />
<meta name="description" content="API reference for the <meta> component in React DOM" />
```

可以在任何组件中渲染 `<meta>` 组件。React 会在文档的 `<head>` 中放置 `<meta>` DOM 节点。

```js src/App.js active
import ShowRenderedHTML from './ShowRenderedHTML.js';

export default function SiteMapPage() {
  return (
    <ShowRenderedHTML>
      <meta name="keywords" content="React" />
      <meta name="description" content="A site map for the React website" />
      <h1>Site Map</h1>
      <p>...</p>
    </ShowRenderedHTML>
  );
}
```

:::info[交互示例]
[在官网运行示例](https://react.dev/reference/react-dom/components/meta#annotating-the-document-with-metadata)
:::

### 使用元数据标注文档中的特定条目 {#annotating-specific-items-within-the-document-with-metadata}

可以将 `<meta>` 组件与 `itemProp` prop 配合使用，为文档中的特定条目添加元数据。在这种情况下，React *不会*把这些标注放入文档的 `<head>`，而是像放置其他 React 组件一样放置它们。

```js
<section itemScope>
  <h3>Annotating specific items</h3>
  <meta itemProp="description" content="API reference for using <meta> with itemProp" />
  <p>...</p>
</section>
```
