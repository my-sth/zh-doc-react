---
title: "React 内置组件"
slug: "reference/react/components"
original: "https://react.dev/reference/react/components"
sourceHash: "94c5daa55c672a96163f2abf218f14270f66023970e2057184efc75bca2c8743"
---

React 提供了一些可以直接在 JSX 中使用的内置组件。

---

## 内置组件 {#built-in-components}

- [`<Fragment>`](/zh-doc-react/reference/react/Fragment/)，也可以写成 `<>...</>`，用于将多个 JSX 节点组合在一起。
- [`<Profiler>`](/zh-doc-react/reference/react/Profiler/)，用于以编程方式测量 React 组件树的渲染性能。
- [`<Suspense>`](/zh-doc-react/reference/react/Suspense/)，用于在子组件加载期间展示备用内容（fallback）。
- [`<StrictMode>`](/zh-doc-react/reference/react/StrictMode/)，在开发环境中启用额外的检查，以帮助你尽早发现问题。
- [`<Activity>`](/zh-doc-react/reference/react/Activity/)，用于隐藏及恢复子组件的 UI 和内部状态。
- [`<ViewTransition>`](/zh-doc-react/reference/react/ViewTransition/)，用于借助 Transition 和 Suspense 为组件树添加动画效果。

---

## 自定义组件 {#your-own-components}

你也可以通过 JavaScript 函数[定义自己的组件](/zh-doc-react/learn/your-first-component/)。
