---
title: "useInsertionEffect"
slug: "reference/react/useInsertionEffect"
original: "https://react.dev/reference/react/useInsertionEffect"
sourceHash: "53322f3695005b7d92399de39b494a298d93ed80db40b2854033cb08750832f2"
---

<span id="react-useinsertioneffect-title"></span>

:::warning[注意]
`useInsertionEffect` 面向 CSS-in-JS 库作者。除非你正在开发 CSS-in-JS 库并需要注入样式的位置，否则你可能更需要 [`useEffect`](/zh-doc-react/reference/react/useEffect/) 或 [`useLayoutEffect`](/zh-doc-react/reference/react/useLayoutEffect/)。
:::

`useInsertionEffect` 允许在任何布局 Effect 触发之前向 DOM 插入元素。

```js
useInsertionEffect(setup, dependencies?)
```

## 参考 {#reference}

### `useInsertionEffect(setup, dependencies?)` {#useinsertioneffect}

调用 `useInsertionEffect`，在任何可能需要读取布局的 Effect 触发之前插入样式：

```js
import { useInsertionEffect } from 'react';

// Inside your CSS-in-JS library
function useCSS(rule) {
  useInsertionEffect(() => {
    // ... inject <style> tags here ...
  });
  return rule;
}
```

[查看下方更多示例。](#usage)

#### 参数 {#parameters}

- `setup`：包含 Effect 逻辑的函数。setup 函数也可以选择返回一个 *cleanup（清理）* 函数。组件被添加到 DOM 后、任何布局 Effect 触发前，React 将运行 setup 函数。每次因依赖项变化而重新渲染后，React 会先使用旧值运行 cleanup（如果提供了它），再使用新值运行 setup。当组件从 DOM 移除时，React 将运行 cleanup 函数。
- **可选** `dependencies`：`setup` 代码中引用的所有响应式值的列表。响应式值包括 props、state，以及直接在组件函数体中声明的所有变量和函数。如果静态检查器已[针对 React 配置](/zh-doc-react/learn/editor-setup/#linting)，它会检查是否正确地将每一个响应式值列为依赖项。依赖项列表必须具有固定数量的项，并以 `[dep1, dep2, dep3]` 这样的方式内联编写。React 使用 [`Object.is`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/is) 比较算法，将每个依赖与其前一次的值比较。如果完全不指定依赖项，Effect 将在组件每次重新渲染后重新运行。

#### 返回值 {#returns}

`useInsertionEffect` 返回 `undefined`。

#### 注意事项 {#caveats}

- Effect 仅在客户端运行，不会在服务端渲染期间运行。
- 不能在 `useInsertionEffect` 内更新 state。
- `useInsertionEffect` 运行时，ref 尚未被附加。
- `useInsertionEffect` 可能在 DOM 更新前或更新后运行。不应依赖 DOM 在某个特定时刻已更新。
- 不同于其他类型的 Effect（先为所有 Effect 执行 cleanup，再为所有 Effect 执行 setup），`useInsertionEffect` 会逐个组件地执行 cleanup 和 setup。因此，清理函数与设置函数会“交错”执行。

## 用法 {#usage}

### 在 CSS-in-JS 库中注入动态样式 {#injecting-dynamic-styles-from-css-in-js-libraries}

传统上，你会使用普通 CSS 为 React 组件设置样式。

```js
// In your JS file:
<button className="success" />

// In your CSS file:
.success { color: green; }
```

有些团队更喜欢直接在 JavaScript 代码中编写样式，而非编写 CSS 文件。这通常需要使用 CSS-in-JS 库或工具。常见的 CSS-in-JS 方式有三种：

1. 通过编译器将样式静态提取到 CSS 文件。
2. 内联样式，例如 <code v-pre>&lt;div style={{ opacity: 1 }}&gt;</code>。
3. 在运行时注入 `<style>` 标签。

如果使用 CSS-in-JS，我们建议结合前两种方式（将静态样式写入 CSS 文件，动态样式采用内联样式）。**不推荐在运行时注入 `<style>` 标签，理由有两点：**

1. 运行时注入迫使浏览器更加频繁地重新计算样式。
2. 如果发生在 React 生命周期中错误的时机，运行时注入可能非常缓慢。

第一个问题无法解决，但 `useInsertionEffect` 能帮助你解决第二个问题。

调用 `useInsertionEffect`，在任何布局 Effect 触发前插入样式：

```js {4-11}
// Inside your CSS-in-JS library
let isInserted = new Set();
function useCSS(rule) {
  useInsertionEffect(() => {
    // As explained earlier, we don't recommend runtime injection of <style> tags.
    // But if you have to do it, then it's important to do in useInsertionEffect.
    if (!isInserted.has(rule)) {
      isInserted.add(rule);
      document.head.appendChild(getStyleForRule(rule));
    }
  });
  return rule;
}

function Button() {
  const className = useCSS('...');
  return <div className={className} />;
}
```

与 `useEffect` 类似，`useInsertionEffect` 不在服务端运行。若需要在服务端收集已使用的 CSS 规则，可以在渲染期间进行：

```js {1,4-6}
let collectedRulesSet = new Set();

function useCSS(rule) {
  if (typeof window === 'undefined') {
    collectedRulesSet.add(rule);
  }
  useInsertionEffect(() => {
    // ...
  });
  return rule;
}
```

[了解如何将使用运行时注入的 CSS-in-JS 库升级到 `useInsertionEffect`。](https://github.com/reactwg/react-18/discussions/110)

#### 与在渲染期间或 useLayoutEffect 中注入样式相比，好在哪里？ {#how-is-this-better-than-injecting-styles-during-rendering-or-uselayouteffect}

如果在渲染期间插入样式，且 React 正在处理[非阻塞更新](/zh-doc-react/reference/react/useTransition/#perform-non-blocking-updates-with-actions)，浏览器在渲染组件树时将每一帧都重新计算样式，这可能**极为缓慢**。

与在 [`useLayoutEffect`](/zh-doc-react/reference/react/useLayoutEffect/) 或 [`useEffect`](/zh-doc-react/reference/react/useEffect/) 中插入样式相比，`useInsertionEffect` 更好，因为它保证组件中的其他 Effect 运行时，`<style>` 标签已经插入。否则，普通 Effect 中的布局计算会因样式过时而得到错误结果。
