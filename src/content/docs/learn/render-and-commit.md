---
title: "渲染与提交"
slug: "learn/render-and-commit"
original: "https://react.dev/learn/render-and-commit"
sourceHash: "570a73cf4632e4f6f8c50d2aa6f14a327b58079e74432d476eb54b7f122339cf"
---

组件在显示到屏幕之前，必须由 React 渲染。理解这个过程中的各个步骤，将帮助你思考代码如何运行并解释它的行为。

:::tip[你将学到]

- React 中的渲染是什么意思
- React 在什么时候、为什么渲染组件
- 将组件显示到屏幕上要经历哪些步骤
- 为什么渲染不一定会产生 DOM 更新

:::

想象你的组件就像厨房里的厨师，用食材制作美味佳肴。在这个场景中，React 是负责接受顾客的点单、将菜送到餐桌上的服务员。UI 从收到请求到交付的过程有三个步骤：

1. **触发**渲染（把顾客点的菜告诉厨房）
2. **渲染**组件（厨房准备点单的食物）
3. **提交**到 DOM（将点单的菜放到餐桌上）

<div class="react-diagram-group">
  <figure class="react-doc-diagram"><img src="/zh-doc-react/images/i_render-and-commit1.png" alt="React 扮演餐厅里的服务员，接收顾客点单并将其送到组件厨房。" loading="lazy" /><figcaption>触发</figcaption></figure>
  <figure class="react-doc-diagram"><img src="/zh-doc-react/images/i_render-and-commit2.png" alt="制作卡片的厨师将刚做好的卡片组件交给 React。" loading="lazy" /><figcaption>渲染</figcaption></figure>
  <figure class="react-doc-diagram"><img src="/zh-doc-react/images/i_render-and-commit3.png" alt="React 将卡片送到顾客桌上。" loading="lazy" /><figcaption>提交</figcaption></figure>
</div>

## 第一步：触发渲染 {#step-1-trigger-a-render}

组件发生渲染有两个原因：

1. 这是组件的**首次渲染**。
2. 组件（或者它的某个祖先组件）的**状态发生了更新**。

### 首次渲染 {#initial-render}

应用启动时，需要触发首次渲染。有时框架和沙盒会将这段代码隐藏起来，但其实际做法是：调用 [`createRoot`](/zh-doc-react/reference/react-dom/client/createRoot/)，传入目标 DOM 节点，然后调用它的 `render` 方法，并传入自己的组件：

```js src/index.js active
import Image from './Image.js';
import { createRoot } from 'react-dom/client';

const root = createRoot(document.getElementById('root'))
root.render(<Image />);
```

```js src/Image.js
export default function Image() {
  return (
    <img
      src="https://react.dev/images/docs/scientists/ZF6s192.jpg"
      alt="'Floralis Genérica' by Eduardo Catalano: a gigantic metallic flower sculpture with reflective petals"
    />
  );
}
```

:::info[交互示例]
[前往 React 官方文档运行示例](https://react.dev/learn/render-and-commit#initial-render)
:::

试着将 `root.render()` 调用注释掉，看看组件如何消失！

### 状态更新时的重新渲染 {#re-renders-when-state-updates}

组件完成首次渲染后，可以使用 [`set` 函数](/zh-doc-react/reference/react/useState/#setstate) 更新其状态来触发后续渲染。更新组件状态会自动将一次渲染加入队列。（你可以想象，餐厅的顾客第一次点单后，会根据自己口渴或饥饿的状态继续点茶、甜点等食物。）

<div class="react-diagram-group">
  <figure class="react-doc-diagram"><img src="/zh-doc-react/images/i_rerender1.png" alt="React 扮演餐厅服务员，将卡片 UI 送给鼠标光标模样的顾客。顾客表示想要粉色卡片，而不是黑色卡片。" loading="lazy" /><figcaption>状态更新……</figcaption></figure>
  <figure class="react-doc-diagram"><img src="/zh-doc-react/images/i_rerender2.png" alt="React 回到组件厨房，告诉制作卡片的厨师需要粉色卡片。" loading="lazy" /><figcaption>……触发……</figcaption></figure>
  <figure class="react-doc-diagram"><img src="/zh-doc-react/images/i_rerender3.png" alt="厨师将粉色卡片交给 React。" loading="lazy" /><figcaption>……渲染！</figcaption></figure>
</div>

## 第二步：React 渲染组件 {#step-2-react-renders-your-components}

触发渲染之后，React 会调用你的组件，确定要在屏幕上显示什么。**“渲染”就是 React 调用你的组件。**

- **首次渲染时**，React 会调用根组件。
- **后续渲染时**，React 会调用状态更新触发了这次渲染的那个函数组件。

这是一个递归过程：如果更新的组件返回了其他组件，React 接下来就会渲染*那个*组件。如果它又返回了其他组件，React 就会再渲染下一个，以此类推。这个过程一直持续到没有更多嵌套组件，React 由此确切知道要在屏幕上显示什么。

在下面这个示例中，React 会多次调用 `Gallery()` 和 `Image()`：

```js src/Gallery.js active
export default function Gallery() {
  return (
    <section>
      <h1>Inspiring Sculptures</h1>
      <Image />
      <Image />
      <Image />
    </section>
  );
}

function Image() {
  return (
    <img
      src="https://react.dev/images/docs/scientists/ZF6s192.jpg"
      alt="'Floralis Genérica' by Eduardo Catalano: a gigantic metallic flower sculpture with reflective petals"
    />
  );
}
```

```js src/index.js
import Gallery from './Gallery.js';
import { createRoot } from 'react-dom/client';

const root = createRoot(document.getElementById('root'))
root.render(<Gallery />);
```

```css
img { margin: 0 10px 10px 0; }
```

:::info[交互示例]
[前往 React 官方文档运行示例](https://react.dev/learn/render-and-commit#step-2-react-renders-your-components)
:::

- **首次渲染期间**，React 会为 `<section>`、`<h1>` 和三个 `<img>` 标签[创建 DOM 节点](https://developer.mozilla.org/docs/Web/API/Document/createElement)。
- **重新渲染期间**，React 会计算它们的哪些属性（如果有）相比上一次渲染发生了变化。直到下一步的提交阶段，它才会根据这些信息进行操作。

:::warning[易错点]

渲染始终必须是一次[纯计算](/zh-doc-react/learn/keeping-components-pure/)：

- **相同输入，相同输出。** 给定相同的输入，组件应该总是返回相同的 JSX。（当顾客点了番茄沙拉，不应该给他一份洋葱沙拉！）
- **做好自己的事。** 不应该改变渲染前已经存在的对象或变量。（一份点单不应该改变别人的点单。）

否则，随着代码库越来越复杂，你就可能遇到令人困惑的错误和无法预料的行为。在开发环境的“严格模式（Strict Mode）”下，React 会将每个组件函数调用两遍，这能帮助暴露由不纯函数导致的问题。

:::

<details>
<summary>深入探讨：优化性能</summary>

#### 优化性能 {#optimizing-performance}

对于更新的组件位于树中很高的位置这一情形，默认渲染它所包含的所有嵌套组件的行为并非性能最优。如果遇到性能问题，[性能](https://reactjs.org/docs/optimizing-performance.html)章节介绍了几种可以主动选择的方法。**不要过早优化！**

</details>

## 第三步：React 将更改提交到 DOM {#step-3-react-commits-changes-to-the-dom}

渲染（调用）组件之后，React 会修改 DOM。

- **首次渲染时**，React 会使用 DOM API [`appendChild()`](https://developer.mozilla.org/docs/Web/API/Node/appendChild)，将已创建的所有 DOM 节点放到屏幕上。
- **重新渲染时**，React 会执行最低限度的必要操作（在渲染过程中计算得到！），让 DOM 与最新的渲染结果一致。

**只有前后两次渲染存在差异时，React 才会改变 DOM 节点。** 例如，下面这个组件每秒会重新渲染一次，每次都是由父组件传入不同的 props。注意，你可以在 `<input>` 中输入一些文字，更新它的 `value`，而组件重新渲染时，输入的文字不会消失：

```js src/Clock.js active
export default function Clock({ time }) {
  return (
    <>
      <h1>{time}</h1>
      <input />
    </>
  );
}
```

```js src/App.js hidden
import { useState, useEffect } from 'react';
import Clock from './Clock.js';

function useTime() {
  const [time, setTime] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => {
      setTime(new Date());
    }, 1000);
    return () => clearInterval(id);
  }, []);
  return time;
}

export default function App() {
  const time = useTime();
  return (
    <Clock time={time.toLocaleTimeString()} />
  );
}
```

:::info[交互示例]
[前往 React 官方文档运行示例](https://react.dev/learn/render-and-commit#step-3-react-commits-changes-to-the-dom)
:::

这是因为在最后一步中，React 只用新的 `time` 更新了 `<h1>` 的内容。它发现 `<input>` 在 JSX 中出现的位置与上次一致，所以 React 不会动 `<input>`，也不会动它的 `value`！

## 尾声：浏览器绘制 {#epilogue-browser-paint}

渲染完成且 React 更新 DOM 后，浏览器会重新绘制屏幕。虽然这个过程也称为“浏览器渲染”，但为了避免歧义，我们在本文档中把它称为“绘制（painting）”。

![浏览器正在绘制一幅名为“卡片元素静物画”的画作。](/zh-doc-react/images/i_browser-paint.png)

:::tip[小结]

- React 应用中的任何屏幕更新都要经过三个步骤：
  1. 触发
  2. 渲染
  3. 提交
- 可以使用严格模式来发现组件中的错误。
- 如果渲染结果与上次一样，React 就不会修改 DOM。

:::
