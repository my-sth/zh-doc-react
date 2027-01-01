---
title: "preserve-manual-memoization"
slug: "reference/eslint-plugin-react-hooks/lints/preserve-manual-memoization"
original: "https://react.dev/reference/eslint-plugin-react-hooks/lints/preserve-manual-memoization"
sourceHash: "7b860321c24d0717839ba8ed83decb95d3c2562d73a14541aa908483600264f3"
---

<span id="preserve-manual-memoization"></span>

验证编译器是否保留已有的手动记忆化。React Compiler 只会在其推断出的记忆化效果[达到或超过已有的手动记忆化](/zh-doc-react/learn/react-compiler/introduction/#what-should-i-do-about-usememo-usecallback-and-reactmemo)时，才编译组件和 Hook。

## 规则详情 {#rule-details}

React Compiler 会保留现有的 `useMemo`、`useCallback` 和 `React.memo` 调用。如果你对某些内容进行了手动记忆化，编译器会认为你这样做是有充分理由的，因此不会移除它。但是，不完整的依赖项会妨碍编译器理解代码的数据流，进而无法实施进一步的优化。

### 不正确的用法 {#invalid}

以下是违反这条规则的代码示例：

```js
// ❌ Missing dependencies in useMemo
function Component({ data, filter }) {
  const filtered = useMemo(
    () => data.filter(filter),
    [data] // Missing 'filter' dependency
  );

  return <List items={filtered} />;
}

// ❌ Missing dependencies in useCallback
function Component({ onUpdate, value }) {
  const handleClick = useCallback(() => {
    onUpdate(value);
  }, [onUpdate]); // Missing 'value'

  return <button onClick={handleClick}>Update</button>;
}
```

### 正确的用法 {#valid}

以下是符合这条规则的代码示例：

```js
// ✅ Complete dependencies
function Component({ data, filter }) {
  const filtered = useMemo(
    () => data.filter(filter),
    [data, filter] // All dependencies included
  );

  return <List items={filtered} />;
}

// ✅ Or let the compiler handle it
function Component({ data, filter }) {
  // No manual memoization needed
  const filtered = data.filter(filter);
  return <List items={filtered} />;
}
```

## 故障排查 {#troubleshooting}

### 我应该移除手动记忆化吗？ {#remove-manual-memoization}

你可能想知道 React Compiler 是否让手动记忆化变得不再必要：

```js
// Do I still need this?
function Component({items, sortBy}) {
  const sorted = useMemo(() => {
    return [...items].sort((a, b) => {
      return a[sortBy] - b[sortBy];
    });
  }, [items, sortBy]);

  return <List items={sorted} />;
}
```

如果使用 React Compiler，就可以安全地移除它：

```js
// ✅ Better: Let the compiler optimize
function Component({items, sortBy}) {
  const sorted = [...items].sort((a, b) => {
    return a[sortBy] - b[sortBy];
  });

  return <List items={sorted} />;
}
```
