---
title: "createRef"
slug: "reference/react/createRef"
original: "https://react.dev/reference/react/createRef"
sourceHash: "eb819e5de7b540061e94259aee06872ca73ac5e7131acad77c3c296eecabb8ef"
---

<span id="react-createref-title"></span>

:::warning[陷阱]
`createRef` 主要用于[类组件](/zh-doc-react/reference/react/Component/)。函数组件通常改用 [`useRef`](/zh-doc-react/reference/react/useRef/)。
:::

`createRef` 创建一个可以保存任意值的 [ref](/zh-doc-react/learn/referencing-values-with-refs/) 对象。

```js
class MyInput extends Component {
  inputRef = createRef();
  // ...
}
```

## 参考 {#reference}

### `createRef()` {#createref}

调用 `createRef`，在[类组件](/zh-doc-react/reference/react/Component/)内声明一个 [ref](/zh-doc-react/learn/referencing-values-with-refs/)。

```js
import { createRef, Component } from 'react';

class MyComponent extends Component {
  intervalRef = createRef();
  inputRef = createRef();
  // ...
```

[请参阅下面的更多示例。](#usage)

#### 参数 {#parameters}

`createRef` 不接受任何参数。

#### 返回值 {#returns}

`createRef` 返回一个仅包含一个属性的对象：

* `current`：初始值为 `null`，之后可以将其设置为其他值。如果将该 ref 对象作为 `ref` 属性传给 JSX 节点，React 会设置其 `current` 属性。

#### 注意事项 {#caveats}

* `createRef` 每次都返回一个**不同的**对象，等价于自行编写 `{ current: null }`。
* 在函数组件中，你可能更想使用 [`useRef`](/zh-doc-react/reference/react/useRef/)，它始终返回相同的对象。
* `const ref = useRef()` 等价于 `const [ref, _] = useState(() => createRef(null))`。

## 用法 {#usage}

### 在类组件中声明 ref {#declaring-a-ref-in-a-class-component}

要在[类组件](/zh-doc-react/reference/react/Component/)中声明 ref，调用 `createRef` 并将其返回值赋给一个类字段：

```js {4}
import { Component, createRef } from 'react';

class Form extends Component {
  inputRef = createRef();

  // ...
}
```

如果现在将 `ref={this.inputRef}` 传给 JSX 中的 `<input>`，React 就会将输入框 DOM 节点填入 `this.inputRef.current`。例如，下面展示了如何创建一个使输入框获得焦点的按钮：

```js
import { Component, createRef } from 'react';

export default class Form extends Component {
  inputRef = createRef();

  handleClick = () => {
    this.inputRef.current.focus();
  }

  render() {
    return (
      <>
        <input ref={this.inputRef} />
        <button onClick={this.handleClick}>
          Focus the input
        </button>
      </>
    );
  }
}
```

:::info[交互示例]
[在 React 官方原文章节中运行、编辑此示例](https://react.dev/reference/react/createRef#declaring-a-ref-in-a-class-component)。
:::

:::warning[陷阱]
`createRef` 主要用于[类组件](/zh-doc-react/reference/react/Component/)。函数组件通常改用 [`useRef`](/zh-doc-react/reference/react/useRef/)。
:::

## 替代方案 {#alternatives}

### 从使用 createRef 的类组件迁移到使用 useRef 的函数组件 {#migrating-from-a-class-with-createref-to-a-function-with-useref}

我们建议在新代码中使用函数组件而非[类组件](/zh-doc-react/reference/react/Component/)。如果已有一些使用 `createRef` 的类组件，可以按下述方式转换。下面是原始代码：

```js
import { Component, createRef } from 'react';

export default class Form extends Component {
  inputRef = createRef();

  handleClick = () => {
    this.inputRef.current.focus();
  }

  render() {
    return (
      <>
        <input ref={this.inputRef} />
        <button onClick={this.handleClick}>
          Focus the input
        </button>
      </>
    );
  }
}
```

:::info[交互示例]
[在 React 官方原文章节中运行、编辑类组件示例](https://react.dev/reference/react/createRef#migrating-from-a-class-with-createref-to-a-function-with-useref)。
:::

当你[将这个组件从类组件转换为函数组件](/zh-doc-react/reference/react/Component/#alternatives)时，将对 `createRef` 的调用替换为对 [`useRef`](/zh-doc-react/reference/react/useRef/) 的调用：

```js
import { useRef } from 'react';

export default function Form() {
  const inputRef = useRef(null);

  function handleClick() {
    inputRef.current.focus();
  }

  return (
    <>
      <input ref={inputRef} />
      <button onClick={handleClick}>
        Focus the input
      </button>
    </>
  );
}
```

:::info[交互示例]
[在 React 官方原文章节中运行、编辑函数组件示例](https://react.dev/reference/react/createRef#migrating-from-a-class-with-createref-to-a-function-with-useref)。
:::
