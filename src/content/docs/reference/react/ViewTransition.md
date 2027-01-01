---
title: "<ViewTransition>"
slug: "reference/react/ViewTransition"
original: "https://react.dev/reference/react/ViewTransition"
sourceHash: "d58a07ed5e77a3ceed7fc87a76df739ee152f91549e6253ac37e9373bd2d6f73"
---

<span id="react-viewtransition-page"></span>

`<ViewTransition>` 让你能够结合 Transition 和 Suspense 为组件树添加动画。

```js
import {ViewTransition} from 'react';

<ViewTransition>
  <div>...</div>
</ViewTransition>
```

## API 参考 {#reference}

### `<ViewTransition>` {#viewtransition}

使用 `<ViewTransition>` 包裹组件树，就可以为它添加动画：

```js
<ViewTransition>
  <Page />
</ViewTransition>
```

[参见下文更多示例。](#usage)

::::details[深入探究]

#### `<ViewTransition>` 如何工作？ {#how-does-viewtransition-work}

在内部，React 会将 `view-transition-name` 应用到嵌套于 `<ViewTransition>` 组件内的最近 DOM 节点的内联样式中。如果存在多个同级 DOM 节点，例如 `<ViewTransition><div /><div /></ViewTransition>`，React 会在名称后添加后缀，使每个名称唯一，但从概念上讲，它们属于同一个过渡。React 不会提前应用这些名称，而只在该边界应参与动画时才应用。

React 会在幕后自动调用 `startViewTransition`，因此你不应该自行调用它。事实上，如果页面中另一个地方正在执行 ViewTransition，React 会将其打断。所以推荐让 React 本身协调这些过渡。如果你之前采用其他方式触发 ViewTransition，建议迁移到内置方式。

如果已有其他 React ViewTransition 正在运行，React 会等待它们结束再开始下一次。不过，有一点很重要：如果第一次动画运行期间发生了多次更新，这些更新将被合并成一次。如果你先从 A 转到 B，而期间收到转到 C 的更新，之后又收到转到 D 的更新，那么首次 A→B 动画结束后，下一次动画会从 B→D。

`getSnapshotBeforeUpdate` 生命周期会在 `startViewTransition` 之前调用，部分 `view-transition-name` 也会同时更新。

然后 React 调用 `startViewTransition`。在 `updateCallback` 内，React 会：

- 将变更应用到 DOM，并调用 `useInsertionEffect`。
- 等待字体加载。
- 调用 `componentDidMount`、`componentDidUpdate`、`useLayoutEffect` 以及 ref。
- 等待所有尚未完成的 Navigation 结束。
- 然后 React 会测量布局变化，确定哪些边界需要播放动画。

`startViewTransition` 的 ready Promise 兑现后，React 会还原 `view-transition-name`。随后调用 `onEnter`、`onExit`、`onUpdate` 和 `onShare` 回调，以允许手动通过程序控制动画。此时内置的默认动画已经计算完毕。

如果这一系列操作中间恰好发生 `flushSync`，React 将跳过 Transition，因为 `flushSync` 依赖同步完成更新。

`startViewTransition` 的 finished Promise 兑现之后，React 会调用 `useEffect`。这可防止 Effect 干扰动画性能。但这并不是保证，因为如果动画运行期间又发生 `setState`，React 仍必须提前调用 `useEffect`，以维持顺序保证。

::::

#### Props {#props}

- **可选** `name`：字符串或对象。共享元素过渡使用的 View Transition 名称。如果未提供，React 会为每个 View Transition 使用唯一名称，以防止意外动画。
- [View Transition 类](#view-transition-class)相关 props。
- [View Transition 事件](#view-transition-event)相关 props。

#### 注意事项 {#caveats}

- 只应该在[共享元素过渡](#animating-a-shared-element)中使用 `name`。对于所有其他动画，React 会自动生成唯一名称，以防止意外动画。
- 默认情况下，`setState` 会立即更新，不会激活 `<ViewTransition>`；只有被[Transition](/zh-doc-react/reference/react/useTransition/)、[`<Suspense>`](/zh-doc-react/reference/react/Suspense/) 或 `useDeferredValue` 包裹的更新才会激活 ViewTransition。
- `<ViewTransition>` 会创建一个可以移动、缩放及交叉淡入淡出的图像。与在 React Native 或 Motion 中可能见过的布局动画不同，这意味着并非其中每个单独元素都会执行位置动画。与为每一部分单独播放动画相比，这可以改善性能，带来更连续、更流畅的动画体验。不过这也可能使本该独立运动的内容失去连续性，因此有时需要手动添加更多 `<ViewTransition>` 边界。
- 目前 `<ViewTransition>` 仅在 DOM 中有效。我们正在为 React Native 和其他平台添加支持。

#### 动画触发条件 {#animation-triggers}

React 会自动决定要触发哪一种 View Transition 动画：

- `enter`：如果 `ViewTransition` 是这次 Transition 中第一个被插入的组件，就会激活这一类型。
- `exit`：如果 `ViewTransition` 是这次 Transition 中第一个被删除的组件，就会激活这一类型。
- `update`：如果 React 在 `ViewTransition` 内执行了任何 DOM 变更（例如 prop 改变），或者 `ViewTransition` 边界本身由于直接相邻元素发生大小或位置变化，就会激活这一类型。如果存在嵌套的 `ViewTransition`，则变更应用于它们而不是父级。
- `share`：如果已命名的 `ViewTransition` 位于一个删除的子树中，并且另一个同名 `ViewTransition` 属于同一 Transition 中插入的子树，则它们会形成共享元素过渡，从被删除的元素过渡到被插入的元素。

默认情况下，`<ViewTransition>` 使用平滑的交叉淡入淡出动画（浏览器默认的视图过渡）。

可以通过给 `<ViewTransition>` 组件的各类触发条件提供 [View Transition 类](#view-transition-class) 来自定义动画（参见[为 View Transition 设置样式](#styling-view-transitions)）；也可用 [ViewTransition 事件](#view-transition-event) 通过 JavaScript 使用 [Web Animations API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Animations_API) 控制动画。

:::info

#### 始终检查 `prefers-reduced-motion` {#always-check-prefers-reduced-motion}

许多用户可能更希望页面上没有动画。React 不会针对这种情况自动禁用动画。

我们建议始终使用 `@media (prefers-reduced-motion)` 媒体查询，根据用户偏好禁用动画或降低动画强度。

未来，CSS 库可能会将这一能力内置到预设中。

:::

### View Transition 类 {#view-transition-class}

`<ViewTransition>` 提供用于定义触发哪些动画的 props：

```js
<ViewTransition
  default="none"
  enter="slide-up"
  exit="slide-down"
/>
```

#### Props {#view-transition-class-props}

- **可选** `enter`：`"auto"`、`"none"`、字符串或对象。
- **可选** `exit`：`"auto"`、`"none"`、字符串或对象。
- **可选** `update`：`"auto"`、`"none"`、字符串或对象。
- **可选** `share`：`"auto"`、`"none"`、字符串或对象。
- **可选** `default`：`"auto"`、`"none"`、字符串或对象。

#### 注意事项 {#view-transition-class-caveats}

- 如果 `default` 为 `"none"`，其他所有触发类型都会被禁用，除非明确列出它们。

#### 取值 {#view-transition-values}

View Transition 类的取值可以是：

- `auto`：默认值。采用浏览器默认动画。
- `none`：禁用这一类型的动画。
- `<classname>`：自定义 CSS 类名，以用于[自定义 View Transition](#styling-view-transitions)。

对象形式的值可以使用字符串键，其值为 `auto`、`none` 或自定义 className：

- `{[type]: value}`：如果动画匹配对应 [Transition 类型](/zh-doc-react/reference/react/addTransitionType/)，则应用 `value`。
- `{default: value}`：没有匹配任何 [Transition 类型](/zh-doc-react/reference/react/addTransitionType/) 时应用的默认值。

例如，可以这样定义 ViewTransition：

```js
<ViewTransition
  /* turn off any animation not defined below */
  default="none"
  enter={{
    /* apply slide-in for Transition Type `forward` */
    "forward": 'slide-in',
    /* otherwise use the browser default animation */
    "default": 'auto'
  }}
  /* use the browser default for exit animations*/
  exit="auto"
  /* apply a custom `cross-fade` class for updates */
  update="cross-fade"
>
```

关于如何为自定义动画定义 CSS 类，请参见[为 View Transition 设置样式](#styling-view-transitions)。

### View Transition 事件 {#view-transition-event}

View Transition 事件允许你通过 JavaScript 使用 [Web Animations API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Animations_API) 控制动画：

```js
<ViewTransition
  onEnter={instance => {/* ... */}}
  onExit={instance => {/* ... */}}
/>
```

#### Props {#view-transition-event-props}

- **可选** `onEnter`：触发 "enter" 动画时调用。
- **可选** `onExit`：触发 "exit" 动画时调用。
- **可选** `onShare`：触发 "share" 动画时调用。
- **可选** `onUpdate`：触发 "update" 动画时调用。

#### 注意事项 {#view-transition-event-caveats}

- 每次 Transition 中，每个 `<ViewTransition>` 只触发一个事件。`onShare` 的优先级高于 `onEnter` 和 `onExit`。
- 每个事件都应返回**清理函数**。View Transition 结束时会调用它，允许你取消或清理动画。

#### 参数 {#view-transition-event-arguments}

每个事件均接收两个参数：

- `instance`：一个 View Transition 实例，提供对视图过渡[伪元素](https://developer.mozilla.org/en-US/docs/Web/API/View_Transition_API/Using#the_view_transition_process)的访问：
  - `old`：`::view-transition-old` 伪元素。
  - `new`：`::view-transition-new` 伪元素。
  - `name`：此边界的 `view-transition-name` 字符串。
  - `group`：`::view-transition-group` 伪元素。
  - `imagePair`：`::view-transition-image-pair` 伪元素。
- `types`：动画中包含的 [Transition 类型](/zh-doc-react/reference/react/addTransitionType/)的 `Array<string>`。如果没有指定类型，则为空数组。

例如，可以定义通过 JavaScript 驱动动画的 `onEnter` 事件：

```js
<ViewTransition
  onEnter={(instance, types) => {
    const anim = instance.new.animate([{opacity: 0}, {opacity: 1}], {
      duration: 500,
    });
    return () => anim.cancel();
  }}>
  <div>...</div>
</ViewTransition>
```

更多示例参见[使用 JavaScript 播放动画](#animating-with-javascript)。

## 为 View Transition 设置样式 {#styling-view-transitions}

:::info
在网络上很多早期 View Transition 示例中，你可能见过使用 [`view-transition-name`](https://developer.mozilla.org/en-US/docs/Web/CSS/view-transition-name)，再通过 `::view-transition-...(my-name)` 选择器为其设置样式。我们不推荐用这种方式设置样式，通常建议使用 View Transition 类。
:::

要自定义 `<ViewTransition>` 的动画，可以为某个激活 prop 提供一个 View Transition 类。View Transition 类是 React 在 ViewTransition 激活时应用到子元素上的 CSS 类名。

例如，要自定义 "enter" 动画，可以为 `enter` prop 提供一个类名：

```js
<ViewTransition enter="slide-in">
```

当 `<ViewTransition>` 激活 "enter" 动画时，React 会添加类名 `slide-in`。之后可以通过[视图过渡伪元素选择器](https://developer.mozilla.org/en-US/docs/Web/API/View_Transition_API#pseudo-elements)引用此类，从而构建可复用的动画：

```css
::view-transition-group(.slide-in) {
}
::view-transition-old(.slide-in) {
}
::view-transition-new(.slide-in) {
}
```

未来，CSS 库可能会添加使用 View Transition 类的内置动画，使其更易使用。

## 使用方式 {#usage}

### 为元素进入与退出添加动画 {#animating-an-element-on-enter}

当一次 Transition 中的组件添加或移除了 `<ViewTransition>` 时，会触发 Enter/Exit Transition：

```js {3}
function Child() {
  return (
    <ViewTransition enter="auto" exit="auto" default="none">
      <div>Hi</div>
    </ViewTransition>
  );
}

function Parent() {
  const [show, setShow] = useState();
  if (show) {
    return <Child />;
  }
  return null;
}
```

调用 `setShow` 时，`show` 切换为 `true`，渲染 `Child` 组件。当在 `startTransition` 内调用 `setShow`，且 `Child` 在其他任何 DOM 节点之前渲染 `ViewTransition` 时，就会触发 `enter` 动画。

当 `show` 切换回 `false`，则触发 `exit` 动画。

```js src/Video.js hidden
function Thumbnail({video, children}) {
  return (
    <div
      aria-hidden="true"
      tabIndex={-1}
      className={`thumbnail ${video.image}`}
    />
  );
}

export function Video({video}) {
  return (
    <div className="video">
      <div className="link">
        <Thumbnail video={video}></Thumbnail>
        <div className="info">
          <div className="video-title">{video.title}</div>
          <div className="video-description">{video.description}</div>
        </div>
      </div>
    </div>
  );
}
```

```js
import {ViewTransition, useState, startTransition} from 'react';
import {Video} from './Video';
import videos from './data';

function Item() {
  return (
    <ViewTransition enter="auto" exit="auto" default="none">
      <Video video={videos[0]} />
    </ViewTransition>
  );
}

export default function Component() {
  const [showItem, setShowItem] = useState(false);
  return (
    <>
      <button
        onClick={() => {
          startTransition(() => {
            setShowItem((prev) => !prev);
          });
        }}>
        {showItem ? '➖' : '➕'}
      </button>

      {showItem ? <Item /> : null}
    </>
  );
}
```

```js src/data.js hidden
export default [
  {
    id: '1',
    title: 'First video',
    description: 'Video description',
    image: 'blue',
  },
];
```

```css
#root {
  display: flex;
  flex-direction: column;
  align-items: center;
  min-height: 200px;
}
button {
  border: none;
  border-radius: 50%;
  width: 50px;
  height: 50px;
  display: flex;
  justify-content: center;
  align-items: center;
  background-color: #f0f8ff;
  color: white;
  font-size: 20px;
  cursor: pointer;
  transition: background-color 0.3s, border 0.3s;
}
button:hover {
  border: 2px solid #ccc;
  background-color: #e0e8ff;
}
.thumbnail {
  position: relative;
  aspect-ratio: 16 / 9;
  display: flex;
  overflow: hidden;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  border-radius: 0.5rem;
  outline-offset: 2px;
  width: 8rem;
  vertical-align: middle;
  background-color: #ffffff;
  background-size: cover;
  user-select: none;
}
.thumbnail.blue {
  background-image: conic-gradient(at top right, #c76a15, #087ea4, #2b3491);
}
.video {
  display: flex;
  flex-direction: row;
  gap: 0.75rem;
  align-items: center;
  margin-top: 1em;
}
.video .link {
  display: flex;
  flex-direction: row;
  flex: 1 1 0;
  gap: 0.125rem;
  outline-offset: 4px;
  cursor: pointer;
}
.video .info {
  display: flex;
  flex-direction: column;
  justify-content: center;
  margin-left: 8px;
  gap: 0.125rem;
}
.video .info:hover {
  text-decoration: underline;
}
.video-title {
  font-size: 15px;
  line-height: 1.25;
  font-weight: 700;
  color: #23272f;
}
.video-description {
  color: #5e687e;
  font-size: 13px;
}
```

```json package.json hidden
{
  "dependencies": {
    "react": "19.3.0-canary-f1f7ed2a-20260904",
    "react-dom": "19.3.0-canary-f1f7ed2a-20260904",
    "react-scripts": "latest"
  }
}
```

:::info[交互示例]
[在 React 官方原文章节中运行、编辑此示例](https://react.dev/reference/react/ViewTransition#animating-an-element-on-enter)。
:::

:::warning[易错点]

#### 只有顶层 ViewTransition 才会播放进入/退出动画 {#only-top-level-viewtransition-animates-on-exit-enter}

只有 `<ViewTransition>` 放置在任意 DOM 节点*之前*时，它才会激活 exit/enter。

如果有 `<div>` 位于 `<ViewTransition>` 上方，则不会触发 exit/enter 动画：

```js [3, 5]
function Item() {
  return (
    <div> {/* 🚩<div> above <ViewTransition> breaks exit/enter */}
      <ViewTransition enter="auto" exit="auto" default="none">
        <Video video={videos[0]} />
      </ViewTransition>
    </div>
  );
}
```

这一约束可以防止动画涉及的元素过多或过少而导致的微妙错误。

:::

### 结合 Activity 播放进入/退出动画 {#animating-enter-exit-with-activity}

如果想在保留组件状态的同时为其出入场添加动画，或者为动画预渲染内容，可以使用 [`<Activity>`](/zh-doc-react/reference/react/Activity/)。当 `<Activity>` 内的 `<ViewTransition>` 变为可见时，会激活 `enter` 动画；变为隐藏时则激活 `exit` 动画：

```js
<Activity mode={isVisible ? 'visible' : 'hidden'}>
  <ViewTransition enter="auto" exit="auto">
    <Counter />
  </ViewTransition>
</Activity>

```

下面的示例中，`Counter` 有一个带内部状态的计数器。试着增加计数值、隐藏它，再次显示它。侧边栏播放进入及退出动画时，计数器的值仍被保留：

```js
import { Activity, ViewTransition, useState, startTransition } from 'react';

export default function App() {
  const [show, setShow] = useState(true);
  return (
    <div className="layout">
      <Toggle show={show} setShow={setShow} />
      <Activity mode={show ? 'visible' : 'hidden'}>
        <ViewTransition enter="auto" exit="auto" default="none">
          <Counter />
        </ViewTransition>
      </Activity>
    </div>
  );
}
function Toggle({show, setShow}) {
  return (
    <button
      className="toggle"
      onClick={() => {
        startTransition(() => {
          setShow(s => !s);
        });
      }}>
      {show ? 'Hide' : 'Show'}
    </button>
  )
}
function Counter() {
  const [count, setCount] = useState(0);
  return (
    <div className="counter">
      <h2>Counter</h2>
      <p>Count: {count}</p>
      <button onClick={() => setCount(count + 1)}>
        Increment
      </button>
    </div>
  );
}

```

```css
.layout {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 10px;
  min-height: 200px;
}
.counter {
  padding: 15px;
  background: #f0f4f8;
  border-radius: 8px;
  width: 200px;
}
.counter h2 {
  margin: 0 0 10px 0;
  font-size: 16px;
}
.counter p {
  margin: 0 0 10px 0;
}
.toggle {
  padding: 8px 16px;
  border: 1px solid #ccc;
  border-radius: 6px;
  background: #f0f8ff;
  cursor: pointer;
  font-size: 14px;
}
.toggle:hover {
  background: #e0e8ff;
}
.counter button {
  padding: 4px 12px;
  border: 1px solid #ccc;
  border-radius: 4px;
  background: white;
  cursor: pointer;
}
```

```json package.json hidden
{
  "dependencies": {
    "react": "19.3.0-canary-f1f7ed2a-20260904",
    "react-dom": "19.3.0-canary-f1f7ed2a-20260904",
    "react-scripts": "latest"
  }
}
```

:::info[交互示例]
[在 React 官方原文章节中运行、编辑此示例](https://react.dev/reference/react/ViewTransition#animating-enter-exit-with-activity)。
:::

没有 `<Activity>` 时，每次侧边栏重新出现，计数器都会重置为 `0`。

### 为共享元素添加动画 {#animating-a-shared-element}

通常我们不建议为 `<ViewTransition>` 指定名称，而是让 React 自动分配名称。需要指定名称的原因是，当一棵组件树卸载、另一棵同时挂载时，希望在完全不同的组件之间进行动画过渡，以保持连续性。

```js
<ViewTransition name={UNIQUE_NAME}>
  <Child />
</ViewTransition>
```

当一棵组件树卸载、另一棵挂载时，如果卸载树和挂载树中存在一对同名元素，它们就会同时触发 "share" 动画。动画从卸载的一端过渡到挂载的一端。

与 exit/enter 动画不同，这些元素可以位于被删除/挂载组件树的深层位置。如果某个 `<ViewTransition>` 同时符合 exit/enter 条件，则 "share" 动画优先。

如果 Transition 先卸载其中一端，然后导致显示 `<Suspense>` 备用界面，最后才挂载新的同名元素，则不会发生共享元素过渡。

```js
import {ViewTransition, useState, startTransition} from 'react';
import {Video, Thumbnail, FullscreenVideo} from './Video';
import videos from './data';

export default function Component() {
  const [fullscreen, setFullscreen] = useState(false);
  if (fullscreen) {
    return (
      <FullscreenVideo
        video={videos[0]}
        onExit={() => startTransition(() => setFullscreen(false))}
      />
    );
  }
  return (
    <Video
      video={videos[0]}
      onClick={() => startTransition(() => setFullscreen(true))}
    />
  );
}
```

```js src/Video.js
import {ViewTransition} from 'react';

const THUMBNAIL_NAME = 'video-thumbnail';

export function Thumbnail({video, children}) {
  return (
    <ViewTransition name={THUMBNAIL_NAME}>
      <div
        aria-hidden="true"
        tabIndex={-1}
        className={`thumbnail ${video.image}`}
      />
    </ViewTransition>
  );
}

export function Video({video, onClick}) {
  return (
    <div className="video">
      <div className="link" onClick={onClick}>
        <Thumbnail video={video} />
        <div className="info">
          <div className="video-title">{video.title}</div>
          <div className="video-description">{video.description}</div>
        </div>
      </div>
    </div>
  );
}

export function FullscreenVideo({video, onExit}) {
  return (
    <div className="fullscreenLayout">
      <ViewTransition name={THUMBNAIL_NAME}>
        <div
          aria-hidden="true"
          tabIndex={-1}
          className={`thumbnail ${video.image} fullscreen`}
        />
        <button className="close-button" onClick={onExit}>
          ✖
        </button>
      </ViewTransition>
    </div>
  );
}
```

```js src/data.js hidden
export default [
  {
    id: '1',
    title: 'First video',
    description: 'Video description',
    image: 'blue',
  },
];
```

```css
#root {
  display: flex;
  flex-direction: column;
  align-items: center;
  height: 300px;
}
button {
  border: none;
  border-radius: 50%;
  width: 50px;
  height: 50px;
  display: flex;
  justify-content: center;
  align-items: center;
  background-color: #f0f8ff;
  color: white;
  font-size: 20px;
  cursor: pointer;
  transition: background-color 0.3s, border 0.3s;
}
button:hover {
  border: 2px solid #ccc;
  background-color: #e0e8ff;
}
.thumbnail {
  position: relative;
  aspect-ratio: 16 / 9;
  display: flex;
  overflow: hidden;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  border-radius: 0.5rem;
  outline-offset: 2px;
  width: 8rem;
  vertical-align: middle;
  background-color: #ffffff;
  background-size: cover;
  user-select: none;
}
.thumbnail.blue {
  background-image: conic-gradient(at top right, #c76a15, #087ea4, #2b3491);
}
.thumbnail.red {
  background-image: conic-gradient(at top right, #c76a15, #a6423a, #2b3491);
}
.thumbnail.fullscreen {
  width: 100%;
}
.video {
  display: flex;
  flex-direction: row;
  gap: 0.75rem;
  align-items: center;
  margin-top: 1em;
}
.video .link {
  display: flex;
  flex-direction: row;
  flex: 1 1 0;
  gap: 0.125rem;
  outline-offset: 4px;
  cursor: pointer;
}
.video .info {
  display: flex;
  flex-direction: column;
  justify-content: center;
  margin-left: 8px;
  gap: 0.125rem;
}
.video .info:hover {
  text-decoration: underline;
}
.video-title {
  font-size: 15px;
  line-height: 1.25;
  font-weight: 700;
  color: #23272f;
}
.video-description {
  color: #5e687e;
  font-size: 13px;
}
.fullscreenLayout {
  position: relative;
  height: 100%;
  width: 100%;
}
.close-button {
  position: absolute;
  top: 10px;
  right: 10px;
  color: black;
}
@keyframes progress-animation {
  from {
    width: 0;
  }
  to {
    width: 100%;
  }
}
```

```json package.json hidden
{
  "dependencies": {
    "react": "19.3.0-canary-f1f7ed2a-20260904",
    "react-dom": "19.3.0-canary-f1f7ed2a-20260904",
    "react-scripts": "latest"
  }
}
```

:::info[交互示例]
[在 React 官方原文章节中运行、编辑此示例](https://react.dev/reference/react/ViewTransition#animating-a-shared-element)。
:::

:::info
如果配对中的挂载端或卸载端有任意一端处于视口之外，则不会形成配对。这样可确保滚动时元素不会飞入或飞出视口，而是单独作为常规的 enter/exit 动画处理。

同一组件实例改变位置时不会出现上述情况，这时会触发 "update" 动画。即使某一位置处于视口之外，也会播放动画。

有一种已知情况：如果某个位于深层、即将卸载的 `<ViewTransition>` 处于视口内，而挂载端不在视口内，那么即使卸载端位于深层，也会作为独立的 "exit" 动画播放，而不是成为父级动画的一部分。
:::

:::warning[易错点]
必须确保整个应用中任意时刻只挂载一个使用相同名称的元素。因此，需要为名称使用唯一的命名空间，以避免冲突。为了确保这一点，可以在独立模块中添加常量并将其导入。

```js
export const MY_NAME = "my-globally-unique-name";
import {MY_NAME} from './shared-name';
...
<ViewTransition name={MY_NAME}>
```

:::

### 为列表项重新排序添加动画 {#animating-reorder-of-items-in-a-list}

```js
items.map((item) => <Component key={item.id} item={item} />);
```

列表重新排序而不更新内容时，如果列表中的每一个 `<ViewTransition>` 都位于 DOM 节点外侧，就会触发各自的 "update" 动画。这与 enter/exit 动画类似。

这意味着以下代码会在这个 `<ViewTransition>` 上触发动画：

```js
function Component() {
  return (
    <ViewTransition>
      <div>...</div>
    </ViewTransition>
  );
}
```

```js src/Video.js hidden
function Thumbnail({video}) {
  return (
    <div
      aria-hidden="true"
      tabIndex={-1}
      className={`thumbnail ${video.image}`}
    />
  );
}

export function Video({video}) {
  return (
    <div className="video">
      <div className="link">
        <Thumbnail video={video}></Thumbnail>
        <div className="info">
          <div className="video-title">{video.title}</div>
          <div className="video-description">{video.description}</div>
        </div>
      </div>
    </div>
  );
}
```

```js
import {ViewTransition, useState, startTransition} from 'react';
import {Video} from './Video';
import videos from './data';

export default function Component() {
  const [orderedVideos, setOrderedVideos] = useState(videos);
  const reorder = () => {
    startTransition(() => {
      setOrderedVideos((prev) => {
        return [...prev.sort(() => Math.random() - 0.5)];
      });
    });
  };
  return (
    <>
      <button onClick={reorder}>🎲</button>
      <div className="listContainer">
        {orderedVideos.map((video, i) => {
          return (
            <ViewTransition key={video.title}>
              <Video video={video} />
            </ViewTransition>
          );
        })}
      </div>
    </>
  );
}
```

```js src/data.js hidden
export default [
  {
    id: '1',
    title: 'First video',
    description: 'Video description',
    image: 'blue',
  },
  {
    id: '2',
    title: 'Second video',
    description: 'Video description',
    image: 'red',
  },
  {
    id: '3',
    title: 'Third video',
    description: 'Video description',
    image: 'green',
  },
  {
    id: '4',
    title: 'Fourth video',
    description: 'Video description',
    image: 'purple',
  },
];
```

```css
#root {
  display: flex;
  flex-direction: column;
  align-items: center;
  min-height: 150px;
}
button {
  border: none;
  border-radius: 50%;
  width: 50px;
  height: 50px;
  display: flex;
  justify-content: center;
  align-items: center;
  background-color: #f0f8ff;
  color: white;
  font-size: 20px;
  cursor: pointer;
  transition: background-color 0.3s, border 0.3s;
}
button:hover {
  border: 2px solid #ccc;
  background-color: #e0e8ff;
}
.thumbnail {
  position: relative;
  aspect-ratio: 16 / 9;
  display: flex;
  overflow: hidden;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  border-radius: 0.5rem;
  outline-offset: 2px;
  width: 8rem;
  vertical-align: middle;
  background-color: #ffffff;
  background-size: cover;
  user-select: none;
}
.thumbnail.blue {
  background-image: conic-gradient(at top right, #c76a15, #087ea4, #2b3491);
}
.thumbnail.red {
  background-image: conic-gradient(at top right, #c76a15, #a6423a, #2b3491);
}
.thumbnail.green {
  background-image: conic-gradient(at top right, #c76a15, #388f7f, #2b3491);
}
.thumbnail.purple {
  background-image: conic-gradient(at top right, #c76a15, #575fb7, #2b3491);
}
.video {
  display: flex;
  flex-direction: row;
  gap: 0.75rem;
  align-items: center;
  margin-top: 1em;
}
.video .link {
  display: flex;
  flex-direction: row;
  flex: 1 1 0;
  gap: 0.125rem;
  outline-offset: 4px;
}
.video .info {
  display: flex;
  flex-direction: column;
  justify-content: center;
  margin-left: 8px;
  gap: 0.125rem;
}
.video .info:hover {
  text-decoration: underline;
}
.video-title {
  font-size: 15px;
  line-height: 1.25;
  font-weight: 700;
  color: #23272f;
}
.video-description {
  color: #5e687e;
  font-size: 13px;
}
```

```json package.json hidden
{
  "dependencies": {
    "react": "19.3.0-canary-f1f7ed2a-20260904",
    "react-dom": "19.3.0-canary-f1f7ed2a-20260904",
    "react-scripts": "latest"
  }
}
```

:::info[交互示例]
[在 React 官方原文章节中运行、编辑此示例](https://react.dev/reference/react/ViewTransition#animating-reorder-of-items-in-a-list)。
:::

但下面的代码不会为每个列表项单独添加动画：

```js
function Component() {
  return (
    <div>
      <ViewTransition>...</ViewTransition>
    </div>
  );
}
```

相反，任何父级 `<ViewTransition>` 都会进行交叉淡入淡出。在此情况下，如果不存在父级 `<ViewTransition>`，就不会有动画。

```js src/Video.js hidden
function Thumbnail({video}) {
  return (
    <div
      aria-hidden="true"
      tabIndex={-1}
      className={`thumbnail ${video.image}`}
    />
  );
}

export function Video({video}) {
  return (
    <div className="video">
      <div className="link">
        <Thumbnail video={video}></Thumbnail>
        <div className="info">
          <div className="video-title">{video.title}</div>
          <div className="video-description">{video.description}</div>
        </div>
      </div>
    </div>
  );
}
```

```js
import {ViewTransition, useState, startTransition} from 'react';
import {Video} from './Video';
import videos from './data';

export default function Component() {
  const [orderedVideos, setOrderedVideos] = useState(videos);
  const reorder = () => {
    startTransition(() => {
      setOrderedVideos((prev) => {
        return [...prev.sort(() => Math.random() - 0.5)];
      });
    });
  };
  return (
    <>
      <button onClick={reorder}>🎲</button>
      <ViewTransition>
        <div className="listContainer">
          {orderedVideos.map((video, i) => {
            return <Video video={video} key={video.title} />;
          })}
        </div>
      </ViewTransition>
    </>
  );
}
```

```js src/data.js hidden
export default [
  {
    id: '1',
    title: 'First video',
    description: 'Video description',
    image: 'blue',
  },
  {
    id: '2',
    title: 'Second video',
    description: 'Video description',
    image: 'red',
  },
  {
    id: '3',
    title: 'Third video',
    description: 'Video description',
    image: 'green',
  },
  {
    id: '4',
    title: 'Fourth video',
    description: 'Video description',
    image: 'purple',
  },
];
```

```css
#root {
  display: flex;
  flex-direction: column;
  align-items: center;
  min-height: 150px;
}
button {
  border: none;
  border-radius: 50%;
  width: 50px;
  height: 50px;
  display: flex;
  justify-content: center;
  align-items: center;
  background-color: #f0f8ff;
  color: white;
  font-size: 20px;
  cursor: pointer;
  transition: background-color 0.3s, border 0.3s;
}
button:hover {
  border: 2px solid #ccc;
  background-color: #e0e8ff;
}
.thumbnail {
  position: relative;
  aspect-ratio: 16 / 9;
  display: flex;
  overflow: hidden;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  border-radius: 0.5rem;
  outline-offset: 2px;
  width: 8rem;
  vertical-align: middle;
  background-color: #ffffff;
  background-size: cover;
  user-select: none;
}
.thumbnail.blue {
  background-image: conic-gradient(at top right, #c76a15, #087ea4, #2b3491);
}
.thumbnail.red {
  background-image: conic-gradient(at top right, #c76a15, #a6423a, #2b3491);
}
.thumbnail.green {
  background-image: conic-gradient(at top right, #c76a15, #388f7f, #2b3491);
}
.thumbnail.purple {
  background-image: conic-gradient(at top right, #c76a15, #575fb7, #2b3491);
}
.video {
  display: flex;
  flex-direction: row;
  gap: 0.75rem;
  align-items: center;
  margin-top: 1em;
}
.video .link {
  display: flex;
  flex-direction: row;
  flex: 1 1 0;
  gap: 0.125rem;
  outline-offset: 4px;
}
.video .info {
  display: flex;
  flex-direction: column;
  justify-content: center;
  margin-left: 8px;
  gap: 0.125rem;
}
.video .info:hover {
  text-decoration: underline;
}
.video-title {
  font-size: 15px;
  line-height: 1.25;
  font-weight: 700;
  color: #23272f;
}
.video-description {
  color: #5e687e;
  font-size: 13px;
}
```

```json package.json hidden
{
  "dependencies": {
    "react": "19.3.0-canary-f1f7ed2a-20260904",
    "react-dom": "19.3.0-canary-f1f7ed2a-20260904",
    "react-scripts": "latest"
  }
}
```

:::info[交互示例]
[在 React 官方原文章节中运行、编辑此示例](https://react.dev/reference/react/ViewTransition#animating-reorder-of-items-in-a-list)。
:::

因此，如果希望在列表中让组件自行控制重新排序的动画，就可能需要避免包装元素：

```
items.map(item => <div><Component key={item.id} item={item} /></div>)
```

如果其中一项更新了尺寸，导致其相邻元素尺寸也发生变化，上述规则同样适用：它的同级 `<ViewTransition>` 也会参与动画，但前提是它们是直接相邻的元素。

这意味着，某次更新引起大量重新布局时，React 不会为页面上每个 `<ViewTransition>` 单独播放动画。那会产生许多干扰注意力的动画，让用户无法聚焦实际发生的变化。因此，React 在决定何时触发独立动画时更为保守。

:::warning[易错点]
重新排序列表时，应正确使用 key 来保留身份。看起来似乎可以利用 "name"（共享元素过渡）为重新排序播放动画，但如果其中一端在视口之外，就不会触发共享元素过渡。为重新排序制作动画时，通常仍希望展示它移动到了视口之外的位置。
:::

### 为 Suspense 内容的揭示添加动画 {#animating-from-suspense-content}

与任何 Transition 一样，React 在运行动画前会等待数据以及新 CSS（`<link rel="stylesheet" precedence="...">`）。`<ViewTransition>` 还会等待新字体和可见图片加载最多 500 ms，避免它们在动画开始后突然闪现。参见 Suspense 页面中的[等待字体](/zh-doc-react/reference/react/Suspense/#waiting-for-a-font-to-load)与[等待图片](/zh-doc-react/reference/react/Suspense/#waiting-for-an-image-to-load)示例。

如果内容位于一个新的 Suspense 边界内，React 会首先展示备用界面。边界完成加载后，`<ViewTransition>` 会为内容的揭示播放动画。

根据 `<ViewTransition>` 的放置位置，可以通过两种方式为 Suspense 边界添加动画：

**Update（更新）：**

```
<ViewTransition>
  <Suspense fallback={<A />}>
    <B />
  </Suspense>
</ViewTransition>
```

此场景下，当内容从 A 切换到 B 时，会被当作一次 "update"，并在适用时使用相应的类。A 与 B 都会取得相同的 view-transition-name，因此默认表现为交叉淡入淡出。

```js src/Video.js hidden
function Thumbnail({video, children}) {
  return (
    <div
      aria-hidden="true"
      tabIndex={-1}
      className={`thumbnail ${video.image}`}
    />
  );
}

export function Video({video}) {
  return (
    <div className="video">
      <div className="link">
        <Thumbnail video={video}></Thumbnail>
        <div className="info">
          <div className="video-title">{video.title}</div>
          <div className="video-description">{video.description}</div>
        </div>
      </div>
    </div>
  );
}

export function VideoPlaceholder() {
  const video = {image: 'loading'};
  return (
    <div className="video">
      <div className="link">
        <Thumbnail video={video}></Thumbnail>
        <div className="info">
          <div className="video-title loading" />
          <div className="video-description loading" />
        </div>
      </div>
    </div>
  );
}
```

```js
import { ViewTransition, Suspense, useState } from 'react';
import {Video, VideoPlaceholder} from './Video';
import {useLazyVideoData} from './data';

function LazyVideo() {
  const video = useLazyVideoData();
  return <Video video={video} />;
}

export default function Component() {
  const [showItem, setShowItem] = useState(false);
  return (
    <>
      <button onClick={() => setShowItem((prev) => !prev)}>
        {showItem ? '➖' : '➕'}
      </button>
      {showItem ? (
        <ViewTransition>
          <Suspense fallback={<VideoPlaceholder />}>
            <LazyVideo />
          </Suspense>
        </ViewTransition>
      ) : null}
    </>
  );
}
```

```js src/data.js hidden
import {use} from 'react';

let cache = null;

function fetchVideo() {
  if (!cache) {
    cache = new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          id: '1',
          title: 'First video',
          description: 'Video description',
          image: 'blue',
        });
      }, 1000);
    });
  }
  return cache;
}

export function useLazyVideoData() {
  return use(fetchVideo());
}
```

```css
#root {
  display: flex;
  flex-direction: column;
  align-items: center;
  min-height: 200px;
}
button {
  border: none;
  border-radius: 50%;
  width: 50px;
  height: 50px;
  display: flex;
  justify-content: center;
  align-items: center;
  background-color: #f0f8ff;
  color: white;
  font-size: 20px;
  cursor: pointer;
  transition: background-color 0.3s, border 0.3s;
}
button:hover {
  border: 2px solid #ccc;
  background-color: #e0e8ff;
}
.thumbnail {
  position: relative;
  aspect-ratio: 16 / 9;
  display: flex;
  overflow: hidden;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  border-radius: 0.5rem;
  outline-offset: 2px;
  width: 8rem;
  vertical-align: middle;
  background-color: #ffffff;
  background-size: cover;
  user-select: none;
}
.thumbnail.blue {
  background-image: conic-gradient(at top right, #c76a15, #087ea4, #2b3491);
}
.loading {
  background-image: linear-gradient(
    90deg,
    rgba(173, 216, 230, 0.3) 25%,
    rgba(135, 206, 250, 0.5) 50%,
    rgba(173, 216, 230, 0.3) 75%
  );
  background-size: 200% 100%;
  animation: shimmer 1.5s infinite;
}
@keyframes shimmer {
  0% {
    background-position: -200% 0;
  }
  100% {
    background-position: 200% 0;
  }
}
.video {
  display: flex;
  flex-direction: row;
  gap: 0.75rem;
  align-items: center;
  margin-top: 1em;
}
.video .link {
  display: flex;
  flex-direction: row;
  flex: 1 1 0;
  gap: 0.125rem;
  outline-offset: 4px;
  cursor: pointer;
}
.video .info {
  display: flex;
  flex-direction: column;
  justify-content: center;
  margin-left: 8px;
  gap: 0.125rem;
}
.video .info:hover {
  text-decoration: underline;
}
.video-title {
  font-size: 15px;
  line-height: 1.25;
  font-weight: 700;
  color: #23272f;
}
.video-title.loading {
  height: 20px;
  width: 80px;
  border-radius: 0.5rem;
}
.video-description {
  color: #5e687e;
  font-size: 13px;
  border-radius: 0.5rem;
}
.video-description.loading {
  height: 15px;
  width: 100px;
}
```

```json package.json hidden
{
  "dependencies": {
    "react": "19.3.0",
    "react-dom": "19.3.0",
    "react-scripts": "latest"
  }
}
```

:::info[交互示例]
[在 React 官方原文章节中运行、编辑此示例](https://react.dev/reference/react/ViewTransition#animating-from-suspense-content)。
:::

**Enter/Exit（进入/退出）：**

```
<Suspense fallback={<ViewTransition><A /></ViewTransition>}>
  <ViewTransition><B /></ViewTransition>
</Suspense>
```

此场景下，存在两个各自拥有 `view-transition-name` 的独立 ViewTransition 实例。它会被视为 `<A>` 的 "exit" 和 `<B>` 的 "enter"。

你可以根据 `<ViewTransition>` 边界的不同放置位置实现不同效果。

### 退出某种动画 {#opting-out-of-an-animation}

有时需要包裹一个大型的现有组件（例如整个页面），并希望为特定更新（例如切换主题）播放动画。但并不希望整个页面中的所有更新，在更新发生时都参与交叉淡入淡出。尤其是在逐步添加更多动画的时候。

可以使用 "none" 类退出某种动画。将子组件包裹在一个 "none" 中，就可以禁用它们更新时的动画，而父组件仍然能够触发动画。

```js
<ViewTransition>
  <div className={theme}>
    <ViewTransition update="none">{children}</ViewTransition>
  </div>
</ViewTransition>
```

这样，只有主题改变时才会播放动画，仅子组件更新时不会播放。子组件仍然可以通过自身的 `<ViewTransition>` 重新加入动画，不过至少现在需要手动指定。

### 自定义动画 {#customizing-animations}

默认情况下，`<ViewTransition>` 包含来自浏览器的默认交叉淡入淡出效果。

要自定义动画，可以给 `<ViewTransition>` 组件提供 props，根据 `<ViewTransition>` 的激活方式指定使用哪些动画。

例如，可以减慢默认交叉淡入淡出动画的速度：

```js
<ViewTransition default="slow-fade">
  <Video />
</ViewTransition>
```

并在 CSS 中通过 View Transition 类定义 slow-fade：

```css
::view-transition-old(.slow-fade) {
  animation-duration: 500ms;
}

::view-transition-new(.slow-fade) {
  animation-duration: 500ms;
}
```

```js src/Video.js hidden
function Thumbnail({video, children}) {
  return (
    <div
      aria-hidden="true"
      tabIndex={-1}
      className={`thumbnail ${video.image}`}
    />
  );
}

export function Video({video}) {
  return (
    <div className="video">
      <div className="link">
        <Thumbnail video={video}></Thumbnail>

        <div className="info">
          <div className="video-title">{video.title}</div>
          <div className="video-description">{video.description}</div>
        </div>
      </div>
    </div>
  );
}
```

```js
import {ViewTransition, useState, startTransition} from 'react';
import {Video} from './Video';
import videos from './data';

function Item() {
  return (
    <ViewTransition default="slow-fade">
      <Video video={videos[0]} />
    </ViewTransition>
  );
}

export default function Component() {
  const [showItem, setShowItem] = useState(false);
  return (
    <>
      <button
        onClick={() => {
          startTransition(() => {
            setShowItem((prev) => !prev);
          });
        }}>
        {showItem ? '➖' : '➕'}
      </button>

      {showItem ? <Item /> : null}
    </>
  );
}
```

```js src/data.js hidden
export default [
  {
    id: '1',
    title: 'First video',
    description: 'Video description',
    image: 'blue',
  },
];
```

```css
::view-transition-old(.slow-fade) {
  animation-duration: 500ms;
}

::view-transition-new(.slow-fade) {
  animation-duration: 500ms;
}

#root {
  display: flex;
  flex-direction: column;
  align-items: center;
  min-height: 200px;
}
button {
  border: none;
  border-radius: 50%;
  width: 50px;
  height: 50px;
  display: flex;
  justify-content: center;
  align-items: center;
  background-color: #f0f8ff;
  color: white;
  font-size: 20px;
  cursor: pointer;
  transition: background-color 0.3s, border 0.3s;
}
button:hover {
  border: 2px solid #ccc;
  background-color: #e0e8ff;
}
.thumbnail {
  position: relative;
  aspect-ratio: 16 / 9;
  display: flex;
  overflow: hidden;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  border-radius: 0.5rem;
  outline-offset: 2px;
  width: 8rem;
  vertical-align: middle;
  background-color: #ffffff;
  background-size: cover;
  user-select: none;
}
.thumbnail.blue {
  background-image: conic-gradient(at top right, #c76a15, #087ea4, #2b3491);
}
.video {
  display: flex;
  flex-direction: row;
  gap: 0.75rem;
  align-items: center;
  margin-top: 1em;
}
.video .link {
  display: flex;
  flex-direction: row;
  flex: 1 1 0;
  gap: 0.125rem;
  outline-offset: 4px;
  cursor: pointer;
}
.video .info {
  display: flex;
  flex-direction: column;
  justify-content: center;
  margin-left: 8px;
  gap: 0.125rem;
}
.video .info:hover {
  text-decoration: underline;
}
.video-title {
  font-size: 15px;
  line-height: 1.25;
  font-weight: 700;
  color: #23272f;
}
.video-description {
  color: #5e687e;
  font-size: 13px;
}
```

```json package.json hidden
{
  "dependencies": {
    "react": "19.3.0-canary-f1f7ed2a-20260904",
    "react-dom": "19.3.0-canary-f1f7ed2a-20260904",
    "react-scripts": "latest"
  }
}
```

:::info[交互示例]
[在 React 官方原文章节中运行、编辑此示例](https://react.dev/reference/react/ViewTransition#customizing-animations)。
:::

除了设置 `default`，还可以分别为 `enter`、`exit`、`update` 和 `share` 动画提供配置。

```js src/Video.js hidden
function Thumbnail({video, children}) {
  return (
    <div
      aria-hidden="true"
      tabIndex={-1}
      className={`thumbnail ${video.image}`}
    />
  );
}

export function Video({video}) {
  return (
    <div className="video">
      <div className="link">
        <Thumbnail video={video}></Thumbnail>

        <div className="info">
          <div className="video-title">{video.title}</div>
          <div className="video-description">{video.description}</div>
        </div>
      </div>
    </div>
  );
}
```

```js
import {ViewTransition, useState, startTransition} from 'react';
import {Video} from './Video';
import videos from './data';

function Item() {
  return (
    <ViewTransition enter="slide-in" exit="slide-out">
      <Video video={videos[0]} />
    </ViewTransition>
  );
}

export default function Component() {
  const [showItem, setShowItem] = useState(false);
  return (
    <>
      <button
        onClick={() => {
          startTransition(() => {
            setShowItem((prev) => !prev);
          });
        }}>
        {showItem ? '➖' : '➕'}
      </button>

      {showItem ? <Item /> : null}
    </>
  );
}
```

```js src/data.js hidden
export default [
  {
    id: '1',
    title: 'First video',
    description: 'Video description',
    image: 'blue',
  },
];
```

```css
::view-transition-old(.slide-in) {
  animation-name: slideOutRight;
  animation-duration: 500ms;
  animation-timing-function: ease-in-out;
}

::view-transition-new(.slide-in) {
  animation-name: slideInRight;
  animation-duration: 500ms;
  animation-timing-function: ease-in-out;
}

::view-transition-old(.slide-out) {
  animation-name: slideOutLeft;
  animation-duration: 500ms;
  animation-timing-function: ease-in-out;
}

::view-transition-new(.slide-out) {
  animation-name: slideInLeft;
  animation-duration: 500ms;
  animation-timing-function: ease-in-out;
}

@keyframes slideOutLeft {
  from {
    transform: translateX(0);
    opacity: 1;
  }
  to {
    transform: translateX(-100%);
    opacity: 0;
  }
}

@keyframes slideInLeft {
  from {
    transform: translateX(-100%);
    opacity: 0;
  }
  to {
    transform: translateX(0);
    opacity: 1;
  }
}

@keyframes slideOutRight {
  from {
    transform: translateX(0);
    opacity: 1;
  }
  to {
    transform: translateX(100%);
    opacity: 0;
  }
}

@keyframes slideInRight {
  from {
    transform: translateX(100%);
    opacity: 0;
  }
  to {
    transform: translateX(0);
    opacity: 1;
  }
}

@keyframes slideInRight {
  from {
    transform: translateX(100%);
    opacity: 0;
  }
  to {
    transform: translateX(0);
    opacity: 1;
  }
}

#root {
  display: flex;
  flex-direction: column;
  align-items: center;
  min-height: 200px;
}
button {
  border: none;
  border-radius: 50%;
  width: 50px;
  height: 50px;
  display: flex;
  justify-content: center;
  align-items: center;
  background-color: #f0f8ff;
  color: white;
  font-size: 20px;
  cursor: pointer;
  transition: background-color 0.3s, border 0.3s;
}
button:hover {
  border: 2px solid #ccc;
  background-color: #e0e8ff;
}
.thumbnail {
  position: relative;
  aspect-ratio: 16 / 9;
  display: flex;
  overflow: hidden;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  border-radius: 0.5rem;
  outline-offset: 2px;
  width: 8rem;
  vertical-align: middle;
  background-color: #ffffff;
  background-size: cover;
  user-select: none;
}
.thumbnail.blue {
  background-image: conic-gradient(at top right, #c76a15, #087ea4, #2b3491);
}
.video {
  display: flex;
  flex-direction: row;
  gap: 0.75rem;
  align-items: center;
  margin-top: 1em;
}
.video .link {
  display: flex;
  flex-direction: row;
  flex: 1 1 0;
  gap: 0.125rem;
  outline-offset: 4px;
  cursor: pointer;
}
.video .info {
  display: flex;
  flex-direction: column;
  justify-content: center;
  margin-left: 8px;
  gap: 0.125rem;
}
.video .info:hover {
  text-decoration: underline;
}
.video-title {
  font-size: 15px;
  line-height: 1.25;
  font-weight: 700;
  color: #23272f;
}
.video-description {
  color: #5e687e;
  font-size: 13px;
}
```

```json package.json hidden
{
  "dependencies": {
    "react": "19.3.0-canary-f1f7ed2a-20260904",
    "react-dom": "19.3.0-canary-f1f7ed2a-20260904",
    "react-scripts": "latest"
  }
}
```

:::info[交互示例]
[在 React 官方原文章节中运行、编辑此示例](https://react.dev/reference/react/ViewTransition#customizing-animations)。
:::

### 使用类型自定义动画 {#customizing-animations-with-types}

可以使用 [`addTransitionType`](/zh-doc-react/reference/react/addTransitionType/) API，在某个特定触发条件下激活特定的 Transition 类型时，给子元素添加类名。这使你能为每种 Transition 类型定制动画。

例如，为所有前进和后退导航自定义动画：

```js
<ViewTransition
  default={{
    'navigation-back': 'slide-right',
    'navigation-forward': 'slide-left',
  }}>
  <div>...</div>
</ViewTransition>;

// in your router:
startTransition(() => {
  addTransitionType('navigation-' + navigationType);
});
```

当 ViewTransition 激活 "navigation-back" 动画时，React 添加类名 "slide-right"。ViewTransition 激活 "navigation-forward" 动画时，React 添加类名 "slide-left"。

将来，路由器和其他库可能会提供对标准视图过渡类型及样式的支持。

```js src/Video.js hidden
function Thumbnail({video, children}) {
  return (
    <div
      aria-hidden="true"
      tabIndex={-1}
      className={`thumbnail ${video.image}`}
    />
  );
}

export function Video({video}) {
  return (
    <div className="video">
      <div className="link">
        <Thumbnail video={video}></Thumbnail>
        <div className="info">
          <div className="video-title">{video.title}</div>
          <div className="video-description">{video.description}</div>
        </div>
      </div>
    </div>
  );
}
```

```js
import {
  ViewTransition,
  addTransitionType,
  useState,
  startTransition,
} from 'react';
import {Video} from './Video';
import videos from './data';

function Item() {
  return (
    <ViewTransition
      enter={{
        'add-video-back': 'slide-in-back',
        'add-video-forward': 'slide-in-forward',
      }}
      exit={{
        'remove-video-back': 'slide-in-forward',
        'remove-video-forward': 'slide-in-back',
      }}>
      <Video video={videos[0]} />
    </ViewTransition>
  );
}

export default function Component() {
  const [showItem, setShowItem] = useState(false);
  return (
    <>
      <div className="button-container">
        <button
          onClick={() => {
            startTransition(() => {
              if (showItem) {
                addTransitionType('remove-video-back');
              } else {
                addTransitionType('add-video-back');
              }
              setShowItem((prev) => !prev);
            });
          }}>
          ⬅️
        </button>
        <button
          onClick={() => {
            startTransition(() => {
              if (showItem) {
                addTransitionType('remove-video-forward');
              } else {
                addTransitionType('add-video-forward');
              }
              setShowItem((prev) => !prev);
            });
          }}>
          ➡️
        </button>
      </div>
      {showItem ? <Item /> : null}
    </>
  );
}
```

```js src/data.js hidden
export default [
  {
    id: '1',
    title: 'First video',
    description: 'Video description',
    image: 'blue',
  },
];
```

```css
::view-transition-old(.slide-in-back) {
  animation-name: slideOutRight;
  animation-duration: 500ms;
  animation-timing-function: ease-in-out;
}

::view-transition-new(.slide-in-back) {
  animation-name: slideInRight;
  animation-duration: 500ms;
  animation-timing-function: ease-in-out;
}

::view-transition-old(.slide-out-back) {
  animation-name: slideOutLeft;
  animation-duration: 500ms;
  animation-timing-function: ease-in-out;
}

::view-transition-new(.slide-out-back) {
  animation-name: slideInLeft;
  animation-duration: 500ms;
  animation-timing-function: ease-in-out;
}

::view-transition-old(.slide-in-forward) {
  animation-name: slideOutLeft;
  animation-duration: 500ms;
  animation-timing-function: ease-in-out;
}

::view-transition-new(.slide-in-forward) {
  animation-name: slideInLeft;
  animation-duration: 500ms;
  animation-timing-function: ease-in-out;
}

::view-transition-old(.slide-out-forward) {
  animation-name: slideOutRight;
  animation-duration: 500ms;
  animation-timing-function: ease-in-out;
}

::view-transition-new(.slide-out-forward) {
  animation-name: slideInRight;
  animation-duration: 500ms;
  animation-timing-function: ease-in-out;
}

@keyframes slideOutLeft {
  from {
    transform: translateX(0);
    opacity: 1;
  }
  to {
    transform: translateX(-100%);
    opacity: 0;
  }
}

@keyframes slideInLeft {
  from {
    transform: translateX(-100%);
    opacity: 0;
  }
  to {
    transform: translateX(0);
    opacity: 1;
  }
}

@keyframes slideOutRight {
  from {
    transform: translateX(0);
    opacity: 1;
  }
  to {
    transform: translateX(100%);
    opacity: 0;
  }
}

@keyframes slideInRight {
  from {
    transform: translateX(100%);
    opacity: 0;
  }
  to {
    transform: translateX(0);
    opacity: 1;
  }
}

@keyframes slideInRight {
  from {
    transform: translateX(100%);
    opacity: 0;
  }
  to {
    transform: translateX(0);
    opacity: 1;
  }
}

#root {
  display: flex;
  flex-direction: column;
  align-items: center;
  min-height: 200px;
}
button {
  border: none;
  border-radius: 50%;
  width: 50px;
  height: 50px;
  display: flex;
  justify-content: center;
  align-items: center;
  background-color: #f0f8ff;
  color: white;
  font-size: 20px;
  cursor: pointer;
  transition: background-color 0.3s, border 0.3s;
}
button:hover {
  border: 2px solid #ccc;
  background-color: #e0e8ff;
}
.button-container {
  display: flex;
}
.thumbnail {
  position: relative;
  aspect-ratio: 16 / 9;
  display: flex;
  overflow: hidden;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  border-radius: 0.5rem;
  outline-offset: 2px;
  width: 8rem;
  vertical-align: middle;
  background-color: #ffffff;
  background-size: cover;
  user-select: none;
}
.thumbnail.blue {
  background-image: conic-gradient(at top right, #c76a15, #087ea4, #2b3491);
}
.video {
  display: flex;
  flex-direction: row;
  gap: 0.75rem;
  align-items: center;
  margin-top: 1em;
}
.video .link {
  display: flex;
  flex-direction: row;
  flex: 1 1 0;
  gap: 0.125rem;
  outline-offset: 4px;
  cursor: pointer;
}
.video .info {
  display: flex;
  flex-direction: column;
  justify-content: center;
  margin-left: 8px;
  gap: 0.125rem;
}
.video .info:hover {
  text-decoration: underline;
}
.video-title {
  font-size: 15px;
  line-height: 1.25;
  font-weight: 700;
  color: #23272f;
}
.video-description {
  color: #5e687e;
  font-size: 13px;
}
```

```json package.json hidden
{
  "dependencies": {
    "react": "19.3.0-canary-f1f7ed2a-20260904",
    "react-dom": "19.3.0-canary-f1f7ed2a-20260904",
    "react-scripts": "latest"
  }
}
```

:::info[交互示例]
[在 React 官方原文章节中运行、编辑此示例](https://react.dev/reference/react/ViewTransition#customizing-animations-with-types)。
:::

### 使用 JavaScript 播放动画 {#animating-with-javascript}

虽然[View Transition 类](#view-transition-class)允许使用 CSS 定义动画，但有时需要以命令式方式控制动画。`onEnter`、`onExit`、`onUpdate` 和 `onShare` 回调让你直接访问视图过渡伪元素，因此能够使用 [Web Animations API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Animations_API) 为它们添加动画。

每个回调都会接收一个 `instance`，它的 `.old` 和 `.new` 属性代表视图过渡伪元素。可以像在 DOM 元素上那样调用它们的 `.animate()` 方法：

```js
<ViewTransition
  onEnter={(instance) => {
    const anim = instance.new.animate(
      [
        {transform: 'scale(0.8)'},
        {transform: 'scale(1)'},
      ],
      {duration: 300, easing: 'ease-out'}
    );
    return () => anim.cancel();
  }}>
  <div>...</div>
</ViewTransition>
```

借此可以将 CSS 驱动的动画与 JavaScript 驱动的动画结合。

下面的示例中，默认的交叉淡入淡出由 CSS 处理，滑动动画由 `onEnter` 和 `onExit` 动画中的 JavaScript 驱动：

```js src/Video.js hidden
function Thumbnail({video, children}) {
  return (
    <div
      aria-hidden="true"
      tabIndex={-1}
      className={`thumbnail ${video.image}`}
    />
  );
}

export function Video({video}) {
  return (
    <div className="video">
      <div className="link">
        <Thumbnail video={video}></Thumbnail>

        <div className="info">
          <div className="video-title">{video.title}</div>
          <div className="video-description">{video.description}</div>
        </div>
      </div>
    </div>
  );
}
```

```js
import {ViewTransition, useState, startTransition} from 'react';
import {Video} from './Video';
import videos from './data';
import {SLIDE_IN, SLIDE_OUT} from './animations';

function Item() {
  return (
    <ViewTransition
      default="none"
      /* CSS driven cross fade defaults */
      enter="auto"
      exit="auto"
      /* JS driven slide animations */
      onEnter={(instance) => {
        const anim = instance.new.animate(
          SLIDE_IN,
          {duration: 500, easing: 'ease-out'}
        );
        return () => anim.cancel();
      }}
      onExit={(instance) => {
        const anim = instance.old.animate(
          SLIDE_OUT,
          {duration: 300, easing: 'ease-in'}
        );
        return () => anim.cancel();
      }}>
      <Video video={videos[0]} />
    </ViewTransition>
  );
}

export default function Component() {
  const [showItem, setShowItem] = useState(false);
  return (
    <>
      <button
        onClick={() => {
          startTransition(() => {
            setShowItem((prev) => !prev);
          });
        }}>
        {showItem ? '➖' : '➕'}
      </button>

      {showItem ? <Item /> : null}
    </>
  );
}
```

```js src/animations.js
export const SLIDE_IN = [
  {transform: 'translateY(20px)'},
  {transform: 'translateY(0)'},
];

export const SLIDE_OUT = [
  {transform: 'translateY(0)'},
  {transform: 'translateY(-20px)'},
];
```

```js src/data.js hidden
export default [
  {
    id: '1',
    title: 'First video',
    description: 'Video description',
    image: 'blue',
  },
];
```

```css
#root {
  display: flex;
  flex-direction: column;
  align-items: center;
  min-height: 200px;
}
button {
  border: none;
  border-radius: 50%;
  width: 50px;
  height: 50px;
  display: flex;
  justify-content: center;
  align-items: center;
  background-color: #f0f8ff;
  color: white;
  font-size: 20px;
  cursor: pointer;
  transition: background-color 0.3s, border 0.3s;
}
button:hover {
  border: 2px solid #ccc;
  background-color: #e0e8ff;
}
.thumbnail {
  position: relative;
  aspect-ratio: 16 / 9;
  display: flex;
  overflow: hidden;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  border-radius: 0.5rem;
  outline-offset: 2px;
  width: 8rem;
  vertical-align: middle;
  background-color: #ffffff;
  background-size: cover;
  user-select: none;
}
.thumbnail.blue {
  background-image: conic-gradient(at top right, #c76a15, #087ea4, #2b3491);
}
.video {
  display: flex;
  flex-direction: row;
  gap: 0.75rem;
  align-items: center;
  margin-top: 1em;
}
.video .link {
  display: flex;
  flex-direction: row;
  flex: 1 1 0;
  gap: 0.125rem;
  outline-offset: 4px;
  cursor: pointer;
}
.video .info {
  display: flex;
  flex-direction: column;
  justify-content: center;
  margin-left: 8px;
  gap: 0.125rem;
}
.video .info:hover {
  text-decoration: underline;
}
.video-title {
  font-size: 15px;
  line-height: 1.25;
  font-weight: 700;
  color: #23272f;
}
.video-description {
  color: #5e687e;
  font-size: 13px;
}

```

```json package.json hidden
{
  "dependencies": {
    "react": "19.3.0-canary-f1f7ed2a-20260904",
    "react-dom": "19.3.0-canary-f1f7ed2a-20260904",
    "react-scripts": "latest"
  }
}
```

:::info[交互示例]
[在 React 官方原文章节中运行、编辑此示例](https://react.dev/reference/react/ViewTransition#animating-with-javascript)。
:::

:::info

#### 始终清理 View Transition 事件 {#always-clean-up-view-transition-events}

View Transition 事件应该始终返回清理函数：

```js {7}
<ViewTransition
  onEnter={(instance) => {
    const anim = instance.new.animate(
      SLIDE_IN,
      {duration: 500, easing: 'ease-out'}
    );
    return () => anim.cancel();
  }}
>
```

这样，当 View Transition 被打断时，浏览器就可以取消动画。

:::

### 使用 JavaScript 为不同 Transition 类型播放动画 {#animating-transition-types-with-javascript}

可以使用传给 `ViewTransition` 事件的 `types`，根据 Transition 的触发方式有条件地应用不同动画。

```js {3}
 <ViewTransition
  onEnter={(instance, types) => {
    const duration = types.includes('fast') ? 150 : 2000;
    const anim = instance.new.animate(
      SLIDE_IN,
      {duration: duration, easing: 'ease-out'}
    );
    return () => anim.cancel();
  }}
>
```

下面示例调用 [`addTransitionType`](/zh-doc-react/reference/react/addTransitionType/)，将一个 Transition 标记为 "fast"，随后调整动画持续时间：

```js src/Video.js hidden
function Thumbnail({video, children}) {
  return (
    <div
      aria-hidden="true"
      tabIndex={-1}
      className={`thumbnail ${video.image}`}
    />
  );
}

export function Video({video}) {
  return (
    <div className="video">
      <div className="link">
        <Thumbnail video={video}></Thumbnail>

        <div className="info">
          <div className="video-title">{video.title}</div>
          <div className="video-description">{video.description}</div>
        </div>
      </div>
    </div>
  );
}
```

```js
import {ViewTransition, useState, startTransition, addTransitionType} from 'react';
import {Video} from './Video';
import videos from './data';
import {SLIDE_IN, SLIDE_OUT} from './animations';

function Item() {
  return (
    <ViewTransition
      onEnter={(instance, types) => {
        const duration = types.includes('fast') ? 150 : 2000;
        const anim = instance.new.animate(
          SLIDE_IN,
          {duration: duration, easing: 'ease-out'}
        );
        return () => anim.cancel();
      }}
      onExit={(instance, types) => {
        const duration = types.includes('fast') ? 150 : 500;
        const anim = instance.old.animate(
          SLIDE_OUT,
          {duration: duration, easing: 'ease-in'}
        );
        return () => anim.cancel();
      }}>
      <Video video={videos[0]} />
    </ViewTransition>
  );
}

export default function Component() {
  const [showItem, setShowItem] = useState(false);
  const [isFast, setIsFast] = useState(false);
  return (
    <>
      <div>
        Fast: <input type="checkbox" onChange={() => {setIsFast(f => !f)}} value={isFast}></input>
      </div><br />
      <button
        onClick={() => {
          startTransition(() => {
            if (isFast) {
              addTransitionType('fast');
            }
            setShowItem((prev) => !prev);
          });
        }}>
        {showItem ? '➖' : '➕'}
      </button>

      {showItem ? <Item /> : null}
    </>
  );
}
```

```js src/animations.js
export const SLIDE_IN = [
  {opacity: 0, transform: 'translateY(20px)'},
  {opacity: 1, transform: 'translateY(0)'},
];

export const SLIDE_OUT = [
  {opacity: 1, transform: 'translateY(0)'},
  {opacity: 0, transform: 'translateY(-20px)'},
];
```

```js src/data.js hidden
export default [
  {
    id: '1',
    title: 'First video',
    description: 'Video description',
    image: 'blue',
  },
];
```

```css
#root {
  display: flex;
  flex-direction: column;
  align-items: center;
  min-height: 200px;
}
button {
  border: none;
  border-radius: 50%;
  width: 50px;
  height: 50px;
  display: flex;
  justify-content: center;
  align-items: center;
  background-color: #f0f8ff;
  color: white;
  font-size: 20px;
  cursor: pointer;
  transition: background-color 0.3s, border 0.3s;
}
button:hover {
  border: 2px solid #ccc;
  background-color: #e0e8ff;
}
.thumbnail {
  position: relative;
  aspect-ratio: 16 / 9;
  display: flex;
  overflow: hidden;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  border-radius: 0.5rem;
  outline-offset: 2px;
  width: 8rem;
  vertical-align: middle;
  background-color: #ffffff;
  background-size: cover;
  user-select: none;
}
.thumbnail.blue {
  background-image: conic-gradient(at top right, #c76a15, #087ea4, #2b3491);
}
.video {
  display: flex;
  flex-direction: row;
  gap: 0.75rem;
  align-items: center;
  margin-top: 1em;
}
.video .link {
  display: flex;
  flex-direction: row;
  flex: 1 1 0;
  gap: 0.125rem;
  outline-offset: 4px;
  cursor: pointer;
}
.video .info {
  display: flex;
  flex-direction: column;
  justify-content: center;
  margin-left: 8px;
  gap: 0.125rem;
}
.video .info:hover {
  text-decoration: underline;
}
.video-title {
  font-size: 15px;
  line-height: 1.25;
  font-weight: 700;
  color: #23272f;
}
.video-description {
  color: #5e687e;
  font-size: 13px;
}

```

```json package.json hidden
{
  "dependencies": {
    "react": "19.3.0-canary-f1f7ed2a-20260904",
    "react-dom": "19.3.0-canary-f1f7ed2a-20260904",
    "react-scripts": "latest"
  }
}
```

:::info[交互示例]
[在 React 官方原文章节中运行、编辑此示例](https://react.dev/reference/react/ViewTransition#animating-transition-types-with-javascript)。
:::

### 构建支持 View Transition 的路由器 {#building-view-transition-enabled-routers}

React 会等待所有未完成的 Navigation 结束，以确保滚动位置恢复发生在动画过程中。如果 Navigation 被 React 阻塞，路由器必须在 `useLayoutEffect` 内解除阻塞，因为使用 `useEffect` 会导致死锁。

如果 `startTransition` 是由传统 popstate 事件启动的，例如执行“后退”导航时，它必须同步完成，以确保滚动位置及表单恢复正常工作。这与运行 View Transition 动画冲突。因此，React 会跳过由 popstate 触发的动画，后退按钮不会播放动画。可以升级路由器以使用 Navigation API 来解决。

## 故障排查 {#troubleshooting}

### 我的 `<ViewTransition>` 没有激活 {#my-viewtransition-is-not-activating}

仅当 `<ViewTransition>` 放置于任何 DOM 节点之前时，它才会激活：

```js [3, 5]
function Component() {
  return (
    <div>
      <ViewTransition>Hi</ViewTransition>
    </div>
  );
}
```

要修复该问题，确保 `<ViewTransition>` 位于其他所有 DOM 节点之前：

```js [3, 5]
function Component() {
  return (
    <ViewTransition>
      <div>Hi</div>
    </ViewTransition>
  );
}
```

### 遇到错误“同时挂载了两个名称相同的 `<ViewTransition name=%s>` 组件” {#two-viewtransition-with-same-name}

当两个具有相同 `name` 的 `<ViewTransition>` 组件同时挂载时，就会出现这一错误：

```js [3]
function Item() {
  // 🚩 All items will get the same "name".
  return <ViewTransition name="item">...</ViewTransition>;
}

function ItemList({items}) {
  return (
    <>
      {items.map((item) => (
        <Item key={item.id} />
      ))}
    </>
  );
}
```

这将导致 View Transition 出错。在开发环境中，React 会检测这个问题以便暴露它，并记录两条错误：

<pre><code>There are two &lt;ViewTransition name=%s&gt; components with the same name mounted at the same time. This is not supported and will cause View Transitions to error. Try to use a more unique name e.g. by using a namespace prefix and adding the id of an item to the name.
  at Item
  at ItemList

The existing &lt;ViewTransition name=%s&gt; duplicate has this stack trace.
  at Item
  at ItemList</code></pre>

即：同时挂载了两个同名的 ViewTransition，这不受支持并会导致过渡出错。尝试采用更唯一的名称（例如添加命名空间前缀和项目 ID）。第二条错误提供已存在的重复组件的堆栈信息。

要修复它，需要确保整个应用中任意时刻只有一个具有相同名称的 `<ViewTransition>` 被挂载，可以通过保证 `name` 唯一，或在名称中加入 `id` 实现：

```js [3]
function Item({id}) {
  // ✅ All items will get a unique name.
  return <ViewTransition name={`item-${id}`}>...</ViewTransition>;
}

function ItemList({items}) {
  return (
    <>
      {items.map((item) => (
        <Item key={item.id} item={item} />
      ))}
    </>
  );
}
```
