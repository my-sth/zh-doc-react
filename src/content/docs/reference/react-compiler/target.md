---
title: "target"
slug: "reference/react-compiler/target"
original: "https://react.dev/reference/react-compiler/target"
sourceHash: "0a573e4e06c7f887339227d576822d4f864ef0ec0408ae0ee3736b8b68148acc"
---

<span id="react-target-title"></span>

`target` 选项指定编译器应当为哪个 React 版本生成代码。

```js
{
  target: '19' // or '18', '17'
}
```

## 参考 {#reference}

### `target` {#target}

配置编译产物的 React 版本兼容性。

#### 类型 {#type}

```
'17' | '18' | '19'
```

#### 默认值 {#default-value}

`'19'`

#### 有效取值 {#valid-values}

- **`'19'`**：以 React 19 为目标（默认）。无需额外的运行时。
- **`'18'`**：以 React 18 为目标。需要 `react-compiler-runtime` 包。
- **`'17'`**：以 React 17 为目标。需要 `react-compiler-runtime` 包。

#### 注意事项 {#caveats}

- 始终使用字符串值，而不是数字（例如 `'17'` 而非 `17`）。
- 不要包含补丁版本号（例如使用 `'18'` 而非 `'18.2.0'`）。
- React 19 内置了编译器运行时 API。
- React 17 和 18 需要安装 `react-compiler-runtime@latest`。

## 用法 {#usage}

### 以 React 19 为目标（默认） {#targeting-react-19}

对于 React 19，无需特殊配置：

```js
{
  // defaults to target: '19'
}
```

编译器将使用 React 19 内置的运行时 API：

```js
// Compiled output uses React 19's native APIs
import { c as _c } from 'react/compiler-runtime';
```

### 以 React 17 或 18 为目标 {#targeting-react-17-or-18}

对于 React 17 和 React 18 项目，需要完成两个步骤：

1. 安装运行时包：

```bash
npm install react-compiler-runtime@latest
```

2. 配置目标版本：

```js
// For React 18
{
  target: '18'
}

// For React 17
{
  target: '17'
}
```

对于这两个版本，编译器均会使用兼容运行时（polyfill）：

```js
// Compiled output uses the polyfill
import { c as _c } from 'react-compiler-runtime';
```

## 故障排查 {#troubleshooting}

### 运行时出错，提示缺少编译器运行时 {#missing-runtime}

如果遇到类似 “Cannot find module 'react/compiler-runtime'” 的错误：

1. 检查 React 版本：

   ```bash
   npm why react
   ```

2. 如果使用 React 17 或 18，请安装运行时：

   ```bash
   npm install react-compiler-runtime@latest
   ```

3. 确保目标版本与你使用的 React 版本匹配：

   ```js
   {
     target: '18' // Must match your React major version
   }
   ```

### 运行时包不工作 {#runtime-not-working}

确保运行时包满足以下要求：

1. 安装在项目内（而非全局安装）。
2. 列在 `package.json` 的 `dependencies` 中。
3. 版本正确（`@latest` 标签）。
4. 不放在 `devDependencies` 中（运行时需要它）。

### 检查编译产物 {#checking-output}

要验证是否使用了正确的运行时，请注意导入路径的区别：内置运行时使用 `react/compiler-runtime`，17/18 的独立包使用 `react-compiler-runtime`。

```js
// For React 19 (built-in runtime)
import { c } from 'react/compiler-runtime'
//                      ^

// For React 17/18 (polyfill runtime)
import { c } from 'react-compiler-runtime'
//                      ^
```
