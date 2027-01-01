---
title: "exhaustive-deps"
slug: "reference/eslint-plugin-react-hooks/lints/exhaustive-deps"
original: "https://react.dev/reference/eslint-plugin-react-hooks/lints/exhaustive-deps"
sourceHash: "862baf82edb1baa020798c44693dbf946222c912fc8d1c72c3d199810689a478"
---

<span id="exhaustive-deps"></span>

验证 React Hook 的依赖项数组是否包含所有必要的依赖项。

## 规则详情 {#rule-details}

`useEffect`、`useMemo` 和 `useCallback` 等 React Hook 接受依赖项数组。如果在这些 Hook 内部引用的某个值不在依赖项数组中，当该依赖项发生变化时，React 不会重新运行 Effect 或重新计算该值。这会导致陈旧闭包（stale closure）问题，即 Hook 使用的是过时的值。

## 常见违规情况 {#common-violations}

当你试图在依赖项上“蒙骗” React，以控制 Effect 的运行时机时，往往会出现这种错误。Effect 应当让组件与外部系统保持同步。依赖项数组告诉 React Effect 使用了哪些值，从而让 React 知道何时需要重新同步。

如果你发现自己总是在和 lint 检查器较劲，很可能需要重新组织代码。参阅[移除 Effect 的依赖项](/zh-doc-react/learn/removing-effect-dependencies/)，了解具体做法。

### 不正确的用法 {#invalid}

以下是违反这条规则的代码示例：

```js
// ❌ Missing dependency
useEffect(() => {
  console.log(count);
}, []); // Missing 'count'

// ❌ Missing prop
useEffect(() => {
  fetchUser(userId);
}, []); // Missing 'userId'

// ❌ Incomplete dependencies
useMemo(() => {
  return items.sort(sortOrder);
}, [items]); // Missing 'sortOrder'
```

### 正确的用法 {#valid}

以下是符合这条规则的代码示例：

```js
// ✅ All dependencies included
useEffect(() => {
  console.log(count);
}, [count]);

// ✅ All dependencies included
useEffect(() => {
  fetchUser(userId);
}, [userId]);
```

## 故障排查 {#troubleshooting}

### 将函数添加为依赖项导致无限循环 {#function-dependency-loops}

你有一个 Effect，却在每次渲染时都创建一个新函数：

```js
// ❌ Causes infinite loop
const logItems = () => {
  console.log(items);
};

useEffect(() => {
  logItems();
}, [logItems]); // Infinite loop!
```

在大多数情况下，你并不需要这个 Effect。直接在操作发生的位置调用函数即可：

```js
// ✅ Call it from the event handler
const logItems = () => {
  console.log(items);
};

return <button onClick={logItems}>Log</button>;

// ✅ Or derive during render if there's no side effect
items.forEach(item => {
  console.log(item);
});
```

如果确实需要这个 Effect（例如订阅某个外部系统），请让依赖项保持稳定：

```js
// ✅ useCallback keeps the function reference stable
const logItems = useCallback(() => {
  console.log(items);
}, [items]);

useEffect(() => {
  logItems();
}, [logItems]);

// ✅ Or move the logic straight into the effect
useEffect(() => {
  console.log(items);
}, [items]);
```

### 仅运行一次 Effect {#effect-on-mount}

你希望在组件挂载时仅运行一次 Effect，但 lint 检查器却提示缺少依赖项：

```js
// ❌ Missing dependency
useEffect(() => {
  sendAnalytics(userId);
}, []); // Missing 'userId'
```

你可以将其加入依赖项数组（推荐）；如果确实需要只运行一次，也可以使用 ref：

```js
// ✅ Include dependency
useEffect(() => {
  sendAnalytics(userId);
}, [userId]);

// ✅ Or use a ref guard inside an effect
const sent = useRef(false);

useEffect(() => {
  if (sent.current) {
    return;
  }

  sent.current = true;
  sendAnalytics(userId);
}, [userId]);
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

- `additionalEffectHooks`：用于匹配需要检查依赖项完整性的自定义 Hook 的正则表达式模式。所有 `react-hooks` 规则共享此配置。

为保持向后兼容，这条规则也接受规则级选项：

```js
{
  "rules": {
    "react-hooks/exhaustive-deps": ["warn", {
      "additionalHooks": "(useMyCustomHook|useAnotherHook)"
    }]
  }
}
```

- `additionalHooks`：用于匹配需要检查依赖项完整性的 Hook 的正则表达式。**注意：**如果指定了此规则级选项，它会优先于共享的 `settings` 配置生效。
