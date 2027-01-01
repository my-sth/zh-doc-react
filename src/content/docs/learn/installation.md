---
title: "安装"
slug: "learn/installation"
original: "https://react.dev/learn/installation"
sourceHash: "31e3c5f1df026b1cfb2f9962d511246bce09c4cbb6bb259a24d6823a806a39b7"
---

React 从一开始就被设计成可以渐进式引入的库。你可以根据需要，只使用 React 的一小部分，也可以充分利用它的全部能力。无论你是想先体验一下 React、为 HTML 页面增添一些交互，还是着手开发一个复杂的 React 应用，本节都将帮助你顺利起步。

## 体验 React {#try-react}

体验 React 无须安装任何东西。试着到原文的沙盒里编辑下面这段代码吧！

```js
function Greeting({ name }) {
  return <h1>Hello, {name}</h1>;
}

export default function App() {
  return <Greeting name="world" />
}
```

:::info[交互示例]
[前往 React 官方文档运行或编辑示例 ↗](https://react.dev/learn/installation#try-react)
:::

在官方文档中，你可以直接编辑沙盒中的代码，也可以点击右上角的「Fork」按钮，在新标签页中打开它。

React 文档的大多数页面都包含这样的沙盒。除此以外，还有许多支持 React 的在线沙盒，例如 [CodeSandbox](https://codesandbox.io/s/new)、[StackBlitz](https://stackblitz.com/fork/react) 和 [CodePen](https://codepen.io/pen?template=QWYVwWN)。

如果想在自己的电脑上尝试 React，可以[下载这个 HTML 页面](https://gist.githubusercontent.com/gaearon/0275b1e1518599bbeafcde4722e79ed1/raw/db72dcbf3384ee1708c4a07d3be79860db04bff0/example.html)，然后分别用编辑器和浏览器打开它！

## 创建 React 应用 {#creating-a-react-app}

如果准备开发一个全新的 React 应用，可以使用推荐的框架来[创建 React 应用](/zh-doc-react/learn/creating-a-react-app/)。

## 从零构建 React 应用 {#build-a-react-app-from-scratch}

如果使用框架不适合你的项目，或者你更愿意构建自己的框架，又或者只是想学习 React 应用的基础知识，那么可以[从零构建 React 应用](/zh-doc-react/learn/build-a-react-app-from-scratch/)。

## 在现有项目中引入 React {#add-react-to-an-existing-project}

如果你想在已有应用或网站中尝试使用 React，可以[在现有项目中引入 React](/zh-doc-react/learn/add-react-to-an-existing-project/)。

:::tip
#### 应该使用 Create React App 吗？ {#should-i-use-create-react-app}

不应该。Create React App 已被弃用。如需了解详情，请参阅[告别 Create React App](https://react.dev/blog/2025/02/14/sunsetting-create-react-app)。
:::

## 下一步 {#next-steps}

阅读[快速上手](/zh-doc-react/learn/)指南，了解日常开发中最常遇到的 React 核心概念。
