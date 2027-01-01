---
title: "<script>"
slug: "reference/react-dom/components/script"
original: "https://react.dev/reference/react-dom/components/script"
sourceHash: "0308ecbfcfde707d6b18c68cfaa012e359129a736bef2e597bbe5dafeddb4a72"
---

<span id="react-script-title"></span>

[浏览器内置的 `<script>` 组件](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/script)使你能够向文档添加脚本。

```js
<script> alert("hi!") </script>
```

## 参考 {#reference}

### `<script>` {#script}

要向文档添加内联脚本或外部脚本，请渲染[浏览器内置的 `<script>` 组件](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/script)。可以在任何组件中渲染 `<script>`，[在某些情况下](#special-rendering-behavior)，React 会将对应的 DOM 元素移至文档头部，并对相同脚本去重。

```js
<script> alert("hi!") </script>
<script src="script.js" />
```

[查看下方的更多示例。](#usage)

#### Props {#props}

`<script>` 支持所有[通用元素 props](/zh-doc-react/reference/react-dom/components/common/#common-props)。

它应当包含 `children` 或 `src` prop 中的*一项*。

- `children`：字符串。内联脚本的源代码。
- `src`：字符串。外部脚本的 URL。

其他支持的 props：

- `async`：布尔值。允许浏览器将脚本执行延后至文档其余部分得到处理后，这是有利于性能的首选行为。
- `crossOrigin`：字符串。要使用的 [CORS 策略](https://developer.mozilla.org/en-US/docs/Web/HTML/Attributes/crossorigin)。可选值为 `anonymous` 和 `use-credentials`。
- `fetchPriority`：字符串。当浏览器同时获取多个脚本时，允许为脚本指定优先级。可以是 `"high"`、`"low"` 或 `"auto"`（默认值）。
- `integrity`：字符串。脚本的加密哈希值，用于[验证其真实性](https://developer.mozilla.org/en-US/docs/Web/Security/Subresource_Integrity)。
- `noModule`：布尔值。在支持 ES 模块的浏览器中禁用脚本，从而为不支持 ES 模块的浏览器提供回退脚本。
- `nonce`：字符串。当使用严格的内容安全策略时，用于[允许该资源的加密 nonce](https://developer.mozilla.org/en-US/docs/Web/HTML/Global_attributes/nonce)。
- `referrerPolicy`：字符串。指定获取脚本及其导入的模块时的[来源信息策略](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/script#referrerpolicy)。
- `type`：字符串。指定脚本是[经典脚本、ES 模块还是导入映射](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/script/type)。

会禁用 React 对脚本的[特殊处理](#special-rendering-behavior)的 props：

- `onError`：函数。脚本加载失败时调用。
- `onLoad`：函数。脚本加载完成时调用。

**不建议**在 React 中使用的 props：

- `blocking`：字符串。如果设置为 `"render"`，通知浏览器在脚本加载完成之前不要渲染页面。React 通过 Suspense 提供更细粒度的控制。
- `defer`：字符串。阻止浏览器在文档加载完成前执行脚本。与流式服务端渲染的组件不兼容，应改用 `async` prop。

#### 特殊渲染行为 {#special-rendering-behavior}

React 能够将 `<script>` 组件移至文档的 `<head>`，并对相同的脚本去重。

要启用该行为，请提供 `src` 和 `async={true}` props。若脚本的 `src` 相同，React 会将它们去重。`async` prop 必须为 true，才能安全地移动脚本。

这种特殊处理有两个需要注意的地方：

- 脚本渲染之后，React 会忽略对 props 的更改。（如果发生这种情况，React 会在开发环境中发出警告。）
- 即使渲染脚本的组件已经卸载，React 也可能将脚本保留在 DOM 中。（这不会产生影响，因为脚本仅在插入 DOM 时执行一次。）

## 用法 {#usage}

### 渲染外部脚本 {#rendering-an-external-script}

如果一个组件依赖特定脚本才能正确显示，可以在该组件内渲染 `<script>`。

不过，该组件可能在脚本加载完成之前就已经提交。你可以在 `load` 事件触发后（例如通过 `onLoad` prop），开始使用脚本提供的内容。

React 会对具有相同 `src` 的脚本去重，即使多个组件都渲染它们，也只会向 DOM 中插入一个脚本。

```js src/App.js active
import ShowRenderedHTML from './ShowRenderedHTML.js';

function Map({lat, long}) {
  return (
    <>
      <script async src="map-api.js" onLoad={() => console.log('script loaded')} />
      <div id="map" data-lat={lat} data-long={long} />
    </>
  );
}

export default function Page() {
  return (
    <ShowRenderedHTML>
      <Map />
    </ShowRenderedHTML>
  );
}
```

:::info[交互示例]
[在官网运行示例](https://react.dev/reference/react-dom/components/script#rendering-an-external-script)
:::

:::info[注意]
需要使用某个脚本时，调用 [preinit](/zh-doc-react/reference/react-dom/preinit/) 函数可能很有帮助。与单纯渲染 `<script>` 组件相比，调用该函数可能让浏览器更早开始获取脚本，例如通过发送 [HTTP Early Hints 响应](https://developer.mozilla.org/en-US/docs/Web/HTTP/Status/103)。

如果需要设置 `referrerPolicy`，就不要对这个脚本使用 `preinit`。对于同一 URL，更早执行的 `preinit` 调用可能会在未采用 `<script>` 上所设置的策略时就开始获取脚本。
:::

### 渲染内联脚本 {#rendering-an-inline-script}

要包含内联脚本，请渲染 `<script>` 组件，将脚本源代码作为它的 children。内联脚本不会被去重，也不会被移动到文档的 `<head>` 中。

```js src/App.js active
import ShowRenderedHTML from './ShowRenderedHTML.js';

function Tracking() {
  return (
    <script>
      ga('send', 'pageview');
    </script>
  );
}

export default function Page() {
  return (
    <ShowRenderedHTML>
      <h1>My Website</h1>
      <Tracking />
      <p>Welcome</p>
    </ShowRenderedHTML>
  );
}
```

:::info[交互示例]
[在官网运行示例](https://react.dev/reference/react-dom/components/script#rendering-an-inline-script)
:::
