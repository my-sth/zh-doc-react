---
title: "error-boundaries"
slug: "reference/eslint-plugin-react-hooks/lints/error-boundaries"
original: "https://react.dev/reference/eslint-plugin-react-hooks/lints/error-boundaries"
sourceHash: "c8ce4d906304aaab09fde1b7c18a929fc67bfaebc2c973ae455186374378dae1"
---

<span id="error-boundaries"></span>

检查是否使用了错误边界（Error Boundary），而不是用 try/catch 来处理子组件中的错误。

## 规则详情 {#rule-details}

Try/catch 代码块无法捕获 React 渲染过程中发生的错误。渲染方法或 Hook 中抛出的错误会沿组件树向上冒泡。只有[错误边界](/zh-doc-react/reference/react/Component/#catching-rendering-errors-with-an-error-boundary)才能捕获这些错误。

### 不正确的用法 {#invalid}

以下是违反这条规则的代码示例：

```js {expectedErrors: {'react-compiler': [4]}}
// ❌ Try/catch won't catch render errors
function Parent() {
  try {
    return <ChildComponent />; // If this throws, catch won't help
  } catch (error) {
    return <div>Error occurred</div>;
  }
}
```

### 正确的用法 {#valid}

以下是符合这条规则的代码示例：

```js
// ✅ Using error boundary
function Parent() {
  return (
    <ErrorBoundary>
      <ChildComponent />
    </ErrorBoundary>
  );
}
```

## 故障排查 {#troubleshooting}

### 为什么 lint 检查器提示我不要在 `try`/`catch` 中包裹 `use`？ {#why-is-the-linter-telling-me-not-to-wrap-use-in-trycatch}

`use` Hook 并不像传统意义上的错误那样抛出错误，而是暂停组件的执行。当 `use` 遇到尚未解决的 Promise 时，它会挂起组件，并让 React 展示后备内容（fallback）。只有 Suspense 和错误边界才能处理这些情况。由于 `catch` 代码块根本不会运行，lint 检查器会对包裹 `use` 的 `try`/`catch` 发出警告，以免造成误解。

```js {expectedErrors: {'react-compiler': [5]}}
// ❌ Try/catch around `use` hook
function Component({promise}) {
  try {
    const data = use(promise); // Won't catch - `use` suspends, not throws
    return <div>{data}</div>;
  } catch (error) {
    return <div>Failed to load</div>; // Unreachable
  }
}

// ✅ Error boundary catches `use` errors
function App() {
  return (
    <ErrorBoundary fallback={<div>Failed to load</div>}>
      <Suspense fallback={<div>Loading...</div>}>
        <DataComponent promise={fetchData()} />
      </Suspense>
    </ErrorBoundary>
  );
}
```
