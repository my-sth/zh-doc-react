---
title: "调试与故障排查"
slug: "learn/react-compiler/debugging"
original: "https://react.dev/learn/react-compiler/debugging"
sourceHash: "c2c98774b5ee3794126c511b78f6c048651510a02542fb167943f9a4342f8fd8"
---

本指南帮助你识别并修复使用 React Compiler 时出现的问题。了解如何调试编译问题以及解决常见故障。

:::info[你将学到]
* 编译器错误和运行时问题的区别
* 破坏编译的常见模式
* 逐步调试的工作流程
:::

## 理解编译器行为 {#understanding-compiler-behavior}

React Compiler 旨在处理遵循 [React 规则](/zh-doc-react/reference/rules/)的代码。当遇到可能违反这些规则的代码时，它会安全地跳过优化，而不是冒险改变应用的行为。

### 编译器错误与运行时问题 {#compiler-errors-vs-runtime-issues}

**编译器错误**发生在构建时，会导致代码无法编译。这种情况很少见，因为编译器的设计是跳过有问题的代码，而不是直接失败。

**运行时问题**发生在编译后代码的行为不符合预期时。大多数情况下，使用 React Compiler 遇到的问题都是运行时问题。这通常发生在代码以某种难以察觉的方式违反了 React 规则，编译器又未能检测到，从而误编译了本该跳过的组件时。

调试运行时问题时，应重点查找受影响组件中未被 ESLint 规则检测到的 React 规则违规情况。编译器依赖你的代码遵循这些规则。当代码以编译器无法检测的方式违反规则时，就会出现运行时问题。

## 常见的破坏性模式 {#common-breaking-patterns}

React Compiler 可能破坏应用正常运行的主要原因之一，是代码编写时依赖记忆化来保证正确性。这意味着应用必须依赖特定值被记忆化才能正常工作。由于编译器采用的记忆化方式可能与手动方式不同，因此有可能导致意外行为，例如 Effect 过度触发、无限循环或遗漏更新。

出现这种情况的常见场景：

- **依赖引用相等性的 Effect**：Effect 依赖对象或数组在多次渲染间保持相同的引用。
- **需要稳定引用的依赖项数组**：不稳定的依赖项导致 Effect 触发过于频繁，或造成无限循环。
- **基于引用检查的条件逻辑**：代码将引用相等性检查用于缓存或优化。

## 调试工作流程 {#debugging-workflow}

遇到问题时，请按照以下步骤操作：

### 编译器构建错误 {#compiler-build-errors}

如果遇到意外导致构建失败的编译器错误，很可能是编译器存在 bug。请将其报告至 [react/react](https://github.com/react/react/issues) 仓库，并提供：

- 错误信息。
- 触发该错误的代码。
- 使用的 React 和编译器版本。

### 运行时问题 {#runtime-issues}

对于运行时行为问题：

### 1. 暂时禁用编译 {#temporarily-disable-compilation}

使用 `"use no memo"` 来判断并隔离问题是否与编译器有关：

```js
function ProblematicComponent() {
  "use no memo"; // Skip compilation for this component
  // ... rest of component
}
```

如果问题消失，很可能与 React 规则违规有关。

还可以尝试移除有问题组件中的手动记忆化（useMemo、useCallback、memo），验证应用在完全不进行记忆化的情况下能否正常工作。如果移除所有记忆化之后，bug 依然存在，说明有需要修复的 React 规则违规情况。

### 2. 逐步修复问题 {#fix-issues-step-by-step}

1. 确定根本原因（通常是依赖记忆化保证正确性）。
2. 每修复一处就进行测试。
3. 修复完成后移除 `"use no memo"`。
4. 确认该组件在 React DevTools 中显示 ✨ 标记。

## 报告编译器 Bug {#reporting-compiler-bugs}

如果认为发现了编译器 bug：

1. **确认不是违反 React 规则**：使用 ESLint 检查。
2. **创建最小复现**：将问题隔离到一个小型示例中。
3. **在不使用编译器时进行测试**：确认问题只在进行编译后出现。
4. **提交 [issue](https://github.com/react/react/issues/new?template=compiler_bug_report.yml)**，并提供：
   - React 和编译器版本。
   - 最小复现代码。
   - 预期行为与实际行为。
   - 所有相关错误信息。

## 下一步 {#next-steps}

- 复习 [React 规则](/zh-doc-react/reference/rules/)，以预防问题。
- 查看[渐进式采用指南](/zh-doc-react/learn/react-compiler/incremental-adoption/)，了解如何分阶段推广。
