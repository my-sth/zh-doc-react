---
title: "React 规则"
slug: "reference/rules"
original: "https://react.dev/reference/rules"
sourceHash: "cdd22d857d122f46c6513caeb8b81656942afc0272bcfaed465da3b8d319ba38"
---

<span id="react-rules-title"></span>

正如不同的编程语言有各自表达概念的惯用方式，React 也有自己的惯用法，即规则，用来清晰易懂地表达各种模式，并构建高质量的应用。

---

:::info[注意]
如需进一步了解如何用 React 表达 UI，我们推荐阅读[用 React 思考](/zh-doc-react/learn/thinking-in-react/)。
:::

本节介绍编写符合 React 惯用法的代码所需遵循的规则。有了符合 React 惯用法的代码，你就可以构建组织良好、安全且可组合的应用。这些特性让应用更能适应变化，同时也更容易与其他开发者、库和工具协作。

这些规则被称为 **React 规则**。它们是规则，而不仅仅是指导建议：违反这些规则很可能意味着应用中存在缺陷。此外，代码也会偏离惯用法，变得更难理解和推理。

我们强烈推荐同时使用[严格模式（Strict Mode）](/zh-doc-react/reference/react/StrictMode/)与 React 的 [ESLint 插件](https://www.npmjs.com/package/eslint-plugin-react-hooks)，帮助代码库遵循 React 规则。遵守 React 规则，你就能发现和解决这些缺陷，并使应用保持良好的可维护性。

---

## 组件和 Hook 必须是纯函数 {#components-and-hooks-must-be-pure}

[组件和 Hook 的纯净性](/zh-doc-react/reference/rules/components-and-hooks-must-be-pure/)是 React 的一条关键规则。它能让应用的行为可预测、易于调试，还能让 React 自动优化代码。

- [组件必须是幂等的](/zh-doc-react/reference/rules/components-and-hooks-must-be-pure/#components-and-hooks-must-be-idempotent)：假定 React 组件针对相同的输入（props、state 和 context）始终返回相同的输出。
- [副作用必须在渲染之外运行](/zh-doc-react/reference/rules/components-and-hooks-must-be-pure/#side-effects-must-run-outside-of-render)：副作用不应在渲染期间运行，因为为了创造尽可能好的用户体验，React 可能会多次渲染组件。
- [props 和 state 是不可变的](/zh-doc-react/reference/rules/components-and-hooks-must-be-pure/#props-and-state-are-immutable)：相对于单次渲染，组件的 props 和 state 都是不可变的快照，切勿直接修改它们。
- [Hook 的返回值和参数都是不可变的](/zh-doc-react/reference/rules/components-and-hooks-must-be-pure/#return-values-and-arguments-to-hooks-are-immutable)：一旦把值传给 Hook，就不应该再修改这些值。与 JSX 中的 props 一样，传给 Hook 的值随即成为不可变的值。
- [传给 JSX 之后的值是不可变的](/zh-doc-react/reference/rules/components-and-hooks-must-be-pure/#values-are-immutable-after-being-passed-to-jsx)：不要在值已经用于 JSX 之后再修改它们。请将修改提前到创建 JSX 之前。

---

## 由 React 调用组件和 Hook {#react-calls-components-and-hooks}

[React 负责在必要时渲染组件和 Hook，以优化用户体验。](/zh-doc-react/reference/rules/react-calls-components-and-hooks/)它是声明式的：在组件逻辑中告诉 React 要渲染什么，React 会决定如何最好地把它展示给用户。

- [绝不要直接调用组件函数](/zh-doc-react/reference/rules/react-calls-components-and-hooks/#never-call-component-functions-directly)：组件只应在 JSX 中使用，不要像普通函数一样调用它们。
- [绝不要将 Hook 作为普通值传递](/zh-doc-react/reference/rules/react-calls-components-and-hooks/#never-pass-around-hooks-as-regular-values)：Hook 只应在组件内部调用，绝不要将其作为普通值传递。

---

## Hook 规则 {#rules-of-hooks}

Hook 使用 JavaScript 函数定义，但它们代表一种特殊的、可复用的 UI 逻辑，对调用位置有特定限制。使用 Hook 时，需要遵循 [Hook 规则](/zh-doc-react/reference/rules/rules-of-hooks/)。

- [只能在顶层调用 Hook](/zh-doc-react/reference/rules/rules-of-hooks/#only-call-hooks-at-the-top-level)：不要在循环、条件语句或嵌套函数内部调用 Hook。始终在 React 函数的顶层使用 Hook，并置于任何提前返回之前。
- [只能从 React 函数中调用 Hook](/zh-doc-react/reference/rules/rules-of-hooks/#only-call-hooks-from-react-functions)：不要从普通 JavaScript 函数中调用 Hook。
