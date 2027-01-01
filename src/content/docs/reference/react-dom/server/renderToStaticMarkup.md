---
title: "renderToStaticMarkup"
slug: "reference/react-dom/server/renderToStaticMarkup"
original: "https://react.dev/reference/react-dom/server/renderToStaticMarkup"
sourceHash: "f263ae43dc23f81ccee5f44b6ac0f2ccae01c292ff2c68ad2c6c84d6fe8b3b5a"
---

<span id="react-rendertostaticmarkup-title"></span>

`renderToStaticMarkup` 将不可交互的 React 树渲染为 HTML 字符串。

```js
const html = renderToStaticMarkup(reactNode, options?)
```

## 参考 {#reference}

### renderToStaticMarkup(reactNode, options?) {#rendertostaticmarkup}

在服务端调用 `renderToStaticMarkup`，将应用渲染为 HTML。

```js
import { renderToStaticMarkup } from 'react-dom/server';

const html = renderToStaticMarkup(<Page />);
```

它会生成 React 组件的不可交互 HTML 输出。

[查看下方更多示例。](#usage)

#### 参数 {#parameters}

- `reactNode`：要渲染为 HTML 的 React 节点。例如 `<Page />` 这样的 JSX 节点。
- **可选** `options`：服务端渲染的配置对象。
  - **可选** `identifierPrefix`：React 为 [`useId`](/zh-doc-react/reference/react/useId/) 生成的 ID 使用的字符串前缀。同一页面使用多个根节点时，可用它避免冲突。

#### 返回值 {#returns}

HTML 字符串。

#### 注意事项 {#caveats}

- `renderToStaticMarkup` 的输出无法进行 hydration（激活）。
- `renderToStaticMarkup` 对 Suspense 的支持有限。如果组件挂起，`renderToStaticMarkup` 会立即将其后备内容作为 HTML 发送。
- `renderToStaticMarkup` 可以在浏览器中运行，但不建议在客户端代码中使用。如果需要在浏览器中将组件渲染为 HTML，请[将其渲染到 DOM 节点中，再获取 HTML](/zh-doc-react/reference/react-dom/server/renderToString/#removing-rendertostring-from-the-client-code)。

## 用法 {#usage}

### 将不可交互的 React 树渲染为 HTML 字符串 {#rendering-a-non-interactive-react-tree-as-html-to-a-string}

调用 `renderToStaticMarkup`，将应用渲染为 HTML 字符串，这样就可以通过服务端响应发送它：

```js {5-6}
import { renderToStaticMarkup } from 'react-dom/server';

// The route handler syntax depends on your backend framework
app.use('/', (request, response) => {
  const html = renderToStaticMarkup(<Page />);
  response.send(html);
});
```

这将生成 React 组件初始的不可交互 HTML 输出。

:::danger[陷阱]

该方法渲染的是**无法进行 hydration 的不可交互 HTML**。如果希望将 React 用作简单的静态页面生成器，或渲染电子邮件等完全静态的内容，这个方法非常有用。

交互式应用应在服务端使用 [`renderToString`](/zh-doc-react/reference/react-dom/server/renderToString/)，在客户端使用 [`hydrateRoot`](/zh-doc-react/reference/react-dom/client/hydrateRoot/)。

:::
