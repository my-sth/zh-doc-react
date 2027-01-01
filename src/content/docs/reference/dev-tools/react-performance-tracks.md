---
title: "React 性能轨道"
slug: "reference/dev-tools/react-performance-tracks"
original: "https://react.dev/reference/dev-tools/react-performance-tracks"
sourceHash: "a21fba1dd4222c8827bd99d66ae34e00bfbdec280e52b9542b1b5c7c19f68747"
---

<span id="react-performance-tracks"></span>

React 性能轨道（React Performance tracks）是浏览器开发者工具的 Performance 面板时间线上显示的专用自定义条目。

这些轨道在 Performance 面板统一的时间线上，将 React 特有的事件和指标与网络请求、JavaScript 执行、事件循环活动等其他关键数据源同步展示，让开发者能够全面了解 React 应用的性能和运行行为。

<figure class="react-doc-diagram">
  <img class="react-diagram-light" src="/zh-doc-react/images/docs/performance-tracks/overview.png" alt="React 性能轨道" loading="lazy" />
  <img class="react-diagram-dark" src="/zh-doc-react/images/docs/performance-tracks/overview.dark.png" alt="React 性能轨道" loading="lazy" />
</figure>

## 使用方式 {#usage}

React 性能轨道仅在 React 的开发构建和性能分析（profiling）构建中可用：

- **开发构建**：默认启用。
- **性能分析构建**：默认仅启用 Scheduler 轨道。Components 轨道只列出由 [`<Profiler>`](/zh-doc-react/reference/react/Profiler/) 包裹的子树中的组件。如果启用了 [React Developer Tools 扩展](/zh-doc-react/learn/react-developer-tools/)，则即使组件没有被 `<Profiler>` 包裹，也会全部列在 Components 轨道中。性能分析构建不提供 Server 轨道。

如果已启用，在提供 [扩展 API](https://developer.chrome.com/docs/devtools/performance/extension) 的浏览器中，通过 Performance 面板记录的追踪数据里应该会自动出现这些轨道。

:::warning[注意]
为 React 性能轨道提供支持的性能分析插桩会带来一些额外开销，因此生产构建默认禁用它。Server Components 和 Server Requests 轨道仅在开发构建中可用。
:::

### 使用性能分析构建 {#using-profiling-builds}

除了生产构建和开发构建，React 还提供一种专用的性能分析构建。要使用它，需要用 `react-dom/profiling` 替代 `react-dom/client`。建议在构建时通过打包器的别名功能将 `react-dom/client` 映射至 `react-dom/profiling`，而不是手动修改每一处 `react-dom/client` 导入。你使用的框架可能已内置启用 React 性能分析构建的支持。

## 轨道 {#tracks}

### Scheduler（调度器） {#scheduler}

Scheduler 是 React 内部用于管理不同优先级任务的概念。该轨道包含 4 条子轨道，分别表示不同优先级的工作：

- **Blocking（阻塞）**：可能由用户交互发起的同步更新。
- **Transition（过渡）**：在后台运行的非阻塞工作，通常由 [`startTransition`](/zh-doc-react/reference/react/startTransition/) 发起。
- **Suspense（挂起）**：与 Suspense 边界有关的工作，例如显示后备内容或呈现实际内容。
- **Idle（空闲）**：优先级最低的工作，仅在没有其他更高优先级任务时执行。

<figure class="react-doc-diagram">
  <img class="react-diagram-light" src="/zh-doc-react/images/docs/performance-tracks/scheduler.png" alt="Scheduler 轨道" loading="lazy" />
  <img class="react-diagram-dark" src="/zh-doc-react/images/docs/performance-tracks/scheduler.dark.png" alt="Scheduler 轨道" loading="lazy" />
</figure>

#### 渲染 {#renders}

每一轮渲染都包含多个阶段，你可以在时间线上看到：

- **Update（更新）**：触发新一轮渲染的原因。
- **Render（渲染）**：React 通过调用组件的渲染函数来渲染更新的子树。可以在使用相同配色方案的 [Components 轨道](#components) 上看到已渲染的组件子树。
- **Commit（提交）**：渲染组件后，React 会将变更提交到 DOM，并执行布局 Effect，例如 [`useLayoutEffect`](/zh-doc-react/reference/react/useLayoutEffect/)。
- **Remaining Effects（其余 Effect）**：React 执行已渲染子树的被动 Effect，通常发生在绘制之后。这时 React 会运行 [`useEffect`](/zh-doc-react/reference/react/useEffect/) 等 Hook。已知的例外之一是点击等用户交互或其他离散事件；此时这个阶段可能在绘制之前运行。

<figure class="react-doc-diagram">
  <img class="react-diagram-light" src="/zh-doc-react/images/docs/performance-tracks/scheduler-update.png" alt="Scheduler 轨道：更新" loading="lazy" />
  <img class="react-diagram-dark" src="/zh-doc-react/images/docs/performance-tracks/scheduler-update.dark.png" alt="Scheduler 轨道：更新" loading="lazy" />
</figure>

[进一步了解渲染与提交](/zh-doc-react/learn/render-and-commit/)。

#### 级联更新 {#cascading-updates}

级联更新是导致性能退化的常见模式之一。如果在一轮渲染期间安排了更新，React 可能丢弃已经完成的工作，再开始新一轮渲染。

在开发构建中，React 可以告诉你哪个组件安排了新更新。这既包括普通更新，也包括级联更新。点击“Cascading update”条目即可查看增强的堆栈追踪，其中还应该显示安排更新的方法名称。

<figure class="react-doc-diagram">
  <img class="react-diagram-light" src="/zh-doc-react/images/docs/performance-tracks/scheduler-cascading-update.png" alt="Scheduler 轨道：级联更新" loading="lazy" />
  <img class="react-diagram-dark" src="/zh-doc-react/images/docs/performance-tracks/scheduler-cascading-update.dark.png" alt="Scheduler 轨道：级联更新" loading="lazy" />
</figure>

[进一步了解 Effect](/zh-doc-react/learn/you-might-not-need-an-effect/)。

### Components（组件） {#components}

Components 轨道展示 React 组件的耗时，采用火焰图的形式呈现，每个条目表示对应组件及其所有后代组件的渲染耗时。

<figure class="react-doc-diagram">
  <img class="react-diagram-light" src="/zh-doc-react/images/docs/performance-tracks/components-render.png" alt="Components 轨道：渲染耗时" loading="lazy" />
  <img class="react-diagram-dark" src="/zh-doc-react/images/docs/performance-tracks/components-render.dark.png" alt="Components 轨道：渲染耗时" loading="lazy" />
</figure>

与渲染耗时类似，Effect 耗时也以火焰图呈现，但配色方案不同，与 Scheduler 轨道上的对应阶段一致。

<figure class="react-doc-diagram">
  <img class="react-diagram-light" src="/zh-doc-react/images/docs/performance-tracks/components-effects.png" alt="Components 轨道：Effect 耗时" loading="lazy" />
  <img class="react-diagram-dark" src="/zh-doc-react/images/docs/performance-tracks/components-effects.dark.png" alt="Components 轨道：Effect 耗时" loading="lazy" />
</figure>

:::info[注意]
与渲染不同，Components 轨道默认不会展示所有 Effect。

为了维持性能并避免界面杂乱，React 仅展示耗时达到 0.05ms 或更长，或者触发了更新的 Effect。
:::

在渲染和 Effect 阶段可能还会显示其他事件：

- <span style="padding: 0.125rem 0.25rem; background-color: #facc15; color: #1f1f1fff">Mount</span>：对应的组件渲染或 Effect 子树已挂载。
- <span style="padding: 0.125rem 0.25rem; background-color: #facc15; color: #1f1f1fff">Unmount</span>：对应的组件渲染或 Effect 子树已卸载。
- <span style="padding: 0.125rem 0.25rem; background-color: #facc15; color: #1f1f1fff">Reconnect</span>：类似于 Mount，但仅限使用 [`<Activity>`](/zh-doc-react/reference/react/Activity/) 的情况。
- <span style="padding: 0.125rem 0.25rem; background-color: #facc15; color: #1f1f1fff">Disconnect</span>：类似于 Unmount，但仅限使用 [`<Activity>`](/zh-doc-react/reference/react/Activity/) 的情况。

#### 发生变化的 props {#changed-props}

在开发构建中，点击一条组件渲染记录，就能检查 props 可能发生的变化。你可以利用这些信息识别不必要的渲染。

<figure class="react-doc-diagram">
  <img class="react-diagram-light" src="/zh-doc-react/images/docs/performance-tracks/changed-props.png" alt="Components 轨道：发生变化的 props" loading="lazy" />
  <img class="react-diagram-dark" src="/zh-doc-react/images/docs/performance-tracks/changed-props.dark.png" alt="Components 轨道：发生变化的 props" loading="lazy" />
</figure>

### Server（服务端） {#server}

<figure class="react-doc-diagram">
  <img class="react-diagram-light" src="/zh-doc-react/images/docs/performance-tracks/server-overview.png" alt="React 服务端性能轨道" loading="lazy" />
  <img class="react-diagram-dark" src="/zh-doc-react/images/docs/performance-tracks/server-overview.dark.png" alt="React 服务端性能轨道" loading="lazy" />
</figure>

#### Server Requests（服务端请求） {#server-requests}

Server Requests 轨道展示最终在 React Server Component 中使用的所有 Promise，包括调用 `fetch` 或异步 Node.js 文件操作等任何 `async` 操作。

React 会尝试将第三方代码内部启动的多个 Promise 合并为一个 span，表示整个操作阻塞第一方代码的持续时间。例如，名为 `getUser` 的第三方库方法内部多次调用 `fetch`，会显示为名为 `getUser` 的单个 span，而不是多个 `fetch` span。

点击 span 可以看到 Promise 创建位置的堆栈追踪，以及它最终兑现的值（如果可用）。

被拒绝的 Promise 以红色显示，并展示拒绝原因的值。

#### Server Components（服务端组件） {#server-components}

Server Components 轨道展示 React Server Components 的耗时以及它们等待的 Promise。耗时以火焰图呈现，每个条目表示对应组件及其所有后代组件的渲染耗时。

如果你等待一个 Promise，React 会显示该 Promise 的耗时。要查看所有 I/O 操作，请使用 Server Requests 轨道。

组件渲染耗时采用不同颜色表示。颜色越深，耗时越长。

Server Components 轨道组始终包含一个“Primary”轨道。如果 React 能够并发渲染多个 Server Component，就会展示额外的“Parallel”轨道。如果并发渲染的 Server Component 超过 8 个，React 会将它们归入最后一个“Parallel”轨道，而不是再增加轨道。
