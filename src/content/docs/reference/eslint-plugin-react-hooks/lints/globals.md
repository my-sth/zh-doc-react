---
title: "globals"
slug: "reference/eslint-plugin-react-hooks/lints/globals"
original: "https://react.dev/reference/eslint-plugin-react-hooks/lints/globals"
sourceHash: "1f8f23b62b78a58b6bd67c54338005e3587075b325616c686e7ef113549cc119"
---

<span id="globals"></span>

检查在渲染期间是否对全局变量赋值或修改其值，这是确保[副作用必须在渲染之外运行](/zh-doc-react/reference/rules/components-and-hooks-must-be-pure/#side-effects-must-run-outside-of-render)的一部分。

## 规则详情 {#rule-details}

全局变量不受 React 控制。在渲染期间修改它们，会破坏 React 关于渲染应当是纯操作的假设。这可能导致组件在开发环境和生产环境中的行为不同，破坏 Fast Refresh（快速刷新），还会使得 React Compiler 等功能无法优化你的应用。

### 不正确的用法 {#invalid}

以下是违反这条规则的代码示例：

```js
// ❌ Global counter
let renderCount = 0;
function Component() {
  renderCount++; // Mutating global
  return <div>Count: {renderCount}</div>;
}

// ❌ Modifying window properties
function Component({userId}) {
  window.currentUser = userId; // Global mutation
  return <div>User: {userId}</div>;
}

// ❌ Global array push
const events = [];
function Component({event}) {
  events.push(event); // Mutating global array
  return <div>Events: {events.length}</div>;
}

// ❌ Cache manipulation
const cache = {};
function Component({id}) {
  if (!cache[id]) {
    cache[id] = fetchData(id); // Modifying cache during render
  }
  return <div>{cache[id]}</div>;
}
```

### 正确的用法 {#valid}

以下是符合这条规则的代码示例：

```js
// ✅ Use state for counters
function Component() {
  const [clickCount, setClickCount] = useState(0);

  const handleClick = () => {
    setClickCount(c => c + 1);
  };

  return (
    <button onClick={handleClick}>
      Clicked: {clickCount} times
    </button>
  );
}

// ✅ Use context for global values
function Component() {
  const user = useContext(UserContext);
  return <div>User: {user.id}</div>;
}

// ✅ Synchronize external state with React
function Component({title}) {
  useEffect(() => {
    document.title = title; // OK in effect
  }, [title]);

  return <div>Page: {title}</div>;
}
```
