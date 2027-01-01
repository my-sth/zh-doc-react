---
title: "set-state-in-render"
slug: "reference/eslint-plugin-react-hooks/lints/set-state-in-render"
original: "https://react.dev/reference/eslint-plugin-react-hooks/lints/set-state-in-render"
sourceHash: "acd48fb4d4e8d30d50fa34632a8705f8523328305bdb71c52ca9562234ac5ed1"
---

<span id="set-state-in-render"></span>

检查是否在渲染期间无条件设置 state，因为这可能触发额外渲染，甚至陷入无限渲染循环。

## 规则详情 {#rule-details}

在渲染期间无条件调用 `setState`，会在当前渲染完成之前触发另一次渲染。这会形成无限循环，导致应用崩溃。

## 常见违规情况 {#common-violations}

### 不正确的用法 {#invalid}

```js {expectedErrors: {'react-compiler': [4]}}
// ❌ Unconditional setState directly in render
function Component({value}) {
  const [count, setCount] = useState(0);
  setCount(value); // Infinite loop!
  return <div>{count}</div>;
}
```

### 正确的用法 {#valid}

```js
// ✅ Derive during render
function Component({items}) {
  const sorted = [...items].sort(); // Just calculate it in render
  return <ul>{sorted.map(/*...*/)}</ul>;
}

// ✅ Set state in event handler
function Component() {
  const [count, setCount] = useState(0);
  return (
    <button onClick={() => setCount(count + 1)}>
      {count}
    </button>
  );
}

// ✅ Derive from props instead of setting state
function Component({user}) {
  const name = user?.name || '';
  const email = user?.email || '';
  return <div>{name}</div>;
}

// ✅ Conditionally derive state from props and state from previous renders
function Component({ items }) {
  const [isReverse, setIsReverse] = useState(false);
  const [selection, setSelection] = useState(null);

  const [prevItems, setPrevItems] = useState(items);
  if (items !== prevItems) { // This condition makes it valid
    setPrevItems(items);
    setSelection(null);
  }
  // ...
}
```

## 故障排查 {#troubleshooting}

### 我想让 state 和某个 prop 保持同步 {#clamp-state-to-prop}

一种常见的问题是尝试在 state 已参与渲染后再“修正”它。假设你希望让计数器的值不超过 `max` prop：

```js
// ❌ Wrong: clamps during render
function Counter({max}) {
  const [count, setCount] = useState(0);

  if (count > max) {
    setCount(max);
  }

  return (
    <button onClick={() => setCount(count + 1)}>
      {count}
    </button>
  );
}
```

一旦 `count` 超过 `max`，就会触发无限循环。

通常，更好的方法是将这个逻辑移到事件中（也就是最初设置 state 的地方）。例如，可以在更新 state 的那一刻就限制其最大值：

```js
// ✅ Clamp when updating
function Counter({max}) {
  const [count, setCount] = useState(0);

  const increment = () => {
    setCount(current => Math.min(current + 1, max));
  };

  return <button onClick={increment}>{count}</button>;
}
```

现在，更新函数只会响应点击操作而运行，React 可以正常完成渲染，并且 `count` 永远不会超过 `max`。

在少数情况下，可能需要根据之前渲染的信息调整 state。对于这种情况，请遵循[有条件地设置 state 的模式](/zh-doc-react/reference/react/useState/#storing-information-from-previous-renders)。
