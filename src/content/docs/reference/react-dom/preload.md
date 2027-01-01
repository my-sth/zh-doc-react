---
title: "preload"
slug: "reference/react-dom/preload"
original: "https://react.dev/reference/react-dom/preload"
sourceHash: "547d069549e8649375152935e253631ca318bb580e1fa5c50fb7d8c99ca58efa"
---

<span id="react-preload-title"></span>

:::tip
[基于 React 的框架](/zh-doc-react/learn/creating-a-react-app/)通常会代你处理资源加载，因此你可能不需要自己调用此 API。具体请参阅所使用框架的文档。
:::

`preload` 让你提前获取预计将使用的资源，例如样式表、字体或外部脚本。

```js
preload("https://example.com/font.woff2", {as: "font"});
```

## 参考 {#reference}

### `preload(href, options)` {#preload}

要预加载资源，请调用 `react-dom` 中的 `preload` 函数。

```js
import { preload } from 'react-dom';

function AppRoot() {
  preload("https://example.com/font.woff2", {as: "font"});
  // ...
}

```

[参阅下方更多示例。](#usage)

`preload` 函数向浏览器提供一个提示，表明浏览器应当开始下载指定资源，从而节省时间。

#### 参数 {#parameters}

- `href`：字符串。要下载的资源的 URL。
- `options`：对象，包含以下属性：
  - `as`：字符串，必填。资源类型，[可选值](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/link#as)为 `audio`、`document`、`embed`、`fetch`、`font`、`image`、`object`、`script`、`style`、`track`、`video`、`worker`。
  - `crossOrigin`：字符串。要使用的 [CORS 策略](https://developer.mozilla.org/en-US/docs/Web/HTML/Attributes/crossorigin)，可选值为 `anonymous` 和 `use-credentials`。 当 `as` 为 `"fetch"` 时必填。
  - `referrerPolicy`：字符串。获取资源时发送的 [Referrer 请求头](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/link#referrerpolicy)，可选值为 `no-referrer-when-downgrade`（默认值）、`no-referrer`、`origin`、`origin-when-cross-origin`、`unsafe-url`。
  - `integrity`：字符串。资源的加密哈希值，用于[验证其真实性](https://developer.mozilla.org/en-US/docs/Web/Security/Subresource_Integrity)。
  - `type`：字符串。资源的 MIME 类型。
  - `nonce`：字符串。使用严格内容安全策略（CSP）时，[允许该资源加载的加密 nonce](https://developer.mozilla.org/en-US/docs/Web/HTML/Global_attributes/nonce)。
  - `fetchPriority`：字符串。建议资源获取时的相对优先级，可选值为 `auto`（默认值）、`high` 和 `low`。
  - `imageSrcSet`：字符串。仅与 `as: "image"` 配合使用，指定[图片的候选资源集合](https://developer.mozilla.org/en-US/docs/Learn/HTML/Multimedia_and_embedding/Responsive_images)。
  - `imageSizes`：字符串。仅与 `as: "image"` 配合使用，指定[图片的尺寸](https://developer.mozilla.org/en-US/docs/Learn/HTML/Multimedia_and_embedding/Responsive_images)。

#### 返回值 {#returns}

`preload` 不返回任何值。

#### 注意事项 {#caveats}

- 多次等价的 `preload` 调用与只调用一次的效果相同。根据以下规则判断 `preload` 调用是否等价：
  - 如果两个调用的 `href` 相同，则两者等价，但有以下例外：
  - 如果 `as` 设置为 `image`，当两个调用的 `href`、`imageSrcSet` 和 `imageSizes` 均相同时，两者才等价。
- 在浏览器中，你可以在任何情况下调用 `preload`，例如在渲染组件时、Effect 中或事件处理函数中。
- 在服务端渲染或渲染 Server Components 时，只有在组件渲染过程中或源自组件渲染的异步上下文中调用 `preload` 才会生效。其他调用都会被忽略。

## 用法 {#usage}

### 在渲染时预加载 {#preloading-when-rendering}

如果知道某个组件或其子组件将使用特定资源，请在渲染该组件时调用 `preload`。

**预加载示例**

#### 预加载外部脚本 {#preloading-an-external-script}

```js
import { preload } from 'react-dom';

function AppRoot() {
  preload("https://example.com/script.js", {as: "script"});
  return ...;
}
```

如果希望浏览器立即开始执行脚本（而不是只下载），请改用 [`preinit`](/zh-doc-react/reference/react-dom/preinit/)。如果希望加载 ESM 模块，请使用 [`preloadModule`](/zh-doc-react/reference/react-dom/preloadModule/)。

#### 预加载样式表 {#preloading-a-stylesheet}

```js
import { preload } from 'react-dom';

function AppRoot() {
  preload("https://example.com/style.css", {as: "style"});
  return ...;
}
```

如果希望立即将样式表插入文档（这意味着浏览器将立即开始解析它，而不只是下载），请改用 [`preinit`](/zh-doc-react/reference/react-dom/preinit/)。

#### 预加载字体 {#preloading-a-font}

```js
import { preload } from 'react-dom';

function AppRoot() {
  preload("https://example.com/style.css", {as: "style"});
  preload("https://example.com/font.woff2", {as: "font"});
  return ...;
}
```

如果预加载样式表，最好也预加载该样式表引用的所有字体。这样，浏览器就可以在下载和解析样式表之前，开始下载字体。

#### 预加载图片 {#preloading-an-image}

```js
import { preload } from 'react-dom';

function AppRoot() {
  preload("/banner.png", {
    as: "image",
    imageSrcSet: "/banner512.png 512w, /banner1024.png 1024w",
    imageSizes: "(max-width: 512px) 512px, 1024px",
  });
  return ...;
}
```

预加载图片时，`imageSrcSet` 和 `imageSizes` 选项能帮助浏览器[根据屏幕尺寸获取大小合适的图片](https://developer.mozilla.org/en-US/docs/Learn/HTML/Multimedia_and_embedding/Responsive_images)。

### 在事件处理函数中预加载 {#preloading-in-an-event-handler}

在切换到需要外部资源的页面或状态之前，在事件处理函数中调用 `preload`。与渲染新页面或状态时再调用相比，这能让加载过程更早开始。

```js
import { preload } from 'react-dom';

function CallToAction() {
  const onClick = () => {
    preload("https://example.com/wizardStyles.css", {as: "style"});
    startWizard();
  }
  return (
    <button onClick={onClick}>Start Wizard</button>
  );
}
```
