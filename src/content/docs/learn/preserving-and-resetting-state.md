---
title: "保留和重置状态"
slug: "learn/preserving-and-resetting-state"
original: "https://react.dev/learn/preserving-and-resetting-state"
sourceHash: "d4dc878c9aebd2276f127a84e03dba1ba199b3445a8d071cfffafc3dfbb936de"
---

不同组件之间的状态相互隔离。React 根据组件在 UI 树中的位置，记录哪份状态属于哪一个组件。你可以控制重新渲染之间哪些状态应该保留、哪些状态应该重置。

:::tip[你将学到]
- React 何时选择保留或重置状态
- 如何强制 React 重置组件的状态
- key 和组件类型如何影响状态的保留
:::

## 状态与渲染树中的位置绑定 {#state-is-tied-to-a-position-in-the-tree}

React 会为 UI 中的组件结构构建[渲染树](/zh-doc-react/learn/understanding-your-ui-as-a-tree/#the-render-tree)。

在为组件添加状态时，你可能认为状态「存在」于组件内部。但实际上，状态由 React 持有。React 根据组件在渲染树中的位置，将自己保存的每一份状态与正确的组件关联起来。

下面只有一个 `<Counter />` JSX 标签，但它被渲染在两个不同的位置：


```js
import { useState } from 'react';

export default function App() {
  const counter = <Counter />;
  return (
    <div>
      {counter}
      {counter}
    </div>
  );
}

function Counter() {
  const [score, setScore] = useState(0);
  const [hover, setHover] = useState(false);

  let className = 'counter';
  if (hover) {
    className += ' hover';
  }

  return (
    <div
      className={className}
      onPointerEnter={() => setHover(true)}
      onPointerLeave={() => setHover(false)}
    >
      <h1>{score}</h1>
      <button onClick={() => setScore(score + 1)}>
        Add one
      </button>
    </div>
  );
}
```

```css
label {
  display: block;
  clear: both;
}

.counter {
  width: 100px;
  text-align: center;
  border: 1px solid gray;
  border-radius: 4px;
  padding: 20px;
  margin: 0 20px 20px 0;
  float: left;
}

.hover {
  background: #ffffd8;
}
```

:::info[交互示例]
[前往 React 官方文档运行或编辑示例 ↗](https://react.dev/learn/preserving-and-resetting-state#state-is-tied-to-a-position-in-the-tree)
:::

用树的形式表示，如下所示：

<figure class="react-doc-diagram">
  <img class="react-diagram-light" src="/zh-doc-react/images/preserving_state_tree.png" alt="React 组件树的根节点为 div，有两个 Counter 子节点；两者都含有 count 状态，值均为 0。" loading="lazy" />
  <img class="react-diagram-dark" src="/zh-doc-react/images/preserving_state_tree.dark.png" alt="React 组件树的根节点为 div，有两个 Counter 子节点；两者都含有 count 状态，值均为 0。" loading="lazy" />
  <figcaption>React 组件树</figcaption>
</figure>

**这是两个独立的计数器，因为它们各自在树中的位置渲染。** 使用 React 时通常不必考虑这些位置，但理解其原理会有所帮助。

在 React 中，屏幕上每个组件的状态完全相互独立。例如，如果并排渲染两个 `Counter` 组件，每个组件都会获得自己独立的 `score` 和 `hover` 状态。

试着点击两个计数器，注意它们并不会互相影响：


```js
import { useState } from 'react';

export default function App() {
  return (
    <div>
      <Counter />
      <Counter />
    </div>
  );
}

function Counter() {
  const [score, setScore] = useState(0);
  const [hover, setHover] = useState(false);

  let className = 'counter';
  if (hover) {
    className += ' hover';
  }

  return (
    <div
      className={className}
      onPointerEnter={() => setHover(true)}
      onPointerLeave={() => setHover(false)}
    >
      <h1>{score}</h1>
      <button onClick={() => setScore(score + 1)}>
        Add one
      </button>
    </div>
  );
}
```

```css
.counter {
  width: 100px;
  text-align: center;
  border: 1px solid gray;
  border-radius: 4px;
  padding: 20px;
  margin: 0 20px 20px 0;
  float: left;
}

.hover {
  background: #ffffd8;
}
```

:::info[交互示例]
[前往 React 官方文档运行或编辑示例 ↗](https://react.dev/learn/preserving-and-resetting-state#state-is-tied-to-a-position-in-the-tree)
:::

正如你所见，当其中一个计数器更新时，只有该组件的状态会更新：

<figure class="react-doc-diagram">
  <img class="react-diagram-light" src="/zh-doc-react/images/preserving_state_increment.png" alt="div 下两个 Counter，左侧 count 为 0，右侧 count 为 1；右侧状态气泡以黄色突出显示，表示它的值已更新。" loading="lazy" />
  <img class="react-diagram-dark" src="/zh-doc-react/images/preserving_state_increment.dark.png" alt="div 下两个 Counter，左侧 count 为 0，右侧 count 为 1；右侧状态气泡以黄色突出显示，表示它的值已更新。" loading="lazy" />
  <figcaption>更新状态</figcaption>
</figure>

只要你仍然在树中相同的位置渲染同一个组件，React 就会保留它的状态。要观察这一点，可以增加两个计数器的值，再取消勾选「Render the second counter」复选框移除第二个组件，然后再次勾选将它添加回来：


```js
import { useState } from 'react';

export default function App() {
  const [showB, setShowB] = useState(true);
  return (
    <div>
      <Counter />
      {showB && <Counter />}
      <label>
        <input
          type="checkbox"
          checked={showB}
          onChange={e => {
            setShowB(e.target.checked)
          }}
        />
        Render the second counter
      </label>
    </div>
  );
}

function Counter() {
  const [score, setScore] = useState(0);
  const [hover, setHover] = useState(false);

  let className = 'counter';
  if (hover) {
    className += ' hover';
  }

  return (
    <div
      className={className}
      onPointerEnter={() => setHover(true)}
      onPointerLeave={() => setHover(false)}
    >
      <h1>{score}</h1>
      <button onClick={() => setScore(score + 1)}>
        Add one
      </button>
    </div>
  );
}
```

```css
label {
  display: block;
  clear: both;
}

.counter {
  width: 100px;
  text-align: center;
  border: 1px solid gray;
  border-radius: 4px;
  padding: 20px;
  margin: 0 20px 20px 0;
  float: left;
}

.hover {
  background: #ffffd8;
}
```

:::info[交互示例]
[前往 React 官方文档运行或编辑示例 ↗](https://react.dev/learn/preserving-and-resetting-state#state-is-tied-to-a-position-in-the-tree)
:::

留意：停止渲染第二个计数器的那一刻，它的状态会完全消失。这是因为 React 移除组件时，会销毁该组件的状态。

<figure class="react-doc-diagram">
  <img class="react-diagram-light" src="/zh-doc-react/images/preserving_state_remove_component.png" alt="div 仍然包含左侧 Counter，count 为 0；右侧组件缺失，黄色消失标记表示它已从树中删除。" loading="lazy" />
  <img class="react-diagram-dark" src="/zh-doc-react/images/preserving_state_remove_component.dark.png" alt="div 仍然包含左侧 Counter，count 为 0；右侧组件缺失，黄色消失标记表示它已从树中删除。" loading="lazy" />
  <figcaption>删除组件</figcaption>
</figure>

再次勾选「Render the second counter」后，将从头初始化第二个 `Counter` 及其状态（`score = 0`），并将其加入 DOM。

<figure class="react-doc-diagram">
  <img class="react-diagram-light" src="/zh-doc-react/images/preserving_state_add_component.png" alt="div 下有两个 Counter，count 均为 0；右侧整个子节点以黄色突出显示，表示它刚刚加入树。" loading="lazy" />
  <img class="react-diagram-dark" src="/zh-doc-react/images/preserving_state_add_component.dark.png" alt="div 下有两个 Counter，count 均为 0；右侧整个子节点以黄色突出显示，表示它刚刚加入树。" loading="lazy" />
  <figcaption>添加组件</figcaption>
</figure>

**只要组件仍然在 UI 树中的该位置渲染，React 就会保留其状态。** 如果该组件被移除，或者在相同的位置渲染了另一个组件，React 就会舍弃它的状态。

## 相同位置上的相同组件会保留状态 {#same-component-at-the-same-position-preserves-state}

在下面的例子中，有两个不同的 `<Counter />` 标签：


```js
import { useState } from 'react';

export default function App() {
  const [isFancy, setIsFancy] = useState(false);
  return (
    <div>
      {isFancy ? (
        <Counter isFancy={true} />
      ) : (
        <Counter isFancy={false} />
      )}
      <label>
        <input
          type="checkbox"
          checked={isFancy}
          onChange={e => {
            setIsFancy(e.target.checked)
          }}
        />
        Use fancy styling
      </label>
    </div>
  );
}

function Counter({ isFancy }) {
  const [score, setScore] = useState(0);
  const [hover, setHover] = useState(false);

  let className = 'counter';
  if (hover) {
    className += ' hover';
  }
  if (isFancy) {
    className += ' fancy';
  }

  return (
    <div
      className={className}
      onPointerEnter={() => setHover(true)}
      onPointerLeave={() => setHover(false)}
    >
      <h1>{score}</h1>
      <button onClick={() => setScore(score + 1)}>
        Add one
      </button>
    </div>
  );
}
```

```css
label {
  display: block;
  clear: both;
}

.counter {
  width: 100px;
  text-align: center;
  border: 1px solid gray;
  border-radius: 4px;
  padding: 20px;
  margin: 0 20px 20px 0;
  float: left;
}

.fancy {
  border: 5px solid gold;
  color: #ff6767;
}

.hover {
  background: #ffffd8;
}
```

:::info[交互示例]
[前往 React 官方文档运行或编辑示例 ↗](https://react.dev/learn/preserving-and-resetting-state#same-component-at-the-same-position-preserves-state)
:::

勾选或取消勾选复选框时，计数器状态不会被重置。不论 `isFancy` 为 `true` 还是 `false`，根组件 `App` 返回的 `div` 中，第一个子节点始终是 `<Counter />`：

<figure class="react-doc-diagram">
  <img class="react-diagram-light" src="/zh-doc-react/images/preserving_state_same_component.png" alt="图中两部分由箭头连接。App 含有 isFancy 状态，通过子节点 div 向 Counter 传递 isFancy prop。两幅图中 Counter 的 count 都是 3。右图中的 App 状态及 prop 均变成 true 并高亮；左图中为 false。" loading="lazy" />
  <img class="react-diagram-dark" src="/zh-doc-react/images/preserving_state_same_component.dark.png" alt="图中两部分由箭头连接。App 含有 isFancy 状态，通过子节点 div 向 Counter 传递 isFancy prop。两幅图中 Counter 的 count 都是 3。右图中的 App 状态及 prop 均变成 true 并高亮；左图中为 false。" loading="lazy" />
  <figcaption>更新 App 的状态不会重置 Counter，因为 Counter 始终处于相同的位置。</figcaption>
</figure>

这是相同位置上的相同组件，因此从 React 的角度看，它是同一个计数器。

::::warning[易错点]

请记住，**React 关心的是组件在 UI 树中的位置，而非它在 JSX 标记中的位置！** 下面的组件有两个 `return` 语句，分别在 `if` 内外包含不同的 `<Counter />` JSX 标签：


```js
import { useState } from 'react';

export default function App() {
  const [isFancy, setIsFancy] = useState(false);
  if (isFancy) {
    return (
      <div>
        <Counter isFancy={true} />
        <label>
          <input
            type="checkbox"
            checked={isFancy}
            onChange={e => {
              setIsFancy(e.target.checked)
            }}
          />
          Use fancy styling
        </label>
      </div>
    );
  }
  return (
    <div>
      <Counter isFancy={false} />
      <label>
        <input
          type="checkbox"
          checked={isFancy}
          onChange={e => {
            setIsFancy(e.target.checked)
          }}
        />
        Use fancy styling
      </label>
    </div>
  );
}

function Counter({ isFancy }) {
  const [score, setScore] = useState(0);
  const [hover, setHover] = useState(false);

  let className = 'counter';
  if (hover) {
    className += ' hover';
  }
  if (isFancy) {
    className += ' fancy';
  }

  return (
    <div
      className={className}
      onPointerEnter={() => setHover(true)}
      onPointerLeave={() => setHover(false)}
    >
      <h1>{score}</h1>
      <button onClick={() => setScore(score + 1)}>
        Add one
      </button>
    </div>
  );
}
```

```css
label {
  display: block;
  clear: both;
}

.counter {
  width: 100px;
  text-align: center;
  border: 1px solid gray;
  border-radius: 4px;
  padding: 20px;
  margin: 0 20px 20px 0;
  float: left;
}

.fancy {
  border: 5px solid gold;
  color: #ff6767;
}

.hover {
  background: #ffffd8;
}
```

:::info[交互示例]
[前往 React 官方文档运行或编辑示例 ↗](https://react.dev/learn/preserving-and-resetting-state#same-component-at-the-same-position-preserves-state)
:::

你也许认为勾选复选框会重置状态，但它并没有！这是因为**两个 `<Counter />` 标签都在同一个位置渲染。** React 不知道你在函数中的哪里放置了条件，它只「看见」你返回的树。

两种情况下，`App` 组件都返回一个以 `<Counter />` 作为第一个子节点的 `<div>`。对于 React，这两个计数器拥有相同的「地址」：根节点的第一个子节点的第一个子节点。不管你怎样组织代码逻辑，React 都是这样在前后两次渲染之间进行匹配的。

::::

## 相同位置上的不同组件会重置状态 {#different-components-at-the-same-position-reset-state}

在下面的例子中，勾选复选框会用 `<p>` 替换 `<Counter>`：


```js
import { useState } from 'react';

export default function App() {
  const [isPaused, setIsPaused] = useState(false);
  return (
    <div>
      {isPaused ? (
        <p>See you later!</p>
      ) : (
        <Counter />
      )}
      <label>
        <input
          type="checkbox"
          checked={isPaused}
          onChange={e => {
            setIsPaused(e.target.checked)
          }}
        />
        Take a break
      </label>
    </div>
  );
}

function Counter() {
  const [score, setScore] = useState(0);
  const [hover, setHover] = useState(false);

  let className = 'counter';
  if (hover) {
    className += ' hover';
  }

  return (
    <div
      className={className}
      onPointerEnter={() => setHover(true)}
      onPointerLeave={() => setHover(false)}
    >
      <h1>{score}</h1>
      <button onClick={() => setScore(score + 1)}>
        Add one
      </button>
    </div>
  );
}
```

```css
label {
  display: block;
  clear: both;
}

.counter {
  width: 100px;
  text-align: center;
  border: 1px solid gray;
  border-radius: 4px;
  padding: 20px;
  margin: 0 20px 20px 0;
  float: left;
}

.hover {
  background: #ffffd8;
}
```

:::info[交互示例]
[前往 React 官方文档运行或编辑示例 ↗](https://react.dev/learn/preserving-and-resetting-state#different-components-at-the-same-position-reset-state)
:::

这里，你在相同的位置切换了*不同*的组件类型。最初，`<div>` 的首个子节点中是一个 `Counter`。当你换成 `p` 时，React 会从 UI 树中移除 `Counter` 并销毁它的状态。

<figure class="react-doc-diagram">
  <img class="react-diagram-light" src="/zh-doc-react/images/preserving_state_diff_pt1.png" alt="三个阶段：div 下有 count 为 3 的 Counter；随后 Counter 被移除；最后相同父节点下新增黄色高亮的 p。" loading="lazy" />
  <img class="react-diagram-dark" src="/zh-doc-react/images/preserving_state_diff_pt1.dark.png" alt="三个阶段：div 下有 count 为 3 的 Counter；随后 Counter 被移除；最后相同父节点下新增黄色高亮的 p。" loading="lazy" />
  <figcaption>从 Counter 切换为 p 时，Counter 被删除，p 被添加。</figcaption>
</figure>

<figure class="react-doc-diagram">
  <img class="react-diagram-light" src="/zh-doc-react/images/preserving_state_diff_pt2.png" alt="三个阶段：div 下有 p；随后 p 被移除；最后相同父节点下新增黄色高亮的 Counter，count 为 0。" loading="lazy" />
  <img class="react-diagram-dark" src="/zh-doc-react/images/preserving_state_diff_pt2.dark.png" alt="三个阶段：div 下有 p；随后 p 被移除；最后相同父节点下新增黄色高亮的 Counter，count 为 0。" loading="lazy" />
  <figcaption>切换回来时，p 被删除，Counter 被添加。</figcaption>
</figure>

此外，**在相同的位置渲染不同组件时，会重置它的整个子树的状态。** 要观察这一点，可以增加计数器的值，再勾选复选框：


```js
import { useState } from 'react';

export default function App() {
  const [isFancy, setIsFancy] = useState(false);
  return (
    <div>
      {isFancy ? (
        <div>
          <Counter isFancy={true} />
        </div>
      ) : (
        <section>
          <Counter isFancy={false} />
        </section>
      )}
      <label>
        <input
          type="checkbox"
          checked={isFancy}
          onChange={e => {
            setIsFancy(e.target.checked)
          }}
        />
        Use fancy styling
      </label>
    </div>
  );
}

function Counter({ isFancy }) {
  const [score, setScore] = useState(0);
  const [hover, setHover] = useState(false);

  let className = 'counter';
  if (hover) {
    className += ' hover';
  }
  if (isFancy) {
    className += ' fancy';
  }

  return (
    <div
      className={className}
      onPointerEnter={() => setHover(true)}
      onPointerLeave={() => setHover(false)}
    >
      <h1>{score}</h1>
      <button onClick={() => setScore(score + 1)}>
        Add one
      </button>
    </div>
  );
}
```

```css
label {
  display: block;
  clear: both;
}

.counter {
  width: 100px;
  text-align: center;
  border: 1px solid gray;
  border-radius: 4px;
  padding: 20px;
  margin: 0 20px 20px 0;
  float: left;
}

.fancy {
  border: 5px solid gold;
  color: #ff6767;
}

.hover {
  background: #ffffd8;
}
```

:::info[交互示例]
[前往 React 官方文档运行或编辑示例 ↗](https://react.dev/learn/preserving-and-resetting-state#different-components-at-the-same-position-reset-state)
:::

点击复选框后，计数器的状态被重置了。虽然你仍然渲染 `Counter`，但 `div` 的第一个子节点从 `section` 变为 `div`。当子节点 `section` 从 DOM 中移除时，其下方整棵树（包括 `Counter` 和它的状态）也被销毁。

<figure class="react-doc-diagram">
  <img class="react-diagram-light" src="/zh-doc-react/images/preserving_state_diff_same_pt1.png" alt="三个阶段：div 下的 section 中有 count 为 3 的 Counter；随后子树被移除；最后新增 div，内含 count 为 0 的 Counter，均以黄色高亮。" loading="lazy" />
  <img class="react-diagram-dark" src="/zh-doc-react/images/preserving_state_diff_same_pt1.dark.png" alt="三个阶段：div 下的 section 中有 count 为 3 的 Counter；随后子树被移除；最后新增 div，内含 count 为 0 的 Counter，均以黄色高亮。" loading="lazy" />
  <figcaption>从 section 切换为 div 时，section 被删除，新的 div 被添加。</figcaption>
</figure>

<figure class="react-doc-diagram">
  <img class="react-diagram-light" src="/zh-doc-react/images/preserving_state_diff_same_pt2.png" alt="三个阶段：div 下的 div 中有 count 为 0 的 Counter；随后子树被移除；最后新增 section，内含 count 为 0 的 Counter，均以黄色高亮。" loading="lazy" />
  <img class="react-diagram-dark" src="/zh-doc-react/images/preserving_state_diff_same_pt2.dark.png" alt="三个阶段：div 下的 div 中有 count 为 0 的 Counter；随后子树被移除；最后新增 section，内含 count 为 0 的 Counter，均以黄色高亮。" loading="lazy" />
  <figcaption>切换回来时，div 被删除，新的 section 被添加。</figcaption>
</figure>

经验法则是，**如果想在重新渲染之间保留状态，组件树的结构需要在前后两次渲染中「匹配」。** 如果结构不同，状态就会被销毁，因为 React 在从树中移除某个组件时会销毁它的状态。

::::warning[易错点]

这也是为什么不应该嵌套定义组件函数。

下面的例子中，`MyTextField` 组件函数定义在 `MyComponent` *内部*：


```js {expectedErrors: {'react-compiler': [7]}}
import { useState } from 'react';

export default function MyComponent() {
  const [counter, setCounter] = useState(0);

  function MyTextField() {
    const [text, setText] = useState('');

    return (
      <input
        value={text}
        onChange={e => setText(e.target.value)}
      />
    );
  }

  return (
    <>
      <MyTextField />
      <button onClick={() => {
        setCounter(counter + 1)
      }}>Clicked {counter} times</button>
    </>
  );
}
```

:::info[交互示例]
[前往 React 官方文档运行或编辑示例 ↗](https://react.dev/learn/preserving-and-resetting-state#different-components-at-the-same-position-reset-state)
:::

每次点击按钮，输入框的状态都会消失！因为每次渲染 `MyComponent` 时，都会创建一个*不同的* `MyTextField` 函数。你在相同的位置渲染了一个*不同的*组件，所以 React 重置了它下方的所有状态。这会导致错误及性能问题。为了避免这个问题，**始终在顶层声明组件函数，不要嵌套它们的定义。**

::::

## 在相同位置重置状态 {#resetting-state-at-the-same-position}

默认情况下，React 会在组件处于相同位置时保留它的状态。通常这正是你所需要的，所以将其作为默认行为很合理。不过，有时你可能希望重置某个组件的状态。看看这个应用，它允许两位玩家在各自回合中记录分数：


```js
import { useState } from 'react';

export default function Scoreboard() {
  const [isPlayerA, setIsPlayerA] = useState(true);
  return (
    <div>
      {isPlayerA ? (
        <Counter person="Taylor" />
      ) : (
        <Counter person="Sarah" />
      )}
      <button onClick={() => {
        setIsPlayerA(!isPlayerA);
      }}>
        Next player!
      </button>
    </div>
  );
}

function Counter({ person }) {
  const [score, setScore] = useState(0);
  const [hover, setHover] = useState(false);

  let className = 'counter';
  if (hover) {
    className += ' hover';
  }

  return (
    <div
      className={className}
      onPointerEnter={() => setHover(true)}
      onPointerLeave={() => setHover(false)}
    >
      <h1>{person}'s score: {score}</h1>
      <button onClick={() => setScore(score + 1)}>
        Add one
      </button>
    </div>
  );
}
```

```css
h1 {
  font-size: 18px;
}

.counter {
  width: 100px;
  text-align: center;
  border: 1px solid gray;
  border-radius: 4px;
  padding: 20px;
  margin: 0 20px 20px 0;
}

.hover {
  background: #ffffd8;
}
```

:::info[交互示例]
[前往 React 官方文档运行或编辑示例 ↗](https://react.dev/learn/preserving-and-resetting-state#resetting-state-at-the-same-position)
:::

目前，切换玩家时分数仍然保留。两个 `Counter` 出现在相同的位置，因此 React 认为它们是*同一个* `Counter`，只是它的 `person` prop 变化了。

但在这个应用中，概念上它们应该是两个独立的计数器。虽然它们可能出现在 UI 中相同的位置，但一个计数器属于 Taylor，另一个属于 Sarah。

切换这两个计数器时，有两种方法重置状态：

1. 在不同位置渲染组件。
2. 使用 `key` 为每个组件提供显式的身份标识。

### 方式一：在不同位置渲染组件 {#option-1-rendering-a-component-in-different-positions}

如果希望这两个 `Counter` 相互独立，可以将它们渲染到两个不同的位置：


```js
import { useState } from 'react';

export default function Scoreboard() {
  const [isPlayerA, setIsPlayerA] = useState(true);
  return (
    <div>
      {isPlayerA &&
        <Counter person="Taylor" />
      }
      {!isPlayerA &&
        <Counter person="Sarah" />
      }
      <button onClick={() => {
        setIsPlayerA(!isPlayerA);
      }}>
        Next player!
      </button>
    </div>
  );
}

function Counter({ person }) {
  const [score, setScore] = useState(0);
  const [hover, setHover] = useState(false);

  let className = 'counter';
  if (hover) {
    className += ' hover';
  }

  return (
    <div
      className={className}
      onPointerEnter={() => setHover(true)}
      onPointerLeave={() => setHover(false)}
    >
      <h1>{person}'s score: {score}</h1>
      <button onClick={() => setScore(score + 1)}>
        Add one
      </button>
    </div>
  );
}
```

```css
h1 {
  font-size: 18px;
}

.counter {
  width: 100px;
  text-align: center;
  border: 1px solid gray;
  border-radius: 4px;
  padding: 20px;
  margin: 0 20px 20px 0;
}

.hover {
  background: #ffffd8;
}
```

:::info[交互示例]
[前往 React 官方文档运行或编辑示例 ↗](https://react.dev/learn/preserving-and-resetting-state#option-1-rendering-a-component-in-different-positions)
:::

- 最初，`isPlayerA` 为 `true`，所以第一个位置含有 `Counter` 状态，第二个位置为空。
- 点击「Next player」按钮后，第一个位置被清空，第二个位置现在包含一个 `Counter`。

<figure class="react-doc-diagram">
  <img class="react-diagram-light" src="/zh-doc-react/images/preserving_state_diff_position_p1.png" alt="Scoreboard 的 isPlayerA 为 true；左侧唯一子节点 Counter 的 count 为 0，整个子节点为黄色高亮，表示刚被添加。" loading="lazy" />
  <img class="react-diagram-dark" src="/zh-doc-react/images/preserving_state_diff_position_p1.dark.png" alt="Scoreboard 的 isPlayerA 为 true；左侧唯一子节点 Counter 的 count 为 0，整个子节点为黄色高亮，表示刚被添加。" loading="lazy" />
  <figcaption>初始状态</figcaption>
</figure>

<figure class="react-doc-diagram">
  <img class="react-diagram-light" src="/zh-doc-react/images/preserving_state_diff_position_p2.png" alt="Scoreboard 的 isPlayerA 变为 false 并高亮；左侧子节点被删除，右侧新增高亮的 Counter，count 为 0。" loading="lazy" />
  <img class="react-diagram-dark" src="/zh-doc-react/images/preserving_state_diff_position_p2.dark.png" alt="Scoreboard 的 isPlayerA 变为 false 并高亮；左侧子节点被删除，右侧新增高亮的 Counter，count 为 0。" loading="lazy" />
  <figcaption>点击 Next</figcaption>
</figure>

<figure class="react-doc-diagram">
  <img class="react-diagram-light" src="/zh-doc-react/images/preserving_state_diff_position_p3.png" alt="Scoreboard 的 isPlayerA 变为 true 并高亮；左侧新增高亮的 Counter，count 为 0，右侧子节点被删除。" loading="lazy" />
  <img class="react-diagram-dark" src="/zh-doc-react/images/preserving_state_diff_position_p3.dark.png" alt="Scoreboard 的 isPlayerA 变为 true 并高亮；左侧新增高亮的 Counter，count 为 0，右侧子节点被删除。" loading="lazy" />
  <figcaption>再次点击 Next</figcaption>
</figure>

每个 `Counter` 从 DOM 中被移除时，它的状态都会被销毁。这就是为什么每次点击按钮时，其状态都会重置。

当你只需要在同一处渲染少数几个相互独立的组件时，这种解决办法很方便。在这个例子中，你只有两个组件，所以在 JSX 中分别渲染它们也不麻烦。

### 方式二：使用 key 重置状态 {#option-2-resetting-state-with-a-key}

还有一种更通用的方式来重置组件的状态。

你可能在[渲染列表](/zh-doc-react/learn/rendering-lists/#keeping-list-items-in-order-with-key)时见到过 `key`。key 并非列表专用！你可以用 key 让 React 区分任意组件。默认情况下，React 使用在父组件内的顺序（「第一个计数器」「第二个计数器」）来区分组件。但 key 可以告诉 React，这不是某个*第一个*或*第二个*计数器，而是一个特定的计数器，例如*Taylor 的*计数器。这样一来，无论*Taylor 的*计数器出现在树中的哪里，React 都能够识别它！

在这个例子中，虽然两个 `<Counter />` 出现在 JSX 中相同的位置，却并不共享状态：


```js
import { useState } from 'react';

export default function Scoreboard() {
  const [isPlayerA, setIsPlayerA] = useState(true);
  return (
    <div>
      {isPlayerA ? (
        <Counter key="Taylor" person="Taylor" />
      ) : (
        <Counter key="Sarah" person="Sarah" />
      )}
      <button onClick={() => {
        setIsPlayerA(!isPlayerA);
      }}>
        Next player!
      </button>
    </div>
  );
}

function Counter({ person }) {
  const [score, setScore] = useState(0);
  const [hover, setHover] = useState(false);

  let className = 'counter';
  if (hover) {
    className += ' hover';
  }

  return (
    <div
      className={className}
      onPointerEnter={() => setHover(true)}
      onPointerLeave={() => setHover(false)}
    >
      <h1>{person}'s score: {score}</h1>
      <button onClick={() => setScore(score + 1)}>
        Add one
      </button>
    </div>
  );
}
```

```css
h1 {
  font-size: 18px;
}

.counter {
  width: 100px;
  text-align: center;
  border: 1px solid gray;
  border-radius: 4px;
  padding: 20px;
  margin: 0 20px 20px 0;
}

.hover {
  background: #ffffd8;
}
```

:::info[交互示例]
[前往 React 官方文档运行或编辑示例 ↗](https://react.dev/learn/preserving-and-resetting-state#option-2-resetting-state-with-a-key)
:::

在 Taylor 和 Sarah 之间切换时，状态不会被保留。这是因为**你给它们指定了不同的 `key`：**

```js
{isPlayerA ? (
  <Counter key="Taylor" person="Taylor" />
) : (
  <Counter key="Sarah" person="Sarah" />
)}
```

指定 `key` 会告诉 React，将 `key` 本身作为位置的一部分，而不是使用它们在父组件中的顺序。这就是为什么即使将它们渲染到 JSX 中相同的位置，React 也会把它们视为两个不同的计数器，所以它们永远不会共享状态。计数器每次出现在屏幕上时，其状态都会被创建；每次被移除时，状态都会被销毁。在它们之间切换会一次又一次地重置状态。

:::tip[注意]
请记住，key 并不是全局唯一的。它们只指定在*父组件之内*的位置。
:::

### 使用 key 重置表单 {#resetting-a-form-with-a-key}

在处理表单时，使用 key 重置状态尤其有用。

在这个聊天应用中，`<Chat>` 组件包含文本输入框的状态：


```js src/App.js
import { useState } from 'react';
import Chat from './Chat.js';
import ContactList from './ContactList.js';

export default function Messenger() {
  const [to, setTo] = useState(contacts[0]);
  return (
    <div>
      <ContactList
        contacts={contacts}
        selectedContact={to}
        onSelect={contact => setTo(contact)}
      />
      <Chat contact={to} />
    </div>
  )
}

const contacts = [
  { id: 0, name: 'Taylor', email: 'taylor@mail.com' },
  { id: 1, name: 'Alice', email: 'alice@mail.com' },
  { id: 2, name: 'Bob', email: 'bob@mail.com' }
];
```

```js src/ContactList.js
export default function ContactList({
  selectedContact,
  contacts,
  onSelect
}) {
  return (
    <section className="contact-list">
      <ul>
        {contacts.map(contact =>
          <li key={contact.id}>
            <button onClick={() => {
              onSelect(contact);
            }}>
              {contact.name}
            </button>
          </li>
        )}
      </ul>
    </section>
  );
}
```

```js src/Chat.js
import { useState } from 'react';

export default function Chat({ contact }) {
  const [text, setText] = useState('');
  return (
    <section className="chat">
      <textarea
        value={text}
        placeholder={'Chat to ' + contact.name}
        onChange={e => setText(e.target.value)}
      />
      <br />
      <button>Send to {contact.email}</button>
    </section>
  );
}
```

```css
.chat, .contact-list {
  float: left;
  margin-bottom: 20px;
}
ul, li {
  list-style: none;
  margin: 0;
  padding: 0;
}
li button {
  width: 100px;
  padding: 10px;
  margin-right: 10px;
}
textarea {
  height: 150px;
}
```

:::info[交互示例]
[前往 React 官方文档运行或编辑示例 ↗](https://react.dev/learn/preserving-and-resetting-state#resetting-a-form-with-a-key)
:::

试着在输入框中输入一些内容，然后按下「Alice」或「Bob」选择不同的收件人。你会发现输入状态被保留了下来，因为 `<Chat>` 一直渲染在树中的同一个位置。

**在许多应用中，这可能是期望的行为，但聊天应用可不是这样！** 你肯定不希望用户误点之后将已经输入的消息发送给错误的人。要解决这个问题，可以添加一个 `key`：

```js
<Chat key={to.id} contact={to} />
```

这样可以确保选择不同的收件人时，从头重新创建 `Chat` 组件，包括其下方子树的所有状态。React 也会重新创建 DOM 元素，而不是复用它们。

现在，每次切换收件人都会清空文本输入框：


```js src/App.js
import { useState } from 'react';
import Chat from './Chat.js';
import ContactList from './ContactList.js';

export default function Messenger() {
  const [to, setTo] = useState(contacts[0]);
  return (
    <div>
      <ContactList
        contacts={contacts}
        selectedContact={to}
        onSelect={contact => setTo(contact)}
      />
      <Chat key={to.id} contact={to} />
    </div>
  )
}

const contacts = [
  { id: 0, name: 'Taylor', email: 'taylor@mail.com' },
  { id: 1, name: 'Alice', email: 'alice@mail.com' },
  { id: 2, name: 'Bob', email: 'bob@mail.com' }
];
```

```js src/ContactList.js
export default function ContactList({
  selectedContact,
  contacts,
  onSelect
}) {
  return (
    <section className="contact-list">
      <ul>
        {contacts.map(contact =>
          <li key={contact.id}>
            <button onClick={() => {
              onSelect(contact);
            }}>
              {contact.name}
            </button>
          </li>
        )}
      </ul>
    </section>
  );
}
```

```js src/Chat.js
import { useState } from 'react';

export default function Chat({ contact }) {
  const [text, setText] = useState('');
  return (
    <section className="chat">
      <textarea
        value={text}
        placeholder={'Chat to ' + contact.name}
        onChange={e => setText(e.target.value)}
      />
      <br />
      <button>Send to {contact.email}</button>
    </section>
  );
}
```

```css
.chat, .contact-list {
  float: left;
  margin-bottom: 20px;
}
ul, li {
  list-style: none;
  margin: 0;
  padding: 0;
}
li button {
  width: 100px;
  padding: 10px;
  margin-right: 10px;
}
textarea {
  height: 150px;
}
```

:::info[交互示例]
[前往 React 官方文档运行或编辑示例 ↗](https://react.dev/learn/preserving-and-resetting-state#resetting-a-form-with-a-key)
:::

#### 为已移除的组件保留状态 {#preserving-state-for-removed-components}

在实际的聊天应用中，当用户重新选择之前的收件人时，你大概希望恢复之前的输入状态。对已经不可见的组件，有几种方式可以让它的状态继续「存活」：

- 可以渲染*所有*聊天组件，而不是只渲染当前的聊天组件，再用 CSS 隐藏其他组件。它们不会被从树中移除，所以组件的局部状态会被保留。这种解决方案对简单 UI 很有效；但如果隐藏的树非常大，并包含大量 DOM 节点，可能变得很慢。
- 可以[提升状态](/zh-doc-react/learn/sharing-state-between-components/)，在父组件中保存发送给每个收件人的待发消息。这样，移除子组件也不影响数据，因为重要信息由父组件保存。这是最常见的解决方案。
- 除了 React 状态，也可以使用其他数据来源。例如，你可能希望即使用户不小心关闭页面，消息草稿仍然保留。为此，可以在 `Chat` 组件初始化状态时从 [`localStorage`](https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage) 中读取数据，并将草稿也保存到那里。

无论采取哪种策略，*与 Alice 的聊天*在概念上与*与 Bob 的聊天*是不同的，所以应根据当前收件人为 `<Chat>` 组件树提供一个 `key`。

## 小结

- 只要在相同的位置渲染同一个组件，React 就会保留状态。
- 状态并非保存在 JSX 标签中，而是与放置 JSX 的树中位置关联。
- 你可以给子树指定不同的 key，从而强制其重置状态。
- 不要嵌套定义组件，否则会意外地重置状态。

## 练习

#### 修复消失的输入文本 {#fix-disappearing-input-text}

这个例子在按下按钮时会显示一条消息。但按下按钮还会意外地重置输入框。为什么会这样？请修复它，使按下按钮时不重置输入文本。


```js src/App.js
import { useState } from 'react';

export default function App() {
  const [showHint, setShowHint] = useState(false);
  if (showHint) {
    return (
      <div>
        <p><i>Hint: Your favorite city?</i></p>
        <Form />
        <button onClick={() => {
          setShowHint(false);
        }}>Hide hint</button>
      </div>
    );
  }
  return (
    <div>
      <Form />
      <button onClick={() => {
        setShowHint(true);
      }}>Show hint</button>
    </div>
  );
}

function Form() {
  const [text, setText] = useState('');
  return (
    <textarea
      value={text}
      onChange={e => setText(e.target.value)}
    />
  );
}
```

```css
textarea { display: block; margin: 10px 0; }
```

:::info[交互示例]
[前往 React 官方文档运行或编辑示例 ↗](https://react.dev/learn/preserving-and-resetting-state#fix-disappearing-input-text)
:::

::::details[参考答案]

问题在于 `Form` 渲染在不同的位置。在 `if` 分支，它是 `<div>` 的第二个子节点；而在 `else` 分支，它是第一个子节点。因此，每个位置上的组件类型都发生了变化。第一个位置在 `p` 和 `Form` 之间切换，第二个位置在 `Form` 和 `button` 之间切换。每当组件类型变化时，React 就会重置状态。

最简单的办法是将两个分支统一起来，让 `Form` 始终渲染在同一位置：


```js src/App.js
import { useState } from 'react';

export default function App() {
  const [showHint, setShowHint] = useState(false);
  return (
    <div>
      {showHint &&
        <p><i>Hint: Your favorite city?</i></p>
      }
      <Form />
      {showHint ? (
        <button onClick={() => {
          setShowHint(false);
        }}>Hide hint</button>
      ) : (
        <button onClick={() => {
          setShowHint(true);
        }}>Show hint</button>
      )}
    </div>
  );
}

function Form() {
  const [text, setText] = useState('');
  return (
    <textarea
      value={text}
      onChange={e => setText(e.target.value)}
    />
  );
}
```

```css
textarea { display: block; margin: 10px 0; }
```

:::info[交互示例]
[前往 React 官方文档运行或编辑示例 ↗](https://react.dev/learn/preserving-and-resetting-state#fix-disappearing-input-text)
:::

从技术上说，也可以在 `else` 分支中的 `<Form />` 之前添加 `null`，以匹配 `if` 分支的结构：


```js src/App.js
import { useState } from 'react';

export default function App() {
  const [showHint, setShowHint] = useState(false);
  if (showHint) {
    return (
      <div>
        <p><i>Hint: Your favorite city?</i></p>
        <Form />
        <button onClick={() => {
          setShowHint(false);
        }}>Hide hint</button>
      </div>
    );
  }
  return (
    <div>
      {null}
      <Form />
      <button onClick={() => {
        setShowHint(true);
      }}>Show hint</button>
    </div>
  );
}

function Form() {
  const [text, setText] = useState('');
  return (
    <textarea
      value={text}
      onChange={e => setText(e.target.value)}
    />
  );
}
```

```css
textarea { display: block; margin: 10px 0; }
```

:::info[交互示例]
[前往 React 官方文档运行或编辑示例 ↗](https://react.dev/learn/preserving-and-resetting-state#fix-disappearing-input-text)
:::

如此一来，`Form` 始终是第二个子节点，因而保持在相同的位置，状态也得以保留。不过，这种方法不够直观，并存在别人误删该 `null` 的风险。

::::

#### 交换两个表单字段 {#swap-two-form-fields}

这个表单允许输入名和姓，还有一个复选框控制哪个字段排在最前面。勾选复选框后，「Last name」字段会出现在「First name」字段前面。

它几乎可以正常工作，但有一个错误。如果你填写「First name」输入框，再勾选复选框，文本会留在第一个输入框（现在是「Last name」）中。请修复它，使顺序反转时输入文本*也*随之移动。

:::details[提示]
看来对于这些字段，仅靠它们在父组件内的位置是不够的。有没有办法告诉 React 如何在重新渲染之间匹配状态？
:::


```js src/App.js
import { useState } from 'react';

export default function App() {
  const [reverse, setReverse] = useState(false);
  let checkbox = (
    <label>
      <input
        type="checkbox"
        checked={reverse}
        onChange={e => setReverse(e.target.checked)}
      />
      Reverse order
    </label>
  );
  if (reverse) {
    return (
      <>
        <Field label="Last name" />
        <Field label="First name" />
        {checkbox}
      </>
    );
  } else {
    return (
      <>
        <Field label="First name" />
        <Field label="Last name" />
        {checkbox}
      </>
    );
  }
}

function Field({ label }) {
  const [text, setText] = useState('');
  return (
    <label>
      {label}:{' '}
      <input
        type="text"
        value={text}
        placeholder={label}
        onChange={e => setText(e.target.value)}
      />
    </label>
  );
}
```

```css
label { display: block; margin: 10px 0; }
```

:::info[交互示例]
[前往 React 官方文档运行或编辑示例 ↗](https://react.dev/learn/preserving-and-resetting-state#swap-two-form-fields)
:::

::::details[参考答案]

在 `if` 和 `else` 两个分支里，都为两个 `<Field>` 组件指定 `key`。这样即使它们在父组件中的顺序发生变化，也能告诉 React 如何为任意一个 `<Field>`「匹配」正确的状态：


```js src/App.js
import { useState } from 'react';

export default function App() {
  const [reverse, setReverse] = useState(false);
  let checkbox = (
    <label>
      <input
        type="checkbox"
        checked={reverse}
        onChange={e => setReverse(e.target.checked)}
      />
      Reverse order
    </label>
  );
  if (reverse) {
    return (
      <>
        <Field key="lastName" label="Last name" />
        <Field key="firstName" label="First name" />
        {checkbox}
      </>
    );
  } else {
    return (
      <>
        <Field key="firstName" label="First name" />
        <Field key="lastName" label="Last name" />
        {checkbox}
      </>
    );
  }
}

function Field({ label }) {
  const [text, setText] = useState('');
  return (
    <label>
      {label}:{' '}
      <input
        type="text"
        value={text}
        placeholder={label}
        onChange={e => setText(e.target.value)}
      />
    </label>
  );
}
```

```css
label { display: block; margin: 10px 0; }
```

:::info[交互示例]
[前往 React 官方文档运行或编辑示例 ↗](https://react.dev/learn/preserving-and-resetting-state#swap-two-form-fields)
:::

::::

#### 重置详情表单 {#reset-a-detail-form}

这是一个可编辑的联系人列表。你可以编辑所选联系人的详情，按下「Save」更新它，或者按下「Reset」撤销修改。

选择其他联系人（例如 Alice）时，状态会更新，但表单仍然展示上一位联系人的详情。请修复它，使选择不同的联系人时表单被重置。


```js src/App.js
import { useState } from 'react';
import ContactList from './ContactList.js';
import EditContact from './EditContact.js';

export default function ContactManager() {
  const [
    contacts,
    setContacts
  ] = useState(initialContacts);
  const [
    selectedId,
    setSelectedId
  ] = useState(0);
  const selectedContact = contacts.find(c =>
    c.id === selectedId
  );

  function handleSave(updatedData) {
    const nextContacts = contacts.map(c => {
      if (c.id === updatedData.id) {
        return updatedData;
      } else {
        return c;
      }
    });
    setContacts(nextContacts);
  }

  return (
    <div>
      <ContactList
        contacts={contacts}
        selectedId={selectedId}
        onSelect={id => setSelectedId(id)}
      />
      <hr />
      <EditContact
        initialData={selectedContact}
        onSave={handleSave}
      />
    </div>
  )
}

const initialContacts = [
  { id: 0, name: 'Taylor', email: 'taylor@mail.com' },
  { id: 1, name: 'Alice', email: 'alice@mail.com' },
  { id: 2, name: 'Bob', email: 'bob@mail.com' }
];
```

```js src/ContactList.js
export default function ContactList({
  contacts,
  selectedId,
  onSelect
}) {
  return (
    <section>
      <ul>
        {contacts.map(contact =>
          <li key={contact.id}>
            <button onClick={() => {
              onSelect(contact.id);
            }}>
              {contact.id === selectedId ?
                <b>{contact.name}</b> :
                contact.name
              }
            </button>
          </li>
        )}
      </ul>
    </section>
  );
}
```

```js src/EditContact.js
import { useState } from 'react';

export default function EditContact({ initialData, onSave }) {
  const [name, setName] = useState(initialData.name);
  const [email, setEmail] = useState(initialData.email);
  return (
    <section>
      <label>
        Name:{' '}
        <input
          type="text"
          value={name}
          onChange={e => setName(e.target.value)}
        />
      </label>
      <label>
        Email:{' '}
        <input
          type="email"
          value={email}
          onChange={e => setEmail(e.target.value)}
        />
      </label>
      <button onClick={() => {
        const updatedData = {
          id: initialData.id,
          name: name,
          email: email
        };
        onSave(updatedData);
      }}>
        Save
      </button>
      <button onClick={() => {
        setName(initialData.name);
        setEmail(initialData.email);
      }}>
        Reset
      </button>
    </section>
  );
}
```

```css
ul, li {
  list-style: none;
  margin: 0;
  padding: 0;
}
li { display: inline-block; }
li button {
  padding: 10px;
}
label {
  display: block;
  margin: 10px 0;
}
button {
  margin-right: 10px;
  margin-bottom: 10px;
}
```

:::info[交互示例]
[前往 React 官方文档运行或编辑示例 ↗](https://react.dev/learn/preserving-and-resetting-state#reset-a-detail-form)
:::

::::details[参考答案]

为 `EditContact` 组件指定 `key={selectedId}`。这样，切换不同联系人时就会重置表单：


```js src/App.js
import { useState } from 'react';
import ContactList from './ContactList.js';
import EditContact from './EditContact.js';

export default function ContactManager() {
  const [
    contacts,
    setContacts
  ] = useState(initialContacts);
  const [
    selectedId,
    setSelectedId
  ] = useState(0);
  const selectedContact = contacts.find(c =>
    c.id === selectedId
  );

  function handleSave(updatedData) {
    const nextContacts = contacts.map(c => {
      if (c.id === updatedData.id) {
        return updatedData;
      } else {
        return c;
      }
    });
    setContacts(nextContacts);
  }

  return (
    <div>
      <ContactList
        contacts={contacts}
        selectedId={selectedId}
        onSelect={id => setSelectedId(id)}
      />
      <hr />
      <EditContact
        key={selectedId}
        initialData={selectedContact}
        onSave={handleSave}
      />
    </div>
  )
}

const initialContacts = [
  { id: 0, name: 'Taylor', email: 'taylor@mail.com' },
  { id: 1, name: 'Alice', email: 'alice@mail.com' },
  { id: 2, name: 'Bob', email: 'bob@mail.com' }
];
```

```js src/ContactList.js
export default function ContactList({
  contacts,
  selectedId,
  onSelect
}) {
  return (
    <section>
      <ul>
        {contacts.map(contact =>
          <li key={contact.id}>
            <button onClick={() => {
              onSelect(contact.id);
            }}>
              {contact.id === selectedId ?
                <b>{contact.name}</b> :
                contact.name
              }
            </button>
          </li>
        )}
      </ul>
    </section>
  );
}
```

```js src/EditContact.js
import { useState } from 'react';

export default function EditContact({ initialData, onSave }) {
  const [name, setName] = useState(initialData.name);
  const [email, setEmail] = useState(initialData.email);
  return (
    <section>
      <label>
        Name:{' '}
        <input
          type="text"
          value={name}
          onChange={e => setName(e.target.value)}
        />
      </label>
      <label>
        Email:{' '}
        <input
          type="email"
          value={email}
          onChange={e => setEmail(e.target.value)}
        />
      </label>
      <button onClick={() => {
        const updatedData = {
          id: initialData.id,
          name: name,
          email: email
        };
        onSave(updatedData);
      }}>
        Save
      </button>
      <button onClick={() => {
        setName(initialData.name);
        setEmail(initialData.email);
      }}>
        Reset
      </button>
    </section>
  );
}
```

```css
ul, li {
  list-style: none;
  margin: 0;
  padding: 0;
}
li { display: inline-block; }
li button {
  padding: 10px;
}
label {
  display: block;
  margin: 10px 0;
}
button {
  margin-right: 10px;
  margin-bottom: 10px;
}
```

:::info[交互示例]
[前往 React 官方文档运行或编辑示例 ↗](https://react.dev/learn/preserving-and-resetting-state#reset-a-detail-form)
:::

::::

#### 在加载时清除图像 {#clear-an-image-while-its-loading}

按下「Next」按钮时，浏览器开始加载下一张图片。但由于它显示在同一个 `<img>` 标签中，默认情况下，在下一张图片加载完成前，你仍会看到上一张图片。如果文本必须始终与图片匹配，这样的行为可能并不理想。请修改它，使按下「Next」按钮的那一刻，上一张图片就立刻消失。

:::details[提示]
有没有办法告诉 React 重新创建 DOM，而不是复用它？
:::


```js
import { useState } from 'react';

export default function Gallery() {
  const [index, setIndex] = useState(0);
  const hasNext = index < images.length - 1;

  function handleClick() {
    if (hasNext) {
      setIndex(index + 1);
    } else {
      setIndex(0);
    }
  }

  let image = images[index];
  return (
    <>
      <button onClick={handleClick}>
        Next
      </button>
      <h3>
        Image {index + 1} of {images.length}
      </h3>
      <img src={image.src} />
      <p>
        {image.place}
      </p>
    </>
  );
}

let images = [{
  place: 'Penang, Malaysia',
  src: 'https://react.dev/images/docs/scientists/FJeJR8M.jpg'
}, {
  place: 'Lisbon, Portugal',
  src: 'https://react.dev/images/docs/scientists/dB2LRbj.jpg'
}, {
  place: 'Bilbao, Spain',
  src: 'https://react.dev/images/docs/scientists/z08o2TS.jpg'
}, {
  place: 'Valparaíso, Chile',
  src: 'https://react.dev/images/docs/scientists/Y3utgTi.jpg'
}, {
  place: 'Schwyz, Switzerland',
  src: 'https://react.dev/images/docs/scientists/JBbMpWY.jpg'
}, {
  place: 'Prague, Czechia',
  src: 'https://react.dev/images/docs/scientists/QwUKKmF.jpg'
}, {
  place: 'Ljubljana, Slovenia',
  src: 'https://react.dev/images/docs/scientists/3aIiwfm.jpg'
}];
```

```css
img { width: 150px; height: 150px; }
```

:::info[交互示例]
[前往 React 官方文档运行或编辑示例 ↗](https://react.dev/learn/preserving-and-resetting-state#clear-an-image-while-its-loading)
:::

::::details[参考答案]

可以为 `<img>` 标签指定一个 `key`。当该 `key` 变化时，React 会从头重新创建 `<img>` DOM 节点。这会在每张图片加载时产生短暂的闪烁，所以你不会希望应用中每张图片都采用这种方式。但如果需要确保图片始终与文本匹配，就很合理。


```js
import { useState } from 'react';

export default function Gallery() {
  const [index, setIndex] = useState(0);
  const hasNext = index < images.length - 1;

  function handleClick() {
    if (hasNext) {
      setIndex(index + 1);
    } else {
      setIndex(0);
    }
  }

  let image = images[index];
  return (
    <>
      <button onClick={handleClick}>
        Next
      </button>
      <h3>
        Image {index + 1} of {images.length}
      </h3>
      <img key={image.src} src={image.src} />
      <p>
        {image.place}
      </p>
    </>
  );
}

let images = [{
  place: 'Penang, Malaysia',
  src: 'https://react.dev/images/docs/scientists/FJeJR8M.jpg'
}, {
  place: 'Lisbon, Portugal',
  src: 'https://react.dev/images/docs/scientists/dB2LRbj.jpg'
}, {
  place: 'Bilbao, Spain',
  src: 'https://react.dev/images/docs/scientists/z08o2TS.jpg'
}, {
  place: 'Valparaíso, Chile',
  src: 'https://react.dev/images/docs/scientists/Y3utgTi.jpg'
}, {
  place: 'Schwyz, Switzerland',
  src: 'https://react.dev/images/docs/scientists/JBbMpWY.jpg'
}, {
  place: 'Prague, Czechia',
  src: 'https://react.dev/images/docs/scientists/QwUKKmF.jpg'
}, {
  place: 'Ljubljana, Slovenia',
  src: 'https://react.dev/images/docs/scientists/3aIiwfm.jpg'
}];
```

```css
img { width: 150px; height: 150px; }
```

:::info[交互示例]
[前往 React 官方文档运行或编辑示例 ↗](https://react.dev/learn/preserving-and-resetting-state#clear-an-image-while-its-loading)
:::

::::

#### 修复列表中错位的状态 {#fix-misplaced-state-in-the-list}

在这个列表中，每个 `Contact` 都有状态，用来记录是否已经按下它的「Show email」按钮。为 Alice 按下「Show email」，然后勾选「Show in reverse order」复选框。你会注意到，现在展开的是 *Taylor 的*邮箱，而已经移到列表底部的 Alice 却被折叠了。

请修复它，使每位联系人的展开状态都与该联系人关联，无论选用哪种排序方式。


```js src/App.js
import { useState } from 'react';
import Contact from './Contact.js';

export default function ContactList() {
  const [reverse, setReverse] = useState(false);

  const displayedContacts = [...contacts];
  if (reverse) {
    displayedContacts.reverse();
  }

  return (
    <>
      <label>
        <input
          type="checkbox"
          checked={reverse}
          onChange={e => {
            setReverse(e.target.checked)
          }}
        />{' '}
        Show in reverse order
      </label>
      <ul>
        {displayedContacts.map((contact, i) =>
          <li key={i}>
            <Contact contact={contact} />
          </li>
        )}
      </ul>
    </>
  );
}

const contacts = [
  { id: 0, name: 'Alice', email: 'alice@mail.com' },
  { id: 1, name: 'Bob', email: 'bob@mail.com' },
  { id: 2, name: 'Taylor', email: 'taylor@mail.com' }
];
```

```js src/Contact.js
import { useState } from 'react';

export default function Contact({ contact }) {
  const [expanded, setExpanded] = useState(false);
  return (
    <>
      <p><b>{contact.name}</b></p>
      {expanded &&
        <p><i>{contact.email}</i></p>
      }
      <button onClick={() => {
        setExpanded(!expanded);
      }}>
        {expanded ? 'Hide' : 'Show'} email
      </button>
    </>
  );
}
```

```css
ul, li {
  list-style: none;
  margin: 0;
  padding: 0;
}
li {
  margin-bottom: 20px;
}
label {
  display: block;
  margin: 10px 0;
}
button {
  margin-right: 10px;
  margin-bottom: 10px;
}
```

:::info[交互示例]
[前往 React 官方文档运行或编辑示例 ↗](https://react.dev/learn/preserving-and-resetting-state#fix-misplaced-state-in-the-list)
:::

::::details[参考答案]

问题在于这个例子中用索引作为 `key`：

```js
{displayedContacts.map((contact, i) =>
  <li key={i}>
```

但你希望状态与*每一个特定的联系人*关联。

改为用联系人的 ID 作为 `key`，即可解决问题：


```js src/App.js
import { useState } from 'react';
import Contact from './Contact.js';

export default function ContactList() {
  const [reverse, setReverse] = useState(false);

  const displayedContacts = [...contacts];
  if (reverse) {
    displayedContacts.reverse();
  }

  return (
    <>
      <label>
        <input
          type="checkbox"
          checked={reverse}
          onChange={e => {
            setReverse(e.target.checked)
          }}
        />{' '}
        Show in reverse order
      </label>
      <ul>
        {displayedContacts.map(contact =>
          <li key={contact.id}>
            <Contact contact={contact} />
          </li>
        )}
      </ul>
    </>
  );
}

const contacts = [
  { id: 0, name: 'Alice', email: 'alice@mail.com' },
  { id: 1, name: 'Bob', email: 'bob@mail.com' },
  { id: 2, name: 'Taylor', email: 'taylor@mail.com' }
];
```

```js src/Contact.js
import { useState } from 'react';

export default function Contact({ contact }) {
  const [expanded, setExpanded] = useState(false);
  return (
    <>
      <p><b>{contact.name}</b></p>
      {expanded &&
        <p><i>{contact.email}</i></p>
      }
      <button onClick={() => {
        setExpanded(!expanded);
      }}>
        {expanded ? 'Hide' : 'Show'} email
      </button>
    </>
  );
}
```

```css
ul, li {
  list-style: none;
  margin: 0;
  padding: 0;
}
li {
  margin-bottom: 20px;
}
label {
  display: block;
  margin: 10px 0;
}
button {
  margin-right: 10px;
  margin-bottom: 10px;
}
```

:::info[交互示例]
[前往 React 官方文档运行或编辑示例 ↗](https://react.dev/learn/preserving-and-resetting-state#fix-misplaced-state-in-the-list)
:::

状态与树中的位置关联。使用 `key` 可以为位置提供名称，而不是依赖顺序。

::::
