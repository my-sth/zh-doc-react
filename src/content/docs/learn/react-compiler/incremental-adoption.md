---
title: "渐进式采用"
slug: "learn/react-compiler/incremental-adoption"
original: "https://react.dev/learn/react-compiler/incremental-adoption"
sourceHash: "78620860a039d783415490f2b107a6f0d1ec15ac193822531fb2275837de730a"
---

React Compiler 可以逐步引入，让你先在代码库的特定部分试用它。本指南将介绍如何在现有项目中逐渐推广编译器。

:::info[你将学到]
* 为什么推荐渐进式采用
* 如何使用 Babel overrides 按目录引入
* 如何使用 "use memo" 指令选择性启用编译
* 如何使用 "use no memo" 指令排除组件
* 如何通过 gating 使用运行时功能开关
* 如何监控引入进度
:::

## 为什么要渐进式采用？ {#why-incremental-adoption}

React Compiler 的设计目标是自动优化整个代码库，但并不要求一次性引入。渐进式采用让你能够控制推广过程，可以先在应用的一小部分测试编译器，再扩展到其余部分。

从小范围开始，有助于建立对编译器优化的信心。你可以验证应用使用编译后代码时的行为是否正确，衡量性能改进，并识别代码库中特有的边缘情况。对于稳定性至关重要的生产应用，这种方式尤其有价值。

渐进式采用还让你更容易处理编译器可能发现的 React 规则违规情况。不必一次性修复整个代码库中的所有违规问题，而是可以随着编译器覆盖面的扩大，系统地逐一处理。这使迁移过程更容易掌控，并降低引入 bug 的风险。

通过控制哪些代码会被编译，你还可以进行 A/B 测试，衡量编译器优化在真实场景中的影响。这些数据会帮助你就全面采用作出有依据的决策，并向团队展示其价值。

## 渐进式采用的方法 {#approaches-to-incremental-adoption}

逐步引入 React Compiler 主要有三种方法：

1. **Babel overrides**：将编译器应用于特定目录。
2. **通过 "use memo" 选择性启用**：仅编译显式选择启用的组件。
3. **运行时 gating**：通过功能开关控制编译。

这三种方法都允许你在全面推广前，先在应用的特定部分测试编译器。

## 使用 Babel overrides 按目录引入 {#directory-based-adoption}

Babel 的 `overrides` 选项允许将不同插件应用到代码库的不同部分。这非常适合逐个目录地采用 React Compiler。

### 基本配置 {#basic-configuration}

先将编译器应用于一个特定目录：

```js
// babel.config.js
module.exports = {
  plugins: [
    // Global plugins that apply to all files
  ],
  overrides: [
    {
      test: './src/modern/**/*.{js,jsx,ts,tsx}',
      plugins: [
        'babel-plugin-react-compiler'
      ]
    }
  ]
};
```

### 扩展覆盖范围 {#expanding-coverage}

随着信心的增强，添加更多目录：

```js
// babel.config.js
module.exports = {
  plugins: [
    // Global plugins
  ],
  overrides: [
    {
      test: ['./src/modern/**/*.{js,jsx,ts,tsx}', './src/features/**/*.{js,jsx,ts,tsx}'],
      plugins: [
        'babel-plugin-react-compiler'
      ]
    },
    {
      test: './src/legacy/**/*.{js,jsx,ts,tsx}',
      plugins: [
        // Different plugins for legacy code
      ]
    }
  ]
};
```

### 配合编译器选项 {#with-compiler-options}

还可以按 override 分别配置编译器选项：

```js
// babel.config.js
module.exports = {
  plugins: [],
  overrides: [
    {
      test: './src/experimental/**/*.{js,jsx,ts,tsx}',
      plugins: [
        ['babel-plugin-react-compiler', {
          // options ...
        }]
      ]
    },
    {
      test: './src/production/**/*.{js,jsx,ts,tsx}',
      plugins: [
        ['babel-plugin-react-compiler', {
          // options ...
        }]
      ]
    }
  ]
};
```

## 使用 "use memo" 的选择性启用模式 {#opt-in-mode-with-use-memo}

为了获得最大的控制权，可以使用 `compilationMode: 'annotation'`，只编译通过 `"use memo"` 指令显式选择加入的组件与 Hook。

:::info[注意]
这种方式能够让你对各个独立组件和 Hook 进行细粒度控制。希望在特定组件上测试编译器、而不影响整个目录时，这种方式非常有用。
:::

### 注解模式配置 {#annotation-mode-configuration}

```js
// babel.config.js
module.exports = {
  plugins: [
    ['babel-plugin-react-compiler', {
      compilationMode: 'annotation',
    }],
  ],
};
```

### 使用指令 {#using-the-directive}

在你希望编译的函数开头添加 `"use memo"`：

```js
function TodoList({ todos }) {
  "use memo"; // Opt this component into compilation

  const sortedTodos = todos.slice().sort();

  return (
    <ul>
      {sortedTodos.map(todo => (
        <TodoItem key={todo.id} todo={todo} />
      ))}
    </ul>
  );
}

function useSortedData(data) {
  "use memo"; // Opt this hook into compilation

  return data.slice().sort();
}
```

使用 `compilationMode: 'annotation'` 时，必须：

- 为每个希望得到优化的组件添加 `"use memo"`。
- 为每个自定义 Hook 添加 `"use memo"`。
- 记得在新组件中添加该指令。

这样可以在评估编译器影响的过程中，精确控制哪些组件会被编译。

## 使用 gating 的运行时功能开关 {#runtime-feature-flags-with-gating}

`gating` 选项允许在运行时使用功能开关（feature flag）控制编译。这对于运行 A/B 测试，或根据用户分组逐步推广编译器，非常有用。

### Gating 的工作原理 {#how-gating-works}

编译器会将优化后的代码包裹在运行时检查中。如果 gate 返回 `true`，就执行优化后的版本，否则执行原始代码。

### 配置 Gating {#gating-configuration}

```js
// babel.config.js
module.exports = {
  plugins: [
    ['babel-plugin-react-compiler', {
      gating: {
        source: 'ReactCompilerFeatureFlags',
        importSpecifierName: 'isCompilerEnabled',
      },
    }],
  ],
};
```

### 实现功能开关 {#implementing-the-feature-flag}

创建一个模块，导出你的 gating 函数：

```js
// ReactCompilerFeatureFlags.js
export function isCompilerEnabled() {
  // Use your feature flag system
  return getFeatureFlag('react-compiler-enabled');
}
```

## 引入过程中的故障排查 {#troubleshooting-adoption}

如果在引入过程中遇到问题：

1. 使用 `"use no memo"` 暂时排除有问题的组件。
2. 通过[调试指南](/zh-doc-react/learn/react-compiler/debugging/)查看常见问题。
3. 修复 ESLint 插件发现的 React 规则违规情况。
4. 考虑使用 `compilationMode: 'annotation'`，以更循序渐进的方式引入。

## 下一步 {#next-steps}

- 阅读[配置指南](/zh-doc-react/reference/react-compiler/configuration/)，了解更多选项。
- 了解[调试技巧](/zh-doc-react/learn/react-compiler/debugging/)。
- 查看 [API 参考](/zh-doc-react/reference/react-compiler/configuration/)，了解所有编译器选项。
