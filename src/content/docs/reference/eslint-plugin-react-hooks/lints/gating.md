---
title: "gating"
slug: "reference/eslint-plugin-react-hooks/lints/gating"
original: "https://react.dev/reference/eslint-plugin-react-hooks/lints/gating"
sourceHash: "d0bb8930b4ce423a076bdfc66363e591d08321a6d74fc5fa2948221cb88e578c"
---

<span id="gating"></span>

验证[门控模式](/zh-doc-react/reference/react-compiler/gating/)的配置。

## 规则详情 {#rule-details}

门控模式允许你通过标记特定组件以进行优化，从而逐步采用 React Compiler。这条规则确保门控配置有效，使编译器明确要处理哪些组件。

### 不正确的用法 {#invalid}

以下是违反这条规则的代码示例：

```js
// ❌ Missing required fields
module.exports = {
  plugins: [
    ['babel-plugin-react-compiler', {
      gating: {
        importSpecifierName: '__experimental_useCompiler'
        // Missing 'source' field
      }
    }]
  ]
};

// ❌ Invalid gating type
module.exports = {
  plugins: [
    ['babel-plugin-react-compiler', {
      gating: '__experimental_useCompiler' // Should be object
    }]
  ]
};
```

### 正确的用法 {#valid}

以下是符合这条规则的代码示例：

```js
// ✅ Complete gating configuration
module.exports = {
  plugins: [
    ['babel-plugin-react-compiler', {
      gating: {
        importSpecifierName: 'isCompilerEnabled', // exported function name
        source: 'featureFlags' // module name
      }
    }]
  ]
};

// featureFlags.js
export function isCompilerEnabled() {
  // ...
}

// ✅ No gating (compile everything)
module.exports = {
  plugins: [
    ['babel-plugin-react-compiler', {
      // No gating field - compiles all components
    }]
  ]
};
```
