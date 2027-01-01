---
title: "React 内置 Hook"
slug: "reference/react/hooks"
original: "https://react.dev/reference/react/hooks"
sourceHash: "3035459b0db69b581d337ff3f16675e37984a0b0f6dbbff579e8e8b758b16f36"
---

*Hook* 让你在组件中使用 React 的各种功能。你既可以直接使用内置 Hook，也可以把它们组合起来，编写自己的 Hook。本页列出了 React 中的全部内置 Hook。

## 状态 Hook {#state-hooks}

*状态（state）* 让组件能够[“记住”用户输入等信息](/zh-doc-react/learn/state-a-components-memory/)。例如，表单组件可以用状态保存输入值，图片画廊组件则可以保存当前选中图片的索引。

要为组件添加状态，可以使用以下 Hook：

- [`useState`](/zh-doc-react/reference/react/useState/)：声明一个可以直接更新的状态变量。
- [`useReducer`](/zh-doc-react/reference/react/useReducer/)：声明状态变量，并将更新逻辑放在一个 [reducer 函数](/zh-doc-react/learn/extracting-state-logic-into-a-reducer/)中。
- [`useOptimistic`](/zh-doc-react/reference/react/useOptimistic/)：在异步操作尚未完成时显示另一份状态。

```js
function ImageGallery() {
  const [index, setIndex] = useState(0);
  // ...
```

## Context Hook {#context-hooks}

*Context* 使组件能够[直接从较远的祖先组件接收信息，而无须逐层传递 props](/zh-doc-react/learn/passing-props-to-a-component/)。例如，应用的顶层组件可以向其下方任意深度的组件传递当前 UI 主题。

- [`useContext`](/zh-doc-react/reference/react/useContext/)：读取并订阅某个 Context。

```js
function Button() {
  const theme = useContext(ThemeContext);
  // ...
```

## Ref Hook {#ref-hooks}

*Ref* 让组件能够[保存不参与渲染的信息](/zh-doc-react/learn/referencing-values-with-refs/)，例如 DOM 节点或定时器 ID。与状态不同，更新 ref 不会导致组件重新渲染。Ref 是跳出 React 声明式范式的一条“逃生通道”，适合需要与非 React 系统协作的场景，例如调用浏览器内置 API。

- [`useRef`](/zh-doc-react/reference/react/useRef/)：声明一个 ref。可以用它保存任何值，但最常见的是保存 DOM 节点。
- [`useImperativeHandle`](/zh-doc-react/reference/react/useImperativeHandle/)：自定义组件对外暴露的 ref，通常很少用到。

```js
function Form() {
  const inputRef = useRef(null);
  // ...
```

## Effect Hook {#effect-hooks}

*Effect* 让组件能够[连接外部系统并与其保持同步](/zh-doc-react/learn/synchronizing-with-effects/)。例如网络、浏览器 DOM、动画、用其他 UI 库编写的小部件，以及其他非 React 代码。

- [`useEffect`](/zh-doc-react/reference/react/useEffect/)：将组件与某个外部系统连接起来。

```js
function ChatRoom({ roomId }) {
  useEffect(() => {
    const connection = createConnection(roomId);
    connection.connect();
    return () => connection.disconnect();
  }, [roomId]);
  // ...
```

Effect 同样是跳出 React 范式的一条“逃生通道”。不要用 Effect 来组织应用内部的数据流。如果没有与外部系统交互，[你可能根本不需要 Effect](/zh-doc-react/learn/you-might-not-need-an-effect/)。

`useEffect` 还有两种较少使用的变体，区别在于执行时机：

- [`useLayoutEffect`](/zh-doc-react/reference/react/useLayoutEffect/)：在浏览器重绘屏幕之前执行，可以在其中测量布局。
- [`useInsertionEffect`](/zh-doc-react/reference/react/useInsertionEffect/)：在 React 修改 DOM 之前执行，供库作者在此时插入动态 CSS。

也可以将事件从 Effect 中分离出来：

- [`useEffectEvent`](/zh-doc-react/reference/react/useEffectEvent/)：创建一个非响应式事件，可以在任意 Effect Hook 中触发。

## 性能 Hook {#performance-hooks}

优化重新渲染性能的一种常见方式，是跳过不必要的工作。例如，让 React 复用缓存的计算结果，或者在数据没有变化时跳过某次重新渲染。

要跳过不必要的计算和重新渲染，可以使用以下 Hook：

- [`useMemo`](/zh-doc-react/reference/react/useMemo/)：缓存开销较大的计算结果。
- [`useCallback`](/zh-doc-react/reference/react/useCallback/)：缓存函数定义，再将它传递给已经进行优化的子组件。

```js
function TodoList({ todos, tab, theme }) {
  const visibleTodos = useMemo(() => filterTodos(todos, tab), [todos, tab]);
  // ...
}
```

有些情况下无法跳过重新渲染，因为界面确实需要更新。此时，可以把必须同步执行的阻塞性更新（例如往输入框中打字）与不需要阻塞界面的更新（例如更新图表）分离开来，以改善响应性能。

可以使用以下 Hook 为渲染设置优先级：

- [`useTransition`](/zh-doc-react/reference/react/useTransition/)：将一次状态转换标记为非阻塞，使其他更新可以打断它。
- [`useDeferredValue`](/zh-doc-react/reference/react/useDeferredValue/)：延后更新界面中非关键的部分，优先更新其他部分。

## 其他 Hook {#other-hooks}

这些 Hook 主要对库作者有用，在业务应用代码中不常见。

- [`useDebugValue`](/zh-doc-react/reference/react/useDebugValue/)：自定义 React DevTools 为你的自定义 Hook 显示的标签。
- [`useId`](/zh-doc-react/reference/react/useId/)：为组件生成与自身关联的唯一 ID，通常用于无障碍 API。
- [`useSyncExternalStore`](/zh-doc-react/reference/react/useSyncExternalStore/)：让组件订阅外部状态存储（store）。
- [`useActionState`](/zh-doc-react/reference/react/useActionState/)：管理 Action 的状态。

## 自定义 Hook {#your-own-hooks}

你也可以使用普通 JavaScript 函数[定义自己的自定义 Hook](/zh-doc-react/learn/reusing-logic-with-custom-hooks/#extracting-your-own-custom-hook-from-a-component)。
