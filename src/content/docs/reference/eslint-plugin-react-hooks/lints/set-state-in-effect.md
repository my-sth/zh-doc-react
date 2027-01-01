---
title: "set-state-in-effect"
slug: "reference/eslint-plugin-react-hooks/lints/set-state-in-effect"
original: "https://react.dev/reference/eslint-plugin-react-hooks/lints/set-state-in-effect"
sourceHash: "afe16938ffa5fb25cdd5820651b537d183b222bcee2d84cb5f4804579d3c63fe"
---

<span id="set-state-in-effect"></span>

检查是否在 Effect 中同步调用了 setState，从而避免可能降低性能的重新渲染。

## 规则详情 {#rule-details}

在 Effect 内立即设置 state 会迫使 React 重新开始整个渲染周期。当你在 Effect 中更新 state 时，React 必须重新渲染组件、将更改应用到 DOM，然后再次运行 Effect。这产生了一轮额外的渲染，而在渲染期间直接转换数据，或者从 props 派生 state，就可以避免这轮渲染。请改为在组件顶层转换数据。随着 props 或 state 发生变化，这段代码自然会再次运行，而不会触发额外的渲染周期。

在 Effect 中同步调用 `setState` 会在浏览器来得及绘制之前立即触发重新渲染，造成性能问题和视觉上的卡顿。React 不得不渲染两次：第一次用于应用 state 更新，第二次则发生在 Effect 运行之后。如果只需一次渲染就能达到相同效果，这种双重渲染就是浪费。

在许多情况下，你甚至完全不需要 Effect。更多信息请参阅[你可能不需要 Effect](/zh-doc-react/learn/you-might-not-need-an-effect/)。

## 常见违规情况 {#common-violations}

这条规则可以发现以下几种不必要地同步调用 setState 的模式：

- 同步设置加载状态
- 在 Effect 中从 props 派生 state
- 在 Effect 中而非渲染期间转换数据

### 不正确的用法 {#invalid}

以下是违反这条规则的代码示例：

```js
// ❌ Synchronous setState in effect
function Component({data}) {
  const [items, setItems] = useState([]);

  useEffect(() => {
    setItems(data); // Extra render, use initial state instead
  }, [data]);
}

// ❌ Setting loading state synchronously
function Component() {
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setLoading(true); // Synchronous, causes extra render
    fetchData().then(() => setLoading(false));
  }, []);
}

// ❌ Transforming data in effect
function Component({rawData}) {
  const [processed, setProcessed] = useState([]);

  useEffect(() => {
    setProcessed(rawData.map(transform)); // Should derive in render
  }, [rawData]);
}

// ❌ Deriving state from props
function Component({selectedId, items}) {
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    setSelected(items.find(i => i.id === selectedId));
  }, [selectedId, items]);
}
```

### 正确的用法 {#valid}

以下是符合这条规则的代码示例：

```js
// ✅ setState in an effect is fine if the value comes from a ref
function Tooltip() {
  const ref = useRef(null);
  const [tooltipHeight, setTooltipHeight] = useState(0);

  useLayoutEffect(() => {
    const { height } = ref.current.getBoundingClientRect();
    setTooltipHeight(height);
  }, []);
}

// ✅ Calculate during render
function Component({selectedId, items}) {
  const selected = items.find(i => i.id === selectedId);
  return <div>{selected?.name}</div>;
}
```

**如果某个值可以从现有的 props 或 state 计算得出，就不要将它放入 state。** 请改为在渲染期间计算它。这会使代码更加快速、简单，也更不容易出错。更多信息请参阅[你可能不需要 Effect](/zh-doc-react/learn/you-might-not-need-an-effect/)。
