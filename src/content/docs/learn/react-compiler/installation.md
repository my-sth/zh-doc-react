---
title: "安装"
slug: "learn/react-compiler/installation"
original: "https://react.dev/learn/react-compiler/installation"
sourceHash: "3cef6a58cf1499f02dba46e44982679b57e13395fcd1460c3207d861aa84b179"
---

<span id="react-compiler-installation-title"></span>

本指南将帮助你在 React 应用中安装并配置 React Compiler。

:::info[你将学到]
* 如何安装 React Compiler
* 不同构建工具的基本配置
* 如何验证配置是否有效
:::

## 前置条件 {#prerequisites}

React Compiler 针对 React 19 设计，以获得最佳工作效果，但也支持 React 17 和 18。进一步了解 [React 版本兼容性](/zh-doc-react/reference/react-compiler/target/)。

## 安装 {#installation}

将 React Compiler 安装为 `devDependency`：

`npm install -D babel-plugin-react-compiler@latest`

或使用 Yarn：

`yarn add -D babel-plugin-react-compiler@latest`

或使用 pnpm：

`pnpm install -D babel-plugin-react-compiler@latest`

## 基本配置 {#basic-setup}

React Compiler 的默认设计是无须任何配置即可工作。不过，如果需要针对特殊情况进行配置（例如以低于 React 19 的版本为目标），请参阅[编译器配置选项参考](/zh-doc-react/reference/react-compiler/configuration/)。

配置过程取决于使用的构建工具。React Compiler 包含一个可集成到构建流水线中的 Babel 插件。

:::warning[陷阱]
React Compiler 必须在 Babel 插件流水线中**最先**运行。编译器需要原始源码信息才能进行正确分析，因此必须在其他转换之前处理你的代码。
:::

### Babel {#babel}

创建或更新你的 `babel.config.js`：

```js {3}
module.exports = {
  plugins: [
    'babel-plugin-react-compiler', // must run first!
    // ... other plugins
  ],
  // ... other config
};
```

### Vite {#vite}

如果 Vite 使用的 `@vitejs/plugin-react` 版本为 6.0.0 或更高版本，可以使用 `reactCompilerPreset`：

`npm install -D @rolldown/plugin-babel`

```js {3-4,9-11}
// vite.config.js
import { defineConfig } from 'vite';
import react, { reactCompilerPreset } from '@vitejs/plugin-react';
import babel from '@rolldown/plugin-babel';

export default defineConfig({
  plugins: [
    react(),
    babel({
      presets: [reactCompilerPreset()]
    }),
  ],
});
```

:::info[注意]
在 `@vitejs/plugin-react@6.0.0` 中，内联的 Babel 配置选项已被移除。如果你使用的是旧版本，可以这样做：

```js
// vite.config.js
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [
    react({
      babel: {
        plugins: ['babel-plugin-react-compiler'],
      },
    }),
  ],
});
```
:::

也可以直接将 Babel 插件与 `@rolldown/plugin-babel` 搭配使用：

```js {3,9}
// vite.config.js
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import babel from '@rolldown/plugin-babel';

export default defineConfig({
  plugins: [
    react(),
    babel({
      plugins: ['babel-plugin-react-compiler'],
    }),
  ],
});
```

### Next.js {#usage-with-nextjs}

更多信息请参阅 [Next.js 文档](https://nextjs.org/docs/app/api-reference/next-config-js/reactCompiler)。

### React Router {#usage-with-react-router}

安装 `vite-plugin-babel`，并将编译器的 Babel 插件添加到其中：

`npm install vite-plugin-babel`

```js {3-4,16}
// vite.config.js
import { defineConfig } from "vite";
import babel from "vite-plugin-babel";
import { reactRouter } from "@react-router/dev/vite";

const ReactCompilerConfig = { /* ... */ };

export default defineConfig({
  plugins: [
    reactRouter(),
    babel({
      filter: /\.[jt]sx?$/,
      babelConfig: {
        presets: ["@babel/preset-typescript"], // if you use TypeScript
        plugins: [
          ["babel-plugin-react-compiler", ReactCompilerConfig],
        ],
      },
    }),
  ],
});
```

### Webpack {#usage-with-webpack}

社区开发的 webpack loader [现已可用](https://github.com/SukkaW/react-compiler-webpack)。

### Expo {#usage-with-expo}

请参阅 [Expo 文档](https://docs.expo.dev/guides/react-compiler/)，了解如何在 Expo 应用中启用与使用 React Compiler。

### Metro（React Native） {#usage-with-react-native-metro}

React Native 通过 Metro 使用 Babel，因此有关安装说明，请参阅[使用 Babel](#babel) 一节。

### Rspack {#usage-with-rspack}

请参阅 [Rspack 文档](https://rspack.dev/guide/tech/react#react-compiler)，了解如何在 Rspack 应用中启用与使用 React Compiler。

### Rsbuild {#usage-with-rsbuild}

请参阅 [Rsbuild 文档](https://rsbuild.dev/guide/framework/react#react-compiler)，了解如何在 Rsbuild 应用中启用与使用 React Compiler。

## ESLint 集成 {#eslint-integration}

React Compiler 包含一条 ESLint 规则，有助于识别无法优化的代码。当 ESLint 规则报告错误时，意味着编译器会跳过对该特定组件或 Hook 的优化。这是安全的，因为编译器会继续优化代码库中的其他部分。无须立即修复所有违规之处，按自己的节奏进行处理，就能逐步增加获得优化的组件数量。

安装 ESLint 插件：

`npm install -D eslint-plugin-react-hooks@latest`

如果尚未配置 eslint-plugin-react-hooks，请遵循 [README 中的安装说明](https://github.com/react/react/blob/main/packages/eslint-plugin-react-hooks/README.md#installation)。与编译器相关的规则包含在 `recommended-latest` 预设中。

ESLint 规则会：

- 识别违反 [React 规则](/zh-doc-react/reference/rules/)的情况。
- 显示哪些组件无法优化。
- 提供有助于修复问题的错误信息。

## 验证配置 {#verify-your-setup}

安装之后，请验证 React Compiler 是否在正确运行。

### 检查 React DevTools {#check-react-devtools}

经过 React Compiler 优化的组件会在 React DevTools 中显示 "Memo ✨" 标记：

1. 安装 [React Developer Tools](/zh-doc-react/learn/react-developer-tools/) 浏览器扩展。
2. 在开发模式下打开你的应用。
3. 打开 React DevTools。
4. 查看组件名称旁是否出现 ✨ 表情符号。

如果编译器正在工作：

- 组件会在 React DevTools 中显示 "Memo ✨" 标记。
- 高开销计算会自动进行记忆化。
- 无须手动使用 `useMemo`。

### 检查构建输出 {#check-build-output}

还可以通过检查构建输出来验证编译器是否正在运行。编译后的代码会包含编译器自动添加的记忆化逻辑。

```js
import { c as _c } from "react/compiler-runtime";
export default function MyApp() {
  const $ = _c(1);
  let t0;
  if ($[0] === Symbol.for("react.memo_cache_sentinel")) {
    t0 = <div>Hello World</div>;
    $[0] = t0;
  } else {
    t0 = $[0];
  }
  return t0;
}

```

## 故障排查 {#troubleshooting}

### 让特定组件退出优化 {#opting-out-specific-components}

如果某个组件在编译后引发问题，可以使用 `"use no memo"` 指令暂时让它退出优化：

```js
function ProblematicComponent() {
  "use no memo";
  // Component code here
}
```

这会告诉编译器跳过对这一特定组件的优化。你应该修复其根本问题，并在问题解决后移除该指令。

更多故障排查帮助，请参阅[调试指南](/zh-doc-react/learn/react-compiler/debugging/)。

## 下一步 {#next-steps}

安装好 React Compiler 后，请进一步了解：

- 适用于 React 17 和 18 的 [React 版本兼容性](/zh-doc-react/reference/react-compiler/target/)。
- 用于自定义编译器的[配置选项](/zh-doc-react/reference/react-compiler/configuration/)。
- 适用于现有代码库的[渐进式采用策略](/zh-doc-react/learn/react-compiler/incremental-adoption/)。
- 用于排查问题的[调试技巧](/zh-doc-react/learn/react-compiler/debugging/)。
- 用于编译 React 库的[编译库指南](/zh-doc-react/reference/react-compiler/compiling-libraries/)。
