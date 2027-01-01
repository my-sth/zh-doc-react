---
title: "eslint-plugin-react-hooks"
slug: "reference/eslint-plugin-react-hooks"
original: "https://react.dev/reference/eslint-plugin-react-hooks"
sourceHash: "b8317f14b424fbd4dcc166b470d1b23663ebf5213f9bfe2356fbdaf02640fc56"
---

<span id="eslint-plugin-react-hooks"></span>

`eslint-plugin-react-hooks` 提供用于强制遵守 [React 规则](/zh-doc-react/reference/rules/) 的 ESLint 规则。

此插件可以帮助你在构建时发现违反 React 规则的代码，确保组件和 Hook 遵循正确性与性能方面的 React 规则。这些 lint 规则既涵盖 React 基础模式（exhaustive-deps 和 rules-of-hooks），也涵盖 React Compiler 标记出的问题。即使应用尚未采用编译器，也能通过此 ESLint 插件自动获取 React Compiler 的诊断信息。

:::info[注意]
编译器报告诊断时，表示它通过静态分析发现了不受支持的模式，或者违反了 React 规则的模式。一旦检测到这种情况，它便会**自动**跳过这些组件和 Hook，同时继续编译应用的其余部分。这保证了安全优化具有尽可能大的覆盖范围，并且不会破坏应用。

这对于 lint 检查的意义在于：你不需要立即修复所有违规问题。可以按照自己的节奏处理它们，逐步增加得到优化的组件数量。
:::

## 推荐规则 {#recommended}

以下规则包含在 `eslint-plugin-react-hooks` 的 `recommended` 预设中：

* [`exhaustive-deps`](/zh-doc-react/reference/eslint-plugin-react-hooks/lints/exhaustive-deps/)：验证 React Hook 的依赖项数组是否包含所有必要的依赖项。
* [`rules-of-hooks`](/zh-doc-react/reference/eslint-plugin-react-hooks/lints/rules-of-hooks/)：验证组件和 Hook 是否遵循 Hook 规则。
* [`component-hook-factories`](/zh-doc-react/reference/eslint-plugin-react-hooks/lints/component-hook-factories/)：检查定义嵌套组件或 Hook 的高阶函数。
* [`config`](/zh-doc-react/reference/eslint-plugin-react-hooks/lints/config/)：验证编译器的配置选项。
* [`error-boundaries`](/zh-doc-react/reference/eslint-plugin-react-hooks/lints/error-boundaries/)：验证是否使用错误边界（Error Boundary）而非 try/catch 来处理子组件错误。
* [`gating`](/zh-doc-react/reference/eslint-plugin-react-hooks/lints/gating/)：验证门控模式的配置。
* [`globals`](/zh-doc-react/reference/eslint-plugin-react-hooks/lints/globals/)：防止在渲染期间对全局变量赋值或修改其值。
* [`immutability`](/zh-doc-react/reference/eslint-plugin-react-hooks/lints/immutability/)：防止修改 props、state 和其他不可变值。
* [`incompatible-library`](/zh-doc-react/reference/eslint-plugin-react-hooks/lints/incompatible-library/)：防止使用与记忆化（memoization）不兼容的库。
* [`preserve-manual-memoization`](/zh-doc-react/reference/eslint-plugin-react-hooks/lints/preserve-manual-memoization/)：验证编译器是否保留已有的手动记忆化。
* [`purity`](/zh-doc-react/reference/eslint-plugin-react-hooks/lints/purity/)：通过检查已知非纯函数，验证组件和 Hook 的纯度。
* [`refs`](/zh-doc-react/reference/eslint-plugin-react-hooks/lints/refs/)：验证 ref 的正确用法，不在渲染期间读写 ref。
* [`set-state-in-effect`](/zh-doc-react/reference/eslint-plugin-react-hooks/lints/set-state-in-effect/)：防止在 Effect 中同步调用 setState。
* [`set-state-in-render`](/zh-doc-react/reference/eslint-plugin-react-hooks/lints/set-state-in-render/)：防止在渲染期间无条件地设置 state。
* [`static-components`](/zh-doc-react/reference/eslint-plugin-react-hooks/lints/static-components/)：验证组件是否为静态定义，而不是每次渲染时重新创建。
* [`unsupported-syntax`](/zh-doc-react/reference/eslint-plugin-react-hooks/lints/unsupported-syntax/)：检查 React Compiler 不支持的语法。
* [`use-memo`](/zh-doc-react/reference/eslint-plugin-react-hooks/lints/use-memo/)：检查没有返回值的 `useMemo` Hook 用法。
