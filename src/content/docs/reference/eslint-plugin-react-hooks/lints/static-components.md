---
title: "static-components"
slug: "reference/eslint-plugin-react-hooks/lints/static-components"
original: "https://react.dev/reference/eslint-plugin-react-hooks/lints/static-components"
sourceHash: "be55c407d160d743b9a76fbc7179e1e7b87865a06240d6355daec012cd37979b"
---

<span id="static-components"></span>

验证组件是否为静态定义，而不是在每次渲染时重新创建。动态重新创建的组件可能会重置 state，并引发过多的重新渲染。

## 规则详情 {#rule-details}

定义在其他组件内部的组件，会在每次渲染时重新创建。React 会把每次创建的组件视为全新的组件类型，卸载旧组件并挂载新组件，而在这一过程中会销毁所有 state 和 DOM 节点。

### 不正确的用法 {#invalid}

以下是违反这条规则的代码示例：

```js
// ❌ Component defined inside component
function Parent() {
  const ChildComponent = () => { // New component every render!
    const [count, setCount] = useState(0);
    return <button onClick={() => setCount(count + 1)}>{count}</button>;
  };

  return <ChildComponent />; // State resets every render
}

// ❌ Dynamic component creation
function Parent({type}) {
  const Component = type === 'button'
    ? () => <button>Click</button>
    : () => <div>Text</div>;

  return <Component />;
}
```

### 正确的用法 {#valid}

以下是符合这条规则的代码示例：

```js
// ✅ Components at module level
const ButtonComponent = () => <button>Click</button>;
const TextComponent = () => <div>Text</div>;

function Parent({type}) {
  const Component = type === 'button'
    ? ButtonComponent  // Reference existing component
    : TextComponent;

  return <Component />;
}
```

## 故障排查 {#troubleshooting}

### 我需要根据条件渲染不同的组件 {#conditional-components}

你可能会在组件内部定义组件，以访问局部 state：

```js {expectedErrors: {'react-compiler': [13]}}
// ❌ Wrong: Inner component to access parent state
function Parent() {
  const [theme, setTheme] = useState('light');

  function ThemedButton() { // Recreated every render!
    return (
      <button className={theme}>
        Click me
      </button>
    );
  }

  return <ThemedButton />;
}
```

请改为通过 props 传递数据：

```js
// ✅ Better: Pass props to static component
function ThemedButton({theme}) {
  return (
    <button className={theme}>
      Click me
    </button>
  );
}

function Parent() {
  const [theme, setTheme] = useState('light');
  return <ThemedButton theme={theme} />;
}
```

:::info[注意]
如果你发现自己想在其他组件内部定义组件，以便访问局部变量，这表明你应该改为传递 props。这样能让组件更易复用和测试。
:::
