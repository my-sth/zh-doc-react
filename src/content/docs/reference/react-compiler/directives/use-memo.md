---
title: "use memo"
slug: "reference/react-compiler/directives/use-memo"
original: "https://react.dev/reference/react-compiler/directives/use-memo"
sourceHash: "7564e18194edea1477b52bebef8c7196d81ceed5a138531fd2f133b9f44d1113"
---

<span id="react-use-memo-title"></span>

`"use memo"` 标记需要由 React Compiler 优化的函数。

:::info[注意]
在大多数情况下，你不需要 `"use memo"`。它主要用于 `annotation` 模式，因为此模式要求你显式标记需要优化的函数。在 `infer` 模式中，编译器会根据命名模式（组件使用 PascalCase，Hook 使用 `use` 前缀）自动检测组件和 Hook。如果 `infer` 模式下某个组件或 Hook 未被编译，应修正其命名约定，而不是使用 `"use memo"` 强制编译。
:::

## 参考 {#reference}

### `"use memo"` {#use-memo}

将 `"use memo"` 加到函数开头，即可将该函数标记为需要由 React Compiler 优化。

```js {1}
function MyComponent() {
  "use memo";
  // ...
}
```

当函数包含 `"use memo"` 时，React Compiler 会在构建时分析并优化该函数。编译器会自动对值和组件进行记忆化（memoization），以避免不必要的重新计算和重新渲染。

#### 注意事项 {#caveats}

- `"use memo"` 必须位于函数体的最开头，在所有 import 或其他代码之前（注释可以放在前面）。
- 指令必须使用双引号或单引号，而不是反引号。
- 指令必须与 `"use memo"` 完全匹配。
- 函数中只有第一条指令会被处理，其余指令会被忽略。
- 指令的效果取决于 [`compilationMode`](/zh-doc-react/reference/react-compiler/compilationMode/) 设置。

### `"use memo"` 如何标记待优化函数 {#how-use-memo-marks}

在使用 React Compiler 的 React 应用中，函数会在构建时被分析，以确定能否进行优化。默认情况下，编译器自动推断哪些组件需要记忆化；但如果设置了 [`compilationMode`](/zh-doc-react/reference/react-compiler/compilationMode/)，则具体行为取决于该设置。

`"use memo"` 显式标记需要优化的函数，从而覆盖默认行为：

- `annotation` 模式：仅优化具有 `"use memo"` 的函数。
- `infer` 模式：编译器采用启发式规则，不过 `"use memo"` 会强制优化。
- `all` 模式：默认优化所有函数，因此 `"use memo"` 是多余的。

这条指令会在代码库中建立优化代码与未优化代码之间的明确边界，让你能够细粒度地控制编译过程。

### 何时使用 `"use memo"` {#when-to-use}

以下情况可以考虑使用 `"use memo"`：

#### 使用 annotation 模式 {#annotation-mode-use}

在 `compilationMode: 'annotation'` 下，任何需要优化的函数都必须带有该指令：

```js
// ✅ This component will be optimized
function OptimizedList() {
  "use memo";
  // ...
}

// ❌ This component won't be optimized
function SimpleWrapper() {
  // ...
}
```

#### 渐进式采用 React Compiler {#gradual-adoption}

从 `annotation` 模式开始，有选择地优化稳定的组件：

```js
// Start by optimizing leaf components
function Button({ onClick, children }) {
  "use memo";
  // ...
}

// Gradually move up the tree as you verify behavior
function ButtonGroup({ buttons }) {
  "use memo";
  // ...
}
```

## 用法 {#usage}

### 配合不同编译模式使用 {#compilation-modes}

`"use memo"` 的行为随编译器配置变化：

```js
// babel.config.js
module.exports = {
  plugins: [
    ['babel-plugin-react-compiler', {
      compilationMode: 'annotation' // or 'infer' or 'all'
    }]
  ]
};
```

#### Annotation 模式 {#annotation-mode-example}

```js
// ✅ Optimized with "use memo"
function ProductCard({ product }) {
  "use memo";
  // ...
}

// ❌ Not optimized (no directive)
function ProductList({ products }) {
  // ...
}
```

#### Infer 模式（默认） {#infer-mode-example}

```js
// Automatically memoized because this is named like a Component
function ComplexDashboard({ data }) {
  // ...
}

// Skipped: Is not named like a Component
function simpleDisplay({ text }) {
  // ...
}
```

在 `infer` 模式中，编译器会根据命名模式（组件使用 PascalCase，Hook 使用 `use` 前缀）自动检测组件和 Hook。如果 `infer` 模式下某个组件或 Hook 未被编译，应修正其命名约定，而不是用 `"use memo"` 强制编译。

## 故障排查 {#troubleshooting}

### 验证优化 {#verifying-optimization}

要确认组件是否已优化：

1. 检查构建中的编译产物。
2. 使用 React DevTools 查看是否有 Memo ✨ 标记。

### 另请参阅 {#see-also}

- [`"use no memo"`](/zh-doc-react/reference/react-compiler/directives/use-no-memo/)：退出编译。
- [`compilationMode`](/zh-doc-react/reference/react-compiler/compilationMode/)：配置编译行为。
- [React Compiler](/zh-doc-react/learn/react-compiler/)：入门指南。
