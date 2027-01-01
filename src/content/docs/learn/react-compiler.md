---
title: "React Compiler"
slug: "learn/react-compiler"
original: "https://react.dev/learn/react-compiler"
sourceHash: "7e8cc9f7e834998d89d1ec3f9a492680f4fffd7c5a7895a09c9b5bae2c5bc906"
---

## 简介 {#introduction}

了解 [React Compiler 的作用](/zh-doc-react/learn/react-compiler/introduction/)，以及它如何代替你处理记忆化，从而自动优化 React 应用，省去手动使用 `useMemo`、`useCallback` 和 `React.memo` 的必要性。

## 安装 {#installation}

从[安装 React Compiler](/zh-doc-react/learn/react-compiler/installation/) 入手，并了解如何将它配置到你的构建工具中。

## 渐进式采用 {#incremental-adoption}

如果尚未准备好在整个代码库中启用编译器，请了解[在现有代码库中逐步采用 React Compiler 的策略](/zh-doc-react/learn/react-compiler/incremental-adoption/)。

## 调试与故障排查 {#debugging-and-troubleshooting}

如果没有按预期运行，可以借助我们的[调试指南](/zh-doc-react/learn/react-compiler/debugging/)，了解编译器错误与运行时问题的区别，识别常见的破坏性模式，并遵循系统化的调试流程。

## 配置与参考 {#configuration-and-reference}

有关详细的配置选项与 API 参考：

- [配置选项](/zh-doc-react/reference/react-compiler/configuration/)：所有编译器配置选项，包括 React 版本兼容性。
- [指令](/zh-doc-react/reference/react-compiler/directives/)：函数级编译控制。
- [编译库](/zh-doc-react/reference/react-compiler/compiling-libraries/)：交付预编译的库。

## 附加资源 {#additional-resources}

除了这些文档，我们还建议查阅 [React Compiler 工作组](https://github.com/reactwg/react-compiler)，获取有关编译器的更多信息并参与讨论。
