---
title: "preloadModule"
slug: "reference/react-dom/preloadModule"
original: "https://react.dev/reference/react-dom/preloadModule"
sourceHash: "7c7d7829cd1c1078f61e563c6618de1aa6e9c98c880f610f886e82cdf3884f2a"
---

<span id="react-preloadmodule-title"></span>

:::info[注意]
[基于 React 的框架](/zh-doc-react/learn/creating-a-react-app/)通常会替你处理资源加载，因此你可能无需自行调用此 API。详情请参阅所用框架的文档。
:::

`preloadModule` 允许你提前获取预计会使用的 ESM 模块。

```js
preloadModule("https://example.com/module.js", {as: "script"});
```

## 参考 {#reference}

### preloadModule(href, options) {#preloadmodule}

要预加载 ESM 模块，请调用 `react-dom` 中的 `preloadModule` 函数。

```js
import { preloadModule } from 'react-dom';

function AppRoot() {
  preloadModule("https://example.com/module.js", {as: "script"});
  // ...
}

```

[查看下方的更多示例。](#usage)

`preloadModule` 函数向浏览器提供一个提示：应该开始下载指定模块，从而节省时间。

#### 参数 {#parameters}

- `href`：字符串。要下载的模块的 URL。
- `options`：对象。包含以下属性：
  - `as`：必填字符串。必须为 `'script'`。
  - `crossOrigin`：字符串。要使用的 [CORS 策略](https://developer.mozilla.org/en-US/docs/Web/HTML/Attributes/crossorigin)，可取值为 `anonymous` 和 `use-credentials`。
  - `integrity`：字符串。模块的加密哈希，用于[验证其真实性](https://developer.mozilla.org/en-US/docs/Web/Security/Subresource_Integrity)。
  - `nonce`：字符串。在使用严格的内容安全策略时，用于[允许该模块](https://developer.mozilla.org/en-US/docs/Web/HTML/Global_attributes/nonce)的加密随机数。
  - `fetchPriority`：字符串。建议获取资源时的[相对优先级](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Attributes/fetchpriority)，可取值为 `auto`（默认）、`high` 和 `low`。

#### 返回值 {#returns}

`preloadModule` 不返回任何值。

#### 注意事项 {#caveats}

- 使用相同的 `href` 多次调用 `preloadModule`，与调用一次的效果相同。
- 在浏览器中，可以在任何情况下调用 `preloadModule`，例如渲染组件时、Effect 中、事件处理器中等。
- 在服务端渲染或渲染 Server Components 时，只有在渲染组件期间，或在源于组件渲染的异步上下文中调用 `preloadModule` 才会生效。其他调用都会被忽略。

## 用法 {#usage}

### 渲染时预加载 {#preloading-when-rendering}

如果你知道组件或其子组件将使用特定模块，可以在渲染组件时调用 `preloadModule`。

```js
import { preloadModule } from 'react-dom';

function AppRoot() {
  preloadModule("https://example.com/module.js", {as: "script"});
  return ...;
}
```

如果希望浏览器立即开始执行模块（而不仅仅是下载它），请改用 [`preinitModule`](/zh-doc-react/reference/react-dom/preinitModule/)。如果希望加载一个不是 ESM 模块的脚本，请使用 [`preload`](/zh-doc-react/reference/react-dom/preload/)。

### 在事件处理器中预加载 {#preloading-in-an-event-handler}

在切换到需要该模块的页面或状态之前，可以在事件处理器中调用 `preloadModule`。这样会比在新页面或状态的渲染期间调用它更早启动加载过程。

```js
import { preloadModule } from 'react-dom';

function CallToAction() {
  const onClick = () => {
    preloadModule("https://example.com/module.js", {as: "script"});
    startWizard();
  }
  return (
    <button onClick={onClick}>Start Wizard</button>
  );
}
```
