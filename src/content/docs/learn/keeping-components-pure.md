---
title: "保持组件纯净"
slug: "learn/keeping-components-pure"
original: "https://react.dev/learn/keeping-components-pure"
sourceHash: "b172618b938c4afa2a8e608d2439c1b53d8df43100d94734f9fef9c726ab855b"
---

有些 JavaScript 函数是*纯函数*。纯函数只进行计算，不做其他任何事情。严格地将组件编写成纯函数，可以帮助你避免随着代码库增大而出现的整类令人困惑的缺陷与不可预测的行为。不过，为了获得这些好处，必须遵循一些规则。

:::tip[你将学到]

- 什么是纯净性，它如何帮助避免缺陷
- 如何将变更排除在渲染阶段之外，保持组件纯净
- 如何使用 Strict Mode（严格模式）在组件中发现错误

:::

## 纯净性：将组件视作公式 {#purity-components-as-formulas}

在计算机科学中（尤其是函数式编程领域），[纯函数](https://wikipedia.org/wiki/Pure_function)具有下列特征：

- **只处理自己的事情。** 不改变函数调用前就已存在的任何对象或变量。
- **相同的输入得到相同的输出。** 输入相同时，纯函数应该始终返回相同结果。

你可能已经熟悉一种纯函数：数学公式。

考虑下面这个数学公式：*y* = 2*x*。

如果 *x* = 2，那么 *y* = 4。始终如此。

如果 *x* = 3，那么 *y* = 6。始终如此。

当 *x* = 3 时，*y* 不会根据一天中的具体时间或者股市的情况，偶尔等于 9、−1 或 2.5。

如果 *y* = 2*x* 且 *x* = 3，*y* 就*始终*等于 6。

如果将公式改写成 JavaScript 函数，会是这样：

```js
function double(number) {
  return 2 * number;
}
```

在上述例子中，`double` 就是一个**纯函数**。如果传入 `3`，它就会返回 `6`。始终如此。

React 正是围绕这个概念设计的。**React 假设你编写的每个组件都是纯函数。** 这意味着 React 组件在输入相同时，必须始终返回相同的 JSX：

```js src/App.js
function Recipe({ drinkers }) {
  return (
    <ol>
      <li>Boil {drinkers} cups of water.</li>
      <li>Add {drinkers} spoons of tea and {0.5 * drinkers} spoons of spice.</li>
      <li>Add {0.5 * drinkers} cups of milk to boil and sugar to taste.</li>
    </ol>
  );
}

export default function App() {
  return (
    <section>
      <h1>Spiced Chai Recipe</h1>
      <h2>For two</h2>
      <Recipe drinkers={2} />
      <h2>For a gathering</h2>
      <Recipe drinkers={4} />
    </section>
  );
}
```

:::info[交互示例]
[在 React 官方文档运行或编辑此示例 ↗](https://react.dev/learn/keeping-components-pure#purity-components-as-formulas)
:::

当向 `Recipe` 传入 `drinkers={2}` 时，它会返回包含 `2 cups of water` 的 JSX。始终如此。

如果传入 `drinkers={4}`，它就会返回包含 `4 cups of water` 的 JSX。始终如此。

就像数学公式一样。

可以将组件想象成食谱：只要按照食谱做，而且不在烹饪过程中加入其他食材，每次都能得到相同的菜肴。这道「菜」就是组件提供给 React 进行[渲染](/zh-doc-react/learn/render-and-commit/)的 JSX。

![适用于 x 人的茶饮配方：x 杯水、x 勺茶叶、0.5x 勺香料和 0.5x 杯牛奶](https://react.dev/images/docs/illustrations/i_puritea-recipe.png)

## 副作用：意料（之外）的后果 {#side-effects-unintended-consequences}

React 的渲染过程必须始终保持纯净。组件应该只*返回*它们的 JSX，而不应*改变*任何在渲染前已经存在的对象或变量，否则组件就不再纯净了！

下面的组件违反了这条规则：

```js {expectedErrors: {'react-compiler': [5]}}
let guest = 0;

function Cup() {
  // Bad: changing a preexisting variable!
  guest = guest + 1;
  return <h2>Tea cup for guest #{guest}</h2>;
}

export default function TeaSet() {
  return (
    <>
      <Cup />
      <Cup />
      <Cup />
    </>
  );
}
```

:::info[交互示例]
[在 React 官方文档运行或编辑此示例 ↗](https://react.dev/learn/keeping-components-pure#side-effects-unintended-consequences)
:::

这个组件会读取并写入在组件外部声明的 `guest` 变量。这意味着**多次调用这个组件将产生不同的 JSX！** 不仅如此，如果*其他*组件读取 `guest`，它们也会产生不同的 JSX，取决于它们被渲染的时机。这是不可以预测的。

再回到我们的公式 *y* = 2*x*，现在即使 *x* = 2，也无法信任 *y* = 4。测试可能失败，用户会感到困惑，甚至飞机都可能从天上掉下来——你可以看出，这会导致多么令人费解的缺陷！

可以通过[将 `guest` 作为 prop 传入](/zh-doc-react/learn/passing-props-to-a-component/)来修复该组件：

```js
function Cup({ guest }) {
  return <h2>Tea cup for guest #{guest}</h2>;
}

export default function TeaSet() {
  return (
    <>
      <Cup guest={1} />
      <Cup guest={2} />
      <Cup guest={3} />
    </>
  );
}
```

:::info[交互示例]
[在 React 官方文档运行或编辑此示例 ↗](https://react.dev/learn/keeping-components-pure#side-effects-unintended-consequences)
:::

现在组件是纯净的，因为它返回的 JSX 只依赖于 `guest` prop。

一般而言，不应期望组件按照某个特定顺序渲染。计算 *y* = 2*x* 是在计算 *y* = 5*x* 之前还是之后，结果并无区别：两个公式各自独立地求解。同样，每个组件都应当「独立思考」，而不应在渲染期间试图与其他组件协调或依赖其他组件。渲染就像学校考试：每个组件都要独立计算自己的 JSX！

#### 使用 StrictMode 检测非纯计算 {#detecting-impure-calculations-with-strict-mode}

虽然你可能还没全部用过，但在 React 中有三种可以在渲染期间读取的输入：[props](/zh-doc-react/learn/passing-props-to-a-component/)、[状态（state）](/zh-doc-react/learn/state-a-components-memory/)和 [context](/zh-doc-react/learn/passing-data-deeply-with-context/)。应该始终将这些输入视为只读。

想应对用户输入并*改变*某些内容时，应当[设置状态](/zh-doc-react/learn/state-a-components-memory/)，而不是写入某个变量。绝不能在组件渲染期间改变事先存在的变量或对象。

React 提供「Strict Mode」（严格模式），在开发期间会调用每个组件的函数两次。**通过两次调用组件函数，Strict Mode 能帮助发现违反这些规则的组件。**

注意，最初的示例展示的是「Guest #2」「Guest #4」和「Guest #6」，而不是「Guest #1」「Guest #2」和「Guest #3」。原来的函数是不纯的，所以调用两次就出错了。但修复后的纯函数版本，即使每次都被调用两次也能正常工作。**纯函数只进行计算，调用两次不会改变任何东西**——就像调用两次 `double(2)` 不会改变返回值，求解两次 *y* = 2*x* 也不会改变 *y*。相同输入，相同输出。始终如此。

Strict Mode 在生产环境中不起作用，因此不会减慢用户使用时的应用。要启用 Strict Mode，可以将根组件包在 `<React.StrictMode>` 中。有些框架默认就会这样做。

### 局部修改：组件的小秘密 {#local-mutation-your-components-little-secret}

在上述示例中，问题在于组件在渲染期间改变了一个*事先存在的*变量。这常被称为**「mutation」（可变修改）**，听起来似乎有些吓人。纯函数不会修改函数作用域之外的变量，也不会修改调用前创建的对象，那样会失去纯净性！

不过，**改变在渲染期间*刚刚*创建的变量和对象是完全没问题的。** 下面的示例创建了一个 `[]` 数组，赋值给 `cups` 变量，再向它 `push` 十二个杯子：

```js
function Cup({ guest }) {
  return <h2>Tea cup for guest #{guest}</h2>;
}

export default function TeaGathering() {
  const cups = [];
  for (let i = 1; i <= 12; i++) {
    cups.push(<Cup key={i} guest={i} />);
  }
  return cups;
}
```

:::info[交互示例]
[在 React 官方文档运行或编辑此示例 ↗](https://react.dev/learn/keeping-components-pure#local-mutation-your-components-little-secret)
:::

如果 `cups` 变量或 `[]` 数组是在 `TeaGathering` 函数之外创建的，那就是个大问题！你将向数组追加元素，从而修改一个*事先存在的*对象。

但这里没有问题，因为是在*同一次渲染期间*，在 `TeaGathering` 内部创建的。`TeaGathering` 外部没有任何代码得知发生了什么。这叫做**「local mutation」（局部修改）**，就像组件的小秘密。

## 哪些地方*可以*产生副作用 {#where-you-_can_-cause-side-effects}

虽然函数式编程十分依赖纯净性，但在某个时刻、某个地方，*总有东西*需要变化。这正是编程的意义之一！更新屏幕、启动动画、改变数据这些变化，称为**副作用**（side effects）。它们属于「额外」发生的事情，而非发生在渲染期间。

在 React 中，**副作用通常应放在[事件处理函数](/zh-doc-react/learn/responding-to-events/)中。** 事件处理函数是 React 在你执行某些操作（例如点击按钮）时运行的函数。虽然事件处理函数定义于组件*内部*，但不会在渲染*期间*运行！**因此事件处理函数不必是纯函数。**

如果你已经穷尽了其他选择，却找不到适合放置这个副作用的事件处理函数，那么仍可在组件中调用 [`useEffect`](/zh-doc-react/reference/react/useEffect/)，将它与返回的 JSX 关联起来。这会告诉 React 稍后执行它，即在渲染完成后、允许产生副作用时执行。**不过，应当将这种方法作为最后的手段。**

尽可能尝试仅通过渲染表达逻辑。你会惊讶于这种方式能够做到多么复杂的事情！

#### 为什么 React 在乎纯净性？ {#why-does-react-care-about-purity}

编写纯函数需要一定的习惯和约束，但也由此开启了美妙的可能性：

- 组件可以运行在不同环境中，例如服务器！由于相同输入会得到相同结果，一个组件可以服务多个用户的请求。
- 对于输入未发生变化的组件，可以通过[跳过渲染](/zh-doc-react/reference/react/memo/)提升性能。这是安全的，因为纯函数始终返回相同结果，因此可以安全缓存。
- 如果在渲染深层组件树时某些数据发生变化，React 可以重新开始渲染，无需浪费时间完成已经过时的渲染。纯净性让它能随时安全地停止计算。

React 正在构建的每项新特性都会受益于纯净性。从获取数据到动画再到性能，保持组件纯净能够释放 React 编程范式的力量。

:::tip[小结]

- 组件必须是纯净的，即：

  - **只处理自己的事情。** 不应改变任何在渲染之前就存在的对象或变量。
  - **相同输入，相同输出。** 在给定相同输入时，组件应始终返回相同 JSX。

- 渲染可能随时发生，因此组件不应依赖彼此的渲染顺序。
- 不应修改组件用于渲染的任何输入，包括 props、state 和 context。要更新屏幕，应当[「设置」状态](/zh-doc-react/learn/state-a-components-memory/)，而非修改事先存在的对象。
- 尽量在返回的 JSX 中表达组件逻辑。当需要「改变事物」时，通常应在事件处理函数中执行。最后才考虑使用 `useEffect`。
- 编写纯函数需要一些练习，但它能释放 React 编程范式的力量。

:::

## 动手练习

#### 修复出错的时钟 {#fix-a-broken-clock}

这个组件尝试将 `<h1>` 的 CSS 类设置为 `"night"`（从午夜到早上六点），其余时间设为 `"day"`。但它无法正常工作。你能修复组件吗？

你可以通过临时修改电脑时区来验证解答是否有效：当当前时间处于午夜到早上六点之间，时钟的颜色应该反转！

:::details[提示]

渲染是*计算*，不应该尝试「执行」某种操作。可以用不同的方式表达相同含义吗？

:::

```js src/Clock.js active
export default function Clock({ time }) {
  const hours = time.getHours();
  if (hours >= 0 && hours <= 6) {
    document.getElementById('time').className = 'night';
  } else {
    document.getElementById('time').className = 'day';
  }
  return (
    <h1 id="time">
      {time.toLocaleTimeString()}
    </h1>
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
    <Clock time={time} />
  );
}
```

```css
body > * {
  width: 100%;
  height: 100%;
}
.day {
  background: #fff;
  color: #222;
}
.night {
  background: #222;
  color: #fff;
}
```

:::info[交互示例]
[在 React 官方文档运行或编辑此示例 ↗](https://react.dev/learn/keeping-components-pure#fix-a-broken-clock)
:::

::::details[解答]

可以通过计算 `className`，并将其包含在渲染输出中来修复组件：

```js src/Clock.js active
export default function Clock({ time }) {
  const hours = time.getHours();
  let className;
  if (hours >= 0 && hours <= 6) {
    className = 'night';
  } else {
    className = 'day';
  }
  return (
    <h1 className={className}>
      {time.toLocaleTimeString()}
    </h1>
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
    <Clock time={time} />
  );
}
```

```css
body > * {
  width: 100%;
  height: 100%;
}
.day {
  background: #fff;
  color: #222;
}
.night {
  background: #222;
  color: #fff;
}
```

:::info[交互示例]
[在 React 官方文档运行或编辑此示例 ↗](https://react.dev/learn/keeping-components-pure#fix-a-broken-clock)
:::

这个例子中，副作用（修改 DOM）根本不需要，只需要返回 JSX。

::::

#### 修复出错的个人资料 {#fix-a-broken-profile}

两个 `Profile` 组件使用不同的数据并排渲染。在原文中对第一个个人资料点击「Collapse」（折叠），然后再点击「Expand」（展开）。你将注意到两个个人资料现在展示的是同一个人。这是一个缺陷。

找出缺陷的原因并修复。

:::details[提示]

错误的代码在 `Profile.js` 中。请从头到尾完整阅读它！

:::

```js {expectedErrors: {'react-compiler': [7]}} src/Profile.js
import Panel from './Panel.js';
import { getImageUrl } from './utils.js';

let currentPerson;

export default function Profile({ person }) {
  currentPerson = person;
  return (
    <Panel>
      <Header />
      <Avatar />
    </Panel>
  )
}

function Header() {
  return <h1>{currentPerson.name}</h1>;
}

function Avatar() {
  return (
    <img
      className="avatar"
      src={getImageUrl(currentPerson)}
      alt={currentPerson.name}
      width={50}
      height={50}
    />
  );
}
```

```js src/Panel.js hidden
import { useState } from 'react';

export default function Panel({ children }) {
  const [open, setOpen] = useState(true);
  return (
    <section className="panel">
      <button onClick={() => setOpen(!open)}>
        {open ? 'Collapse' : 'Expand'}
      </button>
      {open && children}
    </section>
  );
}
```

```js src/App.js
import Profile from './Profile.js';

export default function App() {
  return (
    <>
      <Profile person={{
        imageId: 'lrWQx8l',
        name: 'Subrahmanyan Chandrasekhar',
      }} />
      <Profile person={{
        imageId: 'MK3eW3A',
        name: 'Creola Katherine Johnson',
      }} />
    </>
  )
}
```

```js src/utils.js hidden
export function getImageUrl(person, size = 's') {
  return (
    'https://react.dev/images/docs/scientists/' +
    person.imageId +
    size +
    '.jpg'
  );
}
```

```css
.avatar { margin: 5px; border-radius: 50%; }
.panel {
  border: 1px solid #aaa;
  border-radius: 6px;
  margin-top: 20px;
  padding: 10px;
  width: 200px;
}
h1 { margin: 5px; font-size: 18px; }
```

:::info[交互示例]
[在 React 官方文档运行或编辑此示例 ↗](https://react.dev/learn/keeping-components-pure#fix-a-broken-profile)
:::

::::details[解答]

问题是 `Profile` 组件写入了一个事先存在的 `currentPerson` 变量，而 `Header` 和 `Avatar` 组件从中读取数据。这样使得*三个组件都*不纯净，难以预测。

要修复缺陷，请移除 `currentPerson` 变量。改为通过 props 将所有信息从 `Profile` 传入 `Header` 和 `Avatar`。你需要给两个组件都添加 `person` prop，并一直向下传递。

```js src/Profile.js active
import Panel from './Panel.js';
import { getImageUrl } from './utils.js';

export default function Profile({ person }) {
  return (
    <Panel>
      <Header person={person} />
      <Avatar person={person} />
    </Panel>
  )
}

function Header({ person }) {
  return <h1>{person.name}</h1>;
}

function Avatar({ person }) {
  return (
    <img
      className="avatar"
      src={getImageUrl(person)}
      alt={person.name}
      width={50}
      height={50}
    />
  );
}
```

```js src/Panel.js hidden
import { useState } from 'react';

export default function Panel({ children }) {
  const [open, setOpen] = useState(true);
  return (
    <section className="panel">
      <button onClick={() => setOpen(!open)}>
        {open ? 'Collapse' : 'Expand'}
      </button>
      {open && children}
    </section>
  );
}
```

```js src/App.js
import Profile from './Profile.js';

export default function App() {
  return (
    <>
      <Profile person={{
        imageId: 'lrWQx8l',
        name: 'Subrahmanyan Chandrasekhar',
      }} />
      <Profile person={{
        imageId: 'MK3eW3A',
        name: 'Creola Katherine Johnson',
      }} />
    </>
  );
}
```

```js src/utils.js hidden
export function getImageUrl(person, size = 's') {
  return (
    'https://react.dev/images/docs/scientists/' +
    person.imageId +
    size +
    '.jpg'
  );
}
```

```css
.avatar { margin: 5px; border-radius: 50%; }
.panel {
  border: 1px solid #aaa;
  border-radius: 6px;
  margin-top: 20px;
  padding: 10px;
  width: 200px;
}
h1 { margin: 5px; font-size: 18px; }
```

:::info[交互示例]
[在 React 官方文档运行或编辑此示例 ↗](https://react.dev/learn/keeping-components-pure#fix-a-broken-profile)
:::

记住，React 不保证组件函数按照任何特定顺序执行。因此不能通过设置变量在组件之间通信，所有通信都必须通过 props 实现。

::::

#### 修复出错的动态故事列表 {#fix-a-broken-story-tray}

你公司的 CEO 要求你给在线时钟应用添加「stories」（动态故事）功能，而且你无法拒绝。你编写了一个 `StoryTray` 组件，它接收故事列表 `stories`，并在列表末尾展示一个「Create Story」（创建动态故事）占位项。

你是通过向作为 prop 接收的 `stories` 数组末尾追加另一个虚拟故事来实现占位项的。但出于某种原因，「Create Story」出现了不止一次。请修复此问题。

```js src/StoryTray.js active
export default function StoryTray({ stories }) {
  stories.push({
    id: 'create',
    label: 'Create Story'
  });

  return (
    <ul>
      {stories.map(story => (
        <li key={story.id}>
          {story.label}
        </li>
      ))}
    </ul>
  );
}
```

```js {expectedErrors: {'react-compiler': [16]}} src/App.js hidden
import { useState, useEffect } from 'react';
import StoryTray from './StoryTray.js';

const initialStories = [
  {id: 0, label: "Ankit's Story" },
  {id: 1, label: "Taylor's Story" },
];

export default function App() {
  const [stories, setStories] = useState([...initialStories])
  const time = useTime();

  // HACK: Prevent the memory from growing forever while you read docs.
  // We're breaking our own rules here.
  if (stories.length > 100) {
    stories.length = 100;
  }

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        textAlign: 'center',
      }}
    >
      <h2>It is {time.toLocaleTimeString()} now.</h2>
      <StoryTray stories={stories} />
    </div>
  );
}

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
```

```css
ul {
  margin: 0;
  list-style-type: none;
}

li {
  border: 1px solid #aaa;
  border-radius: 6px;
  float: left;
  margin: 5px;
  margin-bottom: 20px;
  padding: 5px;
  width: 70px;
  height: 100px;
}
```

```js sandbox.config.json hidden
{
  "hardReloadOnChange": true
}
```

:::info[交互示例]
[在 React 官方文档运行或编辑此示例 ↗](https://react.dev/learn/keeping-components-pure#fix-a-broken-story-tray)
:::

::::details[解答]

注意，每次时钟更新时，「Create Story」都会被添加*两次*。这提示我们在渲染期间发生了可变修改——Strict Mode 会调用组件两次，以让这类问题更加明显。

`StoryTray` 函数不纯净。对接收到的 `stories` 数组（一个 prop！）调用 `push`，就是在修改一个在 `StoryTray` 开始渲染*之前*就已创建的对象。这使它容易出错，而且非常难以预测。

最简单的修复方式是完全不碰数组，单独渲染「Create Story」：

```js src/StoryTray.js active
export default function StoryTray({ stories }) {
  return (
    <ul>
      {stories.map(story => (
        <li key={story.id}>
          {story.label}
        </li>
      ))}
      <li>Create Story</li>
    </ul>
  );
}
```

```js {expectedErrors: {'react-compiler': [16]}} src/App.js hidden
import { useState, useEffect } from 'react';
import StoryTray from './StoryTray.js';

const initialStories = [
  {id: 0, label: "Ankit's Story" },
  {id: 1, label: "Taylor's Story" },
];

export default function App() {
  const [stories, setStories] = useState([...initialStories])
  const time = useTime();

  // HACK: Prevent the memory from growing forever while you read docs.
  // We're breaking our own rules here.
  if (stories.length > 100) {
    stories.length = 100;
  }

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        textAlign: 'center',
      }}
    >
      <h2>It is {time.toLocaleTimeString()} now.</h2>
      <StoryTray stories={stories} />
    </div>
  );
}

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
```

```css
ul {
  margin: 0;
  list-style-type: none;
}

li {
  border: 1px solid #aaa;
  border-radius: 6px;
  float: left;
  margin: 5px;
  margin-bottom: 20px;
  padding: 5px;
  width: 70px;
  height: 100px;
}
```

:::info[交互示例]
[在 React 官方文档运行或编辑此示例 ↗](https://react.dev/learn/keeping-components-pure#fix-a-broken-story-tray)
:::

也可以先（通过复制现有数组）创建一个*新的*数组，再向它追加元素：

```js src/StoryTray.js active
export default function StoryTray({ stories }) {
  // Copy the array!
  const storiesToDisplay = stories.slice();

  // Does not affect the original array:
  storiesToDisplay.push({
    id: 'create',
    label: 'Create Story'
  });

  return (
    <ul>
      {storiesToDisplay.map(story => (
        <li key={story.id}>
          {story.label}
        </li>
      ))}
    </ul>
  );
}
```

```js {expectedErrors: {'react-compiler': [16]}} src/App.js hidden
import { useState, useEffect } from 'react';
import StoryTray from './StoryTray.js';

const initialStories = [
  {id: 0, label: "Ankit's Story" },
  {id: 1, label: "Taylor's Story" },
];

export default function App() {
  const [stories, setStories] = useState([...initialStories])
  const time = useTime();

  // HACK: Prevent the memory from growing forever while you read docs.
  // We're breaking our own rules here.
  if (stories.length > 100) {
    stories.length = 100;
  }

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        textAlign: 'center',
      }}
    >
      <h2>It is {time.toLocaleTimeString()} now.</h2>
      <StoryTray stories={stories} />
    </div>
  );
}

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
```

```css
ul {
  margin: 0;
  list-style-type: none;
}

li {
  border: 1px solid #aaa;
  border-radius: 6px;
  float: left;
  margin: 5px;
  margin-bottom: 20px;
  padding: 5px;
  width: 70px;
  height: 100px;
}
```

:::info[交互示例]
[在 React 官方文档运行或编辑此示例 ↗](https://react.dev/learn/keeping-components-pure#fix-a-broken-story-tray)
:::

这样能将可变修改限制在局部，保持渲染函数纯净。然而仍要当心：例如，如果尝试改变数组的任何已有元素，就必须复制这些元素。

记住哪些数组操作会修改原数组，哪些不会，这很有用。例如，`push`、`pop`、`reverse` 和 `sort` 会修改原数组，而 `slice`、`filter` 和 `map` 会创建新的数组。

::::
