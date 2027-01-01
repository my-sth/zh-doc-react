---
title: "<link>"
slug: "reference/react-dom/components/link"
original: "https://react.dev/reference/react-dom/components/link"
sourceHash: "fd889d8c9a760d9451155bd1e758f8eb0420a54459e6f61ec7dc18002a4a7651"
---

<span id="react-link-title"></span>

[浏览器内置的 `<link>` 组件](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/link)使你能够使用样式表等外部资源，或为文档添加链接元数据。

```js
<link rel="icon" href="favicon.ico" />
```

## 参考 {#reference}

### `<link>` {#link}

要链接样式表、字体和图标等外部资源，或者为文档添加链接元数据，请渲染[浏览器内置的 `<link>` 组件](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/link)。可以在任何组件中渲染 `<link>`，[大多数情况下](#special-rendering-behavior)，React 会将对应的 DOM 元素放到文档的头部。

```js
<link rel="icon" href="favicon.ico" />
```

[查看下方的更多示例。](#usage)

#### Props {#props}

`<link>` 支持所有[通用元素 props](/zh-doc-react/reference/react-dom/components/common/#common-props)。

- `rel`：字符串，必填。指定与资源的[关系](https://developer.mozilla.org/en-US/docs/Web/HTML/Attributes/rel)。React 对 `rel="stylesheet"` 的链接[采用不同的处理方式](#special-rendering-behavior)。

以下 props 适用于 `rel="stylesheet"`：

- `precedence`：字符串。告诉 React 如何排列文档 `<head>` 内的 `<link>` DOM 节点与其他此类节点的相对顺序，这决定了样式表之间的覆盖顺序。React 会推断最先发现的 precedence 值较“低”，之后发现的值较“高”。很多样式系统只需要一个 precedence 值就能正常工作，因为样式规则是原子化的。具有相同 precedence 值的样式表会放在一起，无论它们来自 `<link>`、内联 `<style>` 标签或通过 [`preinit`](/zh-doc-react/reference/react-dom/preinit/) 函数加载。
- `media`：字符串。将样式表限制在指定的[媒体查询](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_media_queries/Using_media_queries)范围内。
- `title`：字符串。指定[备用样式表](https://developer.mozilla.org/en-US/docs/Web/CSS/Alternative_style_sheets)的名称。

以下 props 适用于 `rel="stylesheet"`，但会禁用 React 对样式表的[特殊处理](#special-rendering-behavior)：

- `disabled`：布尔值。禁用样式表。
- `onError`：函数。样式表加载失败时调用。
- `onLoad`：函数。样式表加载完成时调用。

以下 props 适用于 `rel="preload"` 或 `rel="modulepreload"`：

- `as`：字符串。资源类型。可选值为 `audio`、`document`、`embed`、`fetch`、`font`、`image`、`object`、`script`、`style`、`track`、`video`、`worker`。
- `imageSrcSet`：字符串。仅适用于 `as="image"`。指定[图片的候选资源集合](https://developer.mozilla.org/en-US/docs/Learn/HTML/Multimedia_and_embedding/Responsive_images)。
- `imageSizes`：字符串。仅适用于 `as="image"`。指定[图片的尺寸](https://developer.mozilla.org/en-US/docs/Learn/HTML/Multimedia_and_embedding/Responsive_images)。

以下 props 适用于 `rel="icon"` 或 `rel="apple-touch-icon"`：

- `sizes`：字符串。[图标尺寸](https://developer.mozilla.org/en-US/docs/Learn/HTML/Multimedia_and_embedding/Responsive_images)。

以下 props 适用于所有情况：

- `href`：字符串。链接资源的 URL。
- `crossOrigin`：字符串。要使用的 [CORS 策略](https://developer.mozilla.org/en-US/docs/Web/HTML/Attributes/crossorigin)。可选值为 `anonymous` 和 `use-credentials`。当 `as` 设置为 `"fetch"` 时，此项为必填。
- `referrerPolicy`：字符串。获取资源时发送的 [Referrer 请求头](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/link#referrerpolicy)。可选值为 `no-referrer-when-downgrade`（默认值）、`no-referrer`、`origin`、`origin-when-cross-origin` 和 `unsafe-url`。
- `fetchPriority`：字符串。建议资源获取时的相对优先级。可选值为 `auto`（默认值）、`high` 和 `low`。
- `hrefLang`：字符串。所链接资源使用的语言。
- `integrity`：字符串。资源的加密哈希值，用于[验证其真实性](https://developer.mozilla.org/en-US/docs/Web/Security/Subresource_Integrity)。
- `type`：字符串。所链接资源的 MIME 类型。

**不建议**在 React 中使用的 props：

- `blocking`：字符串。如果设置为 `"render"`，表示通知浏览器在样式表加载完成之前不要渲染页面。React 通过 Suspense 提供更细粒度的控制。

#### 特殊渲染行为 {#special-rendering-behavior}

无论 `<link>` 组件在 React 树中的哪个位置渲染，React 都会将其对应的 DOM 元素放入文档的 `<head>` 中。`<head>` 是 `<link>` 在 DOM 中唯一有效的位置，但允许代表特定页面的组件自行渲染 `<link>`，既方便又保持了组件的可组合性。

以下几种情况例外：

- 如果 `<link>` 具有 `rel="stylesheet"` prop，就必须同时具有 `precedence` prop 才会采用这种特殊行为。这是因为文档中样式表的顺序很重要，React 需要知道该样式表与其他样式表的相对顺序，由你通过 `precedence` prop 指定。如果省略 `precedence`，则没有特殊行为。
- 如果 `<link>` 具有 [`itemProp`](https://developer.mozilla.org/en-US/docs/Web/HTML/Global_attributes/itemprop) prop，则没有特殊行为，因为此时它并非应用于整个文档，而是表示页面特定部分的元数据。
- 如果 `<link>` 具有 `onLoad` 或 `onError` prop，则表示你在自己的 React 组件内手动管理所链接资源的加载。

#### 样式表的特殊行为 {#special-behavior-for-stylesheets}

此外，如果 `<link>` 指向样式表（即 props 中含有 `rel="stylesheet"`），React 会按照以下方式特殊处理它：

- 在样式表加载期间，渲染 `<link>` 的组件会[挂起](/zh-doc-react/reference/react/Suspense/)。
- 如果多个组件渲染指向同一份样式表的链接，React 会去重，只向 DOM 中放入一个链接。若两个链接的 `href` prop 相同，它们就被视为相同。

以下两种情况不会采用这种特殊行为：

- 如果链接没有 `precedence` prop，则没有特殊行为，因为文档中样式表的顺序很重要。React 需要知道这份样式表与其他样式表的相对顺序，而你可以通过 `precedence` prop 指定该顺序。
- 如果提供 `onLoad`、`onError` 或 `disabled` 中的任意 prop，则没有特殊行为，因为这些 props 表示你在组件内手动管理样式表的加载。

这种特殊处理有两个需要注意的地方：

- 链接渲染之后，React 会忽略对 props 的更改。（如果出现这种情况，React 会在开发环境中发出警告。）
- 即使渲染链接的组件已经卸载，React 也可能将链接保留在 DOM 中。

## 用法 {#usage}

### 链接到相关资源 {#linking-to-related-resources}

可以使用图标、规范 URL（canonical URL）或 pingback 等相关资源的链接，为文档添加注释信息。无论在 React 树中的哪个位置渲染，React 都会将这些元数据放入文档的 `<head>` 中。

```js src/App.js active
import ShowRenderedHTML from './ShowRenderedHTML.js';

export default function BlogPage() {
  return (
    <ShowRenderedHTML>
      <link rel="icon" href="favicon.ico" />
      <link rel="pingback" href="http://www.example.com/xmlrpc.php" />
      <h1>My Blog</h1>
      <p>...</p>
    </ShowRenderedHTML>
  );
}
```

:::info[交互示例]
[在官网运行示例](https://react.dev/reference/react-dom/components/link#linking-to-related-resources)
:::

### 链接到样式表 {#linking-to-a-stylesheet}

如果一个组件依赖特定的样式表才能正确显示，可以在该组件内渲染指向该样式表的链接。样式表加载期间，组件会[挂起](/zh-doc-react/reference/react/Suspense/)。必须提供 `precedence` prop，以告诉 React 如何排列该样式表与其他样式表的相对顺序：较高 precedence 的样式表可以覆盖较低 precedence 的样式表。

:::info[注意]
需要使用某份样式表时，调用 [preinit](/zh-doc-react/reference/react-dom/preinit/) 函数可能很有帮助。与单纯渲染 `<link>` 组件相比，调用此函数可能让浏览器更早开始获取样式表，例如通过发送 [HTTP Early Hints 响应](https://developer.mozilla.org/en-US/docs/Web/HTTP/Status/103)。
:::

```js src/App.js active
import ShowRenderedHTML from './ShowRenderedHTML.js';

export default function SiteMapPage() {
  return (
    <ShowRenderedHTML>
      <link rel="stylesheet" href="sitemap.css" precedence="medium" />
      <p>...</p>
    </ShowRenderedHTML>
  );
}
```

:::info[交互示例]
[在官网运行示例](https://react.dev/reference/react-dom/components/link#linking-to-a-stylesheet)
:::

### 控制样式表的优先顺序 {#controlling-stylesheet-precedence}

不同的样式表可能产生冲突，发生冲突时，浏览器采用文档中位置更靠后的样式表。React 允许通过 `precedence` prop 控制样式表的顺序。在此示例中，三个组件各自渲染样式表，具有相同 precedence 值的样式表会在 `<head>` 中被归到一起。

```js src/App.js active
import ShowRenderedHTML from './ShowRenderedHTML.js';

export default function HomePage() {
  return (
    <ShowRenderedHTML>
      <FirstComponent />
      <SecondComponent />
      <ThirdComponent/>
      ...
    </ShowRenderedHTML>
  );
}

function FirstComponent() {
  return <link rel="stylesheet" href="first.css" precedence="first" />;
}

function SecondComponent() {
  return <link rel="stylesheet" href="second.css" precedence="second" />;
}

function ThirdComponent() {
  return <link rel="stylesheet" href="third.css" precedence="first" />;
}

```

:::info[交互示例]
[在官网运行示例](https://react.dev/reference/react-dom/components/link#controlling-stylesheet-precedence)
:::

注意，`precedence` 的值本身是任意的，命名由你决定。React 会推断最先发现的 precedence 值较“低”，之后发现的值较“高”。

### 去重的样式表渲染 {#deduplicated-stylesheet-rendering}

如果从多个组件渲染相同的样式表，React 只会在文档头部放入一个 `<link>`。

```js src/App.js active
import ShowRenderedHTML from './ShowRenderedHTML.js';

export default function HomePage() {
  return (
    <ShowRenderedHTML>
      <Component />
      <Component />
      ...
    </ShowRenderedHTML>
  );
}

function Component() {
  return <link rel="stylesheet" href="styles.css" precedence="medium" />;
}
```

:::info[交互示例]
[在官网运行示例](https://react.dev/reference/react-dom/components/link#deduplicated-stylesheet-rendering)
:::

### 使用链接标注文档中的特定条目 {#annotating-specific-items-within-the-document-with-links}

可以将 `<link>` 组件与 `itemProp` prop 配合使用，通过指向相关资源的链接标注文档中某些特定条目。这种情况下，React *不会*将这些标注放入文档 `<head>`，而是像放置其他 React 组件一样放置它们。

```js
<section itemScope>
  <h3>Annotating specific items</h3>
  <link itemProp="author" href="http://example.com/" />
  <p>...</p>
</section>
```
