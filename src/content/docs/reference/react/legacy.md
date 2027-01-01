---
title: "旧版 React API"
slug: "reference/react/legacy"
original: "https://react.dev/reference/react/legacy"
sourceHash: "9f5218f122987f6a954d2c81f8aab47a67f53583e5fe02db6b5dc924077f9afd"
---

<span id="react-legacy-api-title"></span>

这些 API 从 `react` 包中导出，但不推荐在新编写的代码中使用。请参阅链接中的各个 API 页面，了解建议采用的替代方式。

---

## 旧版 API {#legacy-apis}

- [`Children`](/zh-doc-react/reference/react/Children/) 让你操作和转换作为 `children` prop 接收的 JSX。[查看替代方案。](/zh-doc-react/reference/react/Children/#alternatives)
- [`cloneElement`](/zh-doc-react/reference/react/cloneElement/) 让你以另一个元素为起点创建 React 元素。[查看替代方案。](/zh-doc-react/reference/react/cloneElement/#alternatives)
- [`Component`](/zh-doc-react/reference/react/Component/) 让你将 React 组件定义为 JavaScript 类。[查看替代方案。](/zh-doc-react/reference/react/Component/#alternatives)
- [`createElement`](/zh-doc-react/reference/react/createElement/) 让你创建 React 元素。通常，可以改用 JSX。
- [`createRef`](/zh-doc-react/reference/react/createRef/) 创建一个可以保存任意值的 ref 对象。[查看替代方案。](/zh-doc-react/reference/react/createRef/#alternatives)
- [`forwardRef`](/zh-doc-react/reference/react/forwardRef/) 让组件通过 [ref](/zh-doc-react/learn/manipulating-the-dom-with-refs/) 向父组件暴露 DOM 节点。
- [`isValidElement`](/zh-doc-react/reference/react/isValidElement/) 检查某个值是否是 React 元素。通常与 [`cloneElement`](/zh-doc-react/reference/react/cloneElement/) 一起使用。
- [`PureComponent`](/zh-doc-react/reference/react/PureComponent/) 类似于 [`Component`](/zh-doc-react/reference/react/Component/)，但当 props 相同时，会跳过重新渲染。[查看替代方案。](/zh-doc-react/reference/react/PureComponent/#alternatives)

---

## 已移除的 API {#removed-apis}

React 19 移除了以下 API：

- [`createFactory`](https://18.react.dev/reference/react/createFactory)：改用 JSX。
- 类组件：[`static contextTypes`](https://18.react.dev/reference/react/Component#static-contexttypes)：改用 [`static contextType`](/zh-doc-react/reference/react/Component/#static-contexttype)。
- 类组件：[`static childContextTypes`](https://18.react.dev/reference/react/Component#static-childcontexttypes)：改用 [`static contextType`](/zh-doc-react/reference/react/Component/#static-contexttype)。
- 类组件：[`static getChildContext`](https://18.react.dev/reference/react/Component#getchildcontext)：改用 [`Context`](/zh-doc-react/reference/react/createContext/#provider)。
- 类组件：[`static propTypes`](https://18.react.dev/reference/react/Component#static-proptypes)：改用 [TypeScript](https://www.typescriptlang.org/) 等类型系统。
- 类组件：[`this.refs`](https://18.react.dev/reference/react/Component#refs)：改用 [`createRef`](/zh-doc-react/reference/react/createRef/)。
