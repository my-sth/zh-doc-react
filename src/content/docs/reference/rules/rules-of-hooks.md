---
title: "Hook 规则"
slug: "reference/rules/rules-of-hooks"
original: "https://react.dev/reference/rules/rules-of-hooks"
sourceHash: "807910d5d6430a6e292003f599095728a2026511b9433ecbca2b0b41031f1546"
---

<span id="react-rules-of-hooks-title"></span>

Hook 使用 JavaScript 函数定义，但它们代表一类特殊的、可复用的 UI 逻辑，其调用位置受到限制。

---

## 只能在顶层调用 Hook {#only-call-hooks-at-the-top-level}

在 React 中，名称以 `use` 开头的函数称为 [*Hook*](/zh-doc-react/reference/react/)。

**不要在循环、条件语句、嵌套函数或 `try`/`catch`/`finally` 代码块中调用 Hook。** 相反，始终在 React 函数的顶层使用 Hook，并放在任何提前返回之前。只有当 React 正在渲染函数组件时，才可以调用 Hook：

- ✅ 在[函数组件](/zh-doc-react/learn/your-first-component/)函数体的顶层调用 Hook。
- ✅ 在[自定义 Hook](/zh-doc-react/learn/reusing-logic-with-custom-hooks/) 函数体的顶层调用 Hook。

```js{2-3,8-9}
function Counter() {
  // ✅ Good: top-level in a function component
  const [count, setCount] = useState(0);
  // ...
}

function useWindowWidth() {
  // ✅ Good: top-level in a custom Hook
  const [width, setWidth] = useState(window.innerWidth);
  // ...
}
```

在其他任何情形下调用 Hook（以 `use` 开头的函数）都是**不受支持的**，例如：

- 🔴 不要在条件语句或循环内部调用 Hook。
- 🔴 不要在根据条件执行的 `return` 语句之后调用 Hook。
- 🔴 不要在事件处理函数中调用 Hook。
- 🔴 不要在类组件中调用 Hook。
- 🔴 不要在传递给 `useMemo`、`useReducer` 或 `useEffect` 的函数内部调用 Hook。
- 🔴 不要在 `try`/`catch`/`finally` 代码块中调用 Hook。

违反这些规则时，你可能会看到以下错误。

```js{3-4,11-12,20-21}
function Bad({ cond }) {
  if (cond) {
    // 🔴 Bad: inside a condition (to fix, move it outside!)
    const theme = useContext(ThemeContext);
  }
  // ...
}

function Bad() {
  for (let i = 0; i < 10; i++) {
    // 🔴 Bad: inside a loop (to fix, move it outside!)
    const theme = useContext(ThemeContext);
  }
  // ...
}

function Bad({ cond }) {
  if (cond) {
    return;
  }
  // 🔴 Bad: after a conditional return (to fix, move it before the return!)
  const theme = useContext(ThemeContext);
  // ...
}

function Bad() {
  function handleClick() {
    // 🔴 Bad: inside an event handler (to fix, move it outside!)
    const theme = useContext(ThemeContext);
  }
  // ...
}

function Bad() {
  const style = useMemo(() => {
    // 🔴 Bad: inside useMemo (to fix, move it outside!)
    const theme = useContext(ThemeContext);
    return createStyle(theme);
  });
  // ...
}

class Bad extends React.Component {
  render() {
    // 🔴 Bad: inside a class component (to fix, write a function component instead of a class!)
    useEffect(() => {})
    // ...
  }
}

function Bad() {
  try {
    // 🔴 Bad: inside try/catch/finally block (to fix, move it outside!)
    const [x, setX] = useState(0);
  } catch {
    const [x, setX] = useState(1);
  }
}
```

可以使用 [`eslint-plugin-react-hooks` 插件](https://www.npmjs.com/package/eslint-plugin-react-hooks)来发现这些错误。

:::info[注意]
[自定义 Hook](/zh-doc-react/learn/reusing-logic-with-custom-hooks/) *可以*调用其他 Hook（这正是自定义 Hook 的用途）。这是可行的，因为自定义 Hook 本身也应该只在函数组件渲染期间调用。
:::

---

## 只能从 React 函数中调用 Hook {#only-call-hooks-from-react-functions}

不要从普通 JavaScript 函数中调用 Hook。你可以这样做：

✅ 从 React 函数组件调用 Hook。

✅ 从[自定义 Hook](/zh-doc-react/learn/reusing-logic-with-custom-hooks/#extracting-your-own-custom-hook-from-a-component) 中调用 Hook。

遵守这条规则，可以确保组件中所有涉及 state 的逻辑都能在其源代码中清晰地看到。

```js {2,5}
function FriendList() {
  const [onlineStatus, setOnlineStatus] = useOnlineStatus(); // ✅
}

function setOnlineStatus() { // ❌ Not a component or custom Hook!
  const [onlineStatus, setOnlineStatus] = useOnlineStatus();
}
```
