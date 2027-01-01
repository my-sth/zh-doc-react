---
title: "rules-of-hooks"
slug: "reference/eslint-plugin-react-hooks/lints/rules-of-hooks"
original: "https://react.dev/reference/eslint-plugin-react-hooks/lints/rules-of-hooks"
sourceHash: "33f48db8cf61d05f23faf8d24321daff531f71ea0754036a89e95e70596f5139"
---

<span id="rules-of-hooks"></span>

验证组件和 Hook 是否遵循 [Hook 规则](/zh-doc-react/reference/rules/rules-of-hooks/)。

## 规则详情 {#rule-details}

React 依赖 Hook 的调用顺序来确保多次渲染之间正确保留状态。每次渲染组件时，React 都期望以完全相同的顺序调用完全相同的 Hook。如果有条件地调用 Hook，或是在循环中调用 Hook，React 就无法跟踪每个 Hook 调用对应的是哪个状态，从而引发状态错配、“Rendered fewer/more hooks than expected”（渲染的 Hook 数量比预期更少或更多）等错误。

## 常见违规情况 {#common-violations}

以下模式违反了 Hook 规则：

- **在条件判断中调用 Hook**（`if`/`else`、三元运算符、`&&`/`||`）
- **在循环中调用 Hook**（`for`、`while`、`do-while`）
- **在提前返回之后调用 Hook**
- **在回调函数或事件处理函数中调用 Hook**
- **在异步函数中调用 Hook**
- **在类的方法中调用 Hook**
- **在模块顶层调用 Hook**

:::info[注意]

### `use` Hook {#use-hook}

`use` Hook 不同于其他 React Hook。你可以在条件判断和循环中调用它：

```js
// ✅ `use` can be conditional
if (shouldFetch) {
  const data = use(fetchPromise);
}

// ✅ `use` can be in loops
for (const promise of promises) {
  results.push(use(promise));
}
```

但 `use` 仍有一些限制：

- 不能将其包裹在 try/catch 中
- 必须在组件或 Hook 内调用

了解更多：[`use` API 参考](/zh-doc-react/reference/react/use/)

:::

### 不正确的用法 {#invalid}

以下是违反这条规则的代码示例：

```js
// ❌ Hook in condition
if (isLoggedIn) {
  const [user, setUser] = useState(null);
}

// ❌ Hook after early return
if (!data) return <Loading />;
const [processed, setProcessed] = useState(data);

// ❌ Hook in callback
<button onClick={() => {
  const [clicked, setClicked] = useState(false);
}}/>

// ❌ `use` in try/catch
try {
  const data = use(promise);
} catch (e) {
  // error handling
}

// ❌ Hook at module level
const globalState = useState(0); // Outside component
```

### 正确的用法 {#valid}

以下是符合这条规则的代码示例：

```js
function Component({ isSpecial, shouldFetch, fetchPromise }) {
  // ✅ Hooks at top level
  const [count, setCount] = useState(0);
  const [name, setName] = useState('');

  if (!isSpecial) {
    return null;
  }

  if (shouldFetch) {
    // ✅ `use` can be conditional
    const data = use(fetchPromise);
    return <div>{data}</div>;
  }

  return <div>{name}: {count}</div>;
}
```

## 故障排查 {#troubleshooting}

### 我想根据某个条件获取数据 {#conditional-data-fetching}

你正在尝试有条件地调用 useEffect：

```js
// ❌ Conditional hook
if (isLoggedIn) {
  useEffect(() => {
    fetchUserData();
  }, []);
}
```

请无条件地调用 Hook，然后在其内部检查条件：

```js
// ✅ Condition inside hook
useEffect(() => {
  if (isLoggedIn) {
    fetchUserData();
  }
}, [isLoggedIn]);
```

:::info[注意]
除了在 useEffect 中获取数据之外，还有更好的方式。可以考虑使用 TanStack Query、useSWR 或 React Router 6.4+ 来获取数据。这些方案可以处理请求去重、响应缓存，并避免网络请求瀑布流。

了解更多：[获取数据](/zh-doc-react/learn/synchronizing-with-effects/#fetching-data)
:::

### 我需要针对不同场景使用不同的状态 {#conditional-state-initialization}

你正在尝试根据条件来初始化状态：

```js
// ❌ Conditional state
if (userType === 'admin') {
  const [permissions, setPermissions] = useState(adminPerms);
} else {
  const [permissions, setPermissions] = useState(userPerms);
}
```

始终调用 useState，再根据条件设置初始值：

```js
// ✅ Conditional initial value
const [permissions, setPermissions] = useState(
  userType === 'admin' ? adminPerms : userPerms
);
```

## 选项 {#options}

可以使用共享 ESLint 设置来配置自定义 Effect Hook（`eslint-plugin-react-hooks` 6.1.1 及更高版本支持）：

```js
{
  "settings": {
    "react-hooks": {
      "additionalEffectHooks": "(useMyEffect|useCustomEffect)"
    }
  }
}
```

- `additionalEffectHooks`：用于匹配需要视为 Effect 的自定义 Hook 的正则表达式模式。这允许你在自己的自定义 Effect Hook 中调用 `useEffectEvent` 及类似的事件函数。

`rules-of-hooks` 和 `exhaustive-deps` 两条规则共享此配置，从而确保所有与 Hook 相关的 lint 检查行为一致。
