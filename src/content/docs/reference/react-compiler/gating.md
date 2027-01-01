---
title: "gating"
slug: "reference/react-compiler/gating"
original: "https://react.dev/reference/react-compiler/gating"
sourceHash: "03af419202dc11f7f81fa7b60faea718d56c2824651f7c4c30a7f57b4ff441a8"
---

<span id="react-gating-title"></span>

`gating` 选项启用条件编译，让你控制在运行时何时使用优化后的代码。

```js
{
  gating: {
    source: 'my-feature-flags',
    importSpecifierName: 'shouldUseCompiler'
  }
}
```

## 参考 {#reference}

### `gating` {#gating}

为已编译的函数配置运行时功能开关。

#### 类型 {#type}

```
{
  source: string;
  importSpecifierName: string;
} | null
```

#### 默认值 {#default-value}

`null`

#### 属性 {#properties}

- **`source`**：导入功能开关的模块路径。
- **`importSpecifierName`**：需要导入的导出函数名称。

#### 注意事项 {#caveats}

- 开关函数必须返回布尔值。
- 同时保留编译版本与原始版本会增加打包体积。
- 每个包含已编译函数的文件都会添加该导入语句。

## 用法 {#usage}

### 基本功能开关配置 {#basic-setup}

1. 创建功能开关模块：

```js
// src/utils/feature-flags.js
export function shouldUseCompiler() {
  // your logic here
  return getFeatureFlag('react-compiler-enabled');
}
```

2. 配置编译器：

```js
{
  gating: {
    source: './src/utils/feature-flags',
    importSpecifierName: 'shouldUseCompiler'
  }
}
```

3. 编译器生成受功能开关控制的代码：

```js
// Input
function Button(props) {
  return <button>{props.label}</button>;
}

// Output (simplified)
import { shouldUseCompiler } from './src/utils/feature-flags';

const Button = shouldUseCompiler()
  ? function Button_optimized(props) { /* compiled version */ }
  : function Button_original(props) { /* original version */ };
```

请注意，开关函数仅在模块求值时执行一次，因此 JavaScript bundle 解析并执行之后，在当前浏览器会话的剩余时间里，组件版本的选择保持不变。

## 故障排查 {#troubleshooting}

### 功能开关不起作用 {#flag-not-working}

检查开关模块是否导出了正确的函数：

```js
// ❌ Wrong: Default export
export default function shouldUseCompiler() {
  return true;
}

// ✅ Correct: Named export matching importSpecifierName
export function shouldUseCompiler() {
  return true;
}
```

### 导入错误 {#import-errors}

确保源模块路径正确：

```js
// ❌ Wrong: Relative to babel.config.js
{
  source: './src/flags',
  importSpecifierName: 'flag'
}

// ✅ Correct: Module resolution path
{
  source: '@myapp/feature-flags',
  importSpecifierName: 'flag'
}

// ✅ Also correct: Absolute path from project root
{
  source: './src/utils/flags',
  importSpecifierName: 'flag'
}
```
