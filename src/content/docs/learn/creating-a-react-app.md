---
title: "创建 React 应用"
slug: "learn/creating-a-react-app"
original: "https://react.dev/learn/creating-a-react-app"
sourceHash: "9de265506f36c15a4b5b288f63fd7ef1ac1eadd9af1736a102bc2b026384783d"
---

如果想使用 React 构建一个新的应用或网站，我们建议从框架入手。

如果已有框架无法很好地满足应用的某些约束条件，或者你更愿意构建自己的框架，又或者只是想学习 React 应用的基础知识，可以[从零构建 React 应用](/zh-doc-react/learn/build-a-react-app-from-scratch/)。

## 全栈框架 {#full-stack-frameworks}

以下推荐框架支持在生产环境中部署应用并扩展规模所需的全部功能。它们已经集成 React 的最新特性，并充分利用了 React 的架构。

:::info[注意]

#### 全栈框架不要求使用服务器 {#react-frameworks-do-not-require-a-server}

本页列出的所有框架都支持客户端渲染（[CSR](https://developer.mozilla.org/en-US/docs/Glossary/CSR)）、单页应用（[SPA](https://developer.mozilla.org/en-US/docs/Glossary/SPA)）与静态站点生成（[SSG](https://developer.mozilla.org/en-US/docs/Glossary/SSG)）。这些应用可以部署到 [CDN](https://developer.mozilla.org/en-US/docs/Glossary/CDN) 或静态托管服务，无须服务器。另外，当服务器端渲染适合你的使用场景时，这些框架也允许你按路由添加这一能力。

因此，你可以先构建一个纯客户端应用。如果日后需求发生变化，可以选择性地在单个路由上启用服务器功能，而无须重写整个应用。关于如何配置渲染策略，请参阅所用框架的文档。
:::

### Next.js（App Router） {#nextjs-app-router}

**[Next.js 的 App Router](https://nextjs.org/docs) 是一个充分利用 React 架构、支持构建全栈 React 应用的 React 框架。**

在终端运行：

`npx create-next-app@latest`

Next.js 由 [Vercel](https://vercel.com/) 维护。你可以将 [Next.js 应用部署](https://nextjs.org/docs/app/building-your-application/deploying)到任何支持 Node.js 或 Docker 容器的托管服务商，或者自己的服务器。Next.js 还支持不需要服务器的[静态导出](https://nextjs.org/docs/app/building-your-application/deploying/static-exports)。

### React Router（v7） {#react-router-v7}

**[React Router](https://reactrouter.com/start/framework/installation) 是 React 最流行的路由库，可以与 Vite 搭配构建一个全栈 React 框架。** 它强调使用标准 Web API，并为多种 JavaScript 运行时和平台提供了多个[可直接部署的模板](https://github.com/remix-run/react-router-templates)。

要创建一个新的 React Router 框架项目，请运行：

`npx create-react-router@latest`

React Router 由 [Shopify](https://www.shopify.com) 维护。

### Expo（用于原生应用） {#expo}

**[Expo](https://expo.dev/) 是一个 React 框架，可用于创建具有真正原生 UI 的通用 Android、iOS 和 Web 应用。** 它为 [React Native](https://reactnative.dev/) 提供了一个 SDK，使原生功能更容易使用。要创建新的 Expo 项目，请运行：

`npx create-expo-app@latest`

如果刚开始接触 Expo，可以阅读 [Expo 教程](https://docs.expo.dev/tutorial/introduction/)。

Expo 由 [Expo 公司](https://expo.dev/about)维护。使用 Expo 构建应用是免费的，而且可以不受限制地将应用提交到 Google 和 Apple 的应用商店。Expo 还提供可选择使用的付费云服务。

## 其他框架 {#other-frameworks}

还有一些正在兴起的框架，正在向我们设想的全栈 React 愿景努力：

- [TanStack Start（Beta）](https://tanstack.com/start/)：TanStack Start 是一个由 TanStack Router 驱动的全栈 React 框架。它使用 Nitro、Vite 等工具提供整份文档的 SSR、流式传输、服务器函数、打包等能力。
- [RedwoodSDK](https://rwsdk.com/)：Redwood 是一个全栈 React 框架，预装了许多软件包及配置，让构建全栈 Web 应用变得简单。

:::details[深入了解]

#### 哪些特性构成了 React 团队的全栈架构愿景？ {#which-features-make-up-the-react-teams-full-stack-architecture-vision}

Next.js App Router 的打包器完整实现了官方 [React Server Components 规范](https://github.com/reactjs/rfcs/blob/main/text/0188-server-components.md)。这使你可以在单棵 React 树中混合构建时组件、仅在服务器运行的组件与交互式组件。

例如，可以将仅在服务器运行的 React 组件编写为一个 `async` 函数，从数据库或文件中读取数据。然后，可以将数据从该组件向下传递给交互式组件：

```js
// This component runs *only* on the server (or during the build).
async function Talks({ confId }) {
  // 1. You're on the server, so you can talk to your data layer. API endpoint not required.
  const talks = await db.Talks.findAll({ confId });

  // 2. Add any amount of rendering logic. It won't make your JavaScript bundle larger.
  const videos = talks.map(talk => talk.video);

  // 3. Pass the data down to the components that will run in the browser.
  return <SearchableVideoList videos={videos} />;
}
```

Next.js 的 App Router 还集成了[结合 Suspense 的数据获取](https://react.dev/blog/2022/03/29/react-v18#suspense-in-data-frameworks)。因此，可以直接在 React 树中为用户界面的不同部分指定加载状态（例如骨架占位符）：

```js
<Suspense fallback={<TalksLoading />}>
  <Talks confId={conf.id} />
</Suspense>
```

Server Components 和 Suspense 都是 React 的特性，而不是 Next.js 的特性。不过，在框架层采用它们，需要得到框架开发者的支持，也需要完成颇具难度的实现工作。目前，Next.js App Router 是最完整的实现。React 团队正在与打包器开发者合作，使下一代框架更容易实现这些特性。
:::

## 从零开始 {#start-from-scratch}

如果已有框架无法很好地满足应用的某些约束条件，或者你更愿意构建自己的框架，又或者只是想学习 React 应用的基础知识，还有其他可选的方式来从零启动 React 项目。

从零开始为你提供更大的灵活性，但确实需要自行选择用于路由、数据获取以及其他常见使用模式的工具。这很像构建自己的框架，而不是使用一个现成的框架。[我们推荐的框架](#full-stack-frameworks)已经为这些问题提供了内置解决方案。

如果希望构建自己的解决方案，请参阅[从零构建 React 应用](/zh-doc-react/learn/build-a-react-app-from-scratch/)指南，了解如何使用 [Vite](https://vite.dev/)、[Parcel](https://parceljs.org/) 或 [Rsbuild](https://rsbuild.dev/) 等构建工具建立一个新的 React 项目。

-----

*如果你是框架作者，希望自己的框架被收录到本页中，[欢迎联系我们](https://github.com/reactjs/react.dev/issues/new?assignees=&labels=type%3A+framework&projects=&template=3-framework.yml&title=%5BFramework%5D%3A+)。*
