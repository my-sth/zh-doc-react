---
title: "useActionState"
slug: "reference/react/useActionState"
original: "https://react.dev/reference/react/useActionState"
sourceHash: "aa2a4e16f4f68335f836e591c6ac594e4520e41e6422839cb4c570fc3d9dcfe0"
---

<span id="react-useactionstate-title"></span>

`useActionState` 是一个 React Hook，可让你使用 [Action](/zh-doc-react/reference/react/useTransition/#functions-called-in-starttransition-are-called-actions) 在更新 state 的同时执行副作用。

```js
const [state, dispatchAction, isPending] = useActionState(reducerAction, initialState, permalink?);
```

## API 参考 {#reference}

### `useActionState(reducerAction, initialState, permalink?)` {#useactionstate}

在组件的顶层调用 `useActionState`，创建用于保存 Action 结果的 state。

```js
import { useActionState } from 'react';

function reducerAction(previousState, actionPayload) {
  // ...
}

function MyCart({initialState}) {
  const [state, dispatchAction, isPending] = useActionState(reducerAction, initialState);
  // ...
}
```

[在下方查看更多示例。](#usage)

#### 参数 {#parameters}

* `reducerAction`：触发 Action 时调用的函数。调用时，它的第一个参数是上一个 state（最初为你提供的 `initialState`，之后为上一次的返回值），第二个参数是传递给 `dispatchAction` 的 `actionPayload`。
* `initialState`：你希望 state 初始具有的值。在第一次调用 `dispatchAction` 之后，React 会忽略此参数。
* **可选** `permalink`：包含该表单所修改的唯一页面 URL 的字符串。
  * 用于采用 [React Server Components](/zh-doc-react/reference/rsc/server-components/) 并支持渐进增强的页面。
  * 如果 `reducerAction` 是 [Server Function](/zh-doc-react/reference/rsc/server-functions/)，且在 JavaScript bundle 加载之前提交了表单，浏览器将导航至指定的永久链接 URL，而不是当前页面的 URL。

#### 返回值 {#returns}

`useActionState` 返回一个恰好包含三个值的数组：

1. 当前的 state。在首次渲染期间，它与传入的 `initialState` 相同。调用 `dispatchAction` 之后，它与 `reducerAction` 返回的值相同。
2. 一个 `dispatchAction` 函数，你可以在 [Action](/zh-doc-react/reference/react/useTransition/#functions-called-in-starttransition-are-called-actions) 内调用它。
3. `isPending` 标志，告知你这个 Hook 是否有已派发但仍在等待完成的 Action。

#### 注意事项 {#caveats}

* `useActionState` 是一个 Hook，因此只能在**组件的顶层**或自定义 Hook 中调用它。不能在循环或条件语句中调用。如果需要这样做，请提取一个新组件并将 state 移入其中。
* React 将多次对 `dispatchAction` 的调用加入队列，并按顺序执行。每次调用 `reducerAction` 都会接收前一次调用的结果。
* `dispatchAction` 函数具有稳定的标识，因此你经常能看到它被省略于 Effect 依赖项中，但将其包含在依赖项中也不会导致 Effect 触发。如果 linter 允许你省略依赖项而不会报错，那么就可以安全地这么做。[了解有关移除 Effect 依赖项的更多信息。](/zh-doc-react/learn/removing-effect-dependencies/#move-dynamic-objects-and-functions-inside-your-effect)
* 使用 `permalink` 选项时，确保目标页面渲染同一个表单组件（包括相同的 `reducerAction` 和 `permalink`），以便 React 知道如何传递 state。一旦页面可交互，此参数就不起作用。
* 使用 Server Functions 时，`initialState` 必须可以[序列化](/zh-doc-react/reference/rsc/use-server/#serializable-parameters-and-return-values)（例如普通对象、数组、字符串和数字等值）。
* 如果 `dispatchAction` 抛出错误，React 会取消所有排队中的 Action，并显示最近的 [Error Boundary](/zh-doc-react/reference/react/Component/#catching-rendering-errors-with-an-error-boundary)。
* 如果有多个正在进行的 Action，React 会将它们批处理在一起。这是一项可能在未来版本中移除的限制。

:::info[注意]
必须从 Action 内调用 `dispatchAction`。

可以用 [`startTransition`](/zh-doc-react/reference/react/startTransition/) 包装它，或者将它传递给 [Action prop](/zh-doc-react/reference/react/useTransition/#exposing-action-props-from-components)。在该作用域之外的调用不会被视为 Transition 的一部分，并在开发模式下[记录错误](#async-function-outside-transition)。
:::

### `reducerAction` 函数 {#reduceraction}

传递给 `useActionState` 的 `reducerAction` 函数接收上一个 state，并返回新的 state。

与 `useReducer` 中的 reducer 不同，`reducerAction` 可以是异步函数，并可以执行副作用：

```js
async function reducerAction(previousState, actionPayload) {
  const newState = await post(actionPayload);
  return newState;
}
```

每当调用 `dispatchAction` 时，React 都会使用 `actionPayload` 调用 `reducerAction`。reducer 将执行诸如提交数据之类的副作用，并返回新的 state。如果多次调用 `dispatchAction`，React 会将它们排队并按顺序执行，以便将上一次调用的结果作为当前调用的 `previousState`。

#### 参数 {#reduceraction-parameters}

* `previousState`：上一个 state。最初它等于 `initialState`。第一次调用 `dispatchAction` 后，它就等于最后返回的 state。
* **可选** `actionPayload`：传递给 `dispatchAction` 的参数。它可以是任意类型的值。与 `useReducer` 的惯例类似，通常是一个包含用于标识 Action 的 `type` 属性的对象，也可包含带有额外信息的其他属性。

#### 返回值 {#reduceraction-returns}

`reducerAction` 返回新的 state，并触发一个 Transition，以使用该 state 重新渲染。

#### 注意事项 {#reduceraction-caveats}

* `reducerAction` 可以是同步或异步的。它可以执行显示通知之类的同步 Action，也可以执行向服务端提交更新之类的异步 Action。
* `reducerAction` 不会在 `<StrictMode>` 中调用两次，因为 `reducerAction` 旨在允许副作用。
* `reducerAction` 的返回类型必须与 `initialState` 的类型匹配。如果 TypeScript 推断出类型不匹配，你可能需要显式标注 state 类型。
* 如果在 `reducerAction` 中的 `await` 之后设置 state，目前需要用另一个 `startTransition` 包装该 state 更新。详细信息参见 [startTransition](/zh-doc-react/reference/react/useTransition/#react-doesnt-treat-my-state-update-after-await-as-a-transition) 文档。
* 使用 Server Functions 时，`actionPayload` 必须可以[序列化](/zh-doc-react/reference/rsc/use-server/#serializable-parameters-and-return-values)（例如普通对象、数组、字符串和数字等值）。

#### 为什么叫作 `reducerAction`？ {#why-is-it-called-reduceraction}

传递给 `useActionState` 的函数称为 *reducer action*，原因是：

- 它像 `useReducer` 一样，将上一个 state *归约（reduce）*为新的 state。
- 它是一个 *Action*，因为它在 Transition 内调用，并可执行副作用。

从概念上讲，`useActionState` 就像 `useReducer`，不过你可以在 reducer 中执行副作用。

## 用法 {#usage}

### 为 Action 添加 state {#adding-state-to-an-action}

在组件的顶层调用 `useActionState`，创建用于保存 Action 结果的 state。

```js [[1, 7, "count"], [2, 7, "dispatchAction"], [3, 7, "isPending"]]
import { useActionState } from 'react';

async function addToCartAction(prevCount) {
  // ...
}
function Counter() {
  const [count, dispatchAction, isPending] = useActionState(addToCartAction, 0);

  // ...
}
```

`useActionState` 返回一个恰好包含三项的数组：

1. **当前 state**（步骤 1），最初设置为你提供的初始 state。
2. **Action 派发器**（步骤 2），用于触发 `reducerAction`。
3. **待处理状态**（步骤 3），告知你 Action 是否正在进行。

要调用 `addToCartAction`，请调用 **Action 派发器**（步骤 2）。React 会使用上一次的数量，将对 `addToCartAction` 的调用加入队列。

:::info[交互示例]
[在 React 官方原文章节中运行、编辑此示例](https://react.dev/reference/react/useActionState#adding-state-to-an-action)。

以下保留完整示例代码。
:::

```js src/App.js
import { useActionState, startTransition } from 'react';
import { addToCart } from './api';
import Total from './Total';

export default function Checkout() {
  const [count, dispatchAction, isPending] = useActionState(async (prevCount) => {
    return await addToCart(prevCount)
  }, 0);

  function handleClick() {
    startTransition(() => {
      dispatchAction();
    });
  }

  return (
    <div className="checkout">
      <h2>Checkout</h2>
      <div className="row">
        <span>Eras Tour Tickets</span>
        <span>Qty: {count}</span>
      </div>
      <div className="row">
        <button onClick={handleClick}>Add Ticket{isPending ? ' 🌀' : '  '}</button>
      </div>
      <hr />
      <Total quantity={count} />
    </div>
  );
}
```

```js src/Total.js
const formatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 0,
});

export default function Total({quantity}) {
  return (
    <div className="row total">
      <span>Total</span>
      <span>{formatter.format(quantity * 9999)}</span>
    </div>
  );
}
```

```js src/api.js
export async function addToCart(count) {
  await new Promise(resolve => setTimeout(resolve, 1000));
  return count + 1;
}

export async function removeFromCart(count) {
  await new Promise(resolve => setTimeout(resolve, 1000));
  return Math.max(0, count - 1);
}
```

```css
.checkout {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 16px;
  border: 1px solid #ccc;
  border-radius: 8px;
  font-family: system-ui;
}

.checkout h2 {
  margin: 0 0 8px 0;
}

.row {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.row button {
  margin-left: auto;
  min-width: 150px;
}

.total {
  font-weight: bold;
}

hr {
  width: 100%;
  border: none;
  border-top: 1px solid #ccc;
  margin: 4px 0;
}

button {
  padding: 8px 16px;
  cursor: pointer;
}
```

每次点击“Add Ticket”，React 都会将一次 `addToCartAction` 调用加入队列。React 会显示待处理状态，直至添加完所有票，然后使用最终 state 重新渲染。

#### `useActionState` 排队机制的工作原理 {#how-useactionstate-queuing-works}

试着多次点击“Add Ticket”。每次点击都会将一个新的 `addToCartAction` 加入队列。由于存在人为设置的 1 秒延迟，这意味着点击 4 次需要大约 4 秒才能完成。

**这是 `useActionState` 的有意设计。**


必须等待 `addToCartAction` 的上一次结果，才能将 `prevCount` 传递给下一次 `addToCartAction` 调用。这意味着 React 必须等前一个 Action 完成，才能调用下一个 Action。

通常可以[与 useOptimistic 配合使用](#using-with-useoptimistic)来解决此问题，但对于更复杂的情况，也许应该考虑[取消排队中的 Action](#cancelling-queued-actions)，或者不使用 `useActionState`。

### 使用多种 Action 类型 {#using-multiple-action-types}

要处理多种类型，可以向 `dispatchAction` 传递一个参数。

按照惯例，通常将它写成 switch 语句。对于 switch 中的每个 case，计算并返回某个下一个 state。参数可以具有任意结构，但通常会传递带有 `type` 属性、用于标识 Action 的对象。

:::info[交互示例]
[在 React 官方原文章节中运行、编辑此示例](https://react.dev/reference/react/useActionState#using-multiple-action-types)。

以下保留完整示例代码。
:::

```js src/App.js
import { useActionState, startTransition } from 'react';
import { addToCart, removeFromCart } from './api';
import Total from './Total';

export default function Checkout() {
  const [count, dispatchAction, isPending] = useActionState(updateCartAction, 0);

  function handleAdd() {
    startTransition(() => {
      dispatchAction({ type: 'ADD' });
    });
  }

  function handleRemove() {
    startTransition(() => {
      dispatchAction({ type: 'REMOVE' });
    });
  }

  return (
    <div className="checkout">
      <h2>Checkout</h2>
      <div className="row">
        <span>Eras Tour Tickets</span>
        <span className="stepper">
          <span className="qty">{isPending ? '🌀' : count}</span>
          <span className="buttons">
            <button onClick={handleAdd}>▲</button>
            <button onClick={handleRemove}>▼</button>
          </span>
        </span>
      </div>
      <hr />
      <Total quantity={count} isPending={isPending}/>
    </div>
  );
}

async function updateCartAction(prevCount, actionPayload) {
  switch (actionPayload.type) {
    case 'ADD': {
      return await addToCart(prevCount);
    }
    case 'REMOVE': {
      return await removeFromCart(prevCount);
    }
  }
  return prevCount;
}
```

```js src/Total.js
const formatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 0,
});

export default function Total({quantity, isPending}) {
  return (
    <div className="row total">
      <span>Total</span>
      {isPending ? '🌀 Updating...' : formatter.format(quantity * 9999)}
    </div>
  );
}
```

```js src/api.js hidden
export async function addToCart(count) {
  await new Promise(resolve => setTimeout(resolve, 1000));
  return count + 1;
}

export async function removeFromCart(count) {
  await new Promise(resolve => setTimeout(resolve, 1000));
  return Math.max(0, count - 1);
}
```

```css
.checkout {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 16px;
  border: 1px solid #ccc;
  border-radius: 8px;
  font-family: system-ui;
}

.checkout h2 {
  margin: 0 0 8px 0;
}

.row {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.stepper {
  display: flex;
  align-items: center;
  gap: 8px;
}

.qty {
  min-width: 20px;
  text-align: center;
}

.buttons {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.buttons button {
  padding: 0 8px;
  font-size: 10px;
  line-height: 1.2;
  cursor: pointer;
}

.pending {
  width: 20px;
  text-align: center;
}

.total {
  font-weight: bold;
}

hr {
  width: 100%;
  border: none;
  border-top: 1px solid #ccc;
  margin: 4px 0;
}
```

当点击增加或减少数量时，会派发 `"ADD"` 或 `"REMOVE"`。在 `reducerAction` 中，会调用不同的 API 来更新数量。

这个示例使用 Action 的待处理状态来替换数量和总价。如果希望提供即时反馈，例如立即更新数量，可以使用 `useOptimistic`。

#### `useActionState` 与 `useReducer` 有何不同？ {#useactionstate-vs-usereducer}

你可能注意到这个示例与 `useReducer` 十分相似，但它们的用途不同：

- **使用 `useReducer`** 管理 UI 的 state。reducer 必须是纯函数。
- **使用 `useActionState`** 管理 Action 的 state。reducer 可以执行副作用。

可以将 `useActionState` 理解为面向用户 Action 副作用的 `useReducer`。由于它会基于上一个 Action 计算下一步应执行的 Action，因此必须[按顺序安排调用](#how-useactionstate-queuing-works)。如果希望并行执行 Action，请直接使用 `useState` 和 `useTransition`。

### 与 `useOptimistic` 配合使用 {#using-with-useoptimistic}

可以将 `useActionState` 与 [`useOptimistic`](/zh-doc-react/reference/react/useOptimistic/) 结合，为 UI 提供即时反馈：

:::info[交互示例]
[在 React 官方原文章节中运行、编辑此示例](https://react.dev/reference/react/useActionState#using-with-useoptimistic)。

以下保留完整示例代码。
:::

```js src/App.js
import { useActionState, startTransition, useOptimistic } from 'react';
import { addToCart, removeFromCart } from './api';
import Total from './Total';

export default function Checkout() {
  const [count, dispatchAction, isPending] = useActionState(updateCartAction, 0);
  const [optimisticCount, setOptimisticCount] = useOptimistic(count);

  function handleAdd() {
    startTransition(() => {
      setOptimisticCount(c => c + 1);
      dispatchAction({ type: 'ADD' });
    });
  }

  function handleRemove() {
    startTransition(() => {
      setOptimisticCount(c => c - 1);
      dispatchAction({ type: 'REMOVE' });
    });
  }

  return (
    <div className="checkout">
      <h2>Checkout</h2>
      <div className="row">
        <span>Eras Tour Tickets</span>
        <span className="stepper">
          <span className="pending">{isPending && '🌀'}</span>
          <span className="qty">{optimisticCount}</span>
          <span className="buttons">
            <button onClick={handleAdd}>▲</button>
            <button onClick={handleRemove}>▼</button>
          </span>
        </span>
      </div>
      <hr />
      <Total quantity={optimisticCount} isPending={isPending}/>
    </div>
  );
}

async function updateCartAction(prevCount, actionPayload) {
  switch (actionPayload.type) {
    case 'ADD': {
      return await addToCart(prevCount);
    }
    case 'REMOVE': {
      return await removeFromCart(prevCount);
    }
  }
  return prevCount;
}
```

```js src/Total.js
const formatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 0,
});

export default function Total({quantity, isPending}) {
  return (
    <div className="row total">
      <span>Total</span>
      <span>{isPending ? '🌀 Updating...' : formatter.format(quantity * 9999)}</span>
    </div>
  );
}
```

```js src/api.js hidden
export async function addToCart(count) {
  await new Promise(resolve => setTimeout(resolve, 1000));
  return count + 1;
}

export async function removeFromCart(count) {
  await new Promise(resolve => setTimeout(resolve, 1000));
  return Math.max(0, count - 1);
}
```

```css
.checkout {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 16px;
  border: 1px solid #ccc;
  border-radius: 8px;
  font-family: system-ui;
}

.checkout h2 {
  margin: 0 0 8px 0;
}

.row {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.stepper {
  display: flex;
  align-items: center;
  gap: 8px;
}

.qty {
  min-width: 20px;
  text-align: center;
}

.buttons {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.buttons button {
  padding: 0 8px;
  font-size: 10px;
  line-height: 1.2;
  cursor: pointer;
}

.pending {
  width: 20px;
  text-align: center;
}

.total {
  font-weight: bold;
}

hr {
  width: 100%;
  border: none;
  border-top: 1px solid #ccc;
  margin: 4px 0;
}
```

`setOptimisticCount` 立即更新数量，而 `dispatchAction()` 将 `updateCartAction` 加入队列。数量和总价都会显示待处理指示器，告诉用户其更新仍在应用中。

### 与 Action props 配合使用 {#using-with-action-props}

当你将 `dispatchAction` 函数传递给暴露 [Action prop](/zh-doc-react/reference/react/useTransition/#exposing-action-props-from-components) 的组件时，不需要自行调用 `startTransition` 或 `useOptimistic`。

本示例展示了 QuantityStepper 组件的 `increaseAction` 和 `decreaseAction` props 的使用方法：

:::info[交互示例]
[在 React 官方原文章节中运行、编辑此示例](https://react.dev/reference/react/useActionState#using-with-action-props)。

以下保留完整示例代码。
:::

```js src/App.js
import { useActionState } from 'react';
import { addToCart, removeFromCart } from './api';
import QuantityStepper from './QuantityStepper';
import Total from './Total';

export default function Checkout() {
  const [count, dispatchAction, isPending] = useActionState(updateCartAction, 0);

  function addAction() {
    dispatchAction({type: 'ADD'});
  }

  function removeAction() {
    dispatchAction({type: 'REMOVE'});
  }

  return (
    <div className="checkout">
      <h2>Checkout</h2>
      <div className="row">
        <span>Eras Tour Tickets</span>
        <QuantityStepper
          value={count}
          increaseAction={addAction}
          decreaseAction={removeAction}
        />
      </div>
      <hr />
      <Total quantity={count} isPending={isPending} />
    </div>
  );
}

async function updateCartAction(prevCount, actionPayload) {
  switch (actionPayload.type) {
    case 'ADD': {
      return await addToCart(prevCount);
    }
    case 'REMOVE': {
      return await removeFromCart(prevCount);
    }
  }
  return prevCount;
}
```

```js src/QuantityStepper.js
import { startTransition, useOptimistic } from 'react';

export default function QuantityStepper({value, increaseAction, decreaseAction}) {
  const [optimisticValue, setOptimisticValue] = useOptimistic(value);
  const isPending = value !== optimisticValue;
  function handleIncrease() {
    startTransition(async () => {
      setOptimisticValue(c => c + 1);
      await increaseAction();
    });
  }

  function handleDecrease() {
    startTransition(async () => {
      setOptimisticValue(c => Math.max(0, c - 1));
      await decreaseAction();
    });
  }

  return (
    <span className="stepper">
      <span className="pending">{isPending && '🌀'}</span>
      <span className="qty">{optimisticValue}</span>
      <span className="buttons">
        <button onClick={handleIncrease}>▲</button>
        <button onClick={handleDecrease}>▼</button>
      </span>
    </span>
  );
}
```

```js src/Total.js
const formatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 0,
});

export default function Total({quantity, isPending}) {
  return (
    <div className="row total">
      <span>Total</span>
      {isPending ? '🌀 Updating...' : formatter.format(quantity * 9999)}
    </div>
  );
}
```

```js src/api.js hidden
export async function addToCart(count) {
  await new Promise(resolve => setTimeout(resolve, 1000));
  return count + 1;
}

export async function removeFromCart(count) {
  await new Promise(resolve => setTimeout(resolve, 1000));
  return Math.max(0, count - 1);
}
```

```css
.checkout {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 16px;
  border: 1px solid #ccc;
  border-radius: 8px;
  font-family: system-ui;
}

.checkout h2 {
  margin: 0 0 8px 0;
}

.row {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.stepper {
  display: flex;
  align-items: center;
  gap: 8px;
}

.qty {
  min-width: 20px;
  text-align: center;
}

.buttons {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.buttons button {
  padding: 0 8px;
  font-size: 10px;
  line-height: 1.2;
  cursor: pointer;
}

.pending {
  width: 20px;
  text-align: center;
}

.total {
  font-weight: bold;
}

hr {
  width: 100%;
  border: none;
  border-top: 1px solid #ccc;
  margin: 4px 0;
}
```

由于 `<QuantityStepper>` 内置了对 Transition、待处理状态以及乐观更新数量的支持，你只需要告知 Action 要改变*什么*，而*如何*改变则会自动处理。

### 取消排队中的 Action {#cancelling-queued-actions}

可以使用 `AbortController` 取消待处理的 Action：

:::info[交互示例]
[在 React 官方原文章节中运行、编辑此示例](https://react.dev/reference/react/useActionState#cancelling-queued-actions)。

以下保留完整示例代码。
:::

```js src/App.js
import { useActionState, useRef } from 'react';
import { addToCart, removeFromCart } from './api';
import QuantityStepper from './QuantityStepper';
import Total from './Total';

export default function Checkout() {
  const abortRef = useRef(null);
  const [count, dispatchAction, isPending] = useActionState(updateCartAction, 0);

  function addAction() {
    if (abortRef.current) {
      abortRef.current.abort();
    }
    abortRef.current = new AbortController();
    dispatchAction({ type: 'ADD', signal: abortRef.current.signal });
  }

  function removeAction() {
    if (abortRef.current) {
      abortRef.current.abort();
    }
    abortRef.current = new AbortController();
    dispatchAction({ type: 'REMOVE', signal: abortRef.current.signal });
  }

  return (
    <div className="checkout">
      <h2>Checkout</h2>
      <div className="row">
        <span>Eras Tour Tickets</span>
        <QuantityStepper
          value={count}
          increaseAction={addAction}
          decreaseAction={removeAction}
        />
      </div>
      <hr />
      <Total quantity={count} isPending={isPending} />
    </div>
  );
}

async function updateCartAction(prevCount, actionPayload) {
  switch (actionPayload.type) {
    case 'ADD': {
      try {
        return await addToCart(prevCount, { signal: actionPayload.signal });
      } catch (e) {
        return prevCount + 1;
      }
    }
    case 'REMOVE': {
      try {
        return await removeFromCart(prevCount, { signal: actionPayload.signal });
      } catch (e) {
        return Math.max(0, prevCount - 1);
      }
    }
  }
  return prevCount;
}
```

```js src/QuantityStepper.js
import { startTransition, useOptimistic } from 'react';

export default function QuantityStepper({value, increaseAction, decreaseAction}) {
  const [optimisticValue, setOptimisticValue] = useOptimistic(value);
  const isPending = value !== optimisticValue;
  function handleIncrease() {
    startTransition(async () => {
      setOptimisticValue(c => c + 1);
      await increaseAction();
    });
  }

  function handleDecrease() {
    startTransition(async () => {
      setOptimisticValue(c => Math.max(0, c - 1));
      await decreaseAction();
    });
  }

  return (
          <span className="stepper">
      <span className="pending">{isPending && '🌀'}</span>
      <span className="qty">{optimisticValue}</span>
      <span className="buttons">
        <button onClick={handleIncrease}>▲</button>
        <button onClick={handleDecrease}>▼</button>
      </span>
    </span>
  );
}
```

```js src/Total.js
const formatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 0,
});

export default function Total({quantity, isPending}) {
  return (
    <div className="row total">
      <span>Total</span>
      {isPending ? '🌀 Updating...' : formatter.format(quantity * 9999)}
    </div>
  );
}
```

```js src/api.js hidden
class AbortError extends Error {
  name = 'AbortError';
  constructor(message = 'The operation was aborted') {
    super(message);
  }
}

function sleep(ms, signal) {
  if (!signal) return new Promise((resolve) => setTimeout(resolve, ms));
  if (signal.aborted) return Promise.reject(new AbortError());

  return new Promise((resolve, reject) => {
    const id = setTimeout(() => {
      signal.removeEventListener('abort', onAbort);
      resolve();
    }, ms);

    const onAbort = () => {
      clearTimeout(id);
      reject(new AbortError());
    };

    signal.addEventListener('abort', onAbort, { once: true });
  });
}
export async function addToCart(count, opts) {
  await sleep(1000, opts?.signal);
  return count + 1;
}

export async function removeFromCart(count, opts) {
  await sleep(1000, opts?.signal);
  return Math.max(0, count - 1);
}
```

```css
.checkout {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 16px;
  border: 1px solid #ccc;
  border-radius: 8px;
  font-family: system-ui;
}

.checkout h2 {
  margin: 0 0 8px 0;
}

.row {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.stepper {
  display: flex;
  align-items: center;
  gap: 8px;
}

.qty {
  min-width: 20px;
  text-align: center;
}

.buttons {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.buttons button {
  padding: 0 8px;
  font-size: 10px;
  line-height: 1.2;
  cursor: pointer;
}

.pending {
  width: 20px;
  text-align: center;
}

.total {
  font-weight: bold;
}

hr {
  width: 100%;
  border: none;
  border-top: 1px solid #ccc;
  margin: 4px 0;
}
```

试着多次点击增加或减少，注意无论点击多少次，总价都会在 1 秒内更新。这是因为它使用 `AbortController` 让上一个 Action“完成”，从而使下一个 Action 能够继续执行。

:::warning[陷阱]
中止 Action 并不总是安全的。

例如，如果 Action 执行了 mutation（如写入数据库），中止网络请求并不会撤销服务端的变更。这就是 `useActionState` 默认不进行中止的原因。只有在确定副作用可以安全忽略或重试时，这样做才安全。
:::

### 与 `<form>` Action props 配合使用 {#use-with-a-form}

可以将 `dispatchAction` 函数作为 `<form>` 的 `action` prop。

这样使用时，React 会自动将表单提交包装在 Transition 中，因此不需要自行调用 `startTransition`。`reducerAction` 会接收上一个 state 和提交的 `FormData`：

:::info[交互示例]
[在 React 官方原文章节中运行、编辑此示例](https://react.dev/reference/react/useActionState#use-with-a-form)。

以下保留完整示例代码。
:::

```js src/App.js
import { useActionState, useOptimistic } from 'react';
import { addToCart, removeFromCart } from './api';
import Total from './Total';

export default function Checkout() {
  const [count, dispatchAction, isPending] = useActionState(updateCartAction, 0);
  const [optimisticCount, setOptimisticCount] = useOptimistic(count);

  async function formAction(formData) {
    const type = formData.get('type');
    if (type === 'ADD') {
      setOptimisticCount(c => c + 1);
    } else {
      setOptimisticCount(c => Math.max(0, c - 1));
    }
    return dispatchAction(formData);
  }

  return (
    <form action={formAction} className="checkout">
      <h2>Checkout</h2>
      <div className="row">
        <span>Eras Tour Tickets</span>
        <span className="stepper">
          <span className="pending">{isPending && '🌀'}</span>
          <span className="qty">{optimisticCount}</span>
          <span className="buttons">
            <button type="submit" name="type" value="ADD">▲</button>
            <button type="submit" name="type" value="REMOVE">▼</button>
          </span>
        </span>
      </div>
      <hr />
      <Total quantity={count} isPending={isPending} />
    </form>
  );
}

async function updateCartAction(prevCount, formData) {
  const type = formData.get('type');
  switch (type) {
    case 'ADD': {
      return await addToCart(prevCount);
    }
    case 'REMOVE': {
      return await removeFromCart(prevCount);
    }
  }
  return prevCount;
}
```

```js src/Total.js
const formatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 0,
});

export default function Total({quantity, isPending}) {
  return (
    <div className="row total">
      <span>Total</span>
      {isPending ? '🌀 Updating...' : formatter.format(quantity * 9999)}
    </div>
  );
}
```

```js src/api.js hidden
export async function addToCart(count) {
  await new Promise(resolve => setTimeout(resolve, 1000));
  return count + 1;
}

export async function removeFromCart(count) {
  await new Promise(resolve => setTimeout(resolve, 1000));
  return Math.max(0, count - 1);
}
```

```css
.checkout {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 16px;
  border: 1px solid #ccc;
  border-radius: 8px;
  font-family: system-ui;
}

.checkout h2 {
  margin: 0 0 8px 0;
}

.row {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.stepper {
  display: flex;
  align-items: center;
  gap: 8px;
}

.qty {
  min-width: 20px;
  text-align: center;
}

.buttons {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.buttons button {
  padding: 0 8px;
  font-size: 10px;
  line-height: 1.2;
  cursor: pointer;
}

.pending {
  width: 20px;
  text-align: center;
}

.total {
  font-weight: bold;
}

hr {
  width: 100%;
  border: none;
  border-top: 1px solid #ccc;
  margin: 4px 0;
}
```

这个示例中，当用户点击步进器箭头时，按钮会提交表单，`useActionState` 会使用表单数据调用 `updateCartAction`。示例使用 `useOptimistic` 立即显示新的数量，同时等待服务端确认更新。

#### 显示校验错误并保留表单值 {#displaying-validation-errors-and-preserving-form-values}

从 Action 返回校验错误及已提交的值，以便在不清空受影响字段的情况下显示错误。试着提交一个少于三个字符的名字：

:::info[交互示例]
[在 React 官方原文章节中运行、编辑此示例](https://react.dev/reference/react/useActionState#displaying-validation-errors-and-preserving-form-values)。

以下保留完整示例代码。
:::

```js src/App.js active
import { useActionState } from 'react';
import { updateName } from './api.js';

const initialState = {
  error: null,
  submitted: null,
};

export default function UpdateName() {
  const [state, submitAction, isPending] = useActionState(
    updateName,
    initialState
  );

  return (
    <form action={submitAction}>
      <label>
        Name:{' '}
        <input
          name="name"
          defaultValue={state.submitted?.get('name') ?? ''}
          disabled={isPending}
        />
      </label>
      <button type="submit" disabled={isPending}>Save</button>
      {state.error && <p>{state.error}</p>}
    </form>
  );
}
```

```js src/api.js
export async function updateName(previousState, formData) {
  await new Promise(resolve => setTimeout(resolve, 1000));
  const name = formData.get('name');
  if (typeof name !== 'string' || name.trim().length < 3) {
    return {
      error: 'Name must be at least three characters long',
      submitted: formData,
    };
  }
  return {
    error: null,
    submitted: null,
  };
}
```

校验失败时，`updateName` 返回错误及提交的 `FormData`。组件将提交的名字用作输入框的新 `defaultValue`，因此 React 的自动表单重置会保留它。校验成功时，`submitted` 为 `null`，自动重置便会清空该字段。

:::info[React Server Components]
上面的示例在浏览器中运行 `updateName`。要在 JavaScript 加载前显示错误并保留提交的名字，请将 `updateName` 改为 [Server Function](/zh-doc-react/reference/rsc/server-functions/)。继续将 `submitAction` 传递给表单的 `action` prop。React 随后可以在水合完成之前显示 Server Function 的返回值。有关设置方法，参见[在 JavaScript 加载前保留表单值](/zh-doc-react/reference/react-dom/components/form/#preserving-form-values-before-javascript-loads)。对于包含动态内容的页面，还可以使用可选的 [`permalink`](#parameters) 参数来实现渐进增强。
:::

### 处理错误 {#handling-errors}

可以采用两种方式处理 `useActionState` 的错误。

对于已知错误，例如后端返回的“数量不可用”校验错误，可以将它作为 `reducerAction` state 的一部分返回，并在 UI 中显示。

对于未知错误，例如 `undefined is not a function`，可以抛出一个错误。React 会取消所有排队中的 Action，并通过从 `useActionState` Hook 重新抛出错误来显示距离最近的 [Error Boundary](/zh-doc-react/reference/react/Component/#catching-rendering-errors-with-an-error-boundary)。

:::info[交互示例]
[在 React 官方原文章节中运行、编辑此示例](https://react.dev/reference/react/useActionState#handling-errors)。

以下保留完整示例代码。
:::

```js src/App.js
import {useActionState, startTransition} from 'react';
import {ErrorBoundary} from 'react-error-boundary';
import {addToCart} from './api';
import Total from './Total';

function Checkout() {
  const [state, dispatchAction, isPending] = useActionState(
    async (prevState, quantity) => {
      const result = await addToCart(prevState.count, quantity);
      if (result.error) {
        // Return the error from the API as state
        return {...prevState, error: `Could not add quantity ${quantity}: ${result.error}`};
      }

      if (!isPending) {
        // Clear the error state for the first dispatch.
        return {count: result.count, error: null};
      }

      // Return the new count, and any errors that happened.
      return {count: result.count, error: prevState.error};


    },
    {
      count: 0,
      error: null,
    }
  );

  function handleAdd(quantity) {
    startTransition(() => {
      dispatchAction(quantity);
    });
  }

  return (
    <div className="checkout">
      <h2>Checkout</h2>
      <div className="row">
        <span>Eras Tour Tickets</span>
        <span>
          {isPending && '🌀 '}Qty: {state.count}
        </span>
      </div>
      <div className="buttons">
        <button onClick={() => handleAdd(1)}>Add 1</button>
        <button onClick={() => handleAdd(10)}>Add 10</button>
        <button onClick={() => handleAdd(NaN)}>Add NaN</button>
      </div>
      {state.error && <div className="error">{state.error}</div>}
      <hr />
      <Total quantity={state.count} isPending={isPending} />
    </div>
  );
}



export default function App() {
  return (
    <ErrorBoundary
      fallbackRender={({resetErrorBoundary}) => (
        <div className="checkout">
          <h2>Something went wrong</h2>
          <p>The action could not be completed.</p>
          <button onClick={resetErrorBoundary}>Try again</button>
        </div>
      )}>
      <Checkout />
    </ErrorBoundary>
  );
}
```

```js src/Total.js
const formatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 0,
});

export default function Total({quantity, isPending}) {
  return (
    <div className="row total">
      <span>Total</span>
      <span>
        {isPending ? '🌀 Updating...' : formatter.format(quantity * 9999)}
      </span>
    </div>
  );
}
```

```js src/api.js hidden
export async function addToCart(count, quantity) {
  await new Promise((resolve) => setTimeout(resolve, 1000));
  if (quantity > 5) {
    return {error: 'Quantity not available'};
  } else if (isNaN(quantity)) {
    throw new Error('Quantity must be a number');
  }
  return {count: count + quantity};
}
```

```css
.checkout {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 16px;
  border: 1px solid #ccc;
  border-radius: 8px;
  font-family: system-ui;
}

.checkout h2 {
  margin: 0 0 8px 0;
}

.row {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.total {
  font-weight: bold;
}

hr {
  width: 100%;
  border: none;
  border-top: 1px solid #ccc;
  margin: 4px 0;
}

button {
  padding: 8px 16px;
  cursor: pointer;
}

.buttons {
  display: flex;
  gap: 8px;
}

.error {
  color: red;
  font-size: 14px;
}
```

```json package.json hidden
{
  "dependencies": {
    "react": "19.0.0",
    "react-dom": "19.0.0",
    "react-scripts": "^5.0.0",
    "react-error-boundary": "4.0.3"
  },
  "main": "/index.js"
}
```

在这个示例中，“Add 10”模拟一个返回校验错误的 API，而 `updateCartAction` 将错误保存在 state 中并内联展示。“Add NaN”会导致无效数量，因此 `updateCartAction` 会抛出错误，错误通过 `useActionState` 传播到 `ErrorBoundary`，并显示重置 UI。

## 故障排查 {#troubleshooting}


### 我的 `isPending` 标志没有更新 {#ispending-not-updating}

如果手动调用 `dispatchAction`（并非通过 Action prop），确保使用 [`startTransition`](/zh-doc-react/reference/react/startTransition/) 包装该调用：

```js
import { useActionState, startTransition } from 'react';

function MyComponent() {
  const [state, dispatchAction, isPending] = useActionState(myAction, null);

  function handleClick() {
    // ✅ Correct: wrap in startTransition
    startTransition(() => {
      dispatchAction();
    });
  }

  // ...
}
```

当将 `dispatchAction` 传递给 Action prop 时，React 会自动将它包装在 Transition 中。

### 我的 Action 无法读取表单数据 {#action-cannot-read-form-data}

使用 `useActionState` 时，`reducerAction` 会额外接收一个参数作为第一个参数，即前一个或初始 state。因此，提交的表单数据是它的第二个参数，而不是第一个。

```js {2,7}
// Without useActionState
function action(formData) {
  const name = formData.get('name');
}

// With useActionState
function action(prevState, formData) {
  const name = formData.get('name');
}
```

### 我的 Action 被跳过了 {#actions-skipped}

如果你多次调用了 `dispatchAction`，其中一些没有运行，可能是因为之前的某次 `dispatchAction` 调用抛出了错误。

当 `reducerAction` 抛出错误时，React 会跳过之后所有排队中的 `dispatchAction` 调用。

要处理这一问题，请在 `reducerAction` 中捕获错误并返回错误 state，而不是抛出错误：

```js
async function myReducerAction(prevState, data) {
  try {
    const result = await submitData(data);
    return { success: true, data: result };
  } catch (error) {
    // ✅ Return error state instead of throwing
    return { success: false, error: error.message };
  }
}
```

### 我的 state 没有重置 {#reset-state}

`useActionState` 不提供内置重置函数。要重置 state，可设计 `reducerAction` 来处理重置信号：

```js
const initialState = { name: '', error: null };

async function formAction(prevState, payload) {
  // Handle reset
  if (payload === null) {
    return initialState;
  }
  // Normal action logic
  const result = await submitData(payload);
  return result;
}

function MyComponent() {
  const [state, dispatchAction, isPending] = useActionState(formAction, initialState);

  function handleReset() {
    startTransition(() => {
      dispatchAction(null); // Pass null to trigger reset
    });
  }

  // ...
}
```

或者，可以为使用 `useActionState` 的组件添加 `key` prop，强制它以全新的 state 重新挂载；也可使用 `<form>` 的 `action` prop，它在提交后会自动重置。

### 出现错误：“An async function with useActionState was called outside of a transition.” {#async-function-outside-transition}

一个常见的错误是忘记从 Transition 内调用 `dispatchAction`：

:::danger[控制台错误]
An async function with useActionState was called outside of a transition. This is likely not what you intended (for example, isPending will not update correctly). Either call the returned function inside startTransition, or pass it to an `action` or `formAction` prop.

（使用 useActionState 的异步函数在 transition 外部调用。这很可能并非你的本意，例如 isPending 不会正确更新。请在 startTransition 内调用返回的函数，或将它传递给 action 或 formAction prop。）
:::

出现此错误是因为 `dispatchAction` 必须在 Transition 内运行：

```js
function MyComponent() {
  const [state, dispatchAction, isPending] = useActionState(myAsyncAction, null);

  function handleClick() {
    // ❌ Wrong: calling dispatchAction outside a Transition
    dispatchAction();
  }

  // ...
}
```

要修复它，可以用 [`startTransition`](/zh-doc-react/reference/react/startTransition/) 包装该调用：

```js
import { useActionState, startTransition } from 'react';

function MyComponent() {
  const [state, dispatchAction, isPending] = useActionState(myAsyncAction, null);

  function handleClick() {
    // ✅ Correct: wrap in startTransition
    startTransition(() => {
      dispatchAction();
    });
  }

  // ...
}
```

或者将 `dispatchAction` 传递给 Action prop，让它在 Transition 内调用：

```js
function MyComponent() {
  const [state, dispatchAction, isPending] = useActionState(myAsyncAction, null);

  // ✅ Correct: action prop wraps in a Transition for you
  return <Button action={dispatchAction}>...</Button>;
}
```

### 出现错误：“Cannot update action state while rendering” {#cannot-update-during-render}

不能在渲染期间调用 `dispatchAction`：

:::danger[控制台错误]
Cannot update action state while rendering.

（无法在渲染期间更新 Action 的 state。）
:::

这会导致无限循环：调用 `dispatchAction` 会安排一次 state 更新，触发重新渲染，而重新渲染会再次调用 `dispatchAction`。

```js
function MyComponent() {
  const [state, dispatchAction, isPending] = useActionState(myAction, null);

  // ❌ Wrong: calling dispatchAction during render
  dispatchAction();

  // ...
}
```

要修复它，请仅在响应用户事件（例如表单提交或按钮点击）时调用 `dispatchAction`。
