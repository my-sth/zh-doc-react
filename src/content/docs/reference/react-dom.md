---
title: "React DOM API"
slug: "reference/react-dom"
original: "https://react.dev/reference/react-dom"
sourceHash: "66b62a766b5df0f68e57bb4884c9bdaea34d282b9dfebe93390a3910f3cd5ffb"
---

`react-dom` 包包含仅 Web 应用（在浏览器 DOM 环境中运行）支持的方法。React Native 不支持这些方法。

## API {#apis}

可以在组件中导入这些 API。通常很少使用：

* [`createPortal`](/zh-doc-react/reference/react-dom/createPortal/) 让你将子组件渲染到 DOM 树中的其他位置。
* [`flushSync`](/zh-doc-react/reference/react-dom/flushSync/) 让你强制 React 立即处理状态更新并同步更新 DOM。
* [`requestFormReset`](/zh-doc-react/reference/react-dom/requestFormReset/) 让你在使用自定义 Action 或 Transition 处理表单提交时请求重置表单。

## 资源预加载 API {#resource-preloading-apis}

一旦知道需要某些资源，就可以利用这些 API 提前加载脚本、样式表、字体等资源，从而让应用更快。例如，在导航到需要这些资源的另一个页面之前进行预加载。

[基于 React 的框架](/zh-doc-react/learn/creating-a-react-app/) 通常会代为处理资源加载，因此你可能无需自行调用这些 API。详情请参阅所用框架的文档。

* [`prefetchDNS`](/zh-doc-react/reference/react-dom/prefetchDNS/) 让你提前查询预计要连接的 DNS 域名的 IP 地址。
* [`preconnect`](/zh-doc-react/reference/react-dom/preconnect/) 让你提前连接预计会请求资源的服务器，即使尚不知道具体需要哪些资源。
* [`preload`](/zh-doc-react/reference/react-dom/preload/) 让你提前获取预计会使用的样式表、字体、图片或外部脚本。
* [`preloadModule`](/zh-doc-react/reference/react-dom/preloadModule/) 让你提前获取预计会使用的 ESM 模块。
* [`preinit`](/zh-doc-react/reference/react-dom/preinit/) 让你获取并执行外部脚本，或获取并插入样式表。
* [`preinitModule`](/zh-doc-react/reference/react-dom/preinitModule/) 让你获取并执行 ESM 模块。

## 服务端渲染 API {#server-rendering-apis}

此 API 控制组件在服务端的渲染方式：

* [`browser`](/zh-doc-react/reference/react-dom/browser/) 让你在服务端渲染期间将组件标记为仅在浏览器中渲染。

## 入口点 {#entry-points}

`react-dom` 包提供了两个额外的入口点：

* [`react-dom/client`](/zh-doc-react/reference/react-dom/client/) 包含在客户端（浏览器中）渲染 React 组件的 API。
* [`react-dom/server`](/zh-doc-react/reference/react-dom/server/) 包含在服务端渲染 React 组件的 API。

## 已移除的 API {#removed-apis}

这些 API 已在 React 19 中移除：

* [`findDOMNode`](https://18.react.dev/reference/react-dom/findDOMNode)：请参阅[替代方案](https://18.react.dev/reference/react-dom/findDOMNode#alternatives)。
* [`hydrate`](https://18.react.dev/reference/react-dom/hydrate)：请改用 [`hydrateRoot`](/zh-doc-react/reference/react-dom/client/hydrateRoot/)。
* [`render`](https://18.react.dev/reference/react-dom/render)：请改用 [`createRoot`](/zh-doc-react/reference/react-dom/client/createRoot/)。
* [`unmountComponentAtNode`](https://18.react.dev/reference/react-dom/unmountComponentAtNode)：请改用 [`root.unmount()`](/zh-doc-react/reference/react-dom/client/createRoot/#root-unmount)。
* [`renderToNodeStream`](https://18.react.dev/reference/react-dom/server/renderToNodeStream)：请改用 [`react-dom/server`](/zh-doc-react/reference/react-dom/server/) 的 API。
* [`renderToStaticNodeStream`](https://18.react.dev/reference/react-dom/server/renderToStaticNodeStream)：请改用 [`react-dom/server`](/zh-doc-react/reference/react-dom/server/) 的 API。
