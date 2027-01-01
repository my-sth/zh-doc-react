---
title: "你可能不需要 Effect"
slug: "learn/you-might-not-need-an-effect"
original: "https://react.dev/learn/you-might-not-need-an-effect"
sourceHash: "fdfe964a7819e6e22f52c110225726f2cb5b9a46c6ca245173283da0cbfd5a0c"
---

Effect 是 React 编程范式的逃生舱。它让你能够“走出” React，将组件与某个外部系统（例如非 React 部件、网络或浏览器 DOM）同步。如果并没有涉及外部系统（例如，你希望在某些 props 或 state 改变时更新组件的 state），那么应该不需要 Effect。移除不必要的 Effect 会让代码更易理解、运行速度更快，也更不容易出错。

:::info[你将学习]
- 为什么以及如何从组件中移除不必要的 Effect
- 如何不使用 Effect 缓存开销较大的计算
- 如何不使用 Effect 重置和调整组件 state
- 如何在事件处理函数之间共享逻辑
- 哪些逻辑应移入事件处理函数
- 如何将变化通知给父组件
:::

## 如何移除不必要的 Effect {#how-to-remove-unnecessary-effects}

以下两种常见情形不需要 Effect：

- **不需要 Effect 为渲染转换数据。** 例如，假设要在展示列表之前进行过滤，你可能会想编写一个 Effect，在列表改变时更新 state 变量。不过，这样做效率不高。更新 state 时，React 会先调用组件函数，计算屏幕上应该显示什么。接着 React 将这些变化[“提交”](/zh-doc-react/learn/render-and-commit/)到 DOM，更新屏幕。然后 React 会运行 Effect。如果 Effect *还*立即更新了 state，整个过程又会从头开始！为避免不必要的渲染过程，请在组件顶层转换所有数据。每次 props 或 state 发生变化时，这些代码都会自动重新运行。
- **不需要 Effect 处理用户事件。** 例如，你可能希望在用户购买商品时向 `/api/buy` 发送 POST 请求并展示通知。在 Buy 按钮的点击事件处理函数中，你确切知道发生了什么。等到运行 Effect 时，你就不知道用户究竟做了*什么*（例如点击了哪个按钮）。因此，通常应在对应的事件处理函数中处理用户事件。

你*确实*需要 Effect 与外部系统[保持同步](/zh-doc-react/learn/synchronizing-with-effects/#what-are-effects-and-how-are-they-different-from-events)。例如，可以编写 Effect，使 jQuery 部件与 React 的 state 保持同步。也可以使用 Effect 获取数据，例如将搜索结果与当前搜索词同步。请记住，与直接在组件中编写 Effect 相比，现代[框架](/zh-doc-react/learn/creating-a-react-app/#full-stack-frameworks)提供了效率更高的内置数据获取机制。

为了帮助你建立正确的直觉，让我们看看一些具体的常见示例！

### 根据 props 或 state 更新 state {#updating-state-based-on-props-or-state}

假设某个组件包含两个 state 变量：`firstName` 和 `lastName`。你希望拼接两者计算出 `fullName`。此外，每当 `firstName` 或 `lastName` 改变时，希望 `fullName` 也随之更新。你首先想到的可能是添加一个 `fullName` state 变量并在 Effect 中更新它：

```js {expectedErrors: {'react-compiler': [8]}} {5-9}
function Form() {
  const [firstName, setFirstName] = useState('Taylor');
  const [lastName, setLastName] = useState('Swift');

  // 🔴 Avoid: redundant state and unnecessary Effect
  const [fullName, setFullName] = useState('');
  useEffect(() => {
    setFullName(firstName + ' ' + lastName);
  }, [firstName, lastName]);
  // ...
}
```

这样不但复杂得没有必要，效率也不高：它先使用过时的 `fullName` 值进行完整的一轮渲染，然后立即使用更新后的值重新渲染。移除这个 state 变量和 Effect：

```js {4-5}
function Form() {
  const [firstName, setFirstName] = useState('Taylor');
  const [lastName, setLastName] = useState('Swift');
  // ✅ Good: calculated during rendering
  const fullName = firstName + ' ' + lastName;
  // ...
}
```

**当某些内容可以利用现有 props 或 state 计算得到时，[就不要把它放入 state](/zh-doc-react/learn/choosing-the-state-structure/#avoid-redundant-state)，而应在渲染期间进行计算。** 这让代码更快（避免了额外的“级联”更新）、更简单（减少了一些代码），也更不容易出错（避免不同 state 变量之间失去同步而产生错误）。如果你对这种方式还不熟悉，可以阅读[以 React 的方式思考](/zh-doc-react/learn/thinking-in-react/#step-3-find-the-minimal-but-complete-representation-of-ui-state)，了解什么内容应该保存到 state 中。

### 缓存开销较大的计算 {#caching-expensive-calculations}

此组件根据通过 props 接收的 `todos`，按照 `filter` prop 进行过滤，计算得到 `visibleTodos`。你可能会倾向于将计算结果放入 state，并从 Effect 中进行更新：

```js {expectedErrors: {'react-compiler': [7]}} {4-8}
function TodoList({ todos, filter }) {
  const [newTodo, setNewTodo] = useState('');

  // 🔴 Avoid: redundant state and unnecessary Effect
  const [visibleTodos, setVisibleTodos] = useState([]);
  useEffect(() => {
    setVisibleTodos(getFilteredTodos(todos, filter));
  }, [todos, filter]);

  // ...
}
```

与之前的例子类似，这既没有必要，效率也不高。首先移除 state 和 Effect：

```js {3-4}
function TodoList({ todos, filter }) {
  const [newTodo, setNewTodo] = useState('');
  // ✅ This is fine if getFilteredTodos() is not slow.
  const visibleTodos = getFilteredTodos(todos, filter);
  // ...
}
```

通常，这段代码就可以了！但是 `getFilteredTodos()` 可能很慢，或者 `todos` 数量非常多。这种情况下，如果 `newTodo` 等无关 state 变量发生变化，你不会希望重新计算 `getFilteredTodos()`。

可以把开销较大的计算包进 [`useMemo`](/zh-doc-react/reference/react/useMemo/) Hook 中进行缓存（也称为[“记忆化”](https://en.wikipedia.org/wiki/Memoization)）：

:::tip[注意]
[React 编译器](/zh-doc-react/learn/react-compiler/)可以自动将开销较大的计算记忆化，让许多情况下不再需要手动使用 `useMemo`。
:::

```js {5-8}
import { useMemo, useState } from 'react';

function TodoList({ todos, filter }) {
  const [newTodo, setNewTodo] = useState('');
  const visibleTodos = useMemo(() => {
    // ✅ Does not re-run unless todos or filter change
    return getFilteredTodos(todos, filter);
  }, [todos, filter]);
  // ...
}
```

也可以将其写成一行：

```js {5-6}
import { useMemo, useState } from 'react';

function TodoList({ todos, filter }) {
  const [newTodo, setNewTodo] = useState('');
  // ✅ Does not re-run getFilteredTodos() unless todos or filter change
  const visibleTodos = useMemo(() => getFilteredTodos(todos, filter), [todos, filter]);
  // ...
}
```

**这告诉 React，除非 `todos` 或 `filter` 发生变化，否则不希望内部函数重新运行。** 在初次渲染期间，React 会记住 `getFilteredTodos()` 的返回值。在接下来的渲染中，它会检查 `todos` 或 `filter` 是否有所不同。如果与上次相同，`useMemo` 会返回上次保存的结果。但如果不同，React 会再次调用内部函数（并保存其结果）。

包裹在 [`useMemo`](/zh-doc-react/reference/react/useMemo/) 内的函数在渲染期间运行，因此只适用于[纯计算](/zh-doc-react/learn/keeping-components-pure/)。

:::details[深入了解]
#### 如何判断某个计算的开销是否很大？ {#how-to-tell-if-a-calculation-is-expensive}

一般来说，除非创建或遍历了成千上万个对象，否则开销可能并不大。如果想更加确定，可以添加控制台日志来测量运行某段代码所花的时间：

```js {1,3}
console.time('filter array');
const visibleTodos = getFilteredTodos(todos, filter);
console.timeEnd('filter array');
```

执行你正在测量的交互（例如在输入框中输入文字）。接下来会在控制台中看到类似 `filter array: 0.15ms` 的日志。如果日志中记录的总耗时相加达到相当可观的程度（比如 `1ms` 或更长），那么记忆化该计算可能是合理的。你可以试着用 `useMemo` 包裹该计算，以验证这次交互记录的总耗时是否减少：

```js
console.time('filter array');
const visibleTodos = useMemo(() => {
  return getFilteredTodos(todos, filter); // Skipped if todos and filter haven't changed
}, [todos, filter]);
console.timeEnd('filter array');
```

`useMemo` 不会让*第一次*渲染更快，只会帮助你在更新时跳过不必要的工作。

请记住，你的设备可能比用户的设备更快，因此建议通过人为降低性能来测试。例如，Chrome 提供了 [CPU 限速](https://developer.chrome.com/blog/new-in-devtools-61/#throttling) 选项。

还需要注意，开发环境中测量的性能并不最准确。（例如，当[严格模式](/zh-doc-react/reference/react/StrictMode/)开启时，会看到每个组件渲染两次，而非一次。）要获得最准确的耗时，请构建应用的生产版本，然后在类似你用户所使用的设备上进行测试。
:::

### prop 改变时重置全部 state {#resetting-all-state-when-a-prop-changes}

这个 `ProfilePage` 组件接收一个 `userId` prop。页面包含一个评论输入框，你用 `comment` state 变量保存其值。某天你发现一个问题：当从一个用户主页跳转到另一个用户主页时，`comment` state 并没有被重置。这使得误将评论发布到其他用户主页上变得很容易。为了解决这个问题，你想每当 `userId` 变化时就清空 `comment` state 变量：

```js {expectedErrors: {'react-compiler': [6]}} {4-7}
export default function ProfilePage({ userId }) {
  const [comment, setComment] = useState('');

  // 🔴 Avoid: Resetting state on prop change in an Effect
  useEffect(() => {
    setComment('');
  }, [userId]);
  // ...
}
```

这样做效率不高，因为 `ProfilePage` 及其子组件会先使用过时的值渲染，之后再渲染一次。而且这样也很复杂，因为你需要在 `ProfilePage` 内部*每一个*拥有某些 state 的组件中执行这个操作。例如，如果评论 UI 是嵌套的，你同样需要清空嵌套的评论 state。

相反，你可以通过指定显式 key 来告知 React，每个用户的主页在概念上是*不同的*主页。将组件拆分为两个，并从外部组件向内部组件传递一个 `key` 属性：

```js {5,11-12}
export default function ProfilePage({ userId }) {
  return (
    <Profile
      userId={userId}
      key={userId}
    />
  );
}

function Profile({ userId }) {
  // ✅ This and any other state below will reset on key change automatically
  const [comment, setComment] = useState('');
  // ...
}
```

通常，当同一组件在相同位置渲染时，React 会保留 state。**通过把 `userId` 作为 `key` 传给 `Profile` 组件，你要求 React 将具有不同 `userId` 的两个 `Profile` 组件视为两个不应该共享任何 state 的不同组件。** 每当 key（你已经将其设为 `userId`）发生变化时，React 就会重新创建 DOM，并[重置 `Profile` 组件及其所有子组件的 state](/zh-doc-react/learn/preserving-and-resetting-state/#option-2-resetting-state-with-a-key)。现在，在用户主页间导航时，`comment` 输入框会自动清空。

请注意，此示例中仅导出了外层 `ProfilePage` 组件，项目中的其他文件只能看到这个组件。渲染 `ProfilePage` 的组件不必为它传入 key，只需将 `userId` 作为普通 prop 传入即可。至于 `ProfilePage` 将它作为 `key` 传给内层 `Profile` 组件，这是其内部实现细节。

### prop 改变时调整部分 state {#adjusting-some-state-when-a-prop-changes}

有时，prop 发生变化时，可能只想重置或调整一部分 state，而非全部。

此 `List` 组件通过 prop 接收一个 `items` 列表，并将选中的项保存在 `selection` state 变量中。当 `items` prop 收到不同的数组时，你希望将 `selection` 重置为 `null`：

```js {expectedErrors: {'react-compiler': [7]}} {5-8}
function List({ items }) {
  const [isReverse, setIsReverse] = useState(false);
  const [selection, setSelection] = useState(null);

  // 🔴 Avoid: Adjusting state on prop change in an Effect
  useEffect(() => {
    setSelection(null);
  }, [items]);
  // ...
}
```

这样也不理想。`items` 每次改变时，`List` 及其子组件都会先用过时的 `selection` 值渲染，然后 React 更新 DOM 并运行 Effect。最后，`setSelection(null)` 调用会再次引起 `List` 及其子组件的重新渲染，整个过程又会重新执行一遍。

首先删除 Effect。改为在渲染期间直接调整 state：

```js {5-11}
function List({ items }) {
  const [isReverse, setIsReverse] = useState(false);
  const [selection, setSelection] = useState(null);

  // Better: Adjust the state while rendering
  const [prevItems, setPrevItems] = useState(items);
  if (items !== prevItems) {
    setPrevItems(items);
    setSelection(null);
  }
  // ...
}
```

这样[存储之前渲染中的信息](/zh-doc-react/reference/react/useState/#storing-information-from-previous-renders)有时很难理解，但仍比在 Effect 中更新同一个 state 更好。在上述示例中，`setSelection` 直接在渲染期间被调用。React 会在 `List` 通过 `return` 语句退出后*立即*重新渲染它。此时 React 尚未渲染 `List` 的子组件，也没有更新 DOM，因此可以让 `List` 子组件跳过使用过时 `selection` 值的渲染。

如果在渲染期间更新组件，React 会丢弃返回的 JSX 并立即重试渲染。为避免非常缓慢的级联重试，React 只允许你在渲染期间更新*同一个*组件的 state。如果在渲染期间更新其他组件的 state，将会收到错误。需要像 `items !== prevItems` 这样的条件来避免循环。你可以这样调整 state，但其他副作用（例如更改 DOM 或设置定时器）都应该保留在事件处理函数或 Effect 中，从而[保持组件纯净](/zh-doc-react/learn/keeping-components-pure/)。

**虽然这种模式比使用 Effect 效率更高，但大多数情况下组件也不应该需要它。** 无论采取哪种方式，根据 props 或其他 state 调整 state 都会使数据流更难理解和调试。请总是检查能否改为[使用 key 重置所有 state](#resetting-all-state-when-a-prop-changes)，或者[在渲染期间计算一切](#updating-state-based-on-props-or-state)。例如，不必存储（和重置）选中的*项*，而可以存储选中的*项 ID*：

```js {3-5}
function List({ items }) {
  const [isReverse, setIsReverse] = useState(false);
  const [selectedId, setSelectedId] = useState(null);
  // ✅ Best: Calculate everything during rendering
  const selection = items.find(item => item.id === selectedId) ?? null;
  // ...
}
```

现在完全不需要“调整”state。如果具有选中 ID 的项在列表中，它就维持选中状态；否则在渲染期间计算得到的 `selection` 将为 `null`，因为没有找到匹配的项。其行为有所不同，但可以说更好，因为大多数 `items` 的变化都不会破坏选中状态。

### 在事件处理函数之间共享逻辑 {#sharing-logic-between-event-handlers}

假设你有一个商品页面，其中有两个可以购买该商品的按钮（Buy 和 Checkout）。每当用户将商品加入购物车，你都希望展示一条通知。在两个按钮的点击处理函数中调用 `showNotification()` 感觉有些重复，所以你可能很想把这段逻辑放入 Effect 中：

```js {2-7}
function ProductPage({ product, addToCart }) {
  // 🔴 Avoid: Event-specific logic inside an Effect
  useEffect(() => {
    if (product.isInCart) {
      showNotification(`Added ${product.name} to the shopping cart!`);
    }
  }, [product]);

  function handleBuyClick() {
    addToCart(product);
  }

  function handleCheckoutClick() {
    addToCart(product);
    navigateTo('/checkout');
  }
  // ...
}
```

此 Effect 是不必要的，也很可能导致错误。例如，假设你的应用会在页面重新加载之间“记住”购物车。如果你将某个商品加入购物车一次后刷新页面，通知将再次出现。每次刷新该商品的页面时，它都会反复出现。这是因为在加载页面时，`product.isInCart` 已经为 `true`，所以上述 Effect 会调用 `showNotification()`。

**当你不确定某些代码应该放入 Effect 还是事件处理函数时，问自己：这段代码*为什么*需要运行？仅在组件已经展示给用户、*因此*需要运行某些代码时才使用 Effect。** 在这个例子中，通知应该因为用户*按了按钮*而出现，而不应该因为页面显示出来而出现！删除 Effect，把共享逻辑放入一个能够从两个事件处理函数同时调用的函数中：

```js {2-6,9,13}
function ProductPage({ product, addToCart }) {
  // ✅ Good: Event-specific logic is called from event handlers
  function buyProduct() {
    addToCart(product);
    showNotification(`Added ${product.name} to the shopping cart!`);
  }

  function handleBuyClick() {
    buyProduct();
  }

  function handleCheckoutClick() {
    buyProduct();
    navigateTo('/checkout');
  }
  // ...
}
```

这样既移除了不必要的 Effect，也修复了错误。

### 发送 POST 请求 {#sending-a-post-request}

此 `Form` 组件会发送两种 POST 请求。它挂载时发送一个分析事件。填写表单并点击 Submit 按钮时，会向 `/api/register` 端点发送 POST 请求：

```js {5-8,10-16}
function Form() {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');

  // ✅ Good: This logic should run because the component was displayed
  useEffect(() => {
    post('/analytics/event', { eventName: 'visit_form' });
  }, []);

  // 🔴 Avoid: Event-specific logic inside an Effect
  const [jsonToSubmit, setJsonToSubmit] = useState(null);
  useEffect(() => {
    if (jsonToSubmit !== null) {
      post('/api/register', jsonToSubmit);
    }
  }, [jsonToSubmit]);

  function handleSubmit(e) {
    e.preventDefault();
    setJsonToSubmit({ firstName, lastName });
  }
  // ...
}
```

让我们应用与前一个示例相同的判断标准。

分析事件的 POST 请求应当保留在 Effect 中。因为发送分析事件的*原因*是表单已经显示出来。（在开发环境中它会触发两次，但[请参阅这里](/zh-doc-react/learn/synchronizing-with-effects/#sending-analytics)，了解处理方法。）

然而，`/api/register` POST 请求并不是由表单的*显示*引起的。你只想在某个特定的时间点发送请求：用户按下按钮时。它仅应该发生于*那个特定交互*中。删除第二个 Effect，将 POST 请求移入事件处理函数：

```js {12-13}
function Form() {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');

  // ✅ Good: This logic runs because the component was displayed
  useEffect(() => {
    post('/analytics/event', { eventName: 'visit_form' });
  }, []);

  function handleSubmit(e) {
    e.preventDefault();
    // ✅ Good: Event-specific logic is in the event handler
    post('/api/register', { firstName, lastName });
  }
  // ...
}
```

当需要选择将某些逻辑放在事件处理函数中还是 Effect 中时，需要回答的主要问题是，从用户视角来看，它属于*哪一类逻辑*。如果逻辑由某个特定交互引发，就将其保留在事件处理函数中。如果由用户在屏幕上*看到*组件引发，就将其保留在 Effect 中。

### 链式计算 {#chains-of-computations}

有时，你可能会忍不住将多个 Effect 串联起来，每一个 Effect 都根据其他 state 来调整一部分 state：

```js {7-29}
function Game() {
  const [card, setCard] = useState(null);
  const [goldCardCount, setGoldCardCount] = useState(0);
  const [round, setRound] = useState(1);
  const [isGameOver, setIsGameOver] = useState(false);

  // 🔴 Avoid: Chains of Effects that adjust the state solely to trigger each other
  useEffect(() => {
    if (card !== null && card.gold) {
      setGoldCardCount(c => c + 1);
    }
  }, [card]);

  useEffect(() => {
    if (goldCardCount > 3) {
      setRound(r => r + 1)
      setGoldCardCount(0);
    }
  }, [goldCardCount]);

  useEffect(() => {
    if (round > 5) {
      setIsGameOver(true);
    }
  }, [round]);

  useEffect(() => {
    alert('Good game!');
  }, [isGameOver]);

  function handlePlaceCard(nextCard) {
    if (isGameOver) {
      throw Error('Game already ended.');
    } else {
      setCard(nextCard);
    }
  }

  // ...
```

这段代码有两个问题。

第一个问题是效率很低：该组件（及其子组件）不得不在链中每个 `set` 调用之间重新渲染。上述示例在最坏的情况下（`setCard` → 渲染 → `setGoldCardCount` → 渲染 → `setRound` → 渲染 → `setIsGameOver` → 渲染），下方的组件树会产生三次不必要的重新渲染。

第二个问题是，即使没有性能问题，随着代码演进，你也会遇到编写的“链条”不再符合新需求的情况。假设你要添加一种逐步浏览游戏操作历史的方式，可以将每个 state 变量更新为过去的值来实现。不过，把 `card` state 设置为过去的某个值会再次触发 Effect 链，并改变你正在展示的数据。这样的代码往往僵化且脆弱。

在这种情况下，最好在渲染期间尽可能计算，并在事件处理函数中调整 state：

```js {6-7,14-26}
function Game() {
  const [card, setCard] = useState(null);
  const [goldCardCount, setGoldCardCount] = useState(0);
  const [round, setRound] = useState(1);

  // ✅ Calculate what you can during rendering
  const isGameOver = round > 5;

  function handlePlaceCard(nextCard) {
    if (isGameOver) {
      throw Error('Game already ended.');
    }

    // ✅ Calculate all the next state in the event handler
    setCard(nextCard);
    if (nextCard.gold) {
      if (goldCardCount < 3) {
        setGoldCardCount(goldCardCount + 1);
      } else {
        setGoldCardCount(0);
        setRound(round + 1);
        if (round === 5) {
          alert('Good game!');
        }
      }
    }
  }

  // ...
```

这种方式的效率高得多。此外，如果实现查看游戏历史的方式，现在可以将每个 state 变量设为过去某一步的值，而不会触发调整其他值的 Effect 链。如果需要在多个事件处理函数之间复用逻辑，可以[提取一个函数](#sharing-logic-between-event-handlers)，然后从这些事件处理函数中调用它。

请记住，在事件处理函数内，[state 的行为就像快照](/zh-doc-react/learn/state-as-a-snapshot/)。例如，即使调用了 `setRound(round + 1)`，`round` 变量也会反映用户点击按钮时的值。如果需要在计算中使用下一个值，请手动定义，例如 `const nextRound = round + 1`。

某些情况下，你*不能*直接在事件处理函数内计算下一个 state。例如，设想一个有多个下拉框的表单，下一个下拉框的选项取决于前一个下拉框中的选中值。此时，多个 Effect 串联才是合适的，因为你在与网络同步。

### 初始化应用 {#initializing-the-application}

某些逻辑应当只在加载应用时运行一次。

你可能很想将其放在顶层组件中的某个 Effect 内：

```js {2-6}
function App() {
  // 🔴 Avoid: Effects with logic that should only ever run once
  useEffect(() => {
    loadDataFromLocalStorage();
    checkAuthToken();
  }, []);
  // ...
}
```

不过，你很快就会发现它[在开发环境下运行两次](/zh-doc-react/learn/synchronizing-with-effects/#how-to-handle-the-effect-firing-twice-in-development)。这可能引发问题，例如某个函数本身并未设计为可以被调用两次，因此它可能会使身份验证令牌失效。总的来说，组件应该能够承受重新挂载。顶层的 `App` 组件也不例外。

尽管生产环境下实践中可能永远不会重新挂载它，但对所有组件遵循相同约束能让代码更容易移动和复用。如果某些逻辑必须*每次加载应用时运行一次*，而不是*每次组件挂载时运行一次*，可以添加一个顶层变量，用于追踪它是否已经执行过：

```js {1,5-6,10}
let didInit = false;

function App() {
  useEffect(() => {
    if (!didInit) {
      didInit = true;
      // ✅ Only runs once per app load
      loadDataFromLocalStorage();
      checkAuthToken();
    }
  }, []);
  // ...
}
```

也可以在模块初始化期间、应用渲染之前运行：

```js {1,5}
if (typeof window !== 'undefined') { // Check if we're running in the browser.
   // ✅ Only runs once per app load
  checkAuthToken();
  loadDataFromLocalStorage();
}

function App() {
  // ...
}
```

组件被导入时，顶层代码就会运行一次——即使它最终并没有被渲染。为避免在导入任意组件时出现减速或意外行为，不要过度使用这种模式。把全应用范围的初始化逻辑保留在根组件模块（如 `App.js`）或应用入口中。

### 将 state 变化通知父组件 {#notifying-parent-components-about-state-changes}

假设你在编写一个 `Toggle` 组件，其内部包含 `isOn` state，可以为 `true` 或 `false`。可以通过几种不同方式切换它（点击或拖动）。你希望 `Toggle` 的内部 state 每次发生变化时，都能通知父组件，于是暴露了一个 `onChange` 事件，并从 Effect 中调用它：

```js {4-7}
function Toggle({ onChange }) {
  const [isOn, setIsOn] = useState(false);

  // 🔴 Avoid: The onChange handler runs too late
  useEffect(() => {
    onChange(isOn);
  }, [isOn, onChange])

  function handleClick() {
    setIsOn(!isOn);
  }

  function handleDragEnd(e) {
    if (isCloserToRightEdge(e)) {
      setIsOn(true);
    } else {
      setIsOn(false);
    }
  }

  // ...
}
```

与之前类似，这并不理想。`Toggle` 先更新其 state，React 更新屏幕，随后 React 运行 Effect，调用父组件传递的 `onChange` 函数。现在父组件将更新自身的 state，启动另一轮渲染。如果能一次性完成所有事情就更好了。

删除 Effect，改为在同一个事件处理函数中更新*两个*组件的 state：

```js {5-7,11,16,18}
function Toggle({ onChange }) {
  const [isOn, setIsOn] = useState(false);

  function updateToggle(nextIsOn) {
    // ✅ Good: Perform all updates during the event that caused them
    setIsOn(nextIsOn);
    onChange(nextIsOn);
  }

  function handleClick() {
    updateToggle(!isOn);
  }

  function handleDragEnd(e) {
    if (isCloserToRightEdge(e)) {
      updateToggle(true);
    } else {
      updateToggle(false);
    }
  }

  // ...
}
```

这样，`Toggle` 组件与其父组件都在事件发生期间更新 state。React 会[批量处理](/zh-doc-react/learn/queueing-a-series-of-state-updates/)来自不同组件的更新，因此只有一轮渲染。

你甚至可以完全移除 state，转而接收父组件传递的 `isOn`：

```js {1,2}
// ✅ Also good: the component is fully controlled by its parent
function Toggle({ isOn, onChange }) {
  function handleClick() {
    onChange(!isOn);
  }

  function handleDragEnd(e) {
    if (isCloserToRightEdge(e)) {
      onChange(true);
    } else {
      onChange(false);
    }
  }

  // ...
}
```

[“提升 state”](/zh-doc-react/learn/sharing-state-between-components/)可以让父组件通过切换自身的 state 来完全控制 `Toggle`。这意味着父组件必须包含更多逻辑，但总体需要操心的 state 会更少。每当你尝试让两个不同的 state 变量保持同步时，试着改用 state 提升吧！

### 将数据传给父组件 {#passing-data-to-the-parent}

这个 `Child` 组件获取某些数据，然后通过 Effect 将数据传给 `Parent` 组件：

```js {9-14}
function Parent() {
  const [data, setData] = useState(null);
  // ...
  return <Child onFetched={setData} />;
}

function Child({ onFetched }) {
  const data = useSomeAPI();
  // 🔴 Avoid: Passing data to the parent in an Effect
  useEffect(() => {
    if (data) {
      onFetched(data);
    }
  }, [onFetched, data]);
  // ...
}
```

在 React 中，数据从父组件流向子组件。当屏幕上的某些内容不正确时，可以沿着组件链向上追踪信息来源，直到找到哪个组件传递了错误的 prop，或者拥有错误的 state。当子组件在 Effect 中更新父组件 state 时，数据流会变得很难追踪。既然子组件和父组件都需要同样的数据，那么让父组件来获取数据，然后将数据*向下传递*给子组件：

```js {4-5}
function Parent() {
  const data = useSomeAPI();
  // ...
  // ✅ Good: Passing data down to the child
  return <Child data={data} />;
}

function Child({ data }) {
  // ...
}
```

这种做法更简单，也能使数据流保持可预测性：数据从父组件向下流向子组件。

### 订阅外部 store {#subscribing-to-an-external-store}

有时，组件可能需要订阅 React state 之外的某些数据。这些数据可能来自第三方库或浏览器内置 API。由于这些数据可能在 React 不知情的情况下改变，因此你需要手动让组件订阅它。通常会使用 Effect 完成这个操作，例如：

```js {2-17}
function useOnlineStatus() {
  // Not ideal: Manual store subscription in an Effect
  const [isOnline, setIsOnline] = useState(true);
  useEffect(() => {
    function updateState() {
      setIsOnline(navigator.onLine);
    }

    updateState();

    window.addEventListener('online', updateState);
    window.addEventListener('offline', updateState);
    return () => {
      window.removeEventListener('online', updateState);
      window.removeEventListener('offline', updateState);
    };
  }, []);
  return isOnline;
}

function ChatIndicator() {
  const isOnline = useOnlineStatus();
  // ...
}
```

此处，组件订阅的是外部数据 store（本例中为浏览器的 `navigator.onLine` API）。因为服务端没有这个 API（因此无法在初次 HTML 渲染中使用它），所以 state 的初始值被设为 `true`。浏览器中这个数据 store 的值每次改变时，组件都会更新 state。

虽然使用 Effect 实现此功能很常见，但 React 有一个专门为订阅外部 store 设计的 Hook，应优先使用它。删除 Effect，将其替换为调用 [`useSyncExternalStore`](/zh-doc-react/reference/react/useSyncExternalStore/)：

```js {11-16}
function subscribe(callback) {
  window.addEventListener('online', callback);
  window.addEventListener('offline', callback);
  return () => {
    window.removeEventListener('online', callback);
    window.removeEventListener('offline', callback);
  };
}

function useOnlineStatus() {
  // ✅ Good: Subscribing to an external store with a built-in Hook
  return useSyncExternalStore(
    subscribe, // React won't resubscribe for as long as you pass the same function
    () => navigator.onLine, // How to get the value on the client
    () => true // How to get the value on the server
  );
}

function ChatIndicator() {
  const isOnline = useOnlineStatus();
  // ...
}
```

这种方式比通过 Effect 手动将可变数据与 React state 同步更不容易出错。通常，你会编写像上述 `useOnlineStatus()` 这样的自定义 Hook，这样就不必在每个组件中重复编写这段代码。[了解更多关于从 React 组件订阅外部 store 的内容](/zh-doc-react/reference/react/useSyncExternalStore/)。

### 获取数据 {#fetching-data}

很多应用都使用 Effect 启动数据获取。编写类似下面这样的数据获取 Effect 非常常见：

```js {5-10}
function SearchResults({ query }) {
  const [results, setResults] = useState([]);
  const [page, setPage] = useState(1);

  useEffect(() => {
    // 🔴 Avoid: Fetching without cleanup logic
    fetchResults(query, page).then(json => {
      setResults(json);
    });
  }, [query, page]);

  function handleNextPageClick() {
    setPage(page + 1);
  }
  // ...
}
```

你*不*需要将这次请求移入事件处理函数中。

这看起来似乎与前面你需要将逻辑移入事件处理函数的示例矛盾！不过请想一想，不是*输入事件*本身构成了获取数据的主要原因。搜索输入框往往会根据 URL 预填充，用户可能完全没有碰过输入框就进行后退和前进导航。

`page` 和 `query` 来自何处并不重要。在此组件可见期间，你希望 `results` 和当前 `page`、`query` 对应的网络数据[保持同步](/zh-doc-react/learn/synchronizing-with-effects/)。这就是它属于 Effect 的原因。

然而，上述代码中有一个错误。想象你快速输入了 `"hello"`，那么 `query` 将从 `"h"` 逐渐变成 `"he"`、`"hel"`、`"hell"` 和 `"hello"`。这将分别触发获取请求，却无法保证响应到达的顺序。例如，`"hell"` 的响应可能在 `"hello"` 的响应*之后*到达。由于它将最后调用 `setResults()`，你就会展示错误的搜索结果。这称为[“竞态条件”](https://en.wikipedia.org/wiki/Race_condition)：两个不同的请求相互“竞赛”，并按不同于预期的顺序到达。

**要修复此竞态条件，需要[添加清理函数](/zh-doc-react/learn/synchronizing-with-effects/#fetching-data)来忽略过时的响应：**

```js {5,7,9,11-13}
function SearchResults({ query }) {
  const [results, setResults] = useState([]);
  const [page, setPage] = useState(1);
  useEffect(() => {
    let ignore = false;
    fetchResults(query, page).then(json => {
      if (!ignore) {
        setResults(json);
      }
    });
    return () => {
      ignore = true;
    };
  }, [query, page]);

  function handleNextPageClick() {
    setPage(page + 1);
  }
  // ...
}
```

这可以确保在你的 Effect 获取数据时，除了最后一次请求的响应之外，所有其他响应都将被忽略。

处理竞态条件并不是实现数据获取的唯一难点。你可能还需要考虑缓存响应（这样用户可以按返回按钮即刻看到前一个界面），如何在服务端获取数据（这样首次服务端渲染的 HTML 就会包含已经获取的内容，而不是加载动画），以及如何避免网络瀑布（这样子组件就不必等待每一个父组件即可获取数据）。

**这些问题适用于任何 UI 库，而不仅仅是 React。解决它们并不简单，这也是现代[框架](/zh-doc-react/learn/creating-a-react-app/#full-stack-frameworks)在数据获取方面提供比 Effect 更高效的内置机制的原因。**

如果你不使用框架（也不愿意自行构建），而希望使用 Effect 获取数据变得更加方便，可以考虑将数据获取的逻辑提取到自定义 Hook 中，如此例：

```js {4}
function SearchResults({ query }) {
  const [page, setPage] = useState(1);
  const params = new URLSearchParams({ query, page });
  const results = useData(`/api/search?${params}`);

  function handleNextPageClick() {
    setPage(page + 1);
  }
  // ...
}

function useData(url) {
  const [data, setData] = useState(null);
  useEffect(() => {
    let ignore = false;
    fetch(url)
      .then(response => response.json())
      .then(json => {
        if (!ignore) {
          setData(json);
        }
      });
    return () => {
      ignore = true;
    };
  }, [url]);
  return data;
}
```

你也可能需要增加错误处理和追踪内容是否正在加载的逻辑。你可以自行构建这样的 Hook，或选择 React 生态中已有的众多方案。**尽管单凭这一点并不会像使用框架的内置数据获取机制那样高效，但将数据获取逻辑移入自定义 Hook 会让你之后采用高效的数据获取策略更加容易。**

通常，每当你不得不编写 Effect 时，请留意何时可以将某部分功能提取到自定义 Hook 中，并提供类似上面的 `useData` 这样为特定用途设计的更加声明式的 API。组件中直接使用的 `useEffect` 调用越少，维护应用就越容易。

:::tip[回顾]
- 如果能在渲染期间计算某些内容，就不需要 Effect。
- 要缓存开销较大的计算，可以添加 `useMemo` 而不是 `useEffect`。
- 要重置整个组件树的 state，向其传入不同的 `key`。
- 要在 prop 改变时重置某一部分 state，可以在渲染期间设置它。
- 因为组件已经*显示*而运行的代码，应放在 Effect 中，其他代码应放在事件中。
- 如果需要更新多个组件的 state，最好在同一个事件期间完成。
- 每当你尝试让不同组件中的 state 变量保持同步时，请考虑提升 state。
- 可以使用 Effect 获取数据，但需要实现清理操作来避免竞态条件。
:::

### 挑战

#### 不使用 Effect 转换数据 {#transform-data-without-effects}

下面的 `TodoList` 显示一个待办事项列表。“Show only active todos”复选框被勾选时，已完成的待办事项不会在列表中显示。无论哪些待办事项可见，底部都显示尚未完成的待办事项数量。

移除所有不必要的 state 和 Effect，简化这个组件。

```js {expectedErrors: {'react-compiler': [12, 16, 20]}}
import { useState, useEffect } from 'react';
import { initialTodos, createTodo } from './todos.js';

export default function TodoList() {
  const [todos, setTodos] = useState(initialTodos);
  const [showActive, setShowActive] = useState(false);
  const [activeTodos, setActiveTodos] = useState([]);
  const [visibleTodos, setVisibleTodos] = useState([]);
  const [footer, setFooter] = useState(null);

  useEffect(() => {
    setActiveTodos(todos.filter(todo => !todo.completed));
  }, [todos]);

  useEffect(() => {
    setVisibleTodos(showActive ? activeTodos : todos);
  }, [showActive, todos, activeTodos]);

  useEffect(() => {
    setFooter(
      <footer>
        {activeTodos.length} todos left
      </footer>
    );
  }, [activeTodos]);

  return (
    <>
      <label>
        <input
          type="checkbox"
          checked={showActive}
          onChange={e => setShowActive(e.target.checked)}
        />
        Show only active todos
      </label>
      <NewTodo onAdd={newTodo => setTodos([...todos, newTodo])} />
      <ul>
        {visibleTodos.map(todo => (
          <li key={todo.id}>
            {todo.completed ? <s>{todo.text}</s> : todo.text}
          </li>
        ))}
      </ul>
      {footer}
    </>
  );
}

function NewTodo({ onAdd }) {
  const [text, setText] = useState('');

  function handleAddClick() {
    setText('');
    onAdd(createTodo(text));
  }

  return (
    <>
      <input value={text} onChange={e => setText(e.target.value)} />
      <button onClick={handleAddClick}>
        Add
      </button>
    </>
  );
}
```

```js src/todos.js
let nextId = 0;

export function createTodo(text, completed = false) {
  return {
    id: nextId++,
    text,
    completed
  };
}

export const initialTodos = [
  createTodo('Get apples', true),
  createTodo('Get oranges', true),
  createTodo('Get carrots'),
];
```

```css
label { display: block; }
input { margin-top: 10px; }
```

:::info[交互示例]
[前往 React 官方文档进行挑战 ↗](https://react.dev/learn/you-might-not-need-an-effect#transform-data-without-effects)
:::

:::tip[提示]
如果能在渲染期间计算某些内容，就不需要 state 或更新它的 Effect。
:::

:::details[参考答案]
此示例中只存在两项不可缺少的 state：`todos` 列表和表示复选框是否被勾选的 `showActive` state 变量。其他 state 变量都是[冗余的](/zh-doc-react/learn/choosing-the-state-structure/#avoid-redundant-state)，可以改为在渲染期间计算。这包括 `footer`，它可以直接移入周围的 JSX 中。

你的最终结果应该类似于这样：

```js
import { useState } from 'react';
import { initialTodos, createTodo } from './todos.js';

export default function TodoList() {
  const [todos, setTodos] = useState(initialTodos);
  const [showActive, setShowActive] = useState(false);
  const activeTodos = todos.filter(todo => !todo.completed);
  const visibleTodos = showActive ? activeTodos : todos;

  return (
    <>
      <label>
        <input
          type="checkbox"
          checked={showActive}
          onChange={e => setShowActive(e.target.checked)}
        />
        Show only active todos
      </label>
      <NewTodo onAdd={newTodo => setTodos([...todos, newTodo])} />
      <ul>
        {visibleTodos.map(todo => (
          <li key={todo.id}>
            {todo.completed ? <s>{todo.text}</s> : todo.text}
          </li>
        ))}
      </ul>
      <footer>
        {activeTodos.length} todos left
      </footer>
    </>
  );
}

function NewTodo({ onAdd }) {
  const [text, setText] = useState('');

  function handleAddClick() {
    setText('');
    onAdd(createTodo(text));
  }

  return (
    <>
      <input value={text} onChange={e => setText(e.target.value)} />
      <button onClick={handleAddClick}>
        Add
      </button>
    </>
  );
}
```

```js src/todos.js
let nextId = 0;

export function createTodo(text, completed = false) {
  return {
    id: nextId++,
    text,
    completed
  };
}

export const initialTodos = [
  createTodo('Get apples', true),
  createTodo('Get oranges', true),
  createTodo('Get carrots'),
];
```

```css
label { display: block; }
input { margin-top: 10px; }
```

[前往 React 官方文档运行参考答案 ↗](https://react.dev/learn/you-might-not-need-an-effect#transform-data-without-effects)
:::

#### 不使用 Effect 缓存计算 {#cache-a-calculation-without-effects}

此示例中，过滤待办事项的逻辑已提取成一个称为 `getVisibleTodos()` 的独立函数。此函数内部包含 `console.log()` 调用，可以让你注意到它何时被调用。切换“Show only active todos”，观察这会导致 `getVisibleTodos()` 重新运行。这符合预期，因为切换要展示的待办事项时，可见的待办事项确实会改变。

你的任务是删除 `TodoList` 组件中重新计算 `visibleTodos` 列表的 Effect。不过，需要确保在输入框中输入时，`getVisibleTodos()` *不会*重新运行（因此也不会打印任何日志）。

:::tip[提示]
一种解决办法是添加 `useMemo` 调用来缓存可见的待办事项。还有另一种不那么明显的解决办法。
:::

```js {expectedErrors: {'react-compiler': [11]}}
import { useState, useEffect } from 'react';
import { initialTodos, createTodo, getVisibleTodos } from './todos.js';

export default function TodoList() {
  const [todos, setTodos] = useState(initialTodos);
  const [showActive, setShowActive] = useState(false);
  const [text, setText] = useState('');
  const [visibleTodos, setVisibleTodos] = useState([]);

  useEffect(() => {
    setVisibleTodos(getVisibleTodos(todos, showActive));
  }, [todos, showActive]);

  function handleAddClick() {
    setText('');
    setTodos([...todos, createTodo(text)]);
  }

  return (
    <>
      <label>
        <input
          type="checkbox"
          checked={showActive}
          onChange={e => setShowActive(e.target.checked)}
        />
        Show only active todos
      </label>
      <input value={text} onChange={e => setText(e.target.value)} />
      <button onClick={handleAddClick}>
        Add
      </button>
      <ul>
        {visibleTodos.map(todo => (
          <li key={todo.id}>
            {todo.completed ? <s>{todo.text}</s> : todo.text}
          </li>
        ))}
      </ul>
    </>
  );
}
```

```js src/todos.js
let nextId = 0;
let calls = 0;

export function getVisibleTodos(todos, showActive) {
  console.log(`getVisibleTodos() was called ${++calls} times`);
  const activeTodos = todos.filter(todo => !todo.completed);
  const visibleTodos = showActive ? activeTodos : todos;
  return visibleTodos;
}

export function createTodo(text, completed = false) {
  return {
    id: nextId++,
    text,
    completed
  };
}

export const initialTodos = [
  createTodo('Get apples', true),
  createTodo('Get oranges', true),
  createTodo('Get carrots'),
];
```

```css
label { display: block; }
input { margin-top: 10px; }
```

:::info[交互示例]
[前往 React 官方文档进行挑战 ↗](https://react.dev/learn/you-might-not-need-an-effect#cache-a-calculation-without-effects)
:::

:::details[参考答案]
移除 state 变量和 Effect，转而添加 `useMemo` 调用以缓存 `getVisibleTodos()` 的调用结果：

```js
import { useState, useMemo } from 'react';
import { initialTodos, createTodo, getVisibleTodos } from './todos.js';

export default function TodoList() {
  const [todos, setTodos] = useState(initialTodos);
  const [showActive, setShowActive] = useState(false);
  const [text, setText] = useState('');
  const visibleTodos = useMemo(
    () => getVisibleTodos(todos, showActive),
    [todos, showActive]
  );

  function handleAddClick() {
    setText('');
    setTodos([...todos, createTodo(text)]);
  }

  return (
    <>
      <label>
        <input
          type="checkbox"
          checked={showActive}
          onChange={e => setShowActive(e.target.checked)}
        />
        Show only active todos
      </label>
      <input value={text} onChange={e => setText(e.target.value)} />
      <button onClick={handleAddClick}>
        Add
      </button>
      <ul>
        {visibleTodos.map(todo => (
          <li key={todo.id}>
            {todo.completed ? <s>{todo.text}</s> : todo.text}
          </li>
        ))}
      </ul>
    </>
  );
}
```

```js src/todos.js
let nextId = 0;
let calls = 0;

export function getVisibleTodos(todos, showActive) {
  console.log(`getVisibleTodos() was called ${++calls} times`);
  const activeTodos = todos.filter(todo => !todo.completed);
  const visibleTodos = showActive ? activeTodos : todos;
  return visibleTodos;
}

export function createTodo(text, completed = false) {
  return {
    id: nextId++,
    text,
    completed
  };
}

export const initialTodos = [
  createTodo('Get apples', true),
  createTodo('Get oranges', true),
  createTodo('Get carrots'),
];
```

```css
label { display: block; }
input { margin-top: 10px; }
```

[前往 React 官方文档运行参考答案 ↗](https://react.dev/learn/you-might-not-need-an-effect#cache-a-calculation-without-effects)

这样，只有在 `todos` 或 `showActive` 改变时，才会调用 `getVisibleTodos()`。在输入框中输入内容仅会改变 `text` state 变量，因此不会触发 `getVisibleTodos()` 调用。

还有另一种不需要 `useMemo` 的解决方案。因为 `text` state 变量不可能影响待办事项列表，可以将 `NewTodo` 表单提取成一个独立组件，并把 `text` state 变量移入其中：

```js
import { useState, useMemo } from 'react';
import { initialTodos, createTodo, getVisibleTodos } from './todos.js';

export default function TodoList() {
  const [todos, setTodos] = useState(initialTodos);
  const [showActive, setShowActive] = useState(false);
  const visibleTodos = getVisibleTodos(todos, showActive);

  return (
    <>
      <label>
        <input
          type="checkbox"
          checked={showActive}
          onChange={e => setShowActive(e.target.checked)}
        />
        Show only active todos
      </label>
      <NewTodo onAdd={newTodo => setTodos([...todos, newTodo])} />
      <ul>
        {visibleTodos.map(todo => (
          <li key={todo.id}>
            {todo.completed ? <s>{todo.text}</s> : todo.text}
          </li>
        ))}
      </ul>
    </>
  );
}

function NewTodo({ onAdd }) {
  const [text, setText] = useState('');

  function handleAddClick() {
    setText('');
    onAdd(createTodo(text));
  }

  return (
    <>
      <input value={text} onChange={e => setText(e.target.value)} />
      <button onClick={handleAddClick}>
        Add
      </button>
    </>
  );
}
```

```js src/todos.js
let nextId = 0;
let calls = 0;

export function getVisibleTodos(todos, showActive) {
  console.log(`getVisibleTodos() was called ${++calls} times`);
  const activeTodos = todos.filter(todo => !todo.completed);
  const visibleTodos = showActive ? activeTodos : todos;
  return visibleTodos;
}

export function createTodo(text, completed = false) {
  return {
    id: nextId++,
    text,
    completed
  };
}

export const initialTodos = [
  createTodo('Get apples', true),
  createTodo('Get oranges', true),
  createTodo('Get carrots'),
];
```

```css
label { display: block; }
input { margin-top: 10px; }
```

[前往 React 官方文档运行第二种参考答案 ↗](https://react.dev/learn/you-might-not-need-an-effect#cache-a-calculation-without-effects)

这种方法也能满足需求。当你在输入框中输入时，只有 `text` state 变量会更新。由于 `text` state 变量位于子组件 `NewTodo` 内，父组件 `TodoList` 不会重新渲染。这就是为什么当输入内容时，`getVisibleTodos()` 不会被调用。（如果 `TodoList` 因另一个原因重新渲染，它依然会被调用。）
:::

#### 不使用 Effect 重置 state {#reset-state-without-effects}

`EditContact` 组件通过 `savedContact` prop 接收一个形如 `{ id, name, email }` 的联系人对象。试着编辑姓名和电子邮件输入框。按下 Save 时，表单上方该联系人的按钮将更新为编辑后的姓名。按下 Reset 时，表单中待保存的更改将被放弃。试用一下这个 UI，感受它的交互方式。

当使用顶部的按钮选择联系人时，表单会重置为反映该联系人的详细信息。这是由 `EditContact.js` 内部的 Effect 完成的。移除这个 Effect，找出在 `savedContact.id` 改变时重置表单的另一种方式。

```js src/App.js hidden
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
        savedContact={selectedContact}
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

```js src/ContactList.js hidden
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

```js {expectedErrors: {'react-compiler': [8, 9]}} src/EditContact.js active
import { useState, useEffect } from 'react';

export default function EditContact({ savedContact, onSave }) {
  const [name, setName] = useState(savedContact.name);
  const [email, setEmail] = useState(savedContact.email);

  useEffect(() => {
    setName(savedContact.name);
    setEmail(savedContact.email);
  }, [savedContact]);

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
          id: savedContact.id,
          name: name,
          email: email
        };
        onSave(updatedData);
      }}>
        Save
      </button>
      <button onClick={() => {
        setName(savedContact.name);
        setEmail(savedContact.email);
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
[前往 React 官方文档进行挑战 ↗](https://react.dev/learn/you-might-not-need-an-effect#reset-state-without-effects)
:::

:::tip[提示]
如果有某种方式能够告诉 React，当 `savedContact.id` 不同时，从概念上看 `EditContact` 表单就是*另一个联系人的表单*，所以不应保留 state，那就好了。你还记得这样的方式吗？
:::

:::details[参考答案]
将 `EditContact` 组件拆成两个组件。把所有表单 state 移入内层的 `EditForm` 组件中。导出外层 `EditContact` 组件，并让其将 `savedContact.id` 作为 `key` 传给内层 `EditForm` 组件。这样，每当选择不同的联系人时，内层 `EditForm` 组件就会重置全部表单 state，并重新创建 DOM。

```js src/App.js hidden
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
        savedContact={selectedContact}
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

```js src/ContactList.js hidden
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

```js src/EditContact.js active
import { useState } from 'react';

export default function EditContact(props) {
  return (
    <EditForm
      {...props}
      key={props.savedContact.id}
    />
  );
}

function EditForm({ savedContact, onSave }) {
  const [name, setName] = useState(savedContact.name);
  const [email, setEmail] = useState(savedContact.email);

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
          id: savedContact.id,
          name: name,
          email: email
        };
        onSave(updatedData);
      }}>
        Save
      </button>
      <button onClick={() => {
        setName(savedContact.name);
        setEmail(savedContact.email);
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

[前往 React 官方文档运行参考答案 ↗](https://react.dev/learn/you-might-not-need-an-effect#reset-state-without-effects)
:::

#### 不使用 Effect 提交表单 {#submit-a-form-without-effects}

这个 `Form` 组件允许向好友发送消息。提交表单时，`showForm` state 变量被设为 `false`。这触发了一个调用 `sendMessage(message)` 的 Effect，并发送消息（可以在控制台中看到）。消息发送之后，会看到一个“Thank you”对话框，其中有一个“Open chat”按钮可让你回到表单。

你的应用用户发送的消息过多。为了让聊天变得稍微困难一点，你决定让用户*先*看到“Thank you”对话框，而不是表单。将 `showForm` state 变量的初始值从 `true` 改成 `false`。刚完成这个修改，控制台就会显示发送了一条空消息。这段逻辑哪里有问题！

这个问题的根本原因是什么？如何修复？

:::tip[提示]
应该是*由于*用户看到了“Thank you”对话框，所以才发送消息？还是应该反过来？
:::

```js
import { useState, useEffect } from 'react';

export default function Form() {
  const [showForm, setShowForm] = useState(true);
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (!showForm) {
      sendMessage(message);
    }
  }, [showForm, message]);

  function handleSubmit(e) {
    e.preventDefault();
    setShowForm(false);
  }

  if (!showForm) {
    return (
      <>
        <h1>Thanks for using our services!</h1>
        <button onClick={() => {
          setMessage('');
          setShowForm(true);
        }}>
          Open chat
        </button>
      </>
    );
  }

  return (
    <form onSubmit={handleSubmit}>
      <textarea
        placeholder="Message"
        value={message}
        onChange={e => setMessage(e.target.value)}
      />
      <button type="submit" disabled={message === ''}>
        Send
      </button>
    </form>
  );
}

function sendMessage(message) {
  console.log('Sending message: ' + message);
}
```

```css
label, textarea { margin-bottom: 10px; display: block; }
```

:::info[交互示例]
[前往 React 官方文档进行挑战 ↗](https://react.dev/learn/you-might-not-need-an-effect#submit-a-form-without-effects)
:::

:::details[参考答案]
`showForm` state 变量决定展示表单还是“Thank you”对话框。但是，你并不是因为“Thank you”对话框*显示了*才发送消息。你希望因用户*提交了表单*而发送消息。删除误导性的 Effect，将 `sendMessage` 调用移入 `handleSubmit` 事件处理函数：

```js
import { useState, useEffect } from 'react';

export default function Form() {
  const [showForm, setShowForm] = useState(true);
  const [message, setMessage] = useState('');

  function handleSubmit(e) {
    e.preventDefault();
    setShowForm(false);
    sendMessage(message);
  }

  if (!showForm) {
    return (
      <>
        <h1>Thanks for using our services!</h1>
        <button onClick={() => {
          setMessage('');
          setShowForm(true);
        }}>
          Open chat
        </button>
      </>
    );
  }

  return (
    <form onSubmit={handleSubmit}>
      <textarea
        placeholder="Message"
        value={message}
        onChange={e => setMessage(e.target.value)}
      />
      <button type="submit" disabled={message === ''}>
        Send
      </button>
    </form>
  );
}

function sendMessage(message) {
  console.log('Sending message: ' + message);
}
```

```css
label, textarea { margin-bottom: 10px; display: block; }
```

[前往 React 官方文档运行参考答案 ↗](https://react.dev/learn/you-might-not-need-an-effect#submit-a-form-without-effects)

注意，在这个版本中，只有*提交表单*（这是一个事件）才会导致消息被发送。无论 `showForm` 的初始值是 `true` 还是 `false`，它都能同样正常运行。（将其设置为 `false`，会发现控制台没有额外的消息。）
:::
