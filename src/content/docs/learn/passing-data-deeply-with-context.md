---
title: "使用 Context 向深层组件传递数据"
slug: "learn/passing-data-deeply-with-context"
original: "https://react.dev/learn/passing-data-deeply-with-context"
sourceHash: "ceb827ff8e652a086402a3f3b44357232b6cb2f3b7b270ba486dcfa8e1779f5f"
---

通常，你会通过 props 将信息从父组件传递给子组件。但如果你必须跨过许多中间组件传递 props，或者应用中的许多组件都需要相同的信息，传递 props 就会变得冗长且不便。*Context* 使父组件可以将某些信息提供给下方组件树中的任意组件，无论组件在树中多深，都不必通过 props 显式传递。

:::tip[你将学到]
- 什么是「prop drilling」（逐层传递 props）
- 如何通过 Context 替换重复的 props 传递
- Context 的常见使用场景
- Context 的常见替代方案
:::

## 通过 props 传递数据的问题 {#the-problem-with-passing-props}

[传递 props](/zh-doc-react/learn/passing-props-to-a-component/) 是一种非常好的方式，可以将数据沿着 UI 树明确地传递给使用它们的组件。

但需要穿过组件树的多个层级传递某个 prop 时，或者有许多组件需要相同的 prop 时，传递 props 就会变得冗长且不方便。距离它们最近的共同祖先可能离需要数据的组件很远，将[状态提升](/zh-doc-react/learn/sharing-state-between-components/)到如此高的位置，可能导致一种叫作「prop drilling」（逐层传递 props）的情形。

<div class="react-diagram-group">
  <figure class="react-doc-diagram">
    <figcaption>提升状态</figcaption>
    <img class="react-diagram-light" src="/zh-doc-react/images/passing_data_lifting_state.png" alt="三个组件组成的树，父组件包含一个紫色高亮的数值气泡；值流向两个子组件，两者也高亮为紫色。" loading="lazy" />
    <img class="react-diagram-dark" src="/zh-doc-react/images/passing_data_lifting_state.dark.png" alt="三个组件组成的树，父组件包含一个紫色高亮的数值气泡；值流向两个子组件，两者也高亮为紫色。" loading="lazy" />
  </figure>
  <figure class="react-doc-diagram">
    <figcaption>逐层传递 props</figcaption>
    <img class="react-diagram-light" src="/zh-doc-react/images/passing_data_prop_drilling.png" alt="十个节点组成的树，每个节点至多两个子节点。根节点的紫色值沿两个子组件逐层传递，途中经过不使用该值的中间组件，最终到达多个紫色高亮的目标组件。" loading="lazy" />
    <img class="react-diagram-dark" src="/zh-doc-react/images/passing_data_prop_drilling.dark.png" alt="十个节点组成的树，每个节点至多两个子节点。根节点的紫色值沿两个子组件逐层传递，途中经过不使用该值的中间组件，最终到达多个紫色高亮的目标组件。" loading="lazy" />
  </figure>
</div>

如果有办法不通过 props，就能把数据「瞬移」到组件树中需要它的组件，岂不是很好？借助 React 的 Context 功能，确实可以做到！

## Context：传递 props 的替代方案 {#context-an-alternative-to-passing-props}

Context 使父组件可以将数据提供给它下方的整棵组件树。Context 有许多用途，下面是一个例子。考虑这个接收 `level` 来控制尺寸的 `Heading` 组件：


```js
import Heading from './Heading.js';
import Section from './Section.js';

export default function Page() {
  return (
    <Section>
      <Heading level={1}>Title</Heading>
      <Heading level={2}>Heading</Heading>
      <Heading level={3}>Sub-heading</Heading>
      <Heading level={4}>Sub-sub-heading</Heading>
      <Heading level={5}>Sub-sub-sub-heading</Heading>
      <Heading level={6}>Sub-sub-sub-sub-heading</Heading>
    </Section>
  );
}
```

```js src/Section.js
export default function Section({ children }) {
  return (
    <section className="section">
      {children}
    </section>
  );
}
```

```js src/Heading.js
export default function Heading({ level, children }) {
  switch (level) {
    case 1:
      return <h1>{children}</h1>;
    case 2:
      return <h2>{children}</h2>;
    case 3:
      return <h3>{children}</h3>;
    case 4:
      return <h4>{children}</h4>;
    case 5:
      return <h5>{children}</h5>;
    case 6:
      return <h6>{children}</h6>;
    default:
      throw Error('Unknown level: ' + level);
  }
}
```

```css
.section {
  padding: 10px;
  margin: 5px;
  border-radius: 5px;
  border: 1px solid #aaa;
}
```

:::info[交互示例]
[前往 React 官方文档运行或编辑示例 ↗](https://react.dev/learn/passing-data-deeply-with-context#context-an-alternative-to-passing-props)
:::

假设你希望同一个 `Section` 内的多个标题始终具有相同的尺寸：


```js
import Heading from './Heading.js';
import Section from './Section.js';

export default function Page() {
  return (
    <Section>
      <Heading level={1}>Title</Heading>
      <Section>
        <Heading level={2}>Heading</Heading>
        <Heading level={2}>Heading</Heading>
        <Heading level={2}>Heading</Heading>
        <Section>
          <Heading level={3}>Sub-heading</Heading>
          <Heading level={3}>Sub-heading</Heading>
          <Heading level={3}>Sub-heading</Heading>
          <Section>
            <Heading level={4}>Sub-sub-heading</Heading>
            <Heading level={4}>Sub-sub-heading</Heading>
            <Heading level={4}>Sub-sub-heading</Heading>
          </Section>
        </Section>
      </Section>
    </Section>
  );
}
```

```js src/Section.js
export default function Section({ children }) {
  return (
    <section className="section">
      {children}
    </section>
  );
}
```

```js src/Heading.js
export default function Heading({ level, children }) {
  switch (level) {
    case 1:
      return <h1>{children}</h1>;
    case 2:
      return <h2>{children}</h2>;
    case 3:
      return <h3>{children}</h3>;
    case 4:
      return <h4>{children}</h4>;
    case 5:
      return <h5>{children}</h5>;
    case 6:
      return <h6>{children}</h6>;
    default:
      throw Error('Unknown level: ' + level);
  }
}
```

```css
.section {
  padding: 10px;
  margin: 5px;
  border-radius: 5px;
  border: 1px solid #aaa;
}
```

:::info[交互示例]
[前往 React 官方文档运行或编辑示例 ↗](https://react.dev/learn/passing-data-deeply-with-context#context-an-alternative-to-passing-props)
:::

目前，你需要分别向每一个 `<Heading>` 传递 `level` prop：

```js
<Section>
  <Heading level={3}>About</Heading>
  <Heading level={3}>Photos</Heading>
  <Heading level={3}>Videos</Heading>
</Section>
```

如果能改为将 `level` prop 传给 `<Section>` 组件，并从 `<Heading>` 中移除它，那就好了。这样便可以强制让同一区域内的所有标题具有相同的尺寸：

```js
<Section level={3}>
  <Heading>About</Heading>
  <Heading>Photos</Heading>
  <Heading>Videos</Heading>
</Section>
```

但 `<Heading>` 组件如何知道距离它最近的 `<Section>` 的级别？**这需要某种方式，让子组件可以向树中位置比它更高的某个组件「询问」数据。**

仅靠 props 无法实现，这就是 Context 发挥作用的地方。你将分三步完成：

1. **创建**一个 Context。（因为用于保存标题级别，可以将它称为 `LevelContext`。）
2. 在需要数据的组件中**使用**该 Context。（`Heading` 将使用 `LevelContext`。）
3. 在指定数据的组件中**提供**该 Context。（`Section` 将提供 `LevelContext`。）

Context 能让父组件（即便相距很远！）向其整个内部组件树提供一些数据。

<div class="react-diagram-group">
  <figure class="react-doc-diagram">
    <figcaption>在距离较近的子组件中使用 Context</figcaption>
    <img class="react-diagram-light" src="/zh-doc-react/images/passing_data_context_close.png" alt="三个组件组成的树，父组件中的橙色数值气泡直接投射到两个子组件，两者都高亮为橙色。" loading="lazy" />
    <img class="react-diagram-dark" src="/zh-doc-react/images/passing_data_context_close.dark.png" alt="三个组件组成的树，父组件中的橙色数值气泡直接投射到两个子组件，两者都高亮为橙色。" loading="lazy" />
  </figure>
  <figure class="react-doc-diagram">
    <figcaption>在距离较远的子组件中使用 Context</figcaption>
    <img class="react-diagram-light" src="/zh-doc-react/images/passing_data_context_far.png" alt="十个节点组成的树，根节点中的橙色数值气泡直接投射到四个叶节点和一个中间节点；这些节点为橙色高亮，其他中间节点没有高亮。" loading="lazy" />
    <img class="react-diagram-dark" src="/zh-doc-react/images/passing_data_context_far.dark.png" alt="十个节点组成的树，根节点中的橙色数值气泡直接投射到四个叶节点和一个中间节点；这些节点为橙色高亮，其他中间节点没有高亮。" loading="lazy" />
  </figure>
</div>

### 第 1 步：创建 Context {#step-1-create-the-context}

首先，需要创建 Context。你要**在文件中导出它**，让组件能够使用：


```js
import Heading from './Heading.js';
import Section from './Section.js';

export default function Page() {
  return (
    <Section>
      <Heading level={1}>Title</Heading>
      <Section>
        <Heading level={2}>Heading</Heading>
        <Heading level={2}>Heading</Heading>
        <Heading level={2}>Heading</Heading>
        <Section>
          <Heading level={3}>Sub-heading</Heading>
          <Heading level={3}>Sub-heading</Heading>
          <Heading level={3}>Sub-heading</Heading>
          <Section>
            <Heading level={4}>Sub-sub-heading</Heading>
            <Heading level={4}>Sub-sub-heading</Heading>
            <Heading level={4}>Sub-sub-heading</Heading>
          </Section>
        </Section>
      </Section>
    </Section>
  );
}
```

```js src/Section.js
export default function Section({ children }) {
  return (
    <section className="section">
      {children}
    </section>
  );
}
```

```js src/Heading.js
export default function Heading({ level, children }) {
  switch (level) {
    case 1:
      return <h1>{children}</h1>;
    case 2:
      return <h2>{children}</h2>;
    case 3:
      return <h3>{children}</h3>;
    case 4:
      return <h4>{children}</h4>;
    case 5:
      return <h5>{children}</h5>;
    case 6:
      return <h6>{children}</h6>;
    default:
      throw Error('Unknown level: ' + level);
  }
}
```

```js src/LevelContext.js active
import { createContext } from 'react';

export const LevelContext = createContext(1);
```

```css
.section {
  padding: 10px;
  margin: 5px;
  border-radius: 5px;
  border: 1px solid #aaa;
}
```

:::info[交互示例]
[前往 React 官方文档运行或编辑示例 ↗](https://react.dev/learn/passing-data-deeply-with-context#step-1-create-the-context)
:::

`createContext` 唯一的参数是*默认值*。本例中的 `1` 表示最大的标题级别，但你可以传递任何类型的值（甚至对象）。下一步将解释默认值的意义。

### 第 2 步：使用 Context {#step-2-use-the-context}

从 React 导入 `useContext` Hook，再导入你创建的 Context：

```js
import { useContext } from 'react';
import { LevelContext } from './LevelContext.js';
```

目前 `Heading` 组件通过 props 读取 `level`：

```js
export default function Heading({ level, children }) {
  // ...
}
```

现在改为移除 `level` prop，并读取刚刚导入的 Context `LevelContext` 中的值：

```js {2}
export default function Heading({ children }) {
  const level = useContext(LevelContext);
  // ...
}
```

`useContext` 是一个 Hook。就像 `useState` 和 `useReducer` 一样，你只能在 React 组件的顶层调用 Hook（不能在循环或条件中调用）。**`useContext` 告诉 React，`Heading` 组件希望读取 `LevelContext`。**

既然 `Heading` 组件已不包含 `level` prop，JSX 中也无须再像下面这样向 `Heading` 传递 level prop：

```js
<Section>
  <Heading level={4}>Sub-sub-heading</Heading>
  <Heading level={4}>Sub-sub-heading</Heading>
  <Heading level={4}>Sub-sub-heading</Heading>
</Section>
```

更新 JSX，改为让 `Section` 接收它：

```jsx
<Section level={4}>
  <Heading>Sub-sub-heading</Heading>
  <Heading>Sub-sub-heading</Heading>
  <Heading>Sub-sub-heading</Heading>
</Section>
```

回顾一下，这是你想要实现的标记：


```js
import Heading from './Heading.js';
import Section from './Section.js';

export default function Page() {
  return (
    <Section level={1}>
      <Heading>Title</Heading>
      <Section level={2}>
        <Heading>Heading</Heading>
        <Heading>Heading</Heading>
        <Heading>Heading</Heading>
        <Section level={3}>
          <Heading>Sub-heading</Heading>
          <Heading>Sub-heading</Heading>
          <Heading>Sub-heading</Heading>
          <Section level={4}>
            <Heading>Sub-sub-heading</Heading>
            <Heading>Sub-sub-heading</Heading>
            <Heading>Sub-sub-heading</Heading>
          </Section>
        </Section>
      </Section>
    </Section>
  );
}
```

```js src/Section.js
export default function Section({ children }) {
  return (
    <section className="section">
      {children}
    </section>
  );
}
```

```js src/Heading.js
import { useContext } from 'react';
import { LevelContext } from './LevelContext.js';

export default function Heading({ children }) {
  const level = useContext(LevelContext);
  switch (level) {
    case 1:
      return <h1>{children}</h1>;
    case 2:
      return <h2>{children}</h2>;
    case 3:
      return <h3>{children}</h3>;
    case 4:
      return <h4>{children}</h4>;
    case 5:
      return <h5>{children}</h5>;
    case 6:
      return <h6>{children}</h6>;
    default:
      throw Error('Unknown level: ' + level);
  }
}
```

```js src/LevelContext.js
import { createContext } from 'react';

export const LevelContext = createContext(1);
```

```css
.section {
  padding: 10px;
  margin: 5px;
  border-radius: 5px;
  border: 1px solid #aaa;
}
```

:::info[交互示例]
[前往 React 官方文档运行或编辑示例 ↗](https://react.dev/learn/passing-data-deeply-with-context#step-2-use-the-context)
:::

注意，这个示例还没有完全生效！所有标题尺寸都一样，因为**虽然已经*使用*了 Context，但还没有*提供*它。** React 不知道去哪里获取数据！

如果你没有提供 Context，React 就会采用上一步指定的默认值。本例中，`createContext` 的参数为 `1`，所以 `useContext(LevelContext)` 返回 `1`，将所有标题设置为 `<h1>`。让我们通过为每个 `Section` 提供各自的 Context 来解决这个问题。

### 第 3 步：提供 Context {#step-3-provide-the-context}

`Section` 组件目前只渲染它的子组件：

```js
export default function Section({ children }) {
  return (
    <section className="section">
      {children}
    </section>
  );
}
```

**使用 Context provider 将它们包裹起来**，向它们提供 `LevelContext`：

```js {1,6,8}
import { LevelContext } from './LevelContext.js';

export default function Section({ level, children }) {
  return (
    <section className="section">
      <LevelContext value={level}>
        {children}
      </LevelContext>
    </section>
  );
}
```

这是在告诉 React：「如果这个 `<Section>` 中的任何组件请求 `LevelContext`，就将这个 `level` 提供给它们。」组件会使用其上方 UI 树中最近的 `<LevelContext>` 的值。


```js
import Heading from './Heading.js';
import Section from './Section.js';

export default function Page() {
  return (
    <Section level={1}>
      <Heading>Title</Heading>
      <Section level={2}>
        <Heading>Heading</Heading>
        <Heading>Heading</Heading>
        <Heading>Heading</Heading>
        <Section level={3}>
          <Heading>Sub-heading</Heading>
          <Heading>Sub-heading</Heading>
          <Heading>Sub-heading</Heading>
          <Section level={4}>
            <Heading>Sub-sub-heading</Heading>
            <Heading>Sub-sub-heading</Heading>
            <Heading>Sub-sub-heading</Heading>
          </Section>
        </Section>
      </Section>
    </Section>
  );
}
```

```js src/Section.js
import { LevelContext } from './LevelContext.js';

export default function Section({ level, children }) {
  return (
    <section className="section">
      <LevelContext value={level}>
        {children}
      </LevelContext>
    </section>
  );
}
```

```js src/Heading.js
import { useContext } from 'react';
import { LevelContext } from './LevelContext.js';

export default function Heading({ children }) {
  const level = useContext(LevelContext);
  switch (level) {
    case 1:
      return <h1>{children}</h1>;
    case 2:
      return <h2>{children}</h2>;
    case 3:
      return <h3>{children}</h3>;
    case 4:
      return <h4>{children}</h4>;
    case 5:
      return <h5>{children}</h5>;
    case 6:
      return <h6>{children}</h6>;
    default:
      throw Error('Unknown level: ' + level);
  }
}
```

```js src/LevelContext.js
import { createContext } from 'react';

export const LevelContext = createContext(1);
```

```css
.section {
  padding: 10px;
  margin: 5px;
  border-radius: 5px;
  border: 1px solid #aaa;
}
```

:::info[交互示例]
[前往 React 官方文档运行或编辑示例 ↗](https://react.dev/learn/passing-data-deeply-with-context#step-3-provide-the-context)
:::

结果与原先的代码相同，但无须给每个 `Heading` 组件传递 `level` prop！相反，它会向上方最近的 `Section`「询问」来获取自己的标题级别：

1. 你将 `level` prop 传递给 `<Section>`。
2. `Section` 用 `<LevelContext value={level}>` 包裹它的子组件。
3. `Heading` 使用 `useContext(LevelContext)` 获取来自上方最近的 `LevelContext` 的值。

## 在同一组件中使用并提供 Context {#using-and-providing-context-from-the-same-component}

目前，仍然需要手动指定每个 section 的 `level`：

```js
export default function Page() {
  return (
    <Section level={1}>
      ...
      <Section level={2}>
        ...
        <Section level={3}>
          ...
```

既然 Context 允许你从上方的组件读取信息，那么每个 `Section` 都可以从上方的 `Section` 读取 `level`，再自动向下传递 `level + 1`。可以这样做：

```js src/Section.js {5,8}
import { useContext } from 'react';
import { LevelContext } from './LevelContext.js';

export default function Section({ children }) {
  const level = useContext(LevelContext);
  return (
    <section className="section">
      <LevelContext value={level + 1}>
        {children}
      </LevelContext>
    </section>
  );
}
```

做出修改后，无须再向 `<Section>` *或* `<Heading>` 传递 `level` prop：


```js
import Heading from './Heading.js';
import Section from './Section.js';

export default function Page() {
  return (
    <Section>
      <Heading>Title</Heading>
      <Section>
        <Heading>Heading</Heading>
        <Heading>Heading</Heading>
        <Heading>Heading</Heading>
        <Section>
          <Heading>Sub-heading</Heading>
          <Heading>Sub-heading</Heading>
          <Heading>Sub-heading</Heading>
          <Section>
            <Heading>Sub-sub-heading</Heading>
            <Heading>Sub-sub-heading</Heading>
            <Heading>Sub-sub-heading</Heading>
          </Section>
        </Section>
      </Section>
    </Section>
  );
}
```

```js src/Section.js
import { useContext } from 'react';
import { LevelContext } from './LevelContext.js';

export default function Section({ children }) {
  const level = useContext(LevelContext);
  return (
    <section className="section">
      <LevelContext value={level + 1}>
        {children}
      </LevelContext>
    </section>
  );
}
```

```js src/Heading.js
import { useContext } from 'react';
import { LevelContext } from './LevelContext.js';

export default function Heading({ children }) {
  const level = useContext(LevelContext);
  switch (level) {
    case 0:
      throw Error('Heading must be inside a Section!');
    case 1:
      return <h1>{children}</h1>;
    case 2:
      return <h2>{children}</h2>;
    case 3:
      return <h3>{children}</h3>;
    case 4:
      return <h4>{children}</h4>;
    case 5:
      return <h5>{children}</h5>;
    case 6:
      return <h6>{children}</h6>;
    default:
      throw Error('Unknown level: ' + level);
  }
}
```

```js src/LevelContext.js
import { createContext } from 'react';

export const LevelContext = createContext(0);
```

```css
.section {
  padding: 10px;
  margin: 5px;
  border-radius: 5px;
  border: 1px solid #aaa;
}
```

:::info[交互示例]
[前往 React 官方文档运行或编辑示例 ↗](https://react.dev/learn/passing-data-deeply-with-context#using-and-providing-context-from-the-same-component)
:::

现在，`Heading` 和 `Section` 都会读取 `LevelContext`，确定自己「深」到哪一层。`Section` 则用 `LevelContext` 包裹子组件，说明它内部的所有内容都位于「更深」的层级。

:::tip[注意]
这里使用标题级别的例子，是因为它可以直观地展示嵌套组件如何覆盖 Context。不过 Context 同样适用于许多其他场景。你可以向下传递整棵子树所需的任意信息：当前配色主题、当前登录的用户等等。
:::

## Context 可以跨过中间组件传递 {#context-passes-through-intermediate-components}

在提供 Context 的组件与使用它的组件之间，可以插入任意数量的组件。既可以是 `<div>` 等内置组件，也可以是你自己编写的组件。

在这个例子中，同一个 `Post` 组件（有虚线边框）渲染在两个不同的嵌套层级。注意，其中的 `<Heading>` 会自动从最近的 `<Section>` 获取自己的级别：


```js
import Heading from './Heading.js';
import Section from './Section.js';

export default function ProfilePage() {
  return (
    <Section>
      <Heading>My Profile</Heading>
      <Post
        title="Hello traveller!"
        body="Read about my adventures."
      />
      <AllPosts />
    </Section>
  );
}

function AllPosts() {
  return (
    <Section>
      <Heading>Posts</Heading>
      <RecentPosts />
    </Section>
  );
}

function RecentPosts() {
  return (
    <Section>
      <Heading>Recent Posts</Heading>
      <Post
        title="Flavors of Lisbon"
        body="...those pastéis de nata!"
      />
      <Post
        title="Buenos Aires in the rhythm of tango"
        body="I loved it!"
      />
    </Section>
  );
}

function Post({ title, body }) {
  return (
    <Section isFancy={true}>
      <Heading>
        {title}
      </Heading>
      <p><i>{body}</i></p>
    </Section>
  );
}
```

```js src/Section.js
import { useContext } from 'react';
import { LevelContext } from './LevelContext.js';

export default function Section({ children, isFancy }) {
  const level = useContext(LevelContext);
  return (
    <section className={
      'section ' +
      (isFancy ? 'fancy' : '')
    }>
      <LevelContext value={level + 1}>
        {children}
      </LevelContext>
    </section>
  );
}
```

```js src/Heading.js
import { useContext } from 'react';
import { LevelContext } from './LevelContext.js';

export default function Heading({ children }) {
  const level = useContext(LevelContext);
  switch (level) {
    case 0:
      throw Error('Heading must be inside a Section!');
    case 1:
      return <h1>{children}</h1>;
    case 2:
      return <h2>{children}</h2>;
    case 3:
      return <h3>{children}</h3>;
    case 4:
      return <h4>{children}</h4>;
    case 5:
      return <h5>{children}</h5>;
    case 6:
      return <h6>{children}</h6>;
    default:
      throw Error('Unknown level: ' + level);
  }
}
```

```js src/LevelContext.js
import { createContext } from 'react';

export const LevelContext = createContext(0);
```

```css
.section {
  padding: 10px;
  margin: 5px;
  border-radius: 5px;
  border: 1px solid #aaa;
}

.fancy {
  border: 4px dashed pink;
}
```

:::info[交互示例]
[前往 React 官方文档运行或编辑示例 ↗](https://react.dev/learn/passing-data-deeply-with-context#context-passes-through-intermediate-components)
:::

无须编写任何特别的逻辑就能使其生效。`Section` 为它内部的组件树指定 Context，所以可以把 `<Heading>` 插入任意位置，它都会获得正确的尺寸。请在上方示例中试一试！

**Context 让你能够编写「适应周围环境」的组件，它们根据渲染所在的*位置*（也就是说*处于什么上下文*）以不同的方式显示自己。**

Context 的工作方式可能会让你想起 [CSS 属性的继承](https://developer.mozilla.org/en-US/docs/Web/CSS/inheritance)。在 CSS 中，如果给一个 `<div>` 指定 `color: blue`，其中任意 DOM 节点无论嵌套多深都会继承该颜色，除非中间的某个 DOM 节点使用 `color: green` 进行覆盖。React 中与此类似，要覆盖来自上方的某个 Context，唯一的方式就是用不同值的 Context provider 包裹子组件。

在 CSS 中，`color` 和 `background-color` 等不同属性不会相互覆盖。可以将所有 `<div>` 的 `color` 设置为红色而不影响 `background-color`。类似地，**不同的 React Context 不会相互覆盖。** 每一个使用 `createContext()` 创建的 Context 都与其他 Context 完全独立，并将使用和提供*这个特定* Context 的组件关联起来。一个组件可以同时使用或提供许多不同的 Context，不会出现问题。

## 使用 Context 之前 {#before-you-use-context}

Context 非常诱人！但这也意味着它很容易被过度使用。**仅仅因为需要将某个 prop 向下传递多个层级，并不意味着你应该将该信息放到 Context 中。**

在使用 Context 之前，应当考虑以下几种替代做法：

1. **先从[传递 props](/zh-doc-react/learn/passing-props-to-a-component/)开始。** 如果组件不简单，通过十几个组件向下传递十几个 props 并不罕见。虽然过程可能有些繁琐，但这样会非常明确地显示哪些组件使用哪些数据！维护代码的人会感谢你使用 props 明确表达数据流。
2. **提取组件，并[将 JSX 作为 `children` 传入](/zh-doc-react/learn/passing-props-to-a-component/#passing-jsx-as-children)。** 如果将某些数据穿过很多层并不使用它的中间组件（仅仅继续向下传递），通常意味着沿途忘了提取某些组件。例如，你可能会向并不直接使用数据的视觉组件传递 `posts` 等数据 props，比如 `<Layout posts={posts} />`。可以改为让 `Layout` 接收 `children` prop，并渲染 `<Layout><Posts posts={posts} /></Layout>`。这样可以减少指定数据的组件与需要数据的组件之间的层级。

如果这两种方法都不太适合，再考虑 Context。

## Context 的使用场景 {#use-cases-for-context}

- **主题：** 如果应用允许用户修改其外观（如切换暗色模式），可以在应用的顶层设置 Context provider，然后在需要调整视觉外观的组件中使用 Context。
- **当前账户：** 许多组件可能需要了解当前已登录用户。将它放进 Context 可以让组件树中任意位置都便于读取。有些应用还允许用户同时操作多个账户（例如以不同用户身份留言）。这类情况下，可以方便地为 UI 的某部分包裹一个嵌套的 provider，提供不同的当前账户值。
- **路由：** 大多数路由解决方案在内部使用 Context 保存当前路由。这就是每个链接如何「知道」自己是否为激活状态。如果自行构建路由器，也可以考虑采用这种方式。
- **管理状态：** 随着应用规模增长，你可能最终在应用的较高层级拥有很多状态。下方许多相距较远的组件都可能需要更改它。通常会[将 reducer 与 Context 结合使用](/zh-doc-react/learn/scaling-up-with-reducer-and-context/)，以管理复杂的状态，并相对轻松地将其传递给远端组件。

Context 不限于静态值。如果下一次渲染传入了不同的值，React 会更新下方读取该值的所有组件！这也是 Context 经常与状态一起使用的原因。

一般来说，如果某个信息被树中不同部分、相距较远的组件所需要，就说明 Context 可能会有帮助。

## 小结

- Context 使组件可以向其下方的整棵树提供某些信息。
- 要传递 Context：
  1. 使用 `export const MyContext = createContext(defaultValue)` 创建并导出它。
  2. 将它传入 `useContext(MyContext)` Hook，以在任意子组件中读取它，无论子组件多深。
  3. 将子组件包裹在 `<MyContext value={...}>` 中，以从父组件提供它。
- Context 可以跨过中间的任意组件传递。
- Context 允许你编写「适应周围环境」的组件。
- 在使用 Context 之前，先尝试传递 props，或者将 JSX 作为 `children` 传入。

## 练习

#### 使用 Context 替换逐层传递 props {#replace-prop-drilling-with-context}

在这个例子中，切换复选框会改变传给每个 `<PlaceImage>` 的 `imageSize` prop。复选框状态由顶层的 `App` 组件持有，而每个 `<PlaceImage>` 都需要知道它。

目前，`App` 将 `imageSize` 传给 `List`，接着传给每个 `Place`，再传给 `PlaceImage`。请移除 `imageSize` prop，改为将它直接从 `App` 组件传给 `PlaceImage`。

可以在 `Context.js` 中声明 Context。


```js src/App.js
import { useState } from 'react';
import { places } from './data.js';
import { getImageUrl } from './utils.js';

export default function App() {
  const [isLarge, setIsLarge] = useState(false);
  const imageSize = isLarge ? 150 : 100;
  return (
    <>
      <label>
        <input
          type="checkbox"
          checked={isLarge}
          onChange={e => {
            setIsLarge(e.target.checked);
          }}
        />
        Use large images
      </label>
      <hr />
      <List imageSize={imageSize} />
    </>
  )
}

function List({ imageSize }) {
  const listItems = places.map(place =>
    <li key={place.id}>
      <Place
        place={place}
        imageSize={imageSize}
      />
    </li>
  );
  return <ul>{listItems}</ul>;
}

function Place({ place, imageSize }) {
  return (
    <>
      <PlaceImage
        place={place}
        imageSize={imageSize}
      />
      <p>
        <b>{place.name}</b>
        {': ' + place.description}
      </p>
    </>
  );
}

function PlaceImage({ place, imageSize }) {
  return (
    <img
      src={getImageUrl(place)}
      alt={place.name}
      width={imageSize}
      height={imageSize}
    />
  );
}
```

```js src/Context.js

```

```js src/data.js
export const places = [{
  id: 0,
  name: 'Bo-Kaap in Cape Town, South Africa',
  description: 'The tradition of choosing bright colors for houses began in the late 20th century.',
  imageId: 'K9HVAGH'
}, {
  id: 1,
  name: 'Rainbow Village in Taichung, Taiwan',
  description: 'To save the houses from demolition, Huang Yung-Fu, a local resident, painted all 1,200 of them in 1924.',
  imageId: '9EAYZrt'
}, {
  id: 2,
  name: 'Macromural de Pachuca, Mexico',
  description: 'One of the largest murals in the world covering homes in a hillside neighborhood.',
  imageId: 'DgXHVwu'
}, {
  id: 3,
  name: 'Selarón Staircase in Rio de Janeiro, Brazil',
  description: 'This landmark was created by Jorge Selarón, a Chilean-born artist, as a "tribute to the Brazilian people."',
  imageId: 'aeO3rpI'
}, {
  id: 4,
  name: 'Burano, Italy',
  description: 'The houses are painted following a specific color system dating back to 16th century.',
  imageId: 'kxsph5C'
}, {
  id: 5,
  name: 'Chefchaouen, Marocco',
  description: 'There are a few theories on why the houses are painted blue, including that the color repels mosquitos or that it symbolizes sky and heaven.',
  imageId: 'rTqKo46'
}, {
  id: 6,
  name: 'Gamcheon Culture Village in Busan, South Korea',
  description: 'In 2009, the village was converted into a cultural hub by painting the houses and featuring exhibitions and art installations.',
  imageId: 'ZfQOOzf'
}];
```

```js src/utils.js
export function getImageUrl(place) {
  return (
    'https://react.dev/images/docs/scientists/' +
    place.imageId +
    'l.jpg'
  );
}
```

```css
ul { list-style-type: none; padding: 0px 10px; }
li {
  margin-bottom: 10px;
  display: grid;
  grid-template-columns: auto 1fr;
  gap: 20px;
  align-items: center;
}
```

:::info[交互示例]
[前往 React 官方文档运行或编辑示例 ↗](https://react.dev/learn/passing-data-deeply-with-context#replace-prop-drilling-with-context)
:::

::::details[参考答案]

从所有组件中移除 `imageSize` prop。

在 `Context.js` 中创建并导出 `ImageSizeContext`。然后，用 `<ImageSizeContext value={imageSize}>` 包裹 List，将值向下传递，并在 `PlaceImage` 中调用 `useContext(ImageSizeContext)` 读取它：


```js src/App.js
import { useState, useContext } from 'react';
import { places } from './data.js';
import { getImageUrl } from './utils.js';
import { ImageSizeContext } from './Context.js';

export default function App() {
  const [isLarge, setIsLarge] = useState(false);
  const imageSize = isLarge ? 150 : 100;
  return (
    <ImageSizeContext
      value={imageSize}
    >
      <label>
        <input
          type="checkbox"
          checked={isLarge}
          onChange={e => {
            setIsLarge(e.target.checked);
          }}
        />
        Use large images
      </label>
      <hr />
      <List />
    </ImageSizeContext>
  )
}

function List() {
  const listItems = places.map(place =>
    <li key={place.id}>
      <Place place={place} />
    </li>
  );
  return <ul>{listItems}</ul>;
}

function Place({ place }) {
  return (
    <>
      <PlaceImage place={place} />
      <p>
        <b>{place.name}</b>
        {': ' + place.description}
      </p>
    </>
  );
}

function PlaceImage({ place }) {
  const imageSize = useContext(ImageSizeContext);
  return (
    <img
      src={getImageUrl(place)}
      alt={place.name}
      width={imageSize}
      height={imageSize}
    />
  );
}
```

```js src/Context.js
import { createContext } from 'react';

export const ImageSizeContext = createContext(500);
```

```js src/data.js
export const places = [{
  id: 0,
  name: 'Bo-Kaap in Cape Town, South Africa',
  description: 'The tradition of choosing bright colors for houses began in the late 20th century.',
  imageId: 'K9HVAGH'
}, {
  id: 1,
  name: 'Rainbow Village in Taichung, Taiwan',
  description: 'To save the houses from demolition, Huang Yung-Fu, a local resident, painted all 1,200 of them in 1924.',
  imageId: '9EAYZrt'
}, {
  id: 2,
  name: 'Macromural de Pachuca, Mexico',
  description: 'One of the largest murals in the world covering homes in a hillside neighborhood.',
  imageId: 'DgXHVwu'
}, {
  id: 3,
  name: 'Selarón Staircase in Rio de Janeiro, Brazil',
  description: 'This landmark was created by Jorge Selarón, a Chilean-born artist, as a "tribute to the Brazilian people".',
  imageId: 'aeO3rpI'
}, {
  id: 4,
  name: 'Burano, Italy',
  description: 'The houses are painted following a specific color system dating back to 16th century.',
  imageId: 'kxsph5C'
}, {
  id: 5,
  name: 'Chefchaouen, Marocco',
  description: 'There are a few theories on why the houses are painted blue, including that the color repels mosquitos or that it symbolizes sky and heaven.',
  imageId: 'rTqKo46'
}, {
  id: 6,
  name: 'Gamcheon Culture Village in Busan, South Korea',
  description: 'In 2009, the village was converted into a cultural hub by painting the houses and featuring exhibitions and art installations.',
  imageId: 'ZfQOOzf'
}];
```

```js src/utils.js
export function getImageUrl(place) {
  return (
    'https://react.dev/images/docs/scientists/' +
    place.imageId +
    'l.jpg'
  );
}
```

```css
ul { list-style-type: none; padding: 0px 10px; }
li {
  margin-bottom: 10px;
  display: grid;
  grid-template-columns: auto 1fr;
  gap: 20px;
  align-items: center;
}
```

:::info[交互示例]
[前往 React 官方文档运行或编辑示例 ↗](https://react.dev/learn/passing-data-deeply-with-context#replace-prop-drilling-with-context)
:::

注意，中间组件现在无须再传递 `imageSize`。

::::
