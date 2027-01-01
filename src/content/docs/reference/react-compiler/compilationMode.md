---
title: "compilationMode"
slug: "reference/react-compiler/compilationMode"
original: "https://react.dev/reference/react-compiler/compilationMode"
sourceHash: "a740c031d806a85931feee78d9606b0fe765ae4d5828e6ce4c56ed473b16a4bf"
---

<span id="react-compilationMode-title"></span>

`compilationMode` 选项控制 React Compiler 如何选择要编译的函数。

```js
{
  compilationMode: 'infer' // or 'annotation', 'syntax', 'all'
}
```

## 参考 {#reference}

### `compilationMode` {#compilationmode}

控制 React Compiler 确定哪些函数需要优化的策略。

#### 类型 {#type}

```
'infer' | 'syntax' | 'annotation' | 'all'
```

#### 默认值 {#default-value}

`'infer'`

#### 选项 {#options}

- **`'infer'`**（默认）：编译器采用智能启发式规则识别 React 组件和 Hook：
  - 使用 `"use memo"` 指令显式标注的函数
  - 名称符合组件（PascalCase）或 Hook（`use` 前缀）的命名规则，并且创建 JSX 和/或调用其他 Hook 的函数
- **`'annotation'`**：只编译用 `"use memo"` 指令显式标记的函数。适合渐进式采用。
- **`'syntax'`**：只编译使用 Flow [component](https://flow.org/en/docs/react/component-syntax/) 和 [hook](https://flow.org/en/docs/react/hook-syntax/) 语法的组件和 Hook。
- **`'all'`**：编译所有顶层函数。不推荐使用，因为可能会编译非 React 函数。

#### 注意事项 {#caveats}

- `'infer'` 模式要求函数遵循 React 命名约定才能被识别。
- `'all'` 模式可能编译工具函数，进而对性能产生负面影响。
- `'syntax'` 模式需要 Flow，不适用于 TypeScript。
- 无论采用什么模式，带有 `"use no memo"` 指令的函数始终会被跳过。

## 用法 {#usage}

### 默认推断模式 {#default-inference-mode}

默认的 `'infer'` 模式适用于大多数遵循 React 约定的代码库：

```js
{
  compilationMode: 'infer'
}
```

在此模式下，以下函数会被编译：

```js
// ✅ Compiled: Named like a component + returns JSX
function Button(props) {
  return <button>{props.label}</button>;
}

// ✅ Compiled: Named like a hook + calls hooks
function useCounter() {
  const [count, setCount] = useState(0);
  return [count, setCount];
}

// ✅ Compiled: Explicit directive
function expensiveCalculation(data) {
  "use memo";
  return data.reduce(/* ... */);
}

// ❌ Not compiled: Not a component/hook pattern
function calculateTotal(items) {
  return items.reduce((a, b) => a + b, 0);
}
```

### 使用标注模式渐进式采用 {#incremental-adoption}

如需逐步迁移，可使用 `'annotation'` 模式，仅编译标记过的函数：

```js
{
  compilationMode: 'annotation'
}
```

然后显式标记需要编译的函数：

```js
// Only this function will be compiled
function ExpensiveList(props) {
  "use memo";
  return (
    <ul>
      {props.items.map(item => (
        <li key={item.id}>{item.name}</li>
      ))}
    </ul>
  );
}

// This won't be compiled without the directive
function NormalComponent(props) {
  return <div>{props.content}</div>;
}
```

### 使用 Flow 语法模式 {#flow-syntax-mode}

如果你的代码库使用 Flow 而不是 TypeScript：

```js
{
  compilationMode: 'syntax'
}
```

然后使用 Flow 的组件语法：

```js
// Compiled: Flow component syntax
component Button(label: string) {
  return <button>{label}</button>;
}

// Compiled: Flow hook syntax
hook useCounter(initial: number) {
  const [count, setCount] = useState(initial);
  return [count, setCount];
}

// Not compiled: Regular function syntax
function helper(data) {
  return process(data);
}
```

### 排除特定函数 {#opting-out}

无论使用哪种编译模式，都可以通过 `"use no memo"` 跳过编译：

```js
function ComponentWithSideEffects() {
  "use no memo"; // Prevent compilation

  // This component has side effects that shouldn't be memoized
  logToAnalytics('component_rendered');

  return <div>Content</div>;
}
```

## 故障排查 {#troubleshooting}

### infer 模式下组件未被编译 {#component-not-compiled-infer}

在 `'infer'` 模式下，请确保组件遵循 React 约定：

```js
// ❌ Won't be compiled: lowercase name
function button(props) {
  return <button>{props.label}</button>;
}

// ✅ Will be compiled: PascalCase name
function Button(props) {
  return <button>{props.label}</button>;
}

// ❌ Won't be compiled: doesn't create JSX or call hooks
function useData() {
  return window.localStorage.getItem('data');
}

// ✅ Will be compiled: calls a hook
function useData() {
  const [data] = useState(() => window.localStorage.getItem('data'));
  return data;
}
```
