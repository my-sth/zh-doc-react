---
title: "编译库"
slug: "reference/react-compiler/compiling-libraries"
original: "https://react.dev/reference/react-compiler/compiling-libraries"
sourceHash: "323269739d179d04c98020fc0047db965208aedd59df310be9f774f4e9fceec7"
---

<span id="compiling-libraries"></span>

本指南帮助库作者了解如何使用 React Compiler 向用户交付经过优化的库代码。

## 为什么要交付已编译的代码？ {#why-ship-compiled-code}

作为库作者，你可以在发布到 npm 之前编译库代码。这样有几个好处：

- **所有用户都能获得性能提升**：即使库的使用者尚未使用 React Compiler，也能获得优化后的代码。
- **用户无需配置**：优化开箱即用。
- **行为一致**：无论用户的构建设置如何，都会获得相同的优化版本。

## 设置编译 {#setting-up-compilation}

将 React Compiler 加入库的构建流程：

<pre><code>npm install -D babel-plugin-react-compiler@latest</code></pre>

配置构建工具以编译库。例如使用 Babel：

```js
// babel.config.js
module.exports = {
  plugins: [
    'babel-plugin-react-compiler',
  ],
  // ... other config
};
```

## 向后兼容性 {#backwards-compatibility}

如果库支持低于 19 的 React 版本，需要额外配置：

### 1. 安装运行时包 {#install-runtime-package}

建议将 react-compiler-runtime 安装为直接依赖：

<pre><code>npm install react-compiler-runtime@latest</code></pre>

```json
{
  "dependencies": {
    "react-compiler-runtime": "^1.0.0"
  },
  "peerDependencies": {
    "react": "^17.0.0 || ^18.0.0 || ^19.0.0"
  }
}
```

### 2. 配置目标版本 {#configure-target-version}

设置库支持的最低 React 版本：

```js
{
  target: '17', // Minimum supported React version
}
```

## 测试策略 {#testing-strategy}

分别测试经过编译和未经编译的库，以确保兼容性。对已编译代码运行现有测试套件，同时创建一份绕过编译器的独立测试配置。这有助于发现编译过程中可能引发的问题，并确保库在所有场景下均能正确运行。

## 故障排查 {#troubleshooting}

### 库无法在旧版 React 中使用 {#library-doesnt-work-with-older-react-versions}

如果编译后的库在 React 17 或 18 中抛出错误：

1. 验证是否已将 `react-compiler-runtime` 安装为依赖项。
2. 检查 `target` 配置是否匹配你支持的最低 React 版本。
3. 确保发布的 bundle 包含运行时包。

### 编译与其他 Babel 插件冲突 {#compilation-conflicts-with-other-babel-plugins}

一些 Babel 插件可能与 React Compiler 冲突：

1. 将 `babel-plugin-react-compiler` 放在插件列表靠前的位置。
2. 禁用其他插件中冲突的优化功能。
3. 充分测试构建产物。

### 找不到运行时模块 {#runtime-module-not-found}

如果用户看到 “Cannot find module 'react-compiler-runtime'”：

1. 确保运行时列在 `dependencies` 而非 `devDependencies` 中。
2. 检查打包工具是否将运行时包含在输出中。
3. 验证该包是否随库一同发布到 npm。

## 后续步骤 {#next-steps}

- 了解编译代码的[调试技巧](/zh-doc-react/learn/react-compiler/debugging/)。
- 查看[配置选项](/zh-doc-react/reference/react-compiler/configuration/)，了解所有编译器选项。
- 探索[编译模式](/zh-doc-react/reference/react-compiler/compilationMode/)，实现选择性优化。
