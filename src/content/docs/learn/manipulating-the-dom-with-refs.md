---
title: "使用 ref 操作 DOM"
slug: "learn/manipulating-the-dom-with-refs"
original: "https://react.dev/learn/manipulating-the-dom-with-refs"
sourceHash: "f7ada6b41a5c1517c3420c453ace98da3b501d7e1770535073d99ae4820cf663"
---

React 会自动更新 [DOM](https://developer.mozilla.org/docs/Web/API/Document_Object_Model/Introduction) 以匹配渲染输出，因此组件通常不需要亲自操作 DOM。不过，有时你可能需要访问 React 管理的 DOM 元素，例如让节点获得焦点、滚动到节点，或测量它的尺寸和位置。React 没有内置实现这些操作的方法，因此你需要一个指向 DOM 节点的 *ref*。

:::info[你将学习]
- 如何通过 `ref` 属性访问由 React 管理的 DOM 节点
- JSX 的 `ref` 属性与 `useRef` Hook 的关联
- 如何访问另一个组件的 DOM 节点
- 哪些情况下可以安全地修改 React 管理的 DOM
:::

## 获取指向节点的 ref {#getting-a-ref-to-the-node}

要访问 React 管理的 DOM 节点，首先导入 `useRef` Hook：

```js
import { useRef } from 'react';
```

然后，在组件中使用它声明一个 ref：

```js
const myRef = useRef(null);
```

最后，将 ref 作为 `ref` 属性传给你想获取 DOM 节点的 JSX 标签：

```js
<div ref={myRef}>
```

`useRef` Hook 返回一个包含单个 `current` 属性的对象。最初，`myRef.current` 将为 `null`。当 React 为这个 `<div>` 创建 DOM 节点时，会把对该节点的引用放入 `myRef.current` 中。随后，你可以在[事件处理函数](/zh-doc-react/learn/responding-to-events/)中访问这个 DOM 节点，并使用该节点提供的[浏览器内置 API](https://developer.mozilla.org/docs/Web/API/Element)。

```js
// You can use any browser APIs, for example:
myRef.current.scrollIntoView();
```

### 示例：让文本输入框获得焦点 {#example-focusing-a-text-input}

在此示例中，点击按钮会让输入框获得焦点：

```js
import { useRef } from 'react';

export default function Form() {
  const inputRef = useRef(null);

  function handleClick() {
    inputRef.current.focus();
  }

  return (
    <>
      <input ref={inputRef} />
      <button onClick={handleClick}>
        Focus the input
      </button>
    </>
  );
}
```

:::info[交互示例]
[前往 React 官方文档运行示例 ↗](https://react.dev/learn/manipulating-the-dom-with-refs#example-focusing-a-text-input)
:::

要实现这个功能：

1. 使用 `useRef` Hook 声明 `inputRef`。
2. 将其作为 `<input ref={inputRef}>` 传入。这会告诉 React **把此 `<input>` 的 DOM 节点放入 `inputRef.current`**。
3. 在 `handleClick` 函数中，从 `inputRef.current` 读取输入框的 DOM 节点，并通过 `inputRef.current.focus()` 调用该节点的 [`focus()`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLElement/focus) 方法。
4. 将 `handleClick` 事件处理函数通过 `onClick` 传给 `<button>`。

虽然操作 DOM 是 ref 最常见的用途，但 `useRef` Hook 可以用来存储 React 之外的其他内容，例如定时器 ID。与 state 类似，ref 可以在多次渲染之间保留下来。ref 就像设置时不会触发重新渲染的 state 变量。有关 ref 的更多内容，请参阅[使用 ref 引用值](/zh-doc-react/learn/referencing-values-with-refs/)。

### 示例：滚动到某个元素 {#example-scrolling-to-an-element}

一个组件中可以有多个 ref。此示例中有一个包含三张图片的轮播图。每个按钮都会调用相应 DOM 节点上的浏览器 [`scrollIntoView()`](https://developer.mozilla.org/en-US/docs/Web/API/Element/scrollIntoView) 方法，使一张图片居中：

```js
import { useRef } from 'react';

export default function CatFriends() {
  const firstCatRef = useRef(null);
  const secondCatRef = useRef(null);
  const thirdCatRef = useRef(null);

  function handleScrollToFirstCat() {
    firstCatRef.current.scrollIntoView({
      behavior: 'smooth',
      block: 'nearest',
      inline: 'center'
    });
  }

  function handleScrollToSecondCat() {
    secondCatRef.current.scrollIntoView({
      behavior: 'smooth',
      block: 'nearest',
      inline: 'center'
    });
  }

  function handleScrollToThirdCat() {
    thirdCatRef.current.scrollIntoView({
      behavior: 'smooth',
      block: 'nearest',
      inline: 'center'
    });
  }

  return (
    <>
      <nav>
        <button onClick={handleScrollToFirstCat}>
          Neo
        </button>
        <button onClick={handleScrollToSecondCat}>
          Millie
        </button>
        <button onClick={handleScrollToThirdCat}>
          Bella
        </button>
      </nav>
      <div>
        <ul>
          <li>
            <img
              src="https://placecats.com/neo/300/200"
              alt="Neo"
              ref={firstCatRef}
            />
          </li>
          <li>
            <img
              src="https://placecats.com/millie/200/200"
              alt="Millie"
              ref={secondCatRef}
            />
          </li>
          <li>
            <img
              src="https://placecats.com/bella/199/200"
              alt="Bella"
              ref={thirdCatRef}
            />
          </li>
        </ul>
      </div>
    </>
  );
}
```

```css
div {
  width: 100%;
  overflow: hidden;
}

nav {
  text-align: center;
}

button {
  margin: .25rem;
}

ul,
li {
  list-style: none;
  white-space: nowrap;
}

li {
  display: inline;
  padding: 0.5rem;
}
```

:::info[交互示例]
[前往 React 官方文档运行示例 ↗](https://react.dev/learn/manipulating-the-dom-with-refs#example-scrolling-to-an-element)
:::

::::details[深入了解]
#### 如何使用 ref 回调管理 ref 列表 {#how-to-manage-a-list-of-refs-using-a-ref-callback}

在上述示例中，ref 的数量是预先确定的。不过，有时你可能需要持有列表中每一项的 ref，却不知道会有多少项。类似这样的代码**无法正常工作**：

```js
<ul>
  {items.map((item) => {
    // Doesn't work!
    const ref = useRef(null);
    return <li ref={ref} />;
  })}
</ul>
```

这是因为 **Hook 只能在组件的顶层调用。** 不能在循环、条件语句或 `map()` 调用内使用 `useRef`。

一种可能的变通方法是获取指向这些节点父元素的一个 ref，然后使用 [`querySelectorAll`](https://developer.mozilla.org/en-US/docs/Web/API/Document/querySelectorAll) 等 DOM 操作方法在父节点中“查找”各个子节点。不过，这种方式比较脆弱，如果 DOM 结构发生变化就可能失效。

另一种解决办法是**将函数传给 `ref` 属性**。这称为 [`ref` 回调](/zh-doc-react/reference/react-dom/components/common/#ref-callback)。需要设置 ref 时，React 会将 DOM 节点作为参数调用你的 ref 回调，而需要清空 ref 时，则会调用该回调返回的清理函数。这让你可以维护自己的数组或 [Map](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Map)，并通过索引或某种 ID 访问任意 ref。

下面的示例演示如何利用这种方法滚动到长列表中的任意节点：

```js
import { useRef, useState } from "react";

export default function CatFriends() {
  const itemsRef = useRef(null);
  const [catList, setCatList] = useState(setupCatList);

  function scrollToCat(cat) {
    const map = getMap();
    const node = map.get(cat);
    node.scrollIntoView({
      behavior: "smooth",
      block: "nearest",
      inline: "center",
    });
  }

  function getMap() {
    if (!itemsRef.current) {
      // Initialize the Map on first usage.
      itemsRef.current = new Map();
    }
    return itemsRef.current;
  }

  return (
    <>
      <nav>
        <button onClick={() => scrollToCat(catList[0])}>Neo</button>
        <button onClick={() => scrollToCat(catList[5])}>Millie</button>
        <button onClick={() => scrollToCat(catList[8])}>Bella</button>
      </nav>
      <div>
        <ul>
          {catList.map((cat) => (
            <li
              key={cat.id}
              ref={(node) => {
                const map = getMap();
                map.set(cat, node);

                return () => {
                  map.delete(cat);
                };
              }}
            >
              <img src={cat.imageUrl} />
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}

function setupCatList() {
  const catCount = 10;
  const catList = new Array(catCount)
  for (let i = 0; i < catCount; i++) {
    let imageUrl = '';
    if (i < 5) {
      imageUrl = "https://placecats.com/neo/320/240";
    } else if (i < 8) {
      imageUrl = "https://placecats.com/millie/320/240";
    } else {
      imageUrl = "https://placecats.com/bella/320/240";
    }
    catList[i] = {
      id: i,
      imageUrl,
    };
  }
  return catList;
}

```

```css
div {
  width: 100%;
  overflow: hidden;
}

nav {
  text-align: center;
}

button {
  margin: .25rem;
}

ul,
li {
  list-style: none;
  white-space: nowrap;
}

li {
  display: inline;
  padding: 0.5rem;
}
```

:::info[交互示例]
[前往 React 官方文档运行示例 ↗](https://react.dev/learn/manipulating-the-dom-with-refs#how-to-manage-a-list-of-refs-using-a-ref-callback)
:::

在这个示例中，`itemsRef` 并不持有单个 DOM 节点，而是持有一个从列表项 ID 映射到 DOM 节点的 [Map](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/Map)。（[ref 可以持有任意值！](/zh-doc-react/learn/referencing-values-with-refs/)）每个列表项上的 [`ref` 回调](/zh-doc-react/reference/react-dom/components/common/#ref-callback) 都负责更新 Map：

```js
<li
  key={cat.id}
  ref={node => {
    const map = getMap();
    // Add to the Map
    map.set(cat, node);

    return () => {
      // Remove from the Map
      map.delete(cat);
    };
  }}
>
```

这样便可以在之后从 Map 中读取各个 DOM 节点。

:::tip[注意]
启用严格模式时，ref 回调会在开发环境下运行两次。

了解[这样做如何帮助发现 ref 回调中的错误](/zh-doc-react/reference/react/StrictMode/#fixing-bugs-found-by-re-running-ref-callbacks-in-development)。
:::
::::

## 访问其他组件的 DOM 节点 {#accessing-another-components-dom-nodes}

:::warning[易错点]
ref 是一个逃生舱。手动操作*其他*组件的 DOM 节点可能会使代码变得脆弱。
:::

你可以将 ref 从父组件传给子组件，[就像传递其他任何 prop 一样](/zh-doc-react/learn/passing-props-to-a-component/)。

```js {3-4,9}
import { useRef } from 'react';

function MyInput({ ref }) {
  return <input ref={ref} />;
}

function MyForm() {
  const inputRef = useRef(null);
  return <MyInput ref={inputRef} />
}
```

在上述示例中，ref 在父组件 `MyForm` 中创建，然后传给子组件 `MyInput`。`MyInput` 随后将 ref 传给 `<input>`。因为 `<input>` 是[内置组件](/zh-doc-react/reference/react-dom/components/common/)，React 会将 ref 的 `.current` 属性设置为 `<input>` DOM 元素。

此时，在 `MyForm` 中创建的 `inputRef` 指向 `MyInput` 返回的 `<input>` DOM 元素。`MyForm` 中创建的点击处理函数可以访问 `inputRef` 并调用 `focus()`，让 `<input>` 获得焦点。

```js
import { useRef } from 'react';

function MyInput({ ref }) {
  return <input ref={ref} />;
}

export default function MyForm() {
  const inputRef = useRef(null);

  function handleClick() {
    inputRef.current.focus();
  }

  return (
    <>
      <MyInput ref={inputRef} />
      <button onClick={handleClick}>
        Focus the input
      </button>
    </>
  );
}
```

:::info[交互示例]
[前往 React 官方文档运行示例 ↗](https://react.dev/learn/manipulating-the-dom-with-refs#accessing-another-components-dom-nodes)
:::

::::details[深入了解]
#### 通过命令式句柄仅暴露部分 API {#exposing-a-subset-of-the-api-with-an-imperative-handle}

在上述示例中，传给 `MyInput` 的 ref 会继续传给原生 DOM 输入框元素。这使父组件可以调用其 `focus()` 方法。不过，父组件也因此可以做其他事情，例如改变它的 CSS 样式。在少数情况下，你可能希望限制暴露的功能。可以使用 [`useImperativeHandle`](/zh-doc-react/reference/react/useImperativeHandle/)：

```js
import { useRef, useImperativeHandle } from "react";

function MyInput({ ref }) {
  const realInputRef = useRef(null);
  useImperativeHandle(ref, () => ({
    // Only expose focus and nothing else
    focus() {
      realInputRef.current.focus();
    },
  }));
  return <input ref={realInputRef} />;
};

export default function Form() {
  const inputRef = useRef(null);

  function handleClick() {
    inputRef.current.focus();
  }

  return (
    <>
      <MyInput ref={inputRef} />
      <button onClick={handleClick}>Focus the input</button>
    </>
  );
}
```

:::info[交互示例]
[前往 React 官方文档运行示例 ↗](https://react.dev/learn/manipulating-the-dom-with-refs#exposing-a-subset-of-the-api-with-an-imperative-handle)
:::

这里，`MyInput` 内的 `realInputRef` 持有真实的输入框 DOM 节点。但是，[ `useImperativeHandle`](/zh-doc-react/reference/react/useImperativeHandle/) 告诉 React 为父组件提供你自己定义的特殊对象，作为 ref 的值。因此，`Form` 组件中的 `inputRef.current` 只具有 `focus` 方法。在这种情况下，ref “句柄”不再是 DOM 节点，而是你在调用 [`useImperativeHandle`](/zh-doc-react/reference/react/useImperativeHandle/) 时创建的自定义对象。
::::

## React 何时设置 ref {#when-react-attaches-the-refs}

在 React 中，每次更新都分为[两个阶段](/zh-doc-react/learn/render-and-commit/#step-3-react-commits-changes-to-the-dom)：

- 在**渲染阶段**，React 调用你的组件来确定屏幕上应显示什么。
- 在**提交阶段**，React 将更改应用到 DOM。

一般来说，你[不应该](/zh-doc-react/learn/referencing-values-with-refs/#best-practices-for-refs)在渲染期间访问 ref。持有 DOM 节点的 ref 同样如此。第一次渲染期间，DOM 节点尚未创建，因此 `ref.current` 的值将为 `null`。在更新的渲染阶段，DOM 节点也还未更新。这时读取它们为时尚早。

React 在提交阶段设置 `ref.current`。在更新 DOM 之前，React 将受影响的 `ref.current` 值设为 `null`。更新 DOM 之后，React 会立即将它们设置为相应的 DOM 节点。

**通常，你会在事件处理函数中访问 ref。** 如果希望使用 ref 做某件事，却没有特定的事件可以用来触发它，那么你可能需要一个 Effect。我们将在之后的几篇文档中讨论 Effect。

::::details[深入了解]
#### 使用 flushSync 同步刷新 state 更新 {#flushing-state-updates-synchronously-with-flush-sync}

考虑下面的代码，它添加一个新的待办事项，然后滚动到列表的最后一个子节点。注意，不知为何，它总是滚动到最后添加的待办事项*之前的*那一个：

```js
import { useState, useRef } from 'react';

export default function TodoList() {
  const listRef = useRef(null);
  const [text, setText] = useState('');
  const [todos, setTodos] = useState(
    initialTodos
  );

  function handleAdd() {
    const newTodo = { id: nextId++, text: text };
    setText('');
    setTodos([ ...todos, newTodo]);
    listRef.current.lastChild.scrollIntoView({
      behavior: 'smooth',
      block: 'nearest'
    });
  }

  return (
    <>
      <button onClick={handleAdd}>
        Add
      </button>
      <input
        value={text}
        onChange={e => setText(e.target.value)}
      />
      <ul ref={listRef}>
        {todos.map(todo => (
          <li key={todo.id}>{todo.text}</li>
        ))}
      </ul>
    </>
  );
}

let nextId = 0;
let initialTodos = [];
for (let i = 0; i < 20; i++) {
  initialTodos.push({
    id: nextId++,
    text: 'Todo #' + (i + 1)
  });
}
```

:::info[交互示例]
[前往 React 官方文档运行示例 ↗](https://react.dev/learn/manipulating-the-dom-with-refs#flushing-state-updates-synchronously-with-flush-sync)
:::

这两行代码存在问题：

```js
setTodos([ ...todos, newTodo]);
listRef.current.lastChild.scrollIntoView();
```

在 React 中，[state 更新会加入队列](/zh-doc-react/learn/queueing-a-series-of-state-updates/)。通常，这正是你想要的行为。不过这里产生了一个问题，因为 `setTodos` 并不会立即更新 DOM。因此，在你滚动到列表最后一个元素时，新的待办事项尚未被添加进去。这就是为什么滚动总是“落后”一个列表项。

为了解决这个问题，你可以强制 React 同步更新（“刷新”）DOM。为此，从 `react-dom` 导入 `flushSync`，并使用 `flushSync` 调用**包裹 state 更新**：

```js
flushSync(() => {
  setTodos([ ...todos, newTodo]);
});
listRef.current.lastChild.scrollIntoView();
```

这样会指示 React 在 `flushSync` 包裹的代码执行之后立刻同步更新 DOM。结果就是，在你尝试滚动到最后一个待办事项时，它已经存在于 DOM 之中：

```js
import { useState, useRef } from 'react';
import { flushSync } from 'react-dom';

export default function TodoList() {
  const listRef = useRef(null);
  const [text, setText] = useState('');
  const [todos, setTodos] = useState(
    initialTodos
  );

  function handleAdd() {
    const newTodo = { id: nextId++, text: text };
    flushSync(() => {
      setText('');
      setTodos([ ...todos, newTodo]);
    });
    listRef.current.lastChild.scrollIntoView({
      behavior: 'smooth',
      block: 'nearest'
    });
  }

  return (
    <>
      <button onClick={handleAdd}>
        Add
      </button>
      <input
        value={text}
        onChange={e => setText(e.target.value)}
      />
      <ul ref={listRef}>
        {todos.map(todo => (
          <li key={todo.id}>{todo.text}</li>
        ))}
      </ul>
    </>
  );
}

let nextId = 0;
let initialTodos = [];
for (let i = 0; i < 20; i++) {
  initialTodos.push({
    id: nextId++,
    text: 'Todo #' + (i + 1)
  });
}
```

:::info[交互示例]
[前往 React 官方文档运行示例 ↗](https://react.dev/learn/manipulating-the-dom-with-refs#flushing-state-updates-synchronously-with-flush-sync)
:::
::::

## 使用 ref 操作 DOM 的最佳实践 {#best-practices-for-dom-manipulation-with-refs}

ref 是一个逃生舱。应仅在不得不“走出 React”时使用它们。常见的示例包括管理焦点、滚动位置或调用 React 未暴露的浏览器 API。

如果仅执行聚焦、滚动等非破坏性操作，应该不会遇到问题。不过，如果试图手动**修改** DOM，可能就会与 React 正在进行的更改发生冲突。

为说明这个问题，下面的示例包含一条欢迎消息和两个按钮。第一个按钮使用[条件渲染](/zh-doc-react/learn/conditional-rendering/)与 [state](/zh-doc-react/learn/state-a-components-memory/) 切换是否显示欢迎消息，这正是通常在 React 中使用的做法。第二个按钮使用 [`remove()` DOM API](https://developer.mozilla.org/en-US/docs/Web/API/Element/remove)，在 React 的控制之外强制从 DOM 中删除它。

试着多次按下“Toggle with setState”。消息应该会消失再出现。然后按下“Remove from the DOM”，这会强制删除消息。最后，再按下“Toggle with setState”：

```js
import { useState, useRef } from 'react';

export default function Counter() {
  const [show, setShow] = useState(true);
  const ref = useRef(null);

  return (
    <div>
      <button
        onClick={() => {
          setShow(!show);
        }}>
        Toggle with setState
      </button>
      <button
        onClick={() => {
          ref.current.remove();
        }}>
        Remove from the DOM
      </button>
      {show && <p ref={ref}>Hello world</p>}
    </div>
  );
}
```

```css
p,
button {
  display: block;
  margin: 10px;
}
```

:::info[交互示例]
[前往 React 官方文档运行示例 ↗](https://react.dev/learn/manipulating-the-dom-with-refs#best-practices-for-dom-manipulation-with-refs)
:::

手动移除 DOM 元素之后，尝试使用 `setState` 再次显示它将导致程序崩溃。这是因为你已经改变了 DOM，而 React 不知道怎样继续正确管理它。

**避免更改 React 管理的 DOM 节点。** 修改 React 管理的元素、在其中添加或移除子元素，可能会导致视觉结果不一致，或出现前面提到的崩溃。

不过，这并不意味着完全不能这样做。你需要十分谨慎。**可以安全地修改那些 React 完全*没有理由*进行更新的 DOM 部分。** 例如，如果某个 `<div>` 在 JSX 中总是空的，React 就没有理由修改它的子节点列表。因此，可以安全地手动在其中添加或移除元素。

:::tip[回顾]
- ref 是一个通用概念，但最常见的用法是让它持有 DOM 元素。
- 通过传入 `<div ref={myRef}>`，可以指示 React 将 DOM 节点放入 `myRef.current`。
- 通常，你会使用 ref 来执行对 DOM 元素的聚焦、滚动或测量等非破坏性操作。
- 组件默认不会暴露其 DOM 节点。你可以通过使用 `ref` prop 选择暴露 DOM 节点。
- 避免更改 React 管理的 DOM 节点。
- 如果确实要修改 React 管理的 DOM 节点，应修改那些 React 没有理由进行更新的部分。
:::

### 挑战

#### 播放和暂停视频 {#play-and-pause-the-video}

在此示例中，按钮会切换 state 变量，在播放状态与暂停状态之间切换。不过，仅仅切换 state 并不足以真正播放或暂停视频。还需要在 `<video>` 对应的 DOM 元素上调用 [`play()`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLMediaElement/play) 和 [`pause()`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLMediaElement/pause)。为它添加一个 ref，让按钮正常工作。

```js
import { useState, useRef } from 'react';

export default function VideoPlayer() {
  const [isPlaying, setIsPlaying] = useState(false);

  function handleClick() {
    const nextIsPlaying = !isPlaying;
    setIsPlaying(nextIsPlaying);
  }

  return (
    <>
      <button onClick={handleClick}>
        {isPlaying ? 'Pause' : 'Play'}
      </button>
      <video width="250">
        <source
          src="https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4"
          type="video/mp4"
        />
      </video>
    </>
  )
}
```

```css
button { display: block; margin-bottom: 20px; }
```

:::info[交互示例]
[前往 React 官方文档进行挑战 ↗](https://react.dev/learn/manipulating-the-dom-with-refs#play-and-pause-the-video)
:::

作为额外挑战，即使用户右键点击视频并使用浏览器内置媒体控件播放视频，也要让“Play”按钮与视频是否正在播放保持同步。为此，你可能需要监听视频的 `onPlay` 和 `onPause`。

::::details[参考答案]
声明一个 ref，把它放在 `<video>` 元素上。然后根据下一个状态，在事件处理函数中调用 `ref.current.play()` 或 `ref.current.pause()`。

```js
import { useState, useRef } from 'react';

export default function VideoPlayer() {
  const [isPlaying, setIsPlaying] = useState(false);
  const ref = useRef(null);

  function handleClick() {
    const nextIsPlaying = !isPlaying;
    setIsPlaying(nextIsPlaying);

    if (nextIsPlaying) {
      ref.current.play();
    } else {
      ref.current.pause();
    }
  }

  return (
    <>
      <button onClick={handleClick}>
        {isPlaying ? 'Pause' : 'Play'}
      </button>
      <video
        width="250"
        ref={ref}
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
      >
        <source
          src="https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4"
          type="video/mp4"
        />
      </video>
    </>
  )
}
```

```css
button { display: block; margin-bottom: 20px; }
```

:::info[交互示例]
[前往 React 官方文档运行参考答案 ↗](https://react.dev/learn/manipulating-the-dom-with-refs#play-and-pause-the-video)
:::

为了处理浏览器内置控件，可以在 `<video>` 元素上添加 `onPlay` 和 `onPause` 处理函数，并在它们内部调用 `setIsPlaying`。这样，如果用户使用浏览器控件播放视频，state 也会相应调整。
::::

#### 让搜索框获得焦点 {#focus-the-search-field}

让用户点击“Search”按钮时，搜索框获得焦点。

```js
export default function Page() {
  return (
    <>
      <nav>
        <button>Search</button>
      </nav>
      <input
        placeholder="Looking for something?"
      />
    </>
  );
}
```

```css
button { display: block; margin-bottom: 10px; }
```

:::info[交互示例]
[前往 React 官方文档进行挑战 ↗](https://react.dev/learn/manipulating-the-dom-with-refs#focus-the-search-field)
:::

:::details[参考答案]
为输入框添加 ref，并在相应 DOM 节点上调用 `focus()` 来聚焦：

```js
import { useRef } from 'react';

export default function Page() {
  const inputRef = useRef(null);
  return (
    <>
      <nav>
        <button onClick={() => {
          inputRef.current.focus();
        }}>
          Search
        </button>
      </nav>
      <input
        ref={inputRef}
        placeholder="Looking for something?"
      />
    </>
  );
}
```

```css
button { display: block; margin-bottom: 10px; }
```

[前往 React 官方文档运行参考答案 ↗](https://react.dev/learn/manipulating-the-dom-with-refs#focus-the-search-field)
:::

#### 滚动图片轮播框 {#scrolling-an-image-carousel}

图片轮播框具有一个用于切换当前图片的“Next”按钮。点击它时，使图片列表水平滚动到当前图片。你需要在当前图片的 DOM 节点上调用 [`scrollIntoView()`](https://developer.mozilla.org/en-US/docs/Web/API/Element/scrollIntoView)：

```js
node.scrollIntoView({
  behavior: 'smooth',
  block: 'nearest',
  inline: 'center'
});
```

:::tip[提示]
这个练习并不需要指向每一张图片的 ref。保留指向当前图片或图片列表自身的 ref 应该就足够了。使用 `flushSync` 确保在滚动*之前*完成 DOM 更新。
:::

```js
import { useState } from 'react';

export default function CatFriends() {
  const [index, setIndex] = useState(0);
  return (
    <>
      <nav>
        <button onClick={() => {
          if (index < catList.length - 1) {
            setIndex(index + 1);
          } else {
            setIndex(0);
          }
        }}>
          Next
        </button>
      </nav>
      <div>
        <ul>
          {catList.map((cat, i) => (
            <li key={cat.id}>
              <img
                className={
                  index === i ?
                    'active' :
                    ''
                }
                src={cat.imageUrl}
                alt={'Cat #' + cat.id}
              />
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}

const catCount = 10;
const catList = new Array(catCount);
for (let i = 0; i < catCount; i++) {
  const bucket = Math.floor(Math.random() * catCount) % 2;
  let imageUrl = '';
  switch (bucket) {
    case 0: {
      imageUrl = "https://placecats.com/neo/250/200";
      break;
    }
    case 1: {
      imageUrl = "https://placecats.com/millie/250/200";
      break;
    }
    case 2:
    default: {
      imageUrl = "https://placecats.com/bella/250/200";
      break;
    }
  }
  catList[i] = {
    id: i,
    imageUrl,
  };
}

```

```css
div {
  width: 100%;
  overflow: hidden;
}

nav {
  text-align: center;
}

button {
  margin: .25rem;
}

ul,
li {
  list-style: none;
  white-space: nowrap;
}

li {
  display: inline;
  padding: 0.5rem;
}

img {
  padding: 10px;
  margin: -10px;
  transition: background 0.2s linear;
}

.active {
  background: rgba(0, 100, 150, 0.4);
}
```

:::info[交互示例]
[前往 React 官方文档进行挑战 ↗](https://react.dev/learn/manipulating-the-dom-with-refs#scrolling-an-image-carousel)
:::

:::details[参考答案]
可以声明一个 `selectedRef`，然后有条件地仅将其传给当前图片：

```js
<li ref={index === i ? selectedRef : null}>
```

当 `index === i`（表示该图片处于选中状态）时，`<li>` 将接收 `selectedRef`。React 会确保 `selectedRef.current` 始终指向正确的 DOM 节点。

注意，需要调用 `flushSync` 来强制 React 在滚动之前更新 DOM。否则，`selectedRef.current` 始终会指向上一次选中的项。

```js
import { useRef, useState } from 'react';
import { flushSync } from 'react-dom';

export default function CatFriends() {
  const selectedRef = useRef(null);
  const [index, setIndex] = useState(0);

  return (
    <>
      <nav>
        <button onClick={() => {
          flushSync(() => {
            if (index < catList.length - 1) {
              setIndex(index + 1);
            } else {
              setIndex(0);
            }
          });
          selectedRef.current.scrollIntoView({
            behavior: 'smooth',
            block: 'nearest',
            inline: 'center'
          });
        }}>
          Next
        </button>
      </nav>
      <div>
        <ul>
          {catList.map((cat, i) => (
            <li
              key={cat.id}
              ref={index === i ?
                selectedRef :
                null
              }
            >
              <img
                className={
                  index === i ?
                    'active'
                    : ''
                }
                src={cat.imageUrl}
                alt={'Cat #' + cat.id}
              />
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}

const catCount = 10;
const catList = new Array(catCount);
for (let i = 0; i < catCount; i++) {
  const bucket = Math.floor(Math.random() * catCount) % 2;
  let imageUrl = '';
  switch (bucket) {
    case 0: {
      imageUrl = "https://placecats.com/neo/250/200";
      break;
    }
    case 1: {
      imageUrl = "https://placecats.com/millie/250/200";
      break;
    }
    case 2:
    default: {
      imageUrl = "https://placecats.com/bella/250/200";
      break;
    }
  }
  catList[i] = {
    id: i,
    imageUrl,
  };
}

```

```css
div {
  width: 100%;
  overflow: hidden;
}

nav {
  text-align: center;
}

button {
  margin: .25rem;
}

ul,
li {
  list-style: none;
  white-space: nowrap;
}

li {
  display: inline;
  padding: 0.5rem;
}

img {
  padding: 10px;
  margin: -10px;
  transition: background 0.2s linear;
}

.active {
  background: rgba(0, 100, 150, 0.4);
}
```

[前往 React 官方文档运行参考答案 ↗](https://react.dev/learn/manipulating-the-dom-with-refs#scrolling-an-image-carousel)
:::

#### 在独立组件中聚焦搜索框 {#focus-the-search-field-with-separate-components}

让用户点击“Search”按钮时，搜索框获得焦点。注意，每个组件都定义在独立的文件中，不应将它们移出各自的文件。怎样将它们连接起来？

:::tip[提示]
你需要将 `ref` 作为 prop 传入 `SearchInput` 等自定义组件，以选择暴露这些组件的 DOM 节点。
:::

```js src/App.js
import SearchButton from './SearchButton.js';
import SearchInput from './SearchInput.js';

export default function Page() {
  return (
    <>
      <nav>
        <SearchButton />
      </nav>
      <SearchInput />
    </>
  );
}
```

```js src/SearchButton.js
export default function SearchButton() {
  return (
    <button>
      Search
    </button>
  );
}
```

```js src/SearchInput.js
export default function SearchInput() {
  return (
    <input
      placeholder="Looking for something?"
    />
  );
}
```

```css
button { display: block; margin-bottom: 10px; }
```

:::info[交互示例]
[前往 React 官方文档进行挑战 ↗](https://react.dev/learn/manipulating-the-dom-with-refs#focus-the-search-field-with-separate-components)
:::

:::details[参考答案]
你需要给 `SearchButton` 添加 `onClick` prop，并让 `SearchButton` 将其继续传给浏览器的 `<button>`。同时把 ref 传给 `<SearchInput>`，该组件会将 ref 转交给真实的 `<input>` 并设置它。最后，在点击处理函数中，对 ref 内保存的 DOM 节点调用 `focus`。

```js src/App.js
import { useRef } from 'react';
import SearchButton from './SearchButton.js';
import SearchInput from './SearchInput.js';

export default function Page() {
  const inputRef = useRef(null);
  return (
    <>
      <nav>
        <SearchButton onClick={() => {
          inputRef.current.focus();
        }} />
      </nav>
      <SearchInput ref={inputRef} />
    </>
  );
}
```

```js src/SearchButton.js
export default function SearchButton({ onClick }) {
  return (
    <button onClick={onClick}>
      Search
    </button>
  );
}
```

```js src/SearchInput.js
export default function SearchInput({ ref }) {
  return (
    <input
      ref={ref}
      placeholder="Looking for something?"
    />
  );
}
```

```css
button { display: block; margin-bottom: 10px; }
```

[前往 React 官方文档运行参考答案 ↗](https://react.dev/learn/manipulating-the-dom-with-refs#focus-the-search-field-with-separate-components)
:::
