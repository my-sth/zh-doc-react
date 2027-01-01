---
title: "<Fragment> (<>...</>)"
slug: "reference/react/Fragment"
original: "https://react.dev/reference/react/Fragment"
sourceHash: "36e8e72d69e42bde2a9e33190a6d4a3c5b6e1268686732d5da1079f3d626e9db"
---

<span id="react-fragment-page"></span>

`<Fragment>` 通常使用 `<>...</>` 语法，将元素组合在一起而不添加包裹节点。

Fragment 也可以接受 ref，使你能够操作底层 DOM 节点，而不必添加包裹元素。

```js
<>
  <OneChild />
  <AnotherChild />
</>
```

## API 参考 {#reference}

### `<Fragment>` {#fragment}

在需要单个元素的场合，可以用 `<Fragment>` 包裹一些元素，从而将它们归为一组。使用 Fragment 将元素分组不会影响最终的 DOM，效果与未分组相同。空 JSX 标签 `<></>` 多数情况下是 `<Fragment></Fragment>` 的简写。

#### Props {#props}

- **可选** `key`：使用显式 `<Fragment>` 语法声明的 Fragment 可以具有 [key](/zh-doc-react/learn/rendering-lists/#keeping-list-items-in-order-with-key)。
- **可选** `ref`：ref 对象（例如来自 [`useRef`](/zh-doc-react/reference/react/useRef/)）或[回调函数](/zh-doc-react/reference/react-dom/components/common/#ref-callback)。React 提供一个 `FragmentInstance` 作为 ref 的值，它实现了与 Fragment 包裹的 DOM 节点交互的方法。

#### 注意事项 {#caveats}

- 如果想给 Fragment 传递 `key`，不能使用 `<>...</>` 语法。必须从 `'react'` 中显式导入 `Fragment` 并渲染 `<Fragment key={yourKey}>...</Fragment>`。
- 当你在渲染 `<><Child /></>` 与 `[<Child />]` 之间切换，或者在 `<><Child /></>` 与 `<Child />` 之间切换时，React 不会[重置状态](/zh-doc-react/learn/preserving-and-resetting-state/)。这仅适用于一层嵌套：例如，从 `<><><Child /></></>` 切换为 `<Child />` 会重置状态。精确语义参见[这里](https://gist.github.com/clemmy/b3ef00f9507909429d8aa0d3ee4f986b)。
- 如果想向 Fragment 传递 `ref`，不能使用 `<>...</>` 语法。必须从 `'react'` 中显式导入 `Fragment` 并渲染 `<Fragment ref={yourRef}>...</Fragment>`。

### `FragmentInstance` {#fragmentinstance}

当你将 `ref` 传递给 Fragment 时，React 提供一个 `FragmentInstance` 对象。它实现了与 Fragment 所包裹的第一层 DOM 子节点交互的方法。

- [`addEventListener`](#addeventlistener) 和 [`removeEventListener`](#removeeventlistener) 管理所有第一层 DOM 子节点的事件监听器。
- [`dispatchEvent`](#dispatchevent) 在 Fragment 上派发事件，事件可以冒泡到 DOM 父节点。
- [`focus`](#focus)、[`focusLast`](#focuslast) 和 [`blur`](#blur) 以深度优先的方式管理所有嵌套子节点的焦点。
- [`observeUsing`](#observeusing) 和 [`unobserveUsing`](#unobserveusing) 添加和移除 `IntersectionObserver` 或 `ResizeObserver` 实例。
- [`getClientRects`](#getclientrects) 返回所有第一层 DOM 子节点的边界矩形。
- [`getRootNode`](#getrootnode) 返回 Fragment 父节点的根节点。
- [`compareDocumentPosition`](#comparedocumentposition) 比较 Fragment 和另一个节点的位置。
- [`scrollIntoView`](#scrollintoview) 将 Fragment 的子节点滚动到视野内。

#### `addEventListener(type, listener, options?)` {#addeventlistener}

为 Fragment 的所有第一层 DOM 子节点添加事件监听器。

```js
fragmentRef.current.addEventListener('click', handleClick);
```

##### 参数 {#addeventlistener-parameters}

- `type`：表示要监听的事件类型的字符串（例如 `'click'`、`'focus'`）。
- `listener`：事件处理函数。
- **可选** `options`：选项对象，或表示是否捕获的布尔值，与 [DOM `addEventListener` API](https://developer.mozilla.org/en-US/docs/Web/API/EventTarget/addEventListener) 一致。

##### 返回值 {#addeventlistener-returns}

`addEventListener` 没有返回值（`undefined`）。

#### `removeEventListener(type, listener, options?)` {#removeeventlistener}

从 Fragment 的所有第一层 DOM 子节点中移除事件监听器。

```js
fragmentRef.current.removeEventListener('click', handleClick);
```

##### 参数 {#removeeventlistener-parameters}

- `type`：事件类型字符串。
- `listener`：要移除的事件处理函数。
- **可选** `options`：选项对象或布尔值，与 [DOM `removeEventListener` API](https://developer.mozilla.org/en-US/docs/Web/API/EventTarget/removeEventListener) 一致。

##### 返回值 {#removeeventlistener-returns}

`removeEventListener` 没有返回值（`undefined`）。

#### `dispatchEvent(event)` {#dispatchevent}

在 Fragment 上派发事件。已添加的事件监听器会被调用，事件可以冒泡到 Fragment 的 DOM 父节点。

```js
fragmentRef.current.dispatchEvent(new Event('custom', { bubbles: true }));
```

##### 参数 {#dispatchevent-parameters}

- `event`：要派发的 [`Event`](https://developer.mozilla.org/en-US/docs/Web/API/Event) 对象。如果 `bubbles` 为 `true`，则事件会冒泡到 Fragment 的 DOM 父节点。

##### 返回值 {#dispatchevent-returns}

事件未被取消时返回 `true`，若调用了 `preventDefault()` 则返回 `false`。

#### `focus(options?)` {#focus}

使 Fragment 内第一个可聚焦的 DOM 节点获得焦点。与在 DOM 元素上调用 `element.focus()` 不同，该方法以深度优先的顺序搜索*所有*嵌套子节点，直到找到可聚焦的元素，而不仅仅是元素自身或直接子节点。

```js
fragmentRef.current.focus();
```

##### 参数 {#focus-parameters}

- **可选** `options`：[`FocusOptions`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLElement/focus#options) 对象（例如 `{ preventScroll: true }`）。

##### 返回值 {#focus-returns}

`focus` 没有返回值（`undefined`）。

#### `focusLast(options?)` {#focuslast}

使 Fragment 内最后一个可聚焦的 DOM 节点获得焦点。以深度优先的方式搜索嵌套子节点，再以相反的顺序遍历。

```js
fragmentRef.current.focusLast();
```

##### 参数 {#focuslast-parameters}

- **可选** `options`：[`FocusOptions`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLElement/focus#options) 对象。

##### 返回值 {#focuslast-returns}

`focusLast` 没有返回值（`undefined`）。

#### `blur()` {#blur}

如果当前活动元素位于 Fragment 内，则移除其焦点。如果 `document.activeElement` 不在 Fragment 内，`blur` 不执行任何操作。

```js
fragmentRef.current.blur();
```

##### 返回值 {#blur-returns}

`blur` 没有返回值（`undefined`）。

#### `observeUsing(observer)` {#observeusing}

使用传入的观察器开始观察 Fragment 的所有第一层 DOM 子节点。

```js
const observer = new IntersectionObserver(callback, options);
fragmentRef.current.observeUsing(observer);
```

##### 参数 {#observeusing-parameters}

- `observer`：[`IntersectionObserver`](https://developer.mozilla.org/en-US/docs/Web/API/IntersectionObserver) 或 [`ResizeObserver`](https://developer.mozilla.org/en-US/docs/Web/API/ResizeObserver) 实例。

##### 返回值 {#observeusing-returns}

`observeUsing` 没有返回值（`undefined`）。

#### `unobserveUsing(observer)` {#unobserveusing}

停止使用指定观察器观察 Fragment 的 DOM 子节点。

```js
fragmentRef.current.unobserveUsing(observer);
```

##### 参数 {#unobserveusing-parameters}

- `observer`：先前传递给 [`observeUsing`](#observeusing) 的同一个 `IntersectionObserver` 或 `ResizeObserver` 实例。

##### 返回值 {#unobserveusing-returns}

`unobserveUsing` 没有返回值（`undefined`）。

#### `getClientRects()` {#getclientrects}

返回一个扁平的 [`DOMRect`](https://developer.mozilla.org/en-US/docs/Web/API/DOMRect) 对象数组，表示所有第一层 DOM 子节点的边界矩形。

```js
const rects = fragmentRef.current.getClientRects();
```

##### 返回值 {#getclientrects-returns}

包含所有子节点边界矩形的 `Array<DOMRect>`。

#### `getRootNode(options?)` {#getrootnode}

返回包含 Fragment 的 DOM 父节点的根节点，与 [`Node.getRootNode()`](https://developer.mozilla.org/en-US/docs/Web/API/Node/getRootNode) 的行为一致。

```js
const root = fragmentRef.current.getRootNode();
```

##### 参数 {#getrootnode-parameters}

- **可选** `options`：包含布尔属性 `composed` 的对象，与 [DOM `getRootNode` API](https://developer.mozilla.org/en-US/docs/Web/API/Node/getRootNode#options) 一致。

##### 返回值 {#getrootnode-returns}

`Document`、`ShadowRoot`，或在没有 DOM 父节点时返回 `FragmentInstance` 自身。

#### `compareDocumentPosition(otherNode)` {#comparedocumentposition}

比较 Fragment 与另一个节点在文档中的位置，返回一个位掩码，与 [`Node.compareDocumentPosition()`](https://developer.mozilla.org/en-US/docs/Web/API/Node/compareDocumentPosition) 的行为一致。

```js
const position = fragmentRef.current.compareDocumentPosition(otherElement);
```

##### 参数 {#comparedocumentposition-parameters}

- `otherNode`：要比较的 DOM 节点。

##### 返回值 {#comparedocumentposition-returns}

由[位置标志](https://developer.mozilla.org/en-US/docs/Web/API/Node/compareDocumentPosition#return_value)组成的位掩码。空 Fragment 以及通过 [portal](/zh-doc-react/reference/react-dom/createPortal/) 渲染子节点的 Fragment，返回结果中会包含 `Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC`。

#### `scrollIntoView(alignToTop?)` {#scrollintoview}

将 Fragment 的子节点滚动到视野内。当 `alignToTop` 为 `true` 或省略时，滚动到第一个子节点与可滚动祖先顶部对齐的位置。当 `alignToTop` 为 `false` 时，滚动到最后一个子节点与底部对齐的位置。

```js
fragmentRef.current.scrollIntoView();
```

##### 参数 {#scrollintoview-parameters}

- **可选** `alignToTop`：布尔值。为 `true`（默认）时，将第一个子节点滚动至可滚动区域顶部；为 `false` 时，将最后一个子节点滚动至底部。不同于 [`Element.scrollIntoView()`](https://developer.mozilla.org/en-US/docs/Web/API/Element/scrollIntoView)，此方法不接受 `ScrollIntoViewOptions` 对象。

##### 返回值 {#scrollintoview-returns}

`scrollIntoView` 没有返回值（`undefined`）。

##### 注意事项 {#scrollintoview-caveats}

- `scrollIntoView` 不接受选项对象。传入对象会抛出错误。请使用 `alignToTop` 布尔值。
- Fragment 没有子节点时，`scrollIntoView` 会回退为将最近的兄弟节点或父节点滚动到视野内。

#### `FragmentInstance` 的注意事项 {#fragmentinstance-caveats}

- 针对子节点的方法（例如 `addEventListener`、`observeUsing` 和 `getClientRects`）作用于 Fragment 的*第一层宿主（DOM）子节点*。它们不直接作用于嵌套在另一 DOM 元素内部的子节点。
- `focus` 与 `focusLast` 以深度优先方式搜索嵌套子节点寻找可聚焦元素，这不同于只针对第一层宿主子节点的事件和观察器方法。
- `observeUsing` 对文本节点不起作用。如果 Fragment 仅包含文本子节点，React 会在开发环境记录警告。
- React 不会将通过 `addEventListener` 添加的监听器应用到隐藏的 [`<Activity>`](/zh-doc-react/reference/react/Activity/) 树。当 Activity 边界从隐藏切换为可见时，监听器会自动应用。
- 带有 ref 的 Fragment 的每个第一层 DOM 子节点都会获得 `reactFragments` 属性，即一个包含拥有该元素的所有 Fragment 实例的 `Set<FragmentInstance>`。这样可以在多个 Fragment 之间[缓存共享的观察器](#caching-global-intersection-observer)。

## 用法 {#usage}

### 返回多个元素 {#returning-multiple-elements}

使用 `Fragment` 或等效的 `<>...</>` 语法，将多个元素组合在一起。可以在任何只能放入一个元素的地方使用它来放入多个元素。例如，组件只能返回一个元素，但通过 Fragment 可以把多个元素组合起来并作为一组返回：

```js {3,6}
function Post() {
  return (
    <>
      <PostTitle />
      <PostBody />
    </>
  );
}
```

Fragment 很有用，因为用它分组不会影响布局或样式，这与用另一个容器（例如 DOM 元素）包裹元素不同。如果使用浏览器工具检查此示例，你会看到所有 `<h1>` 和 `<article>` DOM 节点都是兄弟节点，没有额外的包裹元素：

```js
export default function Blog() {
  return (
    <>
      <Post title="An update" body="It's been a while since I posted..." />
      <Post title="My new blog" body="I am starting a new blog!" />
    </>
  )
}

function Post({ title, body }) {
  return (
    <>
      <PostTitle title={title} />
      <PostBody body={body} />
    </>
  );
}

function PostTitle({ title }) {
  return <h1>{title}</h1>
}

function PostBody({ body }) {
  return (
    <article>
      <p>{body}</p>
    </article>
  );
}
```

:::info[交互示例]
[在 React 官方原文章节中运行、编辑此示例](https://react.dev/reference/react/Fragment#returning-multiple-elements)。
:::


#### 如何不使用特殊语法来编写 Fragment？ {#how-to-write-a-fragment-without-the-special-syntax}

上面的示例等同于从 React 导入 `Fragment`：

```js {1,5,8}
import { Fragment } from 'react';

function Post() {
  return (
    <Fragment>
      <PostTitle />
      <PostBody />
    </Fragment>
  );
}
```

通常不需要这样做，除非需要[给 Fragment 传递 key](#rendering-a-list-of-fragments)。

### 将多个元素赋值给变量 {#assigning-multiple-elements-to-a-variable}

与其他元素一样，可以将 Fragment 元素赋值给变量，作为 props 传递等：

```js
function CloseDialog() {
  const buttons = (
    <>
      <OKButton />
      <CancelButton />
    </>
  );
  return (
    <AlertDialog buttons={buttons}>
      Are you sure you want to leave this page?
    </AlertDialog>
  );
}
```

### 将元素与文本分组 {#grouping-elements-with-text}

可以使用 Fragment 将文本和组件组合在一起：

```js
function DateRangePicker({ start, end }) {
  return (
    <>
      From
      <DatePicker date={start} />
      to
      <DatePicker date={end} />
    </>
  );
}
```

### 渲染 Fragment 列表 {#rendering-a-list-of-fragments}

下面是一种需要显式编写 Fragment 而不是使用 `<></>` 语法的场景。在[循环中渲染多个元素](/zh-doc-react/learn/rendering-lists/)时，需要给每个元素分配 `key`。如果循环中的元素是 Fragment，就必须使用普通 JSX 元素语法来提供 `key` 属性：

```js {3,6}
function Blog() {
  return posts.map(post =>
    <Fragment key={post.id}>
      <PostTitle title={post.title} />
      <PostBody body={post.body} />
    </Fragment>
  );
}
```

你可以检查 DOM，验证 Fragment 子节点周围确实没有包裹元素：

```js
import { Fragment } from 'react';

const posts = [
  { id: 1, title: 'An update', body: "It's been a while since I posted..." },
  { id: 2, title: 'My new blog', body: 'I am starting a new blog!' }
];

export default function Blog() {
  return posts.map(post =>
    <Fragment key={post.id}>
      <PostTitle title={post.title} />
      <PostBody body={post.body} />
    </Fragment>
  );
}

function PostTitle({ title }) {
  return <h1>{title}</h1>
}

function PostBody({ body }) {
  return (
    <article>
      <p>{body}</p>
    </article>
  );
}
```

:::info[交互示例]
[在 React 官方原文章节中运行、编辑此示例](https://react.dev/reference/react/Fragment#rendering-a-list-of-fragments)。
:::


### 无须包裹元素即可添加事件监听器 {#adding-event-listeners-without-wrapper}

Fragment ref 让你能够在不添加包裹 DOM 节点的情况下为一组元素添加事件监听器。使用 [ref 回调](/zh-doc-react/reference/react-dom/components/common/#ref-callback) 来添加并清理监听器：

```js
import { Fragment, useState, useRef, useEffect } from 'react';

function ClickableFragment({ children, onClick }) {
  const fragmentRef = useRef(null);
  useEffect(() => {
    const fragmentInstance = fragmentRef.current;
    if (fragmentInstance === null) {
      return;
    }
    fragmentInstance.addEventListener('click', onClick);
    return () => {
      fragmentInstance.removeEventListener(
        'click',
        onClick
      );
    };
  }, [onClick])
  return (
    <Fragment ref={fragmentRef}>
      {children}
    </Fragment>
  );
}

export default function App() {
  const [clicks, setClicks] = useState(0);

  return (
    <>
      <p>Total clicks: {clicks}</p>
      <ClickableFragment onClick={() => {
        setClicks(c => c + 1);
      }}>
        <button>Button A</button>
        <button>Button B</button>
        <button>Button C</button>
      </ClickableFragment>
    </>
  );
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
[在 React 官方原文章节中运行、编辑此示例](https://react.dev/reference/react/Fragment#adding-event-listeners-without-wrapper)。
:::


`addEventListener` 调用会将监听器应用到 Fragment 的每一个第一层 DOM 子节点上。当子节点动态添加或移除时，`FragmentInstance` 会自动添加或移除监听器。

#### Fragment ref 针对哪些子节点？ {#which-children-does-a-fragment-ref-target}

`FragmentInstance` 的作用目标是 Fragment 的**第一层宿主（DOM）子节点**。考虑下面这棵树：

```js
<Fragment ref={ref}>
  <div id="A" />
  <Wrapper>
    <div id="B">
      <div id="C" />
    </div>
  </Wrapper>
  <div id="D" />
</Fragment>
```

`Wrapper` 是 React 组件，因此 `FragmentInstance` 会穿过它查找 DOM 节点。目标子节点是 `A`、`B` 和 `D`。`C` 不是目标，因为它嵌套在 DOM 元素 `B` 内部。

`addEventListener`、`observeUsing` 和 `getClientRects` 等方法作用于这些第一层 DOM 子节点。`focus` 和 `focusLast` 不同：它们以深度优先的顺序搜索*所有*嵌套子节点来寻找可聚焦元素。

### 管理一组元素的焦点 {#managing-focus-across-elements}

Fragment ref 提供 `focus`、`focusLast` 与 `blur` 方法，能够操作 Fragment 内的所有 DOM 节点：

```js
import { Fragment, useRef } from 'react';

function FormFields({ children }) {
  const fragmentRef = useRef(null);

  return (
    <>
      <div className="buttons">
        <button onClick={() => {
          fragmentRef.current.focus();
        }}>
          Focus first
        </button>
        <button onClick={() => {
          fragmentRef.current.focusLast();
        }}>
          Focus last
        </button>
        <button onClick={() => {
          fragmentRef.current.blur();
        }}>
          Blur
        </button>
      </div>
      <Fragment ref={fragmentRef}>
        {children}
      </Fragment>
    </>
  );
}

// Even though the inputs are deeply nested,
// focus() searches depth-first to find them.
export default function App() {
  return (
    <FormFields>
      <fieldset>
        <legend>Shipping</legend>
        <label>
          Street: <input name="street" />
        </label>
        <label>
          City: <input name="city" />
        </label>
      </fieldset>
    </FormFields>
  );
}
```

```css
.buttons {
  display: flex;
  gap: 8px;
  margin-bottom: 10px;
}

label {
  display: inline-block;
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
[在 React 官方原文章节中运行、编辑此示例](https://react.dev/reference/react/Fragment#managing-focus-across-elements)。
:::


调用 `focus()` 会使 `street` 输入框获得焦点，即使它嵌套在 `<fieldset>` 和 `<label>` 内部。`focus()` 会通过深度优先遍历搜索所有嵌套的子节点，并不局限于 Fragment 的直接子节点。`focusLast()` 的搜索顺序与其相反，如果当前聚焦的元素在 Fragment 内，`blur()` 会移除焦点。

### 将一组元素滚动到视野内 {#scrolling-group-into-view}

使用 `scrollIntoView` 无须包裹元素即可将 Fragment 的子节点滚动到视野内。传入 `true`（或省略参数）可将第一个子节点滚动到顶部；传入 `false` 可将最后一个子节点滚动到底部：

```js
import { Fragment, useRef } from 'react';

function ScrollableSection({ children }) {
  const fragmentRef = useRef(null);

  return (
    <>
      <div className="buttons">
        <button onClick={() => {
          fragmentRef.current.scrollIntoView();
        }}>
          Scroll to top
        </button>
        <button onClick={() => {
          fragmentRef.current.scrollIntoView(false);
        }}>
          Scroll to bottom
        </button>
      </div>
      <div className="container">
        <Fragment ref={fragmentRef}>
          {children}
        </Fragment>
      </div>
    </>
  );
}

const items = [];
for (let i = 1; i <= 25; i++) {
  items.push('Item ' + i);
}

export default function App() {
  return (
    <ScrollableSection>
      <h3>Section Start</h3>
      {items.map((item) => (
        <p key={item}>{item}</p>
      ))}
      <h3>Section End</h3>
    </ScrollableSection>
  );
}
```

```css
.buttons {
  display: flex;
  gap: 8px;
  margin-bottom: 10px;
}

.container {
  height: 200px;
  overflow-y: auto;
  border: 2px solid #c4c4c4;
  border-radius: 4px;
  padding: 10px;
}

h3 {
  margin: 4px 0;
  /* Padding to handle offset of global sticky nav when scrolling for example */
  padding-top: 4em;
  color: #1a73e8;
}

p {
  margin: 4px 0;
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
[在 React 官方原文章节中运行、编辑此示例](https://react.dev/reference/react/Fragment#scrolling-group-into-view)。
:::


### 无须包裹元素即可观察可见性 {#observing-visibility-without-wrapper}

使用 `observeUsing` 为 Fragment 的所有第一层 DOM 子节点添加 `IntersectionObserver`。这样就能跟踪可见性，无须子组件暴露 ref，也不必添加包裹元素：

```js
import {
  Fragment,
  useRef,
  useLayoutEffect,
  useState,
} from 'react';
import Card from './Card';

function VisibleGroup({ onVisibilityChange, children }) {
  const fragmentRef = useRef(null);

  useLayoutEffect(() => {
    const visibleElements = new Set();
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(e => {
          if (e.isIntersecting) {
            visibleElements.add(e.target);
          } else {
            visibleElements.delete(e.target);
          }
        });
        onVisibilityChange(visibleElements.size > 0);
      }
    );
    const fragmentInstance = fragmentRef.current;
    fragmentInstance.observeUsing(observer);
    return () => {
      fragmentInstance.unobserveUsing(observer);
    };
  }, [onVisibilityChange]);

  return (
    <Fragment ref={fragmentRef}>
      {children}
    </Fragment>
  );
}

export default function App() {
  const [isVisible, setIsVisible] = useState(true);

  return (
    <div className={isVisible ? 'page visible' : 'page'}>
      <div className="filler">Scroll down</div>
      <VisibleGroup onVisibilityChange={setIsVisible}>
        <Card title="First section" />
        <Card title="Second section" />
      </VisibleGroup>
      <div className="filler">Scroll up</div>
    </div>
  );
}
```

```css
.page {
  transition: background 0.3s;
}

.page.visible {
  background: #d4edda;
}

.filler {
  height: 500px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #aaa;
  font-size: 14px;
}

.card {
  padding: 16px;
  background: white;
  border: 1px solid #ddd;
  border-radius: 8px;
  margin: 8px 16px;
  box-shadow: 0 1px 3px rgba(0,0,0,0.08);
  font-weight: 600;
  font-size: 14px;
}
```

```js src/Card.js hidden
export default function Card({ title }) {
  return <div className="card">{title}</div>;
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
[在 React 官方原文章节中运行、编辑此示例](https://react.dev/reference/react/Fragment#observing-visibility-without-wrapper)。
:::


### 缓存全局 IntersectionObserver {#caching-global-intersection-observer}

对于使用很多观察器的网站，一个常见的性能优化方式是，每种配置共享单个 IntersectionObserver，并根据哪个元素发生了相交，将其条目分发给正确的回调。Fragment ref 可以通过 `reactFragments` 属性实现相同的模式。

带有 ref 的 Fragment 的每个第一层 DOM 子节点都具有 `reactFragments` 属性：一个 `FragmentInstance` 对象的 Set，包含所有拥有该元素的 Fragment 实例。当共享观察器触发时，可以通过此属性查找拥有相交元素的 `FragmentInstance`，并执行正确的回调。

```js src/App.js active
import { useState, useCallback } from 'react';
import ObservedGroup from './ObservedGroup';
import Card from './Card';

export default function App() {
  const [bgColor, setBgColor] = useState(null);

  const onGreen = useCallback((entry) => {
    if (entry.isIntersecting) {
      setBgColor('#d4edda');
    }
  }, []);

  const onBlue = useCallback((entry) => {
    if (entry.isIntersecting) {
      setBgColor('#cce5ff');
    }
  }, []);

  return (
    <div className="page" style={{
      background: bgColor || 'white',
    }}>
      <div className="filler">Scroll down</div>
      <ObservedGroup onIntersection={onGreen}>
        <Card title="Green section" className="green" />
      </ObservedGroup>
      <div className="filler" />
      <ObservedGroup onIntersection={onBlue}>
        <Card title="Blue section" className="blue" />
      </ObservedGroup>
      <div className="filler">Scroll up</div>
    </div>
  );
}
```

```js src/ObservedGroup.js
import {
  Fragment,
  useRef,
  useLayoutEffect,
} from 'react';

const callbackMap = new WeakMap();
const observerCache = new Map();

function getOptionsKey(options) {
  const root = options?.root ?? null;
  const rootMargin = options?.rootMargin ?? '0px';
  const threshold = options?.threshold ?? 0;
  return `${rootMargin}|${threshold}`;
}

function getSharedObserver(
  fragmentInstance,
  onIntersection,
  options,
) {
  // Register this callback for the
  // fragment instance.
  const existing =
    callbackMap.get(fragmentInstance);
  callbackMap.set(
    fragmentInstance,
    existing
      ? [...existing, onIntersection]
      : [onIntersection],
  );

  const key = getOptionsKey(options);
  if (observerCache.has(key)) {
    return observerCache.get(key);
  }

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        // Look up which FragmentInstances own
        // this element.
        const fragmentInstances =
          entry.target.reactFragments;
        if (fragmentInstances) {
          for (const inst of fragmentInstances) {
            const callbacks =
              callbackMap.get(inst) || [];
            callbacks.forEach(cb => cb(entry));
          }
        }
      }
    },
    options,
  );

  observerCache.set(key, observer);
  return observer;
}

export default function ObservedGroup({
  onIntersection,
  options,
  children,
}) {
  const fragmentRef = useRef(null);

  useLayoutEffect(() => {
    const fragmentInstance = fragmentRef.current;
    const observer = getSharedObserver(
      fragmentInstance,
      onIntersection,
      options,
    );
    fragmentInstance.observeUsing(observer);
    return () => {
      fragmentInstance.unobserveUsing(observer);
      callbackMap.delete(fragmentInstance);
    };
  }, [onIntersection, options]);

  return (
    <Fragment ref={fragmentRef}>
      {children}
    </Fragment>
  );
}
```

```css
.page {
  transition: background 0.3s;
}

.filler {
  height: 500px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #aaa;
  font-size: 14px;
}

.card {
  padding: 16px;
  background: white;
  border: 1px solid #ddd;
  border-radius: 8px;
  margin: 0 16px;
  box-shadow: 0 1px 3px rgba(0,0,0,0.08);
  font-weight: 600;
  font-size: 14px;
}

.card.green {
  border-left: 3px solid #28a745;
}

.card.blue {
  border-left: 3px solid #007bff;
}
```

```js src/Card.js hidden
export default function Card({ title, className }) {
  return <div className={'card' + (className ? ' ' + className : '')}>{title}</div>;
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
[在 React 官方原文章节中运行、编辑此示例](https://react.dev/reference/react/Fragment#caching-global-intersection-observer)。
:::


使用相同选项的多个 `ObservedGroup` 组件会复用一个 `IntersectionObserver`。无论哪个区域滚动进入视野，共享观察器都会触发，并通过 `reactFragments` 将条目分发给正确的回调。
