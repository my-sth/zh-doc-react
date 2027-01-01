---
title: "useCallback"
slug: "reference/react/useCallback"
original: "https://react.dev/reference/react/useCallback"
sourceHash: "68c40978f5d5c8e2a387a4dc47fae278293f6a8e570feef6609ee494a2c3c577"
---

<span id="react-usecallback-title"></span>

`useCallback` 是一个 React Hook，可让你在多次重新渲染之间缓存函数定义。

```js
const cachedFn = useCallback(fn, dependencies)
```

:::info[注意]
[React Compiler](/zh-doc-react/learn/react-compiler/) 会自动对值和函数进行记忆化，减少手动调用 `useCallback` 的需求。你可以使用编译器自动处理记忆化。
:::

## API 参考 {#reference}

### `useCallback(fn, dependencies)` {#usecallback}

在组件的顶层调用 `useCallback`，以便在重新渲染之间缓存函数定义：

```js {4,9}
import { useCallback } from 'react';

export default function ProductPage({ productId, referrer, theme }) {
  const handleSubmit = useCallback((orderDetails) => {
    post('/product/' + productId + '/buy', {
      referrer,
      orderDetails,
    });
  }, [productId, referrer]);
```

[在下方查看更多示例。](#usage)

#### 参数 {#parameters}

* `fn`：需要缓存的函数值。它可以接受任意参数并返回任意值。首次渲染时，React 会将该函数返回给你（**并不调用！**）。在接下来的渲染中，如果 `dependencies` 自上次渲染后未发生变化，React 会再次向你提供相同的函数。否则，React 会提供你在本次渲染中传递的函数，并将它保存起来，以便将来可能复用。React 不会调用你的函数。它会将函数返回给你，以便你决定是否调用它、何时调用它。
* `dependencies`：`fn` 代码内引用的所有响应式值的列表。响应式值包括 props、state 以及直接在组件函数体内声明的所有变量和函数。如果你的 linter 已[针对 React 配置](/zh-doc-react/learn/editor-setup/#linting)，它会验证每个响应式值是否正确指定为依赖项。依赖项列表必须包含固定数量的项，且必须内联编写，例如 `[dep1, dep2, dep3]`。React 会使用 [`Object.is`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/is) 比较算法，将每个依赖项与其之前的值进行比较。

#### 返回值 {#returns}

在首次渲染时，`useCallback` 返回你传入的 `fn` 函数。

在后续渲染期间，如果依赖项没有变化，它将返回上一次渲染已保存的 `fn` 函数；否则返回你在本次渲染中传入的 `fn` 函数。

#### 注意事项 {#caveats}

* `useCallback` 是一个 Hook，因此只能在**组件的顶层**或自定义 Hook 中调用它。不能在循环或条件语句中调用它。如果需要这样做，请提取一个新组件并将 state 移入其中。
* **除非有特定原因，否则 React 不会丢弃缓存的函数。** 例如，在开发环境中，编辑组件的文件时 React 会丢弃缓存。在开发与生产环境中，如果组件在首次挂载期间发生挂起，React 都会丢弃缓存。将来，React 可能会添加更多通过丢弃缓存而获益的功能，例如，如果 React 在未来添加了内置的虚拟列表支持，那么丢弃滚动出虚拟化表格视口的条目的缓存就很合理。如果依赖 `useCallback` 进行性能优化，这应符合你的预期。否则，[state 变量](/zh-doc-react/reference/react/useState/#im-trying-to-set-state-to-a-function-but-it-gets-called-instead)或 [ref](/zh-doc-react/reference/react/useRef/#avoiding-recreating-the-ref-contents)可能更合适。

## 用法 {#usage}

### 跳过组件的重新渲染 {#skipping-re-rendering-of-components}

优化渲染性能时，有时需要缓存传递给子组件的函数。先来看看实现它的语法，然后再了解哪些情况下它有用。

要在组件的多次重新渲染之间缓存函数，请用 `useCallback` Hook 包装其定义：

```js [[3, 4, "handleSubmit"], [2, 9, "[productId, referrer]"]]
import { useCallback } from 'react';

function ProductPage({ productId, referrer, theme }) {
  const handleSubmit = useCallback((orderDetails) => {
    post('/product/' + productId + '/buy', {
      referrer,
      orderDetails,
    });
  }, [productId, referrer]);
  // ...
```

需要向 `useCallback` 传递两样东西：

1. 希望在重新渲染之间缓存的函数定义。
2. 一个**依赖项列表**（步骤 2），其中包含组件内在该函数中使用的每个值。

首次渲染时，从 `useCallback` 获得的**返回函数**（步骤 3）就是你传入的那个函数。

在接下来的渲染中，React 将**依赖项**（步骤 2）与上一次渲染中传入的依赖项进行比较。如果没有任何依赖发生变化（使用 [`Object.is`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/is) 比较），`useCallback` 将返回与先前相同的函数。否则，`useCallback` 将返回你在*本次*渲染中传入的函数。

换句话说，`useCallback` 会在重新渲染之间缓存函数，直至其依赖项发生变化。

**我们来通过一个示例了解什么时候它有用。**

假设你将 `handleSubmit` 函数从 `ProductPage` 向下传递给 `ShippingForm` 组件：

```js {5}
function ProductPage({ productId, referrer, theme }) {
  // ...
  return (
    <div className={theme}>
      <ShippingForm onSubmit={handleSubmit} />
    </div>
  );
```

你发现切换 `theme` prop 时，应用会短暂卡顿，但如果从 JSX 中移除 `<ShippingForm />`，就感觉很快。这说明值得尝试优化 `ShippingForm` 组件。

**默认情况下，当一个组件重新渲染时，React 会递归地重新渲染它的所有子组件。** 这就是当 `ProductPage` 以不同的 `theme` 重新渲染时，`ShippingForm` 组件*也会*重新渲染的原因。对于重新渲染无需大量计算的组件，这没有问题。但如果已经确认重新渲染很慢，可以通过用 [`memo`](/zh-doc-react/reference/react/memo/) 包装 `ShippingForm`，告知它在 props 与上一次渲染相同时跳过重新渲染：

```js {3,5}
import { memo } from 'react';

const ShippingForm = memo(function ShippingForm({ onSubmit }) {
  // ...
});
```

**修改后，如果 `ShippingForm` 的所有 props 都与上一次渲染时*相同*，它就会跳过重新渲染。** 这时缓存函数变得很重要！假设你没有使用 `useCallback` 来定义 `handleSubmit`：

```js {2,3,8,12-13}
function ProductPage({ productId, referrer, theme }) {
  // Every time the theme changes, this will be a different function...
  function handleSubmit(orderDetails) {
    post('/product/' + productId + '/buy', {
      referrer,
      orderDetails,
    });
  }

  return (
    <div className={theme}>
      {/* ... so ShippingForm's props will never be the same, and it will re-render every time */}
      <ShippingForm onSubmit={handleSubmit} />
    </div>
  );
}
```

**在 JavaScript 中，`function () {}` 或 `() => {}` 总是创建一个*不同的*函数，** 就像 `{}` 对象字面量总会创建一个新对象一样。通常这不会有问题，但这意味着 `ShippingForm` 的 props 永远不会相同，[ `memo` ](/zh-doc-react/reference/react/memo/) 优化也就无法奏效。这就是 `useCallback` 派上用场的地方：

```js {2,3,8,12-13}
function ProductPage({ productId, referrer, theme }) {
  // Tell React to cache your function between re-renders...
  const handleSubmit = useCallback((orderDetails) => {
    post('/product/' + productId + '/buy', {
      referrer,
      orderDetails,
    });
  }, [productId, referrer]); // ...so as long as these dependencies don't change...

  return (
    <div className={theme}>
      {/* ...ShippingForm will receive the same props and can skip re-rendering */}
      <ShippingForm onSubmit={handleSubmit} />
    </div>
  );
}
```

**通过用 `useCallback` 包装 `handleSubmit`，你就能确保在重新渲染之间它是*同一个*函数**（直到依赖项改变）。除非有特定原因，否则你*不必*用 `useCallback` 包装函数。在此示例中，原因是你将它传递给了一个使用 [`memo`](/zh-doc-react/reference/react/memo/) 包装的组件，这样它就可以跳过重新渲染。本页稍后还会介绍需要使用 `useCallback` 的其他原因。

:::info[注意]
**你应当仅将 `useCallback` 用作性能优化。** 如果没有它，你的代码就无法正常工作，先找出底层问题并修复它。然后再考虑加回 `useCallback`。
:::

#### useCallback 和 useMemo 有什么关系？ {#how-is-usecallback-related-to-usememo}

经常能看到 [`useMemo`](/zh-doc-react/reference/react/useMemo/) 和 `useCallback` 搭配使用。当你尝试优化子组件时，它们都很有用。它们可以让你[记忆化](https://en.wikipedia.org/wiki/Memoization)（换句话说，缓存）向下传递的某些内容：

```js {6-8,10-15,19}
import { useMemo, useCallback } from 'react';

function ProductPage({ productId, referrer }) {
  const product = useData('/product/' + productId);

  const requirements = useMemo(() => { // Calls your function and caches its result
    return computeRequirements(product);
  }, [product]);

  const handleSubmit = useCallback((orderDetails) => { // Caches your function itself
    post('/product/' + productId + '/buy', {
      referrer,
      orderDetails,
    });
  }, [productId, referrer]);

  return (
    <div className={theme}>
      <ShippingForm requirements={requirements} onSubmit={handleSubmit} />
    </div>
  );
}
```

区别在于它们让你缓存的*是什么*：

* **[`useMemo`](/zh-doc-react/reference/react/useMemo/) 缓存调用函数的*结果*。** 在本例中，它缓存调用 `computeRequirements(product)` 的结果，使结果在 `product` 不变时也保持不变。这样就可以向下传递 `requirements` 对象，而无需不必要地重新渲染 `ShippingForm`。必要时，React 会在渲染期间调用你传入的函数来计算结果。
* **`useCallback` 缓存*函数本身*。** 与 `useMemo` 不同，它不会调用你提供的函数。而是缓存该函数，使 `handleSubmit` *本身* 在 `productId` 或 `referrer` 没有发生变化时保持不变。这样就可以向下传递 `handleSubmit` 函数，而无需不必要地重新渲染 `ShippingForm`。直到用户提交表单，你的代码才会运行。

如果已经熟悉 [`useMemo`](/zh-doc-react/reference/react/useMemo/)，将 `useCallback` 理解为下面这样可能会有所帮助：

```js {expectedErrors: {'react-compiler': [3]}}
// Simplified implementation (inside React)
function useCallback(fn, dependencies) {
  return useMemo(() => fn, dependencies);
}
```

[了解有关 `useMemo` 和 `useCallback` 之间差异的更多信息。](/zh-doc-react/reference/react/useMemo/#memoizing-a-function)

#### 是否应该到处添加 useCallback？ {#should-you-add-usecallback-everywhere}

如果你的应用像本站这样，大多数交互都是粗粒度的（例如替换页面或整个章节），通常不需要记忆化。另一方面，如果应用更像绘图编辑器，且大多数交互都是细粒度的（例如移动图形），那么记忆化可能非常有用。

使用 `useCallback` 缓存函数仅在少数情况下有价值：

- 将它作为 prop 传递给使用 [`memo`](/zh-doc-react/reference/react/memo/) 包装的组件。你希望在值没有变化时跳过重新渲染。记忆化使你的组件只有在依赖项改变时才重新渲染。
- 你传递的函数稍后被用作某个 Hook 的依赖项。例如，另一个使用 `useCallback` 包装的函数依赖于它，或者你的 [`useEffect`](/zh-doc-react/reference/react/useEffect/) 依赖此函数。

在其他情况下，使用 `useCallback` 包装函数并无好处。这样做也没有显著危害，因此一些团队选择不考虑具体情况，尽可能多地记忆化。缺点是代码可读性降低。此外，并非所有记忆化都有效：只要有一个“总是新的”值，就足以破坏整个组件的记忆化。

注意，`useCallback` 并不能阻止*创建*函数。你总在创建一个函数（这样没问题！），但如果没有发生变化，React 会忽略它并返回缓存的函数。

**在实践中，遵循一些原则可以让许多记忆化变得不必要：**


1. 当组件在视觉上包装其他组件时，让它[接受 JSX 作为 children](/zh-doc-react/learn/passing-props-to-a-component/#passing-jsx-as-children)。这样，如果包装组件更新自己的 state，React 就知道其子组件不需要重新渲染。
2. 优先使用局部 state，不要将 [state 提升](/zh-doc-react/learn/sharing-state-between-components/)到比必要位置更高的层级。不要将表单、条目是否被悬停等临时 state 保存在组件树顶层或全局 state 库中。
3. 保持[渲染逻辑纯净](/zh-doc-react/learn/keeping-components-pure/)。如果重新渲染组件导致问题或产生明显的视觉异常，那是组件中的 bug！请修复 bug，而不是添加记忆化。
4. 避免[更新 state 的不必要 Effect](/zh-doc-react/learn/you-might-not-need-an-effect/)。React 应用的大多数性能问题都源于 Effect 造成的链式更新，使组件一遍又一遍地渲染。
5. 尝试[移除 Effect 中不必要的依赖项](/zh-doc-react/learn/removing-effect-dependencies/)。例如，与其进行记忆化，通常更简单的做法是将某个对象或函数移到 Effect 内部或组件外部。

如果某个特定交互仍感觉迟缓，请[使用 React Developer Tools 的 profiler](https://legacy.reactjs.org/blog/2018/09/10/introducing-the-react-profiler.html)，查看哪些组件能从记忆化中获得最大的收益，并在需要时添加记忆化。这些原则能使组件更容易调试和理解，因此在任何情况下都值得遵循。从长远来看，我们正在研究[自动执行记忆化](https://www.youtube.com/watch?v=lGEMwh32soc)，以一劳永逸地解决这个问题。

### useCallback 与直接声明函数的区别 {#examples-rerendering}

#### 使用 `useCallback` 和 `memo` 跳过重新渲染 {#skipping-re-rendering-with-usecallback-and-memo}

在这个示例中，`ShippingForm` 组件被**人为减慢**了，这样你就能看到：当正在渲染的 React 组件确实很慢时，会发生什么。试着增加计数器并切换主题。

增加计数器会感觉很慢，因为这会强制减慢的 `ShippingForm` 重新渲染。这是符合预期的，因为计数器已经改变，因此需要在屏幕上反映用户的新选择。

接下来试着切换主题。**得益于 `useCallback` 与 [`memo`](/zh-doc-react/reference/react/memo/) 的配合，即使存在人为减速，操作仍然很快！** `ShippingForm` 跳过了重新渲染，因为 `handleSubmit` 函数没有发生变化。`handleSubmit` 函数没有变化，是因为 `productId` 和 `referrer`（`useCallback` 的依赖项）均未在上一次渲染后发生改变。

:::info[交互示例]
[在 React 官方原文章节中运行、编辑此示例](https://react.dev/reference/react/useCallback#skipping-re-rendering-with-usecallback-and-memo)。

以下保留完整示例代码。
:::

```js src/App.js
import { useState } from 'react';
import ProductPage from './ProductPage.js';

export default function App() {
  const [isDark, setIsDark] = useState(false);
  return (
    <>
      <label>
        <input
          type="checkbox"
          checked={isDark}
          onChange={e => setIsDark(e.target.checked)}
        />
        Dark mode
      </label>
      <hr />
      <ProductPage
        referrerId="wizard_of_oz"
        productId={123}
        theme={isDark ? 'dark' : 'light'}
      />
    </>
  );
}
```

```js src/ProductPage.js active
import { useCallback } from 'react';
import ShippingForm from './ShippingForm.js';

export default function ProductPage({ productId, referrer, theme }) {
  const handleSubmit = useCallback((orderDetails) => {
    post('/product/' + productId + '/buy', {
      referrer,
      orderDetails,
    });
  }, [productId, referrer]);

  return (
    <div className={theme}>
      <ShippingForm onSubmit={handleSubmit} />
    </div>
  );
}

function post(url, data) {
  // Imagine this sends a request...
  console.log('POST /' + url);
  console.log(data);
}
```

```js {expectedErrors: {'react-compiler': [7, 8]}} src/ShippingForm.js
import { memo, useState } from 'react';

const ShippingForm = memo(function ShippingForm({ onSubmit }) {
  const [count, setCount] = useState(1);

  console.log('[ARTIFICIALLY SLOW] Rendering <ShippingForm />');
  let startTime = performance.now();
  while (performance.now() - startTime < 500) {
    // Do nothing for 500 ms to emulate extremely slow code
  }

  function handleSubmit(e) {
    e.preventDefault();
    const formData = new FormData(e.target);
    const orderDetails = {
      ...Object.fromEntries(formData),
      count
    };
    onSubmit(orderDetails);
  }

  return (
    <form onSubmit={handleSubmit}>
      <p><b>Note: <code>ShippingForm</code> is artificially slowed down!</b></p>
      <label>
        Number of items:
        <button type="button" onClick={() => setCount(count - 1)}>–</button>
        {count}
        <button type="button" onClick={() => setCount(count + 1)}>+</button>
      </label>
      <label>
        Street:
        <input name="street" />
      </label>
      <label>
        City:
        <input name="city" />
      </label>
      <label>
        Postal code:
        <input name="zipCode" />
      </label>
      <button type="submit">Submit</button>
    </form>
  );
});

export default ShippingForm;
```

```css
label {
  display: block; margin-top: 10px;
}

input {
  margin-left: 5px;
}

button[type="button"] {
  margin: 5px;
}

.dark {
  background-color: black;
  color: white;
}

.light {
  background-color: white;
  color: black;
}
```

#### 始终重新渲染组件 {#always-re-rendering-a-component}

在这个示例中，`ShippingForm` 的实现也被**人为减慢**了，以便你看到正在渲染的某个 React 组件确实很慢时会发生什么。试着增加计数器并切换主题。

与上一个示例不同，现在切换主题也很慢！这是因为**这个版本没有调用 `useCallback`**，所以 `handleSubmit` 总是一个新函数，而被减慢的 `ShippingForm` 组件无法跳过重新渲染。

:::info[交互示例]
[在 React 官方原文章节中运行、编辑此示例](https://react.dev/reference/react/useCallback#always-re-rendering-a-component)。

以下保留完整示例代码。
:::

```js src/App.js
import { useState } from 'react';
import ProductPage from './ProductPage.js';

export default function App() {
  const [isDark, setIsDark] = useState(false);
  return (
    <>
      <label>
        <input
          type="checkbox"
          checked={isDark}
          onChange={e => setIsDark(e.target.checked)}
        />
        Dark mode
      </label>
      <hr />
      <ProductPage
        referrerId="wizard_of_oz"
        productId={123}
        theme={isDark ? 'dark' : 'light'}
      />
    </>
  );
}
```

```js src/ProductPage.js active
import ShippingForm from './ShippingForm.js';

export default function ProductPage({ productId, referrer, theme }) {
  function handleSubmit(orderDetails) {
    post('/product/' + productId + '/buy', {
      referrer,
      orderDetails,
    });
  }

  return (
    <div className={theme}>
      <ShippingForm onSubmit={handleSubmit} />
    </div>
  );
}

function post(url, data) {
  // Imagine this sends a request...
  console.log('POST /' + url);
  console.log(data);
}
```

```js {expectedErrors: {'react-compiler': [7, 8]}} src/ShippingForm.js
import { memo, useState } from 'react';

const ShippingForm = memo(function ShippingForm({ onSubmit }) {
  const [count, setCount] = useState(1);

  console.log('[ARTIFICIALLY SLOW] Rendering <ShippingForm />');
  let startTime = performance.now();
  while (performance.now() - startTime < 500) {
    // Do nothing for 500 ms to emulate extremely slow code
  }

  function handleSubmit(e) {
    e.preventDefault();
    const formData = new FormData(e.target);
    const orderDetails = {
      ...Object.fromEntries(formData),
      count
    };
    onSubmit(orderDetails);
  }

  return (
    <form onSubmit={handleSubmit}>
      <p><b>Note: <code>ShippingForm</code> is artificially slowed down!</b></p>
      <label>
        Number of items:
        <button type="button" onClick={() => setCount(count - 1)}>–</button>
        {count}
        <button type="button" onClick={() => setCount(count + 1)}>+</button>
      </label>
      <label>
        Street:
        <input name="street" />
      </label>
      <label>
        City:
        <input name="city" />
      </label>
      <label>
        Postal code:
        <input name="zipCode" />
      </label>
      <button type="submit">Submit</button>
    </form>
  );
});

export default ShippingForm;
```

```css
label {
  display: block; margin-top: 10px;
}

input {
  margin-left: 5px;
}

button[type="button"] {
  margin: 5px;
}

.dark {
  background-color: black;
  color: white;
}

.light {
  background-color: white;
  color: black;
}
```

不过，下面是**移除了人为减速**的同一段代码。没有 `useCallback` 是否还能感觉出明显差异？

:::info[交互示例]
[在 React 官方原文章节中运行、编辑移除人为减速的示例](https://react.dev/reference/react/useCallback#always-re-rendering-a-component)。

以下保留完整示例代码。
:::

```js src/App.js
import { useState } from 'react';
import ProductPage from './ProductPage.js';

export default function App() {
  const [isDark, setIsDark] = useState(false);
  return (
    <>
      <label>
        <input
          type="checkbox"
          checked={isDark}
          onChange={e => setIsDark(e.target.checked)}
        />
        Dark mode
      </label>
      <hr />
      <ProductPage
        referrerId="wizard_of_oz"
        productId={123}
        theme={isDark ? 'dark' : 'light'}
      />
    </>
  );
}
```

```js src/ProductPage.js active
import ShippingForm from './ShippingForm.js';

export default function ProductPage({ productId, referrer, theme }) {
  function handleSubmit(orderDetails) {
    post('/product/' + productId + '/buy', {
      referrer,
      orderDetails,
    });
  }

  return (
    <div className={theme}>
      <ShippingForm onSubmit={handleSubmit} />
    </div>
  );
}

function post(url, data) {
  // Imagine this sends a request...
  console.log('POST /' + url);
  console.log(data);
}
```

```js src/ShippingForm.js
import { memo, useState } from 'react';

const ShippingForm = memo(function ShippingForm({ onSubmit }) {
  const [count, setCount] = useState(1);

  console.log('Rendering <ShippingForm />');

  function handleSubmit(e) {
    e.preventDefault();
    const formData = new FormData(e.target);
    const orderDetails = {
      ...Object.fromEntries(formData),
      count
    };
    onSubmit(orderDetails);
  }

  return (
    <form onSubmit={handleSubmit}>
      <label>
        Number of items:
        <button type="button" onClick={() => setCount(count - 1)}>–</button>
        {count}
        <button type="button" onClick={() => setCount(count + 1)}>+</button>
      </label>
      <label>
        Street:
        <input name="street" />
      </label>
      <label>
        City:
        <input name="city" />
      </label>
      <label>
        Postal code:
        <input name="zipCode" />
      </label>
      <button type="submit">Submit</button>
    </form>
  );
});

export default ShippingForm;
```

```css
label {
  display: block; margin-top: 10px;
}

input {
  margin-left: 5px;
}

button[type="button"] {
  margin: 5px;
}

.dark {
  background-color: black;
  color: white;
}

.light {
  background-color: white;
  color: black;
}
```

很多情况下，不进行记忆化的代码也能正常运行。如果交互已经足够快，就不需要记忆化。

请注意，需要在生产模式下运行 React、禁用 [React Developer Tools](/zh-doc-react/learn/react-developer-tools/)，并使用与应用用户的设备相似的设备，才能对真正拖慢应用的原因有现实的认识。

### 从记忆化的回调中更新 state {#updating-state-from-a-memoized-callback}

有时，你可能需要从记忆化回调中根据上一个 state 更新 state。

此处 `handleAddTodo` 函数将 `todos` 指定为依赖项，因为它由此计算下一个 todos：

```js {6,7}
function TodoList() {
  const [todos, setTodos] = useState([]);

  const handleAddTodo = useCallback((text) => {
    const newTodo = { id: nextId++, text };
    setTodos([...todos, newTodo]);
  }, [todos]);
  // ...
```

通常希望记忆化函数的依赖项尽可能少。当仅为了计算下一个 state 而读取某个 state 时，可以改为传入[更新函数](/zh-doc-react/reference/react/useState/#updating-state-based-on-the-previous-state)，从而移除该依赖项：

```js {6,7}
function TodoList() {
  const [todos, setTodos] = useState([]);

  const handleAddTodo = useCallback((text) => {
    const newTodo = { id: nextId++, text };
    setTodos(todos => [...todos, newTodo]);
  }, []); // ✅ No need for the todos dependency
  // ...
```

在这里，你不再把 `todos` 作为依赖项并在函数内读取它，而是向 React 传递关于*如何*更新 state 的指令（`todos => [...todos, newTodo]`）。[了解有关更新函数的更多信息。](/zh-doc-react/reference/react/useState/#updating-state-based-on-the-previous-state)

### 避免 Effect 过于频繁地触发 {#preventing-an-effect-from-firing-too-often}

有时，你可能希望从 [Effect](/zh-doc-react/learn/synchronizing-with-effects/) 内部调用一个函数：

```js {4-9,12}
function ChatRoom({ roomId }) {
  const [message, setMessage] = useState('');

  function createOptions() {
    return {
      serverUrl: 'https://localhost:1234',
      roomId: roomId
    };
  }

  useEffect(() => {
    const options = createOptions();
    const connection = createConnection(options);
    connection.connect();
    // ...
```

这产生了一个问题。[必须将每个响应式值声明为 Effect 的依赖项。](/zh-doc-react/learn/lifecycle-of-reactive-effects/#react-verifies-that-you-specified-every-reactive-value-as-a-dependency) 然而，如果将 `createOptions` 声明为依赖项，就会导致 Effect 不断重新连接聊天室：

```js {6}
  useEffect(() => {
    const options = createOptions();
    const connection = createConnection(options);
    connection.connect();
    return () => connection.disconnect();
  }, [createOptions]); // 🔴 Problem: This dependency changes on every render
  // ...
```

要解决这个问题，可以用 `useCallback` 包装从 Effect 中调用的函数：

```js {4-9,16}
function ChatRoom({ roomId }) {
  const [message, setMessage] = useState('');

  const createOptions = useCallback(() => {
    return {
      serverUrl: 'https://localhost:1234',
      roomId: roomId
    };
  }, [roomId]); // ✅ Only changes when roomId changes

  useEffect(() => {
    const options = createOptions();
    const connection = createConnection(options);
    connection.connect();
    return () => connection.disconnect();
  }, [createOptions]); // ✅ Only changes when createOptions changes
  // ...
```

这样可以确保当 `roomId` 相同时，`createOptions` 函数在重新渲染之间也是相同的。**不过，更好的做法是消除对此函数依赖项的需求。** 将函数移到 Effect *内部*：

```js {5-10,16}
function ChatRoom({ roomId }) {
  const [message, setMessage] = useState('');

  useEffect(() => {
    function createOptions() { // ✅ No need for useCallback or function dependencies!
      return {
        serverUrl: 'https://localhost:1234',
        roomId: roomId
      };
    }

    const options = createOptions();
    const connection = createConnection(options);
    connection.connect();
    return () => connection.disconnect();
  }, [roomId]); // ✅ Only changes when roomId changes
  // ...
```

现在代码更简单，也不需要 `useCallback` 了。[了解有关移除 Effect 依赖项的更多信息。](/zh-doc-react/learn/removing-effect-dependencies/#move-dynamic-objects-and-functions-inside-your-effect)

### 优化自定义 Hook {#optimizing-a-custom-hook}

如果你正在编写[自定义 Hook](/zh-doc-react/learn/reusing-logic-with-custom-hooks/)，建议将它返回的任何函数都用 `useCallback` 包装：

```js {4-6,8-10}
function useRouter() {
  const { dispatch } = useContext(RouterStateContext);

  const navigate = useCallback((url) => {
    dispatch({ type: 'navigate', url });
  }, [dispatch]);

  const goBack = useCallback(() => {
    dispatch({ type: 'back' });
  }, [dispatch]);

  return {
    navigate,
    goBack,
  };
}
```

这样可确保 Hook 的使用者在需要时能够优化自己的代码。

## 故障排查 {#troubleshooting}

### 每次组件渲染时，`useCallback` 都会返回不同的函数 {#every-time-my-component-renders-usecallback-returns-a-different-function}

请确保已将依赖项数组指定为第二个参数！

如果忘记依赖项数组，`useCallback` 每次都会返回一个新函数：

```js {7}
function ProductPage({ productId, referrer }) {
  const handleSubmit = useCallback((orderDetails) => {
    post('/product/' + productId + '/buy', {
      referrer,
      orderDetails,
    });
  }); // 🔴 Returns a new function every time: no dependency array
  // ...
```

以下是将依赖项数组作为第二个参数传递的修正版：

```js {7}
function ProductPage({ productId, referrer }) {
  const handleSubmit = useCallback((orderDetails) => {
    post('/product/' + productId + '/buy', {
      referrer,
      orderDetails,
    });
  }, [productId, referrer]); // ✅ Does not return a new function unnecessarily
  // ...
```

如果这没有帮助，那么问题在于至少有一个依赖项与上一次渲染时不同。可以通过手动将依赖项记录到控制台来调试这个问题：

```js {5}
  const handleSubmit = useCallback((orderDetails) => {
    // ..
  }, [productId, referrer]);

  console.log([productId, referrer]);
```

然后可以在控制台中右键单击来自不同重新渲染的数组，对两者分别选择“Store as a global variable”。假设第一个被保存为 `temp1`，第二个被保存为 `temp2`，接着可以使用浏览器控制台，检查两个数组中各个依赖项是否相同：

```js
Object.is(temp1[0], temp2[0]); // Is the first dependency the same between the arrays?
Object.is(temp1[1], temp2[1]); // Is the second dependency the same between the arrays?
Object.is(temp1[2], temp2[2]); // ... and so on for every dependency ...
```

找到哪个依赖项破坏了记忆化后，要么想办法移除它，要么[也对它进行记忆化](/zh-doc-react/reference/react/useMemo/#memoizing-a-dependency-of-another-hook)。

### 我需要在循环中为每个列表项调用 `useCallback`，但不允许这样做 {#i-need-to-call-usememo-for-each-list-item-in-a-loop-but-its-not-allowed}

假设 `Chart` 组件使用 [`memo`](/zh-doc-react/reference/react/memo/) 包装。你希望当 `ReportList` 组件重新渲染时，跳过列表中的每个 `Chart` 的重新渲染。但是不能在循环中调用 `useCallback`：

```js {expectedErrors: {'react-compiler': [6]}} {5-14}
function ReportList({ items }) {
  return (
    <article>
      {items.map(item => {
        // 🔴 You can't call useCallback in a loop like this:
        const handleClick = useCallback(() => {
          sendReport(item)
        }, [item]);

        return (
          <figure key={item.id}>
            <Chart onClick={handleClick} />
          </figure>
        );
      })}
    </article>
  );
}
```

应该提取一个单独条目的组件，并将 `useCallback` 放在其中：

```js {5,12-21}
function ReportList({ items }) {
  return (
    <article>
      {items.map(item =>
        <Report key={item.id} item={item} />
      )}
    </article>
  );
}

function Report({ item }) {
  // ✅ Call useCallback at the top level:
  const handleClick = useCallback(() => {
    sendReport(item)
  }, [item]);

  return (
    <figure>
      <Chart onClick={handleClick} />
    </figure>
  );
}
```


或者，可以移除最后一个代码片段中的 `useCallback`，改为用 [`memo`](/zh-doc-react/reference/react/memo/) 包装 `Report` 本身。如果 `item` prop 没有变化，`Report` 将跳过重新渲染，因此 `Chart` 也会跳过重新渲染：

```js {5,6-8,15}
function ReportList({ items }) {
  // ...
}

const Report = memo(function Report({ item }) {
  function handleClick() {
    sendReport(item);
  }

  return (
    <figure>
      <Chart onClick={handleClick} />
    </figure>
  );
});
```
