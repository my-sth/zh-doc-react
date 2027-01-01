---
title: "Component"
slug: "reference/react/Component"
original: "https://react.dev/reference/react/Component"
sourceHash: "3b7e029cbbe4720e2c0769946602128585a15638b5a7f95b92b6f7f05532a0ae"
---

<span id="react-component-title"></span>

:::warning[陷阱]
我们推荐将组件定义为函数而不是类。[查看迁移方法。](#alternatives)
:::

`Component` 是以 [JavaScript 类](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes)定义的 React 组件的基类。React 仍然支持类组件，但是我们不推荐在新代码中使用类组件。

```js
class Greeting extends Component {
  render() {
    return <h1>Hello, {this.props.name}!</h1>;
  }
}
```

---

## 参考 {#reference}

### `Component` {#component}

要将一个 React 组件定义为类，请继承内置的 `Component` 类并定义一个 [`render` 方法](#render)：

```js
import { Component } from 'react';

class Greeting extends Component {
  render() {
    return <h1>Hello, {this.props.name}!</h1>;
  }
}
```

只有 `render` 方法是必需的，其他方法都可选。

[查看下文的更多示例。](#usage)

---

### `context` {#context}

类组件的 [context](/zh-doc-react/learn/passing-data-deeply-with-context/) 可以通过 `this.context` 来访问。只有在你使用 [`static contextType`](#static-contexttype) 指定了想接收的*具体 context* 时，它才可用。

类组件一次只能读取一个 context。

```js {2,5}
class Button extends Component {
  static contextType = ThemeContext;

  render() {
    const theme = this.context;
    const className = 'button-' + theme;
    return (
      <button className={className}>
        {this.props.children}
      </button>
    );
  }
}

```

:::info[注意]
在类组件中读取 `this.context` 等同于在函数组件中调用 [`useContext`](/zh-doc-react/reference/react/useContext/)。

[查看迁移方法。](#migrating-a-component-with-context-from-a-class-to-a-function)
:::

---

### `props` {#props}

传给类组件的 props 可以通过 `this.props` 来访问。

```js {3}
class Greeting extends Component {
  render() {
    return <h1>Hello, {this.props.name}!</h1>;
  }
}

<Greeting name="Taylor" />
```

:::info[注意]
在类组件中读取 `this.props` 等同于在函数组件中[声明 props](/zh-doc-react/learn/passing-props-to-a-component/#step-2-read-props-inside-the-child-component)。

[查看迁移方法。](#migrating-a-simple-component-from-a-class-to-a-function)
:::

---

### `state` {#state}

类组件的 state 可以通过 `this.state` 来访问。`state` 字段必须是对象。不要直接修改 state。如果想改变 state，请使用新的 state 调用 `setState`。

```js {2-4,7-9,18}
class Counter extends Component {
  state = {
    age: 42,
  };

  handleAgeChange = () => {
    this.setState({
      age: this.state.age + 1
    });
  };

  render() {
    return (
      <>
        <button onClick={this.handleAgeChange}>
        Increment age
        </button>
        <p>You are {this.state.age}.</p>
      </>
    );
  }
}
```

:::info[注意]
在类组件中定义 `state` 等同于在函数组件中调用 [`useState`](/zh-doc-react/reference/react/useState/)。

[查看迁移方法。](#migrating-a-component-with-state-from-a-class-to-a-function)
:::

---

### `constructor(props)` {#constructor}

[构造函数](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes/constructor)在类组件*挂载*（添加到屏幕上）之前运行。在 React 中，构造函数通常仅用于两个目的：声明 state，以及将类的方法[绑定](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_objects/Function/bind)到类的实例上：

```js {2-6}
class Counter extends Component {
  constructor(props) {
    super(props);
    this.state = { counter: 0 };
    this.handleClick = this.handleClick.bind(this);
  }

  handleClick() {
    // ...
  }
```

如果使用现代 JavaScript 语法，则很少需要构造函数。可以改用[公共类字段语法](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes/Public_class_fields)重写上面的代码，现代浏览器和 [Babel](https://babeljs.io/) 等工具均支持这一语法：

```js {2,4}
class Counter extends Component {
  state = { counter: 0 };

  handleClick = () => {
    // ...
  }
```

构造函数不应包含任何副作用或订阅。

#### 参数 {#constructor-parameters}

- `props`：组件的初始 props。

#### 返回值 {#constructor-returns}

`constructor` 不应返回任何内容。

#### 注意事项 {#constructor-caveats}

- 不要在构造函数中运行任何副作用或订阅，应该使用 [`componentDidMount`](#componentdidmount) 来进行这些操作。

- 在构造函数内部，必须先调用 `super(props)`，再执行任何其他语句。如果不这样做，构造函数运行时 `this.props` 会是 `undefined`，这可能让人困惑并导致缺陷。

- 构造函数是唯一可以直接为 [`this.state`](#state) 赋值的地方。在其他所有方法中，必须改用 [`this.setState()`](#setstate)。不要在构造函数中调用 `setState`。

- 使用[服务端渲染](/zh-doc-react/reference/react-dom/server/)时，构造函数也会在服务端运行，然后再运行 [`render`](#render) 方法。不过，`componentDidMount` 或 `componentWillUnmount` 等生命周期方法不会在服务端运行。

- 启用[严格模式（Strict Mode）](/zh-doc-react/reference/react/StrictMode/)时，React 在开发环境下会调用两次 `constructor`，随后丢弃其中一个实例。这有助于发现不经意间引入的副作用，从而将它们移出 `constructor`。

:::info[注意]
函数组件中没有与 `constructor` 完全等效的 API。要在函数组件中声明 state，请调用 [`useState`](/zh-doc-react/reference/react/useState/)。要避免重新计算初始 state，请[将函数传给 `useState`](/zh-doc-react/reference/react/useState/#avoiding-recreating-the-initial-state)。
:::

---

### `componentDidCatch(error, info)` {#componentdidcatch}

如果定义了 `componentDidCatch`，当某个子组件（包括较远的后代组件）在渲染期间抛出错误时，React 会调用它。这让你可以在生产环境中将该错误记录到错误上报服务。

通常，它会与 [`static getDerivedStateFromError`](#static-getderivedstatefromerror) 共同使用，后者让你能够响应错误来更新 state，并向用户显示错误信息。具有这些方法的组件称为*错误边界（Error Boundary）*。

[查看示例。](#catching-rendering-errors-with-an-error-boundary)

#### 参数 {#componentdidcatch-parameters}

- `error`：被抛出的错误。在实际使用中，它通常是 [`Error`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Error) 的实例，但并不一定是，因为 JavaScript 允许用 [`throw`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/throw) 抛出任意值，包括字符串甚至 `null`。

- `info`：包含错误额外信息的对象。其 `componentStack` 字段包含堆栈跟踪信息，包括抛出错误的组件及其所有父组件的名称和源代码位置。在生产环境中，组件名称会被压缩。如果你设置了生产环境错误上报，可以像解码普通 JavaScript 错误堆栈一样，使用 sourcemap 对组件堆栈进行解码。

#### 返回值 {#componentdidcatch-returns}

`componentDidCatch` 不应返回任何内容。

#### 注意事项 {#componentdidcatch-caveats}

- 过去，常见的做法是在 `componentDidCatch` 内调用 `setState`，以更新 UI 并展示 fallback 错误信息。现在，这种方式已被弃用，推荐改为定义 [`static getDerivedStateFromError`](#static-getderivedstatefromerror)。

- React 的生产构建与开发构建在 `componentDidCatch` 处理错误的方式上稍有不同。在开发环境中，错误会冒泡到 `window`，这意味着任何 `window.onerror` 或 `window.addEventListener('error', callback)` 都会截获已被 `componentDidCatch` 捕获的错误。而在生产环境中，错误不会冒泡，这意味着任何祖先级错误处理函数只能收到没有被 `componentDidCatch` 显式捕获的错误。

:::info[注意]
函数组件中尚没有与 `componentDidCatch` 直接等效的 API。如果希望避免创建类组件，可以编写一个如上所述的 `ErrorBoundary` 组件，并在整个应用中使用它。另一种方式是使用 [`react-error-boundary`](https://github.com/bvaughn/react-error-boundary) 包，它可以帮你完成这项工作。
:::

---

### `componentDidMount()` {#componentdidmount}

如果定义了 `componentDidMount` 方法，当组件被添加（*挂载*）到屏幕上时，React 会调用它。常在这里开始获取数据、设置订阅或操作 DOM 节点。

如果实现了 `componentDidMount`，通常需要同时实现其他生命周期方法来避免缺陷。例如，如果 `componentDidMount` 读取了某些 state 或 props，就还必须实现 [`componentDidUpdate`](#componentdidupdate) 来处理它们的变化，以及 [`componentWillUnmount`](#componentwillunmount) 来清除 `componentDidMount` 所做的工作。

```js {6-8}
class ChatRoom extends Component {
  state = {
    serverUrl: 'https://localhost:1234'
  };

  componentDidMount() {
    this.setupConnection();
  }

  componentDidUpdate(prevProps, prevState) {
    if (
      this.props.roomId !== prevProps.roomId ||
      this.state.serverUrl !== prevState.serverUrl
    ) {
      this.destroyConnection();
      this.setupConnection();
    }
  }

  componentWillUnmount() {
    this.destroyConnection();
  }

  // ...
}
```

[查看更多示例。](#adding-lifecycle-methods-to-a-class-component)

#### 参数 {#componentdidmount-parameters}

`componentDidMount` 不接收任何参数。

#### 返回值 {#componentdidmount-returns}

`componentDidMount` 不应返回任何内容。

#### 注意事项 {#componentdidmount-caveats}

- 启用[严格模式](/zh-doc-react/reference/react/StrictMode/)时，在开发环境中，React 会调用 `componentDidMount`，接着立即调用 [`componentWillUnmount`](#componentwillunmount)，然后再次调用 `componentDidMount`。这有助于发现你是否忘记实现 `componentWillUnmount`，或者其逻辑是否没有完全与 `componentDidMount` 的操作“对应”。

- 虽然可以在 `componentDidMount` 中立即调用 [`setState`](#setstate)，但最好尽可能避免这么做。它会触发一次额外的渲染，但这次渲染会发生在浏览器更新屏幕之前。这样可以保证，即使在这种情况下 [`render`](#render) 被调用两次，用户也不会看到中间状态。请谨慎使用这一模式，因为它经常引起性能问题。大多数情况下，可以改为在 [`constructor`](#constructor) 中指定初始 state。不过，在模态框、提示框等场景中，如果需要先测量 DOM 节点，再渲染依赖其尺寸或位置的内容，则可能有必要采用这一模式。

:::info[注意]
在很多场景中，在类组件中同时定义 `componentDidMount`、`componentDidUpdate` 和 `componentWillUnmount`，等同于在函数组件中调用 [`useEffect`](/zh-doc-react/reference/react/useEffect/)。在少数代码必须在浏览器绘制之前运行的场景下，[`useLayoutEffect`](/zh-doc-react/reference/react/useLayoutEffect/) 更接近这种用法。

[查看迁移方法。](#migrating-a-component-with-lifecycle-methods-from-a-class-to-a-function)
:::

---

### `componentDidUpdate(prevProps, prevState, snapshot?)` {#componentdidupdate}

如果定义了 `componentDidUpdate` 方法，在组件使用更新后的 props 或 state 重新渲染之后，React 会立即调用它。初次渲染时不会调用此方法。

你可以用它在更新后操作 DOM。这也是发起网络请求的常见位置，但前提是将当前 props 与之前的 props 进行比较（例如，如果 props 没有变化，可能无需发起网络请求）。通常会将它与 [`componentDidMount`](#componentdidmount) 和 [`componentWillUnmount`](#componentwillunmount) 一起使用：

```js {10-18}
class ChatRoom extends Component {
  state = {
    serverUrl: 'https://localhost:1234'
  };

  componentDidMount() {
    this.setupConnection();
  }

  componentDidUpdate(prevProps, prevState) {
    if (
      this.props.roomId !== prevProps.roomId ||
      this.state.serverUrl !== prevState.serverUrl
    ) {
      this.destroyConnection();
      this.setupConnection();
    }
  }

  componentWillUnmount() {
    this.destroyConnection();
  }

  // ...
}
```

[查看更多示例。](#adding-lifecycle-methods-to-a-class-component)

#### 参数 {#componentdidupdate-parameters}

- `prevProps`：更新前的 props。将 `prevProps` 与 [`this.props`](#props) 进行比较，以确定发生了哪些变化。

- `prevState`：更新前的 state。将 `prevState` 与 [`this.state`](#state) 进行比较，以确定发生了哪些变化。

- `snapshot`：如果实现了 [`getSnapshotBeforeUpdate`](#getsnapshotbeforeupdate)，`snapshot` 会包含从该方法返回的值。否则它是 `undefined`。

#### 返回值 {#componentdidupdate-returns}

`componentDidUpdate` 不应返回任何内容。

#### 注意事项 {#componentdidupdate-caveats}

- 如果定义了 [`shouldComponentUpdate`](#shouldcomponentupdate) 并且其返回值为 `false`，则不会调用 `componentDidUpdate`。

- `componentDidUpdate` 内的逻辑通常应该包裹在条件判断中，将 `this.props` 与 `prevProps` 比较，并将 `this.state` 与 `prevState` 比较。否则存在引发无限循环的风险。

- 虽然可以在 `componentDidUpdate` 中立即调用 [`setState`](#setstate)，但最好尽可能避免这么做。它会触发一次额外的渲染，但这次渲染会发生在浏览器更新屏幕之前。这样可以保证，即使在这种情况下 [`render`](#render) 被调用两次，用户也不会看到中间状态。这一模式经常引起性能问题，但在模态框、提示框等少数场景中，如果需要先测量 DOM 节点，再渲染依赖其尺寸或位置的内容，可能有必要采用这一模式。

:::info[注意]
在很多场景中，在类组件中同时定义 `componentDidMount`、`componentDidUpdate` 和 `componentWillUnmount`，等同于在函数组件中调用 [`useEffect`](/zh-doc-react/reference/react/useEffect/)。在少数代码必须在浏览器绘制之前运行的场景下，[`useLayoutEffect`](/zh-doc-react/reference/react/useLayoutEffect/) 更接近这种用法。

[查看迁移方法。](#migrating-a-component-with-lifecycle-methods-from-a-class-to-a-function)
:::

---

### `componentWillMount()` {#componentwillmount}

:::warning[已弃用]
此 API 已从 `componentWillMount` 更名为 [`UNSAFE_componentWillMount`](#unsafe_componentwillmount)。旧名称已被弃用。在 React 未来的某个主版本中，将只有新名称可以使用。

运行 [`rename-unsafe-lifecycles` codemod](https://github.com/reactjs/react-codemod#rename-unsafe-lifecycles)，可自动更新你的组件。
:::

---

### `componentWillReceiveProps(nextProps)` {#componentwillreceiveprops}

:::warning[已弃用]
此 API 已从 `componentWillReceiveProps` 更名为 [`UNSAFE_componentWillReceiveProps`](#unsafe_componentwillreceiveprops)。旧名称已被弃用。在 React 未来的某个主版本中，将只有新名称可以使用。

运行 [`rename-unsafe-lifecycles` codemod](https://github.com/reactjs/react-codemod#rename-unsafe-lifecycles)，可自动更新你的组件。
:::

---

### `componentWillUpdate(nextProps, nextState)` {#componentwillupdate}

:::warning[已弃用]
此 API 已从 `componentWillUpdate` 更名为 [`UNSAFE_componentWillUpdate`](#unsafe_componentwillupdate)。旧名称已被弃用。在 React 未来的某个主版本中，将只有新名称可以使用。

运行 [`rename-unsafe-lifecycles` codemod](https://github.com/reactjs/react-codemod#rename-unsafe-lifecycles)，可自动更新你的组件。
:::

---

### `componentWillUnmount()` {#componentwillunmount}

如果定义了 `componentWillUnmount` 方法，React 会在组件从屏幕上移除（*卸载*）之前调用它。常在这里取消数据获取或移除订阅。

`componentWillUnmount` 中的逻辑应该与 [`componentDidMount`](#componentdidmount) 中的逻辑相“对应”。例如，如果 `componentDidMount` 设置了一个订阅，那么 `componentWillUnmount` 应清除该订阅。如果 `componentWillUnmount` 中的清理逻辑读取了某些 props 或 state，通常还需要实现 [`componentDidUpdate`](#componentdidupdate)，以清理与旧 props 和 state 对应的资源，例如订阅。

```js {20-22}
class ChatRoom extends Component {
  state = {
    serverUrl: 'https://localhost:1234'
  };

  componentDidMount() {
    this.setupConnection();
  }

  componentDidUpdate(prevProps, prevState) {
    if (
      this.props.roomId !== prevProps.roomId ||
      this.state.serverUrl !== prevState.serverUrl
    ) {
      this.destroyConnection();
      this.setupConnection();
    }
  }

  componentWillUnmount() {
    this.destroyConnection();
  }

  // ...
}
```

[查看更多示例。](#adding-lifecycle-methods-to-a-class-component)

#### 参数 {#componentwillunmount-parameters}

`componentWillUnmount` 不接收任何参数。

#### 返回值 {#componentwillunmount-returns}

`componentWillUnmount` 不应返回任何内容。

#### 注意事项 {#componentwillunmount-caveats}

- 启用[严格模式](/zh-doc-react/reference/react/StrictMode/)时，在开发环境中，React 会调用 [`componentDidMount`](#componentdidmount)，接着立即调用 `componentWillUnmount`，然后再次调用 `componentDidMount`。这有助于发现你是否忘记实现 `componentWillUnmount`，或者其逻辑是否没有完全与 `componentDidMount` 的操作“对应”。

:::info[注意]
在很多场景中，在类组件中同时定义 `componentDidMount`、`componentDidUpdate` 和 `componentWillUnmount`，等同于在函数组件中调用 [`useEffect`](/zh-doc-react/reference/react/useEffect/)。在少数代码必须在浏览器绘制之前运行的场景下，[`useLayoutEffect`](/zh-doc-react/reference/react/useLayoutEffect/) 更接近这种用法。

[查看迁移方法。](#migrating-a-component-with-lifecycle-methods-from-a-class-to-a-function)
:::

---

### `forceUpdate(callback?)` {#forceupdate}

强制组件重新渲染。

通常没有必要这样做。如果组件的 [`render`](#render) 方法只读取 [`this.props`](#props)、[`this.state`](#state) 或 [`this.context`](#context)，那么在该组件或其任意一个父组件中调用 [`setState`](#setstate) 时，它会自动重新渲染。但是，如果组件的 `render` 方法直接读取外部数据源，当数据源发生变化时，必须告知 React 更新用户界面。`forceUpdate` 可以实现这一点。

应尽量避免使用 `forceUpdate`，在 `render` 中只读取 `this.props` 和 `this.state`。

#### 参数 {#forceupdate-parameters}

- **可选参数** `callback`：如果指定此参数，React 会在更新提交后调用你提供的 `callback`。

#### 返回值 {#forceupdate-returns}

`forceUpdate` 不返回任何内容。

#### 注意事项 {#forceupdate-caveats}

- 如果调用 `forceUpdate`，React 不会调用 [`shouldComponentUpdate`](#shouldcomponentupdate)，而会直接重新渲染。

:::info[注意]
读取外部数据源，并在其变化时通过 `forceUpdate` 强制类组件重新渲染的做法，已被函数组件的 [`useSyncExternalStore`](/zh-doc-react/reference/react/useSyncExternalStore/) 所取代。
:::

---

### `getSnapshotBeforeUpdate(prevProps, prevState)` {#getsnapshotbeforeupdate}

如果实现了 `getSnapshotBeforeUpdate`，React 会在更新 DOM 之前立即调用它。这使得组件能够在 DOM 可能被改变之前，从中获取一些信息（例如滚动位置）。这个生命周期方法的任意返回值都会作为参数传给 [`componentDidUpdate`](#componentdidupdate)。

例如，可以在需要于更新期间保留滚动位置的聊天消息列表等 UI 中使用它：

```js {7-15,17}
class ScrollingList extends React.Component {
  constructor(props) {
    super(props);
    this.listRef = React.createRef();
  }

  getSnapshotBeforeUpdate(prevProps, prevState) {
    // Are we adding new items to the list?
    // Capture the scroll position so we can adjust scroll later.
    if (prevProps.list.length < this.props.list.length) {
      const list = this.listRef.current;
      return list.scrollHeight - list.scrollTop;
    }
    return null;
  }

  componentDidUpdate(prevProps, prevState, snapshot) {
    // If we have a snapshot value, we've just added new items.
    // Adjust scroll so these new items don't push the old ones out of view.
    // (snapshot here is the value returned from getSnapshotBeforeUpdate)
    if (snapshot !== null) {
      const list = this.listRef.current;
      list.scrollTop = list.scrollHeight - snapshot;
    }
  }

  render() {
    return (
      <div ref={this.listRef}>{/* ...contents... */}</div>
    );
  }
}
```

在上面的示例中，重要的是直接在 `getSnapshotBeforeUpdate` 内读取 `scrollHeight` 属性。在 [`render`](#render)、[`UNSAFE_componentWillReceiveProps`](#unsafe_componentwillreceiveprops) 或 [`UNSAFE_componentWillUpdate`](#unsafe_componentwillupdate) 中读取该属性是不安全的，因为调用这些方法和 React 更新 DOM 之间可能存在时间间隔。

#### 参数 {#getsnapshotbeforeupdate-parameters}

- `prevProps`：更新前的 props。将 `prevProps` 与 [`this.props`](#props) 进行比较，以确定发生了哪些变化。

- `prevState`：更新前的 state。将 `prevState` 与 [`this.state`](#state) 进行比较，以确定发生了哪些变化。

#### 返回值 {#getsnapshotbeforeupdate-returns}

你应该返回任意所需类型的快照值，或者 `null`。返回的值将作为 [`componentDidUpdate`](#componentdidupdate) 的第三个参数传入。

#### 注意事项 {#getsnapshotbeforeupdate-caveats}

- 如果定义了 [`shouldComponentUpdate`](#shouldcomponentupdate) 并且其返回值为 `false`，则不会调用 `getSnapshotBeforeUpdate`。

:::info[注意]
目前，函数组件没有与 `getSnapshotBeforeUpdate` 等效的 API。这类场景非常少见，不过如果确实有这方面的需求，暂时仍然需要编写类组件。
:::

---

### `render()` {#render}

`render` 方法是类组件中唯一必需的方法。

`render` 方法应当指定你希望在屏幕上显示的内容，例如：

```js {4-6}
import { Component } from 'react';

class Greeting extends Component {
  render() {
    return <h1>Hello, {this.props.name}!</h1>;
  }
}
```

React 可能在任何时刻调用 `render`，所以不应假定它会在某个特定时刻运行。通常，`render` 方法应返回一段 [JSX](/zh-doc-react/learn/writing-markup-with-jsx/)，但也支持一些[其他返回类型](#render-returns)（例如字符串）。为了计算返回的 JSX，`render` 方法可以读取 [`this.props`](#props)、[`this.state`](#state) 和 [`this.context`](#context)。

应该将 `render` 方法写成纯函数，也就是说，当 props、state 和 context 相同时，它应返回相同的结果。它不应该包含副作用（例如设置订阅），也不应该与浏览器 API 进行交互。副作用应该在事件处理函数或 [`componentDidMount`](#componentdidmount) 等方法中发生。

#### 参数 {#render-parameters}

`render` 不接收任何参数。

#### 返回值 {#render-returns}

`render` 可以返回任意有效的 React 节点，包括 `<div />` 等 React 元素、字符串、数字、[Portal](/zh-doc-react/reference/react-dom/createPortal/)、空节点（`null`、`undefined`、`true` 和 `false`）以及 React 节点数组。

#### 注意事项 {#render-caveats}

- `render` 应该被编写成关于 props、state 和 context 的纯函数，不应产生副作用。

- 如果定义了 [`shouldComponentUpdate`](#shouldcomponentupdate) 并且其返回值为 `false`，则不会调用 `render`。

- 启用[严格模式](/zh-doc-react/reference/react/StrictMode/)时，React 会在开发环境中调用两次 `render`，并丢弃其中一个结果。这有助于发现不经意间引入的副作用，从而将它们移出 `render` 方法。

- `render` 调用与之后的 `componentDidMount` 或 `componentDidUpdate` 调用之间并非一一对应。如果这样做有利，React 可能丢弃某些 `render` 调用的结果。

---

### `setState(nextState, callback?)` {#setstate}

调用 `setState` 来更新 React 组件的 state。

```js {8-10}
class Form extends Component {
  state = {
    name: 'Taylor',
  };

  handleNameChange = (e) => {
    const newName = e.target.value;
    this.setState({
      name: newName
    });
  }

  render() {
    return (
      <>
        <input value={this.state.name} onChange={this.handleNameChange} />
        <p>Hello, {this.state.name}.</p>
      </>
    );
  }
}
```

`setState` 将对组件 state 的更改加入队列，告诉 React 该组件及其子组件需要使用新的 state 重新渲染。这是响应交互而更新用户界面的主要方式。

:::warning[陷阱]

调用 `setState` **不会**改变已经在执行的代码中的当前 state：

```js {6}
function handleClick() {
  console.log(this.state.name); // "Taylor"
  this.setState({
    name: 'Robin'
  });
  console.log(this.state.name); // Still "Taylor"!
}
```

它只会影响从*下一次*渲染开始 `this.state` 所返回的内容。

:::

也可以将函数传给 `setState`，通过它基于之前的 state 更新 state：

```js {2-6}
  handleIncreaseAge = () => {
    this.setState(prevState => {
      return {
        age: prevState.age + 1
      };
    });
  }
```

虽然并非必须这么做，但如果想在同一个事件中多次更新 state，这样做很方便。

#### 参数 {#setstate-parameters}

- `nextState`：一个对象或函数。
  - 如果将对象作为 `nextState` 传入，它会被浅层合并到 `this.state` 中。
  - 如果将函数作为 `nextState` 传入，它将被视为*更新函数（updater function）*。它必须是纯函数，应以待更新的 state 和 props 为参数，并返回要浅层合并到 `this.state` 的对象。React 会将这个更新函数加入队列，并重新渲染组件。在下一次渲染期间，React 会通过将队列中的所有更新函数应用到之前的 state 来计算新的 state。

- **可选参数** `callback`：如果指定此参数，React 会在更新提交后调用你提供的 `callback`。

#### 返回值 {#setstate-returns}

`setState` 不返回任何内容。

#### 注意事项 {#setstate-caveats}

- 应将 `setState` 视为一项*请求*，而非立即更新组件的命令。多个组件响应某个事件更新自己的 state 时，React 会将这些更新批量处理，并在事件结束时一次性将它们一起重新渲染。在少数你需要强制某次 state 更新同步应用的情况下，可以将其包裹在 [`flushSync`](/zh-doc-react/reference/react-dom/flushSync/) 中，但这可能损害性能。

- `setState` 不会立即更新 `this.state`。因此，调用 `setState` 后马上读取 `this.state` 是一种潜在的陷阱。应当改用 [`componentDidUpdate`](#componentdidupdate) 或 setState 的 `callback` 参数，这两种方式都保证在更新已应用之后触发。如果需要基于之前的 state 来设置 state，可以如上所述将函数作为 `nextState` 传入。

:::info[注意]
在类组件中调用 `setState`，类似于在函数组件中调用 [`set` 函数](/zh-doc-react/reference/react/useState/#setstate)。

[查看迁移方法。](#migrating-a-component-with-state-from-a-class-to-a-function)
:::

---

### `shouldComponentUpdate(nextProps, nextState, nextContext)` {#shouldcomponentupdate}

如果定义了 `shouldComponentUpdate`，React 会调用它来判断能否跳过重新渲染。

如果确定要手动编写它，可以将 `this.props` 与 `nextProps` 比较，并将 `this.state` 与 `nextState` 比较，然后返回 `false`，告诉 React 可以跳过本次更新。

```js {6-18}
class Rectangle extends Component {
  state = {
    isHovered: false
  };

  shouldComponentUpdate(nextProps, nextState) {
    if (
      nextProps.position.x === this.props.position.x &&
      nextProps.position.y === this.props.position.y &&
      nextProps.size.width === this.props.size.width &&
      nextProps.size.height === this.props.size.height &&
      nextState.isHovered === this.state.isHovered
    ) {
      // Nothing has changed, so a re-render is unnecessary
      return false;
    }
    return true;
  }

  // ...
}

```

React 会在接收到新的 props 或 state 时于渲染之前调用 `shouldComponentUpdate`。默认值为 `true`。在初次渲染时或使用 [`forceUpdate`](#forceupdate) 时，不会调用该方法。

#### 参数 {#shouldcomponentupdate-parameters}

- `nextProps`：组件将要使用的下一次 props。将 `nextProps` 与 [`this.props`](#props) 进行比较，确定发生了哪些变化。
- `nextState`：组件将要使用的下一次 state。将 `nextState` 与 [`this.state`](#state) 进行比较，确定发生了哪些变化。
- `nextContext`：组件将要使用的下一次 context。将 `nextContext` 与 [`this.context`](#context) 进行比较，确定发生了哪些变化。仅在指定了 [`static contextType`](#static-contexttype) 时可用。

#### 返回值 {#shouldcomponentupdate-returns}

如果希望组件重新渲染，则返回 `true`。这是默认行为。

返回 `false`，表示可以跳过重新渲染。

#### 注意事项 {#shouldcomponentupdate-caveats}

- 此方法*仅*为性能优化而存在。如果没有它组件就无法正常工作，请先修复组件。

- 可以考虑使用 [`PureComponent`](/zh-doc-react/reference/react/PureComponent/)，而不是手动编写 `shouldComponentUpdate`。`PureComponent` 会浅比较 props 和 state，降低你跳过必要更新的概率。

- 不建议在 `shouldComponentUpdate` 中进行深度相等比较或使用 `JSON.stringify`。这会使性能不可预测，并且取决于每一个 prop 和 state 的数据结构。即使在最好的情况下，也可能让应用发生持续数秒的卡顿；最坏的情况下，则可能使应用崩溃。

- 返回 `false` 不会阻止子组件在*它们自己的* state 变化时重新渲染。

- 返回 `false` 并不*保证*该组件不会重新渲染。React 会将返回值作为一种提示，但如果出于其他原因有必要重新渲染组件，它仍可能选择这么做。

:::info[注意]
使用 `shouldComponentUpdate` 优化类组件，类似于使用 [`memo`](/zh-doc-react/reference/react/memo/) 优化函数组件。函数组件还可以通过 [`useMemo`](/zh-doc-react/reference/react/useMemo/) 获得更细粒度的优化。
:::

---

### `UNSAFE_componentWillMount()` {#unsafe_componentwillmount}

如果定义了 `UNSAFE_componentWillMount`，React 会在 [`constructor`](#constructor) 之后立即调用它。它仅因历史原因而存在，不应在任何新代码中使用。请改用下列替代方案：

- 要初始化 state，请将 [`state`](#state) 声明为类字段，或在 [`constructor`](#constructor) 中设置 `this.state`。
- 如果需要执行副作用或设置订阅，请将该逻辑移到 [`componentDidMount`](#componentdidmount) 中。

[查看如何迁移弃用的不安全生命周期方法的示例。](https://legacy.reactjs.org/blog/2018/03/27/update-on-async-rendering.html#examples)

#### 参数 {#unsafe_componentwillmount-parameters}

`UNSAFE_componentWillMount` 不接收任何参数。

#### 返回值 {#unsafe_componentwillmount-returns}

`UNSAFE_componentWillMount` 不应返回任何内容。

#### 注意事项 {#unsafe_componentwillmount-caveats}

- 如果组件实现了 [`static getDerivedStateFromProps`](#static-getderivedstatefromprops) 或 [`getSnapshotBeforeUpdate`](#getsnapshotbeforeupdate)，则不会调用 `UNSAFE_componentWillMount`。

- 尽管名字如此，如果应用使用了 [`Suspense`](/zh-doc-react/reference/react/Suspense/) 等现代 React 特性，`UNSAFE_componentWillMount` 并不保证组件*将会*挂载。如果一次渲染尝试被挂起（例如某些子组件的代码还没加载），React 会丢弃正在处理的树，并在下一次尝试时从头构建该组件。这就是此方法“不安全”的原因。依赖于挂载的代码（例如添加订阅）应当放入 [`componentDidMount`](#componentdidmount) 中。

- `UNSAFE_componentWillMount` 是唯一会在[服务端渲染](/zh-doc-react/reference/react-dom/server/)期间运行的生命周期方法。就实际用途而言，它与 [`constructor`](#constructor) 相同，因此对于这类逻辑，应改用 `constructor`。

:::info[注意]
在类组件的 `UNSAFE_componentWillMount` 中调用 [`setState`](#setstate) 初始化 state，等同于在函数组件中将该 state 作为初始 state 传给 [`useState`](/zh-doc-react/reference/react/useState/)。
:::

---

### `UNSAFE_componentWillReceiveProps(nextProps, nextContext)` {#unsafe_componentwillreceiveprops}

如果定义了 `UNSAFE_componentWillReceiveProps`，React 会在组件接收到新的 props 时调用它。它仅因历史原因而存在，不应在任何新代码中使用。请改用下列替代方案：

- 如果需要响应 props 的变化**执行副作用**（例如获取数据、运行动画或重新初始化订阅），请将该逻辑移到 [`componentDidUpdate`](#componentdidupdate) 中。
- 如果需要**仅在某个 prop 变化时重新计算数据**，请改用[记忆化辅助工具](https://legacy.reactjs.org/blog/2018/06/07/you-probably-dont-need-derived-state.html#what-about-memoization)。
- 如果需要**在某个 prop 变化时“重置”某些 state**，请考虑改用[完全受控的组件](https://legacy.reactjs.org/blog/2018/06/07/you-probably-dont-need-derived-state.html#recommendation-fully-controlled-component)，或者[带 key 的完全非受控组件](https://legacy.reactjs.org/blog/2018/06/07/you-probably-dont-need-derived-state.html#recommendation-fully-uncontrolled-component-with-a-key)。
- 如果需要**在某个 prop 变化时“调整”某些 state**，请检查是否可以在渲染期间仅凭 props 计算出所有必要的信息。如果无法做到，请改用 [`static getDerivedStateFromProps`](#static-getderivedstatefromprops)。

[查看如何迁移弃用的不安全生命周期方法的示例。](https://legacy.reactjs.org/blog/2018/03/27/update-on-async-rendering.html#updating-state-based-on-props)

#### 参数 {#unsafe_componentwillreceiveprops-parameters}

- `nextProps`：组件即将从父组件接收到的下一次 props。将 `nextProps` 与 [`this.props`](#props) 比较，确定发生了哪些变化。
- `nextContext`：组件即将从最近的 provider 接收到的下一次 context。将 `nextContext` 与 [`this.context`](#context) 比较，确定发生了哪些变化。仅当指定了 [`static contextType`](#static-contexttype) 时可用。

#### 返回值 {#unsafe_componentwillreceiveprops-returns}

`UNSAFE_componentWillReceiveProps` 不应返回任何内容。

#### 注意事项 {#unsafe_componentwillreceiveprops-caveats}

- 如果组件实现了 [`static getDerivedStateFromProps`](#static-getderivedstatefromprops) 或 [`getSnapshotBeforeUpdate`](#getsnapshotbeforeupdate)，则不会调用 `UNSAFE_componentWillReceiveProps`。

- 尽管名字如此，如果应用使用了 [`Suspense`](/zh-doc-react/reference/react/Suspense/) 等现代 React 特性，`UNSAFE_componentWillReceiveProps` 并不保证该组件*将会*接收到这些 props。如果一次渲染尝试被挂起（例如某些子组件的代码还没加载），React 会丢弃正在处理的树，并在下一次尝试时从头构建该组件。等到下一次尝试渲染时，props 可能已经有所不同。这就是此方法“不安全”的原因。只应在已提交的更新时运行的代码（例如重置订阅）应当放入 [`componentDidUpdate`](#componentdidupdate) 中。

- `UNSAFE_componentWillReceiveProps` 并不意味着组件接收到的 props 与上次*不同*。你需要自行比较 `nextProps` 和 `this.props`，检查是否发生变化。

- 挂载时，React 不会带着初始 props 调用 `UNSAFE_componentWillReceiveProps`。只有当组件的某些 props 即将更新时才会调用该方法。例如，在同一组件中调用 [`setState`](#setstate)，通常不会触发该组件的 `UNSAFE_componentWillReceiveProps`。

:::info[注意]
在类组件的 `UNSAFE_componentWillReceiveProps` 中调用 [`setState`](#setstate) 来“调整” state，等同于在函数组件中[在渲染期间调用 `useState` 提供的 `set` 函数](/zh-doc-react/reference/react/useState/#storing-information-from-previous-renders)。
:::

---

### `UNSAFE_componentWillUpdate(nextProps, nextState)` {#unsafe_componentwillupdate}

如果定义了 `UNSAFE_componentWillUpdate`，React 会在使用新的 props 或 state 渲染之前调用它。它仅因历史原因而存在，不应在任何新代码中使用。请改用下列替代方案：

- 如果需要响应 props 或 state 的变化执行副作用（例如获取数据、运行动画或重新初始化订阅），请将该逻辑移到 [`componentDidUpdate`](#componentdidupdate) 中。
- 如果需要从 DOM 读取某些信息（例如保存当前滚动位置），以便稍后在 [`componentDidUpdate`](#componentdidupdate) 中使用，请改为在 [`getSnapshotBeforeUpdate`](#getsnapshotbeforeupdate) 内部读取。

[查看如何迁移弃用的不安全生命周期方法的示例。](https://legacy.reactjs.org/blog/2018/03/27/update-on-async-rendering.html#examples)

#### 参数 {#unsafe_componentwillupdate-parameters}

- `nextProps`：组件将要使用的下一次 props。将 `nextProps` 与 [`this.props`](#props) 比较，确定发生了哪些变化。
- `nextState`：组件将要使用的下一次 state。将 `nextState` 与 [`this.state`](#state) 比较，确定发生了哪些变化。

#### 返回值 {#unsafe_componentwillupdate-returns}

`UNSAFE_componentWillUpdate` 不应返回任何内容。

#### 注意事项 {#unsafe_componentwillupdate-caveats}

- 如果定义了 [`shouldComponentUpdate`](#shouldcomponentupdate) 并且其返回值为 `false`，则不会调用 `UNSAFE_componentWillUpdate`。

- 如果组件实现了 [`static getDerivedStateFromProps`](#static-getderivedstatefromprops) 或 [`getSnapshotBeforeUpdate`](#getsnapshotbeforeupdate)，则不会调用 `UNSAFE_componentWillUpdate`。

- 不支持在 `componentWillUpdate` 中调用 [`setState`](#setstate) 或其他会导致调用 `setState` 的方法（例如分发 Redux action）。

- 尽管名字如此，如果应用使用了 [`Suspense`](/zh-doc-react/reference/react/Suspense/) 等现代 React 特性，`UNSAFE_componentWillUpdate` 并不保证组件*将会*更新。如果一次渲染尝试被挂起（例如某些子组件的代码还没加载），React 会丢弃正在处理的树，并在下一次尝试时从头构建该组件。等到下一次尝试渲染时，props 和 state 可能已经有所不同。这就是此方法“不安全”的原因。只应在已提交的更新时运行的代码（例如重置订阅）应当放入 [`componentDidUpdate`](#componentdidupdate) 中。

- `UNSAFE_componentWillUpdate` 并不意味着组件接收到的 props 或 state 与上次*不同*。你需要自行将 `nextProps` 与 `this.props` 比较，并将 `nextState` 与 `this.state` 比较，检查是否发生变化。

- 挂载时，React 不会带着初始 props 和 state 调用 `UNSAFE_componentWillUpdate`。

:::info[注意]
函数组件中没有与 `UNSAFE_componentWillUpdate` 直接等效的 API。
:::

---

### `static contextType` {#static-contexttype}

如果希望从类组件中读取 [`this.context`](#context)，则必须指定它需要读取哪个 context。指定为 `static contextType` 的 context 必须是之前由 [`createContext`](/zh-doc-react/reference/react/createContext/) 创建的值。

```js {2}
class Button extends Component {
  static contextType = ThemeContext;

  render() {
    const theme = this.context;
    const className = 'button-' + theme;
    return (
      <button className={className}>
        {this.props.children}
      </button>
    );
  }
}
```

:::info[注意]
在类组件中读取 `this.context` 等同于在函数组件中调用 [`useContext`](/zh-doc-react/reference/react/useContext/)。

[查看迁移方法。](#migrating-a-component-with-context-from-a-class-to-a-function)
:::

---

### `static defaultProps` {#static-defaultprops}

可以定义 `static defaultProps` 来设置类的默认 props。当 props 的值为 `undefined` 或缺失时，会使用默认值；但当 props 为 `null` 时不会使用。

例如，下面定义 `color` prop 默认应为 `'blue'`：

```js {2-4}
class Button extends Component {
  static defaultProps = {
    color: 'blue'
  };

  render() {
    return <button className={this.props.color}>click me</button>;
  }
}
```

如果没有提供 `color` prop，或它的值为 `undefined`，则默认将其设为 `'blue'`：

```js
<>
  {/* this.props.color is "blue" */}
  <Button />

  {/* this.props.color is "blue" */}
  <Button color={undefined} />

  {/* this.props.color is null */}
  <Button color={null} />

  {/* this.props.color is "red" */}
  <Button color="red" />
</>
```

:::info[注意]
在类组件中定义 `defaultProps`，类似于在函数组件中使用[默认值](/zh-doc-react/learn/passing-props-to-a-component/#specifying-a-default-value-for-a-prop)。
:::

---

### `static getDerivedStateFromError(error)` {#static-getderivedstatefromerror}

如果定义了 `static getDerivedStateFromError`，当某个子组件（包括较远的后代组件）在渲染期间抛出错误时，React 会调用它。这让你能够显示错误信息，而不是清除 UI。

通常，它与 [`componentDidCatch`](#componentdidcatch) 共同使用。后者让你能够将错误报告发送到某个分析服务。具有这些方法的组件称为*错误边界（Error Boundary）*。

[查看示例。](#catching-rendering-errors-with-an-error-boundary)

#### 参数 {#static-getderivedstatefromerror-parameters}

- `error`：被抛出的错误。在实际使用中，它通常是 [`Error`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Error) 的实例，但并不一定是，因为 JavaScript 允许通过 [`throw`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/throw) 抛出任意值，包括字符串甚至 `null`。

#### 返回值 {#static-getderivedstatefromerror-returns}

`static getDerivedStateFromError` 应返回告知组件显示错误信息的 state。

#### 注意事项 {#static-getderivedstatefromerror-caveats}

- `static getDerivedStateFromError` 应当是纯函数。如果要执行副作用（例如调用分析服务），还需要实现 [`componentDidCatch`](#componentdidcatch)。

:::info[注意]
函数组件中尚没有与 `static getDerivedStateFromError` 直接等效的 API。如果希望避免创建类组件，可以编写一个如上所述的 `ErrorBoundary` 组件，并在整个应用中使用它。或者，使用能够完成这项工作的 [`react-error-boundary`](https://github.com/bvaughn/react-error-boundary) 包。
:::

---

### `static getDerivedStateFromProps(props, state)` {#static-getderivedstatefromprops}

如果定义了 `static getDerivedStateFromProps`，则无论是在初次挂载时还是在后续更新时，React 都会在调用 [`render`](#render) 之前立即调用它。它应返回一个用于更新 state 的对象，或 `null` 以不进行任何更新。

这个方法针对的是 state 依赖 props 随时间变化的[少数使用场景](https://legacy.reactjs.org/blog/2018/06/07/you-probably-dont-need-derived-state.html#when-to-use-derived-state)。例如，当 `userID` prop 变化时，这个 `Form` 组件会重置 `email` state：

```js {7-18}
class Form extends Component {
  state = {
    email: this.props.defaultEmail,
    prevUserID: this.props.userID
  };

  static getDerivedStateFromProps(props, state) {
    // Any time the current user changes,
    // Reset any parts of state that are tied to that user.
    // In this simple example, that's just the email.
    if (props.userID !== state.prevUserID) {
      return {
        prevUserID: props.userID,
        email: props.defaultEmail
      };
    }
    return null;
  }

  // ...
}
```

注意，这种模式要求你将 prop（例如 `userID`）之前的值保存在 state（例如 `prevUserID`）中。

:::warning[陷阱]

派生 state 会导致代码冗长，使组件难以理解。[请确保熟悉以下更简单的替代方案：](https://legacy.reactjs.org/blog/2018/06/07/you-probably-dont-need-derived-state.html)

- 如果需要响应 props 的变化**执行副作用**（例如获取数据或运行动画），请改用 [`componentDidUpdate`](#componentdidupdate) 方法。
- 如果希望**只在某个 prop 改变时重新计算某些数据**，请改用[记忆化辅助工具](https://legacy.reactjs.org/blog/2018/06/07/you-probably-dont-need-derived-state.html#what-about-memoization)。
- 如果希望**在某个 prop 变化时“重置”某些 state**，请考虑改用[完全受控的组件](https://legacy.reactjs.org/blog/2018/06/07/you-probably-dont-need-derived-state.html#recommendation-fully-controlled-component)，或者[带 key 的完全非受控组件](https://legacy.reactjs.org/blog/2018/06/07/you-probably-dont-need-derived-state.html#recommendation-fully-uncontrolled-component-with-a-key)。

:::

#### 参数 {#static-getderivedstatefromprops-parameters}

- `props`：组件将要使用的下一次 props。
- `state`：组件将要使用的下一次 state。

#### 返回值 {#static-getderivedstatefromprops-returns}

`static getDerivedStateFromProps` 返回一个用于更新 state 的对象，或者 `null` 以不进行任何更新。

#### 注意事项 {#static-getderivedstatefromprops-caveats}

- 无论出于何种原因，每一次渲染都会触发此方法。这不同于 [`UNSAFE_componentWillReceiveProps`](#unsafe_componentwillreceiveprops)，后者只在父组件引起重新渲染时触发，不会因组件内部调用 `setState` 而触发。

- 此方法无法访问组件实例。如果愿意，可以将组件 props 和 state 的纯函数提取到类定义之外，在 `static getDerivedStateFromProps` 和其他类方法之间复用部分代码。

:::info[注意]
在类组件中实现 `static getDerivedStateFromProps`，等同于在函数组件中[渲染期间调用 `useState` 提供的 `set` 函数](/zh-doc-react/reference/react/useState/#storing-information-from-previous-renders)。
:::

---

## 用法 {#usage}

### 定义类组件 {#defining-a-class-component}

要将 React 组件定义为类，请继承内置的 `Component` 类并定义一个 [`render` 方法](#render)：

```js
import { Component } from 'react';

class Greeting extends Component {
  render() {
    return <h1>Hello, {this.props.name}!</h1>;
  }
}
```

每当 React 需要确定屏幕上要显示什么内容时，它就会调用你的 [`render`](#render) 方法。通常，你会从中返回一些 [JSX](/zh-doc-react/learn/writing-markup-with-jsx/)。你的 `render` 方法应该是一个[纯函数](https://en.wikipedia.org/wiki/Pure_function)，只进行 JSX 的计算。

与[函数组件](/zh-doc-react/learn/your-first-component/#defining-a-component)类似，类组件可以通过 [props 接收来自父组件的信息](/zh-doc-react/learn/your-first-component/#defining-a-component)。然而，读取 props 的语法有所不同。例如，假设父组件渲染 `<Greeting name="Taylor" />`，那么可以从 [`this.props`](#props) 中读取 `name` prop，即 `this.props.name`：

```js
import { Component } from 'react';

class Greeting extends Component {
  render() {
    return <h1>Hello, {this.props.name}!</h1>;
  }
}

export default function App() {
  return (
    <>
      <Greeting name="Sara" />
      <Greeting name="Cahal" />
      <Greeting name="Edite" />
    </>
  );
}
```

:::info[交互示例]
[在 React 官方原文章节中运行、编辑此类组件示例](https://react.dev/reference/react/Component#defining-a-class-component)。
:::

注意，类组件中不支持 Hook，即以 `use` 开头的函数，如 [`useState`](/zh-doc-react/reference/react/useState/)。

:::warning[陷阱]
我们推荐将组件定义为函数而不是类。[查看迁移方法。](#migrating-a-simple-component-from-a-class-to-a-function)
:::

---

### 为类组件添加 state {#adding-state-to-a-class-component}

要为类添加 [state](/zh-doc-react/learn/state-a-components-memory/)，请将一个对象赋值给名为 [`state`](#state) 的属性。要更新 state，请调用 [`this.setState`](#setstate)。

```js
import { Component } from 'react';

export default class Counter extends Component {
  state = {
    name: 'Taylor',
    age: 42,
  };

  handleNameChange = (e) => {
    this.setState({
      name: e.target.value
    });
  }

  handleAgeChange = () => {
    this.setState({
      age: this.state.age + 1
    });
  };

  render() {
    return (
      <>
        <input
          value={this.state.name}
          onChange={this.handleNameChange}
        />
        <button onClick={this.handleAgeChange}>
          Increment age
        </button>
        <p>Hello, {this.state.name}. You are {this.state.age}.</p>
      </>
    );
  }
}
```

```css
button { display: block; margin-top: 10px; }
```

:::info[交互示例]
[在 React 官方原文章节中运行、编辑此 state 示例](https://react.dev/reference/react/Component#adding-state-to-a-class-component)。
:::

:::warning[陷阱]
我们推荐将组件定义为函数而不是类。[查看迁移方法。](#migrating-a-component-with-state-from-a-class-to-a-function)
:::

---

### 为类组件添加生命周期方法 {#adding-lifecycle-methods-to-a-class-component}

类中可以定义一些特殊的方法。

如果定义了 [`componentDidMount`](#componentdidmount) 方法，当组件被添加（*挂载*）到屏幕上时，React 会调用它。组件由于 props 或 state 的变化而重新渲染之后，React 会调用 [`componentDidUpdate`](#componentdidupdate)。组件从屏幕中移除（*卸载*）之后，React 会调用 [`componentWillUnmount`](#componentwillunmount)。

如果实现了 `componentDidMount`，通常需要实现全部三个生命周期方法来避免缺陷。例如，如果 `componentDidMount` 读取了某些 state 或 props，就还必须实现 `componentDidUpdate` 来处理它们的变化，以及 `componentWillUnmount` 来清除 `componentDidMount` 所做的工作。

例如，下面的 `ChatRoom` 组件让聊天连接与 props 和 state 保持同步：

```js src/App.js
import { useState } from 'react';
import ChatRoom from './ChatRoom.js';

export default function App() {
  const [roomId, setRoomId] = useState('general');
  const [show, setShow] = useState(false);
  return (
    <>
      <label>
        Choose the chat room:{' '}
        <select
          value={roomId}
          onChange={e => setRoomId(e.target.value)}
        >
          <option value="general">general</option>
          <option value="travel">travel</option>
          <option value="music">music</option>
        </select>
      </label>
      <button onClick={() => setShow(!show)}>
        {show ? 'Close chat' : 'Open chat'}
      </button>
      {show && <hr />}
      {show && <ChatRoom roomId={roomId} />}
    </>
  );
}
```

```js src/ChatRoom.js active
import { Component } from 'react';
import { createConnection } from './chat.js';

export default class ChatRoom extends Component {
  state = {
    serverUrl: 'https://localhost:1234'
  };

  componentDidMount() {
    this.setupConnection();
  }

  componentDidUpdate(prevProps, prevState) {
    if (
      this.props.roomId !== prevProps.roomId ||
      this.state.serverUrl !== prevState.serverUrl
    ) {
      this.destroyConnection();
      this.setupConnection();
    }
  }

  componentWillUnmount() {
    this.destroyConnection();
  }

  setupConnection() {
    this.connection = createConnection(
      this.state.serverUrl,
      this.props.roomId
    );
    this.connection.connect();
  }

  destroyConnection() {
    this.connection.disconnect();
    this.connection = null;
  }

  render() {
    return (
      <>
        <label>
          Server URL:{' '}
          <input
            value={this.state.serverUrl}
            onChange={e => {
              this.setState({
                serverUrl: e.target.value
              });
            }}
          />
        </label>
        <h1>Welcome to the {this.props.roomId} room!</h1>
      </>
    );
  }
}
```

```js src/chat.js
export function createConnection(serverUrl, roomId) {
  // A real implementation would actually connect to the server
  return {
    connect() {
      console.log('✅ Connecting to "' + roomId + '" room at ' + serverUrl + '...');
    },
    disconnect() {
      console.log('❌ Disconnected from "' + roomId + '" room at ' + serverUrl);
    }
  };
}
```

```css
input { display: block; margin-bottom: 20px; }
button { margin-left: 10px; }
```

:::info[交互示例]
[在 React 官方原文章节中运行、编辑此 ChatRoom 示例](https://react.dev/reference/react/Component#adding-lifecycle-methods-to-a-class-component)。
:::

注意，在开发环境中启用[严格模式](/zh-doc-react/reference/react/StrictMode/)时，React 会调用 `componentDidMount`，立即调用 `componentWillUnmount`，然后再次调用 `componentDidMount`。这有助于发现你是否忘记实现 `componentWillUnmount`，或者其逻辑是否没有完全与 `componentDidMount` 的操作“对应”。

:::warning[陷阱]
我们推荐将组件定义为函数而不是类。[查看迁移方法。](#migrating-a-component-with-lifecycle-methods-from-a-class-to-a-function)
:::

---

### 使用错误边界捕获渲染错误 {#catching-rendering-errors-with-an-error-boundary}

默认情况下，如果应用在渲染期间抛出错误，React 会从屏幕上移除其 UI。为防止这种情况，可以使用*错误边界（Error Boundary）*包裹 UI 的一部分。错误边界是一种特殊的组件，让你能够显示某些 fallback UI，而不是显示崩溃的那部分内容，例如可以显示一条错误信息。

:::info[注意]
错误边界不会捕获以下场景中的错误：

- 事件处理函数（[了解更多](/zh-doc-react/learn/responding-to-events/)）。
- [服务端渲染](/zh-doc-react/reference/react-dom/server/)。
- 错误边界自身（而不是它的子组件）抛出的错误。
- 异步代码（例如 `setTimeout` 或 `requestAnimationFrame` 回调函数）；例外情况是使用 [`useTransition`](/zh-doc-react/reference/react/useTransition/) Hook 返回的 [`startTransition`](/zh-doc-react/reference/react/useTransition/#starttransition) 函数。Transition 函数内部抛出的错误会被错误边界捕获（[了解更多](/zh-doc-react/reference/react/useTransition/#displaying-an-error-to-users-with-error-boundary)）。
:::

要实现错误边界组件，需要提供 [`static getDerivedStateFromError`](#static-getderivedstatefromerror)，通过它响应错误来更新 state 并向用户显示错误信息。也可以选择实现 [`componentDidCatch`](#componentdidcatch) 来添加一些额外逻辑，例如将错误记录到分析服务。

使用 [`captureOwnerStack`](/zh-doc-react/reference/react/captureOwnerStack/)，可以在开发期间附带 Owner Stack。

```js {9-12,14-27}
import * as React from 'react';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error) {
    // Update state so the next render will show the fallback UI.
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    logErrorToMyService(
      error,
      // Example "componentStack":
      //   in ComponentThatThrows (created by App)
      //   in ErrorBoundary (created by App)
      //   in div (created by App)
      //   in App
      info.componentStack,
      // Warning: `captureOwnerStack` is not available in production.
      React.captureOwnerStack(),
    );
  }

  render() {
    if (this.state.hasError) {
      // You can render any custom fallback UI
      return this.props.fallback;
    }

    return this.props.children;
  }
}
```

然后，可以使用它包裹组件树的一部分：

```js {1,3}
<ErrorBoundary fallback={<p>Something went wrong</p>}>
  <Profile />
</ErrorBoundary>
```

如果 `Profile` 或其子组件抛出错误，`ErrorBoundary` 将会“捕获”该错误，显示包含你提供的错误信息的 fallback UI，并将生产环境错误报告发送到你的错误上报服务。

无需将每个组件都包裹在单独的错误边界中。在考虑[错误边界的粒度](https://www.brandondail.com/posts/fault-tolerance-react)时，想一想在哪些位置显示错误信息是合理的。例如，在消息应用中，使用错误边界包裹会话列表很合理。包裹每一条消息同样合理。但是，针对每个头像都单独设置一个边界就不合理了。

:::info[注意]
目前没有办法将错误边界写成函数组件。不过，你不必自己编写错误边界类。例如，可以改用 [`react-error-boundary`](https://github.com/bvaughn/react-error-boundary)。
:::

---

## 替代方案 {#alternatives}

### 将简单组件从类迁移为函数 {#migrating-a-simple-component-from-a-class-to-a-function}

通常，应当改为[将组件定义为函数](/zh-doc-react/learn/your-first-component/#defining-a-component)。

例如，假设你正在将下面的 `Greeting` 类组件转换成函数组件：

```js
import { Component } from 'react';

class Greeting extends Component {
  render() {
    return <h1>Hello, {this.props.name}!</h1>;
  }
}

export default function App() {
  return (
    <>
      <Greeting name="Sara" />
      <Greeting name="Cahal" />
      <Greeting name="Edite" />
    </>
  );
}
```

:::info[交互示例]
[在 React 官方原文章节中运行、编辑迁移前的 Greeting 示例](https://react.dev/reference/react/Component#migrating-a-simple-component-from-a-class-to-a-function)。
:::

定义一个名为 `Greeting` 的函数。这就是将 `render` 函数体移入的位置。

```js
function Greeting() {
  // ... move the code from the render method here ...
}
```

不要再使用 `this.props.name`，而应[使用解构语法](/zh-doc-react/learn/passing-props-to-a-component/)定义 `name` prop 并直接读取：

```js
function Greeting({ name }) {
  return <h1>Hello, {name}!</h1>;
}
```

以下是一个完整示例：

```js
function Greeting({ name }) {
  return <h1>Hello, {name}!</h1>;
}

export default function App() {
  return (
    <>
      <Greeting name="Sara" />
      <Greeting name="Cahal" />
      <Greeting name="Edite" />
    </>
  );
}
```

:::info[交互示例]
[在 React 官方原文章节中运行、编辑迁移后的 Greeting 示例](https://react.dev/reference/react/Component#migrating-a-simple-component-from-a-class-to-a-function)。
:::

---

### 将含有 state 的组件从类迁移为函数 {#migrating-a-component-with-state-from-a-class-to-a-function}

假设你正在将这个 `Counter` 类组件转换成函数组件：

```js
import { Component } from 'react';

export default class Counter extends Component {
  state = {
    name: 'Taylor',
    age: 42,
  };

  handleNameChange = (e) => {
    this.setState({
      name: e.target.value
    });
  }

  handleAgeChange = (e) => {
    this.setState({
      age: this.state.age + 1
    });
  };

  render() {
    return (
      <>
        <input
          value={this.state.name}
          onChange={this.handleNameChange}
        />
        <button onClick={this.handleAgeChange}>
          Increment age
        </button>
        <p>Hello, {this.state.name}. You are {this.state.age}.</p>
      </>
    );
  }
}
```

```css
button { display: block; margin-top: 10px; }
```

:::info[交互示例]
[在 React 官方原文章节中运行、编辑迁移前的 Counter 示例](https://react.dev/reference/react/Component#migrating-a-component-with-state-from-a-class-to-a-function)。
:::

首先声明一个函数，并在其中定义所需的 [state 变量](/zh-doc-react/reference/react/useState/#adding-state-to-a-component)：

```js {4-5}
import { useState } from 'react';

function Counter() {
  const [name, setName] = useState('Taylor');
  const [age, setAge] = useState(42);
  // ...
```

接下来，转换事件处理函数：

```js {5-7,9-11}
function Counter() {
  const [name, setName] = useState('Taylor');
  const [age, setAge] = useState(42);

  function handleNameChange(e) {
    setName(e.target.value);
  }

  function handleAgeChange() {
    setAge(age + 1);
  }
  // ...
```

最后，将所有以 `this` 开头的引用替换为你在组件中定义的变量和函数。例如，将 `this.state.age` 替换为 `age`，将 `this.handleNameChange` 替换为 `handleNameChange`。

下面是完全转换后的组件：

```js
import { useState } from 'react';

export default function Counter() {
  const [name, setName] = useState('Taylor');
  const [age, setAge] = useState(42);

  function handleNameChange(e) {
    setName(e.target.value);
  }

  function handleAgeChange() {
    setAge(age + 1);
  }

  return (
    <>
      <input
        value={name}
        onChange={handleNameChange}
      />
      <button onClick={handleAgeChange}>
        Increment age
      </button>
      <p>Hello, {name}. You are {age}.</p>
    </>
  )
}
```

```css
button { display: block; margin-top: 10px; }
```

:::info[交互示例]
[在 React 官方原文章节中运行、编辑迁移后的 Counter 示例](https://react.dev/reference/react/Component#migrating-a-component-with-state-from-a-class-to-a-function)。
:::

---

### 将含有生命周期方法的组件从类迁移为函数 {#migrating-a-component-with-lifecycle-methods-from-a-class-to-a-function}

假设你正在将以下含有生命周期方法的 `ChatRoom` 类组件转换为函数组件：

```js src/App.js
import { useState } from 'react';
import ChatRoom from './ChatRoom.js';

export default function App() {
  const [roomId, setRoomId] = useState('general');
  const [show, setShow] = useState(false);
  return (
    <>
      <label>
        Choose the chat room:{' '}
        <select
          value={roomId}
          onChange={e => setRoomId(e.target.value)}
        >
          <option value="general">general</option>
          <option value="travel">travel</option>
          <option value="music">music</option>
        </select>
      </label>
      <button onClick={() => setShow(!show)}>
        {show ? 'Close chat' : 'Open chat'}
      </button>
      {show && <hr />}
      {show && <ChatRoom roomId={roomId} />}
    </>
  );
}
```

```js src/ChatRoom.js active
import { Component } from 'react';
import { createConnection } from './chat.js';

export default class ChatRoom extends Component {
  state = {
    serverUrl: 'https://localhost:1234'
  };

  componentDidMount() {
    this.setupConnection();
  }

  componentDidUpdate(prevProps, prevState) {
    if (
      this.props.roomId !== prevProps.roomId ||
      this.state.serverUrl !== prevState.serverUrl
    ) {
      this.destroyConnection();
      this.setupConnection();
    }
  }

  componentWillUnmount() {
    this.destroyConnection();
  }

  setupConnection() {
    this.connection = createConnection(
      this.state.serverUrl,
      this.props.roomId
    );
    this.connection.connect();
  }

  destroyConnection() {
    this.connection.disconnect();
    this.connection = null;
  }

  render() {
    return (
      <>
        <label>
          Server URL:{' '}
          <input
            value={this.state.serverUrl}
            onChange={e => {
              this.setState({
                serverUrl: e.target.value
              });
            }}
          />
        </label>
        <h1>Welcome to the {this.props.roomId} room!</h1>
      </>
    );
  }
}
```

```js src/chat.js
export function createConnection(serverUrl, roomId) {
  // A real implementation would actually connect to the server
  return {
    connect() {
      console.log('✅ Connecting to "' + roomId + '" room at ' + serverUrl + '...');
    },
    disconnect() {
      console.log('❌ Disconnected from "' + roomId + '" room at ' + serverUrl);
    }
  };
}
```

```css
input { display: block; margin-bottom: 20px; }
button { margin-left: 10px; }
```

:::info[交互示例]
[在 React 官方原文章节中运行、编辑迁移前的 ChatRoom 示例](https://react.dev/reference/react/Component#migrating-a-component-with-lifecycle-methods-from-a-class-to-a-function)。
:::

首先，确认你的 [`componentWillUnmount`](#componentwillunmount) 执行了与 [`componentDidMount`](#componentdidmount) 相反的操作。在上面的示例中确实如此：它断开了 `componentDidMount` 建立的连接。如果缺少这类逻辑，请先补上它。

接下来，确认 [`componentDidUpdate`](#componentdidupdate) 方法处理了 `componentDidMount` 中使用的所有 props 和 state 的变化。在上面的示例中，`componentDidMount` 调用 `setupConnection`，而后者会读取 `this.state.serverUrl` 与 `this.props.roomId`。这就是为什么 `componentDidUpdate` 会检查 `this.state.serverUrl` 和 `this.props.roomId` 是否变化，并在它们发生变化时重置连接。如果缺少 `componentDidUpdate` 的逻辑，或者它没有处理所有相关 props 和 state 的变化，请先解决这个问题。

在上述示例中，生命周期方法中的逻辑将组件与 React 外部的一个系统（聊天服务器）连接在一起。要将组件连接到外部系统，请[将这段逻辑描述为单个 Effect](/zh-doc-react/reference/react/useEffect/#connecting-to-an-external-system)：

```js {6-12}
import { useState, useEffect } from 'react';

function ChatRoom({ roomId }) {
  const [serverUrl, setServerUrl] = useState('https://localhost:1234');

  useEffect(() => {
    const connection = createConnection(serverUrl, roomId);
    connection.connect();
    return () => {
      connection.disconnect();
    };
  }, [serverUrl, roomId]);

  // ...
}
```

这次 [`useEffect`](/zh-doc-react/reference/react/useEffect/) 调用等效于上面多个生命周期方法中的逻辑。如果生命周期方法执行多件彼此无关的事情，请[将它们拆分为多个独立的 Effect](/zh-doc-react/learn/removing-effect-dependencies/#is-your-effect-doing-several-unrelated-things)。下面是一个可以亲自尝试的完整示例：

```js src/App.js
import { useState } from 'react';
import ChatRoom from './ChatRoom.js';

export default function App() {
  const [roomId, setRoomId] = useState('general');
  const [show, setShow] = useState(false);
  return (
    <>
      <label>
        Choose the chat room:{' '}
        <select
          value={roomId}
          onChange={e => setRoomId(e.target.value)}
        >
          <option value="general">general</option>
          <option value="travel">travel</option>
          <option value="music">music</option>
        </select>
      </label>
      <button onClick={() => setShow(!show)}>
        {show ? 'Close chat' : 'Open chat'}
      </button>
      {show && <hr />}
      {show && <ChatRoom roomId={roomId} />}
    </>
  );
}
```

```js src/ChatRoom.js active
import { useState, useEffect } from 'react';
import { createConnection } from './chat.js';

export default function ChatRoom({ roomId }) {
  const [serverUrl, setServerUrl] = useState('https://localhost:1234');

  useEffect(() => {
    const connection = createConnection(serverUrl, roomId);
    connection.connect();
    return () => {
      connection.disconnect();
    };
  }, [roomId, serverUrl]);

  return (
    <>
      <label>
        Server URL:{' '}
        <input
          value={serverUrl}
          onChange={e => setServerUrl(e.target.value)}
        />
      </label>
      <h1>Welcome to the {roomId} room!</h1>
    </>
  );
}
```

```js src/chat.js
export function createConnection(serverUrl, roomId) {
  // A real implementation would actually connect to the server
  return {
    connect() {
      console.log('✅ Connecting to "' + roomId + '" room at ' + serverUrl + '...');
    },
    disconnect() {
      console.log('❌ Disconnected from "' + roomId + '" room at ' + serverUrl);
    }
  };
}
```

```css
input { display: block; margin-bottom: 20px; }
button { margin-left: 10px; }
```

:::info[交互示例]
[在 React 官方原文章节中运行、编辑迁移后的 ChatRoom 示例](https://react.dev/reference/react/Component#migrating-a-component-with-lifecycle-methods-from-a-class-to-a-function)。
:::

:::info[注意]
如果组件不与任何外部系统进行同步，[你可能不需要 Effect](/zh-doc-react/learn/you-might-not-need-an-effect/)。
:::

---

### 将含有 context 的组件从类迁移为函数 {#migrating-a-component-with-context-from-a-class-to-a-function}

在这个示例中，`Panel` 和 `Button` 类组件从 [`this.context`](#context) 读取 [context](/zh-doc-react/learn/passing-data-deeply-with-context/)：

```js
import { createContext, Component } from 'react';

const ThemeContext = createContext(null);

class Panel extends Component {
  static contextType = ThemeContext;

  render() {
    const theme = this.context;
    const className = 'panel-' + theme;
    return (
      <section className={className}>
        <h1>{this.props.title}</h1>
        {this.props.children}
      </section>
    );
  }
}

class Button extends Component {
  static contextType = ThemeContext;

  render() {
    const theme = this.context;
    const className = 'button-' + theme;
    return (
      <button className={className}>
        {this.props.children}
      </button>
    );
  }
}

function Form() {
  return (
    <Panel title="Welcome">
      <Button>Sign up</Button>
      <Button>Log in</Button>
    </Panel>
  );
}

export default function MyApp() {
  return (
    <ThemeContext value="dark">
      <Form />
    </ThemeContext>
  )
}
```

```css
.panel-light,
.panel-dark {
  border: 1px solid black;
  border-radius: 4px;
  padding: 20px;
}
.panel-light {
  color: #222;
  background: #fff;
}

.panel-dark {
  color: #fff;
  background: rgb(23, 32, 42);
}

.button-light,
.button-dark {
  border: 1px solid #777;
  padding: 5px;
  margin-right: 10px;
  margin-top: 10px;
}

.button-dark {
  background: #222;
  color: #fff;
}

.button-light {
  background: #fff;
  color: #222;
}
```

:::info[交互示例]
[在 React 官方原文章节中运行、编辑迁移前的 context 示例](https://react.dev/reference/react/Component#migrating-a-component-with-context-from-a-class-to-a-function)。
:::

将它们转换成函数组件时，用 [`useContext`](/zh-doc-react/reference/react/useContext/) 调用替换 `this.context`：

```js
import { createContext, useContext } from 'react';

const ThemeContext = createContext(null);

function Panel({ title, children }) {
  const theme = useContext(ThemeContext);
  const className = 'panel-' + theme;
  return (
    <section className={className}>
      <h1>{title}</h1>
      {children}
    </section>
  )
}

function Button({ children }) {
  const theme = useContext(ThemeContext);
  const className = 'button-' + theme;
  return (
    <button className={className}>
      {children}
    </button>
  );
}

function Form() {
  return (
    <Panel title="Welcome">
      <Button>Sign up</Button>
      <Button>Log in</Button>
    </Panel>
  );
}

export default function MyApp() {
  return (
    <ThemeContext value="dark">
      <Form />
    </ThemeContext>
  )
}
```

```css
.panel-light,
.panel-dark {
  border: 1px solid black;
  border-radius: 4px;
  padding: 20px;
}
.panel-light {
  color: #222;
  background: #fff;
}

.panel-dark {
  color: #fff;
  background: rgb(23, 32, 42);
}

.button-light,
.button-dark {
  border: 1px solid #777;
  padding: 5px;
  margin-right: 10px;
  margin-top: 10px;
}

.button-dark {
  background: #222;
  color: #fff;
}

.button-light {
  background: #fff;
  color: #222;
}
```

:::info[交互示例]
[在 React 官方原文章节中运行、编辑迁移后的 context 示例](https://react.dev/reference/react/Component#migrating-a-component-with-context-from-a-class-to-a-function)。
:::
