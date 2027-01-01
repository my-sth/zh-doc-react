---
title: "编辑器配置"
slug: "learn/editor-setup"
original: "https://react.dev/learn/editor-setup"
sourceHash: "9c53704414faad64a6c6ad09a1e912d7e0b980301ead0a1cabf48779ed0845a0"
---

正确配置编辑器，能够让代码阅读起来更清晰、编写起来更快捷，甚至可以在编写代码时发现 bug！无论是第一次配置编辑器，还是希望优化当前使用的编辑器，我们都有一些建议。

:::info[你将学到]
* 最流行的编辑器有哪些
* 如何自动格式化代码
:::

## 你的编辑器 {#your-editor}

[VS Code](https://code.visualstudio.com/) 是当今最流行的编辑器之一。它拥有一个庞大的扩展市场，并能够与 GitHub 等流行服务良好集成。下文列出的绝大多数功能也可通过扩展添加到 VS Code 中，因此其可配置性很强！

React 社区中其他流行的文本编辑器包括：

* [WebStorm](https://www.jetbrains.com/webstorm/) 是专为 JavaScript 设计的集成开发环境。
* [Sublime Text](https://www.sublimetext.com/) 内置了对 JSX 和 TypeScript 的支持、[语法高亮](https://stackoverflow.com/a/70960574/458193)与自动补全。
* [Vim](https://www.vim.org/) 是一个高度可配置的文本编辑器，旨在极其高效地创建和修改各种文本。大多数 UNIX 系统和 Apple OS X 自带名为 "vi" 的编辑器。

## 推荐的文本编辑器功能 {#recommended-text-editor-features}

一些编辑器内置了这些功能，但其他编辑器可能需要添加扩展。请确认自己选择的编辑器提供了怎样的支持！

### 代码检查 {#linting}

代码检查工具（linter）可以在编写代码时发现问题，帮助你及早修复它们。[ESLint](https://eslint.org/) 是一个流行的开源 JavaScript 代码检查工具。

* [安装 ESLint 及 React 推荐配置](https://www.npmjs.com/package/eslint-config-react-app)（请务必[安装 Node](https://nodejs.org/en/download/current/)）。
* [通过官方扩展将 ESLint 集成到 VS Code 中](https://marketplace.visualstudio.com/items?itemName=dbaeumer.vscode-eslint)。

**务必为项目启用 [`eslint-plugin-react-hooks`](https://www.npmjs.com/package/eslint-plugin-react-hooks) 的所有规则。** 这些规则至关重要，能够及早发现最严重的 bug。推荐的 [`eslint-config-react-app`](https://www.npmjs.com/package/eslint-config-react-app) 预设已经包含它们。

### 格式化 {#formatting}

与其他贡献者分享代码时，你最不希望做的事大概就是争论[制表符还是空格](https://www.google.com/search?q=tabs+vs+spaces)！幸运的是，[Prettier](https://prettier.io/) 能够通过重新格式化代码，使其符合预设的、可配置的规则，从而整理代码。运行 Prettier 后，所有制表符会转为空格，缩进、引号等也会按照配置统一调整。理想的配置是在保存文件时运行 Prettier，快速帮你完成这些修改。

可以按照以下步骤安装 [VS Code 的 Prettier 扩展](https://marketplace.visualstudio.com/items?itemName=esbenp.prettier-vscode)：

1. 启动 VS Code。
2. 使用 Quick Open（按 Ctrl/Cmd+P）。
3. 粘贴 `ext install esbenp.prettier-vscode`。
4. 按 Enter。

#### 保存时格式化 {#formatting-on-save}

理想情况下，每次保存时都应该格式化代码。VS Code 提供了相应的设置！

1. 在 VS Code 中，按下 `CTRL/CMD + SHIFT + P`。
2. 输入 "settings"。
3. 按 Enter。
4. 在搜索栏中输入 "format on save"。
5. 确保勾选 "format on save" 选项！

> 如果 ESLint 预设中包含格式化规则，它们可能与 Prettier 产生冲突。我们建议使用 [`eslint-config-prettier`](https://github.com/prettier/eslint-config-prettier) 禁用 ESLint 预设中的所有格式化规则，使 ESLint *仅*用于发现逻辑错误。如果想在 Pull Request 合并之前强制要求文件已完成格式化，可在持续集成中使用 [`prettier --check`](https://prettier.io/docs/en/cli.html#--check)。
