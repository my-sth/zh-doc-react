---
title: "配置"
slug: "reference/react-compiler/configuration"
original: "https://react.dev/reference/react-compiler/configuration"
sourceHash: "4b7535de2c0cbdf1492709e018986a738a66a84fcbb07d862c53b923d60c54f2"
---

<span id="configuration"></span>

本页列出了 React Compiler 提供的所有配置选项。

:::info[注意]
对于大多数应用，默认选项开箱即用。如果有特殊需求，可以使用以下高级选项。
:::

```js
// babel.config.js
module.exports = {
  plugins: [
    [
      'babel-plugin-react-compiler', {
        // compiler options
      }
    ]
  ]
};
```

## 编译控制 {#compilation-control}

这些选项控制编译器优化*什么*，以及*如何*选择要编译的组件和 Hook。

- [`compilationMode`](/zh-doc-react/reference/react-compiler/compilationMode/) 控制选择待编译函数的策略（例如所有函数、仅显式标注的函数，或智能检测）。

```js
{
  compilationMode: 'annotation' // Only compile "use memo" functions
}
```

## 版本兼容性 {#version-compatibility}

React 版本配置确保编译器生成与当前 React 版本兼容的代码。

[`target`](/zh-doc-react/reference/react-compiler/target/) 指定你使用的 React 版本（17、18 或 19）。

```js
// For React 18 projects
{
  target: '18' // Also requires react-compiler-runtime package
}
```

## 错误处理 {#error-handling}

这些选项控制编译器如何处理不符合 [React 规则](/zh-doc-react/reference/rules/) 的代码。

[`panicThreshold`](/zh-doc-react/reference/react-compiler/panicThreshold/) 决定是让构建失败，还是跳过有问题的组件。

```js
// Recommended for production
{
  panicThreshold: 'none' // Skip components with errors instead of failing the build
}
```

## 调试 {#debugging}

日志和分析选项帮助你了解编译器正在做什么。

[`logger`](/zh-doc-react/reference/react-compiler/logger/) 提供自定义编译事件日志。

```js
{
  logger: {
    logEvent(filename, event) {
      if (event.kind === 'CompileSuccess') {
        console.log('Compiled:', filename);
      }
    }
  }
}
```

## 功能开关 {#feature-flags}

条件编译让你控制何时使用优化后的代码。

[`gating`](/zh-doc-react/reference/react-compiler/gating/) 支持运行时功能开关，可用于 A/B 测试或逐步发布。

```js
{
  gating: {
    source: 'my-feature-flags',
    importSpecifierName: 'isCompilerEnabled'
  }
}
```

## 常见配置方式 {#common-patterns}

### 默认配置 {#default-configuration}

对于大多数 React 19 应用，编译器无需额外配置即可工作：

```js
// babel.config.js
module.exports = {
  plugins: [
    'babel-plugin-react-compiler'
  ]
};
```

### React 17/18 项目 {#react-17-18}

较旧的 React 版本需要运行时包和目标版本配置：

```bash
npm install react-compiler-runtime@latest
```

```js
{
  target: '18' // or '17'
}
```

### 渐进式采用 {#incremental-adoption}

先从指定目录开始，逐渐扩大范围：

```js
{
  compilationMode: 'annotation' // Only compile "use memo" functions
}
```
