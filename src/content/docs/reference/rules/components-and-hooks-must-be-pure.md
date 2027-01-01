---
title: "组件和 Hook 必须是纯函数"
slug: "reference/rules/components-and-hooks-must-be-pure"
original: "https://react.dev/reference/rules/components-and-hooks-must-be-pure"
sourceHash: "26e267b2614782614cb847a1dcf1874949e752699cd7796d14d802394e59f350"
---

<span id="react-components-and-hooks-must-be-pure-title"></span>

纯函数只进行计算，不做任何其他事情。这让代码更容易理解和调试，也让 React 能够正确地自动优化组件和 Hook。

:::info[注意]
此参考页面涉及进阶主题，需要先熟悉[保持组件纯净](/zh-doc-react/learn/keeping-components-pure/)一节介绍的概念。
:::

### 为什么纯净性如此重要？ {#why-does-purity-matter}

让 React 之所以为 *React* 的关键概念之一，就是*纯净性*。纯组件或纯 Hook 具有以下特性：

- **幂等性**：使用相同的输入运行时，[每次都会得到相同的结果](/zh-doc-react/learn/keeping-components-pure/#purity-components-as-formulas)。对组件而言，输入是 props、state 和 context；对 Hook 而言，输入是它的参数。
- **渲染期间没有副作用**：有副作用的代码应该[**与渲染分开运行**](#how-does-react-run-your-code)。例如，将它放在[事件处理函数](/zh-doc-react/learn/responding-to-events/)中，由用户与 UI 的交互引起 UI 更新；或者放在[Effect](/zh-doc-react/reference/react/useEffect/)中，在渲染之后运行。
- **不修改非局部值**：组件和 Hook 在渲染期间[绝不应修改不是在本地创建的值](#mutation)。

当渲染保持纯净时，React 就能判断哪些更新对用户更重要、应该优先展示。正是渲染的纯净性让这成为可能：由于组件[在渲染期间](#how-does-react-run-your-code)没有副作用，React 可以暂停那些不太重要的组件更新，等到以后有需要时再回来完成渲染。

具体而言，这意味着渲染逻辑可以被多次运行，从而让 React 为用户提供愉悦的使用体验。然而，如果组件存在未被跟踪的副作用，例如[在渲染期间](#how-does-react-run-your-code)修改全局变量的值，那么当 React 再次运行渲染代码时，副作用会以不符合你预期的方式触发。这往往会导致意想不到的缺陷，降低用户使用应用时的体验。你可以在[保持组件纯净一节中看到这样的例子](/zh-doc-react/learn/keeping-components-pure/#side-effects-unintended-consequences)。

#### React 如何运行你的代码？ {#how-does-react-run-your-code}

React 是声明式的：你告诉 React 要渲染*什么*，它则会决定*如何*最好地将它展示给用户。为此，React 会在几个不同阶段运行你的代码。要熟练使用 React，不必掌握这些阶段的所有细节，但整体上，你应该了解哪些代码在*渲染期间*执行，哪些在渲染之外执行。

*渲染*指的是计算 UI 的下一个版本应该是什么样子。渲染结束后，React 会将这个新的计算结果与此前用于创建 UI 上一个版本的计算结果进行比较。随后，React 仅向 [DOM](https://developer.mozilla.org/en-US/docs/Web/API/Document_Object_Model)（用户实际看到的内容）提交所需的最少变更，将其应用。最后，[Effect](/zh-doc-react/learn/synchronizing-with-effects/) 会被全部执行完毕（即一直运行，直到没有剩余的 Effect）。更详细的信息，请参阅[渲染与提交](/zh-doc-react/learn/render-and-commit/)以及 [Effect Hook](/zh-doc-react/reference/react/hooks/#effect-hooks) 的文档。

:::details[深入了解]

#### 如何判断代码是否在渲染期间运行 {#how-to-tell-if-code-runs-in-render}

有一种快速的经验判断方法，就是看看代码写在什么位置：如果像下面的示例一样写在组件顶层，就很可能在渲染期间运行。

```js {2}
function Dropdown() {
  const selectedItems = new Set(); // created during render
  // ...
}
```

事件处理函数和 Effect 不在渲染期间运行：

```js {4}
function Dropdown() {
  const selectedItems = new Set();
  const onSelect = (item) => {
    // this code is in an event handler, so it's only run when the user triggers this
    selectedItems.add(item);
  }
}
```

```js {4}
function Dropdown() {
  const selectedItems = new Set();
  useEffect(() => {
    // this code is inside of an Effect, so it only runs after rendering
    logForAnalytics(selectedItems);
  }, [selectedItems]);
}
```

:::

---

## 组件和 Hook 必须是幂等的 {#components-and-hooks-must-be-idempotent}

组件针对相同的输入（props、state 和 context），必须始终返回相同的输出。这称为*幂等性*。[幂等性](https://en.wikipedia.org/wiki/Idempotence)是随着函数式编程而广为人知的一个术语。它指的是使用相同的输入运行同一段代码时，[每次都会得到相同的结果](/zh-doc-react/learn/keeping-components-pure/)。

这意味着，为了遵守这条规则，*所有*[在渲染期间](#how-does-react-run-your-code)运行的代码也必须是幂等的。例如，下面这行代码不是幂等的（因此整个组件也不是）：

```js {2}
function Clock() {
  const time = new Date(); // 🔴 Bad: always returns a different result!
  return <span>{time.toLocaleString()}</span>
}
```

`new Date()` 不是幂等的，因为它总是返回当前日期，每次调用的结果都会变化。当你渲染上面的组件，屏幕显示的时间会一直停留在组件被渲染的那个时刻。同样，`Math.random()` 之类的函数也不是幂等的，即使输入相同，每次调用也会返回不同的结果。

这并不是说你*完全*不能使用 `new Date()` 这样的非幂等函数，而是应该避免在[渲染期间](#how-does-react-run-your-code)使用它们。在这个例子中，我们可以借助 [Effect](/zh-doc-react/reference/react/useEffect/)，将最新的日期*同步*到这个组件：

```js
import { useState, useEffect } from 'react';

function useTime() {
  // 1. Keep track of the current date's state. `useState` receives an initializer function as its
  //    initial state. It only runs once when the hook is called, so only the current date at the
  //    time the hook is called is set first.
  const [time, setTime] = useState(() => new Date());

  useEffect(() => {
    // 2. Update the current date every second using `setInterval`.
    const id = setInterval(() => {
      setTime(new Date()); // ✅ Good: non-idempotent code no longer runs in render
    }, 1000);
    // 3. Return a cleanup function so we don't leak the `setInterval` timer.
    return () => clearInterval(id);
  }, []);

  return time;
}

export default function Clock() {
  const time = useTime();
  return <span>{time.toLocaleString()}</span>;
}
```

:::info[交互示例]
[在 React 官方原文章节中运行、编辑这个时钟示例](https://react.dev/reference/rules/components-and-hooks-must-be-pure#components-and-hooks-must-be-idempotent)。
:::

将非幂等的 `new Date()` 调用包在 Effect 中，就把这项计算移到了[渲染之外](#how-does-react-run-your-code)。

如果你不需要让某个外部状态与 React 同步，而只需要响应某次用户交互进行更新，也可以考虑使用[事件处理函数](/zh-doc-react/learn/responding-to-events/)。

---

## 副作用必须在渲染之外运行 {#side-effects-must-run-outside-of-render}

[副作用](/zh-doc-react/learn/keeping-components-pure/#side-effects-unintended-consequences)不应该[在渲染期间](#how-does-react-run-your-code)运行，因为为了创造尽可能好的用户体验，React 可能多次渲染组件。

:::info[注意]
副作用（side effect）是一个比 Effect 更宽泛的概念。Effect 特指包裹在 `useEffect` 中的代码，而副作用是一个通用术语，泛指除了向调用者返回值这一主要结果以外，还会产生任何可观察影响的代码。

副作用通常写在[事件处理函数](/zh-doc-react/learn/responding-to-events/)或 Effect 中，但绝不能在渲染期间执行。
:::

虽然渲染必须保持纯净，但要让应用做一些有意义的事情（例如在屏幕上显示内容），在某些时候还是需要副作用的！这条规则的关键在于副作用不应[在渲染期间](#how-does-react-run-your-code)运行，因为 React 可能多次渲染组件。大多数情况下，你会使用[事件处理函数](/zh-doc-react/learn/responding-to-events/)处理副作用。通过事件处理函数，你明确告诉 React 这段代码不需要在渲染期间运行，从而保持渲染纯净。如果所有其他方案都已用尽，那么只在万不得已时，你也可以借助 `useEffect` 处理副作用。

### 什么时候允许修改值？ {#mutation}

#### 局部修改 {#local-mutation}

副作用的一种常见例子是修改（mutation），在 JavaScript 中，它指的是改变非[原始类型](https://developer.mozilla.org/en-US/docs/Glossary/Primitive)值。一般来说，尽管修改并不符合 React 的惯用法，但**局部**修改完全没有问题：

```js {2,7}
function FriendList({ friends }) {
  const items = []; // ✅ Good: locally created
  for (let i = 0; i < friends.length; i++) {
    const friend = friends[i];
    items.push(
      <Friend key={friend.id} friend={friend} />
    ); // ✅ Good: local mutation is okay
  }
  return <section>{items}</section>;
}
```

没必要为避免局部修改而将代码写得拐弯抹角。为了让代码更简洁，这里也可以使用 [`Array.map`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/map)，但[在渲染期间](#how-does-react-run-your-code)创建局部数组并向其中追加元素，这样做也完全没有问题。

尽管看上去我们正在修改 `items`，但关键在于修改只发生在*局部*，组件再次渲染时并不会“记住”这项修改。换句话说，`items` 只在组件本次运行期间存在。由于每次渲染 `<FriendList />` 时都会重新创建 `items`，组件始终会返回相同的结果。

反过来，如果在组件外部创建 `items`，它就会保留之前的值，并记住修改：

```js {1,7}
const items = []; // 🔴 Bad: created outside of the component
function FriendList({ friends }) {
  for (let i = 0; i < friends.length; i++) {
    const friend = friends[i];
    items.push(
      <Friend key={friend.id} friend={friend} />
    ); // 🔴 Bad: mutates a value created outside of render
  }
  return <section>{items}</section>;
}
```

当 `<FriendList />` 再次运行时，每次运行此组件都会继续把 `friends` 追加到 `items` 上，产生许多重复结果。这个版本的 `<FriendList />` [在渲染期间](#how-does-react-run-your-code)具有可观察的副作用，**违反了规则**。

#### 惰性初始化 {#lazy-initialization}

尽管惰性初始化并不完全是“纯”的，但它同样没有问题：

```js {2}
function ExpenseForm() {
  SuperCalculator.initializeIfNotReady(); // ✅ Good: if it doesn't affect other components
  // Continue rendering...
}
```

#### 修改 DOM {#changing-the-dom}

React 组件的渲染逻辑不允许包含用户可以直接观察到的副作用。换言之，仅仅调用组件函数本身，不应该导致屏幕上的内容发生变化。

```js {2}
function ProductDetailPage({ product }) {
  document.title = product.title; // 🔴 Bad: Changes the DOM
}
```

如果希望在渲染之外实现更新 `document.title` 的效果，一种方法是[让组件与 `document` 同步](/zh-doc-react/learn/synchronizing-with-effects/)。

只要多次调用某个组件是安全的，并且不会影响其他组件的渲染，React 并不在意它是否在严格的函数式编程意义上达到了百分之百的纯净。更重要的是[组件必须是幂等的](https://react.dev/reference/rules/components-and-hooks-must-be-pure)。

---

## props 和 state 是不可变的 {#props-and-state-are-immutable}

组件的 props 和 state 都是不可变的[快照](/zh-doc-react/learn/state-as-a-snapshot/)。切勿直接修改它们，而应向下传递新的 props，并使用 `useState` 提供的更新函数。

你可以把 props 和 state 的值看作在渲染之后更新的快照。因此，不要直接修改 props 或 state 变量，而是传递新的 props，或者使用提供给你的更新函数告诉 React，下次渲染该组件时需要更新 state。

### 不要修改 props {#props}

props 是不可变的。如果你修改它们，应用就会产生不一致的输出，这会让调试变得困难，因为在不同的情况下，代码可能恰好能工作，也可能无法工作。

```js {expectedErrors: {'react-compiler': [2]}} {2}
function Post({ item }) {
  item.url = new Url(item.url, base); // 🔴 Bad: never mutate props directly
  return <Link url={item.url}>{item.title}</Link>;
}
```

```js {2}
function Post({ item }) {
  const url = new Url(item.url, base); // ✅ Good: make a copy instead
  return <Link url={url}>{item.title}</Link>;
}
```

### 不要修改 state {#state}

`useState` 返回 state 变量以及用于更新该 state 的更新函数。

```js
const [stateVariable, setter] = useState(0);
```

我们需要使用 `useState` 返回的更新函数来更新 state，而不是直接原地修改 state 变量。改变 state 变量里的值并不会导致组件更新，用户会因此看到过时的 UI。使用更新函数会通知 React，state 已经改变，需要将一次重新渲染加入队列，从而更新 UI。

```js {expectedErrors: {'react-compiler': [2, 5]}} {5}
function Counter() {
  const [count, setCount] = useState(0);

  function handleClick() {
    count = count + 1; // 🔴 Bad: never mutate state directly
  }

  return (
    <button onClick={handleClick}>
      You pressed me {count} times
    </button>
  );
}
```

```js {5}
function Counter() {
  const [count, setCount] = useState(0);

  function handleClick() {
    setCount(count + 1); // ✅ Good: use the setter function returned by useState
  }

  return (
    <button onClick={handleClick}>
      You pressed me {count} times
    </button>
  );
}
```

---

## Hook 的返回值和参数都是不可变的 {#return-values-and-arguments-to-hooks-are-immutable}

一旦将值传给 Hook，就不应该再修改它们。与 JSX 中的 props 一样，值被传给 Hook 时就成为不可变的值。

```js {expectedErrors: {'react-compiler': [4]}} {4}
function useIconStyle(icon) {
  const theme = useContext(ThemeContext);
  if (icon.enabled) {
    icon.className = computeStyle(icon, theme); // 🔴 Bad: never mutate hook arguments directly
  }
  return icon;
}
```

```js {3}
function useIconStyle(icon) {
  const theme = useContext(ThemeContext);
  const newIcon = { ...icon }; // ✅ Good: make a copy instead
  if (icon.enabled) {
    newIcon.className = computeStyle(icon, theme);
  }
  return newIcon;
}
```

React 中的一个重要原则是*局部推理*：只需独立地查看组件或 Hook 的代码，就能理解它的行为。调用 Hook 时，应将其视为“黑盒”。例如，某个自定义 Hook 可能会将其参数作为依赖项，在内部对值进行记忆化：

```js {4}
function useIconStyle(icon) {
  const theme = useContext(ThemeContext);

  return useMemo(() => {
    const newIcon = { ...icon };
    if (icon.enabled) {
      newIcon.className = computeStyle(icon, theme);
    }
    return newIcon;
  }, [icon, theme]);
}
```

如果你修改了 Hook 的参数，自定义 Hook 的记忆化就会变得不正确，所以避免这样做很重要。

```js {4}
style = useIconStyle(icon);         // `style` is memoized based on `icon`
icon.enabled = false;               // Bad: 🔴 never mutate hook arguments directly
style = useIconStyle(icon);         // previously memoized result is returned
```

```js {4}
style = useIconStyle(icon);         // `style` is memoized based on `icon`
icon = { ...icon, enabled: false }; // Good: ✅ make a copy instead
style = useIconStyle(icon);         // new value of `style` is calculated
```

同理，不要修改 Hook 的返回值也很重要，因为它们可能已经被记忆化。

---

## 传给 JSX 之后的值是不可变的 {#values-are-immutable-after-being-passed-to-jsx}

不要在值已经用于 JSX 之后再修改它们。请将修改移到创建 JSX 之前。

当你在表达式中使用 JSX 时，React 可能会在组件完成渲染之前就立即对 JSX 求值。这意味着，将值传给 JSX 后再修改它们可能导致 UI 过时，因为 React 不知道需要更新组件的输出。

```js {expectedErrors: {'react-compiler': [4]}} {4}
function Page({ colour }) {
  const styles = { colour, size: "large" };
  const header = <Header styles={styles} />;
  styles.size = "small"; // 🔴 Bad: styles was already used in the JSX above
  const footer = <Footer styles={styles} />;
  return (
    <>
      {header}
      <Content />
      {footer}
    </>
  );
}
```

```js {4}
function Page({ colour }) {
  const headerStyles = { colour, size: "large" };
  const header = <Header styles={headerStyles} />;
  const footerStyles = { colour, size: "small" }; // ✅ Good: we created a new value
  const footer = <Footer styles={footerStyles} />;
  return (
    <>
      {header}
      <Content />
      {footer}
    </>
  );
}
```
