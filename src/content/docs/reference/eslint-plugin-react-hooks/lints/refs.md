---
title: "refs"
slug: "reference/eslint-plugin-react-hooks/lints/refs"
original: "https://react.dev/reference/eslint-plugin-react-hooks/lints/refs"
sourceHash: "c4692c312c9a62ba8b354ea364d1765fbe088b730fbaeebbba58a4fa78d870dd"
---

<span id="refs"></span>

验证 ref 的用法是否正确，即是否避免了在渲染期间读取或写入 ref。请参阅 [`useRef()` 的用法](/zh-doc-react/reference/react/useRef/#usage)中的“陷阱”部分。

## 规则详情 {#rule-details}

ref 保存不参与渲染的值。与 state 不同，改变 ref 不会触发重新渲染。在渲染期间读取或写入 `ref.current` 会破坏 React 的预期。尝试读取 ref 时，它可能尚未初始化，其值也可能已经过时或不一致。

## 如何检测 ref {#how-it-detects-refs}

lint 检查器只会对它确定为 ref 的值应用这些规则。当编译器发现以下任意一种模式时，就会推断对应的值是 ref：

- 由 `useRef()` 或 `React.createRef()` 返回。

  ```js
  const scrollRef = useRef(null);
  ```

- 名为 `ref` 或以 `Ref` 结尾的标识符，且读取或写入其 `.current` 属性。

  ```js
  buttonRef.current = node;
  ```

- 通过 JSX 的 `ref` prop 传递（例如 `<div ref={someRef} />`）。

  ```jsx
  <input ref={inputRef} />
  ```

一旦某个值被标记为 ref，这一推断结果就会随着赋值、解构或辅助函数调用而传递。即使在另一个以 ref 为参数的函数中访问 `ref.current`，lint 检查器也能够发现违规情况。

## 常见违规情况 {#common-violations}

- 在渲染期间读取 `ref.current`
- 在渲染期间更新 ref
- 用 ref 保存本应作为 state 的值

### 不正确的用法 {#invalid}

以下是违反这条规则的代码示例：

```js
// ❌ Reading ref during render
function Component() {
  const ref = useRef(0);
  const value = ref.current; // Don't read during render
  return <div>{value}</div>;
}

// ❌ Modifying ref during render
function Component({value}) {
  const ref = useRef(null);
  ref.current = value; // Don't modify during render
  return <div />;
}
```

### 正确的用法 {#valid}

以下是符合这条规则的代码示例：

```js
// ✅ Read ref in effects/handlers
function Component() {
  const ref = useRef(null);

  useEffect(() => {
    if (ref.current) {
      console.log(ref.current.offsetWidth); // OK in effect
    }
  });

  return <div ref={ref} />;
}

// ✅ Use state for UI values
function Component() {
  const [count, setCount] = useState(0);

  return (
    <button onClick={() => setCount(count + 1)}>
      {count}
    </button>
  );
}

// ✅ Lazy initialization of ref value
function Component() {
  const ref = useRef(null);

  // Initialize only once on first use
  if (ref.current === null) {
    ref.current = expensiveComputation(); // OK - lazy initialization
  }

  const handleClick = () => {
    console.log(ref.current); // Use the initialized value
  };

  return <button onClick={handleClick}>Click</button>;
}
```

## 故障排查 {#troubleshooting}

### lint 检查器把我带有 `.current` 属性的普通对象标记为违规 {#plain-object-current}

基于名称进行判断的启发式规则有意将 `ref.current` 和 `fooRef.current` 视为真正的 ref。如果你正在设计一种自定义容器对象，请选用其他名称（例如 `box`），或者将可变值移到 state 中。重命名后，编译器不再将其推断为 ref，从而避免触发这条 lint 规则。
