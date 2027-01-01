---
title: "preinitModule"
slug: "reference/react-dom/preinitModule"
original: "https://react.dev/reference/react-dom/preinitModule"
sourceHash: "ed0f744134b3f2db017f3124adbb0859c57b8e0b0ea715fb316990e3d3404e0c"
---

<span id="react-preinitmodule-title"></span>

:::tip
[基于 React 的框架](/zh-doc-react/learn/creating-a-react-app/)通常会代你处理资源加载，因此你可能不需要自己调用此 API。具体请参阅所使用框架的文档。
:::

`preinitModule` 让你提前获取并执行 ESM 模块。

```js
preinitModule("https://example.com/module.js", {as: "script"});
```

## 参考 {#reference}

### `preinitModule(href, options)` {#preinitmodule}

要预先初始化 ESM 模块，请调用 `react-dom` 中的 `preinitModule` 函数。

```js
import { preinitModule } from 'react-dom';

function AppRoot() {
  preinitModule("https://example.com/module.js", {as: "script"});
  // ...
}

```

[参阅下方更多示例。](#usage)

`preinitModule` 函数向浏览器提供一个提示，表明浏览器应当开始下载并执行指定模块，从而节省时间。通过 `preinitModule` 预先初始化的模块会在下载完成后执行。

#### 参数 {#parameters}

- `href`：字符串。要下载并执行的模块的 URL。
- `options`：对象，包含以下属性：
  - `as`：字符串，必填。必须为 `'script'`。
  - `crossOrigin`：字符串。要使用的 [CORS 策略](https://developer.mozilla.org/en-US/docs/Web/HTML/Attributes/crossorigin)，可选值为 `anonymous` 和 `use-credentials`。
  - `integrity`：字符串。模块的加密哈希值，用于[验证其真实性](https://developer.mozilla.org/en-US/docs/Web/Security/Subresource_Integrity)。
  - `nonce`：字符串。使用严格内容安全策略时，[允许该模块加载的加密 nonce](https://developer.mozilla.org/en-US/docs/Web/HTML/Global_attributes/nonce)。
  - `fetchPriority`：字符串。建议获取资源时的[相对优先级](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Attributes/fetchpriority)，可选值为 `auto`（默认值）、`high` 和 `low`。

#### 返回值 {#returns}

`preinitModule` 不返回任何值。

#### 注意事项 {#caveats}

- 对相同的 `href` 多次调用 `preinitModule` 与只调用一次的效果相同。
- 在浏览器中，你可以在任何情况下调用 `preinitModule`，例如在渲染组件时、Effect 中或事件处理函数中。
- 在服务端渲染或渲染 Server Components 时，只有在组件渲染过程中或源自组件渲染的异步上下文中调用 `preinitModule` 才会生效。其他调用都会被忽略。

## 用法 {#usage}

### 在渲染时预加载 {#preloading-when-rendering}

如果知道某个组件或其子组件将使用特定模块，并且允许模块下载后立即执行并生效，请在渲染该组件时调用 `preinitModule`。

```js
import { preinitModule } from 'react-dom';

function AppRoot() {
  preinitModule("https://example.com/module.js", {as: "script"});
  return ...;
}
```

如果希望浏览器只下载模块而不立即执行，请改用 [`preloadModule`](/zh-doc-react/reference/react-dom/preloadModule/)。如果希望预先初始化非 ESM 脚本，请使用 [`preinit`](/zh-doc-react/reference/react-dom/preinit/)。

### 在事件处理函数中预加载 {#preloading-in-an-event-handler}

在切换到需要该模块的页面或状态之前，在事件处理函数中调用 `preinitModule`。与渲染新页面或状态时再调用相比，这能让处理过程更早开始。

```js
import { preinitModule } from 'react-dom';

function CallToAction() {
  const onClick = () => {
    preinitModule("https://example.com/module.js", {as: "script"});
    startWizard();
  }
  return (
    <button onClick={onClick}>Start Wizard</button>
  );
}
```
