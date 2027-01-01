---
title: "createPortal"
slug: "reference/react-dom/createPortal"
original: "https://react.dev/reference/react-dom/createPortal"
sourceHash: "505e9686878949a30e10d875b0d01621f79f0281f79a41effec501384b6bbec8"
---

<span id="react-createPortal-title"></span>

`createPortal` 让你将一些子节点渲染到 DOM 中的其他位置。

```js
<div>
  <SomeComponent />
  {createPortal(children, domNode, key?)}
</div>
```

## 参考 {#reference}

### `createPortal(children, domNode, key?)` {#createportal}

要创建 Portal，请调用 `createPortal`，传入一些 JSX，以及它们应该渲染到的 DOM 节点：

```js
import { createPortal } from 'react-dom';

// ...

<div>
  <p>This child is placed in the parent div.</p>
  {createPortal(
    <p>This child is placed in the document body.</p>,
    document.body
  )}
</div>
```

[查看下方的更多示例。](#usage)

Portal 只改变 DOM 节点的实际放置位置。在其他所有方面，渲染到 Portal 中的 JSX 都和渲染它的 React 组件的子节点一样。例如，子节点可以访问父级树提供的 context，事件也会按照 React 树从子节点向父节点冒泡。

#### 参数 {#parameters}

* `children`：React 可以渲染的任何内容，例如一段 JSX（如 `<div />` 或 `<SomeComponent />`）、[Fragment](/zh-doc-react/reference/react/Fragment/)（`<>...</>`）、字符串、数字，或者由这些内容组成的数组。

* `domNode`：某个 DOM 节点，例如 `document.getElementById()` 返回的节点。该节点必须已经存在。在更新期间传入不同的 DOM 节点，会导致 Portal 的内容重新创建。

* **可选** `key`：一个唯一的字符串或数字，用作 Portal 的 [key](/zh-doc-react/learn/rendering-lists/#keeping-list-items-in-order-with-key)。

#### 返回值 {#returns}

`createPortal` 返回一个 React 节点，可以将其包含在 JSX 中，也可以直接从 React 组件返回。如果 React 在渲染输出中遇到它，就会把指定的 `children` 放入指定的 `domNode` 内部。

#### 注意事项 {#caveats}

* Portal 中的事件按照 React 树而非 DOM 树传播。例如，如果点击 Portal 内部，而该 Portal 被 `<div onClick>` 包裹，那么这个 `onClick` 处理函数就会触发。如果这造成问题，可以在 Portal 内阻止事件传播，或者在 React 树中将 Portal 本身移到更高的位置。

## 用法 {#usage}

### 渲染到 DOM 的其他位置 {#rendering-to-a-different-part-of-the-dom}

*Portal（传送门）* 允许组件将部分子节点渲染到 DOM 的其他位置。这样，组件的一部分就能从它所在的容器中“逃逸”出来。例如，组件可以显示一个位于页面其他内容之上、且在其外部的模态对话框或提示框。

要创建 Portal，请渲染 `createPortal` 的返回结果，并向它传入（1）一些 JSX 和（2）这些 JSX 应当放置到的 DOM 节点：

```js [[1, 8, "<p>This child is placed in the document body.</p>"], [2, 9, "document.body"]]
import { createPortal } from 'react-dom';

function MyComponent() {
  return (
    <div style={{ border: '2px solid black' }}>
      <p>This child is placed in the parent div.</p>
      {createPortal(
        <p>This child is placed in the document body.</p>,
        document.body
      )}
    </div>
  );
}
```

React 将把（1）你传入的 JSX 对应的 DOM 节点放入（2）你指定的 DOM 节点内部。

如果不使用 Portal，第二个 `<p>` 会被放置在父级 `<div>` 内，但 Portal 将它“传送”到了 [`document.body`](https://developer.mozilla.org/en-US/docs/Web/API/Document/body)：

```js
import { createPortal } from 'react-dom';

export default function MyComponent() {
  return (
    <div style={{ border: '2px solid black' }}>
      <p>This child is placed in the parent div.</p>
      {createPortal(
        <p>This child is placed in the document body.</p>,
        document.body
      )}
    </div>
  );
}
```

:::info[交互示例]
[在官网运行示例](https://react.dev/reference/react-dom/createPortal#rendering-to-a-different-part-of-the-dom)
:::

注意，第二个段落在视觉上出现在带边框的父级 `<div>` 外部。如果使用开发者工具检查 DOM 结构，就会发现第二个 `<p>` 被直接放入了 `<body>`：

```html {4-6,9}
<body>
  <div id="root">
    ...
      <div style="border: 2px solid black">
        <p>This child is placed inside the parent div.</p>
      </div>
    ...
  </div>
  <p>This child is placed in the document body.</p>
</body>
```

Portal 只改变 DOM 节点的实际放置位置。在其他所有方面，渲染到 Portal 中的 JSX 都和渲染它的 React 组件的子节点一样。例如，子节点可以访问父级树提供的 context，事件也仍然会按照 React 树从子节点向父节点冒泡。

### 使用 Portal 渲染模态对话框 {#rendering-a-modal-dialog-with-a-portal}

你可以使用 Portal 创建浮在页面其他内容之上的模态对话框，即使唤起对话框的组件位于具有 `overflow: hidden` 或其他会干扰对话框的样式的容器内部，也能正常显示。

在这个示例中，两个容器都具有会干扰模态对话框的样式，但渲染到 Portal 中的对话框并不受影响，因为在 DOM 中，模态对话框并不包含在父级 JSX 元素内。

```js src/App.js active
import NoPortalExample from './NoPortalExample';
import PortalExample from './PortalExample';

export default function App() {
  return (
    <>
      <div className="clipping-container">
        <NoPortalExample  />
      </div>
      <div className="clipping-container">
        <PortalExample />
      </div>
    </>
  );
}
```

```js src/NoPortalExample.js
import { useState } from 'react';
import ModalContent from './ModalContent.js';

export default function NoPortalExample() {
  const [showModal, setShowModal] = useState(false);
  return (
    <>
      <button onClick={() => setShowModal(true)}>
        Show modal without a portal
      </button>
      {showModal && (
        <ModalContent onClose={() => setShowModal(false)} />
      )}
    </>
  );
}
```

```js src/PortalExample.js active
import { useState } from 'react';
import { createPortal } from 'react-dom';
import ModalContent from './ModalContent.js';

export default function PortalExample() {
  const [showModal, setShowModal] = useState(false);
  return (
    <>
      <button onClick={() => setShowModal(true)}>
        Show modal using a portal
      </button>
      {showModal && createPortal(
        <ModalContent onClose={() => setShowModal(false)} />,
        document.body
      )}
    </>
  );
}
```

```js src/ModalContent.js
export default function ModalContent({ onClose }) {
  return (
    <div className="modal">
      <div>I'm a modal dialog</div>
      <button onClick={onClose}>Close</button>
    </div>
  );
}
```

```css src/styles.css
.clipping-container {
  position: relative;
  border: 1px solid #aaa;
  margin-bottom: 12px;
  padding: 12px;
  width: 250px;
  height: 80px;
  overflow: hidden;
}

.modal {
  display: flex;
  justify-content: space-evenly;
  align-items: center;
  box-shadow: rgba(100, 100, 111, 0.3) 0px 7px 29px 0px;
  background-color: white;
  border: 2px solid rgb(240, 240, 240);
  border-radius: 12px;
  position:  absolute;
  width: 250px;
  top: 70px;
  left: calc(50% - 125px);
  bottom: 70px;
}
```

:::info[交互示例]
[在官网运行示例](https://react.dev/reference/react-dom/createPortal#rendering-a-modal-dialog-with-a-portal)
:::

:::warning[陷阱]
使用 Portal 时，务必确保应用具有可访问性。例如，你可能需要管理键盘焦点，让用户能够自然地将焦点移入和移出 Portal。

创建模态对话框时，请遵循 [WAI-ARIA 模态对话框编写实践](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal)。如果使用社区提供的包，请确认它具有可访问性并遵循这些指南。
:::

### 将 React 组件渲染到非 React 的服务端标记中 {#rendering-react-components-into-non-react-server-markup}

如果 React 根节点只是某个不使用 React 构建的静态页面或服务端渲染页面的一部分，那么 Portal 也很有用。例如，如果页面由 Rails 之类的服务端框架构建，可以在侧栏等静态区域中创建可交互的区域。与[创建多个独立的 React 根节点](/zh-doc-react/reference/react-dom/client/createRoot/#rendering-a-page-partially-built-with-react)相比，Portal 让你能够将应用看作具有共享状态的单一 React 树，即使不同部分被渲染到 DOM 的不同位置。

```html public/index.html
<!DOCTYPE html>
<html>
  <head><title>My app</title></head>
  <body>
    <h1>Welcome to my hybrid app</h1>
    <div class="parent">
      <div class="sidebar">
        This is server non-React markup
        <div id="sidebar-content"></div>
      </div>
      <div id="root"></div>
    </div>
  </body>
</html>
```

```js src/index.js
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.js';
import './styles.css';

const root = createRoot(document.getElementById('root'));
root.render(
  <StrictMode>
    <App />
  </StrictMode>
);
```

```js src/App.js active
import { createPortal } from 'react-dom';

const sidebarContentEl = document.getElementById('sidebar-content');

export default function App() {
  return (
    <>
      <MainContent />
      {createPortal(
        <SidebarContent />,
        sidebarContentEl
      )}
    </>
  );
}

function MainContent() {
  return <p>This part is rendered by React</p>;
}

function SidebarContent() {
  return <p>This part is also rendered by React!</p>;
}
```

```css
.parent {
  display: flex;
  flex-direction: row;
}

#root {
  margin-top: 12px;
}

.sidebar {
  padding:  12px;
  background-color: #eee;
  width: 200px;
  height: 200px;
  margin-right: 12px;
}

#sidebar-content {
  margin-top: 18px;
  display: block;
  background-color: white;
}

p {
  margin: 0;
}
```

:::info[交互示例]
[在官网运行示例](https://react.dev/reference/react-dom/createPortal#rendering-react-components-into-non-react-server-markup)
:::

### 将 React 组件渲染到非 React 的 DOM 节点中 {#rendering-react-components-into-non-react-dom-nodes}

你也可以使用 Portal 管理由 React 之外的代码管理的 DOM 节点的内容。例如，假设正在集成一个非 React 的地图控件，并希望在弹出框中渲染 React 内容。为此，声明一个 `popupContainer` 状态变量，存储你要渲染内容的目标 DOM 节点：

```js
const [popupContainer, setPopupContainer] = useState(null);
```

创建第三方控件时，存储该控件返回的 DOM 节点，以便将内容渲染进去：

```js {5-6}
useEffect(() => {
  if (mapRef.current === null) {
    const map = createMapWidget(containerRef.current);
    mapRef.current = map;
    const popupDiv = addPopupToMapWidget(map);
    setPopupContainer(popupDiv);
  }
}, []);
```

这样，一旦 `popupContainer` 可用，就可以使用 `createPortal` 将 React 内容渲染进去：

```js {3-6}
return (
  <div style={{ width: 250, height: 250 }} ref={containerRef}>
    {popupContainer !== null && createPortal(
      <p>Hello from React!</p>,
      popupContainer
    )}
  </div>
);
```

下面是一个可以动手尝试的完整示例：

```json package.json hidden
{
  "dependencies": {
    "leaflet": "1.9.1",
    "react": "latest",
    "react-dom": "latest",
    "react-scripts": "latest",
    "remarkable": "2.0.1"
  },
  "scripts": {
    "start": "react-scripts start",
    "build": "react-scripts build",
    "test": "react-scripts test --env=jsdom",
    "eject": "react-scripts eject"
  }
}
```

```js src/App.js
import { useRef, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { createMapWidget, addPopupToMapWidget } from './map-widget.js';

export default function Map() {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const [popupContainer, setPopupContainer] = useState(null);

  useEffect(() => {
    if (mapRef.current === null) {
      const map = createMapWidget(containerRef.current);
      mapRef.current = map;
      const popupDiv = addPopupToMapWidget(map);
      setPopupContainer(popupDiv);
    }
  }, []);

  return (
    <div style={{ width: 250, height: 250 }} ref={containerRef}>
      {popupContainer !== null && createPortal(
        <p>Hello from React!</p>,
        popupContainer
      )}
    </div>
  );
}
```

```js src/map-widget.js
import 'leaflet/dist/leaflet.css';
import * as L from 'leaflet';

export function createMapWidget(containerDomNode) {
  const map = L.map(containerDomNode);
  map.setView([0, 0], 0);
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    attribution: '© OpenStreetMap'
  }).addTo(map);
  return map;
}

export function addPopupToMapWidget(map) {
  const popupDiv = document.createElement('div');
  L.popup()
    .setLatLng([0, 0])
    .setContent(popupDiv)
    .openOn(map);
  return popupDiv;
}
```

```css
button { margin: 5px; }
```

:::info[交互示例]
[在官网运行示例](https://react.dev/reference/react-dom/createPortal#rendering-react-components-into-non-react-dom-nodes)
:::
