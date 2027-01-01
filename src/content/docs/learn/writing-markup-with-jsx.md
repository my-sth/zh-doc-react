---
title: "使用 JSX 编写标记"
slug: "learn/writing-markup-with-jsx"
original: "https://react.dev/learn/writing-markup-with-jsx"
sourceHash: "2455eb1693057f6c9a62afe0a9eb3dac947b1c17a0cd1d1a4b92ac94be51ef50"
---

*JSX* 是 JavaScript 的一种语法扩展，允许你在 JavaScript 文件中编写类似 HTML 的标记。虽然还有其他方式编写组件，但大多数 React 开发者偏爱 JSX 的简洁，绝大多数 React 代码库也使用它。

:::tip[你将学到]

- 为什么 React 将标记与渲染逻辑放在一起
- JSX 与 HTML 有何区别
- 如何使用 JSX 展示信息

:::

## JSX：在 JavaScript 中嵌入标记 {#jsx-putting-markup-into-javascript}

Web 建立在 HTML、CSS 和 JavaScript 的基础之上。多年来，Web 开发者用 HTML 描述内容，用 CSS 定义设计，用 JavaScript 编写逻辑，且往往分别存放在不同的文件中！HTML 中标记内容，页面逻辑则放在独立的 JavaScript 中：

<div class="react-diagram-group">

<figure class="react-doc-diagram">
  <img class="react-diagram-light" src="/zh-doc-react/images/writing_jsx_html.png" alt="紫色背景上的 HTML 标记，div 中包含 p 和 form 两个子标签。" loading="lazy" />
  <img class="react-diagram-dark" src="/zh-doc-react/images/writing_jsx_html.dark.png" alt="紫色背景上的 HTML 标记，div 中包含 p 和 form 两个子标签。" loading="lazy" />
  <figcaption>HTML</figcaption>
</figure>

<figure class="react-doc-diagram">
  <img class="react-diagram-light" src="/zh-doc-react/images/writing_jsx_js.png" alt="黄色背景上的三个 JavaScript 处理函数：onSubmit、onLogin 和 onClick。" loading="lazy" />
  <img class="react-diagram-dark" src="/zh-doc-react/images/writing_jsx_js.dark.png" alt="黄色背景上的三个 JavaScript 处理函数：onSubmit、onLogin 和 onClick。" loading="lazy" />
  <figcaption>JavaScript</figcaption>
</figure>

</div>

但随着 Web 的交互能力越来越强，逻辑日益决定内容。JavaScript 开始控制 HTML！正因如此，**在 React 中，渲染逻辑与标记放在同一个地方，也就是组件中。**

<div class="react-diagram-group">

<figure class="react-doc-diagram">
  <img class="react-diagram-light" src="/zh-doc-react/images/writing_jsx_sidebar.png" alt="React 组件 Sidebar 混合了先前示例中的 HTML 和 JavaScript。函数调用以黄色高亮标注的 isLoggedIn，内部紫色部分包含先前的 p 标签和引用下一张图中组件的 Form 标签。" loading="lazy" />
  <img class="react-diagram-dark" src="/zh-doc-react/images/writing_jsx_sidebar.dark.png" alt="React 组件 Sidebar 混合了先前示例中的 HTML 和 JavaScript。函数调用以黄色高亮标注的 isLoggedIn，内部紫色部分包含先前的 p 标签和引用下一张图中组件的 Form 标签。" loading="lazy" />
  <figcaption>Sidebar.js React 组件</figcaption>
</figure>

<figure class="react-doc-diagram">
  <img class="react-diagram-light" src="/zh-doc-react/images/writing_jsx_form.png" alt="React 组件 Form 包含黄色高亮的 onClick 和 onSubmit 两个处理函数，之后为紫色高亮的 HTML，包含 form 元素和其中的 input 元素，各自都有 onClick prop。" loading="lazy" />
  <img class="react-diagram-dark" src="/zh-doc-react/images/writing_jsx_form.dark.png" alt="React 组件 Form 包含黄色高亮的 onClick 和 onSubmit 两个处理函数，之后为紫色高亮的 HTML，包含 form 元素和其中的 input 元素，各自都有 onClick prop。" loading="lazy" />
  <figcaption>Form.js React 组件</figcaption>
</figure>

</div>

将按钮的渲染逻辑与标记放在一起，可以保证每次编辑时两者同步变化。反之，无关的细节（如按钮的标记与侧边栏的标记）彼此隔离，因而可以更安全地独立修改其中任何一方。

每个 React 组件都是一个 JavaScript 函数，其中可以包含要由 React 渲染到浏览器的标记。React 组件使用一种名为 JSX 的语法扩展来表示这些标记。JSX 很像 HTML，不过语法更严格，并能展示动态信息。理解它最好的方式，就是将一些 HTML 标记转换为 JSX。

:::info[提示]

JSX 和 React 是两件不同的事，虽然经常搭配使用，但你*可以* [单独使用它们](https://reactjs.org/blog/2020/09/22/introducing-the-new-jsx-transform.html#whats-a-jsx-transform)。JSX 是语法扩展，而 React 是 JavaScript 库。

:::

## 将 HTML 转换为 JSX {#converting-html-to-jsx}

假设你有一些（完全有效的）HTML：

```html
<h1>Hedy Lamarr's Todos</h1>
<img
  src="https://react.dev/images/docs/scientists/yXOvdOSs.jpg"
  alt="Hedy Lamarr"
  class="photo"
>
<ul>
    <li>Invent new traffic lights
    <li>Rehearse a movie scene
    <li>Improve the spectrum technology
</ul>
```

你想把它放进组件：

```js
export default function TodoList() {
  return (
    // ???
  )
}
```

如果直接原样复制粘贴，它将无法正常运行：

```js
export default function TodoList() {
  return (
    // This doesn't quite work!
    <h1>Hedy Lamarr's Todos</h1>
    <img
      src="https://react.dev/images/docs/scientists/yXOvdOSs.jpg"
      alt="Hedy Lamarr"
      class="photo"
    >
    <ul>
      <li>Invent new traffic lights
      <li>Rehearse a movie scene
      <li>Improve the spectrum technology
    </ul>
  );
}
```

```css
img { height: 90px }
```

:::info[交互示例]
[在 React 官方文档运行或编辑此示例 ↗](https://react.dev/learn/writing-markup-with-jsx#converting-html-to-jsx)
:::

这是因为 JSX 比 HTML 更严格，有一些额外的规则！阅读原文示例中的错误信息，可以找到修复标记的方向，也可以直接遵循下面的指南。

:::info[提示]

大多数情况下，React 在屏幕上显示的错误信息会帮助你定位问题。如果遇到困难，不妨读一读！

:::

## JSX 的规则 {#the-rules-of-jsx}

### 1. 返回单一根元素 {#1-return-a-single-root-element}

要从一个组件返回多个元素，请**使用一个父标签将它们包起来**。

例如，可以使用 `<div>`：

```js {1,11}
<div>
  <h1>Hedy Lamarr's Todos</h1>
  <img
    src="https://react.dev/images/docs/scientists/yXOvdOSs.jpg"
    alt="Hedy Lamarr"
    class="photo"
  >
  <ul>
    ...
  </ul>
</div>
```

如果不想在标记中额外添加 `<div>`，则可以改用 `<>` 和 `</>`：

```js {1,11}
<>
  <h1>Hedy Lamarr's Todos</h1>
  <img
    src="https://react.dev/images/docs/scientists/yXOvdOSs.jpg"
    alt="Hedy Lamarr"
    class="photo"
  >
  <ul>
    ...
  </ul>
</>
```

这个空标签称为 *[Fragment](/zh-doc-react/reference/react/Fragment/)*。Fragment 可以将多个内容组合成一组，而不会在浏览器的 HTML 树中留下额外节点。

#### 为什么多个 JSX 标签需要被包起来？ {#why-do-multiple-jsx-tags-need-to-be-wrapped}

JSX 看起来像 HTML，但底层会被转换为普通 JavaScript 对象。不将两个对象包入数组，就无法从一个函数返回这两个对象。这也解释了为什么不能直接返回两个 JSX 标签，而必须将它们包入另一个标签或 Fragment。

### 2. 闭合所有标签 {#2-close-all-the-tags}

JSX 要求显式闭合标签：`<img>` 这样的自闭合标签必须写成 `<img />`，而 `<li>oranges` 这样的包裹标签必须写成 `<li>oranges</li>`。

下面是海蒂·拉玛（Hedy Lamarr）的图片与列表项被闭合后的写法：

```js {2-6,8-10}
<>
  <img
    src="https://react.dev/images/docs/scientists/yXOvdOSs.jpg"
    alt="Hedy Lamarr"
    class="photo"
   />
  <ul>
    <li>Invent new traffic lights</li>
    <li>Rehearse a movie scene</li>
    <li>Improve the spectrum technology</li>
  </ul>
</>
```

### 3. 将 ~~所有~~ 大部分属性写成 camelCase！ {#3-camelcase-salls-most-of-the-things}

JSX 会转换为 JavaScript，而写在 JSX 中的属性会成为 JavaScript 对象的键。在自己的组件中，你经常需要将这些属性读入变量。但是 JavaScript 的变量名有一些限制，例如不能包含连字符，也不能使用 `class` 等保留字。

因此，在 React 中，许多 HTML 和 SVG 属性用 camelCase（小驼峰命名）表示。例如使用 `strokeWidth`，而不是 `stroke-width`。由于 `class` 是保留字，在 React 中应写成 `className`，其名称源于[对应的 DOM 属性](https://developer.mozilla.org/en-US/docs/Web/API/Element/className)：

```js {4}
<img
  src="https://react.dev/images/docs/scientists/yXOvdOSs.jpg"
  alt="Hedy Lamarr"
  className="photo"
/>
```

可以在 [DOM 组件的 props 列表](/zh-doc-react/reference/react-dom/components/common/)中找到所有这些属性。写错了也别担心，React 会在[浏览器控制台](https://developer.mozilla.org/docs/Tools/Browser_Console)输出一条包含可能修正方式的消息。

:::warning[注意]

出于历史原因，[`aria-*`](https://developer.mozilla.org/docs/Web/Accessibility/ARIA) 和 [`data-*`](https://developer.mozilla.org/docs/Learn/HTML/Howto/Use_data_attributes) 属性仍然使用 HTML 中带连字符的写法。

:::

### 实用建议：使用 JSX 转换器 {#pro-tip-use-a-jsx-converter}

转换已有标记中的所有属性可能很麻烦！推荐使用[转换器](https://transform.tools/html-to-jsx)，将现有 HTML 和 SVG 转换为 JSX。在实践中，转换器非常有用，不过理解内部机制仍然值得，这样你就能自在地手写 JSX。

下面是最终结果：

```js
export default function TodoList() {
  return (
    <>
      <h1>Hedy Lamarr's Todos</h1>
      <img
        src="https://react.dev/images/docs/scientists/yXOvdOSs.jpg"
        alt="Hedy Lamarr"
        className="photo"
      />
      <ul>
        <li>Invent new traffic lights</li>
        <li>Rehearse a movie scene</li>
        <li>Improve the spectrum technology</li>
      </ul>
    </>
  );
}
```

```css
img { height: 90px }
```

:::info[交互示例]
[在 React 官方文档运行或编辑此示例 ↗](https://react.dev/learn/writing-markup-with-jsx#pro-tip-use-a-jsx-converter)
:::

:::tip[小结]

现在你知道了 JSX 为什么存在，以及如何在组件中使用它：

- React 组件将渲染逻辑与标记组合在一起，因为它们相互关联。
- JSX 与 HTML 类似，但有少量区别。需要时可以使用[转换器](https://transform.tools/html-to-jsx)。
- 错误信息经常能引导你找到修复标记的方向。

:::

## 动手练习

#### 将一些 HTML 转换为 JSX {#convert-some-html-to-jsx}

这段 HTML 被粘贴到了组件里，但不是有效的 JSX。请修复它：

```js
export default function Bio() {
  return (
    <div class="intro">
      <h1>Welcome to my website!</h1>
    </div>
    <p class="summary">
      You can find my thoughts here.
      <br><br>
      <b>And <i>pictures</b></i> of scientists!
    </p>
  );
}
```

```css
.intro {
  background-image: linear-gradient(to left, violet, indigo, blue, green, yellow, orange, red);
  background-clip: text;
  color: transparent;
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

.summary {
  padding: 20px;
  border: 10px solid gold;
}
```

:::info[交互示例]
[在 React 官方文档运行或编辑此示例 ↗](https://react.dev/learn/writing-markup-with-jsx#convert-some-html-to-jsx)
:::

你可以自己手动转换，也可以使用转换器！

::::details[解答]

```js
export default function Bio() {
  return (
    <div>
      <div className="intro">
        <h1>Welcome to my website!</h1>
      </div>
      <p className="summary">
        You can find my thoughts here.
        <br /><br />
        <b>And <i>pictures</i></b> of scientists!
      </p>
    </div>
  );
}
```

```css
.intro {
  background-image: linear-gradient(to left, violet, indigo, blue, green, yellow, orange, red);
  background-clip: text;
  color: transparent;
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

.summary {
  padding: 20px;
  border: 10px solid gold;
}
```

:::info[交互示例]
[在 React 官方文档运行或编辑此示例 ↗](https://react.dev/learn/writing-markup-with-jsx#convert-some-html-to-jsx)
:::

::::
