---
title: "useContext"
slug: "reference/react/useContext"
original: "https://react.dev/reference/react/useContext"
sourceHash: "b3005d24cc2f7c7d09a7506b7ad3d18329dc62d92bb90a7e6ab080b351d91f5c"
---

<span id="react-usecontext-title"></span>

`useContext` 是一个 React Hook，可让你从组件中读取并订阅 [Context](/zh-doc-react/learn/passing-data-deeply-with-context/)。

```js
const value = useContext(SomeContext)
```

## API 参考 {#reference}

### `useContext(SomeContext)` {#usecontext}

在组件的顶层调用 `useContext`，以读取并订阅 [Context](/zh-doc-react/learn/passing-data-deeply-with-context/)。

```js
import { useContext } from 'react';

function MyComponent() {
  const theme = useContext(ThemeContext);
  // ...
```

[在下方查看更多示例。](#usage)

#### 参数 {#parameters}

* `SomeContext`：你之前使用 [`createContext`](/zh-doc-react/reference/react/createContext/) 创建的 Context。Context 本身并不保存信息，它只是表示你可以从组件提供或读取的信息种类。

#### 返回值 {#returns}

`useContext` 返回调用它的组件所对应的 Context 值。此值由组件树中调用组件上方最近的 `SomeContext` 接收到的 `value` 决定。如果没有这样的 Provider，则返回你在通过 [`createContext`](/zh-doc-react/reference/react/createContext/) 创建该 Context 时传入的 `defaultValue`。返回值始终是最新的。如果某个 Context 发生变化，React 会自动重新渲染读取该 Context 的组件。

#### 注意事项 {#caveats}

* 组件中的 `useContext()` 调用不会受到*同一个*组件所返回的 Provider 的影响。相应的 `<Context>` **必须位于**调用 `useContext()` 的组件**上方**。
* React 会从接收到不同 `value` 的 Provider 开始，**自动重新渲染**所有使用特定 Context 的子组件。之前和之后的值使用 [`Object.is`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/is) 进行比较。使用 [`memo`](/zh-doc-react/reference/react/memo/) 跳过重新渲染并不会阻止子组件接收新的 Context 值。
* 如果构建系统在输出中产生重复的模块（使用符号链接时可能发生这种情况），Context 就可能无法正常工作。仅当你用于提供 Context 的 `SomeContext` 与用于读取 Context 的 `SomeContext` ***确实是同一个对象***（通过 `===` 比较判断）时，才有效地通过 Context 传递内容。

## 用法 {#usage}

### 向组件树深处传递数据 {#passing-data-deeply-into-the-tree}

在组件的顶层调用 `useContext` 来读取并订阅 [Context](/zh-doc-react/learn/passing-data-deeply-with-context/)。

```js [[2, 4, "theme"], [1, 4, "ThemeContext"]]
import { useContext } from 'react';

function Button() {
  const theme = useContext(ThemeContext);
  // ...
```

`useContext` 返回所传入的 **Context**（步骤 1）对应的 **Context 值**（步骤 2）。为了确定该值，React 会搜索组件树，找到这个特定 Context **在上方最近的 Provider**。

要将 Context 传递给 `Button`，请将其自身或某个父组件包装在相应的 Context Provider 中：

```js [[1, 3, "ThemeContext"], [2, 3, "\\"dark\\""], [1, 5, "ThemeContext"]]
function MyPage() {
  return (
    <ThemeContext value="dark">
      <Form />
    </ThemeContext>
  );
}

function Form() {
  // ... renders buttons inside ...
}
```

在 Provider 和 `Button` 之间有多少层组件并不重要。当 `Form` 内部*任意位置*的 `Button` 调用 `useContext(ThemeContext)` 时，它都会接收到 `"dark"` 作为值。

:::warning[陷阱]
`useContext()` 始终查找调用它的组件*上方*最近的 Provider。它向上搜索，**不会**考虑你在调用 `useContext()` 的同一个组件中提供的 Provider。
:::

:::info[交互示例]
[在 React 官方原文章节中运行、编辑此示例](https://react.dev/reference/react/useContext#passing-data-deeply-into-the-tree)。

以下保留完整示例代码。
:::

```js
import { createContext, useContext } from 'react';

const ThemeContext = createContext(null);

export default function MyApp() {
  return (
    <ThemeContext value="dark">
      <Form />
    </ThemeContext>
  )
}

function Form() {
  return (
    <Panel title="Welcome">
      <Button>Sign up</Button>
      <Button>Log in</Button>
    </Panel>
  );
}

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

### 更新通过 Context 传递的数据 {#updating-data-passed-via-context}

通常希望 Context 随时间发生变化。要更新 Context，请将它与 [state](/zh-doc-react/reference/react/useState/) 结合使用。在父组件中声明一个 state 变量，将当前 state 作为 **Context 值**（步骤 2）传递给 Provider。

```js {2} [[1, 4, "ThemeContext"], [2, 4, "theme"], [1, 11, "ThemeContext"]]
function MyPage() {
  const [theme, setTheme] = useState('dark');
  return (
    <ThemeContext value={theme}>
      <Form />
      <Button onClick={() => {
        setTheme('light');
      }}>
        Switch to light theme
      </Button>
    </ThemeContext>
  );
}
```

现在，Provider 内的任何 `Button` 都将接收到当前的 `theme` 值。如果调用 `setTheme` 更新传递给 Provider 的 `theme` 值，所有 `Button` 组件都会使用新的 `'light'` 值重新渲染。

### 更新 Context 的示例 {#examples-basic}

#### 通过 Context 更新值 {#updating-a-value-via-context}

在这个示例中，`MyApp` 组件保存一个 state 变量，随后将它传递给 `ThemeContext` Provider。勾选“Dark mode”复选框将更新 state。更改所提供的值会重新渲染使用该 Context 的所有组件。

:::info[交互示例]
[在 React 官方原文章节中运行、编辑此示例](https://react.dev/reference/react/useContext#updating-a-value-via-context)。

以下保留完整示例代码。
:::

```js
import { createContext, useContext, useState } from 'react';

const ThemeContext = createContext(null);

export default function MyApp() {
  const [theme, setTheme] = useState('light');
  return (
    <ThemeContext value={theme}>
      <Form />
      <label>
        <input
          type="checkbox"
          checked={theme === 'dark'}
          onChange={(e) => {
            setTheme(e.target.checked ? 'dark' : 'light')
          }}
        />
        Use dark mode
      </label>
    </ThemeContext>
  )
}

function Form({ children }) {
  return (
    <Panel title="Welcome">
      <Button>Sign up</Button>
      <Button>Log in</Button>
    </Panel>
  );
}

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
```

```css
.panel-light,
.panel-dark {
  border: 1px solid black;
  border-radius: 4px;
  padding: 20px;
  margin-bottom: 10px;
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

注意，`value="dark"` 传递的是 `"dark"` 字符串，而 `value={theme}` 通过 [JSX 花括号](/zh-doc-react/learn/javascript-in-jsx-with-curly-braces/)传递 JavaScript 变量 `theme` 的值。花括号也允许传递非字符串类型的 Context 值。

#### 通过 Context 更新对象 {#updating-an-object-via-context}

在这个示例中，存在一个保存对象的 `currentUser` state 变量。你将 `{ currentUser, setCurrentUser }` 组合成单个对象，并通过 `value={}` 中的 Context 向下传递它。这样，下面的任何组件（例如 `LoginButton`）都可读取 `currentUser` 和 `setCurrentUser`，并在需要时调用 `setCurrentUser`。

:::info[交互示例]
[在 React 官方原文章节中运行、编辑此示例](https://react.dev/reference/react/useContext#updating-an-object-via-context)。

以下保留完整示例代码。
:::

```js
import { createContext, useContext, useState } from 'react';

const CurrentUserContext = createContext(null);

export default function MyApp() {
  const [currentUser, setCurrentUser] = useState(null);
  return (
    <CurrentUserContext
      value={{
        currentUser,
        setCurrentUser
      }}
    >
      <Form />
    </CurrentUserContext>
  );
}

function Form({ children }) {
  return (
    <Panel title="Welcome">
      <LoginButton />
    </Panel>
  );
}

function LoginButton() {
  const {
    currentUser,
    setCurrentUser
  } = useContext(CurrentUserContext);

  if (currentUser !== null) {
    return <p>You logged in as {currentUser.name}.</p>;
  }

  return (
    <Button onClick={() => {
      setCurrentUser({ name: 'Advika' })
    }}>Log in as Advika</Button>
  );
}

function Panel({ title, children }) {
  return (
    <section className="panel">
      <h1>{title}</h1>
      {children}
    </section>
  )
}

function Button({ children, onClick }) {
  return (
    <button className="button" onClick={onClick}>
      {children}
    </button>
  );
}
```

```css
label {
  display: block;
}

.panel {
  border: 1px solid black;
  border-radius: 4px;
  padding: 20px;
  margin-bottom: 10px;
}

.button {
  border: 1px solid #777;
  padding: 5px;
  margin-right: 10px;
  margin-top: 10px;
}
```

#### 多个 Context {#multiple-contexts}

在这个示例中，有两个独立的 Context。`ThemeContext` 提供当前主题，它是一个字符串；而 `CurrentUserContext` 保存代表当前用户的对象。

:::info[交互示例]
[在 React 官方原文章节中运行、编辑此示例](https://react.dev/reference/react/useContext#multiple-contexts)。

以下保留完整示例代码。
:::

```js
import { createContext, useContext, useState } from 'react';

const ThemeContext = createContext(null);
const CurrentUserContext = createContext(null);

export default function MyApp() {
  const [theme, setTheme] = useState('light');
  const [currentUser, setCurrentUser] = useState(null);
  return (
    <ThemeContext value={theme}>
      <CurrentUserContext
        value={{
          currentUser,
          setCurrentUser
        }}
      >
        <WelcomePanel />
        <label>
          <input
            type="checkbox"
            checked={theme === 'dark'}
            onChange={(e) => {
              setTheme(e.target.checked ? 'dark' : 'light')
            }}
          />
          Use dark mode
        </label>
      </CurrentUserContext>
    </ThemeContext>
  )
}

function WelcomePanel({ children }) {
  const {currentUser} = useContext(CurrentUserContext);
  return (
    <Panel title="Welcome">
      {currentUser !== null ?
        <Greeting /> :
        <LoginForm />
      }
    </Panel>
  );
}

function Greeting() {
  const {currentUser} = useContext(CurrentUserContext);
  return (
    <p>You logged in as {currentUser.name}.</p>
  )
}

function LoginForm() {
  const {setCurrentUser} = useContext(CurrentUserContext);
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const canLogin = firstName.trim() !== '' && lastName.trim() !== '';
  return (
    <>
      <label>
        First name{': '}
        <input
          required
          value={firstName}
          onChange={e => setFirstName(e.target.value)}
        />
      </label>
      <label>
        Last name{': '}
        <input
        required
          value={lastName}
          onChange={e => setLastName(e.target.value)}
        />
      </label>
      <Button
        disabled={!canLogin}
        onClick={() => {
          setCurrentUser({
            name: firstName + ' ' + lastName
          });
        }}
      >
        Log in
      </Button>
      {!canLogin && <i>Fill in both fields.</i>}
    </>
  );
}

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

function Button({ children, disabled, onClick }) {
  const theme = useContext(ThemeContext);
  const className = 'button-' + theme;
  return (
    <button
      className={className}
      disabled={disabled}
      onClick={onClick}
    >
      {children}
    </button>
  );
}
```

```css
label {
  display: block;
}

.panel-light,
.panel-dark {
  border: 1px solid black;
  border-radius: 4px;
  padding: 20px;
  margin-bottom: 10px;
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

#### 将 Provider 提取到组件中 {#extracting-providers-to-a-component}

随着应用增长，靠近应用根部的位置出现一个 Context 的“金字塔”是符合预期的。这没有什么问题。不过，如果从美观角度来说不喜欢这种嵌套，可以将 Provider 提取到一个组件中。在这个示例中，`MyProviders` 隐藏了“连接工作”，并在必要的 Provider 内渲染传给它的 children。请注意，`MyApp` 本身需要 `theme` 和 `setTheme` state，因此 `MyApp` 仍拥有这部分 state。

:::info[交互示例]
[在 React 官方原文章节中运行、编辑此示例](https://react.dev/reference/react/useContext#extracting-providers-to-a-component)。

以下保留完整示例代码。
:::

```js
import { createContext, useContext, useState } from 'react';

const ThemeContext = createContext(null);
const CurrentUserContext = createContext(null);

export default function MyApp() {
  const [theme, setTheme] = useState('light');
  return (
    <MyProviders theme={theme} setTheme={setTheme}>
      <WelcomePanel />
      <label>
        <input
          type="checkbox"
          checked={theme === 'dark'}
          onChange={(e) => {
            setTheme(e.target.checked ? 'dark' : 'light')
          }}
        />
        Use dark mode
      </label>
    </MyProviders>
  );
}

function MyProviders({ children, theme, setTheme }) {
  const [currentUser, setCurrentUser] = useState(null);
  return (
    <ThemeContext value={theme}>
      <CurrentUserContext
        value={{
          currentUser,
          setCurrentUser
        }}
      >
        {children}
      </CurrentUserContext>
    </ThemeContext>
  );
}

function WelcomePanel({ children }) {
  const {currentUser} = useContext(CurrentUserContext);
  return (
    <Panel title="Welcome">
      {currentUser !== null ?
        <Greeting /> :
        <LoginForm />
      }
    </Panel>
  );
}

function Greeting() {
  const {currentUser} = useContext(CurrentUserContext);
  return (
    <p>You logged in as {currentUser.name}.</p>
  )
}

function LoginForm() {
  const {setCurrentUser} = useContext(CurrentUserContext);
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const canLogin = firstName !== '' && lastName !== '';
  return (
    <>
      <label>
        First name{': '}
        <input
          required
          value={firstName}
          onChange={e => setFirstName(e.target.value)}
        />
      </label>
      <label>
        Last name{': '}
        <input
        required
          value={lastName}
          onChange={e => setLastName(e.target.value)}
        />
      </label>
      <Button
        disabled={!canLogin}
        onClick={() => {
          setCurrentUser({
            name: firstName + ' ' + lastName
          });
        }}
      >
        Log in
      </Button>
      {!canLogin && <i>Fill in both fields.</i>}
    </>
  );
}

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

function Button({ children, disabled, onClick }) {
  const theme = useContext(ThemeContext);
  const className = 'button-' + theme;
  return (
    <button
      className={className}
      disabled={disabled}
      onClick={onClick}
    >
      {children}
    </button>
  );
}
```

```css
label {
  display: block;
}

.panel-light,
.panel-dark {
  border: 1px solid black;
  border-radius: 4px;
  padding: 20px;
  margin-bottom: 10px;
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

#### 借助 Context 和 reducer 扩展应用 {#scaling-up-with-context-and-a-reducer}

在较大的应用中，通常会将 Context 与 [reducer](/zh-doc-react/reference/react/useReducer/) 结合，以便从组件中提取与某些 state 相关的逻辑。在此示例中，所有的“连接工作”都隐藏在 `TasksContext.js` 中，它包含一个 reducer 和两个独立的 Context。

阅读此示例的[完整讲解](/zh-doc-react/learn/scaling-up-with-reducer-and-context/)。

:::info[交互示例]
[在 React 官方原文章节中运行、编辑此示例](https://react.dev/reference/react/useContext#scaling-up-with-context-and-a-reducer)。

以下保留完整示例代码。
:::

```js src/App.js
import AddTask from './AddTask.js';
import TaskList from './TaskList.js';
import { TasksProvider } from './TasksContext.js';

export default function TaskApp() {
  return (
    <TasksProvider>
      <h1>Day off in Kyoto</h1>
      <AddTask />
      <TaskList />
    </TasksProvider>
  );
}
```

```js src/TasksContext.js
import { createContext, useContext, useReducer } from 'react';

const TasksContext = createContext(null);

const TasksDispatchContext = createContext(null);

export function TasksProvider({ children }) {
  const [tasks, dispatch] = useReducer(
    tasksReducer,
    initialTasks
  );

  return (
    <TasksContext value={tasks}>
      <TasksDispatchContext value={dispatch}>
        {children}
      </TasksDispatchContext>
    </TasksContext>
  );
}

export function useTasks() {
  return useContext(TasksContext);
}

export function useTasksDispatch() {
  return useContext(TasksDispatchContext);
}

function tasksReducer(tasks, action) {
  switch (action.type) {
    case 'added': {
      return [...tasks, {
        id: action.id,
        text: action.text,
        done: false
      }];
    }
    case 'changed': {
      return tasks.map(t => {
        if (t.id === action.task.id) {
          return action.task;
        } else {
          return t;
        }
      });
    }
    case 'deleted': {
      return tasks.filter(t => t.id !== action.id);
    }
    default: {
      throw Error('Unknown action: ' + action.type);
    }
  }
}

const initialTasks = [
  { id: 0, text: 'Philosopher’s Path', done: true },
  { id: 1, text: 'Visit the temple', done: false },
  { id: 2, text: 'Drink matcha', done: false }
];
```

```js src/AddTask.js
import { useState } from 'react';
import { useTasksDispatch } from './TasksContext.js';

export default function AddTask() {
  const [text, setText] = useState('');
  const dispatch = useTasksDispatch();
  return (
    <>
      <input
        placeholder="Add task"
        value={text}
        onChange={e => setText(e.target.value)}
      />
      <button onClick={() => {
        setText('');
        dispatch({
          type: 'added',
          id: nextId++,
          text: text,
        });
      }}>Add</button>
    </>
  );
}

let nextId = 3;
```

```js src/TaskList.js
import { useState } from 'react';
import { useTasks, useTasksDispatch } from './TasksContext.js';

export default function TaskList() {
  const tasks = useTasks();
  return (
    <ul>
      {tasks.map(task => (
        <li key={task.id}>
          <Task task={task} />
        </li>
      ))}
    </ul>
  );
}

function Task({ task }) {
  const [isEditing, setIsEditing] = useState(false);
  const dispatch = useTasksDispatch();
  let taskContent;
  if (isEditing) {
    taskContent = (
      <>
        <input
          value={task.text}
          onChange={e => {
            dispatch({
              type: 'changed',
              task: {
                ...task,
                text: e.target.value
              }
            });
          }} />
        <button onClick={() => setIsEditing(false)}>
          Save
        </button>
      </>
    );
  } else {
    taskContent = (
      <>
        {task.text}
        <button onClick={() => setIsEditing(true)}>
          Edit
        </button>
      </>
    );
  }
  return (
    <label>
      <input
        type="checkbox"
        checked={task.done}
        onChange={e => {
          dispatch({
            type: 'changed',
            task: {
              ...task,
              done: e.target.checked
            }
          });
        }}
      />
      {taskContent}
      <button onClick={() => {
        dispatch({
          type: 'deleted',
          id: task.id
        });
      }}>
        Delete
      </button>
    </label>
  );
}
```

```css
button { margin: 5px; }
li { list-style-type: none; }
ul, li { margin: 0; padding: 0; }
```

### 指定兜底默认值 {#specifying-a-fallback-default-value}

如果 React 在父组件树中找不到该特定 **Context**（步骤 1）的任何 Provider，那么 `useContext()` 返回的 Context 值将等于[创建 Context](/zh-doc-react/reference/react/createContext/) 时指定的**默认值**（步骤 3）：

```js [[1, 1, "ThemeContext"], [3, 1, "null"]]
const ThemeContext = createContext(null);
```


默认值**永远不会改变**。如果想要更新 Context，请如[上文所述](#updating-data-passed-via-context)将其与 state 配合使用。

通常，可以用某个更有意义的值而不是 `null` 作为默认值，例如：

```js [[1, 1, "ThemeContext"], [3, 1, "light"]]
const ThemeContext = createContext('light');
```

这样，如果你不小心在没有相应 Provider 的情况下渲染某个组件，它也不会因此出错。这还有助于组件在测试环境中正常运行，而无需在测试中设置大量 Provider。

下面的示例中，“Toggle theme”按钮始终是浅色的，因为它**位于任何主题 Context Provider 之外**，且默认的 Context 主题值是 `'light'`。试着将默认主题编辑为 `'dark'`。

:::info[交互示例]
[在 React 官方原文章节中运行、编辑此示例](https://react.dev/reference/react/useContext#specifying-a-fallback-default-value)。

以下保留完整示例代码。
:::

```js
import { createContext, useContext, useState } from 'react';

const ThemeContext = createContext('light');

export default function MyApp() {
  const [theme, setTheme] = useState('light');
  return (
    <>
      <ThemeContext value={theme}>
        <Form />
      </ThemeContext>
      <Button onClick={() => {
        setTheme(theme === 'dark' ? 'light' : 'dark');
      }}>
        Toggle theme
      </Button>
    </>
  )
}

function Form({ children }) {
  return (
    <Panel title="Welcome">
      <Button>Sign up</Button>
      <Button>Log in</Button>
    </Panel>
  );
}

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

function Button({ children, onClick }) {
  const theme = useContext(ThemeContext);
  const className = 'button-' + theme;
  return (
    <button className={className} onClick={onClick}>
      {children}
    </button>
  );
}
```

```css
.panel-light,
.panel-dark {
  border: 1px solid black;
  border-radius: 4px;
  padding: 20px;
  margin-bottom: 10px;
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

### 为组件树的一部分覆盖 Context {#overriding-context-for-a-part-of-the-tree}

可以用具有不同值的 Provider 包装组件树的某一部分，从而覆盖该部分的 Context。

```js {3,5}
<ThemeContext value="dark">
  ...
  <ThemeContext value="light">
    <Footer />
  </ThemeContext>
  ...
</ThemeContext>
```

可以根据需要任意多次嵌套和覆盖 Provider。

### 覆盖 Context 的示例 {#examples}

#### 覆盖主题 {#overriding-a-theme}

这里，`Footer` *内部*的按钮接收到的 Context 值（`"light"`）与外部按钮接收到的（`"dark"`）不同。

:::info[交互示例]
[在 React 官方原文章节中运行、编辑此示例](https://react.dev/reference/react/useContext#overriding-a-theme)。

以下保留完整示例代码。
:::

```js
import { createContext, useContext } from 'react';

const ThemeContext = createContext(null);

export default function MyApp() {
  return (
    <ThemeContext value="dark">
      <Form />
    </ThemeContext>
  )
}

function Form() {
  return (
    <Panel title="Welcome">
      <Button>Sign up</Button>
      <Button>Log in</Button>
      <ThemeContext value="light">
        <Footer />
      </ThemeContext>
    </Panel>
  );
}

function Footer() {
  return (
    <footer>
      <Button>Settings</Button>
    </footer>
  );
}

function Panel({ title, children }) {
  const theme = useContext(ThemeContext);
  const className = 'panel-' + theme;
  return (
    <section className={className}>
      {title && <h1>{title}</h1>}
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
```

```css
footer {
  margin-top: 20px;
  border-top: 1px solid #aaa;
}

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

#### 自动嵌套标题 {#automatically-nested-headings}

嵌套 Context Provider 时，可以“累积”信息。在这个示例中，`Section` 组件跟踪用于指定章节嵌套深度的 `LevelContext`。它读取父章节中的 `LevelContext`，并向子组件提供增加了 1 的 `LevelContext` 数字。因此，`Heading` 组件可根据自己嵌套在多少个 `Section` 组件之内，自动决定使用 `<h1>`、`<h2>`、`<h3>` 等哪一个标签。

阅读此示例的[详细讲解](/zh-doc-react/learn/passing-data-deeply-with-context/)。

:::info[交互示例]
[在 React 官方原文章节中运行、编辑此示例](https://react.dev/reference/react/useContext#automatically-nested-headings)。

以下保留完整示例代码。
:::

```js
import Heading from './Heading.js';
import Section from './Section.js';

export default function Page() {
  return (
    <Section>
      <Heading>Title</Heading>
      <Section>
        <Heading>Heading</Heading>
        <Heading>Heading</Heading>
        <Heading>Heading</Heading>
        <Section>
          <Heading>Sub-heading</Heading>
          <Heading>Sub-heading</Heading>
          <Heading>Sub-heading</Heading>
          <Section>
            <Heading>Sub-sub-heading</Heading>
            <Heading>Sub-sub-heading</Heading>
            <Heading>Sub-sub-heading</Heading>
          </Section>
        </Section>
      </Section>
    </Section>
  );
}
```

```js src/Section.js
import { useContext } from 'react';
import { LevelContext } from './LevelContext.js';

export default function Section({ children }) {
  const level = useContext(LevelContext);
  return (
    <section className="section">
      <LevelContext value={level + 1}>
        {children}
      </LevelContext>
    </section>
  );
}
```

```js src/Heading.js
import { useContext } from 'react';
import { LevelContext } from './LevelContext.js';

export default function Heading({ children }) {
  const level = useContext(LevelContext);
  switch (level) {
    case 0:
      throw Error('Heading must be inside a Section!');
    case 1:
      return <h1>{children}</h1>;
    case 2:
      return <h2>{children}</h2>;
    case 3:
      return <h3>{children}</h3>;
    case 4:
      return <h4>{children}</h4>;
    case 5:
      return <h5>{children}</h5>;
    case 6:
      return <h6>{children}</h6>;
    default:
      throw Error('Unknown level: ' + level);
  }
}
```

```js src/LevelContext.js
import { createContext } from 'react';

export const LevelContext = createContext(0);
```

```css
.section {
  padding: 10px;
  margin: 5px;
  border-radius: 5px;
  border: 1px solid #aaa;
}
```

### 传递对象和函数时优化重新渲染 {#optimizing-re-renders-when-passing-objects-and-functions}

可以通过 Context 传递任何值，包括对象和函数。

```js [[2, 10, "{ currentUser, login }"]]
function MyApp() {
  const [currentUser, setCurrentUser] = useState(null);

  function login(response) {
    storeCredentials(response.credentials);
    setCurrentUser(response.user);
  }

  return (
    <AuthContext value={{ currentUser, login }}>
      <Page />
    </AuthContext>
  );
}
```

这里，**Context 值**（步骤 2）是一个具有两个属性的 JavaScript 对象，其中一个属性是函数。每当 `MyApp` 重新渲染时（例如路由更新），它都会成为一个指向*不同*函数的*不同*对象，因此 React 也必须重新渲染组件树深处调用 `useContext(AuthContext)` 的所有组件。

在较小的应用中，这不成问题。不过，如果底层数据（如 `currentUser`）没有变化，就没有必要重新渲染它们。为了帮助 React 利用这一点，可以用 [`useCallback`](/zh-doc-react/reference/react/useCallback/) 包装 `login` 函数，并用 [`useMemo`](/zh-doc-react/reference/react/useMemo/) 包装对象创建过程。这是一项性能优化：

```js {6,9,11,14,17}
import { useCallback, useMemo } from 'react';

function MyApp() {
  const [currentUser, setCurrentUser] = useState(null);

  const login = useCallback((response) => {
    storeCredentials(response.credentials);
    setCurrentUser(response.user);
  }, []);

  const contextValue = useMemo(() => ({
    currentUser,
    login
  }), [currentUser, login]);

  return (
    <AuthContext value={contextValue}>
      <Page />
    </AuthContext>
  );
}
```

经过这一修改，即使 `MyApp` 需要重新渲染，调用 `useContext(AuthContext)` 的组件也无需重新渲染，除非 `currentUser` 发生变化。

了解有关 [`useMemo`](/zh-doc-react/reference/react/useMemo/#skipping-re-rendering-of-components) 和 [`useCallback`](/zh-doc-react/reference/react/useCallback/#skipping-re-rendering-of-components) 的更多信息。

## 故障排查 {#troubleshooting}

### 我的组件无法读取 Provider 提供的值 {#my-component-doesnt-see-the-value-from-my-provider}

这种情况可能通过几种常见的方式发生：

1. 你在调用 `useContext()` 的同一个组件中（或其下方）渲染了 `<SomeContext>`。将 `<SomeContext>` 移至调用 `useContext()` 的组件的*外部和上方*。
2. 你可能忘记使用 `<SomeContext>` 包装组件，或者将它放在了与预想不同的组件树位置。使用 [React DevTools](/zh-doc-react/learn/react-developer-tools/) 检查层级是否正确。
3. 你可能遇到某个构建工具问题，导致从提供 Context 的组件看到的 `SomeContext` 与从读取 Context 的组件看到的 `SomeContext` 是两个不同的对象。例如，使用符号链接时就可能出现这种情况。可以将它们赋给类似 `window.SomeContext1` 与 `window.SomeContext2` 的全局变量，并在控制台中检查 `window.SomeContext1 === window.SomeContext2` 是否成立，以此验证。如果它们不相同，请在构建工具层面修复该问题。

### 虽然默认值不同，但我始终从 Context 得到 `undefined` {#i-am-always-getting-undefined-from-my-context-although-the-default-value-is-different}

你的组件树中可能有未设置 `value` 的 Provider：

```js {1,2}
// 🚩 Doesn't work: no value prop
<ThemeContext>
   <Button />
</ThemeContext>
```

如果忘记指定 `value`，就相当于传递了 `value={undefined}`。

你也可能误用了不同的 prop 名称：

```js {1,2}
// 🚩 Doesn't work: prop should be called "value"
<ThemeContext theme={theme}>
   <Button />
</ThemeContext>
```

以上两种情况，都应在控制台中看到 React 的警告。要修复它们，请将 prop 命名为 `value`：

```js {1,2}
// ✅ Passing the value prop
<ThemeContext value={theme}>
   <Button />
</ThemeContext>
```

注意，调用 `createContext(defaultValue)` 时提供的[默认值](#specifying-a-fallback-default-value)，只有**在上方完全没有匹配的 Provider 时**才会使用。如果父组件树中的某个位置存在一个 `<SomeContext value={undefined}>` 组件，调用 `useContext(SomeContext)` 的组件获得的 Context 值*就会是* `undefined`。
