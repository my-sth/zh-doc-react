---
title: "编写第一个组件"
slug: "learn/your-first-component"
original: "https://react.dev/learn/your-first-component"
sourceHash: "db41c1feac6997ec327ecc5e3e6addcfa5a6b2394f6c478a553ce8f375ffa453"
---

*组件*是 React 的核心概念之一，也是构建用户界面（UI）的基础，所以从组件开始学习 React 再合适不过了！

:::tip[你将学到]

- 什么是组件
- 组件在 React 应用中的作用
- 如何编写第一个 React 组件

:::

## 组件：构建 UI 的基本单元 {#components-ui-building-blocks}

在 Web 上，HTML 提供了 `<h1>` 和 `<li>` 等内置标签，让我们能够创建内容丰富、结构清晰的文档：

```html
<article>
  <h1>My First Component</h1>
  <ol>
    <li>Components: UI Building Blocks</li>
    <li>Defining a Component</li>
    <li>Using a Component</li>
  </ol>
</article>
```

这段标记表示本篇文章 `<article>`、它的标题 `<h1>`，以及以有序列表 `<ol>` 形式展示的（经过简化的）目录。这类标记配合 CSS 提供样式、JavaScript 提供交互能力，是 Web 上每个侧边栏、头像、模态框、下拉菜单等一切 UI 的基础。

React 让你能将标记、CSS 和 JavaScript 组合成自定义「组件」，即**应用中可以复用的 UI 元素**。上文的目录代码可以变成一个 `<TableOfContents />` 组件，让你在每个页面都渲染它。其底层仍然使用 `<article>`、`<h1>` 等相同的 HTML 标签。

和使用 HTML 标签一样，你可以组合、排列、嵌套组件来设计整个页面。例如，你正在阅读的文档页面就是由 React 组件构成的：

```js
<PageLayout>
  <NavigationHeader>
    <SearchBar />
    <Link to="/docs">Docs</Link>
  </NavigationHeader>
  <Sidebar />
  <PageContent>
    <TableOfContents />
    <DocumentationText />
  </PageContent>
</PageLayout>
```

随着项目发展，你会发现很多设计都可以复用已有组件来组合，从而加快开发速度。上面的目录可以通过 `<TableOfContents />` 添加到任何界面！你甚至可以使用 React 开源社区分享的数千个组件来快速启动项目，例如 [Chakra UI](https://chakra-ui.com/) 和 [Material UI](https://material-ui.com/)。

## 定义组件 {#defining-a-component}

传统的网页开发方式是先使用标记组织内容，再添加若干 JavaScript 代码实现交互。当交互只是网页可有可无的点缀时，这种方式很好用。如今，许多网站和所有应用都需要交互能力。React 将交互放在首位，但仍然利用相同的技术：**React 组件就是一个可以嵌入标记的 JavaScript 函数。** 下面就是它的样子（你可以在官方示例中编辑）：

```js
export default function Profile() {
  return (
    <img
      src="https://react.dev/images/docs/scientists/MK3eW3Am.jpg"
      alt="Katherine Johnson"
    />
  )
}
```

```css
img { height: 200px; }
```

:::info[交互示例]
[在 React 官方文档运行或编辑此示例 ↗](https://react.dev/learn/your-first-component#defining-a-component)
:::

下面来看看如何构建一个组件：

### 第一步：导出组件 {#step-1-export-the-component}

`export default` 前缀是[标准 JavaScript 语法](https://developer.mozilla.org/docs/web/javascript/reference/statements/export)，而不是 React 特有的语法。它用于标记文件中的主函数，以便之后从其他文件导入。（[导入与导出组件](/zh-doc-react/learn/importing-and-exporting-components/)会进一步介绍导入！）

### 第二步：定义函数 {#step-2-define-the-function}

通过 `function Profile() { }`，你定义了一个名为 `Profile` 的 JavaScript 函数。

:::warning[注意]

React 组件是普通的 JavaScript 函数，但**名称必须以大写字母开头**，否则无法正常工作！

:::

### 第三步：添加标记 {#step-3-add-markup}

组件返回了带有 `src` 和 `alt` 属性的 `<img />` 标签。`<img />` 的写法类似 HTML，但底层其实是 JavaScript！这种语法称为 [JSX](/zh-doc-react/learn/writing-markup-with-jsx/)，可以在 JavaScript 中嵌入标记。

返回语句可以全部写在同一行，例如这个组件：

```js
return <img src="https://react.dev/images/docs/scientists/MK3eW3As.jpg" alt="Katherine Johnson" />;
```

但如果标记与 `return` 关键字不在同一行，就必须用一对圆括号将它们包起来：

```js
return (
  <div>
    <img src="https://react.dev/images/docs/scientists/MK3eW3As.jpg" alt="Katherine Johnson" />
  </div>
);
```

:::warning[注意]

如果没有圆括号，`return` 之后的各行代码都会[被忽略](https://stackoverflow.com/questions/2846283/what-are-the-rules-for-javascripts-automatic-semicolon-insertion-asi)！

:::

## 使用组件 {#using-a-component}

现在你已经定义了 `Profile` 组件，就可以将它嵌套到其他组件中。例如，导出一个使用多个 `Profile` 组件的 `Gallery` 组件：

```js
function Profile() {
  return (
    <img
      src="https://react.dev/images/docs/scientists/MK3eW3As.jpg"
      alt="Katherine Johnson"
    />
  );
}

export default function Gallery() {
  return (
    <section>
      <h1>Amazing scientists</h1>
      <Profile />
      <Profile />
      <Profile />
    </section>
  );
}
```

```css
img { margin: 0 10px 10px 0; height: 90px; }
```

:::info[交互示例]
[在 React 官方文档运行或编辑此示例 ↗](https://react.dev/learn/your-first-component#using-a-component)
:::

### 浏览器看到的内容 {#what-the-browser-sees}

注意大小写的区别：

- `<section>` 是小写的，因此 React 知道这里指的是一个 HTML 标签。
- `<Profile />` 以大写字母 `P` 开头，因此 React 知道我们要使用名为 `Profile` 的组件。

而 `Profile` 中包含更多 HTML：`<img />`。最终浏览器看到的是：

```html
<section>
  <h1>Amazing scientists</h1>
  <img src="https://react.dev/images/docs/scientists/MK3eW3As.jpg" alt="Katherine Johnson" />
  <img src="https://react.dev/images/docs/scientists/MK3eW3As.jpg" alt="Katherine Johnson" />
  <img src="https://react.dev/images/docs/scientists/MK3eW3As.jpg" alt="Katherine Johnson" />
</section>
```

### 嵌套与组织组件 {#nesting-and-organizing-components}

组件是普通 JavaScript 函数，因此可以将多个组件放在同一个文件中。当组件比较小，或彼此密切相关时，这十分方便。如果文件变得拥挤，随时可以将 `Profile` 移到单独的文件中。接下来你会在[介绍导入的页面](/zh-doc-react/learn/importing-and-exporting-components/)学到如何操作。

因为 `Profile` 组件在 `Gallery` 中被渲染，而且渲染了多次！所以我们可以说 `Gallery` 是一个**父组件**，渲染的每个 `Profile` 都是「子组件」。这正是 React 的魔力之一：组件定义一次，就可以在任意位置使用任意次数。

:::warning[注意]

组件可以渲染其他组件，但**绝不能将组件定义嵌套在另一个组件的定义内部**：

```js {2-5}
export default function Gallery() {
  // 🔴 Never define a component inside another component!
  function Profile() {
    // ...
  }
  // ...
}
```

上面的代码片段[执行非常慢，而且会引发缺陷](/zh-doc-react/learn/preserving-and-resetting-state/#different-components-at-the-same-position-reset-state)。正确做法是将每个组件都定义在顶层：

```js {5-8}
export default function Gallery() {
  // ...
}

// ✅ Declare components at the top level
function Profile() {
  // ...
}
```

当子组件需要来自父组件的数据时，应当[通过 props 传递](/zh-doc-react/learn/passing-props-to-a-component/)，而不是嵌套定义。

:::

#### 一切皆可由组件构成 {#components-all-the-way-down}

React 应用从一个「根」组件开始。通常在创建新项目时就会自动创建这个组件。例如，如果你使用 [CodeSandbox](https://codesandbox.io/)，或者使用 [Next.js](https://nextjs.org/) 框架，根组件就定义在 `pages/index.js` 中。在上述示例中，你一直在导出根组件。

大多数 React 应用从上到下都由组件组成。这意味着你不仅能用组件表示按钮等可复用元素，还能表示侧边栏、列表，乃至完整页面等更大的部分！组件是组织 UI 代码和标记的便捷方式，即使某些组件只会用到一次。

[基于 React 的框架](/zh-doc-react/learn/creating-a-react-app/)更进一步。它们不只是使用空的 HTML 文件，再让 React 通过 JavaScript「接管」页面的管理，还会从你的 React 组件*自动生成 HTML*。这样应用就能在 JavaScript 代码加载前展示部分内容。

不过，很多网站只使用 React [为已有 HTML 页面添加交互](/zh-doc-react/learn/add-react-to-an-existing-project/#using-react-for-a-part-of-your-existing-page)。它们有多个根组件，而不是整个页面只使用一个根组件。你可以按需要决定 React 的使用范围，可多可少。

:::tip[小结]

你已经初步体验了 React！我们来回顾一下关键点：

- React 允许你创建组件，即**应用中可复用的 UI 元素**。
- React 应用中，UI 的每个部分都是组件。
- React 组件是普通的 JavaScript 函数，只是：

  1. 名称总是以大写字母开头。
  2. 返回 JSX 标记。

:::

## 动手练习

#### 导出组件 {#export-the-component}

这个沙盒无法正常运行，因为没有导出根组件：

```js
function Profile() {
  return (
    <img
      src="https://react.dev/images/docs/scientists/lICfvbD.jpg"
      alt="Aklilu Lemma"
    />
  );
}
```

```css
img { height: 181px; }
```

:::info[交互示例]
[在 React 官方文档运行或编辑此示例 ↗](https://react.dev/learn/your-first-component#export-the-component)
:::

在查看解答之前，先尝试自己修复它！

::::details[解答]

像这样在函数定义前添加 `export default`：

```js
export default function Profile() {
  return (
    <img
      src="https://react.dev/images/docs/scientists/lICfvbD.jpg"
      alt="Aklilu Lemma"
    />
  );
}
```

```css
img { height: 181px; }
```

:::info[交互示例]
[在 React 官方文档运行或编辑此示例 ↗](https://react.dev/learn/your-first-component#export-the-component)
:::

你可能想知道为什么只写 `export` 不足以修复这个例子。可以在[导入与导出组件](/zh-doc-react/learn/importing-and-exporting-components/)中了解 `export` 与 `export default` 的区别。

::::

#### 修复返回语句 {#fix-the-return-statement}

这个 `return` 语句有些不对劲。你能修复它吗？

:::details[提示]

修复过程中可能遇到「Unexpected token」错误。此时，检查分号是否放在右圆括号*之后*。在 `return ( )` 内留下分号会引发错误。

:::

```js
export default function Profile() {
  return
    <img src="https://react.dev/images/docs/scientists/jA8hHMpm.jpg" alt="Katsuko Saruhashi" />;
}
```

```css
img { height: 180px; }
```

:::info[交互示例]
[在 React 官方文档运行或编辑此示例 ↗](https://react.dev/learn/your-first-component#fix-the-return-statement)
:::

::::details[解答]

可以将返回语句移动到同一行，从而修复该组件：

```js
export default function Profile() {
  return <img src="https://react.dev/images/docs/scientists/jA8hHMpm.jpg" alt="Katsuko Saruhashi" />;
}
```

```css
img { height: 180px; }
```

:::info[交互示例]
[在 React 官方文档运行或编辑此示例 ↗](https://react.dev/learn/your-first-component#fix-the-return-statement)
:::

或者将返回的 JSX 标记放入一对圆括号中，并让左圆括号紧跟在 `return` 后面：

```js
export default function Profile() {
  return (
    <img
      src="https://react.dev/images/docs/scientists/jA8hHMpm.jpg"
      alt="Katsuko Saruhashi"
    />
  );
}
```

```css
img { height: 180px; }
```

:::info[交互示例]
[在 React 官方文档运行或编辑此示例 ↗](https://react.dev/learn/your-first-component#fix-the-return-statement)
:::

::::

#### 找出错误 {#spot-the-mistake}

`Profile` 组件的声明和使用方式有问题。你能找出错误所在吗？（试着回忆 React 如何区分组件与普通 HTML 标签！）

```js
function profile() {
  return (
    <img
      src="https://react.dev/images/docs/scientists/QIrZWGIs.jpg"
      alt="Alan L. Hart"
    />
  );
}

export default function Gallery() {
  return (
    <section>
      <h1>Amazing scientists</h1>
      <profile />
      <profile />
      <profile />
    </section>
  );
}
```

```css
img { margin: 0 10px 10px 0; height: 90px; }
```

:::info[交互示例]
[在 React 官方文档运行或编辑此示例 ↗](https://react.dev/learn/your-first-component#spot-the-mistake)
:::

::::details[解答]

React 组件名称必须以大写字母开头。

将 `function profile()` 改成 `function Profile()`，再将所有 `<profile />` 改成 `<Profile />`：

```js
function Profile() {
  return (
    <img
      src="https://react.dev/images/docs/scientists/QIrZWGIs.jpg"
      alt="Alan L. Hart"
    />
  );
}

export default function Gallery() {
  return (
    <section>
      <h1>Amazing scientists</h1>
      <Profile />
      <Profile />
      <Profile />
    </section>
  );
}
```

```css
img { margin: 0 10px 10px 0; }
```

:::info[交互示例]
[在 React 官方文档运行或编辑此示例 ↗](https://react.dev/learn/your-first-component#spot-the-mistake)
:::

::::

#### 创建自己的组件 {#your-own-component}

从零开始编写一个组件。你可以为它选择任意有效的名字，让它返回任意标记。如果没有灵感，可以编写一个 `Congratulations` 组件，展示 `<h1>Good job!</h1>`。别忘了导出！

```js
// Write your component below!

```

:::info[交互示例]
[在 React 官方文档运行或编辑此示例 ↗](https://react.dev/learn/your-first-component#your-own-component)
:::

::::details[解答]

```js
export default function Congratulations() {
  return (
    <h1>Good job!</h1>
  );
}
```

:::info[交互示例]
[在 React 官方文档运行或编辑此示例 ↗](https://react.dev/learn/your-first-component#your-own-component)
:::

::::
