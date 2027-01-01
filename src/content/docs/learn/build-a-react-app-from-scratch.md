---
title: "从零构建 React 应用"
slug: "learn/build-a-react-app-from-scratch"
original: "https://react.dev/learn/build-a-react-app-from-scratch"
sourceHash: "142f0dc07e59c25efa316b41376d750f9a23112a02195ab675441f62138f84aa"
---

如果已有框架无法很好地满足应用的某些约束条件，或者你更愿意构建自己的框架，又或者只是想学习 React 应用的基础知识，可以从零构建 React 应用。

:::details[深入了解]

#### 考虑使用框架 {#consider-using-a-framework}

从零开始是一种轻松上手 React 的方式，但需要留意一个重要的取舍：选择这条路线往往相当于构建自己的临时框架。随着需求演进，你可能需要解决更多框架层面的问题，而我们推荐的框架已经为这些问题提供了成熟且持续维护的解决方案。

例如，如果未来应用需要支持服务器端渲染（SSR）、静态站点生成（SSG）和/或 React Server Components（RSC），就必须自己实现它们。类似地，如果将来 React 推出需要在框架层集成的特性，而你希望使用这些特性，也必须自行实现。

我们推荐的框架还可以帮助你构建性能更好的应用。例如，减少或消除网络请求的瀑布式依赖可以带来更好的用户体验。构建玩具项目时，这可能不是高优先级事项，但如果应用获得了用户，你可能会希望提升其性能。

选择这条路线也会更难获得支持，因为开发路由、数据获取及其他功能的方式将针对你的具体情况而独一无二。只有在你有信心自行解决这些问题，或者确信永远不会需要这些特性的情况下，才应该选择此方案。

有关推荐框架的列表，请参阅[创建 React 应用](/zh-doc-react/learn/creating-a-react-app/)。
:::

## 第一步：安装构建工具 {#step-1-install-a-build-tool}

第一步是安装像 `vite`、`parcel` 或 `rsbuild` 这样的构建工具。这些构建工具提供打包和运行源代码的功能，提供用于本地开发的开发服务器，以及用于将应用部署到生产服务器的构建命令。

### Vite {#vite}

[Vite](https://vite.dev/) 是一个旨在为现代 Web 项目提供更快速、更轻量开发体验的构建工具。

在终端运行：

`npm create vite@latest my-app -- --template react-ts`

Vite 有明确的设计取向，并且开箱就提供合理的默认配置。Vite 具有丰富的插件生态系统，支持 Fast Refresh（快速刷新）、JSX、Babel/SWC 以及其他常见特性。要开始使用，请参阅 Vite 的 [React 插件](https://vite.dev/plugins/#vitejs-plugin-react)或 [React SWC 插件](https://vite.dev/plugins/#vitejs-plugin-react-swc)，以及 [React SSR 示例项目](https://vite.dev/guide/ssr.html#example-projects)。

我们的[推荐框架](/zh-doc-react/learn/creating-a-react-app/)之一 [React Router](https://reactrouter.com/start/framework/installation) 已将 Vite 用作构建工具。

### Parcel {#parcel}

[Parcel](https://parceljs.org/) 将出色的开箱开发体验与可扩展的架构相结合，让项目可以从刚刚起步发展为大规模生产应用。

在终端运行：

`npm install --save-dev parcel`

Parcel 开箱即支持 Fast Refresh、JSX、TypeScript、Flow 和样式处理。要开始使用，请参阅 [Parcel 的 React 使用指南](https://parceljs.org/recipes/react/#getting-started)。

### Rsbuild {#rsbuild}

[Rsbuild](https://rsbuild.dev/) 是一个由 Rspack 驱动的构建工具，为 React 应用提供流畅的开发体验。它开箱具备经过精心调校的默认配置与性能优化。

在终端运行：

`npx create-rsbuild --template react`

Rsbuild 内置了对 React 相关特性的支持，如 Fast Refresh、JSX、TypeScript 和样式处理。要开始使用，请参阅 [Rsbuild 的 React 指南](https://rsbuild.dev/guide/framework/react)。

:::info[注意]

#### 面向 React Native 的 Metro {#react-native}

如果你从零开始使用 React Native，需要使用 [Metro](https://metrobundler.dev/)，即 React Native 的 JavaScript 打包器。Metro 支持为 iOS 和 Android 等平台打包，不过相比这里的工具缺少许多特性。除非你的项目要求支持 React Native，否则我们建议从 Vite、Parcel 或 Rsbuild 入手。
:::

## 第二步：构建常见的应用模式 {#step-2-build-common-application-patterns}

上面列出的构建工具从一个仅在客户端运行的单页应用（SPA）开始，但不包含路由、数据获取或样式等常见功能的进一步解决方案。

React 生态系统中有许多解决这些问题的工具。下面列出几种广泛使用的工具作为起点，但如果其他工具更适合你，完全可以自由选择。

### 路由 {#routing}

路由决定用户访问特定 URL 时应展示哪些内容或页面。你需要配置路由器，把 URL 映射到应用的不同部分。你还需要处理嵌套路由、路由参数和查询参数。路由器既可以通过代码来配置，也可以根据组件的文件夹及文件结构来定义。

路由器是现代应用的核心组成部分，通常会与数据获取（包括为加快加载而预取整页的数据）、代码拆分（尽可能减小客户端包的大小）以及页面渲染方案（决定各页面如何生成）集成。

我们建议使用：

- [React Router](https://reactrouter.com/start/data/custom)
- [TanStack Router](https://tanstack.com/router/latest)

### 数据获取 {#data-fetching}

从服务器或其他数据源获取数据是大多数应用的关键部分。妥善处理这一过程需要管理加载状态、错误状态，以及缓存获取的数据，而这些工作可能很复杂。

专门的数据获取库会替你完成获取和缓存数据的繁重工作，让你能够专注于应用需要哪些数据，以及如何展示这些数据。通常直接在组件中使用这些库，但也可以将它们集成到路由加载器中，以实现更快的数据预取及更高性能，还可以将它们集成到服务器渲染中。

注意，直接在组件中获取数据，可能会因网络请求的瀑布式依赖而导致加载时间变长。因此，我们建议尽可能在路由加载器或服务器上预取数据！这使得页面显示的同时可以一次性获取该页面的全部数据。

如果从大多数后端或 REST 风格的 API 获取数据，我们建议使用：

- [TanStack Query](https://tanstack.com/query/)
- [SWR](https://swr.vercel.app/)
- [RTK Query](https://redux-toolkit.js.org/rtk-query/overview)

如果从 GraphQL API 获取数据，我们建议使用：

- [Apollo](https://www.apollographql.com/docs/react)
- [Relay](https://relay.dev/)

### 代码拆分 {#code-splitting}

代码拆分是将应用拆分为可按需加载的多个较小的包的过程。每增加一个新功能或额外的依赖项，应用代码体积都会增大。由于在使用应用之前需要发送整个应用的所有代码，加载可能变慢。使用缓存、减少功能或依赖、将部分代码移到服务器运行，可以帮助缓解加载缓慢的问题，但这些都不是完整的解决方案，过度使用时还可能牺牲功能。

同样，如果依靠使用你所构建框架的应用自己进行代码拆分，可能遇到加载速度反而比完全不进行代码拆分更慢的情况。例如，[懒加载](/zh-doc-react/reference/react/lazy/)图表会延迟发送渲染图表所需的代码，将图表代码从应用的其余部分拆分出来。[Parcel 支持使用 React.lazy 进行代码拆分](https://parceljs.org/recipes/react/#code-splitting)。然而，如果图表在完成初次渲染*之后*才加载数据，那么现在就需要等待两次。这是一种瀑布式依赖：无法同时获取图表的数据并发送渲染它的代码，而必须等待每一步依次完成。

当按路由拆分代码的方式与打包和数据获取集成时，可以减少应用的初始加载时间，以及渲染应用中最大可见内容所需的时间（[Largest Contentful Paint，LCP，最大内容绘制](https://web.dev/articles/lcp)）。

有关代码拆分的操作说明，请参阅构建工具文档：

- [Vite 构建优化](https://vite.dev/guide/features.html#build-optimizations)
- [Parcel 代码拆分](https://parceljs.org/features/code-splitting/)
- [Rsbuild 代码拆分](https://rsbuild.dev/guide/optimization/code-splitting)

### 提高应用性能 {#improving-application-performance}

由于你选择的构建工具只支持单页应用（SPA），还需要实现其他[渲染模式](https://www.patterns.dev/vanilla/rendering-patterns)，如服务器端渲染（SSR）、静态站点生成（SSG）和/或 React Server Components（RSC）。即使一开始不需要这些特性，未来也可能有一些路由会从 SSR、SSG 或 RSC 中获益。

* **单页应用（SPA）** 加载单个 HTML 页面，并在用户与应用交互时动态更新该页面。SPA 更容易入门，但初始加载时间可能更长。SPA 是大多数构建工具的默认架构。
* **流式服务器端渲染（SSR）** 在服务器上渲染页面并向客户端发送完整渲染的页面。SSR 可以提高性能，但相比单页应用，配置与维护可能更加复杂。加入流式传输后，SSR 的配置与维护可能变得非常复杂。请参阅 [Vite 的 SSR 指南](https://vite.dev/guide/ssr)。
* **静态站点生成（SSG）** 在构建时为应用生成静态 HTML 文件。SSG 可以提高性能，但相比服务器端渲染，配置与维护可能更加复杂。请参阅 [Vite 的 SSG 指南](https://vite.dev/guide/ssr.html#pre-rendering-ssg)。
* **React Server Components（RSC）** 让你在同一棵 React 树中混合构建时组件、仅在服务器运行的组件与交互式组件。RSC 可以提高性能，不过目前配置与维护它需要深厚的专业知识。请参阅 [Parcel 的 RSC 示例](https://github.com/parcel-bundler/rsc-examples)。

渲染策略需要与路由器集成，从而使基于你所构建框架的应用可以按路由选择渲染策略。这样，无须重写整个应用就可以支持不同的渲染策略。例如，应用的落地页可能适合静态生成（SSG），而具有内容动态流的页面可能在服务器端渲染时表现最佳。

为合适的路由选择合适的渲染策略，可以缩短加载内容第一个字节所需的时间（[Time to First Byte，TTFB](https://web.dev/articles/ttfb)）、渲染第一块内容所需的时间（[First Contentful Paint，FCP](https://web.dev/articles/fcp)），以及渲染应用最大可见内容所需的时间（[Largest Contentful Paint，LCP](https://web.dev/articles/lcp)）。

### 还有更多…… {#and-more}

以上只是从零构建新应用时需要考虑的特性中的一些示例。你遇到的许多局限都可能难以解决，因为各个问题相互关联，而且可能需要你并不熟悉的问题领域中的深厚专业知识。

如果不想自行解决这些问题，可以[从开箱提供这些特性的框架入手](/zh-doc-react/learn/creating-a-react-app/)。
