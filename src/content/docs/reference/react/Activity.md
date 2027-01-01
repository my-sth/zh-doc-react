---
title: "<Activity>"
slug: "reference/react/Activity"
original: "https://react.dev/reference/react/Activity"
sourceHash: "832146da25b0779d44e37051f510d6e8f49c0401e5e366657231cd7432aee9f7"
---

<span id="react-activity-page"></span>

`<Activity>` 让你隐藏和恢复其子组件的 UI 与内部状态。

```js
<Activity mode={visibility}>
  <Sidebar />
</Activity>
```

## API 参考 {#reference}

### `<Activity>` {#activity}

可以使用 Activity 隐藏应用的一部分：

```js [[1, 1, "\\"hidden\\""], [2, 2, "<Sidebar />"], [3, 1, "\\"visible\\""]]
<Activity mode={isShowingSidebar ? "visible" : "hidden"}>
  <Sidebar />
</Activity>
```

当 Activity 边界处于**隐藏**状态时，React 会使用 `display: "none"` CSS 属性，在视觉上隐藏**其子组件**。React 也会销毁这些子组件的 Effect，清理所有正在运行的订阅。

隐藏期间，子组件仍会响应新的 props 进行重新渲染，只不过优先级比其他内容低。

当边界再次变为**可见**时，React 会重新显示子组件，恢复它们之前的状态并重新创建 Effect。

因此，可以把 Activity 理解为一种用于渲染“后台活动”的机制。不必彻底丢弃很可能再次变为可见的内容，而是通过 Activity 保留并恢复这些内容的 UI 与内部状态，同时确保隐藏内容不会产生不必要的副作用。

[参见下文更多示例。](#usage)

#### Props {#props}

- `children`：你希望显示和隐藏的 UI。
- `mode`：字符串值，可以是 `'visible'` 或 `'hidden'`。省略时默认为 `'visible'`。

#### 注意事项 {#caveats}

- 如果 Activity 渲染在 [ViewTransition](/zh-doc-react/reference/react/ViewTransition/) 内部，并且由于 [startTransition](/zh-doc-react/reference/react/startTransition/) 引起的更新而变为可见，它将激活 ViewTransition 的 `enter` 动画。如果 Activity 变为隐藏，则会激活 `exit` 动画。
- 只渲染文本的*隐藏* Activity 不会输出任何内容，而非渲染隐藏的文本，因为不存在可应用可见性变化的对应 DOM 元素。例如，对于 `const ComponentThatJustReturnsText = () => "Hello, World!"`，`<Activity mode="hidden"><ComponentThatJustReturnsText /></Activity>` 不会在 DOM 中产生任何输出。`<Activity mode="visible"><ComponentThatJustReturnsText /></Activity>` 则会渲染可见文本。

## 使用方式 {#usage}

### 恢复隐藏组件的状态 {#restoring-the-state-of-hidden-components}

在 React 中，如果希望根据条件显示或隐藏组件，通常会根据该条件来挂载或卸载组件：

```jsx
{isShowingSidebar && (
  <Sidebar />
)}
```

但是，卸载组件会销毁其内部状态，而这并不总是符合你的预期。

如果改用 Activity 边界隐藏组件，React 就会“保存”它的状态以供之后使用：

```jsx
<Activity mode={isShowingSidebar ? "visible" : "hidden"}>
  <Sidebar />
</Activity>
```

这样，就可以先隐藏组件，然后再将它恢复到之前的状态。

下面的示例中有一个带可展开区域的侧边栏。可以点击“Overview”来显示下方的三个子项。应用的主区域中还有一个按钮用于隐藏和显示侧边栏。

试着展开 Overview 区域，然后关闭侧边栏，再重新打开：

```js src/App.js active
import { useState } from 'react';
import Sidebar from './Sidebar.js';

export default function App() {
  const [isShowingSidebar, setIsShowingSidebar] = useState(true);

  return (
    <>
      {isShowingSidebar && (
        <Sidebar />
      )}

      <main>
        <button onClick={() => setIsShowingSidebar(!isShowingSidebar)}>
          Toggle sidebar
        </button>
        <h1>Main content</h1>
      </main>
    </>
  );
}
```

```js src/Sidebar.js
import { useState } from 'react';

export default function Sidebar() {
  const [isExpanded, setIsExpanded] = useState(false)

  return (
    <nav>
      <button onClick={() => setIsExpanded(!isExpanded)}>
        Overview
        <span className={`indicator ${isExpanded ? 'down' : 'right'}`}>
          &#9650;
        </span>
      </button>

      {isExpanded && (
        <ul>
          <li>Section 1</li>
          <li>Section 2</li>
          <li>Section 3</li>
        </ul>
      )}
    </nav>
  );
}
```

```css
body { height: 275px; margin: 0; }
#root {
  display: flex;
  gap: 10px;
  height: 100%;
}
nav {
  padding: 10px;
  background: #eee;
  font-size: 14px;
  height: 100%;
}
main {
  padding: 10px;
}
p {
  margin: 0;
}
h1 {
  margin-top: 10px;
}
.indicator {
  margin-left: 4px;
  display: inline-block;
  rotate: 90deg;
}
.indicator.down {
  rotate: 180deg;
}
```

:::info[交互示例]
[在 React 官方原文章节中运行、编辑此示例](https://react.dev/reference/react/Activity#restoring-the-state-of-hidden-components)。
:::

Overview 区域每次都从折叠状态开始。由于 `isShowingSidebar` 切换为 `false` 时会卸载侧边栏，它的所有内部状态都丢失了。

这是非常适合使用 Activity 的场景。即使在视觉上隐藏侧边栏，也可以保留其内部状态。

将侧边栏的条件渲染替换为一个 Activity 边界：

```jsx {7,9}
// Before
{isShowingSidebar && (
  <Sidebar />
)}

// After
<Activity mode={isShowingSidebar ? 'visible' : 'hidden'}>
  <Sidebar />
</Activity>
```

再来看看新的行为：

```js src/App.js active
import { Activity, useState } from 'react';

import Sidebar from './Sidebar.js';

export default function App() {
  const [isShowingSidebar, setIsShowingSidebar] = useState(true);

  return (
    <>
      <Activity mode={isShowingSidebar ? 'visible' : 'hidden'}>
        <Sidebar />
      </Activity>

      <main>
        <button onClick={() => setIsShowingSidebar(!isShowingSidebar)}>
          Toggle sidebar
        </button>
        <h1>Main content</h1>
      </main>
    </>
  );
}
```

```js src/Sidebar.js
import { useState } from 'react';

export default function Sidebar() {
  const [isExpanded, setIsExpanded] = useState(false)

  return (
    <nav>
      <button onClick={() => setIsExpanded(!isExpanded)}>
        Overview
        <span className={`indicator ${isExpanded ? 'down' : 'right'}`}>
          &#9650;
        </span>
      </button>

      {isExpanded && (
        <ul>
          <li>Section 1</li>
          <li>Section 2</li>
          <li>Section 3</li>
        </ul>
      )}
    </nav>
  );
}
```

```css
body { height: 275px; margin: 0; }
#root {
  display: flex;
  gap: 10px;
  height: 100%;
}
nav {
  padding: 10px;
  background: #eee;
  font-size: 14px;
  height: 100%;
}
main {
  padding: 10px;
}
p {
  margin: 0;
}
h1 {
  margin-top: 10px;
}
.indicator {
  margin-left: 4px;
  display: inline-block;
  rotate: 90deg;
}
.indicator.down {
  rotate: 180deg;
}
```

:::info[交互示例]
[在 React 官方原文章节中运行、编辑此示例](https://react.dev/reference/react/Activity#restoring-the-state-of-hidden-components)。
:::

现在，侧边栏的内部状态可以恢复了，而且完全不需要修改侧边栏本身的实现。

### 恢复隐藏组件的 DOM {#restoring-the-dom-of-hidden-components}

Activity 边界使用 `display: none` 隐藏子组件，因此在隐藏时也会保留子组件的 DOM。这使得它非常适合保留用户可能再次交互的 UI 区域中的临时状态。

在此示例中，Contact 标签页有一个供用户输入消息的 `<textarea>`。如果输入一些文字，切换到 Home 标签页，再切回 Contact 标签页，草稿消息就会丢失：

```js src/App.js
import { useState } from 'react';
import TabButton from './TabButton.js';
import Home from './Home.js';
import Contact from './Contact.js';

export default function App() {
  const [activeTab, setActiveTab] = useState('contact');

  return (
    <>
      <TabButton
        isActive={activeTab === 'home'}
        onClick={() => setActiveTab('home')}
      >
        Home
      </TabButton>
      <TabButton
        isActive={activeTab === 'contact'}
        onClick={() => setActiveTab('contact')}
      >
        Contact
      </TabButton>

      <hr />

      {activeTab === 'home' && <Home />}
      {activeTab === 'contact' && <Contact />}
    </>
  );
}
```

```js src/TabButton.js
export default function TabButton({ onClick, children, isActive }) {
  if (isActive) {
    return <b>{children}</b>
  }

  return (
    <button onClick={onClick}>
      {children}
    </button>
  );
}
```

```js src/Home.js
export default function Home() {
  return (
    <p>Welcome to my profile!</p>
  );
}
```

```js src/Contact.js active
export default function Contact() {
  return (
    <div>
      <p>Send me a message!</p>

      <textarea />

      <p>You can find me online here:</p>
      <ul>
        <li>admin@mysite.com</li>
        <li>+123456789</li>
      </ul>
    </div>
  );
}
```

```css
body { height: 275px; }
button { margin-right: 10px }
b { display: inline-block; margin-right: 10px; }
.pending { color: #777; }
```

:::info[交互示例]
[在 React 官方原文章节中运行、编辑此示例](https://react.dev/reference/react/Activity#restoring-the-dom-of-hidden-components)。
:::

这是因为我们在 `App` 中彻底卸载了 `Contact`。Contact 标签页被卸载时，`<textarea>` 元素的内部 DOM 状态随之丢失。

如果改用 Activity 边界显示和隐藏当前标签页，就能保留每个标签页的 DOM 状态。再试一次输入文字并切换标签页，会看到草稿消息不再被重置：

```js src/App.js active
import { Activity, useState } from 'react';
import TabButton from './TabButton.js';
import Home from './Home.js';
import Contact from './Contact.js';

export default function App() {
  const [activeTab, setActiveTab] = useState('contact');

  return (
    <>
      <TabButton
        isActive={activeTab === 'home'}
        onClick={() => setActiveTab('home')}
      >
        Home
      </TabButton>
      <TabButton
        isActive={activeTab === 'contact'}
        onClick={() => setActiveTab('contact')}
      >
        Contact
      </TabButton>

      <hr />

      <Activity mode={activeTab === 'home' ? 'visible' : 'hidden'}>
        <Home />
      </Activity>
      <Activity mode={activeTab === 'contact' ? 'visible' : 'hidden'}>
        <Contact />
      </Activity>
    </>
  );
}
```

```js src/TabButton.js
export default function TabButton({ onClick, children, isActive }) {
  if (isActive) {
    return <b>{children}</b>
  }

  return (
    <button onClick={onClick}>
      {children}
    </button>
  );
}
```

```js src/Home.js
export default function Home() {
  return (
    <p>Welcome to my profile!</p>
  );
}
```

```js src/Contact.js
export default function Contact() {
  return (
    <div>
      <p>Send me a message!</p>

      <textarea />

      <p>You can find me online here:</p>
      <ul>
        <li>admin@mysite.com</li>
        <li>+123456789</li>
      </ul>
    </div>
  );
}
```

```css
body { height: 275px; }
button { margin-right: 10px }
b { display: inline-block; margin-right: 10px; }
.pending { color: #777; }
```

:::info[交互示例]
[在 React 官方原文章节中运行、编辑此示例](https://react.dev/reference/react/Activity#restoring-the-dom-of-hidden-components)。
:::

同样，借助 Activity 边界，我们在不改变 Contact 标签页实现的情况下保留了它的内部状态。

### 预渲染很可能变为可见的内容 {#pre-rendering-content-thats-likely-to-become-visible}

到目前为止，我们已经看到了 Activity 如何隐藏用户曾经交互过的内容，而不丢弃这些内容的临时状态。

不过，Activity 边界也可以用来*提前准备*用户还从未看到过的内容：

```jsx [[1, 1, "\\"hidden\\""]]
<Activity mode="hidden">
  <SlowComponent />
</Activity>
```

当 Activity 边界在首次渲染时处于**隐藏**状态，其子组件不会在页面上显示，但*仍会被渲染*，只是优先级比可见内容低，而且不会挂载它们的 Effect。

这种*预渲染*让子组件能够提前加载所需的代码或数据。因此 Activity 边界之后变为可见时，子组件就能更快出现，减少加载等待时间。

来看一个示例。

在这个演示中，Posts 标签页需要加载数据。点击它时，会看到在获取数据期间显示 Suspense 备用界面：

```js src/App.js
import { useState, Suspense } from 'react';
import TabButton from './TabButton.js';
import Home from './Home.js';
import Posts from './Posts.js';

export default function App() {
  const [activeTab, setActiveTab] = useState('home');

  return (
    <>
      <TabButton
        isActive={activeTab === 'home'}
        onClick={() => setActiveTab('home')}
      >
        Home
      </TabButton>
      <TabButton
        isActive={activeTab === 'posts'}
        onClick={() => setActiveTab('posts')}
      >
        Posts
      </TabButton>

      <hr />

      <Suspense fallback={<h1>🌀 Loading...</h1>}>
        {activeTab === 'home' && <Home />}
        {activeTab === 'posts' && <Posts />}
      </Suspense>
    </>
  );
}
```

```js src/TabButton.js hidden
export default function TabButton({ onClick, children, isActive }) {
  if (isActive) {
    return <b>{children}</b>
  }

  return (
    <button onClick={onClick}>
      {children}
    </button>
  );
}
```

```js src/Home.js
export default function Home() {
  return (
    <p>Welcome to my profile!</p>
  );
}
```

```js src/Posts.js
import { use } from 'react';
import { fetchData } from './data.js';

export default function Posts() {
  const posts = use(fetchData('/posts'));

  return (
    <ul className="items">
      {posts.map(post =>
        <li className="item" key={post.id}>
          {post.title}
        </li>
      )}
    </ul>
  );
}
```

```js src/data.js hidden
// Note: the way you would do data fetching depends on
// the framework that you use together with Suspense.
// Normally, the caching logic would be inside a framework.

let cache = new Map();

export function fetchData(url) {
  if (!cache.has(url)) {
    cache.set(url, getData(url));
  }
  return cache.get(url);
}

async function getData(url) {
  if (url.startsWith('/posts')) {
    return await getPosts();
  } else {
    throw Error('Not implemented');
  }
}

async function getPosts() {
  // Add a fake delay to make waiting noticeable.
  await new Promise(resolve => {
    setTimeout(resolve, 1000);
  });
  let posts = [];
  for (let i = 0; i < 10; i++) {
    posts.push({
      id: i,
      title: 'Post #' + (i + 1)
    });
  }
  return posts;
}
```

```css
body { height: 275px; }
button { margin-right: 10px }
b { display: inline-block; margin-right: 10px; }
.pending { color: #777; }
video { width: 300px; margin-top: 10px; aspect-ratio: 16/9; }
```

:::info[交互示例]
[在 React 官方原文章节中运行、编辑此示例](https://react.dev/reference/react/Activity#pre-rendering-content-thats-likely-to-become-visible)。
:::

这是因为 `App` 只有在对应标签页激活时才会挂载 `Posts`。

如果更新 `App`，使用 Activity 边界来显示和隐藏当前标签页，应用在首次加载时就会预渲染 `Posts`，让它在变为可见前获取数据。

现在试着点击 Posts 标签页：

```js src/App.js
import { Activity, useState, Suspense } from 'react';
import TabButton from './TabButton.js';
import Home from './Home.js';
import Posts from './Posts.js';

export default function App() {
  const [activeTab, setActiveTab] = useState('home');

  return (
    <>
      <TabButton
        isActive={activeTab === 'home'}
        onClick={() => setActiveTab('home')}
      >
        Home
      </TabButton>
      <TabButton
        isActive={activeTab === 'posts'}
        onClick={() => setActiveTab('posts')}
      >
        Posts
      </TabButton>

      <hr />

      <Suspense fallback={<h1>🌀 Loading...</h1>}>
        <Activity mode={activeTab === 'home' ? 'visible' : 'hidden'}>
          <Home />
        </Activity>
        <Activity mode={activeTab === 'posts' ? 'visible' : 'hidden'}>
          <Posts />
        </Activity>
      </Suspense>
    </>
  );
}
```

```js src/TabButton.js hidden
export default function TabButton({ onClick, children, isActive }) {
  if (isActive) {
    return <b>{children}</b>
  }

  return (
    <button onClick={onClick}>
      {children}
    </button>
  );
}
```

```js src/Home.js
export default function Home() {
  return (
    <p>Welcome to my profile!</p>
  );
}
```

```js src/Posts.js
import { use } from 'react';
import { fetchData } from './data.js';

export default function Posts() {
  const posts = use(fetchData('/posts'));

  return (
    <ul className="items">
      {posts.map(post =>
        <li className="item" key={post.id}>
          {post.title}
        </li>
      )}
    </ul>
  );
}
```

```js src/data.js hidden
// Note: the way you would do data fetching depends on
// the framework that you use together with Suspense.
// Normally, the caching logic would be inside a framework.

let cache = new Map();

export function fetchData(url) {
  if (!cache.has(url)) {
    cache.set(url, getData(url));
  }
  return cache.get(url);
}

async function getData(url) {
  if (url.startsWith('/posts')) {
    return await getPosts();
  } else {
    throw Error('Not implemented');
  }
}

async function getPosts() {
  // Add a fake delay to make waiting noticeable.
  await new Promise(resolve => {
    setTimeout(resolve, 1000);
  });
  let posts = [];
  for (let i = 0; i < 10; i++) {
    posts.push({
      id: i,
      title: 'Post #' + (i + 1)
    });
  }
  return posts;
}
```

```css
body { height: 275px; }
button { margin-right: 10px }
b { display: inline-block; margin-right: 10px; }
.pending { color: #777; }
video { width: 300px; margin-top: 10px; aspect-ratio: 16/9; }
```

:::info[交互示例]
[在 React 官方原文章节中运行、编辑此示例](https://react.dev/reference/react/Activity#pre-rendering-content-thats-likely-to-become-visible)。
:::

得益于隐藏的 Activity 边界，`Posts` 能提前做好准备，从而更快完成渲染。

通过隐藏的 Activity 边界预渲染组件，是减少用户下一步很可能交互的 UI 区域加载时间的一种有效方式。

:::info
只有从[能够激活 Suspense 边界](/zh-doc-react/reference/react/Suspense/#what-activates-a-suspense-boundary)的数据源读取的数据（例如使用 [`use`](/zh-doc-react/reference/react/use/) 读取的 Promise），才会在预渲染期间被获取。Activity 不会检测在 Effect 内获取的数据。
:::

### 加快页面加载期间的交互 {#speeding-up-interactions-during-page-load}

React 内部包含一种名为选择性水合（Selective Hydration）的性能优化。它通过*分块*水合应用的初始 HTML，使页面中某些组件即使在其他组件的代码或数据尚未加载时也能进入可交互状态。

Suspense 边界参与选择性水合，因为它们天然地将组件树划分为彼此独立的单元：

```jsx
function Page() {
  return (
    <>
      <MessageComposer />

      <Suspense fallback="Loading chats...">
        <Chats />
      </Suspense>
    </>
  )
}
```

这里，`MessageComposer` 可以在页面初始渲染期间完全水合，甚至在 `Chats` 挂载并开始获取数据之前就可交互。

因此，通过将组件树拆分为离散的单元，Suspense 让 React 能够分块水合应用的服务端渲染 HTML，使应用的不同部分尽快进入可交互状态。

那么，不使用 Suspense 的页面呢？

以这个标签页示例为例：

```jsx
function Page() {
  const [activeTab, setActiveTab] = useState('home');

  return (
    <>
      <TabButton onClick={() => setActiveTab('home')}>
        Home
      </TabButton>
      <TabButton onClick={() => setActiveTab('video')}>
        Video
      </TabButton>

      {activeTab === 'home' && (
        <Home />
      )}
      {activeTab === 'video' && (
        <Video />
      )}
    </>
  )
}
```

这里，React 必须一次性水合整个页面。如果 `Home` 或 `Video` 渲染较慢，水合期间的标签页按钮可能会显得没有响应。

用 Suspense 包裹当前标签页可以解决这个问题：

```jsx {13,20}
function Page() {
  const [activeTab, setActiveTab] = useState('home');

  return (
    <>
      <TabButton onClick={() => setActiveTab('home')}>
        Home
      </TabButton>
      <TabButton onClick={() => setActiveTab('video')}>
        Video
      </TabButton>

      <Suspense fallback={<Placeholder />}>
        {activeTab === 'home' && (
          <Home />
        )}
        {activeTab === 'video' && (
          <Video />
        )}
      </Suspense>
    </>
  )
}
```

但这一做法也会改变 UI，因为初始渲染会展示 `Placeholder` 备用界面。

我们可以改用 Activity。Activity 边界能显示和隐藏子组件，因此已天然地将组件树划分为独立的单元。与 Suspense 一样，该特性使它们能够参与选择性水合。

更新示例，使用 Activity 边界包裹当前标签页：

```jsx {13-18}
function Page() {
  const [activeTab, setActiveTab] = useState('home');

  return (
    <>
      <TabButton onClick={() => setActiveTab('home')}>
        Home
      </TabButton>
      <TabButton onClick={() => setActiveTab('video')}>
        Video
      </TabButton>

      <Activity mode={activeTab === "home" ? "visible" : "hidden"}>
        <Home />
      </Activity>
      <Activity mode={activeTab === "video" ? "visible" : "hidden"}>
        <Video />
      </Activity>
    </>
  )
}
```

现在，初始服务端渲染 HTML 仍与原始版本相同，但借助 Activity，React 可以先水合标签页按钮，甚至在挂载 `Home` 或 `Video` 之前就完成这一操作。

因此，Activity 边界除了显示和隐藏内容外，还能告诉 React 页面中的哪些部分可以独立进入可交互状态，帮助提高应用在水合期间的性能。

即使页面从不隐藏任何内容，也可以添加始终可见的 Activity 边界来提高水合性能：

```jsx
function Page() {
  return (
    <>
      <Post />

      <Activity>
        <Comments />
      </Activity>
    </>
  );
}
```

## 故障排查 {#troubleshooting}

### 隐藏的组件产生了不必要的副作用 {#my-hidden-components-have-unwanted-side-effects}

Activity 边界通过将子组件设置为 `display: none` 并清理其所有 Effect 来隐藏内容。因此，大多数正确清理副作用、行为良好的 React 组件已经能够妥善应对被 Activity 隐藏的情况。

不过，确实*存在*一些场景，隐藏组件的行为与卸载组件不同。最明显的一点是，隐藏组件的 DOM 并未被销毁，因此即使组件被隐藏，由该 DOM 产生的副作用仍会持续存在。

以 `<video>` 标签为例。通常它不需要任何清理，因为即使在播放视频，卸载该标签也会让浏览器停止播放视频和音频。试着播放这个演示中的视频，然后点击 Home：

```js src/App.js active
import { useState } from 'react';
import TabButton from './TabButton.js';
import Home from './Home.js';
import Video from './Video.js';

export default function App() {
  const [activeTab, setActiveTab] = useState('video');

  return (
    <>
      <TabButton
        isActive={activeTab === 'home'}
        onClick={() => setActiveTab('home')}
      >
        Home
      </TabButton>
      <TabButton
        isActive={activeTab === 'video'}
        onClick={() => setActiveTab('video')}
      >
        Video
      </TabButton>

      <hr />

      {activeTab === 'home' && <Home />}
      {activeTab === 'video' && <Video />}
    </>
  );
}
```

```js src/TabButton.js hidden
export default function TabButton({ onClick, children, isActive }) {
  if (isActive) {
    return <b>{children}</b>
  }

  return (
    <button onClick={onClick}>
      {children}
    </button>
  );
}
```

```js src/Home.js
export default function Home() {
  return (
    <p>Welcome to my profile!</p>
  );
}
```

```js src/Video.js
export default function Video() {
  return (
    <video
      // 'Big Buck Bunny' licensed under CC 3.0 by the Blender foundation. Hosted by archive.org
      src="https://archive.org/download/BigBuckBunny_124/Content/big_buck_bunny_720p_surround.mp4"
      controls
      playsInline
    />

  );
}
```

```css
body { height: 275px; }
button { margin-right: 10px }
b { display: inline-block; margin-right: 10px; }
.pending { color: #777; }
video { width: 300px; margin-top: 10px; aspect-ratio: 16/9; }
```

:::info[交互示例]
[在 React 官方原文章节中运行、编辑此示例](https://react.dev/reference/react/Activity#my-hidden-components-have-unwanted-side-effects)。
:::

视频如预期停止播放。

假设我们希望保留用户最近观看的时间位置，以便切回视频时无需从头开始播放。

这也是 Activity 非常适合的场景！

更新 `App`，改用隐藏的 Activity 边界隐藏非活跃标签页，而不是卸载它。看看这次演示如何运行：

```js src/App.js active
import { Activity, useState } from 'react';
import TabButton from './TabButton.js';
import Home from './Home.js';
import Video from './Video.js';

export default function App() {
  const [activeTab, setActiveTab] = useState('video');

  return (
    <>
      <TabButton
        isActive={activeTab === 'home'}
        onClick={() => setActiveTab('home')}
      >
        Home
      </TabButton>
      <TabButton
        isActive={activeTab === 'video'}
        onClick={() => setActiveTab('video')}
      >
        Video
      </TabButton>

      <hr />

      <Activity mode={activeTab === 'home' ? 'visible' : 'hidden'}>
        <Home />
      </Activity>
      <Activity mode={activeTab === 'video' ? 'visible' : 'hidden'}>
        <Video />
      </Activity>
    </>
  );
}
```

```js src/TabButton.js hidden
export default function TabButton({ onClick, children, isActive }) {
  if (isActive) {
    return <b>{children}</b>
  }

  return (
    <button onClick={onClick}>
      {children}
    </button>
  );
}
```

```js src/Home.js
export default function Home() {
  return (
    <p>Welcome to my profile!</p>
  );
}
```

```js src/Video.js
export default function Video() {
  return (
    <video
      controls
      playsInline
      // 'Big Buck Bunny' licensed under CC 3.0 by the Blender foundation. Hosted by archive.org
      src="https://archive.org/download/BigBuckBunny_124/Content/big_buck_bunny_720p_surround.mp4"
    />

  );
}
```

```css
body { height: 275px; }
button { margin-right: 10px }
b { display: inline-block; margin-right: 10px; }
.pending { color: #777; }
video { width: 300px; margin-top: 10px; aspect-ratio: 16/9; }
```

:::info[交互示例]
[在 React 官方原文章节中运行、编辑此示例](https://react.dev/reference/react/Activity#my-hidden-components-have-unwanted-side-effects)。
:::

糟糕！即使标签页已经被隐藏，视频和音频仍会继续播放，因为标签页里的 `<video>` 元素依旧存在于 DOM 中。

为解决这一问题，可以添加带有清理函数的 Effect，在清理时暂停视频：

```jsx {2,4-10,14}
export default function VideoTab() {
  const ref = useRef();

  useLayoutEffect(() => {
    const videoRef = ref.current;

    return () => {
      videoRef.pause()
    }
  }, []);

  return (
    <video
      ref={ref}
      controls
      playsInline
      src="..."
    />

  );
}
```

这里调用的是 `useLayoutEffect`，而不是 `useEffect`，因为从概念上讲清理代码与组件 UI 在视觉上隐藏这一行为绑定。如果使用普通 Effect，代码可能被诸如再次挂起的 Suspense 边界或 View Transition 延迟执行。

来看看新的行为。试着播放视频，切换到 Home 标签页，然后切回 Video 标签页：

```js src/App.js active
import { Activity, useState } from 'react';
import TabButton from './TabButton.js';
import Home from './Home.js';
import Video from './Video.js';

export default function App() {
  const [activeTab, setActiveTab] = useState('video');

  return (
    <>
      <TabButton
        isActive={activeTab === 'home'}
        onClick={() => setActiveTab('home')}
      >
        Home
      </TabButton>
      <TabButton
        isActive={activeTab === 'video'}
        onClick={() => setActiveTab('video')}
      >
        Video
      </TabButton>

      <hr />

      <Activity mode={activeTab === 'home' ? 'visible' : 'hidden'}>
        <Home />
      </Activity>
      <Activity mode={activeTab === 'video' ? 'visible' : 'hidden'}>
        <Video />
      </Activity>
    </>
  );
}
```

```js src/TabButton.js hidden
export default function TabButton({ onClick, children, isActive }) {
  if (isActive) {
    return <b>{children}</b>
  }

  return (
    <button onClick={onClick}>
      {children}
    </button>
  );
}
```

```js src/Home.js
export default function Home() {
  return (
    <p>Welcome to my profile!</p>
  );
}
```

```js src/Video.js
import { useRef, useLayoutEffect } from 'react';

export default function Video() {
  const ref = useRef();

  useLayoutEffect(() => {
    const videoRef = ref.current

    return () => {
      videoRef.pause()
    };
  }, [])

  return (
    <video
      ref={ref}
      controls
      playsInline
      // 'Big Buck Bunny' licensed under CC 3.0 by the Blender foundation. Hosted by archive.org
      src="https://archive.org/download/BigBuckBunny_124/Content/big_buck_bunny_720p_surround.mp4"
    />

  );
}
```

```css
body { height: 275px; }
button { margin-right: 10px }
b { display: inline-block; margin-right: 10px; }
.pending { color: #777; }
video { width: 300px; margin-top: 10px; aspect-ratio: 16/9; }
```

:::info[交互示例]
[在 React 官方原文章节中运行、编辑此示例](https://react.dev/reference/react/Activity#my-hidden-components-have-unwanted-side-effects)。
:::

效果很好！清理函数能确保视频在被 Activity 边界隐藏时停止播放。更棒的是，由于 `<video>` 标签从未被销毁，播放时间位置得以保留，用户切回继续观看时，视频本身无须再次初始化或下载。

这是使用 Activity 为隐藏但用户不久后很可能再次交互的 UI 区域保留临时 DOM 状态的一个很好的例子。

这个示例表明，对于 `<video>` 等特定标签，卸载与隐藏的行为并不相同。如果组件渲染的 DOM 存在副作用，而你希望在 Activity 边界隐藏组件时阻止这种副作用，请添加一个包含返回清理函数的 Effect 来清理它。

最常见的情况来自以下标签：

- `<video>`
- `<audio>`
- `<iframe>`

不过，通常而言，大多数 React 组件应该已经能够妥善处理被 Activity 边界隐藏的情况。而且，从概念上讲，应将“隐藏”的 Activity 看作已卸载的组件。

为了及早发现其他没有正确清理的 Effect（这不仅对 Activity 边界重要，也对 React 的许多其他行为很重要），我们建议使用 [`<StrictMode>`](/zh-doc-react/reference/react/StrictMode/)。

### 隐藏组件中的 Effect 没有运行 {#my-hidden-components-have-effects-that-arent-running}

当 `<Activity>` 处于“隐藏”状态时，其所有子组件的 Effect 都会被清理。从概念上讲，子组件已卸载，但 React 会保存它们的状态以供之后使用。这是 Activity 的一项特性：它意味着隐藏的 UI 区域不会维持活跃的订阅，从而减少隐藏内容所需的工作。

如果依赖 Effect 的挂载来清理组件的副作用，请重构 Effect，在它返回的清理函数中完成相关工作。

为了及早发现有问题的 Effect，建议添加 [`<StrictMode>`](/zh-doc-react/reference/react/StrictMode/)，它会主动执行 Activity 的卸载和挂载，以捕捉任何意外副作用。
