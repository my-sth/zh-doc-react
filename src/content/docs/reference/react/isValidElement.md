---
title: "isValidElement"
slug: "reference/react/isValidElement"
original: "https://react.dev/reference/react/isValidElement"
sourceHash: "3116d8be48b2aa1abb8cdddc36c07f4e736d71dacb49563b885a0ec0c8ff6f67"
---

<span id="react-isvalidelement-title"></span>

`isValidElement` 用于检查某个值是否为 React 元素。

```js
const isElement = isValidElement(value)
```

## 参考 {#reference}

### `isValidElement(value)` {#isvalidelement}

调用 `isValidElement(value)` 检查 `value` 是否为 React 元素。

```js
import { isValidElement, createElement } from 'react';

// ✅ React elements
console.log(isValidElement(<p />)); // true
console.log(isValidElement(createElement('p'))); // true

// ❌ Not React elements
console.log(isValidElement(25)); // false
console.log(isValidElement('Hello')); // false
console.log(isValidElement({ age: 42 })); // false
```

[请参阅下面的更多示例。](#usage)

#### 参数 {#parameters}

* `value`：要检查的值，可以是任意类型的值。

#### 返回值 {#returns}

如果 `value` 是 React 元素，`isValidElement` 返回 `true`，否则返回 `false`。

#### 注意事项 {#caveats}

* **只有 [JSX 标签](/zh-doc-react/learn/writing-markup-with-jsx/)和 [`createElement`](/zh-doc-react/reference/react/createElement/) 返回的对象才被视为 React 元素。** 例如，虽然 `42` 这样的数字是合法的 React *节点*（可以从组件返回），但它不是合法的 React 元素。数组以及通过 [`createPortal`](/zh-doc-react/reference/react-dom/createPortal/) 创建的 Portal 也**不**被视为 React 元素。

## 用法 {#usage}

### 检查某个值是否为 React 元素 {#checking-if-something-is-a-react-element}

调用 `isValidElement` 检查某个值是否为 *React 元素*。

React 元素包括：

- 编写 [JSX 标签](/zh-doc-react/learn/writing-markup-with-jsx/)所产生的值
- 调用 [`createElement`](/zh-doc-react/reference/react/createElement/) 所产生的值

对于 React 元素，`isValidElement` 返回 `true`：

```js
import { isValidElement, createElement } from 'react';

// ✅ JSX tags are React elements
console.log(isValidElement(<p />)); // true
console.log(isValidElement(<MyComponent />)); // true

// ✅ Values returned by createElement are React elements
console.log(isValidElement(createElement('p'))); // true
console.log(isValidElement(createElement(MyComponent))); // true
```

其他任何值，例如字符串、数字、任意对象和数组，都不是 React 元素。

对于这些值，`isValidElement` 返回 `false`：

```js
// ❌ These are *not* React elements
console.log(isValidElement(null)); // false
console.log(isValidElement(25)); // false
console.log(isValidElement('Hello')); // false
console.log(isValidElement({ age: 42 })); // false
console.log(isValidElement([<div />, <div />])); // false
console.log(isValidElement(MyComponent)); // false
```

很少有需要使用 `isValidElement` 的情况。它主要用于调用*只*接受元素的其他 API（例如 [`cloneElement`](/zh-doc-react/reference/react/cloneElement/)）时，避免因参数不是 React 元素而报错。

除非有非常明确的理由需要添加 `isValidElement` 检查，否则你很可能不需要它。

:::details[深入了解]

#### React 元素与 React 节点的区别 {#react-elements-vs-react-nodes}

编写组件时，可以从组件返回任何类型的 *React 节点*：

```js
function MyComponent() {
  // ... you can return any React node ...
}
```

React 节点可以是：

- 通过 `<div />` 或 `createElement('div')` 等方式创建的 React 元素
- 通过 [`createPortal`](/zh-doc-react/reference/react-dom/createPortal/) 创建的 Portal
- 字符串
- 数字
- `true`、`false`、`null` 或 `undefined`（不会显示出来）
- 由其他 React 节点组成的数组

**注意，`isValidElement` 检查参数是否是 *React 元素*，而不是检查它是否是 React 节点。** 例如，`42` 不是合法的 React 元素，但它完全是一个合法的 React 节点：

```js
function MyComponent() {
  return 42; // It's ok to return a number from component
}
```

因此，不应将 `isValidElement` 用于检查某个值是否可以渲染。
:::
