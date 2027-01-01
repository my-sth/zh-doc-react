---
title: "指令"
slug: "reference/react-compiler/directives"
original: "https://react.dev/reference/react-compiler/directives"
sourceHash: "e2e9e4ab0b2790b7af969132bee21eb0e82ffed0e5450a9dd9494a3ed58b9bca"
---

<span id="directives"></span>

React Compiler 指令是特殊的字符串字面量，用来控制特定函数是否会被编译。

```js
function MyComponent() {
  "use memo"; // Opt this component into compilation
  return <div>{/* ... */}</div>;
}
```

## 概述 {#overview}

React Compiler 指令可以细粒度地控制编译器优化哪些函数。它们是放在函数体开头或模块顶部的字符串字面量。

### 可用指令 {#available-directives}

- **[`"use memo"`](/zh-doc-react/reference/react-compiler/directives/use-memo/)**：让函数参与编译。
- **[`"use no memo"`](/zh-doc-react/reference/react-compiler/directives/use-no-memo/)**：让函数退出编译。

### 快速对比 {#quick-comparison}

| 指令 | 用途 | 使用时机 |
| --- | --- | --- |
| [`"use memo"`](/zh-doc-react/reference/react-compiler/directives/use-memo/) | 强制编译 | 使用 `annotation` 模式时，或需要覆盖 `infer` 模式的启发式判断时 |
| [`"use no memo"`](/zh-doc-react/reference/react-compiler/directives/use-no-memo/) | 阻止编译 | 调试问题或处理不兼容的代码时 |

## 用法 {#usage}

### 函数级指令 {#function-level}

将指令放在函数开头，以控制该函数的编译行为：

```js
// Opt into compilation
function OptimizedComponent() {
  "use memo";
  return <div>This will be optimized</div>;
}

// Opt out of compilation
function UnoptimizedComponent() {
  "use no memo";
  return <div>This won't be optimized</div>;
}
```

### 模块级指令 {#module-level}

将指令放在文件顶部，使其影响模块中的所有函数：

```js
// At the very top of the file
"use memo";

// All functions in this file will be compiled
function Component1() {
  return <div>Compiled</div>;
}

function Component2() {
  return <div>Also compiled</div>;
}

// Can be overridden at function level
function Component3() {
  "use no memo"; // This overrides the module directive
  return <div>Not compiled</div>;
}
```

### 与编译模式的交互 {#compilation-modes}

指令的行为取决于你的 [`compilationMode`](/zh-doc-react/reference/react-compiler/compilationMode/)：

- **`annotation` 模式**：只有带 `"use memo"` 的函数才会被编译。
- **`infer` 模式**：编译器决定编译哪些函数，指令可以覆盖其判断。
- **`all` 模式**：编译所有函数，`"use no memo"` 可排除特定函数。

## 最佳实践 {#best-practices}

### 谨慎使用指令 {#use-sparingly}

指令是应急手段。优先在项目级别配置编译器：

```js
// ✅ Good - project-wide configuration
{
  plugins: [
    ['babel-plugin-react-compiler', {
      compilationMode: 'infer'
    }]
  ]
}

// ⚠️ Use directives only when needed
function SpecialCase() {
  "use no memo"; // Document why this is needed
  // ...
}
```

### 记录指令的使用原因 {#document-usage}

始终说明为什么使用指令：

```js
// ✅ Good - clear explanation
function DataGrid() {
  "use no memo"; // TODO: Remove after fixing issue with dynamic row heights (JIRA-123)
  // Complex grid implementation
}

// ❌ Bad - no explanation
function Mystery() {
  "use no memo";
  // ...
}
```

### 制定移除计划 {#plan-removal}

退出编译的指令应该只是临时措施：

1. 添加指令并附上 TODO 注释。
2. 创建一个跟踪问题的 issue。
3. 修复根本问题。
4. 移除指令。

```js
function TemporaryWorkaround() {
  "use no memo"; // TODO: Remove after upgrading ThirdPartyLib to v2.0
  return <ThirdPartyComponent />;
}
```

## 常见使用方式 {#common-patterns}

### 渐进式采用 {#gradual-adoption}

在大型代码库中采用 React Compiler 时：

```js
// Start with annotation mode
{
  compilationMode: 'annotation'
}

// Opt in stable components
function StableComponent() {
  "use memo";
  // Well-tested component
}

// Later, switch to infer mode and opt out problematic ones
function ProblematicComponent() {
  "use no memo"; // Fix issues before removing
  // ...
}
```

## 故障排查 {#troubleshooting}

有关指令的具体问题，请参见以下故障排查章节：

- [`"use memo"` 故障排查](/zh-doc-react/reference/react-compiler/directives/use-memo/#troubleshooting)
- [`"use no memo"` 故障排查](/zh-doc-react/reference/react-compiler/directives/use-no-memo/#troubleshooting)

### 常见问题 {#common-issues}

1. **指令被忽略**：检查放置位置（必须位于开头）和拼写。
2. **仍然发生编译**：检查 `ignoreUseNoForget` 设置。
3. **模块级指令无效**：确保它位于所有 import 语句之前。

## 另请参阅 {#see-also}

- [`compilationMode`](/zh-doc-react/reference/react-compiler/compilationMode/)：配置编译器如何选择要优化的代码。
- [配置](/zh-doc-react/reference/react-compiler/configuration/)：完整的编译器配置选项。
- [React Compiler 文档](/zh-doc-react/learn/react-compiler/)：入门指南。
