---
title: "PureComponent"
slug: "reference/react/PureComponent"
original: "https://react.dev/reference/react/PureComponent"
sourceHash: "53869e702fef44d6ed1d7e9446c597c371fbe19f582db9f50071f282b50c31bc"
---

<span id="react-purecomponent-title"></span>

:::warning[陷阱]
我们建议使用函数而不是类来定义组件。[了解如何迁移。](#alternatives)
:::

`PureComponent` 与 [`Component`](/zh-doc-react/reference/react/Component/) 类似，但会在 props 和 state 相同时跳过重新渲染。React 仍然支持类组件，不过我们不建议在新代码中使用它们。

```js
class Greeting extends PureComponent {
  render() {
    return <h1>Hello, {this.props.name}!</h1>;
  }
}
```

## 参考 {#reference}

### `PureComponent` {#purecomponent}

如果希望类组件在 props 和 state 相同时跳过重新渲染，请继承 `PureComponent` 而不是 [`Component`](/zh-doc-react/reference/react/Component/)：

```js
import { PureComponent } from 'react';

class Greeting extends PureComponent {
  render() {
    return <h1>Hello, {this.props.name}!</h1>;
  }
}
```

`PureComponent` 是 `Component` 的子类，支持 [`Component` 的所有 API](/zh-doc-react/reference/react/Component/#reference)。继承 `PureComponent` 等价于定义一个自定义的 [`shouldComponentUpdate`](/zh-doc-react/reference/react/Component/#shouldcomponentupdate) 方法，对 props 和 state 进行浅比较。

[请参阅下面的更多示例。](#usage)

## 用法 {#usage}

### 跳过类组件不必要的重新渲染 {#skipping-unnecessary-re-renders-for-class-components}

通常，只要父组件重新渲染，React 就会重新渲染子组件。作为一种优化，你可以创建这样的组件：当父组件重新渲染时，只要其新的 props 和 state 与旧的 props 和 state 相同，React 就不会重新渲染该组件。[类组件](/zh-doc-react/reference/react/Component/) 可以通过继承 `PureComponent` 启用这一行为：

```js {1}
class Greeting extends PureComponent {
  render() {
    return <h1>Hello, {this.props.name}!</h1>;
  }
}
```

React 组件应始终具有[纯渲染逻辑](/zh-doc-react/learn/keeping-components-pure/)。也就是说，如果 props、state 和 context 都没有变化，它必须返回相同的输出。使用 `PureComponent` 相当于告诉 React，你的组件满足这一要求，因此只要 props 和 state 没有变化，React 就无须重新渲染。但是，如果组件正在使用的某个 context 发生变化，组件仍会重新渲染。

在这个示例中，注意 `Greeting` 组件会在 `name` 变化时重新渲染（因为它是组件的一个 prop），但不会在 `address` 变化时重新渲染（因为它没有作为 prop 传给 `Greeting`）：

```js
import { PureComponent, useState } from 'react';

class Greeting extends PureComponent {
  render() {
    console.log("Greeting was rendered at", new Date().toLocaleTimeString());
    return <h3>Hello{this.props.name && ', '}{this.props.name}!</h3>;
  }
}

export default function MyApp() {
  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  return (
    <>
      <label>
        Name{': '}
        <input value={name} onChange={e => setName(e.target.value)} />
      </label>
      <label>
        Address{': '}
        <input value={address} onChange={e => setAddress(e.target.value)} />
      </label>
      <Greeting name={name} />
    </>
  );
}
```

```css
label {
  display: block;
  margin-bottom: 16px;
}
```

:::info[交互示例]
[在 React 官方原文章节中运行、编辑此示例](https://react.dev/reference/react/PureComponent#skipping-unnecessary-re-renders-for-class-components)。
:::

:::warning[陷阱]
我们建议使用函数而不是类来定义组件。[了解如何迁移。](#alternatives)
:::

## 替代方案 {#alternatives}

### 从 PureComponent 类组件迁移为函数组件 {#migrating-from-a-purecomponent-class-component-to-a-function}

我们建议在新代码中使用函数组件而不是[类组件](/zh-doc-react/reference/react/Component/)。如果已有一些使用 `PureComponent` 的类组件，可以按下述方式转换。下面是原始代码：

```js
import { PureComponent, useState } from 'react';

class Greeting extends PureComponent {
  render() {
    console.log("Greeting was rendered at", new Date().toLocaleTimeString());
    return <h3>Hello{this.props.name && ', '}{this.props.name}!</h3>;
  }
}

export default function MyApp() {
  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  return (
    <>
      <label>
        Name{': '}
        <input value={name} onChange={e => setName(e.target.value)} />
      </label>
      <label>
        Address{': '}
        <input value={address} onChange={e => setAddress(e.target.value)} />
      </label>
      <Greeting name={name} />
    </>
  );
}
```

```css
label {
  display: block;
  margin-bottom: 16px;
}
```

:::info[交互示例]
[在 React 官方原文章节中运行、编辑原类组件示例](https://react.dev/reference/react/PureComponent#migrating-from-a-purecomponent-class-component-to-a-function)。
:::

当你[将这个组件从类组件转换为函数组件](/zh-doc-react/reference/react/Component/#alternatives)时，使用 [`memo`](/zh-doc-react/reference/react/memo/) 包裹它：

```js
import { memo, useState } from 'react';

const Greeting = memo(function Greeting({ name }) {
  console.log("Greeting was rendered at", new Date().toLocaleTimeString());
  return <h3>Hello{name && ', '}{name}!</h3>;
});

export default function MyApp() {
  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  return (
    <>
      <label>
        Name{': '}
        <input value={name} onChange={e => setName(e.target.value)} />
      </label>
      <label>
        Address{': '}
        <input value={address} onChange={e => setAddress(e.target.value)} />
      </label>
      <Greeting name={name} />
    </>
  );
}
```

```css
label {
  display: block;
  margin-bottom: 16px;
}
```

:::info[交互示例]
[在 React 官方原文章节中运行、编辑迁移后的函数组件示例](https://react.dev/reference/react/PureComponent#migrating-from-a-purecomponent-class-component-to-a-function)。
:::

:::info[注意]
与 `PureComponent` 不同，[`memo`](/zh-doc-react/reference/react/memo/) 不会比较新的 state 和旧的 state。在函数组件中，即使没有使用 `memo`，用相同的 state 调用 [`set` 函数](/zh-doc-react/reference/react/useState/#setstate)，[默认就已经能够阻止重新渲染](/zh-doc-react/reference/react/memo/#updating-a-memoized-component-using-state)。
:::
