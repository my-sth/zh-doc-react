---
title: "purity"
slug: "reference/eslint-plugin-react-hooks/lints/purity"
original: "https://react.dev/reference/eslint-plugin-react-hooks/lints/purity"
sourceHash: "c9fc8029ce913e11a3257fa839cd6d153d1ba088183e3b618130a4472a655427"
---

<span id="purity"></span>

通过检查组件和 Hook 是否调用了已知的非纯函数，验证[组件和 Hook 的纯度](/zh-doc-react/reference/rules/components-and-hooks-must-be-pure/)。

## 规则详情 {#rule-details}

React 组件必须是纯函数：给定相同的 props，它们应始终返回相同的 JSX。如果组件在渲染期间使用 `Math.random()` 或 `Date.now()` 等函数，每次都会产生不同的输出。这会破坏 React 的假设，引发水合不匹配、记忆化不正确、行为不可预测等问题。

## 常见违规情况 {#common-violations}

一般来说，任何在输入相同时返回不同值的 API 都违反这条规则。常见的例子包括：

- `Math.random()`
- `Date.now()` / `new Date()`
- `crypto.randomUUID()`
- `performance.now()`

### 不正确的用法 {#invalid}

以下是违反这条规则的代码示例：

```js
// ❌ Math.random() in render
function Component() {
  const id = Math.random(); // Different every render
  return <div key={id}>Content</div>;
}

// ❌ Date.now() for values
function Component() {
  const timestamp = Date.now(); // Changes every render
  return <div>Created at: {timestamp}</div>;
}
```

### 正确的用法 {#valid}

以下是符合这条规则的代码示例：

```js
// ✅ Stable IDs from initial state
function Component() {
  const [id] = useState(() => crypto.randomUUID());
  return <div key={id}>Content</div>;
}
```

## 故障排查 {#troubleshooting}

### 我需要显示当前时间 {#current-time}

在渲染期间调用 `Date.now()` 会让组件变得不纯：

```js {expectedErrors: {'react-compiler': [3]}}
// ❌ Wrong: Time changes every render
function Clock() {
  return <div>Current time: {Date.now()}</div>;
}
```

请改为[将非纯函数移到渲染之外](/zh-doc-react/reference/rules/components-and-hooks-must-be-pure/#components-and-hooks-must-be-idempotent)：

```js
function Clock() {
  const [time, setTime] = useState(() => Date.now());

  useEffect(() => {
    const interval = setInterval(() => {
      setTime(Date.now());
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  return <div>Current time: {time}</div>;
}
```
