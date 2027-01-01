---
title: "React API 参考总览"
slug: "reference/react"
original: "https://react.dev/reference/react"
sourceHash: "a5c03297321bfabdb4de8b4a796dc3a53f4d766fd872e1bdeac06cbc66496f7d"
---

本节提供开发 React 应用时会用到的详细参考文档。如果刚接触 React，请先阅读[学习 React](/zh-doc-react/learn/)部分。

React 参考文档按功能划分为以下几个部分。

## React {#react}

React 提供的编程能力：

- [Hook](/zh-doc-react/reference/react/hooks/)：在组件中使用 React 的各项功能。
- [组件](/zh-doc-react/reference/react/components/)：可以在 JSX 中使用的内置组件。
- [API](/zh-doc-react/reference/react/apis/)：用于定义组件的各类 API。
- [指令](/zh-doc-react/reference/rsc/directives/)：向支持 React 服务端组件的打包器提供指示。

## React DOM {#react-dom}

React DOM 提供仅适用于 Web 应用（运行在浏览器 DOM 环境中）的功能。这一部分又分为以下类别：

- [Hook](/zh-doc-react/reference/react-dom/hooks/)：用于浏览器 DOM 环境中 Web 应用的 Hook。
- [组件](/zh-doc-react/reference/react-dom/components/)：React 支持浏览器内置的全部 HTML 和 SVG 组件。
- [API](/zh-doc-react/reference/react-dom/)：`react-dom` 包包含仅供 Web 应用使用的方法。
- [客户端 API](/zh-doc-react/reference/react-dom/client/)：`react-dom/client` API 用于在客户端（浏览器中）渲染 React 组件。
- [服务端 API](/zh-doc-react/reference/react-dom/server/)：`react-dom/server` API 用于在服务器上将 React 组件渲染为 HTML。
- [静态 API](/zh-doc-react/reference/react-dom/static/)：`react-dom/static` API 用于将 React 组件生成为静态 HTML。

## React 编译器 {#react-compiler}

React 编译器是一种构建时优化工具，可以自动对 React 组件及其中的值进行记忆化（memoization）优化：

- [配置](/zh-doc-react/reference/react-compiler/configuration/)：React 编译器的配置选项。
- [指令](/zh-doc-react/reference/react-compiler/directives/)：用于控制编译行为的函数级指令。
- [编译库](/zh-doc-react/reference/react-compiler/compiling-libraries/)：发布预先编译过的库代码的指南。

## React Hooks 的 ESLint 插件 {#eslint-plugin-react-hooks}

[React Hooks 的 ESLint 插件](/zh-doc-react/reference/eslint-plugin-react-hooks/)可帮助落实 React 的规则：

- [Lint 规则](/zh-doc-react/reference/eslint-plugin-react-hooks/)：每条检查规则的详细文档与示例。

## React 规则 {#rules-of-react}

React 有一套惯用写法（或者说规则），帮助你以容易理解的方式组织代码，并构建高质量的应用：

- [组件和 Hook 必须是纯函数](/zh-doc-react/reference/rules/components-and-hooks-must-be-pure/)：纯净性让代码更容易理解和调试，也让 React 能正确地自动优化组件和 Hook。
- [由 React 调用组件和 Hook](/zh-doc-react/reference/rules/react-calls-components-and-hooks/)：React 负责在需要时渲染组件、调用 Hook，以优化用户体验。
- [Hook 规则](/zh-doc-react/reference/rules/rules-of-hooks/)：Hook 使用 JavaScript 函数定义，但代表一种特殊的可复用 UI 逻辑，其调用位置受到限制。

## 旧版 API {#legacy-apis}

- [旧版 API](/zh-doc-react/reference/react/legacy/)：这些 API 仍由 `react` 包导出，但不建议在新代码中使用。
