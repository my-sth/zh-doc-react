---
title: "use-memo"
slug: "reference/eslint-plugin-react-hooks/lints/use-memo"
original: "https://react.dev/reference/eslint-plugin-react-hooks/lints/use-memo"
sourceHash: "98747c0e0df31b61e249533e1fb3715b8974dbeedf0cc88115d28db0c0cd88ac"
---

<span id="use-memo"></span>

检查使用 `useMemo` Hook 时是否有返回值。更多信息参见 [`useMemo` 文档](/zh-doc-react/reference/react/useMemo/)。

## 规则详情 {#rule-details}

`useMemo` 用于计算和缓存计算成本较高的值，而不是用来处理副作用。如果没有返回值，`useMemo` 就会返回 `undefined`，这违背了它的用途，而且很可能意味着你用错了 Hook。

### 不正确的用法 {#invalid}

以下是违反这条规则的代码示例：

```js {expectedErrors: {'react-compiler': [3]}}
// ❌ No return value
function Component({ data }) {
  const processed = useMemo(() => {
    data.forEach(item => console.log(item));
    // Missing return!
  }, [data]);

  return <div>{processed}</div>; // Always undefined
}
```

### 正确的用法 {#valid}

以下是符合这条规则的代码示例：

```js
// ✅ Returns computed value
function Component({ data }) {
  const processed = useMemo(() => {
    return data.map(item => item * 2);
  }, [data]);

  return <div>{processed}</div>;
}
```

## 故障排查 {#troubleshooting}

### 我需要在依赖项变化时执行副作用 {#side-effects}

你可能会试图用 `useMemo` 来执行副作用：

```js {expectedErrors: {'react-compiler': [4]}}
// ❌ Wrong: Side effects in useMemo
function Component({user}) {
  // No return value, just side effect
  useMemo(() => {
    analytics.track('UserViewed', {userId: user.id});
  }, [user.id]);

  // Not assigned to a variable
  useMemo(() => {
    return analytics.track('UserViewed', {userId: user.id});
  }, [user.id]);
}
```

如果副作用需要响应用户交互而发生，最好把副作用和事件放在一起处理：

```js
// ✅ Good: Side effects in event handlers
function Component({user}) {
  const handleClick = () => {
    analytics.track('ButtonClicked', {userId: user.id});
    // Other click logic...
  };

  return <button onClick={handleClick}>Click me</button>;
}
```

如果副作用需要让 React state 与某个外部状态同步（或反过来同步），则使用 `useEffect`：

```js
// ✅ Good: Synchronization in useEffect
function Component({theme}) {
  useEffect(() => {
    localStorage.setItem('preferredTheme', theme);
    document.body.className = theme;
  }, [theme]);

  return <div>Current theme: {theme}</div>;
}
```
