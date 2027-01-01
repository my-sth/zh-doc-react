---
title: "config"
slug: "reference/eslint-plugin-react-hooks/lints/config"
original: "https://react.dev/reference/eslint-plugin-react-hooks/lints/config"
sourceHash: "1dd4e2ed296a41241d9e04351acc4d49e6dba9654a76d660f48b1207ecccad85"
---

<span id="config"></span>

验证编译器的[配置选项](/zh-doc-react/reference/react-compiler/configuration/)。

## 规则详情 {#rule-details}

React Compiler 接受各种[配置选项](/zh-doc-react/reference/react-compiler/configuration/)来控制其行为。这条规则验证配置是否使用了正确的选项名称和值类型，防止拼写错误或设置不正确而导致无提示的失败。

### 不正确的用法 {#invalid}

以下是违反这条规则的代码示例：

```js
// ❌ Unknown option name
module.exports = {
  plugins: [
    ['babel-plugin-react-compiler', {
      compileMode: 'all' // Typo: should be compilationMode
    }]
  ]
};

// ❌ Invalid option value
module.exports = {
  plugins: [
    ['babel-plugin-react-compiler', {
      compilationMode: 'everything' // Invalid: use 'all' or 'infer'
    }]
  ]
};
```

### 正确的用法 {#valid}

以下是符合这条规则的代码示例：

```js
// ✅ Valid compiler configuration
module.exports = {
  plugins: [
    ['babel-plugin-react-compiler', {
      compilationMode: 'infer',
      panicThreshold: 'critical_errors'
    }]
  ]
};
```

## 故障排查 {#troubleshooting}

### 配置未按预期生效 {#config-not-working}

你的编译器配置可能存在拼写错误或不正确的值：

```js
// ❌ Wrong: Common configuration mistakes
module.exports = {
  plugins: [
    ['babel-plugin-react-compiler', {
      // Typo in option name
      compilationMod: 'all',
      // Wrong value type
      panicThreshold: true,
      // Unknown option
      optimizationLevel: 'max'
    }]
  ]
};
```

请参照[配置文档](/zh-doc-react/reference/react-compiler/configuration/)，了解有效的选项：

```js
// ✅ Better: Valid configuration
module.exports = {
  plugins: [
    ['babel-plugin-react-compiler', {
      compilationMode: 'all', // or 'infer'
      panicThreshold: 'none', // or 'critical_errors', 'all_errors'
      // Only use documented options
    }]
  ]
};
```
