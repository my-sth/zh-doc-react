---
title: "component-hook-factories"
slug: "reference/eslint-plugin-react-hooks/lints/component-hook-factories"
original: "https://react.dev/reference/eslint-plugin-react-hooks/lints/component-hook-factories"
sourceHash: "0767733e6994e599d874aebde9818119ea7047b1ef95a6e535b7835dd7c86e66"
---

<span id="component-hook-factories"></span>

检查是否有高阶函数定义了嵌套组件或 Hook。组件和 Hook 应当定义在模块顶层。

## 规则详情 {#rule-details}

在其他函数内部定义组件或 Hook，会在每次调用时创建新的实例。React 会将它们分别视为完全不同的组件，销毁并重新创建整个组件树，导致所有状态丢失，还会造成性能问题。

### 不正确的用法 {#invalid}

以下是违反这条规则的代码示例：

```js {expectedErrors: {'react-compiler': [14]}}
// ❌ Factory function creating components
function createComponent(defaultValue) {
  return function Component() {
    // ...
  };
}

// ❌ Component defined inside component
function Parent() {
  function Child() {
    // ...
  }

  return <Child />;
}

// ❌ Hook factory function
function createCustomHook(endpoint) {
  return function useData() {
    // ...
  };
}
```

### 正确的用法 {#valid}

以下是符合这条规则的代码示例：

```js
// ✅ Component defined at module level
function Component({ defaultValue }) {
  // ...
}

// ✅ Custom hook at module level
function useData(endpoint) {
  // ...
}
```

## 故障排查 {#troubleshooting}

### 我需要组件具备动态行为 {#dynamic-behavior}

你可能认为需要借助工厂函数来创建定制组件：

```js
// ❌ Wrong: Factory pattern
function makeButton(color) {
  return function Button({children}) {
    return (
      <button style={{backgroundColor: color}}>
        {children}
      </button>
    );
  };
}

const RedButton = makeButton('red');
const BlueButton = makeButton('blue');
```

请改为[将 JSX 作为 children 传递](/zh-doc-react/learn/passing-props-to-a-component/#passing-jsx-as-children)：

```js
// ✅ Better: Pass JSX as children
function Button({color, children}) {
  return (
    <button style={{backgroundColor: color}}>
      {children}
    </button>
  );
}

function App() {
  return (
    <>
      <Button color="red">Red</Button>
      <Button color="blue">Blue</Button>
    </>
  );
}
```
