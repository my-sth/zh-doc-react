---
title: "panicThreshold"
slug: "reference/react-compiler/panicThreshold"
original: "https://react.dev/reference/react-compiler/panicThreshold"
sourceHash: "b284cb43d7d8d6be2dca4d08c8ff1ce6a080f5a612659c998b533290dee60509"
---

<span id="react-panicThreshold-title"></span>

`panicThreshold` 选项控制 React Compiler 如何处理编译期间的错误。

```js
{
  panicThreshold: 'none' // Recommended
}
```

## 参考 {#reference}

### `panicThreshold` {#panicthreshold}

决定编译错误应该导致构建失败，还是跳过优化。

#### 类型 {#type}

```
'none' | 'critical_errors' | 'all_errors'
```

#### 默认值 {#default-value}

`'none'`

#### 选项 {#options}

- **`'none'`**（默认，推荐）：跳过无法编译的组件，继续构建。
- **`'critical_errors'`**：仅在出现严重编译器错误时让构建失败。
- **`'all_errors'`**：任何编译器诊断问题都会导致构建失败。

#### 注意事项 {#caveats}

- 生产构建应始终使用 `'none'`。
- 构建失败会导致应用无法完成构建。
- 使用 `'none'` 时，编译器会自动检测并跳过有问题的代码。
- 更严格的阈值仅适合开发期间的调试。

## 用法 {#usage}

### 生产配置（推荐） {#production-configuration}

对于生产构建，始终使用 `'none'`。这是默认值：

```js
{
  panicThreshold: 'none'
}
```

这样可以确保：

- 构建不会因编译器问题而失败。
- 无法优化的组件仍能正常运行。
- 尽可能多的组件得到优化。
- 生产部署稳定。

### 开发调试 {#development-debugging}

临时使用更严格的阈值来查找问题：

```js
const isDevelopment = process.env.NODE_ENV === 'development';

{
  panicThreshold: isDevelopment ? 'critical_errors' : 'none',
  logger: {
    logEvent(filename, event) {
      if (isDevelopment && event.kind === 'CompileError') {
        // ...
      }
    }
  }
}
```
