---
title: "useMemo"
slug: "reference/react/useMemo"
original: "https://react.dev/reference/react/useMemo"
sourceHash: "fcc7d755826cea5b7b08db705c004e32191a78561e9e470d315dc881c478d902"
---

<span id="react-usememo-title"></span>

`useMemo` 是一个 React Hook，用于在多次重新渲染之间缓存计算结果。

```js
const cachedValue = useMemo(calculateValue, dependencies)
```

:::info[说明]
[React Compiler](/zh-doc-react/learn/react-compiler/) 会自动对值和函数进行记忆化（memoization），从而减少手动调用 `useMemo` 的需要。你可以让编译器自动处理记忆化。
:::

## 参考 {#reference}

### `useMemo(calculateValue, dependencies)` {#usememo}

在组件顶层调用 `useMemo`，以便在多次重新渲染之间缓存计算结果：

```js
import { useMemo } from 'react';

function TodoList({ todos, tab }) {
  const visibleTodos = useMemo(
    () => filterTodos(todos, tab),
    [todos, tab]
  );
  // ...
}
```

[查看下方更多示例。](#usage)

#### 参数 {#parameters}

- `calculateValue`：用于计算你希望缓存的值的函数。这个函数应为纯函数，不接受参数，可以返回任意类型的值。React 会在首次渲染时调用该函数。后续渲染时，如果 `dependencies` 自上次渲染以来未发生变化，React 会再次返回同样的值；否则调用 `calculateValue`，返回结果并保存，供之后复用。
- `dependencies`：`calculateValue` 代码中引用的所有响应式值的列表。响应式值包括 props、state，以及直接在组件函数体中声明的所有变量和函数。如果静态检查器已[针对 React 配置](/zh-doc-react/learn/editor-setup/#linting)，它会检查每个响应式值是否都被正确列为依赖项。依赖项列表必须具有固定数量的项，并以内联方式编写为 `[dep1, dep2, dep3]`。React 使用 [`Object.is`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/is) 将各依赖与前一次的值比较。

#### 返回值 {#returns}

首次渲染时，`useMemo` 返回不带参数调用 `calculateValue` 的结果。

后续渲染时，它会返回上次渲染时已经保存的值（如果依赖项未变化），或者再次调用 `calculateValue`，返回该函数的新结果。

#### 注意事项 {#caveats}

- `useMemo` 是 Hook，因此只能在**组件顶层**或自己的 Hook 中调用，不能在循环或条件语句中调用。如有此类需要，请提取一个新组件并将状态移入其中。
- 在 Strict Mode 中，为了[帮助你发现意外的非纯逻辑](#my-calculation-runs-twice-on-every-re-render)，React 会**调用计算函数两次**。此行为仅限开发环境，不影响生产环境。如果计算函数是纯函数（本应如此），这不会影响逻辑。其中一次调用的结果会被忽略。
- **除非有具体原因，否则 React 不会丢弃缓存值。** 例如，在开发期间编辑组件文件时，React 会丢弃缓存。无论开发还是生产环境，如果组件在首次挂载期间发生挂起（suspend），React 都会丢弃缓存。未来 React 可能添加更多能够利用这一行为的功能，例如如果 React 支持内置虚拟列表，丢弃已滚出虚拟化表格视口的条目的缓存就是合理的。如果你只把 `useMemo` 用作性能优化，这不应造成问题。否则，[状态变量](/zh-doc-react/reference/react/useState/#avoiding-recreating-the-initial-state)或 [ref](/zh-doc-react/reference/react/useRef/#avoiding-recreating-the-ref-contents) 可能更合适。

:::info[说明]
这种缓存返回值的方式也称为[记忆化（memoization）](https://en.wikipedia.org/wiki/Memoization)，因此该 Hook 被称为 `useMemo`。
:::

## 用法 {#usage}

### 跳过开销较大的重复计算 {#skipping-expensive-recalculations}

要在多次重新渲染间缓存计算结果，请在组件顶层用 `useMemo` 调用包裹计算：

```js [[3, 4, "visibleTodos"], [1, 4, "() => filterTodos(todos, tab)"], [2, 4, "[todos, tab]"]]
import { useMemo } from 'react';

function TodoList({ todos, tab, theme }) {
  const visibleTodos = useMemo(() => filterTodos(todos, tab), [todos, tab]);
  // ...
}
```

需要向 `useMemo` 传递两个内容：

1. 一个不接受参数的 **① 计算函数**（例如 `() =>`），返回你希望计算的内容。
2. 一份 **② 依赖项列表**，包含组件中在计算内部用到的所有值。

首次渲染时，从 `useMemo` 获取的 **③ 值** 是调用 **① 计算函数** 的结果。

每次后续渲染时，React 将 **② 依赖项** 与上一次渲染传入的依赖项比较。如果没有任何依赖变化（使用 [`Object.is`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/is) 比较），`useMemo` 会返回先前已计算好的值。否则 React 会重新运行计算，并返回新值。

换言之，`useMemo` 会在多次重新渲染间缓存计算结果，直到依赖项发生变化。

**通过示例来了解它什么时候有用。**

默认情况下，每次组件重新渲染时，React 都会重新执行组件的整个函数体。例如，如果这个 `TodoList` 更新自己的 state 或收到父组件的新 props，`filterTodos` 函数会重新执行：

```js {2}
function TodoList({ todos, tab, theme }) {
  const visibleTodos = filterTodos(todos, tab);
  // ...
}
```

通常这不是问题，因为大多数计算都非常快。但是，如果要筛选或转换大型数组，或者进行某种开销较大的计算，当数据没有变化时可能希望跳过重复计算。如果 `todos` 和 `tab` 都与上次渲染相同，那么像前面那样将计算包裹在 `useMemo` 中，就能复用已经计算出来的 `visibleTodos`。

这种缓存方式称为 *[记忆化](https://en.wikipedia.org/wiki/Memoization)*。

:::info[说明]
**只应依赖 `useMemo` 进行性能优化。** 如果不使用它代码就无法正常工作，请先找出并修复根本问题。然后再使用 `useMemo` 优化性能。
:::

#### 如何判断某项计算的开销是否较大？ {#how-to-tell-if-a-calculation-is-expensive}

一般而言，除非创建或遍历数千个对象，否则计算开销可能不大。如果希望更有把握，可以添加控制台日志来测量一段代码的耗时：

```js {1,3}
console.time('filter array');
const visibleTodos = filterTodos(todos, tab);
console.timeEnd('filter array');
```

执行你要测量的交互（例如在输入框中输入）。随后可在控制台看到类似 `filter array: 0.15ms` 的日志。如果日志所记录的总耗时较大（比如 `1ms` 或更长），就可能值得对该计算进行记忆化。可以将计算放入 `useMemo` 中试验，验证该交互的日志总耗时是否降低：

```js
console.time('filter array');
const visibleTodos = useMemo(() => {
  return filterTodos(todos, tab); // Skipped if todos and tab haven't changed
}, [todos, tab]);
console.timeEnd('filter array');
```

`useMemo` 不会让*首次*渲染更快，它只能帮助你在更新时跳过不必要的工作。

请记住，你的机器可能比用户的机器更快，因此建议人为降低运行速度来测试性能。例如 Chrome 提供 [CPU Throttling](https://developer.chrome.com/blog/new-in-devtools-61/#throttling)（CPU 降速）选项。

还要注意，在开发环境中测量性能不会得到最准确的结果。例如开启 [Strict Mode](/zh-doc-react/reference/react/StrictMode/) 时，每个组件会渲染两次而不是一次。为获取最准确的耗时，请使用生产构建，并在与你的用户所使用设备相似的设备上测试。

#### 应该在所有地方都添加 useMemo 吗？ {#should-you-add-usememo-everywhere}

如果应用像本站一样，大多数交互粒度较粗（如替换页面或完整章节），通常不需要进行记忆化。另一方面，如果应用更像绘图编辑器，且大多数交互粒度较细（如移动图形），记忆化可能十分有用。

使用 `useMemo` 优化仅在少数情况下有价值：

- 放入 `useMemo` 的计算明显较慢，且依赖项很少变化。
- 将其作为 prop 传给被 [`memo`](/zh-doc-react/reference/react/memo/) 包裹的组件。你希望在值未变化时跳过重新渲染。记忆化使组件只在依赖项不同时才重新渲染。
- 传递的值随后会被用作某个 Hook 的依赖项。例如另一个 `useMemo` 的计算值依赖它，或者在 [`useEffect`](/zh-doc-react/reference/react/useEffect/) 中依赖它。

在其他情况下用 `useMemo` 包裹计算没有益处，不过也不会造成显著损害。因此有些团队选择不逐一判断，而是尽可能进行记忆化。缺点是代码可读性下降。此外，记忆化并非总能奏效：哪怕仅有一个“总是全新”的值，也足以破坏整个组件的记忆化。

**实际应用中，遵循几条原则即可使大量记忆化变得不必要：**

1. 如果组件在视觉上包裹其他组件，让它[接收 JSX 作为 children](/zh-doc-react/learn/passing-props-to-a-component/#passing-jsx-as-children)。这样，当包装组件更新自己的 state 时，React 知道其子组件不需要重新渲染。
2. 优先使用局部 state，不要把 state [提升](/zh-doc-react/learn/sharing-state-between-components/)到超出必要范围的层级。例如，不要把表单内容、某项是否被悬停等临时状态保存在组件树顶部或全局状态管理库中。
3. 保持[渲染逻辑纯净](/zh-doc-react/learn/keeping-components-pure/)。如果重新渲染组件导致问题或明显的视觉异常，那就是组件自身的 bug！应修复 bug，而非添加记忆化。
4. 避免[不必要的更新 state 的 Effect](/zh-doc-react/learn/you-might-not-need-an-effect/)。React 应用中多数性能问题源自 Effect 引起的链式更新，使组件反复渲染。
5. 尝试[移除 Effect 中不必要的依赖项](/zh-doc-react/learn/removing-effect-dependencies/)。例如，与其进行记忆化，通常更简单的方法是将某个对象或函数移入 Effect，或移到组件外部。
如果某个交互仍感觉卡顿，[使用 React Developer Tools 的 Profiler](https://legacy.reactjs.org/blog/2018/09/10/introducing-the-react-profiler.html) 找出最能从记忆化中受益的组件，并按需添加记忆化。这些原则也使组件更容易调试和理解，因此无论如何都值得遵循。长远来看，我们正在研究[自动进行细粒度记忆化](https://www.youtube.com/watch?v=lGEMwh32soc)，以一劳永逸解决问题。

### useMemo 与直接计算值的区别 {#examples-recalculation}

#### 使用 `useMemo` 跳过重复计算 {#skipping-recalculation-with-usememo}

此示例中，`filterTodos` 实现被**人为减速**，以便观察在渲染过程中调用的某个 JavaScript 函数确实很慢时会发生什么。试着切换标签页和主题。

切换标签页感觉很慢，因为减速后的 `filterTodos` 必须重新执行。这符合预期，因为 `tab` 已变化，整个计算*需要*重新执行。（若好奇为什么它执行两次，可以参见[这里](#my-calculation-runs-twice-on-every-re-render)。）

切换主题。**即使人为减速，得益于 `useMemo`，操作依然很快！** 缓慢的 `filterTodos` 调用被跳过，因为传给 `useMemo` 作为依赖项的 `todos` 和 `tab` 自上次渲染以来均未变化。

:::info[交互示例]
[在 React 官方原文章节中运行、编辑此示例](https://react.dev/reference/react/useMemo#skipping-recalculation-with-usememo)
:::

```js src/App.js
import { useState } from 'react';
import { createTodos } from './utils.js';
import TodoList from './TodoList.js';

const todos = createTodos();

export default function App() {
  const [tab, setTab] = useState('all');
  const [isDark, setIsDark] = useState(false);
  return (
    <>
      <button onClick={() => setTab('all')}>
        All
      </button>
      <button onClick={() => setTab('active')}>
        Active
      </button>
      <button onClick={() => setTab('completed')}>
        Completed
      </button>
      <br />
      <label>
        <input
          type="checkbox"
          checked={isDark}
          onChange={e => setIsDark(e.target.checked)}
        />
        Dark mode
      </label>
      <hr />
      <TodoList
        todos={todos}
        tab={tab}
        theme={isDark ? 'dark' : 'light'}
      />
    </>
  );
}

```

```js src/TodoList.js active
import { useMemo } from 'react';
import { filterTodos } from './utils.js'

export default function TodoList({ todos, theme, tab }) {
  const visibleTodos = useMemo(
    () => filterTodos(todos, tab),
    [todos, tab]
  );
  return (
    <div className={theme}>
      <p><b>Note: <code>filterTodos</code> is artificially slowed down!</b></p>
      <ul>
        {visibleTodos.map(todo => (
          <li key={todo.id}>
            {todo.completed ?
              <s>{todo.text}</s> :
              todo.text
            }
          </li>
        ))}
      </ul>
    </div>
  );
}
```

```js src/utils.js
export function createTodos() {
  const todos = [];
  for (let i = 0; i < 50; i++) {
    todos.push({
      id: i,
      text: "Todo " + (i + 1),
      completed: Math.random() > 0.5
    });
  }
  return todos;
}

export function filterTodos(todos, tab) {
  console.log('[ARTIFICIALLY SLOW] Filtering ' + todos.length + ' todos for "' + tab + '" tab.');
  let startTime = performance.now();
  while (performance.now() - startTime < 500) {
    // Do nothing for 500 ms to emulate extremely slow code
  }

  return todos.filter(todo => {
    if (tab === 'all') {
      return true;
    } else if (tab === 'active') {
      return !todo.completed;
    } else if (tab === 'completed') {
      return todo.completed;
    }
  });
}
```

```css
label {
  display: block;
  margin-top: 10px;
}

.dark {
  background-color: black;
  color: white;
}

.light {
  background-color: white;
  color: black;
}
```

#### 总是重新计算值 {#always-recalculating-a-value}

此示例也**人为减慢**了 `filterTodos` 的实现，便于观察渲染期间调用的 JavaScript 函数确实缓慢时会发生什么。试着切换标签页与主题。

与上个示例不同，现在切换主题也很慢！这是因为**此版本没有 `useMemo` 调用**，所以人为减速的 `filterTodos` 会在每次重新渲染时被调用，哪怕只有 `theme` 变化。

:::info[交互示例]
[在 React 官方原文章节中运行、编辑此示例](https://react.dev/reference/react/useMemo#always-recalculating-a-value)
:::

```js src/App.js
import { useState } from 'react';
import { createTodos } from './utils.js';
import TodoList from './TodoList.js';

const todos = createTodos();

export default function App() {
  const [tab, setTab] = useState('all');
  const [isDark, setIsDark] = useState(false);
  return (
    <>
      <button onClick={() => setTab('all')}>
        All
      </button>
      <button onClick={() => setTab('active')}>
        Active
      </button>
      <button onClick={() => setTab('completed')}>
        Completed
      </button>
      <br />
      <label>
        <input
          type="checkbox"
          checked={isDark}
          onChange={e => setIsDark(e.target.checked)}
        />
        Dark mode
      </label>
      <hr />
      <TodoList
        todos={todos}
        tab={tab}
        theme={isDark ? 'dark' : 'light'}
      />
    </>
  );
}

```

```js src/TodoList.js active
import { filterTodos } from './utils.js'

export default function TodoList({ todos, theme, tab }) {
  const visibleTodos = filterTodos(todos, tab);
  return (
    <div className={theme}>
      <ul>
        <p><b>Note: <code>filterTodos</code> is artificially slowed down!</b></p>
        {visibleTodos.map(todo => (
          <li key={todo.id}>
            {todo.completed ?
              <s>{todo.text}</s> :
              todo.text
            }
          </li>
        ))}
      </ul>
    </div>
  );
}
```

```js src/utils.js
export function createTodos() {
  const todos = [];
  for (let i = 0; i < 50; i++) {
    todos.push({
      id: i,
      text: "Todo " + (i + 1),
      completed: Math.random() > 0.5
    });
  }
  return todos;
}

export function filterTodos(todos, tab) {
  console.log('[ARTIFICIALLY SLOW] Filtering ' + todos.length + ' todos for "' + tab + '" tab.');
  let startTime = performance.now();
  while (performance.now() - startTime < 500) {
    // Do nothing for 500 ms to emulate extremely slow code
  }

  return todos.filter(todo => {
    if (tab === 'all') {
      return true;
    } else if (tab === 'active') {
      return !todo.completed;
    } else if (tab === 'completed') {
      return todo.completed;
    }
  });
}
```

```css
label {
  display: block;
  margin-top: 10px;
}

.dark {
  background-color: black;
  color: white;
}

.light {
  background-color: white;
  color: black;
}
```

不过，下方是**移除了人为减速**的相同代码。你是否能感觉到没有使用 `useMemo` 带来的区别？

:::info[交互示例]
[在 React 官方原文章节中运行、编辑此示例](https://react.dev/reference/react/useMemo#always-recalculating-a-value)
:::

```js src/App.js
import { useState } from 'react';
import { createTodos } from './utils.js';
import TodoList from './TodoList.js';

const todos = createTodos();

export default function App() {
  const [tab, setTab] = useState('all');
  const [isDark, setIsDark] = useState(false);
  return (
    <>
      <button onClick={() => setTab('all')}>
        All
      </button>
      <button onClick={() => setTab('active')}>
        Active
      </button>
      <button onClick={() => setTab('completed')}>
        Completed
      </button>
      <br />
      <label>
        <input
          type="checkbox"
          checked={isDark}
          onChange={e => setIsDark(e.target.checked)}
        />
        Dark mode
      </label>
      <hr />
      <TodoList
        todos={todos}
        tab={tab}
        theme={isDark ? 'dark' : 'light'}
      />
    </>
  );
}

```

```js src/TodoList.js active
import { filterTodos } from './utils.js'

export default function TodoList({ todos, theme, tab }) {
  const visibleTodos = filterTodos(todos, tab);
  return (
    <div className={theme}>
      <ul>
        {visibleTodos.map(todo => (
          <li key={todo.id}>
            {todo.completed ?
              <s>{todo.text}</s> :
              todo.text
            }
          </li>
        ))}
      </ul>
    </div>
  );
}
```

```js src/utils.js
export function createTodos() {
  const todos = [];
  for (let i = 0; i < 50; i++) {
    todos.push({
      id: i,
      text: "Todo " + (i + 1),
      completed: Math.random() > 0.5
    });
  }
  return todos;
}

export function filterTodos(todos, tab) {
  console.log('Filtering ' + todos.length + ' todos for "' + tab + '" tab.');

  return todos.filter(todo => {
    if (tab === 'all') {
      return true;
    } else if (tab === 'active') {
      return !todo.completed;
    } else if (tab === 'completed') {
      return todo.completed;
    }
  });
}
```

```css
label {
  display: block;
  margin-top: 10px;
}

.dark {
  background-color: black;
  color: white;
}

.light {
  background-color: white;
  color: black;
}
```

很多时候，没有记忆化的代码工作得很好。如果交互足够快，可能并不需要记忆化。

可以尝试增加 `utils.js` 中的待办项数量，观察行为变化。原先这项计算并不昂贵，但如果待办项数量显著增加，大部分开销会来自重新渲染而非筛选。继续阅读，了解如何使用 `useMemo` 优化重新渲染。

### 跳过组件的重新渲染 {#skipping-re-rendering-of-components}

某些情况下，`useMemo` 还可以帮助优化子组件重新渲染的性能。假设 `TodoList` 组件将 `visibleTodos` 作为 prop 传给子组件 `List`：

```js {5}
export default function TodoList({ todos, tab, theme }) {
  // ...
  return (
    <div className={theme}>
      <List items={visibleTodos} />
    </div>
  );
}
```

你发现切换 `theme` prop 会使应用短暂卡住，而从 JSX 移除 `<List />` 后就很流畅。这说明值得试着优化 `List` 组件。

**默认情况下，当组件重新渲染时，React 会递归重新渲染其所有子组件。** 因此，当 `TodoList` 以不同的 `theme` 重新渲染，`List` 也会重新渲染。对于重新渲染无需大量计算的组件而言，这没有问题。但如果已确认重新渲染很慢，可通过 [`memo`](/zh-doc-react/reference/react/memo/) 包裹 `List`，告诉它在 props 与上次渲染相同时跳过重新渲染：

```js {3,5}
import { memo } from 'react';

const List = memo(function List({ items }) {
  // ...
});
```

**有了这项修改，当 `List` 的所有 props 与上次渲染时都*相同*，它就会跳过重新渲染。** 这时，缓存计算才显得重要！假设你没有使用 `useMemo` 来计算 `visibleTodos`：

```js {2-3,6-7}
export default function TodoList({ todos, tab, theme }) {
  // Every time the theme changes, this will be a different array...
  const visibleTodos = filterTodos(todos, tab);
  return (
    <div className={theme}>
      {/* ... so List's props will never be the same, and it will re-render every time */}
      <List items={visibleTodos} />
    </div>
  );
}
```

**在上面的示例中，`filterTodos` 函数总会创建一个*不同*的数组**，类似于对象字面量 `{}` 总会创建新对象。通常这并不是问题，但意味着 `List` 的 props 永远不会相同，因而 [`memo`](/zh-doc-react/reference/react/memo/) 优化不会生效。这就是 `useMemo` 派上用场的地方：

```js {2-3,5,9-10}
export default function TodoList({ todos, tab, theme }) {
  // Tell React to cache your calculation between re-renders...
  const visibleTodos = useMemo(
    () => filterTodos(todos, tab),
    [todos, tab] // ...so as long as these dependencies don't change...
  );
  return (
    <div className={theme}>
      {/* ...List will receive the same props and can skip re-rendering */}
      <List items={visibleTodos} />
    </div>
  );
}
```

**用 `useMemo` 包裹 `visibleTodos` 计算，就能确保它在多次重新渲染之间具有*相同的*值**（直到依赖项发生变化）。除非有具体原因，否则不*必*用 `useMemo` 包裹计算。此示例中的原因是需要将它传给使用 [`memo`](/zh-doc-react/reference/react/memo/) 包裹的组件，使组件能够跳过重新渲染。本页后续还将介绍其他使用 `useMemo` 的理由。

#### 对单个 JSX 节点进行记忆化 {#memoizing-individual-jsx-nodes}

除了将 `List` 包裹在 [`memo`](/zh-doc-react/reference/react/memo/) 中，还可以用 `useMemo` 包裹 `<List />` JSX 节点本身：

```js {3,6}
export default function TodoList({ todos, tab, theme }) {
  const visibleTodos = useMemo(() => filterTodos(todos, tab), [todos, tab]);
  const children = useMemo(() => <List items={visibleTodos} />, [visibleTodos]);
  return (
    <div className={theme}>
      {children}
    </div>
  );
}
```

行为相同：如果 `visibleTodos` 没有变化，`List` 就不会重新渲染。

像 `<List items={visibleTodos} />` 这样的 JSX 节点是形如 `{ type: List, props: { items: visibleTodos } }` 的对象。创建此对象的开销很小，但 React 不知道其内容是否与上次相同。因此 React 默认会重新渲染 `List` 组件。

不过，如果 React 发现 JSX 与前一次渲染时完全相同，就不会尝试重新渲染组件。这是因为 JSX 节点是[不可变的](https://en.wikipedia.org/wiki/Immutable_object)。JSX 节点对象不可能随时间改变，因此 React 知道跳过重新渲染是安全的。但要使之生效，节点必须*确实是同一个对象*，而不仅仅是在代码中看起来相同。这就是示例中 `useMemo` 所做的事。

手动将 JSX 节点包裹在 `useMemo` 中并不方便。例如，你无法根据条件这样做。因此通常应通过 [`memo`](/zh-doc-react/reference/react/memo/) 包裹组件，而非包裹 JSX 节点。

### 跳过重新渲染与总是重新渲染的区别 {#examples-rerendering}

#### 通过 `useMemo` 和 `memo` 跳过重新渲染 {#skipping-re-rendering-with-usememo-and-memo}

这个示例中的 `List` 组件被**人为减速**，便于观察一个正在渲染的 React 组件确实很慢时会发生什么。试着切换标签页与主题。

切换标签页感觉很慢，因为它迫使减速后的 `List` 重新渲染。这符合预期，因为 `tab` 发生变化，需要在屏幕上体现用户的新选择。

接着试着切换主题。**得益于 `useMemo` 与 [`memo`](/zh-doc-react/reference/react/memo/) 组合使用，即使人为减速，操作也很快！** `List` 跳过重新渲染，因为 `visibleTodos` 数组自上次渲染以来没有变化。数组没有变化，又是因为传给 `useMemo` 作为依赖项的 `todos` 和 `tab` 都未变化。

:::info[交互示例]
[在 React 官方原文章节中运行、编辑此示例](https://react.dev/reference/react/useMemo#skipping-re-rendering-with-usememo-and-memo)
:::

```js src/App.js
import { useState } from 'react';
import { createTodos } from './utils.js';
import TodoList from './TodoList.js';

const todos = createTodos();

export default function App() {
  const [tab, setTab] = useState('all');
  const [isDark, setIsDark] = useState(false);
  return (
    <>
      <button onClick={() => setTab('all')}>
        All
      </button>
      <button onClick={() => setTab('active')}>
        Active
      </button>
      <button onClick={() => setTab('completed')}>
        Completed
      </button>
      <br />
      <label>
        <input
          type="checkbox"
          checked={isDark}
          onChange={e => setIsDark(e.target.checked)}
        />
        Dark mode
      </label>
      <hr />
      <TodoList
        todos={todos}
        tab={tab}
        theme={isDark ? 'dark' : 'light'}
      />
    </>
  );
}
```

```js src/TodoList.js active
import { useMemo } from 'react';
import List from './List.js';
import { filterTodos } from './utils.js'

export default function TodoList({ todos, theme, tab }) {
  const visibleTodos = useMemo(
    () => filterTodos(todos, tab),
    [todos, tab]
  );
  return (
    <div className={theme}>
      <p><b>Note: <code>List</code> is artificially slowed down!</b></p>
      <List items={visibleTodos} />
    </div>
  );
}
```

```js {expectedErrors: {'react-compiler': [5, 6]}} src/List.js
import { memo } from 'react';

const List = memo(function List({ items }) {
  console.log('[ARTIFICIALLY SLOW] Rendering <List /> with ' + items.length + ' items');
  let startTime = performance.now();
  while (performance.now() - startTime < 500) {
    // Do nothing for 500 ms to emulate extremely slow code
  }

  return (
    <ul>
      {items.map(item => (
        <li key={item.id}>
          {item.completed ?
            <s>{item.text}</s> :
            item.text
          }
        </li>
      ))}
    </ul>
  );
});

export default List;
```

```js src/utils.js
export function createTodos() {
  const todos = [];
  for (let i = 0; i < 50; i++) {
    todos.push({
      id: i,
      text: "Todo " + (i + 1),
      completed: Math.random() > 0.5
    });
  }
  return todos;
}

export function filterTodos(todos, tab) {
  return todos.filter(todo => {
    if (tab === 'all') {
      return true;
    } else if (tab === 'active') {
      return !todo.completed;
    } else if (tab === 'completed') {
      return todo.completed;
    }
  });
}
```

```css
label {
  display: block;
  margin-top: 10px;
}

.dark {
  background-color: black;
  color: white;
}

.light {
  background-color: white;
  color: black;
}
```

#### 总是重新渲染组件 {#always-re-rendering-a-component}

在该示例中，`List` 的实现同样被**人为减速**，便于观察正在渲染的 React 组件确实很慢时会发生什么。试着切换标签页与主题。

与上个示例不同，现在切换主题也很慢了！这是因为**此版本没有调用 `useMemo`**，所以 `visibleTodos` 总是不同的数组，减速后的 `List` 无法跳过重新渲染。

:::info[交互示例]
[在 React 官方原文章节中运行、编辑此示例](https://react.dev/reference/react/useMemo#always-re-rendering-a-component)
:::

```js src/App.js
import { useState } from 'react';
import { createTodos } from './utils.js';
import TodoList from './TodoList.js';

const todos = createTodos();

export default function App() {
  const [tab, setTab] = useState('all');
  const [isDark, setIsDark] = useState(false);
  return (
    <>
      <button onClick={() => setTab('all')}>
        All
      </button>
      <button onClick={() => setTab('active')}>
        Active
      </button>
      <button onClick={() => setTab('completed')}>
        Completed
      </button>
      <br />
      <label>
        <input
          type="checkbox"
          checked={isDark}
          onChange={e => setIsDark(e.target.checked)}
        />
        Dark mode
      </label>
      <hr />
      <TodoList
        todos={todos}
        tab={tab}
        theme={isDark ? 'dark' : 'light'}
      />
    </>
  );
}
```

```js src/TodoList.js active
import List from './List.js';
import { filterTodos } from './utils.js'

export default function TodoList({ todos, theme, tab }) {
  const visibleTodos = filterTodos(todos, tab);
  return (
    <div className={theme}>
      <p><b>Note: <code>List</code> is artificially slowed down!</b></p>
      <List items={visibleTodos} />
    </div>
  );
}
```

```js {expectedErrors: {'react-compiler': [5, 6]}} src/List.js
import { memo } from 'react';

const List = memo(function List({ items }) {
  console.log('[ARTIFICIALLY SLOW] Rendering <List /> with ' + items.length + ' items');
  let startTime = performance.now();
  while (performance.now() - startTime < 500) {
    // Do nothing for 500 ms to emulate extremely slow code
  }

  return (
    <ul>
      {items.map(item => (
        <li key={item.id}>
          {item.completed ?
            <s>{item.text}</s> :
            item.text
          }
        </li>
      ))}
    </ul>
  );
});

export default List;
```

```js src/utils.js
export function createTodos() {
  const todos = [];
  for (let i = 0; i < 50; i++) {
    todos.push({
      id: i,
      text: "Todo " + (i + 1),
      completed: Math.random() > 0.5
    });
  }
  return todos;
}

export function filterTodos(todos, tab) {
  return todos.filter(todo => {
    if (tab === 'all') {
      return true;
    } else if (tab === 'active') {
      return !todo.completed;
    } else if (tab === 'completed') {
      return todo.completed;
    }
  });
}
```

```css
label {
  display: block;
  margin-top: 10px;
}

.dark {
  background-color: black;
  color: white;
}

.light {
  background-color: white;
  color: black;
}
```

不过，下方是**移除了人为减速**的相同代码。你是否能感觉到没有使用 `useMemo` 的区别？

:::info[交互示例]
[在 React 官方原文章节中运行、编辑此示例](https://react.dev/reference/react/useMemo#always-re-rendering-a-component)
:::

```js src/App.js
import { useState } from 'react';
import { createTodos } from './utils.js';
import TodoList from './TodoList.js';

const todos = createTodos();

export default function App() {
  const [tab, setTab] = useState('all');
  const [isDark, setIsDark] = useState(false);
  return (
    <>
      <button onClick={() => setTab('all')}>
        All
      </button>
      <button onClick={() => setTab('active')}>
        Active
      </button>
      <button onClick={() => setTab('completed')}>
        Completed
      </button>
      <br />
      <label>
        <input
          type="checkbox"
          checked={isDark}
          onChange={e => setIsDark(e.target.checked)}
        />
        Dark mode
      </label>
      <hr />
      <TodoList
        todos={todos}
        tab={tab}
        theme={isDark ? 'dark' : 'light'}
      />
    </>
  );
}
```

```js src/TodoList.js active
import List from './List.js';
import { filterTodos } from './utils.js'

export default function TodoList({ todos, theme, tab }) {
  const visibleTodos = filterTodos(todos, tab);
  return (
    <div className={theme}>
      <List items={visibleTodos} />
    </div>
  );
}
```

```js src/List.js
import { memo } from 'react';

function List({ items }) {
  return (
    <ul>
      {items.map(item => (
        <li key={item.id}>
          {item.completed ?
            <s>{item.text}</s> :
            item.text
          }
        </li>
      ))}
    </ul>
  );
}

export default memo(List);
```

```js src/utils.js
export function createTodos() {
  const todos = [];
  for (let i = 0; i < 50; i++) {
    todos.push({
      id: i,
      text: "Todo " + (i + 1),
      completed: Math.random() > 0.5
    });
  }
  return todos;
}

export function filterTodos(todos, tab) {
  return todos.filter(todo => {
    if (tab === 'all') {
      return true;
    } else if (tab === 'active') {
      return !todo.completed;
    } else if (tab === 'completed') {
      return todo.completed;
    }
  });
}
```

```css
label {
  display: block;
  margin-top: 10px;
}

.dark {
  background-color: black;
  color: white;
}

.light {
  background-color: white;
  color: black;
}
```

很多时候，没有记忆化的代码同样运行良好。如果交互足够快，就不需要记忆化。
请记住，需要以生产模式运行 React、停用 [React Developer Tools](/zh-doc-react/learn/react-developer-tools/)，并使用与用户设备相似的设备，才能真实了解究竟是什么在拖慢应用。

### 防止 Effect 过于频繁地触发 {#preventing-an-effect-from-firing-too-often}

有时你可能想在 [Effect](/zh-doc-react/learn/synchronizing-with-effects/) 中使用某个值：

```js {4-7,10}
function ChatRoom({ roomId }) {
  const [message, setMessage] = useState('');

  const options = {
    serverUrl: 'https://localhost:1234',
    roomId: roomId
  }

  useEffect(() => {
    const connection = createConnection(options);
    connection.connect();
    // ...
```

这样会产生一个问题。[每个响应式值都必须声明为 Effect 的依赖项。](/zh-doc-react/learn/lifecycle-of-reactive-effects/#react-verifies-that-you-specified-every-reactive-value-as-a-dependency) 然而如果声明 `options` 为依赖，Effect 会不断重新连接聊天室：

```js {5}
  useEffect(() => {
    const connection = createConnection(options);
    connection.connect();
    return () => connection.disconnect();
  }, [options]); // 🔴 Problem: This dependency changes on every render
  // ...
```

可以使用 `useMemo` 包裹 Effect 需要使用的对象，解决这个问题：

```js {4-9,16}
function ChatRoom({ roomId }) {
  const [message, setMessage] = useState('');

  const options = useMemo(() => {
    return {
      serverUrl: 'https://localhost:1234',
      roomId: roomId
    };
  }, [roomId]); // ✅ Only changes when roomId changes

  useEffect(() => {
    const connection = createConnection(options);
    connection.connect();
    return () => connection.disconnect();
  }, [options]); // ✅ Only changes when options changes
  // ...
```

只要 `useMemo` 返回缓存对象，这就能确保 `options` 对象在多次重新渲染之间保持相同。

但 `useMemo` 是性能优化，不是语义保证。当[有具体原因](#caveats)时，React 可能丢弃缓存值，这也将导致 Effect 重新触发。**因此，更好的做法是移除对函数依赖的需求**，将对象移到 Effect *内部*：

```js {5-8,13}
function ChatRoom({ roomId }) {
  const [message, setMessage] = useState('');

  useEffect(() => {
    const options = { // ✅ No need for useMemo or object dependencies!
      serverUrl: 'https://localhost:1234',
      roomId: roomId
    }

    const connection = createConnection(options);
    connection.connect();
    return () => connection.disconnect();
  }, [roomId]); // ✅ Only changes when roomId changes
  // ...
```

现在代码更简单，而且无需 `useMemo`。[了解如何移除 Effect 的依赖项。](/zh-doc-react/learn/removing-effect-dependencies/#move-dynamic-objects-and-functions-inside-your-effect)

### 对另一个 Hook 的依赖项进行记忆化 {#memoizing-a-dependency-of-another-hook}

假设有一项计算依赖一个直接在组件函数体中创建的对象：

```js {2}
function Dropdown({ allItems, text }) {
  const searchOptions = { matchMode: 'whole-word', text };

  const visibleItems = useMemo(() => {
    return searchItems(allItems, searchOptions);
  }, [allItems, searchOptions]); // 🚩 Caution: Dependency on an object created in the component body
  // ...
```

依赖这样的对象违背了记忆化的初衷。当组件重新渲染时，直接位于组件函数体中的所有代码都会重新执行。**创建 `searchOptions` 对象的代码行也会在每次重新渲染时执行。** 由于 `searchOptions` 是 `useMemo` 调用的依赖项，并且每次都不同，React 知道依赖项发生变化，因此每次都重新计算 `searchItems`。

解决此问题的方法是，在将 `searchOptions` 对象作为依赖项传入之前，对它*本身*进行记忆化：

```js {2-4}
function Dropdown({ allItems, text }) {
  const searchOptions = useMemo(() => {
    return { matchMode: 'whole-word', text };
  }, [text]); // ✅ Only changes when text changes

  const visibleItems = useMemo(() => {
    return searchItems(allItems, searchOptions);
  }, [allItems, searchOptions]); // ✅ Only changes when allItems or searchOptions changes
  // ...
```

上述示例中，如果 `text` 未变化，`searchOptions` 对象也不会变化。不过，更好的方法是把 `searchOptions` 对象声明移到 `useMemo` 计算函数*内部*：

```js {3}
function Dropdown({ allItems, text }) {
  const visibleItems = useMemo(() => {
    const searchOptions = { matchMode: 'whole-word', text };
    return searchItems(allItems, searchOptions);
  }, [allItems, text]); // ✅ Only changes when allItems or text changes
  // ...
```

现在计算直接依赖 `text`（它是字符串，不会“意外”变得不同）。

### 对函数进行记忆化 {#memoizing-a-function}

假设 `Form` 组件被包裹在 [`memo`](/zh-doc-react/reference/react/memo/) 中，你希望将函数作为 prop 传入：

```js {2-7}
export default function ProductPage({ productId, referrer }) {
  function handleSubmit(orderDetails) {
    post('/product/' + productId + '/buy', {
      referrer,
      orderDetails
    });
  }

  return <Form onSubmit={handleSubmit} />;
}
```

就像 `{}` 会创建不同的对象一样，`function() {}` 等函数声明以及 `() => {}` 等表达式会在每次重新渲染时产生一个*不同*的函数。创建新函数本身并没有问题，不应当刻意避免！不过，如果 `Form` 组件已经记忆化，你大概希望在 props 没有变化时跳过其重新渲染。一个*始终*不同的 prop 就会让记忆化失去意义。

如果使用 `useMemo` 记忆化一个函数，计算函数就必须返回另一个函数：

```js {2-3,8-9}
export default function Page({ productId, referrer }) {
  const handleSubmit = useMemo(() => {
    return (orderDetails) => {
      post('/product/' + productId + '/buy', {
        referrer,
        orderDetails
      });
    };
  }, [productId, referrer]);

  return <Form onSubmit={handleSubmit} />;
}
```

这看起来很笨拙！**记忆化函数非常常见，因此 React 提供了专门用于此目的的内置 Hook。使用 [`useCallback`](/zh-doc-react/reference/react/useCallback/) 而不是 `useMemo` 包裹函数**，即可不必多写一个嵌套函数：

```js {2,7}
export default function Page({ productId, referrer }) {
  const handleSubmit = useCallback((orderDetails) => {
    post('/product/' + productId + '/buy', {
      referrer,
      orderDetails
    });
  }, [productId, referrer]);

  return <Form onSubmit={handleSubmit} />;
}
```

以上两种示例完全等价。`useCallback` 的唯一好处是省去内部多写的嵌套函数，不会做其他事情。[进一步了解 `useCallback`。](/zh-doc-react/reference/react/useCallback/)

## 故障排查 {#troubleshooting}

### 每次重新渲染时，计算函数都会执行两次 {#my-calculation-runs-twice-on-every-re-render}

在 [Strict Mode](/zh-doc-react/reference/react/StrictMode/) 中，React 会调用某些函数两次而非一次：

```js {2,5,6}
function TodoList({ todos, tab }) {
  // This component function will run twice for every render.

  const visibleTodos = useMemo(() => {
    // This calculation will run twice if any of the dependencies change.
    return filterTodos(todos, tab);
  }, [todos, tab]);

  // ...
```

这是预期行为，不应该破坏代码。

此行为**仅限开发环境**，旨在帮助你[保持组件纯净](/zh-doc-react/learn/keeping-components-pure/)。React 使用其中一次调用的结果，并忽略另一次。只要组件和计算函数是纯函数，这就不应影响逻辑。如果它们意外地包含非纯逻辑，此行为就会帮助你注意并修复错误。

例如，下方的非纯计算函数修改了作为 prop 收到的数组：

```js {2-3}
  const visibleTodos = useMemo(() => {
    // 🚩 Mistake: mutating a prop
    todos.push({ id: 'last', text: 'Go for a walk!' });
    const filtered = filterTodos(todos, tab);
    return filtered;
  }, [todos, tab]);
```

React 调用函数两次，因此你会发现待办项被添加了两次。计算函数不应改动任何已有对象，但可以修改计算期间创建的*新对象*。例如，如果 `filterTodos` 函数总会返回一个*不同*的数组，可以改为修改*那个*数组：

```js {3,4}
  const visibleTodos = useMemo(() => {
    const filtered = filterTodos(todos, tab);
    // ✅ Correct: mutating an object you created during the calculation
    filtered.push({ id: 'last', text: 'Go for a walk!' });
    return filtered;
  }, [todos, tab]);
```

参见[保持组件纯净](/zh-doc-react/learn/keeping-components-pure/)，进一步了解纯函数。

另请参阅不直接修改对象和数组的[更新对象](/zh-doc-react/learn/updating-objects-in-state/)和[更新数组](/zh-doc-react/learn/updating-arrays-in-state/)指南。

### useMemo 本应返回一个对象，却返回了 undefined {#my-usememo-call-is-supposed-to-return-an-object-but-returns-undefined}

这段代码无法正常工作：

```js {1-2,5}
  // 🔴 You can't return an object from an arrow function with () => {
  const searchOptions = useMemo(() => {
    matchMode: 'whole-word',
    text: text
  }, [text]);
```

在 JavaScript 中，`() => {` 会开始箭头函数的函数体，因此 `{` 大括号并不属于要返回的对象。这就是它没有返回对象并导致错误的原因。你可以通过添加括号修复它，如 `({` 和 `})`：

```js {1-2,5}
  // This works, but is easy for someone to break again
  const searchOptions = useMemo(() => ({
    matchMode: 'whole-word',
    text: text
  }), [text]);
```

但这样仍然令人困惑，而且别人删除括号时很容易破坏代码。

为了避免这个错误，请显式编写 `return` 语句：

```js {1-3,6-7}
  // ✅ This works and is explicit
  const searchOptions = useMemo(() => {
    return {
      matchMode: 'whole-word',
      text: text
    };
  }, [text]);
```

### 组件每次渲染时，useMemo 中的计算都会重新执行 {#every-time-my-component-renders-the-calculation-in-usememo-re-runs}

确保将依赖数组作为第二个参数传入！

如果忘记依赖数组，`useMemo` 会每次都重新执行计算：

```js {2-3}
function TodoList({ todos, tab }) {
  // 🔴 Recalculates every time: no dependency array
  const visibleTodos = useMemo(() => filterTodos(todos, tab));
  // ...
```

以下是将依赖数组作为第二个参数传入的修正版：

```js {2-3}
function TodoList({ todos, tab }) {
  // ✅ Does not recalculate unnecessarily
  const visibleTodos = useMemo(() => filterTodos(todos, tab), [todos, tab]);
  // ...
```

如果这仍无法解决问题，说明至少有一个依赖项与前一次渲染不同。可以手动在控制台打印这些依赖项来调试：

```js
  const visibleTodos = useMemo(() => filterTodos(todos, tab), [todos, tab]);
  console.log([todos, tab]);
```

随后在控制台中右键点击来自不同重新渲染的两个数组，并分别选择“Store as a global variable”（存储为全局变量）。假设第一个保存成 `temp1`，第二个保存成 `temp2`，就可以通过浏览器控制台检查两个数组中每个依赖项是否相同：

```js
Object.is(temp1[0], temp2[0]); // Is the first dependency the same between the arrays?
Object.is(temp1[1], temp2[1]); // Is the second dependency the same between the arrays?
Object.is(temp1[2], temp2[2]); // ... and so on for every dependency ...
```

找出破坏记忆化的依赖项后，可以尝试移除它，或[也对它进行记忆化](#memoizing-a-dependency-of-another-hook)。

### 需要在循环中为每个列表项调用 useMemo，但这不被允许 {#i-need-to-call-usememo-for-each-list-item-in-a-loop-but-its-not-allowed}

假设 `Chart` 组件已被 [`memo`](/zh-doc-react/reference/react/memo/) 包裹。你希望在 `ReportList` 组件重新渲染时跳过列表中每个 `Chart` 的重新渲染。然而，无法在循环中调用 `useMemo`：

```js {expectedErrors: {'react-compiler': [6]}} {5-11}
function ReportList({ items }) {
  return (
    <article>
      {items.map(item => {
        // 🔴 You can't call useMemo in a loop like this:
        const data = useMemo(() => calculateReport(item), [item]);
        return (
          <figure key={item.id}>
            <Chart data={data} />
          </figure>
        );
      })}
    </article>
  );
}
```

应该为每个列表项提取一个组件，分别对各自的数据进行记忆化：

```js {5,12-18}
function ReportList({ items }) {
  return (
    <article>
      {items.map(item =>
        <Report key={item.id} item={item} />
      )}
    </article>
  );
}

function Report({ item }) {
  // ✅ Call useMemo at the top level:
  const data = useMemo(() => calculateReport(item), [item]);
  return (
    <figure>
      <Chart data={data} />
    </figure>
  );
}
```

或者，可以移除 `useMemo`，改为使用 [`memo`](/zh-doc-react/reference/react/memo/) 包裹 `Report` 本身。如果 `item` prop 未变化，`Report` 就会跳过重新渲染，因此 `Chart` 也会跳过重新渲染：

```js {5,6,12}
function ReportList({ items }) {
  // ...
}

const Report = memo(function Report({ item }) {
  const data = calculateReport(item);
  return (
    <figure>
      <Chart data={data} />
    </figure>
  );
});
```
