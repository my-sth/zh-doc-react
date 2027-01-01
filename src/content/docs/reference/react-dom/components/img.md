---
title: "<img>"
slug: "reference/react-dom/components/img"
original: "https://react.dev/reference/react-dom/components/img"
sourceHash: "b2714854871a550d5b5dbc1fd9b17394241751e1741c8efcba5f133b6b6c4576"
---

<span id="react-img-title"></span>

[浏览器内置的 `<img>` 组件](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/img)可用于嵌入图像。

```js
<img src="photo.jpg" alt="A person walking through a park" />
```

## 参考 {#reference}

### `<img>` {#img}

要显示图像，可以渲染[浏览器内置的 `<img>` 组件](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/img)。

```js
<img src="photo.jpg" alt="A person walking through a park" />
```

[查看更多示例。](#usage)

#### Props {#props}

`<img>` 支持所有[通用元素 props](/zh-doc-react/reference/react-dom/components/common/#common-props)。

- `alt`：字符串。指定图像的替代文本。如果图像仅用于装饰，则使用空字符串。
- `crossOrigin`：字符串。指定获取图像时使用的 [CORS 策略](https://developer.mozilla.org/en-US/docs/Web/HTML/Attributes/crossorigin)。可用值为 `anonymous` 和 `use-credentials`。
- `decoding`：字符串。提示浏览器是否应当等待图像完成解码后再呈现其他内容。可用值为 `async`、`sync` 和 `auto`（默认值）。
- `fetchPriority`：字符串。提示获取图像的相对优先级。可用值为 `high`、`low` 和 `auto`（默认值）。在服务端渲染期间，`fetchPriority="low"` 也会阻止 React [自动预加载图像](#controlling-image-preloading-during-server-rendering)。
- `height`：数字或字符串。指定图像渲染后的高度。
- `loading`：字符串。指定浏览器是否应延迟到图像接近视口时才加载。可用值为 `eager`（默认值）和 `lazy`。设置 `loading="lazy"` 会阻止 React [自动预加载图像](#controlling-image-preloading-during-server-rendering)。
- `onError`：[事件处理函数](/zh-doc-react/reference/react-dom/components/common/#event-handler)。图像加载失败时触发。
- `onLoad`：[事件处理函数](/zh-doc-react/reference/react-dom/components/common/#event-handler)。图像加载完成时触发。传入 `onLoad` 会使 React [在客户端渲染的 View Transition 更新期间不等待该图像](#waiting-for-an-image-during-a-view-transition)。
- `referrerPolicy`：字符串。指定获取图像时发送的[来源引用信息](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/img#referrerpolicy)。
- `sizes`：字符串。指定不同页面布局下的图像尺寸，与 `srcSet` 配合使用。
- `src`：字符串。指定图像的 URL。
- `srcSet`：字符串。指定一个或多个候选图像来源，由浏览器选择。
- `useMap`：字符串。将图像与[客户端图像映射](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/map)关联。
- `width`：数字或字符串。指定图像渲染后的宽度。

#### 注意事项 {#caveats}

- 不要向 `src` 传入空字符串。这可能导致浏览器再次请求当前页面。React 在开发环境中会发出警告，并省略该属性。要不渲染图像，请省略 `<img>`，或向 `src` 传入 `null`。
- `<img>` 不能有子元素，也不能使用 `dangerouslySetInnerHTML`。如果传入任意一个，React 都会抛出错误。
- `fetchPriority="low"` 不会阻止 React 在客户端渲染的 View Transition 更新期间等待图像加载。要退出该等待行为，请使用 `loading="lazy"` 或 `onLoad` 处理函数。

## 用法 {#usage}

### 显示图像 {#displaying-an-image}

将图像 URL 传给 `src`，并将文本描述传给 `alt`：

```js
export default function Profile() {
  return (
    <img
      src="https://react.dev/images/docs/scientists/yXOvdOSs.jpg"
      alt="Hedy Lamarr"
      width={100}
      height={100}
    />
  );
}
```

```css
img {
  border-radius: 50%;
  object-fit: cover;
}
```

:::info[交互示例]
[在官网运行示例](https://react.dev/reference/react-dom/components/img#displaying-an-image)
:::


知道图像尺寸时，请指定 `width` 和 `height`，以便浏览器在图像加载之前预留空间。对于装饰性图像，传入 `alt=""`，让屏幕阅读器忽略它。

### 控制服务端渲染时的图像预加载 {#controlling-image-preloading-during-server-rendering}

服务端渲染时，React 默认会为 `<img>` 自动生成预加载提示。这可以让浏览器在遇到渲染后的 HTML 中的 `<img>` 之前就开始获取图像。

对不应接收此提示的图像，添加 `loading="lazy"` 或 `fetchPriority="low"`：

```js
function ProductPage() {
  return (
    <>
      <img src="hero.jpg" alt="Featured product" />
      <img src="thumbnail.jpg" alt="Related product" loading="lazy" />
      <img src="secondary.jpg" alt="Another product" fetchPriority="low" />
    </>
  );
}
```

本例中，React 仅为 `hero.jpg` 生成预加载提示。根据服务端 API 或框架的不同，React 可能渲染一个与此元素等效的元素：

```html
<link rel="preload" as="image" href="hero.jpg" />
```

React 也可能在 `Link` 响应头中提供相同的提示。其余两张图像在渲染后的 HTML 中仍保留各自的 `loading` 和 `fetchPriority` props，但 React 不会为它们生成预加载提示。`loading="lazy"` prop 要求浏览器延迟到图像接近视口时才加载它。`fetchPriority="low"` prop 允许图像立即加载，但提示浏览器以较低的优先级获取。

当图像在 `<picture>` 或 `<noscript>` 元素内，或其 `src` / `srcSet` 为 data URL 时，React 也不会自动预加载该图像。

如果通过框架或组件库渲染图像，请查阅其文档了解默认行为。React 根据底层 `<img>` 的 props 决定是否自动生成预加载提示。例如，某个图像组件可能默认添加 `loading="lazy"`，并提供单独的选项以显式预加载特定图像。

如需创建显式的预加载提示，请调用 [`preload`](/zh-doc-react/reference/react-dom/preload/)。

### View Transition 期间等待图像 {#waiting-for-an-image-during-a-view-transition}

在 [`<ViewTransition>`](/zh-doc-react/reference/react/ViewTransition/) 更新期间，React 会在动画开始之前最多等待 500 毫秒，让可见图像完成加载。这既包括新渲染的 `<img>` 元素，也包括 `src` 或 `srcSet` 发生变化的已有图像。设置 `loading="lazy"` 或添加 `onLoad` 处理函数，可以让图像退出等待行为。

比较 Suspense 边界在 `<ViewTransition>` 内外展示内容时，同一图像的呈现效果：

```js
import {
  ViewTransition,
  Suspense,
  use,
  useState,
} from 'react';
import { fetchImageSrc } from './image.js';

function Profile({ cacheKey }) {
  const src = use(fetchImageSrc(cacheKey));
  return (
    <div className="card">
      <img src={src} alt="" width={80} height={80} />
      <p>Jack Pope</p>
    </div>
  );
}

function ProfilePlaceholder() {
  return (
    <div className="card">
      <div className="avatar-placeholder" />
      <p className="name-placeholder">&nbsp;</p>
    </div>
  );
}

export default function App() {
  const [showWithTransition, setShowWithTransition] =
    useState(false);
  const [showWithoutTransition, setShowWithoutTransition] =
    useState(false);
  return (
    <>
      <button onClick={() => setShowWithTransition(true)}>
        Show profile with View Transition
      </button>
      {showWithTransition && (
        <ViewTransition>
          <Suspense fallback={<ProfilePlaceholder />}>
            <Profile cacheKey="with-transition" />
          </Suspense>
        </ViewTransition>
      )}
      <hr />
      <button onClick={() => setShowWithoutTransition(true)}>
        Show profile without View Transition
      </button>
      {showWithoutTransition && (
        <Suspense fallback={<ProfilePlaceholder />}>
          <Profile cacheKey="without-transition" />
        </Suspense>
      )}
    </>
  );
}
```

```js src/image.js hidden
// Normally, the caching logic would be inside a framework.
const cache = new Map();

export function fetchImageSrc(cacheKey) {
  if (!cache.has(cacheKey)) {
    cache.set(cacheKey, loadImageSrc());
  }
  return cache.get(cacheKey);
}

async function loadImageSrc() {
  // Delay the response so the Suspense fallback is visible.
  await new Promise(resolve => setTimeout(resolve, 1000));
  // Add a unique parameter so the image isn't cached.
  return 'https://react.dev/images/team/jack-pope.jpg?t=' + Date.now();
}
```

```css
#root {
  min-height: 390px;
}
.card {
  margin-top: 1em;
}
.card img {
  display: block;
  border-radius: 50%;
  background: #dfe3e9;
}
.card p {
  font-weight: bold;
}
.avatar-placeholder {
  width: 80px;
  height: 80px;
  border-radius: 50%;
  background: #dfe3e9;
}
.name-placeholder {
  width: 90px;
  border-radius: 4px;
  background: #dfe3e9;
}
hr {
  margin: 16px 0;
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
[在官网运行示例](https://react.dev/reference/react-dom/components/img#waiting-for-an-image-during-a-view-transition)
:::


使用 `<ViewTransition>` 时，React 在图像加载期间会将骨架屏保持可见最多 500 毫秒，因此能够在展示卡片时就让图像就位。不使用 `<ViewTransition>` 时，Suspense 在 Promise 兑现后立即停止显示骨架屏。如果图像仍在加载，则先显示卡片，之后图像才突然出现。
