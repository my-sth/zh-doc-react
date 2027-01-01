---
title: "在 React 中使用 TypeScript"
slug: "learn/typescript"
original: "https://react.dev/learn/typescript"
sourceHash: "f314839b0fa0974c06d68aaa5e130eb70006e03caa05cf3e7a6ad0ef4bc37c24"
---

TypeScript 是为 JavaScript 代码库添加类型定义的一种流行方式。TypeScript 开箱即[支持 JSX](/zh-doc-react/learn/writing-markup-with-jsx/)，通过向项目添加 [`@types/react`](https://www.npmjs.com/package/@types/react) 和 [`@types/react-dom`](https://www.npmjs.com/package/@types/react-dom)，即可获得完整的 React Web 支持。

:::info[你将学到]
* [在 React 组件中使用 TypeScript](#typescript-with-react-components)
* [为 Hook 添加类型的示例](#example-hooks)
* [`@types/react` 中的常用类型](#useful-types)
* [进一步学习的资源](#further-learning)
:::

## 安装 {#installation}

所有[生产级 React 框架](/zh-doc-react/learn/creating-a-react-app/#full-stack-frameworks)都支持 TypeScript。请按照具体框架的指南安装：

- [Next.js](https://nextjs.org/docs/app/building-your-application/configuring/typescript)
- [Remix](https://remix.run/docs/en/1.19.2/guides/typescript)
- [Gatsby](https://www.gatsbyjs.com/docs/how-to/custom-configuration/typescript/)
- [Expo](https://docs.expo.dev/guides/typescript/)

### 向现有 React 项目添加 TypeScript {#adding-typescript-to-an-existing-react-project}

要安装最新版 React 类型定义，请运行：

`npm install --save-dev @types/react @types/react-dom`

需要在 `tsconfig.json` 中设置以下编译器选项：

1. [`lib`](https://www.typescriptlang.org/tsconfig/#lib) 必须包含 `dom`（注意：如果没有指定 `lib` 选项，则默认包含 `dom`）。
2. [`jsx`](https://www.typescriptlang.org/tsconfig/#jsx) 必须设置为其中一个有效选项。`preserve` 对大多数应用来说应该已经足够。如果你在发布一个库，请参阅 [`jsx` 文档](https://www.typescriptlang.org/tsconfig/#jsx)，了解应选择哪个值。

## 在 React 组件中使用 TypeScript {#typescript-with-react-components}

:::info[注意]
每个包含 JSX 的文件都必须使用 `.tsx` 文件扩展名。这是 TypeScript 专用的扩展名，用来告诉 TypeScript 该文件中包含 JSX。
:::

使用 TypeScript 编写 React 代码与使用 JavaScript 编写 React 代码非常相似。编写组件时的主要区别在于，可以为组件的 props 提供类型。这些类型可用于正确性检查，也可以在编辑器中提供行内文档。

以[快速上手](/zh-doc-react/learn/)指南中的 [`MyButton` 组件](/zh-doc-react/learn/#components)为例，我们可以添加一个类型来描述按钮的 `title`：

```tsx src/App.tsx active
function MyButton({ title }: { title: string }) {
  return (
    <button>{title}</button>
  );
}

export default function MyApp() {
  return (
    <div>
      <h1>Welcome to my app</h1>
      <MyButton title="I'm a button" />
    </div>
  );
}
```

```js src/App.js hidden
import AppTSX from "./App.tsx";
export default App = AppTSX;
```

:::info[交互示例]
[在 React 官方原文章节中运行、编辑此示例](https://react.dev/learn/typescript#typescript-with-react-components)。
:::

:::info[注意]
这些沙盒可以处理 TypeScript 代码，但不会运行类型检查器。这意味着你可以通过修改 TypeScript 沙盒来学习，却不会收到任何类型错误或警告。如果需要类型检查，可以使用 [TypeScript Playground](https://www.typescriptlang.org/play) 或功能更完整的在线沙盒。
:::

这种内联语法是为组件提供类型的最简单方式，但是，当需要描述的字段逐渐增多时，它就可能变得难以管理。可以改用 `interface` 或 `type` 来描述组件的 props：

```tsx src/App.tsx active
interface MyButtonProps {
  /** The text to display inside the button */
  title: string;
  /** Whether the button can be interacted with */
  disabled: boolean;
}

function MyButton({ title, disabled }: MyButtonProps) {
  return (
    <button disabled={disabled}>{title}</button>
  );
}

export default function MyApp() {
  return (
    <div>
      <h1>Welcome to my app</h1>
      <MyButton title="I'm a disabled button" disabled={true}/>
    </div>
  );
}
```

```js src/App.js hidden
import AppTSX from "./App.tsx";
export default App = AppTSX;
```

:::info[交互示例]
[在 React 官方原文章节中运行、编辑使用独立 props 类型的示例](https://react.dev/learn/typescript#typescript-with-react-components)。
:::

描述组件 props 的类型可以按需简单或复杂，但它应当是通过 `type` 或 `interface` 描述的对象类型。你可以在[对象类型](https://www.typescriptlang.org/docs/handbook/2/objects.html)中学习 TypeScript 如何描述对象；也可能对使用[联合类型](https://www.typescriptlang.org/docs/handbook/2/everyday-types.html#union-types)描述可以拥有几种不同类型之一的 prop 感兴趣。更高级的使用场景请参阅[从类型创建类型](https://www.typescriptlang.org/docs/handbook/2/types-from-types.html)指南。

## Hook 示例 {#example-hooks}

`@types/react` 提供的类型定义包括内置 Hook 的类型，因此无须额外配置即可在组件中使用这些 Hook。它们的设计会考虑你在组件中编写的代码，所以在很多时候都能得到[推断出来的类型](https://www.typescriptlang.org/docs/handbook/type-inference.html)，理想情况下无须费心处理提供类型的繁琐细节。

不过，我们可以看看一些为 Hook 提供类型的示例。

### `useState` {#typing-usestate}

[`useState` Hook](/zh-doc-react/reference/react/useState/) 会利用作为初始状态传入的值来确定 state 应具有的类型。例如：

```ts
// Infer the type as "boolean"
const [enabled, setEnabled] = useState(false);
```

这会为 `enabled` 指定 `boolean` 类型，而 `setEnabled` 则是一个接收 `boolean` 实参或者一个返回 `boolean` 的函数作为实参的函数。如果希望显式为 state 提供类型，可以通过向 `useState` 调用传递类型实参来做到这一点：

```ts
// Explicitly set the type to "boolean"
const [enabled, setEnabled] = useState<boolean>(false);
```

在这个例子中，显式提供类型并没有太大用处。一个常见的需要提供类型的情形是使用联合类型。例如，这里的 `status` 可以是几个不同字符串中的任意一个：

```ts
type Status = "idle" | "loading" | "success" | "error";

const [status, setStatus] = useState<Status>("idle");
```

或者，根据[组织 state 的原则](/zh-doc-react/learn/choosing-the-state-structure/#principles-for-structuring-state)中的建议，可以将相关 state 组织为一个对象，并通过对象类型描述各种不同的可能情况：

```ts
type RequestState =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'success', data: any }
  | { status: 'error', error: Error };

const [requestState, setRequestState] = useState<RequestState>({ status: 'idle' });
```

### `useReducer` {#typing-usereducer}

[`useReducer` Hook](/zh-doc-react/reference/react/useReducer/) 是一个更复杂的 Hook，接收一个 reducer 函数和一个初始状态。reducer 函数的类型会根据初始状态进行推断。你可以选择给 `useReducer` 调用传递类型实参，为 state 提供类型，不过通常更适合直接为初始状态设置类型：

```tsx src/App.tsx active
import {useReducer} from 'react';

interface State {
   count: number
};

type CounterAction =
  | { type: "reset" }
  | { type: "setCount"; value: State["count"] }

const initialState: State = { count: 0 };

function stateReducer(state: State, action: CounterAction): State {
  switch (action.type) {
    case "reset":
      return initialState;
    case "setCount":
      return { ...state, count: action.value };
    default:
      throw new Error("Unknown action");
  }
}

export default function App() {
  const [state, dispatch] = useReducer(stateReducer, initialState);

  const addFive = () => dispatch({ type: "setCount", value: state.count + 5 });
  const reset = () => dispatch({ type: "reset" });

  return (
    <div>
      <h1>Welcome to my counter</h1>

      <p>Count: {state.count}</p>
      <button onClick={addFive}>Add 5</button>
      <button onClick={reset}>Reset</button>
    </div>
  );
}

```

```js src/App.js hidden
import AppTSX from "./App.tsx";
export default App = AppTSX;
```

:::info[交互示例]
[在 React 官方原文章节中运行、编辑 useReducer 示例](https://react.dev/learn/typescript#typing-usereducer)。
:::

这里在几个关键位置使用了 TypeScript：

- `interface State` 描述 reducer 的 state 结构。
- `type CounterAction` 描述可以分派给 reducer 的不同 action。
- `const initialState: State` 为初始 state 提供类型，也就是 `useReducer` 默认使用的类型。
- `stateReducer(state: State, action: CounterAction): State` 设置 reducer 函数参数和返回值的类型。

除了为 `initialState` 设置类型，还有一种更加显式的方式，即向 `useReducer` 提供一个类型实参：

```ts
import { stateReducer, State } from './your-reducer-implementation';

const initialState = { count: 0 };

export default function App() {
  const [state, dispatch] = useReducer<State>(stateReducer, initialState);
}
```

### `useContext` {#typing-usecontext}

[`useContext` Hook](/zh-doc-react/reference/react/useContext/) 是一种可以沿组件树向下传递数据，而无须逐层通过组件传递 props 的技术。它通过创建 provider 组件来使用，通常还会创建一个 Hook，用于在子组件中消费相应的值。

context 所提供的值的类型从传给 `createContext` 调用的值推断而来：

```tsx src/App.tsx active
import { createContext, useContext, useState } from 'react';

type Theme = "light" | "dark" | "system";
const ThemeContext = createContext<Theme>("system");

const useGetTheme = () => useContext(ThemeContext);

export default function MyApp() {
  const [theme, setTheme] = useState<Theme>('light');

  return (
    <ThemeContext value={theme}>
      <MyComponent />
    </ThemeContext>
  )
}

function MyComponent() {
  const theme = useGetTheme();

  return (
    <div>
      <p>Current theme: {theme}</p>
    </div>
  )
}
```

```js src/App.js hidden
import AppTSX from "./App.tsx";
export default App = AppTSX;
```

:::info[交互示例]
[在 React 官方原文章节中运行、编辑 useContext 示例](https://react.dev/learn/typescript#typing-usecontext)。
:::

当存在一个合理的默认值时，这种方法可以正常工作。但有时没有这样一个合适的默认值，此时使用 `null` 作为默认值似乎比较合理。不过，为了让类型系统理解你的代码，需要显式为 `createContext` 设置 `ContextShape | null` 类型。

这就引出了一个问题：需要为 context 消费方消除类型中的 `| null`。我们建议让 Hook 在运行时检查该值是否存在，不存在就抛出错误：

```js {5, 16-20}
import { createContext, useContext, useState, useMemo } from 'react';

// This is a simpler example, but you can imagine a more complex object here
type ComplexObject = {
  kind: string
};

// The context is created with `| null` in the type, to accurately reflect the default value.
const Context = createContext<ComplexObject | null>(null);

// The `| null` will be removed via the check in the Hook.
const useGetComplexObject = () => {
  const object = useContext(Context);
  if (!object) { throw new Error("useGetComplexObject must be used within a Provider") }
  return object;
}

export default function MyApp() {
  const object = useMemo(() => ({ kind: "complex" }), []);

  return (
    <Context value={object}>
      <MyComponent />
    </Context>
  )
}

function MyComponent() {
  const object = useGetComplexObject();

  return (
    <div>
      <p>Current object: {object.kind}</p>
    </div>
  )
}
```

### `useMemo` {#typing-usememo}

:::info[注意]
[React Compiler](/zh-doc-react/learn/react-compiler/) 会自动对值和函数进行记忆化，减少手动调用 `useMemo` 的必要性。可以使用编译器自动处理记忆化。
:::

[`useMemo`](/zh-doc-react/reference/react/useMemo/) Hook 会通过函数调用创建或重新访问一个记忆化后的值，仅当作为第二个参数传入的依赖项发生变化时才重新运行该函数。调用这个 Hook 的结果类型，是根据第一个参数中的函数返回值推断出来的。也可以向 Hook 提供类型实参，使类型更加明确。

```ts
// The type of visibleTodos is inferred from the return value of filterTodos
const visibleTodos = useMemo(() => filterTodos(todos, tab), [todos, tab]);
```

### `useCallback` {#typing-usecallback}

:::info[注意]
[React Compiler](/zh-doc-react/learn/react-compiler/) 会自动对值和函数进行记忆化，减少手动调用 `useCallback` 的必要性。可以使用编译器自动处理记忆化。
:::

只要传入第二个参数的依赖项保持不变，[`useCallback`](/zh-doc-react/reference/react/useCallback/) 就会提供一个稳定的函数引用。与 `useMemo` 类似，函数的类型根据第一个参数中函数的返回值推断而来，也可以向 Hook 提供类型实参，使类型更加明确。

```ts
const handleClick = useCallback(() => {
  // ...
}, [todos]);
```

在 TypeScript 严格模式中，`useCallback` 要求为回调函数中的参数添加类型。这是因为回调函数的类型是根据函数返回值推断而来的，没有参数类型，类型系统就无法完整理解该类型。

根据编码风格偏好，也可以在定义回调的同时使用 React 类型中的 `*EventHandler` 函数类型，为事件处理函数提供类型：

```ts
import { useState, useCallback } from 'react';

export default function Form() {
  const [value, setValue] = useState("Change me");

  const handleChange = useCallback<React.ChangeEventHandler<HTMLInputElement>>((event) => {
    setValue(event.currentTarget.value);
  }, [setValue])

  return (
    <>
      <input value={value} onChange={handleChange} />
      <p>Value: {value}</p>
    </>
  );
}
```

## 常用类型 {#useful-types}

`@types/react` 包提供的类型非常丰富。等熟悉 React 与 TypeScript 如何协同工作后，很值得阅读一下这些类型。你可以在 [DefinitelyTyped 的 React 文件夹](https://github.com/DefinitelyTyped/DefinitelyTyped/blob/master/types/react/index.d.ts)中找到它们。这里将介绍其中几个比较常用的类型。

### DOM 事件 {#typing-dom-events}

在 React 中处理 DOM 事件时，事件的类型往往可以从事件处理函数推断出来。不过，如果想提取一个函数并将其传给事件处理函数，就需要显式指定事件的类型。

```tsx src/App.tsx active
import { useState } from 'react';

export default function Form() {
  const [value, setValue] = useState("Change me");

  function handleChange(event: React.ChangeEvent<HTMLInputElement>) {
    setValue(event.currentTarget.value);
  }

  return (
    <>
      <input value={value} onChange={handleChange} />
      <p>Value: {value}</p>
    </>
  );
}
```

```js src/App.js hidden
import AppTSX from "./App.tsx";
export default App = AppTSX;
```

:::info[交互示例]
[在 React 官方原文章节中运行、编辑 DOM 事件类型示例](https://react.dev/learn/typescript#typing-dom-events)。
:::

React 的类型定义提供了许多事件类型，完整列表可在[此处](https://github.com/DefinitelyTyped/DefinitelyTyped/blob/b580df54c0819ec9df62b0835a315dd48b8594a9/types/react/index.d.ts#L1247C1-L1373)找到，其基于 [DOM 中最常使用的事件](https://developer.mozilla.org/en-US/docs/Web/Events)。

确定需要哪个类型时，可以先将鼠标悬停在正在使用的事件处理函数上，查看提示信息，其中会显示该事件的类型。

如果需要使用一个未包含在该列表中的事件，可以使用 `React.SyntheticEvent` 类型，它是所有事件的基础类型。

### Children {#typing-children}

有两种常见的方式来描述组件的 children。第一种是使用 `React.ReactNode` 类型，它是 JSX 中可作为子元素传入的所有可能类型的联合：

```ts
interface ModalRendererProps {
  title: string;
  children: React.ReactNode;
}
```

这是对 children 非常宽泛的定义。第二种是使用 `React.ReactElement` 类型，它仅包含 JSX 元素，不包括字符串或数字等 JavaScript 原始值：

```ts
interface ModalRendererProps {
  title: string;
  children: React.ReactElement;
}
```

注意，TypeScript 无法描述 children 必须是某种特定类型的 JSX 元素，因此不能使用类型系统描述一个只接收 `<li>` 子元素的组件。

在[这个 TypeScript Playground](https://www.typescriptlang.org/play?#code/JYWwDg9gTgLgBAJQKYEMDG8BmUIjgIilQ3wChSB6CxYmAOmXRgDkIATJOdNJMGAZzgwAFpxAR+8YADswAVwGkZMJFEzpOjDKw4AFHGEEBvUnDhphwADZsi0gFw0mDWjqQBuUgF9yaCNMlENzgAXjgACjADfkctFnYkfQhDAEpQgD44AB42YAA3dKMo5P46C2tbJGkvLIpcgt9-QLi3AEEwMFCItJDMrPTTbIQ3dKywdIB5aU4kKyQQKpha8drhhIGzLLWODbNs3b3s8YAxKBQAcwXpAThMaGWDvbH0gFloGbmrgQfBzYpd1YjQZbEYARkB6zMwO2SHSAAlZlYIBCdtCRkZpHIrFYahQYQD8UYYFA5EhcfjyGYqHAXnJAsIUHlOOUbHYhMIIHJzsI0Qk4P9SLUBuRqXEXEwAKKfRZcNA8PiCfxWACecAAUgBlAAacFm80W-CU11U6h4TgwUv11yShjgJjMLMqDnN9Dilq+nh8pD8AXgCHdMrCkWisVoAet0R6fXqhWKhjKllZVVxMcavpd4Zg7U6Qaj+2hmdG4zeRF10uu-Aeq0LBfLMEe-V+T2L7zLVu+FBWLdLeq+lc7DYFf39deFVOotMCACNOCh1dq219a+30uC8YWoZsRyuEdjkevR8uvoVMdjyTWt4WiSSydXD4NqZP4AymeZE072ZzuUeZQKheQgA) 中，可以借助类型检查器查看 `React.ReactNode` 和 `React.ReactElement` 两种类型的示例。

### Style Props {#typing-style-props}

在 React 中使用内联样式时，可以通过 `React.CSSProperties` 描述传入 `style` prop 的对象。此类型覆盖所有可能的 CSS 属性，可以很好地确保你向 `style` prop 传递的是有效 CSS 属性，并在编辑器中获得自动补全。

```ts
interface MyComponentProps {
  style: React.CSSProperties;
}
```

## 进一步学习 {#further-learning}

本指南介绍了在 React 中使用 TypeScript 的基础知识，不过还有很多值得学习的内容。文档中各个 API 页面可能包含更深入的 TypeScript 使用说明。

我们推荐以下资源：

- [TypeScript 手册](https://www.typescriptlang.org/docs/handbook/)是 TypeScript 官方文档，涵盖了大多数关键语言特性。
- [TypeScript 版本发布说明](https://devblogs.microsoft.com/typescript/)深入介绍新特性。
- [React TypeScript Cheatsheet](https://react-typescript-cheatsheet.netlify.app/) 是一份由社区维护的 React 与 TypeScript 使用速查表，涵盖许多有用的边缘情况，内容比本文档更广泛。
- [TypeScript 社区 Discord](https://discord.com/invite/typescript) 是提出问题并获得 TypeScript 和 React 相关问题帮助的好地方。
