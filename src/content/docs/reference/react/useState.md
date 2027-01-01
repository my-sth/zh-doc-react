---
title: "useState"
slug: "reference/react/useState"
original: "https://react.dev/reference/react/useState"
sourceHash: "4669baf4a2ded8406cc9b13738c395ea6a71766c552424f0a83285acb928f4e7"
---

<span id="react-usestate-page"></span>

`useState` 是一个 React Hook，可用于在组件中添加[状态变量](/zh-doc-react/learn/state-a-components-memory/)。

```js
const [state, setState] = useState(initialState)
```

## API 参考 {#reference}

### `useState(initialState)` {#usestate}

在组件顶层调用 `useState`，声明一个[状态变量](/zh-doc-react/learn/state-a-components-memory/)。

```js
import { useState } from 'react';

function MyComponent() {
  const [age, setAge] = useState(28);
  const [name, setName] = useState('Taylor');
  const [todos, setTodos] = useState(() => createTodos());
  // ...
```

惯例是使用[数组解构](https://javascript.info/destructuring-assignment)，将状态变量命名为类似 `[something, setSomething]` 的形式。

[参见下文更多示例。](#usage)

#### 参数 {#parameters}

- `initialState`：期望的状态初始值。可以是任意类型，但函数具有特殊行为。首次渲染后，此参数会被忽略。
  - 如果将函数作为 `initialState` 传入，它将被视为*初始化函数*。它应该是纯函数，不接受参数，并返回任意类型的值。React 在初始化组件时调用初始化函数，将返回值保存为初始状态。[参见下文示例。](#avoiding-recreating-the-initial-state)

#### 返回值 {#returns}

`useState` 返回一个恰好包含两个值的数组：

1. 当前状态。首次渲染时，它与你传入的 `initialState` 一致。
2. [`set` 函数](#setstate)，用于将状态更新为不同的值，并触发重新渲染。

#### 注意事项 {#caveats}

- `useState` 是 Hook，因此只能在**组件顶层**或自定义 Hook 中调用，不能在循环或条件语句中调用。如果需要这样做，请提取一个新组件，将状态移入其中。
- 在严格模式下，React 会**调用初始化函数两次**，以[帮助你发现意外引入的非纯逻辑](#my-initializer-or-updater-function-runs-twice)。此行为仅发生在开发环境，不影响生产环境。如果初始化函数是纯函数（本来就应该如此），就不会影响其行为。其中一次调用的结果会被忽略。

### `set` 函数，例如 `setSomething(nextState)` {#setstate}

`useState` 返回的 `set` 函数可以将状态更新为不同的值，并触发重新渲染。你可以直接传入下一状态，也可以传入根据上一状态计算下一状态的函数：

```js
const [name, setName] = useState('Edward');

function handleClick() {
  setName('Taylor');
  setAge(a => a + 1);
  // ...
```

#### 参数 {#setstate-parameters}

- `nextState`：期望的状态值。可以是任意类型，但函数具有特殊行为。
  - 如果传入函数作为 `nextState`，则将其视为*更新函数*。它必须是纯函数，接收待处理状态作为唯一参数，并返回下一状态。React 将更新函数放入队列并重新渲染组件。在下一次渲染期间，React 会将排队的全部更新函数依次应用于之前的状态，从而计算下一状态。[参见下文示例。](#updating-state-based-on-the-previous-state)

#### 返回值 {#setstate-returns}

`set` 函数没有返回值。

#### 注意事项 {#setstate-caveats}

- `set` 函数**只会为下一次渲染更新状态变量**。如果在调用 `set` 后读取状态变量，[仍会得到调用前屏幕上对应的旧值](#ive-updated-the-state-but-logging-gives-me-the-old-value)。
- 如果你提供的新值与当前 `state` 相同（由 [`Object.is`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/is) 判断），React 会**跳过该组件及其子组件的重新渲染**。这是一项优化。虽然某些情况下 React 仍可能需要调用组件，然后跳过子组件，但这不应影响你的代码。
- React 会[批量处理状态更新](/zh-doc-react/learn/queueing-a-series-of-state-updates/)。它会在**所有事件处理函数运行并调用各自的 `set` 函数之后**才更新屏幕，从而避免一次事件期间多次重新渲染。在极少数需要强制 React 提前更新屏幕的情况（例如访问 DOM），可以使用 [`flushSync`](/zh-doc-react/reference/react-dom/flushSync/)。
- `set` 函数的引用身份保持稳定，因此你经常会看到 Effect 的依赖项中省略它，但将它列入依赖项也不会导致 Effect 运行。如果 linter 允许省略某个依赖项而不报错，就可以安全地省略。[了解如何移除 Effect 依赖项。](/zh-doc-react/learn/removing-effect-dependencies/#move-dynamic-objects-and-functions-inside-your-effect)
- 在渲染期间调用 `set` 函数，只能发生在当前正在渲染的组件内部。React 会丢弃该组件的输出，立即尝试使用新状态再次渲染它。这种模式很少需要，但可以用来**保存以往渲染中的信息**。[参见下文示例。](#storing-information-from-previous-renders)
- 在严格模式下，React 会**调用更新函数两次**，以[帮助你发现意外引入的非纯逻辑](#my-initializer-or-updater-function-runs-twice)。此行为仅发生在开发环境，不影响生产环境。如果更新函数是纯函数（本来就应该如此），就不会影响其行为。其中一次调用的结果会被忽略。

## 使用方法 {#usage}

### 向组件添加状态 {#adding-state-to-a-component}

在组件顶层调用 `useState`，声明一个或多个[状态变量](/zh-doc-react/learn/state-a-components-memory/)。

```js [[1, 4, "age"], [2, 4, "setAge"], [3, 4, "42"], [1, 5, "name"], [2, 5, "setName"], [3, 5, "'Taylor'"]]
import { useState } from 'react';

function MyComponent() {
  const [age, setAge] = useState(42);
  const [name, setName] = useState('Taylor');
  // ...
```

惯例是使用[数组解构](https://javascript.info/destructuring-assignment)，将状态变量命名为类似 `[something, setSomething]` 的形式。

`useState` 返回一个恰好包含两项的数组：

1. 该状态变量的**当前状态（①）**，最初设为你提供的**初始状态（③）**。
2. **`set` 函数（②）**，用于响应交互，将状态改为其他任意值。

要更新屏幕上的内容，请调用 `set` 函数并传入下一状态：

```js [[2, 2, "setName"]]
function handleClick() {
  setName('Robin');
}
```

React 会保存下一状态，使用新值再次渲染组件，并更新 UI。

:::warning[易错点]
调用 `set` 函数[**不会**改变已经在执行的代码中的当前状态](#ive-updated-the-state-but-logging-gives-me-the-old-value)：

```js {3}
function handleClick() {
  setName('Robin');
  console.log(name); // Still "Taylor"!
}
```

它只会影响从*下一次*渲染开始 `useState` 的返回值。
:::

### useState 基础示例 {#examples-basic}

#### 计数器（数字） {#counter-number}

本例中，`count` 状态变量保存一个数字，点击按钮会使其递增。

```js
import { useState } from 'react';

export default function Counter() {
  const [count, setCount] = useState(0);

  function handleClick() {
    setCount(count + 1);
  }

  return (
    <button onClick={handleClick}>
      You pressed me {count} times
    </button>
  );
}
```

:::info[交互示例]
[在 React 官方原文章节中运行、编辑此示例](https://react.dev/reference/react/useState#counter-number)。
:::

#### 文本输入框（字符串） {#text-field-string}

本例中，`text` 状态变量保存一个字符串。输入时，`handleChange` 从浏览器的输入框 DOM 元素读取最新输入值，并调用 `setText` 更新状态。这让你能够在下方显示当前的 `text`。

```js
import { useState } from 'react';

export default function MyInput() {
  const [text, setText] = useState('hello');

  function handleChange(e) {
    setText(e.target.value);
  }

  return (
    <>
      <input value={text} onChange={handleChange} />
      <p>You typed: {text}</p>
      <button onClick={() => setText('hello')}>
        Reset
      </button>
    </>
  );
}
```

:::info[交互示例]
[在 React 官方原文章节中运行、编辑此示例](https://react.dev/reference/react/useState#text-field-string)。
:::

#### 复选框（布尔值） {#checkbox-boolean}

本例中，`liked` 状态变量保存一个布尔值。点击输入框时，`setLiked` 用浏览器复选框是否勾选来更新 `liked` 状态变量。复选框下方的文本由 `liked` 渲染。

```js
import { useState } from 'react';

export default function MyCheckbox() {
  const [liked, setLiked] = useState(true);

  function handleChange(e) {
    setLiked(e.target.checked);
  }

  return (
    <>
      <label>
        <input
          type="checkbox"
          checked={liked}
          onChange={handleChange}
        />
        I liked this
      </label>
      <p>You {liked ? 'liked' : 'did not like'} this.</p>
    </>
  );
}
```

:::info[交互示例]
[在 React 官方原文章节中运行、编辑此示例](https://react.dev/reference/react/useState#checkbox-boolean)。
:::

#### 表单（两个变量） {#form-two-variables}

可以在同一个组件中声明多个状态变量。每个状态变量都完全独立。

```js
import { useState } from 'react';

export default function Form() {
  const [name, setName] = useState('Taylor');
  const [age, setAge] = useState(42);

  return (
    <>
      <input
        value={name}
        onChange={e => setName(e.target.value)}
      />
      <button onClick={() => setAge(age + 1)}>
        Increment age
      </button>
      <p>Hello, {name}. You are {age}.</p>
    </>
  );
}
```

```css
button { display: block; margin-top: 10px; }
```

:::info[交互示例]
[在 React 官方原文章节中运行、编辑此示例](https://react.dev/reference/react/useState#form-two-variables)。
:::

### 根据上一状态更新状态 {#updating-state-based-on-the-previous-state}

假设 `age` 是 `42`。这个处理函数调用了三次 `setAge(age + 1)`：

```js
function handleClick() {
  setAge(age + 1); // setAge(42 + 1)
  setAge(age + 1); // setAge(42 + 1)
  setAge(age + 1); // setAge(42 + 1)
}
```

然而，点击一次后，`age` 只会变为 `43`，而不是 `45`！这是因为调用 `set` 函数[不会更新](/zh-doc-react/learn/state-as-a-snapshot/)已在运行的代码中的 `age` 状态变量。因此每次调用 `setAge(age + 1)` 实际上都是 `setAge(43)`。

为解决此问题，可以**向 `setAge` 传入更新函数**，而不是直接传入下一状态：

```js [[1, 2, "a", 0], [2, 2, "a + 1"], [1, 3, "a", 0], [2, 3, "a + 1"], [1, 4, "a", 0], [2, 4, "a + 1"]]
function handleClick() {
  setAge(a => a + 1); // setAge(42 => 43)
  setAge(a => a + 1); // setAge(43 => 44)
  setAge(a => a + 1); // setAge(44 => 45)
}
```

这里的 `a => a + 1` 是更新函数。它接收**待处理状态（①）**，并据此计算**下一状态（②）**。

React 会将你的更新函数放入[队列](/zh-doc-react/learn/queueing-a-series-of-state-updates/)，然后在下一次渲染中按相同顺序调用它们：

1. `a => a + 1` 接收 `42` 作为待处理状态，返回 `43` 作为下一状态。
2. `a => a + 1` 接收 `43` 作为待处理状态，返回 `44` 作为下一状态。
3. `a => a + 1` 接收 `44` 作为待处理状态，返回 `45` 作为下一状态。

队列中没有其他更新，因此 React 最终将 `45` 保存为当前状态。

惯例是使用状态变量名称的首字母命名待处理状态参数，例如将 `age` 对应的参数命名为 `a`。不过，也可以称其为 `prevAge` 或你认为更清晰的其他名称。

React 在开发环境中可能[调用更新函数两次](#my-initializer-or-updater-function-runs-twice)，以验证其[纯函数性质](/zh-doc-react/learn/keeping-components-pure/)。

#### 总是使用更新函数更好吗？ {#is-using-an-updater-always-preferred}

如果设置的状态是根据上一状态计算的，你可能听到总是编写 `setAge(a => a + 1)` 这种代码的建议。这样做没有坏处，但也并非总有必要。

在多数情况下，两种方法并无区别。对于用户有意触发的操作（例如点击），React 始终会确保 `age` 状态变量在下一次点击前已经更新。这意味着点击处理函数开始执行时，不存在读取“过时”的 `age` 的风险。

不过，如果一次事件内进行了多次更新，使用更新函数就很有帮助。在不便直接访问状态变量本身时，更新函数也很有帮助（优化重新渲染时可能遇到这种情况）。

如果相较于略显冗长的语法，你更看重一致性，那么只要设置的状态由上一状态计算而来，始终编写更新函数就是合理的。如果它是根据*其他*状态变量的上一状态计算得来的，则可以考虑将这些变量合并到一个对象中，并[使用 reducer](/zh-doc-react/learn/extracting-state-logic-into-a-reducer/)。

### 传入更新函数与直接传入下一状态的区别 {#examples-updater}

#### 传入更新函数 {#passing-the-updater-function}

本例传入更新函数，因此“+3”按钮能够正常工作。

```js
import { useState } from 'react';

export default function Counter() {
  const [age, setAge] = useState(42);

  function increment() {
    setAge(a => a + 1);
  }

  return (
    <>
      <h1>Your age: {age}</h1>
      <button onClick={() => {
        increment();
        increment();
        increment();
      }}>+3</button>
      <button onClick={() => {
        increment();
      }}>+1</button>
    </>
  );
}
```

```css
button { display: block; margin: 10px; font-size: 20px; }
h1 { display: block; margin: 10px; }
```

:::info[交互示例]
[在 React 官方原文章节中运行、编辑此示例](https://react.dev/reference/react/useState#passing-the-updater-function)。
:::

#### 直接传入下一状态 {#passing-the-next-state-directly}

本例**没有**传入更新函数，因此“+3”按钮**无法按预期工作**。

```js
import { useState } from 'react';

export default function Counter() {
  const [age, setAge] = useState(42);

  function increment() {
    setAge(age + 1);
  }

  return (
    <>
      <h1>Your age: {age}</h1>
      <button onClick={() => {
        increment();
        increment();
        increment();
      }}>+3</button>
      <button onClick={() => {
        increment();
      }}>+1</button>
    </>
  );
}
```

```css
button { display: block; margin: 10px; font-size: 20px; }
h1 { display: block; margin: 10px; }
```

:::info[交互示例]
[在 React 官方原文章节中运行、编辑此示例](https://react.dev/reference/react/useState#passing-the-next-state-directly)。
:::

### 更新状态中的对象与数组 {#updating-objects-and-arrays-in-state}

你可以将对象和数组放进状态中。在 React 中，状态被视为只读，因此**应该替换状态，而不是直接修改已有对象**。例如，如果状态中有一个 `form` 对象，不要直接修改它：

```js
// 🚩 Don't mutate an object in state like this:
form.firstName = 'Taylor';
```

相反，应创建一个新对象，替换整个对象：

```js
// ✅ Replace state with a new object
setForm({
  ...form,
  firstName: 'Taylor'
});
```

阅读[更新状态中的对象](/zh-doc-react/learn/updating-objects-in-state/)和[更新状态中的数组](/zh-doc-react/learn/updating-arrays-in-state/)，了解更多。

### 状态中的对象与数组示例 {#examples-objects}

#### 表单（对象） {#form-object}

本例中，`form` 状态变量保存一个对象。每个输入框都有一个变更处理函数，调用 `setForm` 并传入整个表单的下一状态。`{ ...form }` 展开语法确保状态对象被替换，而非直接修改。

```js
import { useState } from 'react';

export default function Form() {
  const [form, setForm] = useState({
    firstName: 'Barbara',
    lastName: 'Hepworth',
    email: 'bhepworth@sculpture.com',
  });

  return (
    <>
      <label>
        First name:
        <input
          value={form.firstName}
          onChange={e => {
            setForm({
              ...form,
              firstName: e.target.value
            });
          }}
        />
      </label>
      <label>
        Last name:
        <input
          value={form.lastName}
          onChange={e => {
            setForm({
              ...form,
              lastName: e.target.value
            });
          }}
        />
      </label>
      <label>
        Email:
        <input
          value={form.email}
          onChange={e => {
            setForm({
              ...form,
              email: e.target.value
            });
          }}
        />
      </label>
      <p>
        {form.firstName}{' '}
        {form.lastName}{' '}
        ({form.email})
      </p>
    </>
  );
}
```

```css
label { display: block; }
input { margin-left: 5px; }
```

:::info[交互示例]
[在 React 官方原文章节中运行、编辑此示例](https://react.dev/reference/react/useState#form-object)。
:::

#### 表单（嵌套对象） {#form-nested-object}

本例中的状态具有更深层的嵌套。更新嵌套状态时，需要复制正在更新的对象，以及向上一层层包裹它的所有对象。阅读[更新嵌套对象](/zh-doc-react/learn/updating-objects-in-state/#updating-a-nested-object)，了解更多。

```js
import { useState } from 'react';

export default function Form() {
  const [person, setPerson] = useState({
    name: 'Niki de Saint Phalle',
    artwork: {
      title: 'Blue Nana',
      city: 'Hamburg',
      image: 'https://react.dev/images/docs/scientists/Sd1AgUOm.jpg',
    }
  });

  function handleNameChange(e) {
    setPerson({
      ...person,
      name: e.target.value
    });
  }

  function handleTitleChange(e) {
    setPerson({
      ...person,
      artwork: {
        ...person.artwork,
        title: e.target.value
      }
    });
  }

  function handleCityChange(e) {
    setPerson({
      ...person,
      artwork: {
        ...person.artwork,
        city: e.target.value
      }
    });
  }

  function handleImageChange(e) {
    setPerson({
      ...person,
      artwork: {
        ...person.artwork,
        image: e.target.value
      }
    });
  }

  return (
    <>
      <label>
        Name:
        <input
          value={person.name}
          onChange={handleNameChange}
        />
      </label>
      <label>
        Title:
        <input
          value={person.artwork.title}
          onChange={handleTitleChange}
        />
      </label>
      <label>
        City:
        <input
          value={person.artwork.city}
          onChange={handleCityChange}
        />
      </label>
      <label>
        Image:
        <input
          value={person.artwork.image}
          onChange={handleImageChange}
        />
      </label>
      <p>
        <i>{person.artwork.title}</i>
        {' by '}
        {person.name}
        <br />
        (located in {person.artwork.city})
      </p>
      <img
        src={person.artwork.image}
        alt={person.artwork.title}
      />
    </>
  );
}
```

```css
label { display: block; }
input { margin-left: 5px; margin-bottom: 5px; }
img { width: 200px; height: 200px; }
```

:::info[交互示例]
[在 React 官方原文章节中运行、编辑此示例](https://react.dev/reference/react/useState#form-nested-object)。
:::

#### 列表（数组） {#list-array}

本例中，`todos` 状态变量保存一个数组。每个按钮的处理函数调用 `setTodos`，传入此数组的下一版本。`[...todos]` 展开语法、`todos.map()` 和 `todos.filter()` 确保状态数组被替换，而非直接修改。

```js src/App.js
import { useState } from 'react';
import AddTodo from './AddTodo.js';
import TaskList from './TaskList.js';

let nextId = 3;
const initialTodos = [
  { id: 0, title: 'Buy milk', done: true },
  { id: 1, title: 'Eat tacos', done: false },
  { id: 2, title: 'Brew tea', done: false },
];

export default function TaskApp() {
  const [todos, setTodos] = useState(initialTodos);

  function handleAddTodo(title) {
    setTodos([
      ...todos,
      {
        id: nextId++,
        title: title,
        done: false
      }
    ]);
  }

  function handleChangeTodo(nextTodo) {
    setTodos(todos.map(t => {
      if (t.id === nextTodo.id) {
        return nextTodo;
      } else {
        return t;
      }
    }));
  }

  function handleDeleteTodo(todoId) {
    setTodos(
      todos.filter(t => t.id !== todoId)
    );
  }

  return (
    <>
      <AddTodo
        onAddTodo={handleAddTodo}
      />
      <TaskList
        todos={todos}
        onChangeTodo={handleChangeTodo}
        onDeleteTodo={handleDeleteTodo}
      />
    </>
  );
}
```

```js src/AddTodo.js
import { useState } from 'react';

export default function AddTodo({ onAddTodo }) {
  const [title, setTitle] = useState('');
  return (
    <>
      <input
        placeholder="Add todo"
        value={title}
        onChange={e => setTitle(e.target.value)}
      />
      <button onClick={() => {
        setTitle('');
        onAddTodo(title);
      }}>Add</button>
    </>
  )
}
```

```js src/TaskList.js
import { useState } from 'react';

export default function TaskList({
  todos,
  onChangeTodo,
  onDeleteTodo
}) {
  return (
    <ul>
      {todos.map(todo => (
        <li key={todo.id}>
          <Task
            todo={todo}
            onChange={onChangeTodo}
            onDelete={onDeleteTodo}
          />
        </li>
      ))}
    </ul>
  );
}

function Task({ todo, onChange, onDelete }) {
  const [isEditing, setIsEditing] = useState(false);
  let todoContent;
  if (isEditing) {
    todoContent = (
      <>
        <input
          value={todo.title}
          onChange={e => {
            onChange({
              ...todo,
              title: e.target.value
            });
          }} />
        <button onClick={() => setIsEditing(false)}>
          Save
        </button>
      </>
    );
  } else {
    todoContent = (
      <>
        {todo.title}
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
        checked={todo.done}
        onChange={e => {
          onChange({
            ...todo,
            done: e.target.checked
          });
        }}
      />
      {todoContent}
      <button onClick={() => onDelete(todo.id)}>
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
[在 React 官方原文章节中运行、编辑此示例](https://react.dev/reference/react/useState#list-array)。
:::

#### 使用 Immer 编写简洁的更新逻辑 {#writing-concise-update-logic-with-immer}

如果觉得不修改原对象和数组的更新方式很繁琐，可以使用 [Immer](https://github.com/immerjs/use-immer) 等库减少重复代码。Immer 让你像直接修改对象一样编写简洁代码，但其底层执行的是不可变更新：

```js
import { useState } from 'react';
import { useImmer } from 'use-immer';

let nextId = 3;
const initialList = [
  { id: 0, title: 'Big Bellies', seen: false },
  { id: 1, title: 'Lunar Landscape', seen: false },
  { id: 2, title: 'Terracotta Army', seen: true },
];

export default function BucketList() {
  const [list, updateList] = useImmer(initialList);

  function handleToggle(artworkId, nextSeen) {
    updateList(draft => {
      const artwork = draft.find(a =>
        a.id === artworkId
      );
      artwork.seen = nextSeen;
    });
  }

  return (
    <>
      <h1>Art Bucket List</h1>
      <h2>My list of art to see:</h2>
      <ItemList
        artworks={list}
        onToggle={handleToggle} />
    </>
  );
}

function ItemList({ artworks, onToggle }) {
  return (
    <ul>
      {artworks.map(artwork => (
        <li key={artwork.id}>
          <label>
            <input
              type="checkbox"
              checked={artwork.seen}
              onChange={e => {
                onToggle(
                  artwork.id,
                  e.target.checked
                );
              }}
            />
            {artwork.title}
          </label>
        </li>
      ))}
    </ul>
  );
}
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
[在 React 官方原文章节中运行、编辑此示例](https://react.dev/reference/react/useState#writing-concise-update-logic-with-immer)。
:::

### 避免重复创建初始状态 {#avoiding-recreating-the-initial-state}

React 只保存一次初始状态，在后续渲染中会忽略它。

```js
function TodoList() {
  const [todos, setTodos] = useState(createInitialTodos());
  // ...
```

尽管 `createInitialTodos()` 的结果仅用于首次渲染，你仍在每次渲染时调用这个函数。如果它会创建大型数组或执行开销很大的计算，就可能造成浪费。

为解决此问题，可以改为将它作为**初始化函数**传入 `useState`：

```js
function TodoList() {
  const [todos, setTodos] = useState(createInitialTodos);
  // ...
```

注意，你传递的是*函数本身* `createInitialTodos`，而不是调用结果 `createInitialTodos()`。如果将函数传入 `useState`，React 只会在初始化期间调用它。

React 在开发环境中可能[调用初始化函数两次](#my-initializer-or-updater-function-runs-twice)，以验证其[纯函数性质](/zh-doc-react/learn/keeping-components-pure/)。

### 传入初始化函数与直接传入初始状态的区别 {#examples-initializer}

#### 传入初始化函数 {#passing-the-initializer-function}

本例传入了初始化函数，所以 `createInitialTodos` 只在初始化期间运行。当组件重新渲染（例如在输入框中输入内容）时，它不会运行。

```js
import { useState } from 'react';

function createInitialTodos() {
  const initialTodos = [];
  for (let i = 0; i < 50; i++) {
    initialTodos.push({
      id: i,
      text: 'Item ' + (i + 1)
    });
  }
  return initialTodos;
}

export default function TodoList() {
  const [todos, setTodos] = useState(createInitialTodos);
  const [text, setText] = useState('');

  return (
    <>
      <input
        value={text}
        onChange={e => setText(e.target.value)}
      />
      <button onClick={() => {
        setText('');
        setTodos([{
          id: todos.length,
          text: text
        }, ...todos]);
      }}>Add</button>
      <ul>
        {todos.map(item => (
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
[在 React 官方原文章节中运行、编辑此示例](https://react.dev/reference/react/useState#passing-the-initializer-function)。
:::

#### 直接传入初始状态 {#passing-the-initial-state-directly}

本例**没有**传入初始化函数，因此每次渲染（例如在输入框中输入内容）时，都会运行 `createInitialTodos` 函数。行为上没有可察觉的区别，但代码效率更低。

```js
import { useState } from 'react';

function createInitialTodos() {
  const initialTodos = [];
  for (let i = 0; i < 50; i++) {
    initialTodos.push({
      id: i,
      text: 'Item ' + (i + 1)
    });
  }
  return initialTodos;
}

export default function TodoList() {
  const [todos, setTodos] = useState(createInitialTodos());
  const [text, setText] = useState('');

  return (
    <>
      <input
        value={text}
        onChange={e => setText(e.target.value)}
      />
      <button onClick={() => {
        setText('');
        setTodos([{
          id: todos.length,
          text: text
        }, ...todos]);
      }}>Add</button>
      <ul>
        {todos.map(item => (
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
[在 React 官方原文章节中运行、编辑此示例](https://react.dev/reference/react/useState#passing-the-initial-state-directly)。
:::

### 使用 key 重置状态 {#resetting-state-with-a-key}

你经常会在[渲染列表](/zh-doc-react/learn/rendering-lists/)时遇到 `key` 属性。不过，它还有另一个用途。

**给组件传入不同的 `key`，可以重置组件的状态。** 在这个示例中，“Reset”按钮修改 `version` 状态变量，我们将它作为 `key` 传给 `Form`。当 `key` 改变时，React 从头创建 `Form` 组件（及其所有子组件），从而重置状态。

阅读[保留与重置状态](/zh-doc-react/learn/preserving-and-resetting-state/)，了解更多。

```js src/App.js
import { useState } from 'react';

export default function App() {
  const [version, setVersion] = useState(0);

  function handleReset() {
    setVersion(version + 1);
  }

  return (
    <>
      <button onClick={handleReset}>Reset</button>
      <Form key={version} />
    </>
  );
}

function Form() {
  const [name, setName] = useState('Taylor');

  return (
    <>
      <input
        value={name}
        onChange={e => setName(e.target.value)}
      />
      <p>Hello, {name}.</p>
    </>
  );
}
```

```css
button { display: block; margin-bottom: 20px; }
```

:::info[交互示例]
[在 React 官方原文章节中运行、编辑此示例](https://react.dev/reference/react/useState#resetting-state-with-a-key)。
:::

### 保存之前渲染的信息 {#storing-information-from-previous-renders}

通常，你会在事件处理函数中更新状态。不过，在极少数情况下，你可能希望响应渲染来调整状态。例如，希望某个 prop 改变时更新状态变量。

多数情况下，并不需要这样做：

- **如果所需的值完全可以由当前 props 或其他状态计算出来，[请直接移除这项冗余状态](/zh-doc-react/learn/choosing-the-state-structure/#avoid-redundant-state)。** 如果担心重复计算过于频繁，[ `useMemo` Hook](/zh-doc-react/reference/react/useMemo/) 可以提供帮助。
- 如果希望重置整个组件树的状态，可以[为组件传入不同的 `key`](#resetting-state-with-a-key)。
- 如果可以的话，在事件处理函数中更新所有相关状态。

在极少数上述方式都不适用的情况下，有一种模式：在组件渲染期间调用 `set` 函数，根据此前已经渲染的值更新状态。

下面是一个示例。`CountLabel` 组件显示传入的 `count` prop：

```js src/CountLabel.js
export default function CountLabel({ count }) {
  return <h1>{count}</h1>
}
```

假设你想展示计数器自上次变更以来是*增加了还是减少了*。`count` prop 不会告诉你这一点，你需要追踪它之前的值。添加一个 `prevCount` 状态变量追踪它，再添加一个名为 `trend` 的状态变量保存计数增加或减少的信息。比较 `prevCount` 和 `count`，如果不相等，就同时更新 `prevCount` 和 `trend`。现在你既能显示当前 `count` prop，也能显示*相比上次渲染它发生了怎样的变化*。

```js src/App.js
import { useState } from 'react';
import CountLabel from './CountLabel.js';

export default function App() {
  const [count, setCount] = useState(0);
  return (
    <>
      <button onClick={() => setCount(count + 1)}>
        Increment
      </button>
      <button onClick={() => setCount(count - 1)}>
        Decrement
      </button>
      <CountLabel count={count} />
    </>
  );
}
```

```js src/CountLabel.js active
import { useState } from 'react';

export default function CountLabel({ count }) {
  const [prevCount, setPrevCount] = useState(count);
  const [trend, setTrend] = useState(null);
  if (prevCount !== count) {
    setPrevCount(count);
    setTrend(count > prevCount ? 'increasing' : 'decreasing');
  }
  return (
    <>
      <h1>{count}</h1>
      {trend && <p>The count is {trend}</p>}
    </>
  );
}
```

```css
button { margin-bottom: 10px; }
```

:::info[交互示例]
[在 React 官方原文章节中运行、编辑此示例](https://react.dev/reference/react/useState#storing-information-from-previous-renders)。
:::

注意，如果在渲染期间调用 `set` 函数，必须将它放在类似 `prevCount !== count` 的条件内，并且在条件内必须有类似 `setPrevCount(count)` 的调用。否则，组件会陷入重新渲染的循环，直至崩溃。此外，这样做只能更新*当前正在渲染的组件*的状态。在渲染期间调用*另一个*组件的 `set` 函数是错误的。最后，`set` 调用依然应该[以不修改原值的方式更新状态](#updating-objects-and-arrays-in-state)，这并不意味着你可以违反[纯函数](/zh-doc-react/learn/keeping-components-pure/)的其他规则。

这种模式可能难以理解，通常最好避免使用。不过，它比在 Effect 中更新状态更好。在渲染期间调用 `set` 函数时，React 会在组件通过 `return` 语句退出之后、渲染子组件之前，立即重新渲染该组件。这样子组件就不必渲染两次。组件函数余下的代码仍会执行（其结果会被丢弃）。如果这个条件位于所有 Hook 调用之后，可以提前写一个 `return;`，更早地重新开始渲染。

## 常见问题排查 {#troubleshooting}

### 已更新状态，但日志中仍是旧值 {#ive-updated-the-state-but-logging-gives-me-the-old-value}

调用 `set` 函数**不会改变正在运行的代码中的状态**：

```js {4,5,8}
function handleClick() {
  console.log(count);  // 0

  setCount(count + 1); // Request a re-render with 1
  console.log(count);  // Still 0!

  setTimeout(() => {
    console.log(count); // Also 0!
  }, 5000);
}
```

这是因为[状态的行为就像快照](/zh-doc-react/learn/state-as-a-snapshot/)。更新状态会请求使用新状态值再次渲染，但不会影响已经运行的事件处理函数中的 JavaScript 变量 `count`。

如果需要使用下一状态，可以先将它保存到一个变量中，再传给 `set` 函数：

```js
const nextCount = count + 1;
setCount(nextCount);

console.log(count);     // 0
console.log(nextCount); // 1
```

### 已更新状态，但屏幕没有更新 {#ive-updated-the-state-but-the-screen-doesnt-update}

如果下一状态等于上一状态（由 [`Object.is`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/is) 判断），React 会**忽略你的更新**。这通常是由于直接修改了状态中的对象或数组：

```js
obj.x = 10;  // 🚩 Wrong: mutating existing object
setObj(obj); // 🚩 Doesn't do anything
```

你修改了现有的 `obj` 对象并将它传回 `setObj`，因此 React 忽略了更新。要修复此问题，必须确保始终[替换状态中的对象和数组，而不是直接修改它们](#updating-objects-and-arrays-in-state)：

```js
// ✅ Correct: creating a new object
setObj({
  ...obj,
  x: 10
});
```

### 收到错误：“Too many re-renders” {#im-getting-an-error-too-many-re-renders}

你可能会收到错误：`Too many re-renders. React limits the number of renders to prevent an infinite loop.` 通常，这意味着你在*渲染期间*无条件设置状态，导致组件陷入循环：渲染、设置状态（引发渲染）、渲染、设置状态，如此反复。这往往是指定事件处理函数时出错造成的：

```js {1-2}
// 🚩 Wrong: calls the handler during render
return <button onClick={handleClick()}>Click me</button>

// ✅ Correct: passes down the event handler
return <button onClick={handleClick}>Click me</button>

// ✅ Correct: passes down an inline function
return <button onClick={(e) => handleClick(e)}>Click me</button>
```

如果找不到错误原因，可以点击控制台错误旁的箭头，查看 JavaScript 调用栈，定位导致错误的具体 `set` 函数调用。

### 初始化函数或更新函数运行了两次 {#my-initializer-or-updater-function-runs-twice}

在[严格模式](/zh-doc-react/reference/react/StrictMode/)下，React 会调用你的某些函数两次，而非一次：

```js {2,5-6,11-12}
function TodoList() {
  // This component function will run twice for every render.

  const [todos, setTodos] = useState(() => {
    // This initializer function will run twice during initialization.
    return createTodos();
  });

  function handleClick() {
    setTodos(prevTodos => {
      // This updater function will run twice for every click.
      return [...prevTodos, createTodo()];
    });
  }
  // ...
```

这是预期行为，不应破坏你的代码。

这种**仅限开发环境**的行为能帮助你[保持组件纯净](/zh-doc-react/learn/keeping-components-pure/)。React 使用其中一次调用的结果，忽略另一次调用的结果。只要组件、初始化函数和更新函数都是纯函数，就不会影响你的逻辑。但如果它们意外地不是纯函数，此行为将有助于你发现错误。

例如，下面这个非纯更新函数修改了状态中的数组：

```js {2,3}
setTodos(prevTodos => {
  // 🚩 Mistake: mutating state
  prevTodos.push(createTodo());
});
```

由于 React 调用了更新函数两次，你会看到待办事项被添加了两次，从而知道存在错误。在本例中，可以通过[用新数组替换原数组，而不是直接修改它](#updating-objects-and-arrays-in-state)来修复：

```js {2,3}
setTodos(prevTodos => {
  // ✅ Correct: replacing with new state
  return [...prevTodos, createTodo()];
});
```

现在更新函数是纯函数，额外调用一次不会造成行为差异。这就是为什么 React 调用两次有助于发现错误。**只有组件、初始化函数和更新函数必须是纯函数。** 事件处理函数不必是纯函数，因此 React 不会调用你的事件处理函数两次。

阅读[保持组件纯净](/zh-doc-react/learn/keeping-components-pure/)，了解更多。

### 我试图将状态设为函数，但函数被调用了 {#im-trying-to-set-state-to-a-function-but-it-gets-called-instead}

不能像下面这样直接将函数放进状态：

```js
const [fn, setFn] = useState(someFunction);

function handleClick() {
  setFn(someOtherFunction);
}
```

由于你传入的是函数，React 会认为 `someFunction` 是[初始化函数](#avoiding-recreating-the-initial-state)，而 `someOtherFunction` 是[更新函数](#updating-state-based-on-the-previous-state)，因此尝试调用它们并保存返回结果。要真正*保存*函数，必须在这两处函数之前都加上 `() =>`。这样 React 就会保存你传入的函数。

```js {1,4}
const [fn, setFn] = useState(() => someFunction);

function handleClick() {
  setFn(() => someOtherFunction);
}
```
