---
title: "条件渲染"
slug: "learn/conditional-rendering"
original: "https://react.dev/learn/conditional-rendering"
sourceHash: "a270b203108e66a5d89784d6779eb62815a60e60e765de55276f22ab4d70e90b"
---

组件经常需要根据不同条件展示不同内容。在 React 中，可以使用 `if` 语句、`&&` 运算符和 `? :` 运算符等 JavaScript 语法来实现 JSX 的条件渲染。

:::tip[你将学到]

- 如何根据条件返回不同的 JSX
- 如何根据条件包含或排除一部分 JSX
- React 代码库中常见的条件语法简写

:::

## 根据条件返回 JSX {#conditionally-returning-jsx}

假设有一个 `PackingList` 组件渲染多个 `Item` 组件，每项都可以被标记为已打包或未打包：

```js
function Item({ name, isPacked }) {
  return <li className="item">{name}</li>;
}

export default function PackingList() {
  return (
    <section>
      <h1>Sally Ride's Packing List</h1>
      <ul>
        <Item
          isPacked={true}
          name="Space suit"
        />
        <Item
          isPacked={true}
          name="Helmet with a golden leaf"
        />
        <Item
          isPacked={false}
          name="Photo of Tam"
        />
      </ul>
    </section>
  );
}
```

:::info[交互示例]
[在 React 官方文档运行或编辑此示例 ↗](https://react.dev/learn/conditional-rendering#conditionally-returning-jsx)
:::

注意，有些 `Item` 组件的 `isPacked` prop 被设为了 `true`，而不是 `false`。当 `isPacked={true}` 时，你希望给已打包的物品添加一个勾选标记（✅）。

可以按如下方式用 [`if`/`else` 语句](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/if...else)实现：

```js
if (isPacked) {
  return <li className="item">{name} ✅</li>;
}
return <li className="item">{name}</li>;
```

当 `isPacked` prop 为 `true` 时，这段代码**返回不同的 JSX 树**。有了这个改动，部分物品列表项末尾就出现了勾选标记：

```js
function Item({ name, isPacked }) {
  if (isPacked) {
    return <li className="item">{name} ✅</li>;
  }
  return <li className="item">{name}</li>;
}

export default function PackingList() {
  return (
    <section>
      <h1>Sally Ride's Packing List</h1>
      <ul>
        <Item
          isPacked={true}
          name="Space suit"
        />
        <Item
          isPacked={true}
          name="Helmet with a golden leaf"
        />
        <Item
          isPacked={false}
          name="Photo of Tam"
        />
      </ul>
    </section>
  );
}
```

:::info[交互示例]
[在 React 官方文档运行或编辑此示例 ↗](https://react.dev/learn/conditional-rendering#conditionally-returning-jsx)
:::

试着在原文示例中修改任意一种情况的返回值，并观察结果的变化！

注意，你正在使用 JavaScript 的 `if` 和 `return` 语句构建分支逻辑。在 React 中，控制流（例如条件）由 JavaScript 处理。

### 根据条件返回 `null` 以不渲染任何内容 {#conditionally-returning-nothing-with-null}

某些情况下，你可能不希望渲染任何内容。例如，不想展示已打包的物品。一个组件必须返回某个值，此时可以返回 `null`：

```js
if (isPacked) {
  return null;
}
return <li className="item">{name}</li>;
```

如果 `isPacked` 为 true，组件返回 `null`，即没有内容。否则，组件会返回需要渲染的 JSX。

```js
function Item({ name, isPacked }) {
  if (isPacked) {
    return null;
  }
  return <li className="item">{name}</li>;
}

export default function PackingList() {
  return (
    <section>
      <h1>Sally Ride's Packing List</h1>
      <ul>
        <Item
          isPacked={true}
          name="Space suit"
        />
        <Item
          isPacked={true}
          name="Helmet with a golden leaf"
        />
        <Item
          isPacked={false}
          name="Photo of Tam"
        />
      </ul>
    </section>
  );
}
```

:::info[交互示例]
[在 React 官方文档运行或编辑此示例 ↗](https://react.dev/learn/conditional-rendering#conditionally-returning-nothing-with-null)
:::

实践中，组件直接返回 `null` 并不常见，因为这可能让试图渲染它的开发者感到意外。通常，你会在父组件的 JSX 中根据条件包含或排除该组件。接下来就是具体做法！

## 根据条件包含 JSX {#conditionally-including-jsx}

在上一个例子中，你控制了组件将返回哪棵 JSX 树（甚至可能一棵都不返回！）。你也许已经注意到，渲染输出中存在一些重复内容：

```js
<li className="item">{name} ✅</li>
```

和下面的代码很相似：

```js
<li className="item">{name}</li>
```

两个条件分支都返回 `<li className="item">...</li>`：

```js
if (isPacked) {
  return <li className="item">{name} ✅</li>;
}
return <li className="item">{name}</li>;
```

虽然这种重复无害，却可能让代码更难维护。假设想改变 `className`，就得修改代码中的两个地方！这种情况下，可以根据条件包含一小部分 JSX，让代码更加符合 [DRY（不要重复自己）原则](https://en.wikipedia.org/wiki/Don%27t_repeat_yourself)。

### 条件（三元）运算符（`? :`） {#conditional-ternary-operator--}

JavaScript 提供了一种紧凑的条件表达式语法：[条件运算符](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Conditional_Operator)，也称「三元运算符」。

不用这样写：

```js
if (isPacked) {
  return <li className="item">{name} ✅</li>;
}
return <li className="item">{name}</li>;
```

可以改为：

```js
return (
  <li className="item">
    {isPacked ? name + ' ✅' : name}
  </li>
);
```

可以将它理解为：「如果 `isPacked` 为 true，那么（`?`）渲染 `name + ' ✅'`，否则（`:`）渲染 `name`」。

#### 这两个例子完全等价吗？ {#are-these-two-examples-fully-equivalent}

如果你有面向对象编程背景，可能会认为上面两个例子存在细微差异，因为其中一个可能创建两个不同的 `<li>`「实例」。然而 JSX 元素不是「实例」：它们没有内部状态，也不是真实 DOM 节点。它们只是轻量的描述，就像蓝图一样。因此，两种写法实际上*完全等价*。[保留与重置状态](/zh-doc-react/learn/preserving-and-resetting-state/)一节会详细介绍底层原理。

现在，假设你想使用另一个 HTML 标签包裹已完成事项的文本，例如用 `<del>` 添加删除线。可以添加更多换行和圆括号，使每种情况都更容易嵌套更多 JSX：

```js
function Item({ name, isPacked }) {
  return (
    <li className="item">
      {isPacked ? (
        <del>
          {name + ' ✅'}
        </del>
      ) : (
        name
      )}
    </li>
  );
}

export default function PackingList() {
  return (
    <section>
      <h1>Sally Ride's Packing List</h1>
      <ul>
        <Item
          isPacked={true}
          name="Space suit"
        />
        <Item
          isPacked={true}
          name="Helmet with a golden leaf"
        />
        <Item
          isPacked={false}
          name="Photo of Tam"
        />
      </ul>
    </section>
  );
}
```

:::info[交互示例]
[在 React 官方文档运行或编辑此示例 ↗](https://react.dev/learn/conditional-rendering#conditional-ternary-operator--)
:::

这种风格适合简单条件，但要适度使用。如果组件包含过多嵌套的条件标记而变得难以阅读，可以考虑提取子组件来整理代码。在 React 中，标记就是代码的一部分，因此可以借助变量、函数等工具整理复杂表达式。

### 逻辑与运算符（`&&`） {#logical-and-operator-}

另一种常见简写是 [JavaScript 的逻辑与（`&&`）运算符](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Logical_AND#:~:text=The%20logical%20AND%20(%20%26%26%20)%20operator,it%20returns%20a%20Boolean%20value.)。在 React 组件中，当你希望条件为真时渲染一部分 JSX，**否则不渲染任何内容**，常常会用到它。使用 `&&` 就可以在 `isPacked` 为 `true` 时才渲染勾选标记：

```js
return (
  <li className="item">
    {name} {isPacked && '✅'}
  </li>
);
```

可以将它理解为：「如果 `isPacked` 为真，那么（`&&`）渲染勾选标记，否则什么也不渲染。」

来看看实际效果：

```js
function Item({ name, isPacked }) {
  return (
    <li className="item">
      {name} {isPacked && '✅'}
    </li>
  );
}

export default function PackingList() {
  return (
    <section>
      <h1>Sally Ride's Packing List</h1>
      <ul>
        <Item
          isPacked={true}
          name="Space suit"
        />
        <Item
          isPacked={true}
          name="Helmet with a golden leaf"
        />
        <Item
          isPacked={false}
          name="Photo of Tam"
        />
      </ul>
    </section>
  );
}
```

:::info[交互示例]
[在 React 官方文档运行或编辑此示例 ↗](https://react.dev/learn/conditional-rendering#logical-and-operator-)
:::

当左侧（这里是条件）为 `true` 时，[JavaScript 的 && 表达式](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Logical_AND)返回右侧的值（本例为勾选标记）。但如果条件为 `false`，整个表达式都会变成 `false`。React 将 `false` 视为 JSX 树中的「空位」，就像 `null` 或 `undefined` 一样，不会在该位置渲染任何内容。

:::warning[注意]

**不要在 `&&` 的左侧放数字。**

为了判断条件，JavaScript 会自动将左侧转换为布尔值。可如果左侧是 `0`，整个表达式的值也会是 `0`，React 会正常渲染这个 `0`，而不是渲染空内容。

例如，常见错误是写出 `messageCount && <p>New messages</p>` 这种代码。你很容易以为 `messageCount` 为 `0` 时不会渲染任何内容，但实际上会渲染 `0` 本身！

修复方式是让左侧成为布尔值：`messageCount > 0 && <p>New messages</p>`。

:::

### 根据条件向变量赋予 JSX {#conditionally-assigning-jsx-to-a-variable}

当简写语法妨碍你写出直白的代码时，可以尝试使用 `if` 语句和变量。用 [`let`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/let) 声明的变量可以重新赋值，因此先为变量提供默认展示内容——物品名称：

```js
let itemContent = name;
```

使用 `if` 语句，当 `isPacked` 为 `true` 时，将一个 JSX 表达式重新赋给 `itemContent`：

```js
if (isPacked) {
  itemContent = name + " ✅";
}
```

[借助大括号可以打开「通往 JavaScript 的窗户」](/zh-doc-react/learn/javascript-in-jsx-with-curly-braces/#using-curly-braces-a-window-into-the-javascript-world)。在返回的 JSX 树中，通过大括号嵌入变量，就能将之前计算好的表达式嵌套在 JSX 内：

```js
<li className="item">
  {itemContent}
</li>
```

这种风格最为冗长，但也最灵活。来看看实际效果：

```js
function Item({ name, isPacked }) {
  let itemContent = name;
  if (isPacked) {
    itemContent = name + " ✅";
  }
  return (
    <li className="item">
      {itemContent}
    </li>
  );
}

export default function PackingList() {
  return (
    <section>
      <h1>Sally Ride's Packing List</h1>
      <ul>
        <Item
          isPacked={true}
          name="Space suit"
        />
        <Item
          isPacked={true}
          name="Helmet with a golden leaf"
        />
        <Item
          isPacked={false}
          name="Photo of Tam"
        />
      </ul>
    </section>
  );
}
```

:::info[交互示例]
[在 React 官方文档运行或编辑此示例 ↗](https://react.dev/learn/conditional-rendering#conditionally-assigning-jsx-to-a-variable)
:::

同前面的例子一样，这种方式不仅适用于文本，也适用于任意 JSX：

```js
function Item({ name, isPacked }) {
  let itemContent = name;
  if (isPacked) {
    itemContent = (
      <del>
        {name + " ✅"}
      </del>
    );
  }
  return (
    <li className="item">
      {itemContent}
    </li>
  );
}

export default function PackingList() {
  return (
    <section>
      <h1>Sally Ride's Packing List</h1>
      <ul>
        <Item
          isPacked={true}
          name="Space suit"
        />
        <Item
          isPacked={true}
          name="Helmet with a golden leaf"
        />
        <Item
          isPacked={false}
          name="Photo of Tam"
        />
      </ul>
    </section>
  );
}
```

:::info[交互示例]
[在 React 官方文档运行或编辑此示例 ↗](https://react.dev/learn/conditional-rendering#conditionally-assigning-jsx-to-a-variable)
:::

如果你不熟悉 JavaScript，起初可能会被这些丰富的风格弄得不知所措。不过，学习它们将帮助你阅读和编写所有 JavaScript 代码，而不仅是 React 组件！先选择自己喜欢的方式开始，如果忘记了其他写法的工作原理，可以再回来查阅本节。

:::tip[小结]

- 在 React 中，你可以使用 JavaScript 控制分支逻辑。
- 可以借助 `if` 语句根据条件返回 JSX 表达式。
- 可以根据条件将 JSX 存入变量，再通过大括号将其嵌入其他 JSX。
- 在 JSX 中，`{cond ? <A /> : <B />}` 表示「如果 `cond` 为真，渲染 `<A />`，否则渲染 `<B />`」。
- 在 JSX 中，`{cond && <A />}` 表示「如果 `cond` 为真，渲染 `<A />`，否则什么也不渲染」。
- 这些简写十分常见，但如果你更偏爱普通的 `if`，完全可以不使用它们。

:::

## 动手练习

#### 使用 `? :` 为未完成物品显示图标 {#show-an-icon-for-incomplete-items-with--}

使用条件运算符（`cond ? a : b`），在 `isPacked` 不为 `true` 时渲染一个 ❌。

```js
function Item({ name, isPacked }) {
  return (
    <li className="item">
      {name} {isPacked && '✅'}
    </li>
  );
}

export default function PackingList() {
  return (
    <section>
      <h1>Sally Ride's Packing List</h1>
      <ul>
        <Item
          isPacked={true}
          name="Space suit"
        />
        <Item
          isPacked={true}
          name="Helmet with a golden leaf"
        />
        <Item
          isPacked={false}
          name="Photo of Tam"
        />
      </ul>
    </section>
  );
}
```

:::info[交互示例]
[在 React 官方文档运行或编辑此示例 ↗](https://react.dev/learn/conditional-rendering#show-an-icon-for-incomplete-items-with--)
:::

::::details[解答]

```js
function Item({ name, isPacked }) {
  return (
    <li className="item">
      {name} {isPacked ? '✅' : '❌'}
    </li>
  );
}

export default function PackingList() {
  return (
    <section>
      <h1>Sally Ride's Packing List</h1>
      <ul>
        <Item
          isPacked={true}
          name="Space suit"
        />
        <Item
          isPacked={true}
          name="Helmet with a golden leaf"
        />
        <Item
          isPacked={false}
          name="Photo of Tam"
        />
      </ul>
    </section>
  );
}
```

:::info[交互示例]
[在 React 官方文档运行或编辑此示例 ↗](https://react.dev/learn/conditional-rendering#show-an-icon-for-incomplete-items-with--)
:::

::::

#### 使用 `&&` 展示物品的重要性 {#show-the-item-importance-with-}

在这个例子中，每个 `Item` 都会接收一个数字类型的 `importance` prop。使用 `&&` 运算符，只有当物品重要性不为零时才以斜体渲染「_(Importance: X)_」。最终物品列表应该如下：

- Space suit _(Importance: 9)_
- Helmet with a golden leaf
- Photo of Tam _(Importance: 6)_

记得在两个标签之间添加空格！

```js
function Item({ name, importance }) {
  return (
    <li className="item">
      {name}
    </li>
  );
}

export default function PackingList() {
  return (
    <section>
      <h1>Sally Ride's Packing List</h1>
      <ul>
        <Item
          importance={9}
          name="Space suit"
        />
        <Item
          importance={0}
          name="Helmet with a golden leaf"
        />
        <Item
          importance={6}
          name="Photo of Tam"
        />
      </ul>
    </section>
  );
}
```

:::info[交互示例]
[在 React 官方文档运行或编辑此示例 ↗](https://react.dev/learn/conditional-rendering#show-the-item-importance-with-)
:::

::::details[解答]

这样就能实现：

```js
function Item({ name, importance }) {
  return (
    <li className="item">
      {name}
      {importance > 0 && ' '}
      {importance > 0 &&
        <i>(Importance: {importance})</i>
      }
    </li>
  );
}

export default function PackingList() {
  return (
    <section>
      <h1>Sally Ride's Packing List</h1>
      <ul>
        <Item
          importance={9}
          name="Space suit"
        />
        <Item
          importance={0}
          name="Helmet with a golden leaf"
        />
        <Item
          importance={6}
          name="Photo of Tam"
        />
      </ul>
    </section>
  );
}
```

:::info[交互示例]
[在 React 官方文档运行或编辑此示例 ↗](https://react.dev/learn/conditional-rendering#show-the-item-importance-with-)
:::

注意一定要写成 `importance > 0 && ...`，而不是 `importance && ...`。这样当 `importance` 为 `0` 时，`0` 就不会被渲染出来！

该解答使用两个独立的条件，在物品名称与重要性标签之间插入空格。另一种做法是使用开头带有空格的 Fragment：`importance > 0 && <> <i>...</i></>`，或者直接在 `<i>` 标签内部开头添加一个空格：`importance > 0 && <i> ...</i>`。

::::

#### 将一系列 `? :` 重构为 `if` 和变量 {#refactor-a-series-of---to-if-and-variables}

这个 `Drink` 组件使用一系列 `? :` 条件，根据 `name` prop 为 `"tea"` 或 `"coffee"` 显示不同信息。问题在于每种饮品的信息被分散在多个条件中。请重构这段代码，使用单个 `if` 语句，而不是三个 `? :` 条件。

```js
function Drink({ name }) {
  return (
    <section>
      <h1>{name}</h1>
      <dl>
        <dt>Part of plant</dt>
        <dd>{name === 'tea' ? 'leaf' : 'bean'}</dd>
        <dt>Caffeine content</dt>
        <dd>{name === 'tea' ? '15–70 mg/cup' : '80–185 mg/cup'}</dd>
        <dt>Age</dt>
        <dd>{name === 'tea' ? '4,000+ years' : '1,000+ years'}</dd>
      </dl>
    </section>
  );
}

export default function DrinkList() {
  return (
    <div>
      <Drink name="tea" />
      <Drink name="coffee" />
    </div>
  );
}
```

:::info[交互示例]
[在 React 官方文档运行或编辑此示例 ↗](https://react.dev/learn/conditional-rendering#refactor-a-series-of---to-if-and-variables)
:::

将代码重构为 `if` 后，你还有其他进一步简化代码的思路吗？

::::details[解答]

有多种做法，下面是一种起点：

```js
function Drink({ name }) {
  let part, caffeine, age;
  if (name === 'tea') {
    part = 'leaf';
    caffeine = '15–70 mg/cup';
    age = '4,000+ years';
  } else if (name === 'coffee') {
    part = 'bean';
    caffeine = '80–185 mg/cup';
    age = '1,000+ years';
  }
  return (
    <section>
      <h1>{name}</h1>
      <dl>
        <dt>Part of plant</dt>
        <dd>{part}</dd>
        <dt>Caffeine content</dt>
        <dd>{caffeine}</dd>
        <dt>Age</dt>
        <dd>{age}</dd>
      </dl>
    </section>
  );
}

export default function DrinkList() {
  return (
    <div>
      <Drink name="tea" />
      <Drink name="coffee" />
    </div>
  );
}
```

:::info[交互示例]
[在 React 官方文档运行或编辑此示例 ↗](https://react.dev/learn/conditional-rendering#refactor-a-series-of---to-if-and-variables)
:::

每种饮品的信息被集中到一起，而不是分散在多个条件中，因此未来添加更多饮品也更方便。

另一种解答是将信息移到对象中，从而完全去掉条件：

```js
const drinks = {
  tea: {
    part: 'leaf',
    caffeine: '15–70 mg/cup',
    age: '4,000+ years'
  },
  coffee: {
    part: 'bean',
    caffeine: '80–185 mg/cup',
    age: '1,000+ years'
  }
};

function Drink({ name }) {
  const info = drinks[name];
  return (
    <section>
      <h1>{name}</h1>
      <dl>
        <dt>Part of plant</dt>
        <dd>{info.part}</dd>
        <dt>Caffeine content</dt>
        <dd>{info.caffeine}</dd>
        <dt>Age</dt>
        <dd>{info.age}</dd>
      </dl>
    </section>
  );
}

export default function DrinkList() {
  return (
    <div>
      <Drink name="tea" />
      <Drink name="coffee" />
    </div>
  );
}
```

:::info[交互示例]
[在 React 官方文档运行或编辑此示例 ↗](https://react.dev/learn/conditional-rendering#refactor-a-series-of---to-if-and-variables)
:::

::::
