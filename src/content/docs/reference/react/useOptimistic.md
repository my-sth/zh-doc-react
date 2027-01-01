---
title: "useOptimistic"
slug: "reference/react/useOptimistic"
original: "https://react.dev/reference/react/useOptimistic"
sourceHash: "e54c63a6c335b70c762f51e892d00962b6c0a285046a32a1268deeb9008c02f1"
---

<span id="react-useoptimistic-title"></span>

`useOptimistic` 是一个 React Hook，用于对 UI 进行乐观更新。

```js
const [optimisticState, setOptimistic] = useOptimistic(value, reducer?);
```

## 参考 {#reference}

### `useOptimistic(value, reducer?)` {#useoptimistic}

在组件顶层调用 `useOptimistic`，为某个值创建乐观状态。

```js
import { useOptimistic } from 'react';

function MyComponent({name, todos}) {
  const [optimisticAge, setOptimisticAge] = useOptimistic(28);
  const [optimisticName, setOptimisticName] = useOptimistic(name);
  const [optimisticTodos, setOptimisticTodos] = useOptimistic(todos, todoReducer);
  // ...
}
```

[查看下方更多示例。](#usage)

#### 参数 {#parameters}

- `value`：没有等待完成的 Action 时返回的值。
- **可选** `reducer(currentState, action)`：指定如何更新乐观状态的 reducer 函数。它必须是纯函数，接收当前状态与 reducer action 参数，并返回下一乐观状态。

#### 返回值 {#returns}

`useOptimistic` 返回恰好包含两个值的数组：

1. `optimisticState`：当前乐观状态。除非有 Action 正在等待完成，否则该值等于 `value`。有 Action 未完成时，它等于 `reducer` 返回的状态（若未提供 `reducer`，则为传给 set 函数的值）。
2. [`set` 函数](#setoptimistic)，用于在 Action 内将乐观状态更新为其他值。

### `set` 函数，例如 `setOptimistic(optimisticState)` {#setoptimistic}

`useOptimistic` 返回的 `set` 函数允许在 [Action](/zh-doc-react/reference/react/useTransition/#functions-called-in-starttransition-are-called-actions) 持续期间更新状态。可以直接传入下一状态，也可以传入一个根据前一状态计算新状态的函数：

```js
const [optimisticLike, setOptimisticLike] = useOptimistic(false);
const [optimisticSubs, setOptimisticSubs] = useOptimistic(subs);

function handleClick() {
  startTransition(async () => {
    setOptimisticLike(true);
    setOptimisticSubs(a => a + 1);
    await saveChanges();
  });
}
```

#### 参数 {#setoptimistic-parameters}

- `optimisticState`：希望在 [Action](/zh-doc-react/reference/react/useTransition/#functions-called-in-starttransition-are-called-actions) 期间显示的乐观状态。如果给 `useOptimistic` 提供了 `reducer`，这个值将作为 reducer 的第二个参数传入。该值可以是任意类型。
  - 如果将函数作为 `optimisticState` 传入，它将被视为*更新函数（updater function）*。该函数必须是纯函数，接受待处理状态作为唯一参数，并返回下一乐观状态。React 会将更新函数放入队列并重新渲染组件。在下一次渲染中，React 会像 [`useState` 更新函数](/zh-doc-react/reference/react/useState/#setstate-parameters)一样，将队列中的更新函数应用于前一状态，计算下一状态。

#### 返回值 {#setoptimistic-returns}

`set` 函数没有返回值。

#### 注意事项 {#setoptimistic-caveats}

- 必须在 [Action](/zh-doc-react/reference/react/useTransition/#functions-called-in-starttransition-are-called-actions) 中调用 `set` 函数。如果在 Action 外部调用 setter，[React 会显示警告](#an-optimistic-state-update-occurred-outside-a-transition-or-action)，乐观状态将短暂渲染。

#### 乐观状态如何工作 {#how-optimistic-state-works}

`useOptimistic` 允许你在 Action 正在进行时显示一个临时值：

```js
const [value, setValue] = useState('a');
const [optimistic, setOptimistic] = useOptimistic(value);

startTransition(async () => {
  setOptimistic('b');
  const newValue = await saveChanges('b');
  setValue(newValue);
});
```

在 Action 内调用 setter 时，`useOptimistic` 将触发重新渲染，在 Action 进行期间显示这个状态。否则返回传给 `useOptimistic` 的 `value`。

之所以称为“乐观”状态，是因为尽管 Action 实际上需要一段时间才能完成，它却能立即向用户展示执行 Action 的结果。

**更新如何流转**

1. **立即更新**：调用 `setOptimistic('b')` 时，React 立即以 `'b'` 渲染。
2. **（可选）在 Action 中 await**：如果在 Action 中等待异步操作，React 继续显示 `'b'`。
3. **调度 Transition**：`setValue(newValue)` 调度真实状态的更新。
4. **（可选）等待 Suspense**：如果 `newValue` 挂起，React 继续显示 `'b'`。
5. **一次渲染提交**：最后，`newValue` 同时提交到 `value` 和 `optimistic`。

不会多出一次用于“清除”乐观状态的渲染。Transition 完成时，乐观状态与真实状态在同一次渲染中达成一致。

:::info[说明]
#### 乐观状态是临时的 {#optimistic-state-is-temporary}

只有在 Action 进行期间才会渲染乐观状态，否则渲染 `value`。

如果 `saveChanges` 返回 `'c'`，那么 `value` 和 `optimistic` 都将为 `'c'`，而非 `'b'`。
:::

**如何确定最终状态**

`useOptimistic` 的 `value` 参数决定 Action 完成后所显示的内容。具体方式取决于所使用的模式：

- **硬编码值**，如 `useOptimistic(false)`：Action 完成后，`state` 仍为 `false`，因此 UI 显示 `false`。适合总是从 `false` 开始的等待状态。
- **传入 props 或 state**，如 `useOptimistic(isLiked)`：如果父组件在 Action 期间更新 `isLiked`，Action 完成后会使用新值。这就是 UI 反映 Action 结果的方式。
- **Reducer 模式**，如 `useOptimistic(items, fn)`：如果 `items` 在 Action 等待期间发生变化，React 会使用新的 `items` 重新执行 `reducer`，重新计算状态。这样乐观添加的内容会基于最新数据。

**Action 失败时会发生什么**

如果 Action 抛出错误，Transition 仍会结束，React 使用当前的 `value` 渲染。由于父组件通常仅在成功时更新 `value`，失败说明 `value` 未变化，因此 UI 显示乐观更新前的内容。你可以捕获错误并向用户展示消息。

## 用法 {#usage}

### 向组件添加乐观状态 {#adding-optimistic-state-to-a-component}

在组件顶层调用 `useOptimistic`，声明一个或多个乐观状态。

```js [[1, 4, "age"], [1, 5, "name"], [1, 6, "todos"], [2, 4, "optimisticAge"], [2, 5, "optimisticName"], [2, 6, "optimisticTodos"], [3, 4, "setOptimisticAge"], [3, 5, "setOptimisticName"], [3, 6, "setOptimisticTodos"], [4, 6, "reducer"]]
import { useOptimistic } from 'react';

function MyComponent({age, name, todos}) {
  const [optimisticAge, setOptimisticAge] = useOptimistic(age);
  const [optimisticName, setOptimisticName] = useOptimistic(name);
  const [optimisticTodos, setOptimisticTodos] = useOptimistic(todos, reducer);
  // ...
```

`useOptimistic` 返回恰好包含两个元素的数组：

1. **② 乐观状态**，初始为所提供的 **① 值**。
2. **③ set 函数**，可用于在 [Action](/zh-doc-react/reference/react/useTransition/#functions-called-in-starttransition-are-called-actions) 期间临时改变状态。
   - 若提供了 **④ reducer**，它会在返回乐观状态之前执行。

要使用 **② 乐观状态**，请在 Action 内调用 `set` 函数。

Action 是在 `startTransition` 内调用的函数：

```js {3}
function onAgeChange(e) {
  startTransition(async () => {
    setOptimisticAge(42);
    const newAge = await postAge(42);
    setAge(newAge);
  });
}
```

React 会先渲染乐观状态 `42`，而 `age` 仍为当前年龄。Action 等待 POST 请求完成，并随后将 `age` 和 `optimisticAge` 都渲染为 `newAge`。

参见[乐观状态如何工作](#how-optimistic-state-works)，了解更多细节。

:::info[说明]
使用 [Action props](/zh-doc-react/reference/react/useTransition/#exposing-action-props-from-components) 时，可以不使用 `startTransition` 而直接调用 set 函数：

```js [[3, 2, "setOptimisticName"]]
async function submitAction() {
  setOptimisticName('Taylor');
  await updateName('Taylor');
}
```

这是因为 Action props 已经在 `startTransition` 中调用。

示例参见[在 Action props 中使用乐观状态](#using-optimistic-state-in-action-props)。
:::

### 在 Action props 中使用乐观状态 {#using-optimistic-state-in-action-props}

在 [Action prop](/zh-doc-react/reference/react/useTransition/#exposing-action-props-from-components) 中可以直接调用乐观 setter，而不必使用 `startTransition`。

此示例在 `<form>` 的 `submitAction` prop 中设置乐观状态：

:::info[交互示例]
[在 React 官方原文章节中运行、编辑此示例](https://react.dev/reference/react/useOptimistic#using-optimistic-state-in-action-props)
:::

```js src/App.js
import { useState, startTransition } from 'react';
import EditName from './EditName';

export default function App() {
  const [name, setName] = useState('Alice');

  return <EditName name={name} action={setName} />;
}
```

```js src/EditName.js active
import { useOptimistic, startTransition } from 'react';
import { updateName } from './actions.js';

export default function EditName({ name, action }) {
  const [optimisticName, setOptimisticName] = useOptimistic(name);

  async function submitAction(formData) {
    const newName = formData.get('name');
    setOptimisticName(newName);

    const updatedName = await updateName(newName);
    startTransition(() => {
      action(updatedName);
    })
  }

  return (
    <form action={submitAction}>
      <p>Your name is: {optimisticName}</p>
      <p>
        <label>Change it: </label>
        <input
          type="text"
          name="name"
          disabled={name !== optimisticName}
        />
      </p>
    </form>
  );
}
```

```js src/actions.js hidden
export async function updateName(name) {
  await new Promise((res) => setTimeout(res, 1000));
  return name;
}
```

示例中，用户提交表单时，`optimisticName` 会立即更新，在服务端请求进行期间乐观地显示 `newName`。请求完成后，`name` 和 `optimisticName` 都会使用响应中的真实 `updatedName` 渲染。

#### 为什么这里不需要 startTransition？ {#why-doesnt-this-need-starttransition}

按照惯例，在 `startTransition` 内调用的 props 名称带有 “Action”。

由于 `submitAction` 的名称带有 “Action”，你就知道它已经在 `startTransition` 中调用。

参见[从组件暴露 Action prop](/zh-doc-react/reference/react/useTransition/#exposing-action-props-from-components)，了解 Action prop 模式。
### 为 Action props 添加乐观状态 {#adding-optimistic-state-to-action-props}

创建 [Action prop](/zh-doc-react/reference/react/useTransition/#exposing-action-props-from-components) 时，可以添加 `useOptimistic` 来提供即时反馈。

下方按钮会在 `action` 等待期间显示 “Submitting...”：

:::info[交互示例]
[在 React 官方原文章节中运行、编辑此示例](https://react.dev/reference/react/useOptimistic#adding-optimistic-state-to-action-props)
:::

```js src/App.js
import { useState, startTransition } from 'react';
import Button from './Button';
import { submitForm } from './actions.js';

export default function App() {
  const [count, setCount] = useState(0);
  return (
    <div>
      <Button action={async () => {
        await submitForm();
        startTransition(() => {
          setCount(c => c + 1);
        });
      }}>Increment</Button>
      {count > 0 && <p>Submitted {count}!</p>}
    </div>
  );
}
```

```js src/Button.js active
import { useOptimistic, startTransition } from 'react';

export default function Button({ action, children }) {
  const [isPending, setIsPending] = useOptimistic(false);

  return (
    <button
      disabled={isPending}
      onClick={() => {
        startTransition(async () => {
          setIsPending(true);
          await action();
        });
      }}
    >
      {isPending ? 'Submitting...' : children}
    </button>
  );
}
```

```js src/actions.js hidden
export async function submitForm() {
  await new Promise((res) => setTimeout(res, 1000));
}
```

点击按钮时，`setIsPending(true)` 使用乐观状态即时显示 “Submitting...” 并禁用按钮。Action 完成后，`isPending` 会自动以 `false` 渲染。

无论如何在 `Button` 中使用 `action` prop，此模式都会自动显示等待状态：

```js
// Show pending state for a state update
<Button action={() => { setState(c => c + 1) }} />

// Show pending state for a navigation
<Button action={() => { navigate('/done') }} />

// Show pending state for a POST
<Button action={async () => { await fetch(/* ... */) }} />

// Show pending state for any combination
<Button action={async () => {
  setState(c => c + 1);
  await fetch(/* ... */);
  navigate('/done');
}} />
```

等待状态将持续到 `action` prop 中的所有操作都完成为止。

:::info[说明]
也可以通过 [`useTransition`](/zh-doc-react/reference/react/useTransition/) 的 `isPending` 获取等待状态。

不同之处在于，`useTransition` 提供 `startTransition` 函数，`useOptimistic` 则可以与任何 Transition 配合工作。按组件需求选择即可。
:::

### 乐观地更新 props 或 state {#updating-props-or-state-optimistically}

可以使用 `useOptimistic` 包裹 props 或 state，在 Action 进行期间即时更新它。

本示例中的 `LikeButton` 以 prop 接收 `isLiked`，并在点击时立即切换：

:::info[交互示例]
[在 React 官方原文章节中运行、编辑此示例](https://react.dev/reference/react/useOptimistic#updating-props-or-state-optimistically)
:::

```js src/App.js
import { useState, useOptimistic, startTransition } from 'react';
import { toggleLike } from './actions.js';

export default function App() {
  const [isLiked, setIsLiked] = useState(false);
  const [optimisticIsLiked, setOptimisticIsLiked] = useOptimistic(isLiked);

  function handleClick() {
    startTransition(async () => {
      const newValue = !optimisticIsLiked
      console.log('⏳ setting optimistic state: ' + newValue);

      setOptimisticIsLiked(newValue);
      const updatedValue = await toggleLike(newValue);

      startTransition(() => {
        console.log('⏳ setting real state: ' + updatedValue );
        setIsLiked(updatedValue);
      });
    });
  }

  if (optimisticIsLiked !== isLiked) {
    console.log('✅ rendering optimistic state: ' + optimisticIsLiked);
  } else {
    console.log('✅ rendering real value: ' + optimisticIsLiked);
  }


  return (
    <button onClick={handleClick}>
      {optimisticIsLiked ? '❤️ Unlike' : '🤍 Like'}
    </button>
  );
}
```

```js src/actions.js hidden
export async function toggleLike(value) {
  return await new Promise((res) => setTimeout(() => res(value), 1000));
  // In a real app, this would update the server
}
```

```js src/index.js hidden
import React from 'react';
import {createRoot} from 'react-dom/client';
import './styles.css';

import App from './App';

const root = createRoot(document.getElementById('root'));
// Not using StrictMode so double render logs are not shown.
root.render(<App />);
```

点击按钮时，`setOptimisticIsLiked` 立即更新当前显示的状态，将爱心显示为已点赞。与此同时，`await toggleLike` 在后台运行。等待结束后，父组件使用 `setIsLiked` 更新“真实”的 `isLiked` state，随后乐观状态的渲染将与新值一致。

:::info[说明]
此示例读取 `optimisticIsLiked` 计算下一值。基础状态不会变化时，这种做法有效；但如果基础状态可能在 Action 等待期间发生变化，就可能需要使用状态更新函数或 reducer。

参见[根据当前状态更新](#updating-state-based-on-current-state)。
:::

### 一起更新多个值 {#updating-multiple-values-together}

当乐观更新影响多个相关值时，应使用 reducer 一并更新。这可以确保 UI 保持一致。

下方关注按钮同时更新关注状态和关注者数量：

:::info[交互示例]
[在 React 官方原文章节中运行、编辑此示例](https://react.dev/reference/react/useOptimistic#updating-multiple-values-together)
:::

```js src/App.js
import { useState, startTransition } from 'react';
import { followUser, unfollowUser } from './actions.js';
import FollowButton from './FollowButton';

export default function App() {
  const [user, setUser] = useState({
    name: 'React',
    isFollowing: false,
    followerCount: 10500
  });

  async function followAction(shouldFollow) {
    if (shouldFollow) {
      await followUser(user.name);
    } else {
      await unfollowUser(user.name);
    }
    startTransition(() => {
      setUser(current => ({
        ...current,
        isFollowing: shouldFollow,
        followerCount: current.followerCount + (shouldFollow ? 1 : -1)
      }));
    });
  }

  return <FollowButton user={user} followAction={followAction} />;
}
```

```js src/FollowButton.js active
import { useOptimistic, startTransition } from 'react';

export default function FollowButton({ user, followAction }) {
  const [optimisticState, updateOptimistic] = useOptimistic(
    { isFollowing: user.isFollowing, followerCount: user.followerCount },
    (current, isFollowing) => ({
      isFollowing,
      followerCount: current.followerCount + (isFollowing ? 1 : -1)
    })
  );

  function handleClick() {
    const newFollowState = !optimisticState.isFollowing;
    startTransition(async () => {
      updateOptimistic(newFollowState);
      await followAction(newFollowState);
    });
  }

  return (
    <div>
      <p><strong>{user.name}</strong></p>
      <p>{optimisticState.followerCount} followers</p>
      <button onClick={handleClick}>
        {optimisticState.isFollowing ? 'Unfollow' : 'Follow'}
      </button>
    </div>
  );
}
```

```js src/actions.js hidden
export async function followUser(name) {
  await new Promise((res) => setTimeout(res, 1000));
}

export async function unfollowUser(name) {
  await new Promise((res) => setTimeout(res, 1000));
}
```

Reducer 接收新的 `isFollowing` 值，并在一次更新中计算新的关注状态和更新后的关注者数量，保证按钮文本与数量始终同步。

#### 在更新函数和 reducer 之间选择 {#choosing-between-updaters-and-reducers}

`useOptimistic` 支持两种根据当前状态计算状态的模式：

<span id="updating-state-based-on-current-state"></span>

**更新函数**与 [useState 更新函数](/zh-doc-react/reference/react/useState/#updating-state-based-on-the-previous-state)的工作方式类似。将一个函数传给 setter：

```js
const [optimistic, setOptimistic] = useOptimistic(value);
setOptimistic(current => !current);
```

**Reducer** 将更新逻辑与 setter 调用分开：

```js
const [optimistic, dispatch] = useOptimistic(value, (current, action) => {
  // Calculate next state based on current and action
});
dispatch(action);
```

**使用更新函数**，适合 setter 调用能够自然描述更新的计算，类似于在 `useState` 中使用 `setState(prev => ...)`。

**使用 reducer**，适合需要向更新传递数据（例如添加哪个条目）或者通过一个 Hook 处理多种更新类型的情况。

**为什么使用 reducer？**

如果 Transition 等待期间基础状态可能发生改变，reducer 至关重要。如果添加待办项期间 `todos` 发生变化（例如另一位用户添加了待办项），React 会用新的 `todos` 重新执行 reducer，重新计算显示内容。这确保新待办项添加到最新列表，而非已过时的副本。

像 `setOptimistic(prev => [...prev, newItem])` 这样的更新函数只会看到 Transition 开始时的状态，错过异步工作期间发生的更新。

### 乐观地向列表添加条目 {#optimistically-adding-to-a-list}

需要将条目乐观地添加到列表时，请使用 `reducer`：

:::info[交互示例]
[在 React 官方原文章节中运行、编辑此示例](https://react.dev/reference/react/useOptimistic#optimistically-adding-to-a-list)
:::

```js src/App.js
import { useState, startTransition } from 'react';
import { addTodo } from './actions.js';
import TodoList from './TodoList';

export default function App() {
  const [todos, setTodos] = useState([
    { id: 1, text: 'Learn React' }
  ]);

  async function addTodoAction(newTodo) {
    const savedTodo = await addTodo(newTodo);
    startTransition(() => {
      setTodos(todos => [...todos, savedTodo]);
    });
  }

  return <TodoList todos={todos} addTodoAction={addTodoAction} />;
}
```

```js src/TodoList.js active
import { useOptimistic, startTransition } from 'react';

export default function TodoList({ todos, addTodoAction }) {
  const [optimisticTodos, addOptimisticTodo] = useOptimistic(
    todos,
    (currentTodos, newTodo) => [
      ...currentTodos,
      { id: newTodo.id, text: newTodo.text, pending: true }
    ]
  );

  function handleAddTodo(text) {
    const newTodo = { id: crypto.randomUUID(), text: text };
    startTransition(async () => {
      addOptimisticTodo(newTodo);
      await addTodoAction(newTodo);
    });
  }

  return (
    <div>
      <button onClick={() => handleAddTodo('New todo')}>Add Todo</button>
      <ul>
        {optimisticTodos.map(todo => (
          <li key={todo.id}>
            {todo.text} {todo.pending && "(Adding...)"}
          </li>
        ))}
      </ul>
    </div>
  );
}
```

```js src/actions.js hidden
export async function addTodo(todo) {
  await new Promise((res) => setTimeout(res, 1000));
  // In a real app, this would save to the server
  return { ...todo, pending: false };
}
```

`reducer` 接收当前待办列表和需要添加的新待办项。这十分重要，因为如果添加操作等待期间 `todos` prop 改变（例如另一位用户添加了待办项），React 会使用更新后的列表重新执行 reducer，更新乐观状态。这保证新待办项添加到最新列表，而非过时的副本。

:::info[说明]
每个乐观条目都包含 `pending: true` 标记，因此可以显示单个条目的加载状态。服务端响应且父组件用保存后的条目更新权威的 `todos` 列表时，乐观状态将更新为不带 pending 标记的已确认条目。
:::

### 处理多种 action 类型 {#handling-multiple-action-types}

如果需要处理多种乐观更新（例如添加和移除条目），请使用带有 `action` 对象的 reducer 模式。

本购物车示例演示如何通过同一个 reducer 处理添加和移除：

:::info[交互示例]
[在 React 官方原文章节中运行、编辑此示例](https://react.dev/reference/react/useOptimistic#handling-multiple-action-types)
:::

```js src/App.js
import { useState, startTransition } from 'react';
import { addToCart, removeFromCart, updateQuantity } from './actions.js';
import ShoppingCart from './ShoppingCart';

export default function App() {
  const [cart, setCart] = useState([]);

  const cartActions = {
    async add(item) {
      await addToCart(item);
      startTransition(() => {
        setCart(current => {
          const exists = current.find(i => i.id === item.id);
          if (exists) {
            return current.map(i =>
              i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i
            );
          }
          return [...current, { ...item, quantity: 1 }];
        });
      });
    },
    async remove(id) {
      await removeFromCart(id);
      startTransition(() => {
        setCart(current => current.filter(item => item.id !== id));
      });
    },
    async updateQuantity(id, quantity) {
      await updateQuantity(id, quantity);
      startTransition(() => {
        setCart(current =>
          current.map(item =>
            item.id === id ? { ...item, quantity } : item
          )
        );
      });
    }
  };

  return <ShoppingCart cart={cart} cartActions={cartActions} />;
}
```

```js src/ShoppingCart.js active
import { useOptimistic, startTransition } from 'react';

export default function ShoppingCart({ cart, cartActions }) {
  const [optimisticCart, dispatch] = useOptimistic(
    cart,
    (currentCart, action) => {
      switch (action.type) {
        case 'add':
          const exists = currentCart.find(item => item.id === action.item.id);
          if (exists) {
            return currentCart.map(item =>
              item.id === action.item.id
                ? { ...item, quantity: item.quantity + 1, pending: true }
                : item
            );
          }
          return [...currentCart, { ...action.item, quantity: 1, pending: true }];
        case 'remove':
          return currentCart.filter(item => item.id !== action.id);
        case 'update_quantity':
          return currentCart.map(item =>
            item.id === action.id
              ? { ...item, quantity: action.quantity, pending: true }
              : item
          );
        default:
          return currentCart;
      }
    }
  );

  function handleAdd(item) {
    startTransition(async () => {
      dispatch({ type: 'add', item });
      await cartActions.add(item);
    });
  }

  function handleRemove(id) {
    startTransition(async () => {
      dispatch({ type: 'remove', id });
      await cartActions.remove(id);
    });
  }

  function handleUpdateQuantity(id, quantity) {
    startTransition(async () => {
      dispatch({ type: 'update_quantity', id, quantity });
      await cartActions.updateQuantity(id, quantity);
    });
  }

  const total = optimisticCart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  return (
    <div>
      <h2>Shopping Cart</h2>
      <div style={{ marginBottom: 16 }}>
        <button onClick={() => handleAdd({
          id: 1, name: 'T-Shirt', price: 25
        })}>
          Add T-Shirt ($25)
        </button>{' '}
        <button onClick={() => handleAdd({
          id: 2, name: 'Mug', price: 15
        })}>
          Add Mug ($15)
        </button>
      </div>
      {optimisticCart.length === 0 ? (
        <p>Your cart is empty</p>
      ) : (
        <ul>
          {optimisticCart.map(item => (
            <li key={item.id}>
              {item.name} - ${item.price} ×
              {item.quantity}
              {' '}= ${item.price * item.quantity}
              <button
                onClick={() => handleRemove(item.id)}
                style={{ marginLeft: 8 }}
              >
                Remove
              </button>
              {item.pending && ' ...'}
            </li>
          ))}
        </ul>
      )}
      <p><strong>Total: ${total}</strong></p>
    </div>
  );
}
```

```js src/actions.js hidden
export async function addToCart(item) {
  await new Promise((res) => setTimeout(res, 800));
}

export async function removeFromCart(id) {
  await new Promise((res) => setTimeout(res, 800));
}

export async function updateQuantity(id, quantity) {
  await new Promise((res) => setTimeout(res, 800));
}
```

Reducer 处理三种 `action` 类型（`add`、`remove`、`update_quantity`），并分别返回新的乐观状态。每种 `action` 均设置 `pending: true` 标记，让你能在[服务端函数](/zh-doc-react/reference/rsc/server-functions/)运行时显示视觉反馈。

### 带有错误恢复的乐观删除 {#optimistic-delete-with-error-recovery}

乐观删除条目时，应处理 Action 失败的情况。

该示例演示删除失败时如何显示错误消息，以及 UI 如何自动回滚并重新显示该条目。

:::info[交互示例]
[在 React 官方原文章节中运行、编辑此示例](https://react.dev/reference/react/useOptimistic#optimistic-delete-with-error-recovery)
:::

```js src/App.js
import { useState, startTransition } from 'react';
import { deleteItem } from './actions.js';
import ItemList from './ItemList';

export default function App() {
  const [items, setItems] = useState([
    { id: 1, name: 'Learn React' },
    { id: 2, name: 'Build an app' },
    { id: 3, name: 'Deploy to production' },
  ]);

  async function deleteAction(id) {
    await deleteItem(id);
    startTransition(() => {
      setItems(current => current.filter(item => item.id !== id));
    });
  }

  return <ItemList items={items} deleteAction={deleteAction} />;
}
```

```js src/ItemList.js active
import { useState, useOptimistic, startTransition } from 'react';

export default function ItemList({ items, deleteAction }) {
  const [error, setError] = useState(null);
  const [optimisticItems, removeItem] = useOptimistic(
    items,
    (currentItems, idToRemove) =>
      currentItems.map(item =>
        item.id === idToRemove
          ? { ...item, deleting: true }
          : item
      )
  );

  function handleDelete(id) {
    setError(null);
    startTransition(async () => {
      removeItem(id);
      try {
        await deleteAction(id);
      } catch (e) {
        setError(e.message);
      }
    });
  }

  return (
    <div>
      <h2>Your Items</h2>
      <ul>
        {optimisticItems.map(item => (
          <li
            key={item.id}
            style={{
              opacity: item.deleting ? 0.5 : 1,
              textDecoration: item.deleting ? 'line-through' : 'none',
              transition: 'opacity 0.2s'
            }}
          >
            {item.name}
            <button
              onClick={() => handleDelete(item.id)}
              disabled={item.deleting}
              style={{ marginLeft: 8 }}
            >
              {item.deleting ? 'Deleting...' : 'Delete'}
            </button>
          </li>
        ))}
      </ul>
      {error && (
        <p style={{ color: 'red', padding: 8, background: '#fee' }}>
          {error}
        </p>
      )}
    </div>
  );
}
```

```js src/actions.js hidden
export async function deleteItem(id) {
  await new Promise((res) => setTimeout(res, 1000));
  // Item 3 always fails to demonstrate error recovery
  if (id === 3) {
    throw new Error('Cannot delete. Permission denied.');
  }
}
```

尝试删除 “Deploy to production”。删除失败后，该条目会自动重新出现在列表中。

## 故障排查 {#troubleshooting}

### 出现错误：“An optimistic state update occurred outside a Transition or Action” {#an-optimistic-state-update-occurred-outside-a-transition-or-action}

你可能看到此错误：

> An optimistic state update occurred outside a Transition or Action. To fix, move the update to an Action, or wrap with `startTransition`。

乐观 setter 函数必须在 `startTransition` 内调用：

```js
// 🚩 Incorrect: outside a Transition
function handleClick() {
  setOptimistic(newValue);  // Warning!
  // ...
}

// ✅ Correct: inside a Transition
function handleClick() {
  startTransition(async () => {
    setOptimistic(newValue);
    // ...
  });
}

// ✅ Also correct: inside an Action prop
function submitAction(formData) {
  setOptimistic(newValue);
  // ...
}
```

在 Action 外调用 setter 时，乐观状态会短暂出现，并立即恢复为原始值。这是因为没有 Transition 在 Action 运行期间“保持”乐观状态。

### 出现错误：“Cannot update optimistic state while rendering” {#cannot-update-optimistic-state-while-rendering}

你可能看到此错误：

> Cannot update optimistic state while rendering.

当你在组件渲染阶段调用乐观 setter 时，就会发生这个错误。只能在事件处理函数、Effect 或其他回调中调用：

```js
// 🚩 Incorrect: calling during render
function MyComponent({ items }) {
  const [isPending, setPending] = useOptimistic(false);

  // This runs during render - not allowed!
  setPending(true);

  // ...
}

// ✅ Correct: calling inside startTransition
function MyComponent({ items }) {
  const [isPending, setPending] = useOptimistic(false);

  function handleClick() {
    startTransition(() => {
      setPending(true);
      // ...
    });
  }

  // ...
}

// ✅ Also correct: calling from an Action
function MyComponent({ items }) {
  const [isPending, setPending] = useOptimistic(false);

  function action() {
    setPending(true);
    // ...
  }

  // ...
}
```

### 乐观更新显示过时的值 {#my-optimistic-updates-show-stale-values}

如果乐观状态似乎基于旧数据，可以考虑使用更新函数或 reducer，根据当前状态计算乐观状态。

```js
// May show stale data if state changes during Action
const [optimistic, setOptimistic] = useOptimistic(count);
setOptimistic(5);  // Always sets to 5, even if count changed

// Better: relative updates handle state changes correctly
const [optimistic, adjust] = useOptimistic(count, (current, delta) => current + delta);
adjust(1);  // Always adds 1 to whatever the current count is
```
参见[根据当前状态更新](#updating-state-based-on-current-state)，了解详情。

### 不知道乐观更新是否处于等待完成状态 {#i-dont-know-if-my-optimistic-update-is-pending}

要知道 `useOptimistic` 是否处于等待状态，有三个选项：

1. **检查 `optimisticValue === value`**

```js
const [optimistic, setOptimistic] = useOptimistic(value);
const isPending = optimistic !== value;
```

如果两个值不相等，说明 Transition 正在进行。

2. **添加 `useTransition`**

```js
const [isPending, startTransition] = useTransition();
const [optimistic, setOptimistic] = useOptimistic(value);

//...
startTransition(() => {
  setOptimistic(state);
})
```

由于 `useTransition` 底层使用 `useOptimistic` 实现 `isPending`，这与选项 1 等价。

3. **在 reducer 中添加 `pending` 标记**

```js
const [optimistic, addOptimistic] = useOptimistic(
  items,
  (state, newItem) => [...state, { ...newItem, isPending: true }]
);
```

由于每个乐观条目有自己的标记，可以显示各个条目的加载状态。
