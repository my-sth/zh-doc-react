---
title: "useId"
slug: "reference/react/useId"
original: "https://react.dev/reference/react/useId"
sourceHash: "7f8f384552f236e84a49b4f09a15759b4cb5c517a46c205953200cd8ba909067"
---

<span id="react-useid-title"></span>

`useId` 是用于生成唯一 ID 的 React Hook，这些 ID 可以传递给无障碍属性。

```js
const id = useId()
```

## 参考 {#reference}

### `useId()` {#useid}

在组件顶层调用 `useId` 生成唯一 ID：

```js
import { useId } from 'react';

function PasswordField() {
  const passwordHintId = useId();
  // ...
```

[查看下方更多示例。](#usage)

#### 参数 {#parameters}

`useId` 不接受任何参数。

#### 返回值 {#returns}

`useId` 返回一个唯一的 ID 字符串，与该特定组件中的这次特定 `useId` 调用关联。

#### 注意事项 {#caveats}

- `useId` 是 Hook，因此只能在**组件顶层**或自己的 Hook 中调用，不能在循环或条件语句中调用。如有此类需要，请提取一个新组件并将状态移入其中。
- **不应使用 `useId` 为 [use()](/zh-doc-react/reference/react/use/) 生成缓存键。** ID 在组件挂载后保持稳定，但可能在渲染期间变化。缓存键应根据数据生成。
- **不应使用 `useId` 为列表生成 key。** [key 应根据数据生成。](/zh-doc-react/learn/rendering-lists/#where-to-get-your-key)
- 目前无法在[异步 Server Component](/zh-doc-react/reference/rsc/server-components/#async-components-with-server-components) 中使用 `useId`。

## 用法 {#usage}

:::warning[注意]
**不要调用 `useId` 为列表生成 key。** [key 应根据数据生成。](/zh-doc-react/learn/rendering-lists/#where-to-get-your-key)
:::

### 为无障碍属性生成唯一 ID {#generating-unique-ids-for-accessibility-attributes}

在组件顶层调用 `useId` 生成唯一 ID：

```js [[1, 4, "passwordHintId"]]
import { useId } from 'react';

function PasswordField() {
  const passwordHintId = useId();
  // ...
```

然后就可以将 **① 生成的 ID** 传给不同属性：

```js [[1, 2, "passwordHintId"], [1, 3, "passwordHintId"]]
<>
  <input type="password" aria-describedby={passwordHintId} />
  <p id={passwordHintId}>
</>
```

**通过一个示例来了解它的适用场景。**

[HTML 无障碍属性](https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA)（例如 [`aria-describedby`](https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Attributes/aria-describedby)）允许指定两个标签之间的关联关系。例如，可以指定一个元素（如输入框）由另一个元素（如段落）描述。

在普通 HTML 中，可以这样写：

```html {5,8}
<label>
  Password:
  <input
    type="password"
    aria-describedby="password-hint"
  />
</label>
<p id="password-hint">
  The password should contain at least 18 characters
</p>
```

不过，在 React 中像这样硬编码 ID 并不是好做法。一个组件可能在页面上渲染多次，而 ID 必须唯一！不要硬编码 ID，而应通过 `useId` 生成唯一 ID：

```js {4,11,14}
import { useId } from 'react';

function PasswordField() {
  const passwordHintId = useId();
  return (
    <>
      <label>
        Password:
        <input
          type="password"
          aria-describedby={passwordHintId}
        />
      </label>
      <p id={passwordHintId}>
        The password should contain at least 18 characters
      </p>
    </>
  );
}
```

这样，即使屏幕上出现多个 `PasswordField`，生成的 ID 也不会冲突。

:::info[交互示例]
[在 React 官方原文章节中运行、编辑此示例](https://react.dev/reference/react/useId#generating-unique-ids-for-accessibility-attributes)
:::

```js
import { useId } from 'react';

function PasswordField() {
  const passwordHintId = useId();
  return (
    <>
      <label>
        Password:
        <input
          type="password"
          aria-describedby={passwordHintId}
        />
      </label>
      <p id={passwordHintId}>
        The password should contain at least 18 characters
      </p>
    </>
  );
}

export default function App() {
  return (
    <>
      <h2>Choose password</h2>
      <PasswordField />
      <h2>Confirm password</h2>
      <PasswordField />
    </>
  );
}
```

```css
input { margin: 5px; }
```

[观看此视频](https://www.youtube.com/watch?v=0dNzNcuEuOo)，了解使用辅助技术时用户体验的差异。

:::warning[注意]
在[服务端渲染](/zh-doc-react/reference/react-dom/server/)时，**`useId` 要求服务端与客户端具有完全一致的组件树**。如果两端渲染的组件树不完全相同，生成的 ID 就无法匹配。
:::

#### 为什么 useId 比递增计数器更合适？ {#why-is-useid-better-than-an-incrementing-counter}

你可能会想，为什么 `useId` 比递增全局变量（如 `nextId++`）更好？

`useId` 的主要优势是 React 确保它能够与[服务端渲染](/zh-doc-react/reference/react-dom/server/)配合工作。在服务端渲染期间，组件生成 HTML 输出。随后在客户端，[水合（hydration）](/zh-doc-react/reference/react-dom/client/hydrateRoot/)将事件处理函数附加到生成的 HTML 上。水合要正常工作，客户端输出必须与服务端 HTML 匹配。

递增计数器很难保证这一点，因为 Client Component 的水合顺序可能与服务端输出 HTML 的顺序不一致。调用 `useId` 就能确保水合正常工作，并且服务端与客户端的输出一致。

React 内部根据调用组件的“父级路径”生成 `useId`。这就解释了为什么只要客户端和服务端的树相同，无论渲染顺序如何，“父级路径”都能匹配。

### 为多个相关元素生成 ID {#generating-ids-for-several-related-elements}

如果需要为多个相关元素赋予 ID，可以调用 `useId` 为它们生成一个共享前缀：

:::info[交互示例]
[在 React 官方原文章节中运行、编辑此示例](https://react.dev/reference/react/useId#generating-ids-for-several-related-elements)
:::

```js
import { useId } from 'react';

export default function Form() {
  const id = useId();
  return (
    <form>
      <label htmlFor={id + '-firstName'}>First Name:</label>
      <input id={id + '-firstName'} type="text" />
      <hr />
      <label htmlFor={id + '-lastName'}>Last Name:</label>
      <input id={id + '-lastName'} type="text" />
    </form>
  );
}
```

```css
input { margin: 5px; }
```

这样，不必为每一个需要唯一 ID 的元素都调用一次 `useId`。

### 为所有生成的 ID 指定共享前缀 {#specifying-a-shared-prefix-for-all-generated-ids}

如果在一个页面上渲染多个独立的 React 应用，请调用 [`createRoot`](/zh-doc-react/reference/react-dom/client/createRoot/#parameters) 或 [`hydrateRoot`](/zh-doc-react/reference/react-dom/client/hydrateRoot/) 时通过选项传入 `identifierPrefix`。这样就能确保不同应用生成的 ID 永远不会冲突，因为 `useId` 生成的每个标识符都会以你指定的不同前缀开头。

:::info[交互示例]
[在 React 官方原文章节中运行、编辑此示例](https://react.dev/reference/react/useId#specifying-a-shared-prefix-for-all-generated-ids)
:::

```html public/index.html
<!DOCTYPE html>
<html>
  <head><title>My app</title></head>
  <body>
    <div id="root1"></div>
    <div id="root2"></div>
  </body>
</html>
```

```js
import { useId } from 'react';

function PasswordField() {
  const passwordHintId = useId();
  console.log('Generated identifier:', passwordHintId)
  return (
    <>
      <label>
        Password:
        <input
          type="password"
          aria-describedby={passwordHintId}
        />
      </label>
      <p id={passwordHintId}>
        The password should contain at least 18 characters
      </p>
    </>
  );
}

export default function App() {
  return (
    <>
      <h2>Choose password</h2>
      <PasswordField />
    </>
  );
}
```

```js src/index.js active
import { createRoot } from 'react-dom/client';
import App from './App.js';
import './styles.css';

const root1 = createRoot(document.getElementById('root1'), {
  identifierPrefix: 'my-first-app-'
});
root1.render(<App />);

const root2 = createRoot(document.getElementById('root2'), {
  identifierPrefix: 'my-second-app-'
});
root2.render(<App />);
```

```css
#root1 {
  border: 5px solid blue;
  padding: 10px;
  margin: 5px;
}

#root2 {
  border: 5px solid green;
  padding: 10px;
  margin: 5px;
}

input { margin: 5px; }
```

### 在客户端和服务端使用相同的 ID 前缀 {#using-the-same-id-prefix-on-the-client-and-the-server}

如果[在同一个页面上渲染多个独立的 React 应用](#specifying-a-shared-prefix-for-all-generated-ids)，其中部分应用使用服务端渲染，请确保客户端调用 [`hydrateRoot`](/zh-doc-react/reference/react-dom/client/hydrateRoot/) 时传入的 `identifierPrefix` 与传给 [服务端 API](/zh-doc-react/reference/react-dom/server/)（例如 [`renderToPipeableStream`](/zh-doc-react/reference/react-dom/server/renderToPipeableStream/)）的 `identifierPrefix` 相同。

```js
// Server
import { renderToPipeableStream } from 'react-dom/server';

const { pipe } = renderToPipeableStream(
  <App />,
  { identifierPrefix: 'react-app1' }
);
```

```js
// Client
import { hydrateRoot } from 'react-dom/client';

const domNode = document.getElementById('root');
const root = hydrateRoot(
  domNode,
  reactNode,
  { identifierPrefix: 'react-app1' }
);
```

如果页面上只有一个 React 应用，则无需传入 `identifierPrefix`。
