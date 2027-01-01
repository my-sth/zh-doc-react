---
title: "<Profiler>"
slug: "reference/react/Profiler"
original: "https://react.dev/reference/react/Profiler"
sourceHash: "7a2cc0599ae88d44f6ad5a533dd5faae3e3c800af22e992d0aaa7022db56e14e"
---

<span id="react-profiler-page"></span>

`<Profiler>` 可以通过程序测量 React 树的渲染性能。

```js
<Profiler id="App" onRender={onRender}>
  <App />
</Profiler>
```

## API 参考 {#reference}

### `<Profiler>` {#profiler}

将组件树包裹在 `<Profiler>` 中，以测量其渲染性能。

```js
<Profiler id="App" onRender={onRender}>
  <App />
</Profiler>
```

#### Props {#props}

- `id`：用于标识你正在测量的 UI 部分的字符串。
- `onRender`：一个 [`onRender` 回调](#onrender-callback)，React 每次更新受测组件树内的组件时都会调用它。它接收关于渲染了什么、花费了多少时间的信息。

#### 注意事项 {#caveats}

- 性能分析会增加一些额外开销，因此**默认在生产构建中禁用**。要在生产环境启用性能分析，必须启用[支持性能分析的特殊生产构建](/zh-doc-react/reference/dev-tools/react-performance-tracks/#using-profiling-builds)。

### `onRender` 回调 {#onrender-callback}

React 会调用你的 `onRender` 回调，传入关于渲染内容的信息。

```js
function onRender(id, phase, actualDuration, baseDuration, startTime, commitTime) {
  // Aggregate or log render timings...
}
```

#### 参数 {#onrender-parameters}

- `id`：刚完成提交的 `<Profiler>` 树的字符串 `id` prop。如果使用多个 profiler，可以借此辨别提交的是树中的哪个部分。
- `phase`：`"mount"`、`"update"` 或 `"nested-update"`。借此了解该树是首次挂载，还是因 props、state 或 Hook 发生变化而重新渲染。
- `actualDuration`：当前更新中渲染 `<Profiler>` 及其后代所用的毫秒数。反映该子树利用记忆化（memoization，例如 [`memo`](/zh-doc-react/reference/react/memo/) 和 [`useMemo`](/zh-doc-react/reference/react/useMemo/)）的效果。理想情况下，首次挂载之后这一数值应显著下降，因为许多后代只有在各自的 props 变化时才需重新渲染。
- `baseDuration`：用于估算未做任何优化时重新渲染整个 `<Profiler>` 子树需要的毫秒数。它通过将树中各组件最近一次渲染的耗时相加得到。该值估计了渲染的最坏情况成本（例如首次挂载或一个未使用记忆化的树）。将 `actualDuration` 与之比较，即可判断记忆化是否发挥作用。
- `startTime`：React 开始渲染本次更新时的数字时间戳。
- `commitTime`：React 提交本次更新时的数字时间戳。同一次提交中的所有 profiler 共享该值，因此可以按需将其分组。

## 用法 {#usage}

### 通过程序测量渲染性能 {#measuring-rendering-performance-programmatically}

将 `<Profiler>` 组件包裹在 React 树周围，以测量其渲染性能。

```js {2,4}
<App>
  <Profiler id="Sidebar" onRender={onRender}>
    <Sidebar />
  </Profiler>
  <PageContent />
</App>
```

它需要两个 props：`id`（字符串）及 `onRender` 回调（函数）。每当树内任意组件「提交」更新时，React 都会调用此回调。

:::warning[易错点]
性能分析会增加一些额外开销，因此**默认在生产构建中禁用**。要在生产环境启用性能分析，必须启用[支持性能分析的特殊生产构建](/zh-doc-react/reference/dev-tools/react-performance-tracks/#using-profiling-builds)。
:::

:::info[注意]
`<Profiler>` 让你通过程序收集测量数据。如果想使用交互式性能分析工具，可以尝试 [React Developer Tools](/zh-doc-react/learn/react-developer-tools/) 中的 Profiler 标签页，它以浏览器扩展的方式提供类似的功能。

即使在性能分析构建中，包裹在 `<Profiler>` 内的组件也会在 React Performance tracks 的 [Component tracks](/zh-doc-react/reference/dev-tools/react-performance-tracks/#components) 中标记出来。

在开发构建中，无论组件是否被 `<Profiler>` 包裹，所有组件都会在 Components track 中标记出来。
:::

### 测量应用的不同部分 {#measuring-different-parts-of-the-application}

可以使用多个 `<Profiler>` 组件测量应用的不同部分：

```js {5,7}
<App>
  <Profiler id="Sidebar" onRender={onRender}>
    <Sidebar />
  </Profiler>
  <Profiler id="Content" onRender={onRender}>
    <Content />
  </Profiler>
</App>
```

也可以嵌套 `<Profiler>` 组件：

```js {5,7,9,12}
<App>
  <Profiler id="Sidebar" onRender={onRender}>
    <Sidebar />
  </Profiler>
  <Profiler id="Content" onRender={onRender}>
    <Content>
      <Profiler id="Editor" onRender={onRender}>
        <Editor />
      </Profiler>
      <Preview />
    </Content>
  </Profiler>
</App>
```

尽管 `<Profiler>` 是一个轻量级组件，但应仅在必要时使用。每次使用都会给应用增加一些 CPU 与内存开销。
