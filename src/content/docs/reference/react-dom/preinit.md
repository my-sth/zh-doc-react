---
title: "preinit"
slug: "reference/react-dom/preinit"
original: "https://react.dev/reference/react-dom/preinit"
sourceHash: "218a3cff99ded9a14c93f2c182164b28ac7d3d05e586ab99a44def7b8bb5dff4"
---

<span id="react-preinit-title"></span>

:::tip
[基于 React 的框架](/zh-doc-react/learn/creating-a-react-app/)通常会代你处理资源加载，因此你可能不需要自己调用此 API。具体请参阅所使用框架的文档。
:::

`preinit` 让你提前获取并执行外部脚本，或获取并应用样式表。

```js
preinit("https://example.com/script.js", {as: "script"});
```

## 参考 {#reference}

### `preinit(href, options)` {#preinit}

要预先初始化脚本或样式表，请调用 `react-dom` 中的 `preinit` 函数。

```js
import { preinit } from 'react-dom';

function AppRoot() {
  preinit("https://example.com/script.js", {as: "script"});
  // ...
}

```

[参阅下方更多示例。](#usage)

`preinit` 函数向浏览器提供一个提示，表明浏览器应当开始下载并执行指定资源，从而节省时间。通过 `preinit` 预先初始化的脚本在下载完成后执行。通过它预先初始化的样式表会插入文档，从而立即生效。

#### 参数 {#parameters}

- `href`：字符串。要下载并执行的资源的 URL。
- `options`：对象，包含以下属性：
  - `as`：字符串，必填。资源类型，可选值为 `script` 和 `style`。
  - `precedence`：字符串。样式表必须指定此项。说明该样式表相对于其他样式表的插入位置。优先级较高的样式表可以覆盖优先级较低的样式表。可选值为 `reset`、`low`、`medium`、`high`。
  - `crossOrigin`：字符串。要使用的 [CORS 策略](https://developer.mozilla.org/en-US/docs/Web/HTML/Attributes/crossorigin)，可选值为 `anonymous` 和 `use-credentials`。
  - `integrity`：字符串。资源的加密哈希值，用于[验证其真实性](https://developer.mozilla.org/en-US/docs/Web/Security/Subresource_Integrity)。
  - `nonce`：字符串。使用严格内容安全策略（CSP）时，[允许该资源加载的加密 nonce](https://developer.mozilla.org/en-US/docs/Web/HTML/Global_attributes/nonce)。
  - `fetchPriority`：字符串。建议资源获取时的相对优先级，可选值为 `auto`（默认值）、`high` 和 `low`。

#### 返回值 {#returns}

`preinit` 不返回任何值。

#### 注意事项 {#caveats}

- 对相同的 `href` 多次调用 `preinit` 与只调用一次的效果相同。
- 在浏览器中，你可以在任何情况下调用 `preinit`，例如在渲染组件时、Effect 中或事件处理函数中。
- 在服务端渲染或渲染 Server Components 时，只有在组件渲染过程中或源自组件渲染的异步上下文中调用 `preinit` 才会生效。其他调用都会被忽略。

## 用法 {#usage}

### 在渲染时预先初始化 {#preiniting-when-rendering}

如果知道某个组件或其子组件将使用特定资源，并且允许资源下载后立即被执行或应用、产生效果，请在渲染该组件时调用 `preinit`。

**预先初始化的示例**

#### 预先初始化外部脚本 {#preiniting-an-external-script}

```js
import { preinit } from 'react-dom';

function AppRoot() {
  preinit("https://example.com/script.js", {as: "script"});
  return ...;
}
```

如果希望浏览器仅下载脚本而不立即执行，请改用 [`preload`](/zh-doc-react/reference/react-dom/preload/)。如果希望加载 ESM 模块，请使用 [`preinitModule`](/zh-doc-react/reference/react-dom/preinitModule/)。

#### 预先初始化样式表 {#preiniting-a-stylesheet}

```js
import { preinit } from 'react-dom';

function AppRoot() {
  preinit("https://example.com/style.css", {as: "style", precedence: "medium"});
  return ...;
}
```

必填的 `precedence` 选项让你可以控制文档内的样式表顺序。优先级较高的样式表可以覆盖优先级较低的样式表。

如果希望只下载样式表而不立即将其插入文档，请改用 [`preload`](/zh-doc-react/reference/react-dom/preload/)。

### 在事件处理函数中预先初始化 {#preiniting-in-an-event-handler}

在切换到需要外部资源的页面或状态之前，在事件处理函数中调用 `preinit`。与渲染新页面或状态时再调用相比，这能让处理过程更早开始。

```js
import { preinit } from 'react-dom';

function CallToAction() {
  const onClick = () => {
    preinit("https://example.com/wizardStyles.css", {as: "style"});
    startWizard();
  }
  return (
    <button onClick={onClick}>Start Wizard</button>
  );
}
```
