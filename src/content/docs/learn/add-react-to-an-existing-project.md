---
title: "在现有项目中引入 React"
slug: "learn/add-react-to-an-existing-project"
original: "https://react.dev/learn/add-react-to-an-existing-project"
sourceHash: "45193ac21517d19f408acf915371ebaa3342d285d31ef85f91c278ee1bcc1c91"
---

如果想为现有项目添加一些交互功能，无须使用 React 重写项目。你可以将 React 添加到现有技术栈，并在任意位置渲染交互式 React 组件。

:::info[注意]
**本地开发需要安装 [Node.js](https://nodejs.org/en/)。** 虽然可以在线或通过简单的 HTML 页面[体验 React](/zh-doc-react/learn/installation/#try-react)，但实际开发中，你想使用的大多数 JavaScript 工具都需要 Node.js。
:::

## 将 React 用于现有网站的整个子路由 {#using-react-for-an-entire-subroute-of-your-existing-website}

假设你已经在 `example.com` 上拥有一个使用其他服务器技术（比如 Rails）构建的 Web 应用，并且希望完全使用 React 实现所有以 `example.com/some-app/` 开头的路由。

推荐如下配置方式：

1. **构建应用中的 React 部分**，使用某个[基于 React 的框架](/zh-doc-react/learn/creating-a-react-app/)。
2. **将 `/some-app` 指定为 *基础路径（base path）***，在框架配置中进行设置（具体方式：[Next.js](https://nextjs.org/docs/app/api-reference/config/next-config-js/basePath)、[Gatsby](https://www.gatsbyjs.com/docs/how-to/previews-deploys-hosting/path-prefix/)）。
3. **配置服务器或反向代理**，让 `/some-app/` 下的所有请求都由 React 应用处理。

这样可确保应用中的 React 部分能够[受益于这些框架内置的最佳实践](/zh-doc-react/learn/build-a-react-app-from-scratch/#consider-using-a-framework)。

许多基于 React 的框架都是全栈框架，允许 React 应用充分利用服务器。不过，即使无法或不希望在服务器上运行 JavaScript，也可以采用同样的方式。此时，在 `/some-app/` 下提供导出的 HTML/CSS/JS 静态文件即可（Next.js 的 [`next export` 输出](https://nextjs.org/docs/advanced-features/static-html-export)，Gatsby 则默认如此）。

## 将 React 用于现有页面的一部分 {#using-react-for-a-part-of-your-existing-page}

假设你已经有一个使用其他技术构建的页面（可以是 Rails 等服务器端技术，也可以是 Backbone 等客户端技术），并希望在该页面的某些位置渲染交互式 React 组件。这是很常见的一种 React 集成方式，事实上，Meta 多年来的大部分 React 使用方式就是如此！

可分为两个步骤：

1. **建立 JavaScript 环境**，使你可以使用 [JSX 语法](/zh-doc-react/learn/writing-markup-with-jsx/)、通过 [`import`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/import) / [`export`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/export) 语法将代码拆分为模块，并使用来自 [npm](https://www.npmjs.com/) 软件包注册表的软件包（例如 React）。
2. **渲染 React 组件**，让它们出现在页面中你希望展示的位置。

具体做法取决于现有页面的配置。下面我们来详细了解。

### 第一步：建立模块化 JavaScript 环境 {#step-1-set-up-a-modular-javascript-environment}

模块化 JavaScript 环境让你能够将 React 组件编写在不同的独立文件中，而不是将所有代码写入单个文件。你还可以使用其他开发者在 [npm](https://www.npmjs.com/) 注册表中发布的众多优秀软件包，包括 React 本身！具体配置方式取决于当前的项目设置：

* **如果应用已拆分为使用 `import` 语句的文件，** 尝试使用已有的配置。检查在 JS 代码中编写 `<div />` 是否会产生语法错误。若产生语法错误，可能需要[使用 Babel 转换 JavaScript 代码](https://babeljs.io/setup)，并启用 [Babel React preset](https://babeljs.io/docs/babel-preset-react) 以支持 JSX。
* **如果应用暂无用于编译 JavaScript 模块的配置，** 使用 [Vite](https://vite.dev/) 建立配置。Vite 社区维护着[与众多后端框架的集成方案](https://github.com/vitejs/awesome-vite#integrations-with-backends)，包括 Rails、Django 和 Laravel。如果你的后端框架未在其中列出，可以[按照此指南](https://vite.dev/guide/backend-integration.html)手动将 Vite 构建与后端集成。

要检查配置是否有效，请在项目目录中运行：

`npm install react react-dom`

然后，在主 JavaScript 文件（可能叫作 `index.js` 或 `main.js`）的顶部添加这些代码：

```html public/index.html hidden
<!DOCTYPE html>
<html>
  <head><title>My app</title></head>
  <body>
    <!-- Your existing page content (in this example, it gets replaced) -->
    <div id="root"></div>
  </body>
</html>
```

```js src/index.js active
import { createRoot } from 'react-dom/client';

// Clear the existing HTML content
document.body.innerHTML = '<div id="app"></div>';

// Render your React component instead
const root = createRoot(document.getElementById('app'));
root.render(<h1>Hello, world</h1>);
```

:::info[交互示例]
[在 React 官方原文章节中运行、编辑验证环境的示例](https://react.dev/learn/add-react-to-an-existing-project#step-1-set-up-a-modular-javascript-environment)。
:::

如果页面的全部内容被 "Hello, world!" 替换，就说明一切都已正常工作！继续阅读。

:::info[注意]
首次将模块化 JavaScript 环境集成进现有项目时，可能会有些望而生畏，但这是值得的！如果遇到困难，可以尝试我们的[社区资源](https://react.dev/community)或 [Vite 聊天社区](https://chat.vite.dev/)。
:::

### 第二步：在页面的任意位置渲染 React 组件 {#step-2-render-react-components-anywhere-on-the-page}

上一步中，你将下面的代码放在了主文件的顶部：

```js
import { createRoot } from 'react-dom/client';

// Clear the existing HTML content
document.body.innerHTML = '<div id="app"></div>';

// Render your React component instead
const root = createRoot(document.getElementById('app'));
root.render(<h1>Hello, world</h1>);
```

当然，你实际上并不希望清除现有的 HTML 内容！

删除这段代码。

你可能希望在 HTML 的特定位置渲染 React 组件。打开 HTML 页面（或生成该页面的服务器模板），为任意标签添加一个唯一的 [`id`](https://developer.mozilla.org/en-US/docs/Web/HTML/Global_attributes/id) 属性，例如：

```html
<!-- ... somewhere in your html ... -->
<nav id="navigation"></nav>
<!-- ... more html ... -->
```

这样就可以使用 [`document.getElementById`](https://developer.mozilla.org/en-US/docs/Web/API/Document/getElementById) 找到这个 HTML 元素，并将它传给 [`createRoot`](/zh-doc-react/reference/react-dom/client/createRoot/)，以便在其中渲染你自己的 React 组件：

```html public/index.html
<!DOCTYPE html>
<html>
  <head><title>My app</title></head>
  <body>
    <p>This paragraph is a part of HTML.</p>
    <nav id="navigation"></nav>
    <p>This paragraph is also a part of HTML.</p>
  </body>
</html>
```

```js src/index.js active
import { createRoot } from 'react-dom/client';

function NavigationBar() {
  // TODO: Actually implement a navigation bar
  return <h1>Hello from React!</h1>;
}

const domNode = document.getElementById('navigation');
const root = createRoot(domNode);
root.render(<NavigationBar />);
```

:::info[交互示例]
[在 React 官方原文章节中运行、编辑局部渲染示例](https://react.dev/learn/add-react-to-an-existing-project#step-2-render-react-components-anywhere-on-the-page)。
:::

请注意，`index.html` 中原有的 HTML 内容得以保留，而你自己的 React 组件 `NavigationBar` 现在出现在 HTML 中的 `<nav id="navigation">` 内部。参阅 [`createRoot` 使用文档](/zh-doc-react/reference/react-dom/client/createRoot/#rendering-a-page-partially-built-with-react)，进一步了解如何在已有 HTML 页面中渲染 React 组件。

在现有项目中采用 React 时，通常从按钮等小型交互组件入手，然后逐步“向上移动”，直至整个页面最终都由 React 构建。如果达到了这个阶段，我们建议随即迁移到[某个 React 框架](/zh-doc-react/learn/creating-a-react-app/)，从而充分发挥 React 的优势。

## 在现有原生移动应用中使用 React Native {#using-react-native-in-an-existing-native-mobile-app}

也可以将 [React Native](https://reactnative.dev/) 逐步集成到现有的原生应用中。如果你已有 Android（Java 或 Kotlin）或 iOS（Objective-C 或 Swift）原生应用，可以[按照此指南](https://reactnative.dev/docs/integration-with-existing-apps)向其中添加一个 React Native 页面。
