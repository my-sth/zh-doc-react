---
title: "客户端 React DOM API"
slug: "reference/react-dom/client"
original: "https://react.dev/reference/react-dom/client"
sourceHash: "dfd807c0048c2adf9f24cf7e268b9288c7b3dac067f2312a80187ed8192bebd2"
---

`react-dom/client` API 允许你在客户端（浏览器中）渲染 React 组件。这些 API 通常在应用的最顶层使用，用来初始化 React 树。[框架](/zh-doc-react/learn/creating-a-react-app/#full-stack-frameworks)可能会替你调用它们。绝大多数组件无需导入或使用这些 API。

## 客户端 API {#client-apis}

- [`createRoot`](/zh-doc-react/reference/react-dom/client/createRoot/) 允许你创建一个 root，在浏览器 DOM 节点中显示 React 组件。
- [`hydrateRoot`](/zh-doc-react/reference/react-dom/client/hydrateRoot/) 允许你在浏览器 DOM 节点中显示 React 组件，该节点的 HTML 内容此前已由 [`react-dom/server`](/zh-doc-react/reference/react-dom/server/) 生成。

## 浏览器支持 {#browser-support}

React 支持所有流行浏览器，包括 Internet Explorer 9 及以上版本。对于 IE 9 和 IE 10 等较旧的浏览器，需要一些 polyfill。
