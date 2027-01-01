---
title: "use no memo"
slug: "reference/react-compiler/directives/use-no-memo"
original: "https://react.dev/reference/react-compiler/directives/use-no-memo"
sourceHash: "bf0ae93a1cbf43f59404c3cc048f44391c4dc17a522ce8d0bd429dcfb3d02af2"
---

<span id="react-use-no-memo-title"></span>

`"use no memo"` 阻止 React Compiler 优化函数。

## 参考 {#reference}

### `"use no memo"` {#use-no-memo}

将 `"use no memo"` 添加到函数开头，以阻止 React Compiler 对该函数进行优化。

```js {1}
function MyComponent() {
  "use no memo";
  // ...
}
```

当一个函数包含 `"use no memo"` 时，React Compiler 在优化过程中会完全跳过它。这在调试问题或者处理无法与编译器正常协作的代码时，可以作为临时应急手段。

#### 注意事项 {#caveats}

- `"use no memo"` 必须位于函数体的最开头，在所有 import 或其他代码之前（注释可以放在前面）。
- 指令必须使用双引号或单引号，而不是反引号。
- 指令必须与 `"use no memo"` 或其别名 `"use no forget"` 完全匹配。
- 此指令的优先级高于所有编译模式及其他指令。
- 它旨在作为临时调试工具，而非永久解决方案。

### `"use no memo"` 如何退出优化 {#how-use-no-memo-opts-out}

React Compiler 在构建时分析你的代码并应用优化。`"use no memo"` 建立一个明确边界，告诉编译器完全跳过该函数。

此指令优先于其他所有设置：

- `all` 模式：无论全局设置如何，都会跳过该函数。
- `infer` 模式：即使启发式规则会优化该函数，也会跳过。

编译器会像未启用 React Compiler 一样处理这些函数，完全保留它们的原始写法。

### 何时使用 `"use no memo"` {#when-to-use}

应谨慎、临时地使用 `"use no memo"`。常见场景包括：

#### 调试编译器问题 {#debugging-compiler}

当你怀疑问题由编译器引发时，临时禁用优化以隔离问题：

```js
function ProblematicComponent({ data }) {
  "use no memo"; // TODO: Remove after fixing issue #123

  // Rules of React violations that weren't statically detected
  // ...
}
```

#### 集成第三方库 {#third-party}

在集成可能与编译器不兼容的库时：

```js
function ThirdPartyWrapper() {
  "use no memo";

  useThirdPartyHook(); // Has side effects that compiler might optimize incorrectly
  // ...
}
```

## 用法 {#usage}

`"use no memo"` 指令位于函数体开头，阻止 React Compiler 优化该函数：

```js
function MyComponent() {
  "use no memo";
  // Function body
}
```

该指令也可以放在文件顶部，影响模块中的所有函数：

```js
"use no memo";

// All functions in this file will be skipped by the compiler
```

函数级 `"use no memo"` 优先于模块级指令。

## 故障排查 {#troubleshooting}

### 指令未能阻止编译 {#not-preventing}

如果 `"use no memo"` 不起作用：

```js
// ❌ Wrong - directive after code
function Component() {
  const data = getData();
  "use no memo"; // Too late!
}

// ✅ Correct - directive first
function Component() {
  "use no memo";
  const data = getData();
}
```

还应检查：

- 拼写：必须完全匹配 `"use no memo"`。
- 引号：必须用单引号或双引号，而不是反引号。

### 最佳实践 {#best-practices}

**务必记录**禁用优化的原因：

```js
// ✅ Good - clear explanation and tracking
function DataProcessor() {
  "use no memo"; // TODO: Remove after fixing rule of react violation
  // ...
}

// ❌ Bad - no explanation
function Mystery() {
  "use no memo";
  // ...
}
```

### 另请参阅 {#see-also}

- [`"use memo"`](/zh-doc-react/reference/react-compiler/directives/use-memo/)：参与编译。
- [React Compiler](/zh-doc-react/learn/react-compiler/)：入门指南。
