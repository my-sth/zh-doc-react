---
title: "memo"
slug: "reference/react/memo"
original: "https://react.dev/reference/react/memo"
sourceHash: "5f1fbd385f1b95115d7f1ffff234e1e139ac73c94e9bb057c83d68a88ee82f95"
---

<span id="memo-api"></span>

`memo` 允许在组件的 props 未变化时跳过重新渲染。

```
const MemoizedComponent = memo(SomeComponent, arePropsEqual?)
```

:::info[注意]
[React Compiler](/zh-doc-react/learn/react-compiler/) 自动为所有组件应用等效于 `memo` 的优化，从而减少手动记忆化的需求。你可以使用编译器自动完成组件记忆化。
:::

---

## API 参考 {#reference}

### `memo(Component, arePropsEqual?)` {#memo}

用 `memo` 包裹组件，获得该组件的*记忆化*（memoized）版本。只要 props 没有变化，当父组件重新渲染时，这个记忆化版本通常就不会重新渲染。但 React 仍然可能重新渲染它：记忆化是一种性能优化，而不是保证。

```js
import { memo } from 'react';

const SomeComponent = memo(function SomeComponent(props) {
  // ...
});
```

[参见下方的更多示例。](#usage)

#### 参数 {#parameters}

- `Component`：要进行记忆化的组件。`memo` 不会修改这个组件，而是返回一个新的记忆化组件。它接受任意有效的 React 组件，包括函数组件和 [`forwardRef`](/zh-doc-react/reference/react/forwardRef/) 组件。
- **可选** `arePropsEqual`：一个接收两个参数的函数：组件之前的 props 与新的 props。如果旧 props 与新 props 相等，即组件在新的 props 下会渲染出相同的结果并表现出相同的行为，就应返回 `true`；否则应返回 `false`。通常无需指定此函数。默认情况下，React 使用 [`Object.is`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/is) 比较每个 prop。

#### 返回值 {#returns}

`memo` 返回新的 React 组件。它的行为与提供给 `memo` 的组件相同，只是在父组件重新渲染时，除非自身 props 发生变化，否则 React 不一定会重新渲染它。

---

## 用法 {#usage}

### 当 props 未改变时跳过重新渲染 {#skipping-re-rendering-when-props-are-unchanged}

React 通常在父组件每次重新渲染时都会重新渲染其子组件。利用 `memo`，可以创建这样一个组件：只要新的 props 和旧的 props 相同，React 就不会在父组件重新渲染时重新渲染它。这样的组件称为*记忆化的*组件。

要对组件进行记忆化，请用 `memo` 包裹组件，并使用其返回的值替换原组件：

```js
const Greeting = memo(function Greeting({ name }) {
  return <h1>Hello, {name}!</h1>;
});

export default Greeting;
```

React 组件应始终具有[纯净的渲染逻辑](/zh-doc-react/learn/keeping-components-pure/)。这意味着如果 props、state 和 context 均未变化，它就必须返回相同的结果。使用 `memo` 表明你在告知 React：你的组件满足这一要求，因此只要 props 未改变，React 就无需重新渲染它。即使使用 `memo`，如果组件自身的 state 或它使用的 context 发生变化，组件仍会重新渲染。

在下面的示例中，注意 `name` 每次改变时 `Greeting` 组件都会重新渲染（因为它是该组件的一个 prop），但 `address` 改变时则不会（因为它没有作为 prop 传给 `Greeting`）：

```js
import { memo, useState } from 'react';

export default function MyApp() {
  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  return (
    <>
      <label>
        Name{': '}
        <input value={name} onChange={e => setName(e.target.value)} />
      </label>
      <label>
        Address{': '}
        <input value={address} onChange={e => setAddress(e.target.value)} />
      </label>
      <Greeting name={name} />
    </>
  );
}

const Greeting = memo(function Greeting({ name }) {
  console.log("Greeting was rendered at", new Date().toLocaleTimeString());
  return <h3>Hello{name && ', '}{name}!</h3>;
});
```

```css
label {
  display: block;
  margin-bottom: 16px;
}
```

:::info[交互示例]
[在官网运行此示例](https://react.dev/reference/react/memo#skipping-re-rendering-when-props-are-unchanged)
:::

:::info[注意]
**只应将 `memo` 用于性能优化。** 如果没有它代码就无法正常工作，请先找到根本问题并修复，再考虑添加 `memo` 提升性能。
:::

:::details[深入探讨：是否应该到处使用 memo？]

#### 是否应该到处使用 memo？ {#should-you-add-memo-everywhere}

如果应用像本站一样，大部分交互都是粗粒度的（例如替换整个页面或一整段内容），通常不需要记忆化。另一方面，如果应用更像绘图编辑器，大部分交互是细粒度的（例如移动图形），就可能发现记忆化非常有用。

只有当组件经常在完全相同的 props 下重新渲染，且其重新渲染逻辑开销较大时，使用 `memo` 优化才有价值。如果组件重新渲染时没有明显的卡顿，`memo` 就没有必要。请牢记，如果传给组件的 props *始终不同*，例如传入在渲染期间定义的对象或普通函数，`memo` 就完全没有用。这就是为什么常常需要将 [`useMemo`](/zh-doc-react/reference/react/useMemo/#skipping-re-rendering-of-components) 与 [`useCallback`](/zh-doc-react/reference/react/useCallback/#skipping-re-rendering-of-components) 搭配 `memo` 使用。

在其他情况下，用 `memo` 包裹组件并无益处。不过，此举也不会有什么明显的坏处，因此有些团队选择不逐个分析情况，而是尽可能记忆化。这种做法的缺点在于降低代码可读性。而且并非所有记忆化都有效：只要有一个“始终为新”的值，就足以让整个组件的记忆化失效。

**实际开发中，遵循以下几个原则，可以让许多记忆化变得没有必要：**

1. 当一个组件在视觉上包裹其他组件时，让它[接收 JSX 作为 children](/zh-doc-react/learn/passing-props-to-a-component/#passing-jsx-as-children)。这样，当包裹组件更新自身 state 时，React 就知道其 children 无需重新渲染。
2. 优先使用局部 state，不要将 [state 提升](/zh-doc-react/learn/sharing-state-between-components/)到不必要的高度。例如，不要将表单状态、某个项目是否被悬停等短暂状态放在组件树顶层或全局状态库中。
3. 保持[渲染逻辑纯净](/zh-doc-react/learn/keeping-components-pure/)。如果重新渲染组件会引起问题或造成明显的视觉异常，那是组件中的 bug！请修复 bug，而不是添加记忆化。
4. 避免[不必要的、更新 state 的 Effect](/zh-doc-react/learn/you-might-not-need-an-effect/)。React 应用的大多数性能问题都由 Effect 引发的一连串更新造成，这些更新会导致组件反复渲染。
5. 尽量[移除 Effect 中不必要的依赖项](/zh-doc-react/learn/removing-effect-dependencies/)。例如，与其使用记忆化，通常将某个对象或函数移入 Effect 内部或移到组件外部更简单。

如果某个交互仍感觉卡顿，请[使用 React Developer Tools profiler](https://legacy.reactjs.org/blog/2018/09/10/introducing-the-react-profiler.html) 查看哪些组件最能从记忆化中获益，并在需要的地方添加记忆化。这些原则使组件更易于调试和理解，因此无论如何都值得遵循。从长远来看，我们正在研究[自动进行细粒度记忆化](https://www.youtube.com/watch?v=lGEMwh32soc)，以一劳永逸地解决这个问题。
:::

---

### 使用 state 更新记忆化组件 {#updating-a-memoized-component-using-state}

即使组件已被记忆化，它在自身 state 变化时仍会重新渲染。记忆化只涉及父组件传给它的 props。

```js
import { memo, useState } from 'react';

export default function MyApp() {
  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  return (
    <>
      <label>
        Name{': '}
        <input value={name} onChange={e => setName(e.target.value)} />
      </label>
      <label>
        Address{': '}
        <input value={address} onChange={e => setAddress(e.target.value)} />
      </label>
      <Greeting name={name} />
    </>
  );
}

const Greeting = memo(function Greeting({ name }) {
  console.log('Greeting was rendered at', new Date().toLocaleTimeString());
  const [greeting, setGreeting] = useState('Hello');
  return (
    <>
      <h3>{greeting}{name && ', '}{name}!</h3>
      <GreetingSelector value={greeting} onChange={setGreeting} />
    </>
  );
});

function GreetingSelector({ value, onChange }) {
  return (
    <>
      <label>
        <input
          type="radio"
          checked={value === 'Hello'}
          onChange={e => onChange('Hello')}
        />
        Regular greeting
      </label>
      <label>
        <input
          type="radio"
          checked={value === 'Hello and welcome'}
          onChange={e => onChange('Hello and welcome')}
        />
        Enthusiastic greeting
      </label>
    </>
  );
}
```

```css
label {
  display: block;
  margin-bottom: 16px;
}
```

:::info[交互示例]
[在官网运行此示例](https://react.dev/reference/react/memo#updating-a-memoized-component-using-state)
:::

如果将一个 state 变量设为当前值，即使没有 `memo`，React 也会跳过组件的重新渲染。你仍可能看到组件函数被额外调用一次，但结果会被丢弃。

---

### 使用 context 更新记忆化组件 {#updating-a-memoized-component-using-a-context}

即使组件已被记忆化，当它使用的 context 发生改变时，仍会重新渲染。记忆化只涉及父组件传给它的 props。

```js
import { createContext, memo, useContext, useState } from 'react';

const ThemeContext = createContext(null);

export default function MyApp() {
  const [theme, setTheme] = useState('dark');

  function handleClick() {
    setTheme(theme === 'dark' ? 'light' : 'dark');
  }

  return (
    <ThemeContext value={theme}>
      <button onClick={handleClick}>
        Switch theme
      </button>
      <Greeting name="Taylor" />
    </ThemeContext>
  );
}

const Greeting = memo(function Greeting({ name }) {
  console.log("Greeting was rendered at", new Date().toLocaleTimeString());
  const theme = useContext(ThemeContext);
  return (
    <h3 className={theme}>Hello, {name}!</h3>
  );
});
```

```css
label {
  display: block;
  margin-bottom: 16px;
}

.light {
  color: black;
  background-color: white;
}

.dark {
  color: white;
  background-color: black;
}
```

:::info[交互示例]
[在官网运行此示例](https://react.dev/reference/react/memo#updating-a-memoized-component-using-a-context)
:::

要让组件仅在某个 context 的*一部分*发生变化时重新渲染，请将组件分成两个。在外层组件中从 context 读取所需的信息，并将其作为 prop 传给记忆化的子组件。

---

### 尽可能减少 props 的变化 {#minimizing-props-changes}

使用 `memo` 时，每当任意 prop 与之前的值不*浅相等*时，组件都会重新渲染。也就是说，React 使用 [`Object.is`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/is) 比较组件中的每个 prop 与它之前的值。请注意，`Object.is(3, 3)` 为 `true`，但 `Object.is({}, {})` 为 `false`。

要充分发挥 `memo` 的作用，请尽可能减少 props 的变化次数。例如，如果 prop 是一个对象，可使用 [`useMemo`](/zh-doc-react/reference/react/useMemo/) 防止父组件每次都重新创建该对象：

```js {5-8}
function Page() {
  const [name, setName] = useState('Taylor');
  const [age, setAge] = useState(42);

  const person = useMemo(
    () => ({ name, age }),
    [name, age]
  );

  return <Profile person={person} />;
}

const Profile = memo(function Profile({ person }) {
  // ...
});
```

减少 props 变化的一种更好的方式，是确保组件在其 props 中接收最少的必要信息。例如，可以接收单独的值，而非整个对象：

```js {4,7}
function Page() {
  const [name, setName] = useState('Taylor');
  const [age, setAge] = useState(42);
  return <Profile name={name} age={age} />;
}

const Profile = memo(function Profile({ name, age }) {
  // ...
});
```

有时甚至可以将单独的值映射为变化频率更低的值。例如，这里的组件接收一个表示某个值是否存在的布尔值，而非该值本身：

```js {3}
function GroupsLanding({ person }) {
  const hasGroups = person.groups !== null;
  return <CallToAction hasGroups={hasGroups} />;
}

const CallToAction = memo(function CallToAction({ hasGroups }) {
  // ...
});
```

需要向记忆化的组件传递函数时，可以在组件外声明它，使其永远不会变化，也可以使用 [`useCallback`](/zh-doc-react/reference/react/useCallback/#skipping-re-rendering-of-components) 在重新渲染之间缓存其定义。

---

### 指定自定义比较函数 {#specifying-a-custom-comparison-function}

在少数情况下，可能无法尽量减少记忆化组件的 props 变化。此时，可以提供一个自定义比较函数，让 React 用它比较旧 props 与新 props，而非使用浅相等比较。将此函数作为 `memo` 的第二个参数传入。仅当新的 props 会产生与旧 props 相同的渲染结果时，才应返回 `true`；否则返回 `false`。

```js {3}
const Chart = memo(function Chart({ dataPoints }) {
  // ...
}, arePropsEqual);

function arePropsEqual(oldProps, newProps) {
  return (
    oldProps.dataPoints.length === newProps.dataPoints.length &&
    oldProps.dataPoints.every((oldPoint, index) => {
      const newPoint = newProps.dataPoints[index];
      return oldPoint.x === newPoint.x && oldPoint.y === newPoint.y;
    })
  );
}
```

如果这样做，请使用浏览器开发者工具中的 Performance 面板，确保比较函数确实比重新渲染组件更快。结果可能出乎你的意料。

进行性能测量时，请确保 React 在生产模式下运行。

:::warning[陷阱]

如果提供自定义的 `arePropsEqual` 实现，**必须比较每个 prop，包括函数。** 函数通常会[通过闭包捕获](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Closures)父组件的 props 和 state。如果在 `oldProps.onClick !== newProps.onClick` 时返回 `true`，组件的 `onClick` 处理函数会继续“看到”之前某次渲染时的 props 和 state，从而导致令人困惑的 bug。

避免在 `arePropsEqual` 内执行深度相等检查，除非你完全确信正在使用的数据结构具有已知的有限深度。**深度相等检查可能变得极其缓慢**，如果今后有人更改数据结构，甚至可能让应用卡住好几秒。

:::

---

### 使用 React Compiler 时还需要 React.memo 吗？ {#react-compiler-memo}

启用 [React Compiler](/zh-doc-react/learn/react-compiler/) 后，通常不再需要 `React.memo`。编译器会自动为你优化组件的重新渲染。

它的工作原理如下：

**不使用 React Compiler** 时，需要 `React.memo` 防止不必要的重新渲染：

```js
// Parent re-renders every second
function Parent() {
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setSeconds(s => s + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <>
      <h1>Seconds: {seconds}</h1>
      <ExpensiveChild name="John" />
    </>
  );
}

// Without memo, this re-renders every second even though props don't change
const ExpensiveChild = memo(function ExpensiveChild({ name }) {
  console.log('ExpensiveChild rendered');
  return <div>Hello, {name}!</div>;
});
```

**启用 React Compiler** 后，相同的优化会自动发生：

```js
// No memo needed - compiler prevents re-renders automatically
function ExpensiveChild({ name }) {
  console.log('ExpensiveChild rendered');
  return <div>Hello, {name}!</div>;
}
```

下面是 React Compiler 生成代码中的关键部分：

```js {6-12}
function Parent() {
  const $ = _c(7);
  const [seconds, setSeconds] = useState(0);
  // ... other code ...

  let t3;
  if ($[4] === Symbol.for("react.memo_cache_sentinel")) {
    t3 = <ExpensiveChild name="John" />;
    $[4] = t3;
  } else {
    t3 = $[4];
  }
  // ... return statement ...
}
```

请注意高亮的几行：编译器为 `<ExpensiveChild name="John" />` 加上了缓存检查。由于 `name` prop 始终是 `"John"`，该 JSX 只会创建一次，并在每次父组件重新渲染时复用。这与 `React.memo` 所做的完全一样：当子组件的 props 未改变时，阻止其重新渲染。

React Compiler 会自动：

1. 跟踪传给 `ExpensiveChild` 的 `name` prop 没有变化。
2. 复用先前为 `<ExpensiveChild name="John" />` 创建的 JSX。
3. 完全跳过 `ExpensiveChild` 的重新渲染。

这意味着**使用 React Compiler 时，可以安全地从组件中移除 `React.memo`**。编译器自动提供相同的优化，使代码更简洁、更易维护。

:::info[注意]
编译器的优化实际上比 `React.memo` 更全面。它还会记忆化组件中的中间值与开销较大的计算，类似于在整个组件树中结合使用 `React.memo` 和 `useMemo`。
:::

---

## 故障排查 {#troubleshooting}

### prop 是对象、数组或函数时，我的组件会重新渲染 {#my-component-rerenders-when-a-prop-is-an-object-or-array}

React 使用浅相等比较新旧 props，也就是说，会判断每个新的 prop 是否与旧 prop 引用相等。即使对象或数组中的各个元素都相同，如果父组件每次重新渲染时都创建新对象或新数组，React 仍认为它已经改变。类似地，如果在渲染父组件时创建新函数，即使该函数的定义相同，React 仍认为它已改变。要避免此情况，请[简化 props 或在父组件中记忆化 props](#minimizing-props-changes)。
