---
title: "createContext"
slug: "reference/react/createContext"
original: "https://react.dev/reference/react/createContext"
sourceHash: "a4ef08604eb0fe103b977a67ab00ec4ec0139a88234ba259b3f112e06acc2eb2"
---

<span id="createcontext-api"></span>

`createContext` 让你创建一个组件可以提供或读取的 [context（上下文）](/zh-doc-react/learn/passing-data-deeply-with-context/)。

```js
const SomeContext = createContext(defaultValue)
```

---

## API 参考 {#reference}

### `createContext(defaultValue)` {#createcontext}

在所有组件之外调用 `createContext` 来创建 context。

```js
import { createContext } from 'react';

const ThemeContext = createContext('light');
```

[参见下方的更多示例。](#usage)

#### 参数 {#parameters}

- `defaultValue`：如果读取 context 的组件上方的组件树中没有匹配的 context provider，就使用你设定的这个值。如果没有有意义的默认值，请指定 `null`。默认值是“最后兜底”的值。它是静态的，永远不会随时间变化。

#### 返回值 {#returns}

`createContext` 返回一个 context 对象。

**context 对象本身并不保存任何信息。** 它表示其他组件读取或提供的是*哪个* context。通常，你会在上层组件中使用 [`SomeContext`](#provider) 指定 context 值，并在下层组件中调用 [`useContext(SomeContext)`](/zh-doc-react/reference/react/useContext/) 读取它。context 对象有以下几个属性：

- `SomeContext` 让你向组件提供 context 值。
- `SomeContext.Consumer` 是另一种很少使用的读取 context 值的方式。
- `SomeContext.Provider` 是 React 19 之前提供 context 值的旧式方式。

---

### `SomeContext` Provider {#provider}

用 context provider 包裹组件，就能为其内部所有组件指定该 context 的值：

```js
function App() {
  const [theme, setTheme] = useState('light');
  // ...
  return (
    <ThemeContext value={theme}>
      <Page />
    </ThemeContext>
  );
}
```

:::info[注意]
从 React 19 开始，可以将 `<SomeContext>` 渲染为 provider。

对于更早的 React 版本，请使用 `<SomeContext.Provider>`。
:::

#### Props {#provider-props}

- `value`：希望传递给此 provider 内所有读取该 context 的组件的值，无论这些组件位于多深的位置。context 值可以是任何类型。provider 内部调用 [`useContext(SomeContext)`](/zh-doc-react/reference/react/useContext/) 的组件，会接收其上方最内层对应 context provider 的 `value`。

---

### `SomeContext.Consumer` {#consumer}

在 `useContext` 出现之前，读取 context 有一种更早的方式：

```js
function Button() {
  // 🟡 Legacy way (not recommended)
  return (
    <ThemeContext.Consumer>
      {theme => (
        <button className={theme} />
      )}
    </ThemeContext.Consumer>
  );
}
```

虽然这种旧方式仍然有效，但 **新编写的代码应当改用 [`useContext()`](/zh-doc-react/reference/react/useContext/) 读取 context：**

```js
function Button() {
  // ✅ Recommended way
  const theme = useContext(ThemeContext);
  return <button className={theme} />;
}
```

#### Props {#consumer-props}

- `children`：一个函数。React 会按照与 [`useContext()`](/zh-doc-react/reference/react/useContext/) 相同的算法确定当前 context 值，将它传给你提供的函数，然后渲染该函数返回的结果。每当父组件提供的 context 发生变化时，React 也会重新运行该函数并更新 UI。

---

## 用法 {#usage}

### 创建 context {#creating-context}

context 允许组件在无需显式传递 props 的情况下，[将信息传递到深层组件](/zh-doc-react/learn/passing-data-deeply-with-context/)。

在所有组件之外调用 `createContext`，创建一个或多个 context。

```js [[1, 3, "ThemeContext"], [1, 4, "AuthContext"], [3, 3, "'light'"], [3, 4, "null"]]
import { createContext } from 'react';

const ThemeContext = createContext('light');
const AuthContext = createContext(null);
```

`createContext` 返回一个 ① context 对象。组件可以将它传递给 [`useContext()`](/zh-doc-react/reference/react/useContext/) 来读取 context：

```js [[1, 2, "ThemeContext"], [1, 7, "AuthContext"]]
function Button() {
  const theme = useContext(ThemeContext);
  // ...
}

function Profile() {
  const currentUser = useContext(AuthContext);
  // ...
}
```

默认情况下，它们收到的值就是创建 context 时指定的 ③ 默认值。不过，仅靠这一点并不实用，因为默认值永远不会改变。

context 的实用之处在于，你可以**从组件中提供其他动态值：**

```js {8-9,11-12}
function App() {
  const [theme, setTheme] = useState('dark');
  const [currentUser, setCurrentUser] = useState({ name: 'Taylor' });

  // ...

  return (
    <ThemeContext value={theme}>
      <AuthContext value={currentUser}>
        <Page />
      </AuthContext>
    </ThemeContext>
  );
}
```

现在，`Page` 组件及其内部的所有组件，无论层级有多深，都能“看到”传入的 context 值。如果传入的 context 值发生变化，React 也会重新渲染读取该 context 的组件。

[进一步了解如何读取和提供 context，并查看示例。](/zh-doc-react/reference/react/useContext/)

---

### 从文件导入和导出 context {#importing-and-exporting-context-from-a-file}

通常，不同文件中的组件需要访问同一个 context。因此，人们常常在单独的文件中声明 context。然后，可以使用 [`export` 语句](https://developer.mozilla.org/en-US/docs/web/javascript/reference/statements/export) 让其他文件也可以使用该 context：

```js {4-5}
// Contexts.js
import { createContext } from 'react';

export const ThemeContext = createContext('light');
export const AuthContext = createContext(null);
```

接下来，在其他文件中声明的组件就可以使用 [`import`](https://developer.mozilla.org/en-US/docs/web/javascript/reference/statements/import) 语句来读取或提供该 context：

```js {2}
// Button.js
import { ThemeContext } from './Contexts.js';

function Button() {
  const theme = useContext(ThemeContext);
  // ...
}
```

```js {2}
// App.js
import { ThemeContext, AuthContext } from './Contexts.js';

function App() {
  // ...
  return (
    <ThemeContext value={theme}>
      <AuthContext value={currentUser}>
        <Page />
      </AuthContext>
    </ThemeContext>
  );
}
```

这与[导入和导出组件](/zh-doc-react/learn/importing-and-exporting-components/)的方式类似。

---

## 故障排查 {#troubleshooting}

### 找不到改变 context 值的方法 {#i-cant-find-a-way-to-change-the-context-value}

下面这样的代码指定的是 context 的*默认值*：

```js
const ThemeContext = createContext('light');
```

这个值永远不会改变。只有在找不到上方匹配的 provider 时，React 才会将它作为兜底值使用。

如果要让 context 随时间变化，请[添加 state，并使用 context provider 包裹组件](/zh-doc-react/reference/react/useContext/#updating-data-passed-via-context)。
