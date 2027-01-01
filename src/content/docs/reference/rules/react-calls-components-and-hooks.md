---
title: "由 React 调用组件和 Hook"
slug: "reference/rules/react-calls-components-and-hooks"
original: "https://react.dev/reference/rules/react-calls-components-and-hooks"
sourceHash: "447a77adf3378683d67444b975284de3b59c635127f613b13d67391fe4b149c6"
---

<span id="react-react-calls-components-and-hooks-title"></span>

React 负责在必要时渲染组件和 Hook，从而优化用户体验。它是声明式的：你在组件逻辑中告诉 React 要渲染什么，而 React 会决定如何以最佳方式将它展示给用户。

---

## 绝不要直接调用组件函数 {#never-call-component-functions-directly}

组件只应该在 JSX 中使用。不要像普通函数一样调用它们，而应当由 React 来调用。

React 必须决定何时[在渲染期间](/zh-doc-react/reference/rules/components-and-hooks-must-be-pure/#how-does-react-run-your-code)调用你的组件函数。在 React 中，你通过 JSX 来实现这一点。

```js {2}
function BlogPost() {
  return <Layout><Article /></Layout>; // ✅ Good: Only use components in JSX
}
```

```js {expectedErrors: {'react-compiler': [2]}} {2}
function BlogPost() {
  return <Layout>{Article()}</Layout>; // 🔴 Bad: Never call them directly
}
```

如果组件包含 Hook，在循环中或根据条件直接调用组件，就很容易违反 [Hook 规则](/zh-doc-react/reference/rules/rules-of-hooks/)。

让 React 统筹渲染还可以获得多项好处：

- **组件不只是函数。** React 可以通过与组件在树中的身份相关联的 Hook，为组件加入*局部状态*等功能。
- **组件类型参与协调（reconciliation）。** 让 React 调用你的组件，也就向它提供了更多关于组件树概念结构的信息。例如，从渲染 `<Feed>` 页面切换到 `<Profile>` 页面时，React 不会尝试复用它们。
- **React 可以改善用户体验。** 例如，React 可以在组件调用之间让浏览器处理一些工作，使大型组件树的重新渲染不会阻塞主线程。
- **更好的调试体验。** 如果组件是库能够感知的一等公民，我们就能构建功能丰富的开发工具，在开发期间检查内部状态。
- **更高效的协调。** React 可以准确判断树中哪些组件需要重新渲染，哪些可以跳过，从而让应用更快、响应更灵敏。

---

## 绝不要将 Hook 作为普通值传递 {#never-pass-around-hooks-as-regular-values}

Hook 只能在组件或其他 Hook 内部调用，绝不要将其作为普通值传递。

Hook 允许你为组件加入 React 的各种功能。始终以函数的形式调用 Hook，而不要将其当作普通值传来传去。这使得*局部推理*成为可能，也就是开发者仅通过独立查看某个组件，就能理解这个组件能够做的每件事。

违反这条规则会导致 React 无法自动优化你的组件。

### 不要动态修改 Hook {#dont-dynamically-mutate-a-hook}

Hook 应当尽可能保持“静态”，也就是说不要动态修改 Hook。例如，不应该编写高阶 Hook：

```js {expectedErrors: {'react-compiler': [2, 3]}} {2}
function ChatInput() {
  const useDataWithLogging = withLogging(useData); // 🔴 Bad: don't write higher order Hooks
  const data = useDataWithLogging();
}
```

Hook 应该是不可变的，不应被修改。与其动态修改 Hook，不如创建具备所需功能的静态 Hook 版本。

```js {2,6}
function ChatInput() {
  const data = useDataWithLogging(); // ✅ Good: Create a new version of the Hook
}

function useDataWithLogging() {
  // ... Create a new version of the Hook and inline the logic here
}
```

### 不要动态使用 Hook {#dont-dynamically-use-hooks}

也不应该动态使用 Hook。例如，不要在组件中把 Hook 作为值传递，进行依赖注入：

```js {expectedErrors: {'react-compiler': [2]}} {2}
function ChatInput() {
  return <Button useData={useDataWithLogging} /> // 🔴 Bad: don't pass Hooks as props
}
```

你应该始终将 Hook 的调用直接写在该组件内，并在其中处理相关逻辑。

```js {6}
function ChatInput() {
  return <Button />
}

function Button() {
  const data = useDataWithLogging(); // ✅ Good: Use the Hook directly
}

function useDataWithLogging() {
  // If there's any conditional logic to change the Hook's behavior, it should be inlined into
  // the Hook
}
```

这样一来，`<Button />` 会更容易理解和调试。动态使用 Hook 会大幅增加应用的复杂性，妨碍局部推理，长期来看会降低团队的生产力。这也让你更容易不经意间违反 [Hook 规则](/zh-doc-react/reference/rules/rules-of-hooks/)（不得有条件地调用 Hook）。如果发现自己需要在测试中模拟组件，最好改为模拟服务器，让它返回预先准备好的数据。如果条件允许，使用端到端测试来测试应用通常也更有效。
