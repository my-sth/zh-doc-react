---
title: "useReducer"
slug: "reference/react/useReducer"
original: "https://react.dev/reference/react/useReducer"
sourceHash: "bad86506c15d0f3cb27b951d84b60e0f4c8fcb832504e4aabd4097aee159e7bc"
---

<span id="react-usereducer-page"></span>

`useReducer` 是一个 React Hook，可用于向组件添加 [reducer](/zh-doc-react/learn/extracting-state-logic-into-a-reducer/)。

```js
const [state, dispatch] = useReducer(reducer, initialArg, init?)
```

## API 参考 {#reference}

### `useReducer(reducer, initialArg, init?)` {#usereducer}

在组件顶层调用 `useReducer`，通过 [reducer](/zh-doc-react/learn/extracting-state-logic-into-a-reducer/) 管理组件的状态。

```js
import { useReducer } from 'react';

function reducer(state, action) {
  // ...
}

function MyComponent() {
  const [state, dispatch] = useReducer(reducer, { age: 42 });
  // ...
```

[参见下文的更多示例。](#usage)

#### 参数 {#parameters}

- `reducer`：规定状态如何更新的 reducer 函数。它必须是纯函数，接收状态和 action 作为参数，并返回下一状态。状态和 action 可以是任意类型。
- `initialArg`：用于计算初始状态的值，可以是任意类型。如何根据它计算初始状态取决于下一个参数 `init`。
- **可选** `init`：应返回初始状态的初始化函数。如果未指定，初始状态就是 `initialArg`；否则，初始状态为调用 `init(initialArg)` 的结果。

#### 返回值 {#returns}

`useReducer` 返回一个恰好包含两个值的数组：

1. 当前状态。首次渲染时，它被设为 `init(initialArg)` 或 `initialArg`（没有 `init` 时）。
2. [`dispatch` 函数](#dispatch)，用于将状态更新为不同的值，并触发重新渲染。

#### 注意事项 {#caveats}

- `useReducer` 是 Hook，因此只能在**组件顶层**或自定义 Hook 中调用，不能在循环或条件语句中调用。如果需要这样做，请提取一个新组件，将状态移入其中。
- `dispatch` 函数的引用身份保持稳定，因此你经常会看到 Effect 的依赖项中省略它，但将它列入依赖项也不会触发 Effect。如果 linter 允许你省略某个依赖项而不报错，就可以安全地省略。[了解如何移除 Effect 依赖项。](/zh-doc-react/learn/removing-effect-dependencies/#move-dynamic-objects-and-functions-inside-your-effect)
- 在严格模式下，React 会**调用 reducer 和初始化函数两次**，以[帮助你发现意外引入的非纯逻辑](#my-reducer-or-initializer-function-runs-twice)。这种行为仅发生在开发环境，不影响生产环境。如果 reducer 和初始化函数都是纯函数（本来就应该如此），那么它不会影响你的逻辑。其中一次调用的结果会被忽略。

### `dispatch` 函数 {#dispatch}

`useReducer` 返回的 `dispatch` 函数可以将状态更新为另一个值，并触发重新渲染。你需要将 action 作为唯一参数传给 `dispatch`：

```js
const [state, dispatch] = useReducer(reducer, { age: 42 });

function handleClick() {
  dispatch({ type: 'incremented_age' });
  // ...
```

React 将当前 `state` 和传给 `dispatch` 的 action 交给你提供的 `reducer`，把它的返回值设为下一状态。

#### 参数 {#dispatch-parameters}

- `action`：用户执行的操作。它可以是任意类型的值。按照惯例，action 通常是一个对象，带有标识操作的 `type` 属性，也可以包含提供额外信息的其他属性。

#### 返回值 {#dispatch-returns}

`dispatch` 函数没有返回值。

#### 注意事项 {#setstate-caveats}

- `dispatch` 函数**只会为下一次渲染更新状态变量**。如果在调用 `dispatch` 后读取状态变量，[仍会得到调用前屏幕上对应的旧值](#ive-dispatched-an-action-but-logging-gives-me-the-old-state-value)。
- 如果提供的新值与当前 `state` 相同（由 [`Object.is`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/is) 判断），React 会**跳过该组件及其子组件的重新渲染**。这是一项优化。React 可能仍需调用你的组件，然后忽略结果，但不应影响你的代码。
- React 会[批量处理状态更新](/zh-doc-react/learn/queueing-a-series-of-state-updates/)。它在所有事件处理函数运行并调用各自的 `set` 函数之后才更新屏幕，从而避免一次事件期间多次重新渲染。在极少数需要强制 React 提前更新屏幕的情况下（如访问 DOM），可使用 [`flushSync`](/zh-doc-react/reference/react-dom/flushSync/)。

## 使用方法 {#usage}

### 向组件添加 reducer {#adding-a-reducer-to-a-component}

在组件顶层调用 `useReducer`，通过 [reducer](/zh-doc-react/learn/extracting-state-logic-into-a-reducer/) 管理状态。

```js [[1, 8, "state"], [2, 8, "dispatch"], [4, 8, "reducer"], [3, 8, "{ age: 42 }"]]
import { useReducer } from 'react';

function reducer(state, action) {
  // ...
}

function MyComponent() {
  const [state, dispatch] = useReducer(reducer, { age: 42 });
  // ...
```

`useReducer` 返回恰好包含两项的数组：

1. 该状态变量的**当前状态（①）**，最初为你提供的**初始状态（③）**。
2. **`dispatch` 函数（②）**，用于响应交互并改变状态。

要更新屏幕上的内容，调用 **`dispatch`（②）**，传递一个描述用户所执行操作的对象，称为 *action*：

```js [[2, 2, "dispatch"]]
function handleClick() {
  dispatch({ type: 'incremented_age' });
}
```

React 会把当前状态和 action 传给你的 **reducer 函数（④）**。reducer 计算并返回下一状态。React 保存这个下一状态，用它渲染组件，再更新 UI。

```js
import { useReducer } from 'react';

function reducer(state, action) {
  if (action.type === 'incremented_age') {
    return {
      age: state.age + 1
    };
  }
  throw Error('Unknown action.');
}

export default function Counter() {
  const [state, dispatch] = useReducer(reducer, { age: 42 });

  return (
    <>
      <button onClick={() => {
        dispatch({ type: 'incremented_age' })
      }}>
        Increment age
      </button>
      <p>Hello! You are {state.age}.</p>
    </>
  );
}
```

```css
button { display: block; margin-top: 10px; }
```

:::info[交互示例]
[在 React 官方原文章节中运行、编辑此示例](https://react.dev/reference/react/useReducer#adding-a-reducer-to-a-component)。
:::

`useReducer` 与 [`useState`](/zh-doc-react/reference/react/useState/) 非常相似，但它允许你将状态更新逻辑从事件处理函数移至组件之外的一个函数中。了解更多[如何在 `useState` 和 `useReducer` 之间选择](/zh-doc-react/learn/extracting-state-logic-into-a-reducer/#comparing-usestate-and-usereducer)。

### 编写 reducer 函数 {#writing-the-reducer-function}

reducer 函数可以这样声明：

```js
function reducer(state, action) {
  // ...
}
```

接下来需要填写计算并返回下一状态的代码。惯例是使用 [`switch` 语句](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/switch)。在 `switch` 的每个 `case` 分支中，计算并返回相应的下一状态。

```js {4-7,10-13}
function reducer(state, action) {
  switch (action.type) {
    case 'incremented_age': {
      return {
        name: state.name,
        age: state.age + 1
      };
    }
    case 'changed_name': {
      return {
        name: action.nextName,
        age: state.age
      };
    }
  }
  throw Error('Unknown action: ' + action.type);
}
```

action 可以采用任意结构。按照惯例，经常传递带有 `type` 属性来标识操作的对象。它应包含 reducer 计算下一状态所需的最少信息。

```js {5,9-12}
function Form() {
  const [state, dispatch] = useReducer(reducer, { name: 'Taylor', age: 42 });

  function handleButtonClick() {
    dispatch({ type: 'incremented_age' });
  }

  function handleInputChange(e) {
    dispatch({
      type: 'changed_name',
      nextName: e.target.value
    });
  }
  // ...
```

action 类型名称只在你的组件中有意义。[每个 action 描述一次交互，即使它会引起多项数据变更。](/zh-doc-react/learn/extracting-state-logic-into-a-reducer/#writing-reducers-well) 状态的结构任意，但通常是对象或数组。

阅读[将状态逻辑提取到 reducer 中](/zh-doc-react/learn/extracting-state-logic-into-a-reducer/)，了解更多。

:::warning[易错点]
状态是只读的。不要修改状态中的任何对象或数组：

```js {4,5}
function reducer(state, action) {
  switch (action.type) {
    case 'incremented_age': {
      // 🚩 Don't mutate an object in state like this:
      state.age = state.age + 1;
      return state;
    }
```

相反，始终从 reducer 返回新的对象：

```js {4-8}
function reducer(state, action) {
  switch (action.type) {
    case 'incremented_age': {
      // ✅ Instead, return a new object
      return {
        ...state,
        age: state.age + 1
      };
    }
```

阅读[更新状态中的对象](/zh-doc-react/learn/updating-objects-in-state/)和[更新状态中的数组](/zh-doc-react/learn/updating-arrays-in-state/)，了解更多。
:::

### useReducer 基础示例 {#examples-basic}

#### 表单（对象） {#form-object}

本例中，reducer 管理一个包含 `name` 和 `age` 两个字段的状态对象。

```js
import { useReducer } from 'react';

function reducer(state, action) {
  switch (action.type) {
    case 'incremented_age': {
      return {
        name: state.name,
        age: state.age + 1
      };
    }
    case 'changed_name': {
      return {
        name: action.nextName,
        age: state.age
      };
    }
  }
  throw Error('Unknown action: ' + action.type);
}

const initialState = { name: 'Taylor', age: 42 };

export default function Form() {
  const [state, dispatch] = useReducer(reducer, initialState);

  function handleButtonClick() {
    dispatch({ type: 'incremented_age' });
  }

  function handleInputChange(e) {
    dispatch({
      type: 'changed_name',
      nextName: e.target.value
    });
  }

  return (
    <>
      <input
        value={state.name}
        onChange={handleInputChange}
      />
      <button onClick={handleButtonClick}>
        Increment age
      </button>
      <p>Hello, {state.name}. You are {state.age}.</p>
    </>
  );
}
```

```css
button { display: block; margin-top: 10px; }
```

:::info[交互示例]
[在 React 官方原文章节中运行、编辑此示例](https://react.dev/reference/react/useReducer#form-object)。
:::

#### 待办清单（数组） {#todo-list-array}

本例中，reducer 管理一个任务数组。需要[以不修改原数组的方式更新它](/zh-doc-react/learn/updating-arrays-in-state/)。

```js src/App.js
import { useReducer } from 'react';
import AddTask from './AddTask.js';
import TaskList from './TaskList.js';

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

export default function TaskApp() {
  const [tasks, dispatch] = useReducer(
    tasksReducer,
    initialTasks
  );

  function handleAddTask(text) {
    dispatch({
      type: 'added',
      id: nextId++,
      text: text,
    });
  }

  function handleChangeTask(task) {
    dispatch({
      type: 'changed',
      task: task
    });
  }

  function handleDeleteTask(taskId) {
    dispatch({
      type: 'deleted',
      id: taskId
    });
  }

  return (
    <>
      <h1>Prague itinerary</h1>
      <AddTask
        onAddTask={handleAddTask}
      />
      <TaskList
        tasks={tasks}
        onChangeTask={handleChangeTask}
        onDeleteTask={handleDeleteTask}
      />
    </>
  );
}

let nextId = 3;
const initialTasks = [
  { id: 0, text: 'Visit Kafka Museum', done: true },
  { id: 1, text: 'Watch a puppet show', done: false },
  { id: 2, text: 'Lennon Wall pic', done: false }
];
```

```js src/AddTask.js hidden
import { useState } from 'react';

export default function AddTask({ onAddTask }) {
  const [text, setText] = useState('');
  return (
    <>
      <input
        placeholder="Add task"
        value={text}
        onChange={e => setText(e.target.value)}
      />
      <button onClick={() => {
        setText('');
        onAddTask(text);
      }}>Add</button>
    </>
  )
}
```

```js src/TaskList.js hidden
import { useState } from 'react';

export default function TaskList({
  tasks,
  onChangeTask,
  onDeleteTask
}) {
  return (
    <ul>
      {tasks.map(task => (
        <li key={task.id}>
          <Task
            task={task}
            onChange={onChangeTask}
            onDelete={onDeleteTask}
          />
        </li>
      ))}
    </ul>
  );
}

function Task({ task, onChange, onDelete }) {
  const [isEditing, setIsEditing] = useState(false);
  let taskContent;
  if (isEditing) {
    taskContent = (
      <>
        <input
          value={task.text}
          onChange={e => {
            onChange({
              ...task,
              text: e.target.value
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
          onChange({
            ...task,
            done: e.target.checked
          });
        }}
      />
      {taskContent}
      <button onClick={() => onDelete(task.id)}>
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

:::info[交互示例]
[在 React 官方原文章节中运行、编辑此示例](https://react.dev/reference/react/useReducer#todo-list-array)。
:::

#### 使用 Immer 编写简洁的更新逻辑 {#writing-concise-update-logic-with-immer}

如果觉得不修改原对象和数组的更新方式很繁琐，可以使用 [Immer](https://github.com/immerjs/use-immer#useimmerreducer) 等库减少重复代码。Immer 让你像直接修改对象一样编写简洁代码，但其底层执行的是不可变更新：

```js src/App.js
import { useImmerReducer } from 'use-immer';
import AddTask from './AddTask.js';
import TaskList from './TaskList.js';

function tasksReducer(draft, action) {
  switch (action.type) {
    case 'added': {
      draft.push({
        id: action.id,
        text: action.text,
        done: false
      });
      break;
    }
    case 'changed': {
      const index = draft.findIndex(t =>
        t.id === action.task.id
      );
      draft[index] = action.task;
      break;
    }
    case 'deleted': {
      return draft.filter(t => t.id !== action.id);
    }
    default: {
      throw Error('Unknown action: ' + action.type);
    }
  }
}

export default function TaskApp() {
  const [tasks, dispatch] = useImmerReducer(
    tasksReducer,
    initialTasks
  );

  function handleAddTask(text) {
    dispatch({
      type: 'added',
      id: nextId++,
      text: text,
    });
  }

  function handleChangeTask(task) {
    dispatch({
      type: 'changed',
      task: task
    });
  }

  function handleDeleteTask(taskId) {
    dispatch({
      type: 'deleted',
      id: taskId
    });
  }

  return (
    <>
      <h1>Prague itinerary</h1>
      <AddTask
        onAddTask={handleAddTask}
      />
      <TaskList
        tasks={tasks}
        onChangeTask={handleChangeTask}
        onDeleteTask={handleDeleteTask}
      />
    </>
  );
}

let nextId = 3;
const initialTasks = [
  { id: 0, text: 'Visit Kafka Museum', done: true },
  { id: 1, text: 'Watch a puppet show', done: false },
  { id: 2, text: 'Lennon Wall pic', done: false },
];
```

```js src/AddTask.js hidden
import { useState } from 'react';

export default function AddTask({ onAddTask }) {
  const [text, setText] = useState('');
  return (
    <>
      <input
        placeholder="Add task"
        value={text}
        onChange={e => setText(e.target.value)}
      />
      <button onClick={() => {
        setText('');
        onAddTask(text);
      }}>Add</button>
    </>
  )
}
```

```js src/TaskList.js hidden
import { useState } from 'react';

export default function TaskList({
  tasks,
  onChangeTask,
  onDeleteTask
}) {
  return (
    <ul>
      {tasks.map(task => (
        <li key={task.id}>
          <Task
            task={task}
            onChange={onChangeTask}
            onDelete={onDeleteTask}
          />
        </li>
      ))}
    </ul>
  );
}

function Task({ task, onChange, onDelete }) {
  const [isEditing, setIsEditing] = useState(false);
  let taskContent;
  if (isEditing) {
    taskContent = (
      <>
        <input
          value={task.text}
          onChange={e => {
            onChange({
              ...task,
              text: e.target.value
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
          onChange({
            ...task,
            done: e.target.checked
          });
        }}
      />
      {taskContent}
      <button onClick={() => onDelete(task.id)}>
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

```json package.json
{
  "dependencies": {
    "immer": "1.7.3",
    "react": "latest",
    "react-dom": "latest",
    "react-scripts": "latest",
    "use-immer": "0.5.1"
  },
  "scripts": {
    "start": "react-scripts start",
    "build": "react-scripts build",
    "test": "react-scripts test --env=jsdom",
    "eject": "react-scripts eject"
  }
}
```

:::info[交互示例]
[在 React 官方原文章节中运行、编辑此示例](https://react.dev/reference/react/useReducer#writing-concise-update-logic-with-immer)。
:::

### 避免重复创建初始状态 {#avoiding-recreating-the-initial-state}

React 只保存一次初始状态，在后续渲染中会忽略它。

```js
function createInitialState(username) {
  // ...
}

function TodoList({ username }) {
  const [state, dispatch] = useReducer(reducer, createInitialState(username));
  // ...
```

尽管 `createInitialState(username)` 的结果仅用于首次渲染，你仍在每次渲染时调用这个函数。如果它会创建大型数组或执行开销很大的计算，就可能造成浪费。

为解决这一问题，可以**将它作为初始化函数**传入 `useReducer` 的第三个参数：

```js {6}
function createInitialState(username) {
  // ...
}

function TodoList({ username }) {
  const [state, dispatch] = useReducer(reducer, username, createInitialState);
  // ...
```

注意，你传递的是 *函数本身* `createInitialState`，而不是调用结果 `createInitialState()`。这样，初始化结束后就不会重新创建初始状态。

在上面的示例中，`createInitialState` 接收 `username` 参数。如果初始化函数不需要任何信息来计算初始状态，可以将 `null` 作为 `useReducer` 的第二个参数。

### 传入初始化函数与直接传入初始状态的区别 {#examples-initializer}

#### 传入初始化函数 {#passing-the-initializer-function}

本例传入了初始化函数，因此 `createInitialState` 只在初始化时运行。当组件重新渲染（如在输入框中输入内容）时，它不会运行。

```js src/App.js hidden
import TodoList from './TodoList.js';

export default function App() {
  return <TodoList username="Taylor" />;
}
```

```js src/TodoList.js active
import { useReducer } from 'react';

function createInitialState(username) {
  const initialTodos = [];
  for (let i = 0; i < 50; i++) {
    initialTodos.push({
      id: i,
      text: username + "'s task #" + (i + 1)
    });
  }
  return {
    draft: '',
    todos: initialTodos,
  };
}

function reducer(state, action) {
  switch (action.type) {
    case 'changed_draft': {
      return {
        draft: action.nextDraft,
        todos: state.todos,
      };
    };
    case 'added_todo': {
      return {
        draft: '',
        todos: [{
          id: state.todos.length,
          text: state.draft
        }, ...state.todos]
      }
    }
  }
  throw Error('Unknown action: ' + action.type);
}

export default function TodoList({ username }) {
  const [state, dispatch] = useReducer(
    reducer,
    username,
    createInitialState
  );
  return (
    <>
      <input
        value={state.draft}
        onChange={e => {
          dispatch({
            type: 'changed_draft',
            nextDraft: e.target.value
          })
        }}
      />
      <button onClick={() => {
        dispatch({ type: 'added_todo' });
      }}>Add</button>
      <ul>
        {state.todos.map(item => (
          <li key={item.id}>
            {item.text}
          </li>
        ))}
      </ul>
    </>
  );
}
```

:::info[交互示例]
[在 React 官方原文章节中运行、编辑此示例](https://react.dev/reference/react/useReducer#passing-the-initializer-function)。
:::

#### 直接传入初始状态 {#passing-the-initial-state-directly}

本例**没有**传入初始化函数，因此每次渲染（如在输入框中输入内容）都会运行 `createInitialState` 函数。行为上没有可察觉的区别，但代码效率更低。

```js src/App.js hidden
import TodoList from './TodoList.js';

export default function App() {
  return <TodoList username="Taylor" />;
}
```

```js src/TodoList.js active
import { useReducer } from 'react';

function createInitialState(username) {
  const initialTodos = [];
  for (let i = 0; i < 50; i++) {
    initialTodos.push({
      id: i,
      text: username + "'s task #" + (i + 1)
    });
  }
  return {
    draft: '',
    todos: initialTodos,
  };
}

function reducer(state, action) {
  switch (action.type) {
    case 'changed_draft': {
      return {
        draft: action.nextDraft,
        todos: state.todos,
      };
    };
    case 'added_todo': {
      return {
        draft: '',
        todos: [{
          id: state.todos.length,
          text: state.draft
        }, ...state.todos]
      }
    }
  }
  throw Error('Unknown action: ' + action.type);
}

export default function TodoList({ username }) {
  const [state, dispatch] = useReducer(
    reducer,
    createInitialState(username)
  );
  return (
    <>
      <input
        value={state.draft}
        onChange={e => {
          dispatch({
            type: 'changed_draft',
            nextDraft: e.target.value
          })
        }}
      />
      <button onClick={() => {
        dispatch({ type: 'added_todo' });
      }}>Add</button>
      <ul>
        {state.todos.map(item => (
          <li key={item.id}>
            {item.text}
          </li>
        ))}
      </ul>
    </>
  );
}
```

:::info[交互示例]
[在 React 官方原文章节中运行、编辑此示例](https://react.dev/reference/react/useReducer#passing-the-initial-state-directly)。
:::

## 常见问题排查 {#troubleshooting}

### 已派发 action，但日志中仍是旧状态值 {#ive-dispatched-an-action-but-logging-gives-me-the-old-state-value}

调用 `dispatch` 函数**不会改变正在执行的代码中的状态**：

```js {4,5,8}
function handleClick() {
  console.log(state.age);  // 42

  dispatch({ type: 'incremented_age' }); // Request a re-render with 43
  console.log(state.age);  // Still 42!

  setTimeout(() => {
    console.log(state.age); // Also 42!
  }, 5000);
}
```

这是因为[状态表现得像一份快照](/zh-doc-react/learn/state-as-a-snapshot/)。更新状态会请求 React 使用新状态值再渲染一次，但不会影响已经运行起来的事件处理函数中的 JavaScript 变量 `state`。

如果需要预先推算下一状态值，可以自己调用 reducer 手动计算：

```js
const action = { type: 'incremented_age' };
dispatch(action);

const nextState = reducer(state, action);
console.log(state);     // { age: 42 }
console.log(nextState); // { age: 43 }
```

### 已派发 action，但屏幕没有更新 {#ive-dispatched-an-action-but-the-screen-doesnt-update}

如果下一状态等于上一状态（由 [`Object.is`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/is) 判断），React 会**忽略你的更新**。这通常是因为直接修改了状态中的对象或数组：

```js {4-5,9-10}
function reducer(state, action) {
  switch (action.type) {
    case 'incremented_age': {
      // 🚩 Wrong: mutating existing object
      state.age++;
      return state;
    }
    case 'changed_name': {
      // 🚩 Wrong: mutating existing object
      state.name = action.nextName;
      return state;
    }
    // ...
  }
}
```

你修改了已有的 `state` 对象并返回它，因此 React 忽略了更新。要解决这个问题，务必按[更新状态中的对象](/zh-doc-react/learn/updating-objects-in-state/)和[更新状态中的数组](/zh-doc-react/learn/updating-arrays-in-state/)所述的方式更新，而不是直接修改它们：

```js {4-8,11-15}
function reducer(state, action) {
  switch (action.type) {
    case 'incremented_age': {
      // ✅ Correct: creating a new object
      return {
        ...state,
        age: state.age + 1
      };
    }
    case 'changed_name': {
      // ✅ Correct: creating a new object
      return {
        ...state,
        name: action.nextName
      };
    }
    // ...
  }
}
```

### 派发 action 后，reducer 的部分状态变为 undefined {#a-part-of-my-reducer-state-becomes-undefined-after-dispatching}

确保每个 `case` 分支返回新状态时，**都复制了现有的全部字段**：

```js {5}
function reducer(state, action) {
  switch (action.type) {
    case 'incremented_age': {
      return {
        ...state, // Don't forget this!
        age: state.age + 1
      };
    }
    // ...
```

如果上面没有 `...state`，返回的下一状态就只会包含 `age` 字段，其他字段全部丢失。

### 派发 action 后，reducer 的整个状态变为 undefined {#my-entire-reducer-state-becomes-undefined-after-dispatching}

如果状态意外变成 `undefined`，很可能是你忘了在某个分支中 `return` 状态，或 action 类型不匹配任何 `case` 分支。要定位原因，在 `switch` 外抛出错误：

```js {10}
function reducer(state, action) {
  switch (action.type) {
    case 'incremented_age': {
      // ...
    }
    case 'edited_name': {
      // ...
    }
  }
  throw Error('Unknown action: ' + action.type);
}
```

也可以使用 TypeScript 等静态类型检查器捕获这类错误。

### 收到错误：“Too many re-renders” {#im-getting-an-error-too-many-re-renders}

你可能会收到错误：`Too many re-renders. React limits the number of renders to prevent an infinite loop.` 通常，这意味着你在**渲染期间**无条件地派发了 action，导致组件陷入循环：渲染、派发（引起渲染）、渲染、派发，如此反复。这往往是指定事件处理函数时出错造成的：

```js {1-2}
// 🚩 Wrong: calls the handler during render
return <button onClick={handleClick()}>Click me</button>

// ✅ Correct: passes down the event handler
return <button onClick={handleClick}>Click me</button>

// ✅ Correct: passes down an inline function
return <button onClick={(e) => handleClick(e)}>Click me</button>
```

如果找不到错误原因，可以点击控制台错误旁的箭头，查看 JavaScript 调用栈，定位导致错误的具体 `dispatch` 调用。

### reducer 或初始化函数运行了两次 {#my-reducer-or-initializer-function-runs-twice}

在[严格模式](/zh-doc-react/reference/react/StrictMode/)下，React 会调用 reducer 和初始化函数两次。这不应破坏你的代码。

这种**仅限开发环境**的行为能帮助你[保持组件纯净](/zh-doc-react/learn/keeping-components-pure/)。React 会使用其中一次调用的结果，忽略另一次的结果。只要组件、初始化函数和 reducer 函数都是纯函数，就不会影响你的逻辑。但如果它们意外地不是纯函数，这种行为就有助于你发现错误。

例如，下面这个非纯 reducer 函数修改了状态中的数组：

```js {4-6}
function reducer(state, action) {
  switch (action.type) {
    case 'added_todo': {
      // 🚩 Mistake: mutating state
      state.todos.push({ id: nextId++, text: action.text });
      return state;
    }
    // ...
  }
}
```

由于 React 调用了 reducer 函数两次，你会看到待办事项添加了两次，从而知道存在错误。在这个示例中，你可以[用新数组替换原数组，而不是直接修改它](/zh-doc-react/learn/updating-arrays-in-state/#adding-to-an-array)来修复：

```js {4-11}
function reducer(state, action) {
  switch (action.type) {
    case 'added_todo': {
      // ✅ Correct: replacing with new state
      return {
        ...state,
        todos: [
          ...state.todos,
          { id: nextId++, text: action.text }
        ]
      };
    }
    // ...
  }
}
```

现在 reducer 已经是纯函数，额外调用一次也不会造成行为差异。这就是为什么 React 调用两次有助于发现错误。**只有组件、初始化函数和 reducer 函数必须是纯函数。** 事件处理函数不必是纯函数，因此 React 不会调用你的事件处理函数两次。

阅读[保持组件纯净](/zh-doc-react/learn/keeping-components-pure/)，了解更多。
