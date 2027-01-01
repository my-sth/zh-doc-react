# React 中文文档（非官方）

[English](README.md) | [阅读中文镜像](https://my-sth.github.io/zh-doc-react/) | [官方英文文档](https://react.dev/)

React 官方英文文档的非官方独立简体中文镜像，覆盖 Learn 51 篇、Reference 130 篇（共 181 篇）。保留官网路由、导航层级、标题锚点、代码示例及官方静态图例。

阅读器基于 Astro 静态构建，支持导航、代码高亮与复制、明暗主题及 Pagefind 本地搜索。互动示例仍引导至相应的官方页面。

## 本地开发

使用 Node.js 24 和 pnpm 11.24。

```sh
pnpm install --frozen-lockfile
pnpm dev
pnpm check
node scripts/verify-source.mjs
```

`pnpm check` 执行单元测试、静态构建、Pagefind 索引生成，并校验内部链接、标题锚点及代码块。`verify-source.mjs` 根据仓库中的数据验证固定源文哈希、译文元数据和渲染后的页面标题。构建产物位于 `dist/`。GitHub Pages 工作流位于 `.github/workflows/pages.yml`，仓库使用 GitHub Actions 作为 Pages 发布来源。

浏览器冒烟测试为可选功能，使用 Playwright 和本机可用的 Chromium。若项目中未安装 Playwright，请提供 `PLAYWRIGHT_MODULE`；可设置 `CHROME_PATH` 和用于无障碍检查的 `AXE_SCRIPT`。

```sh
node scripts/smoke-browser.mjs . learn/your-first-component/ 组件
```

设置 `VERIFY_ALL=1` 可以遍历全部导航页。

## 来源与维护

- [固定版本的上游英文源文](https://github.com/reactjs/react.dev/tree/3d9862bce9612a3aefb110d6e1f623e907e8bce2/src/content)。
- `source/catalog.json` 与 `source/snapshot.json`：源文目录、英文快照和页面级哈希。
- `src/content/docs/`：中文译文与站点目录。
- [翻译规范（英文）](source/TRANSLATION.md)：来源证据、术语、链接及维护约定。
- `packages/` 和 `skills/`：基于 [Docs Mirror Kit](https://github.com/my-sth/docs-mirror-kit) 的独立阅读器、工具和维护指引。

## 版权与许可

React 原始文档和图例由 Meta Platforms, Inc. 与 React 文档贡献者创作，采用 CC BY 4.0。参见 [LICENSE.txt](public/LICENSE.txt) 和 [NOTICE.txt](public/NOTICE.txt)。官方图例保留原始归属。

本站是独立中文译本与静态页面适配，并非 React 官方或认可的翻译。
