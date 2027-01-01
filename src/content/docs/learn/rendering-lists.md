---
title: "渲染列表"
slug: "learn/rendering-lists"
original: "https://react.dev/learn/rendering-lists"
sourceHash: "efd1740b90e1a9ad427f4e38c9ca747691174d5d48e9e4b5988a10fa3b3f9480"
---

你经常会需要根据一组数据显示多个相似的组件。可以使用 [JavaScript 数组方法](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/Array#)来处理数据数组。在本节中，你将结合 React 与 [`filter()`](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/Array/filter) 和 [`map()`](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/Array/map)，筛选数据数组并将其转换为一组组件。

:::tip[你将学到]

- 如何使用 JavaScript 的 `map()` 根据数组渲染组件
- 如何使用 JavaScript 的 `filter()` 仅渲染指定的组件
- 何时以及为什么使用 React 的 key

:::

## 根据数组渲染数据 {#rendering-data-from-arrays}

假设你有下面这样的内容列表。

```js
<ul>
  <li>Creola Katherine Johnson: mathematician</li>
  <li>Mario José Molina-Pasquel Henríquez: chemist</li>
  <li>Mohammad Abdus Salam: physicist</li>
  <li>Percy Lavon Julian: chemist</li>
  <li>Subrahmanyan Chandrasekhar: astrophysicist</li>
</ul>
```

这些列表项之间的唯一区别在于内容，即它们各自的数据。构建界面时，你经常会需要使用不同数据展示同一种组件的多个实例，例如评论列表或个人资料图片画廊。在这些情况下，可以将数据存放在 JavaScript 对象和数组中，再使用 [`map()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/map)、[`filter()`](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/Array/filter) 等方法将数据渲染为组件列表。

下面是一个根据数组生成列表项的简短示例：

1. 将数据**移动**到数组中：

```js
const people = [
  'Creola Katherine Johnson: mathematician',
  'Mario José Molina-Pasquel Henríquez: chemist',
  'Mohammad Abdus Salam: physicist',
  'Percy Lavon Julian: chemist',
  'Subrahmanyan Chandrasekhar: astrophysicist'
];
```

2. 将 `people` 中的成员**映射**成一个 JSX 节点的新数组 `listItems`：

```js
const listItems = people.map(person => <li>{person}</li>);
```

3. 从组件中**返回**由 `<ul>` 包裹的 `listItems`：

```js
return <ul>{listItems}</ul>;
```

下面是结果：

```js
const people = [
  'Creola Katherine Johnson: mathematician',
  'Mario José Molina-Pasquel Henríquez: chemist',
  'Mohammad Abdus Salam: physicist',
  'Percy Lavon Julian: chemist',
  'Subrahmanyan Chandrasekhar: astrophysicist'
];

export default function List() {
  const listItems = people.map(person =>
    <li>{person}</li>
  );
  return <ul>{listItems}</ul>;
}
```

```css
li { margin-bottom: 10px; }
```

:::info[交互示例]
[在 React 官方文档运行或编辑此示例 ↗](https://react.dev/learn/rendering-lists#rendering-data-from-arrays)
:::

注意，原文的沙盒会在控制台输出一个错误：

:::danger[控制台]

Warning: Each child in a list should have a unique "key" prop.（警告：列表中的每个子节点都应该有唯一的 "key" prop。）

:::

稍后你将在本节学到如何修复这个错误。在此之前，先给数据添加一些结构。

## 筛选数组项 {#filtering-arrays-of-items}

可以进一步组织这些数据。

```js
const people = [{
  id: 0,
  name: 'Creola Katherine Johnson',
  profession: 'mathematician',
}, {
  id: 1,
  name: 'Mario José Molina-Pasquel Henríquez',
  profession: 'chemist',
}, {
  id: 2,
  name: 'Mohammad Abdus Salam',
  profession: 'physicist',
}, {
  id: 3,
  name: 'Percy Lavon Julian',
  profession: 'chemist',
}, {
  id: 4,
  name: 'Subrahmanyan Chandrasekhar',
  profession: 'astrophysicist',
}];
```

假设只想展示职业为 `'chemist'`（化学家）的人。可以使用 JavaScript 的 `filter()` 方法来只返回这些人。这个方法接收一个数组，将其中的元素逐个传给「测试」函数（返回 `true` 或 `false` 的函数），然后返回一个只包含通过测试（返回 `true`）的元素的新数组。

你只需要 `profession` 为 `'chemist'` 的项，因此这个「测试」函数应形如 `(person) => person.profession === 'chemist'`。下面来组合这些步骤：

1. 通过对 `people` 调用 `filter()`，使用 `person.profession === 'chemist'` 作为筛选条件，**创建**仅包含化学家的新数组 `chemists`：

```js
const chemists = people.filter(person =>
  person.profession === 'chemist'
);
```

2. 现在对 `chemists` 进行**映射**：

```js {1,13}
const listItems = chemists.map(person =>
  <li>
     <img
       src={getImageUrl(person)}
       alt={person.name}
     />
     <p>
       <b>{person.name}:</b>
       {' ' + person.profession + ' '}
       known for {person.accomplishment}
     </p>
  </li>
);
```

3. 最后，从组件中**返回** `listItems`：

```js
return <ul>{listItems}</ul>;
```

```js src/App.js
import { people } from './data.js';
import { getImageUrl } from './utils.js';

export default function List() {
  const chemists = people.filter(person =>
    person.profession === 'chemist'
  );
  const listItems = chemists.map(person =>
    <li>
      <img
        src={getImageUrl(person)}
        alt={person.name}
      />
      <p>
        <b>{person.name}:</b>
        {' ' + person.profession + ' '}
        known for {person.accomplishment}
      </p>
    </li>
  );
  return <ul>{listItems}</ul>;
}
```

```js src/data.js
export const people = [{
  id: 0,
  name: 'Creola Katherine Johnson',
  profession: 'mathematician',
  accomplishment: 'spaceflight calculations',
  imageId: 'MK3eW3A'
}, {
  id: 1,
  name: 'Mario José Molina-Pasquel Henríquez',
  profession: 'chemist',
  accomplishment: 'discovery of Arctic ozone hole',
  imageId: 'mynHUSa'
}, {
  id: 2,
  name: 'Mohammad Abdus Salam',
  profession: 'physicist',
  accomplishment: 'electromagnetism theory',
  imageId: 'bE7W1ji'
}, {
  id: 3,
  name: 'Percy Lavon Julian',
  profession: 'chemist',
  accomplishment: 'pioneering cortisone drugs, steroids and birth control pills',
  imageId: 'IOjWm71'
}, {
  id: 4,
  name: 'Subrahmanyan Chandrasekhar',
  profession: 'astrophysicist',
  accomplishment: 'white dwarf star mass calculations',
  imageId: 'lrWQx8l'
}];
```

```js src/utils.js
export function getImageUrl(person) {
  return (
    'https://react.dev/images/docs/scientists/' +
    person.imageId +
    's.jpg'
  );
}
```

```css
ul { list-style-type: none; padding: 0px 10px; }
li {
  margin-bottom: 10px;
  display: grid;
  grid-template-columns: auto 1fr;
  gap: 20px;
  align-items: center;
}
img { width: 100px; height: 100px; border-radius: 50%; }
```

:::info[交互示例]
[在 React 官方文档运行或编辑此示例 ↗](https://react.dev/learn/rendering-lists#filtering-arrays-of-items)
:::

:::warning[注意]

箭头函数会隐式返回紧跟在 `=>` 后面的表达式，所以不需要写 `return` 语句：

```js
const listItems = chemists.map(person =>
  <li>...</li> // Implicit return!
);
```

但如果在 `=>` 后面跟着一个左大括号 `{`，**就必须显式编写 `return`！**

```js
const listItems = chemists.map(person => { // Curly brace
  return <li>...</li>;
});
```

包含 `=> {` 的箭头函数称为使用[块函数体](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Functions/Arrow_functions#function_body)。它允许编写多行代码，但*必须*自己编写 `return` 语句。如果忘记写，就不会有返回值！

:::

## 通过 `key` 让列表项保持正确顺序 {#keeping-list-items-in-order-with-key}

注意，上面所有的沙盒都会在控制台显示错误：

:::danger[控制台]

Warning: Each child in a list should have a unique "key" prop.（警告：列表中的每个子节点都应该有唯一的 "key" prop。）

:::

你需要给数组中的每个元素设置一个 `key`，即能在这个数组中唯一标识该元素的字符串或数字：

```js
<li key={person.id}>...</li>
```

:::info[提示]

直接位于 `map()` 调用中的 JSX 元素都需要 key！

:::

Key 会告诉 React 每个组件对应哪个数组项，方便它日后将两者匹配起来。如果数组项会移动（例如排序时）、被插入或删除，这就十分重要。选择合适的 `key`，可以帮助 React 推断具体发生了什么，进而正确更新 DOM 树。

不应即时生成 key，而应该将它们包含在数据中：

```js src/App.js
import { people } from './data.js';
import { getImageUrl } from './utils.js';

export default function List() {
  const listItems = people.map(person =>
    <li key={person.id}>
      <img
        src={getImageUrl(person)}
        alt={person.name}
      />
      <p>
        <b>{person.name}</b>
          {' ' + person.profession + ' '}
          known for {person.accomplishment}
      </p>
    </li>
  );
  return <ul>{listItems}</ul>;
}
```

```js src/data.js active
export const people = [{
  id: 0, // Used in JSX as a key
  name: 'Creola Katherine Johnson',
  profession: 'mathematician',
  accomplishment: 'spaceflight calculations',
  imageId: 'MK3eW3A'
}, {
  id: 1, // Used in JSX as a key
  name: 'Mario José Molina-Pasquel Henríquez',
  profession: 'chemist',
  accomplishment: 'discovery of Arctic ozone hole',
  imageId: 'mynHUSa'
}, {
  id: 2, // Used in JSX as a key
  name: 'Mohammad Abdus Salam',
  profession: 'physicist',
  accomplishment: 'electromagnetism theory',
  imageId: 'bE7W1ji'
}, {
  id: 3, // Used in JSX as a key
  name: 'Percy Lavon Julian',
  profession: 'chemist',
  accomplishment: 'pioneering cortisone drugs, steroids and birth control pills',
  imageId: 'IOjWm71'
}, {
  id: 4, // Used in JSX as a key
  name: 'Subrahmanyan Chandrasekhar',
  profession: 'astrophysicist',
  accomplishment: 'white dwarf star mass calculations',
  imageId: 'lrWQx8l'
}];
```

```js src/utils.js
export function getImageUrl(person) {
  return (
    'https://react.dev/images/docs/scientists/' +
    person.imageId +
    's.jpg'
  );
}
```

```css
ul { list-style-type: none; padding: 0px 10px; }
li {
  margin-bottom: 10px;
  display: grid;
  grid-template-columns: auto 1fr;
  gap: 20px;
  align-items: center;
}
img { width: 100px; height: 100px; border-radius: 50%; }
```

:::info[交互示例]
[在 React 官方文档运行或编辑此示例 ↗](https://react.dev/learn/rendering-lists#keeping-list-items-in-order-with-key)
:::

#### 每个列表项显示多个 DOM 节点 {#displaying-several-dom-nodes-for-each-list-item}

如果每项需要渲染的不止一个 DOM 节点，而是多个节点，该怎么办？

简写的 [`<>...</>` Fragment](/zh-doc-react/reference/react/Fragment/) 语法不允许传入 key，所以要么将它们组合到一个 `<div>` 中，要么使用略长但[更显式的 `<Fragment>` 语法](/zh-doc-react/reference/react/Fragment/#rendering-a-list-of-fragments)：

```js
import { Fragment } from 'react';

// ...

const listItems = people.map(person =>
  <Fragment key={person.id}>
    <h1>{person.name}</h1>
    <p>{person.bio}</p>
  </Fragment>
);
```

Fragment 在 DOM 中不会出现，所以这会产生一个扁平的列表，包含 `<h1>`、`<p>`、`<h1>`、`<p>`，依此类推。

### 从哪里获得 `key`？ {#where-to-get-your-key}

不同的数据来源对应不同的 key 来源：

- **数据库中的数据：** 如果数据来自数据库，可以利用天生唯一的数据库键或 ID。
- **本地生成的数据：** 如果数据在本地生成和持久化（例如笔记应用中的笔记），可以在创建条目时使用递增计数器、[`crypto.randomUUID()`](https://developer.mozilla.org/en-US/docs/Web/API/Crypto/randomUUID) 或 [`uuid`](https://www.npmjs.com/package/uuid) 这样的包。

### key 的规则 {#rules-of-keys}

- **Key 在同级元素中必须唯一。** 但在*不同*的数组中，JSX 节点可以使用相同的 key。
- **Key 不得发生变化**，否则就失去了作用！不要在渲染期间生成它们。

### React 为什么需要 key？ {#why-does-react-need-keys}

想象你的电脑桌面上的文件没有名称，只能按顺序称呼它们：第一个文件、第二个文件，依此类推。你也许能够习惯这种方式，但一旦删除一个文件，就会陷入混乱。第二个文件成了第一个文件，第三个文件成了第二个文件，以此类推。

文件夹中的文件名与数组中的 JSX key 有类似用途。它们让我们能在同级元素中唯一标识某一项。选择恰当的 key，可以提供比数组位置更多的信息。即使因为重新排序导致*位置*变化，React 也能在列表项的整个生命周期中通过 `key` 识别它。

:::warning[注意]

你可能想用某项在数组中的索引作为它的 key。实际上，若不指定 `key`，React 就会使用索引。但如果插入或删除一项，或者重新排列数组，渲染列表项的顺序会随时间变化。使用索引作为 key 往往引发细微而令人困惑的缺陷。

同样，也不要即时生成 key，例如 `key={Math.random()}`。这样会导致各次渲染之间的 key 永远无法匹配，使所有组件及其 DOM 每次都被重新创建。这不仅很慢，还会导致列表项中的用户输入丢失。正确做法是基于数据使用稳定的 ID。

注意，组件不会收到作为 prop 的 `key`。它只会被 React 自身作为提示信息使用。如果组件需要 ID，你必须单独传入一个 prop，例如 `<Profile key={id} userId={id} />`。

:::

:::tip[小结]

本节你学到了：

- 如何将数据从组件中移出，放入数组和对象等数据结构中。
- 如何用 JavaScript 的 `map()` 生成一组相似的组件。
- 如何用 JavaScript 的 `filter()` 创建筛选后的元素数组。
- 为什么要给集合中的每个组件设置 `key`，以及具体如何设置，以便即使它们的位置或数据发生变化，React 仍能跟踪每个组件。

:::

## 动手练习

#### 将列表一分为二 {#splitting-a-list-in-two}

这个示例展示所有人的列表。

修改它，使其依次展示两个独立的列表：**Chemists（化学家）**和**Everyone Else（其他所有人）**。如前面的例子一样，可以通过检查 `person.profession === 'chemist'` 判断某人是否是化学家。

```js src/App.js
import { people } from './data.js';
import { getImageUrl } from './utils.js';

export default function List() {
  const listItems = people.map(person =>
    <li key={person.id}>
      <img
        src={getImageUrl(person)}
        alt={person.name}
      />
      <p>
        <b>{person.name}:</b>
        {' ' + person.profession + ' '}
        known for {person.accomplishment}
      </p>
    </li>
  );
  return (
    <article>
      <h1>Scientists</h1>
      <ul>{listItems}</ul>
    </article>
  );
}
```

```js src/data.js
export const people = [{
  id: 0,
  name: 'Creola Katherine Johnson',
  profession: 'mathematician',
  accomplishment: 'spaceflight calculations',
  imageId: 'MK3eW3A'
}, {
  id: 1,
  name: 'Mario José Molina-Pasquel Henríquez',
  profession: 'chemist',
  accomplishment: 'discovery of Arctic ozone hole',
  imageId: 'mynHUSa'
}, {
  id: 2,
  name: 'Mohammad Abdus Salam',
  profession: 'physicist',
  accomplishment: 'electromagnetism theory',
  imageId: 'bE7W1ji'
}, {
  id: 3,
  name: 'Percy Lavon Julian',
  profession: 'chemist',
  accomplishment: 'pioneering cortisone drugs, steroids and birth control pills',
  imageId: 'IOjWm71'
}, {
  id: 4,
  name: 'Subrahmanyan Chandrasekhar',
  profession: 'astrophysicist',
  accomplishment: 'white dwarf star mass calculations',
  imageId: 'lrWQx8l'
}];
```

```js src/utils.js
export function getImageUrl(person) {
  return (
    'https://react.dev/images/docs/scientists/' +
    person.imageId +
    's.jpg'
  );
}
```

```css
ul { list-style-type: none; padding: 0px 10px; }
li {
  margin-bottom: 10px;
  display: grid;
  grid-template-columns: auto 1fr;
  gap: 20px;
  align-items: center;
}
img { width: 100px; height: 100px; border-radius: 50%; }
```

:::info[交互示例]
[在 React 官方文档运行或编辑此示例 ↗](https://react.dev/learn/rendering-lists#splitting-a-list-in-two)
:::

::::details[解答]

可以使用两次 `filter()`，创建两个单独的数组，然后分别对它们执行 `map`：

```js src/App.js
import { people } from './data.js';
import { getImageUrl } from './utils.js';

export default function List() {
  const chemists = people.filter(person =>
    person.profession === 'chemist'
  );
  const everyoneElse = people.filter(person =>
    person.profession !== 'chemist'
  );
  return (
    <article>
      <h1>Scientists</h1>
      <h2>Chemists</h2>
      <ul>
        {chemists.map(person =>
          <li key={person.id}>
            <img
              src={getImageUrl(person)}
              alt={person.name}
            />
            <p>
              <b>{person.name}:</b>
              {' ' + person.profession + ' '}
              known for {person.accomplishment}
            </p>
          </li>
        )}
      </ul>
      <h2>Everyone Else</h2>
      <ul>
        {everyoneElse.map(person =>
          <li key={person.id}>
            <img
              src={getImageUrl(person)}
              alt={person.name}
            />
            <p>
              <b>{person.name}:</b>
              {' ' + person.profession + ' '}
              known for {person.accomplishment}
            </p>
          </li>
        )}
      </ul>
    </article>
  );
}
```

```js src/data.js
export const people = [{
  id: 0,
  name: 'Creola Katherine Johnson',
  profession: 'mathematician',
  accomplishment: 'spaceflight calculations',
  imageId: 'MK3eW3A'
}, {
  id: 1,
  name: 'Mario José Molina-Pasquel Henríquez',
  profession: 'chemist',
  accomplishment: 'discovery of Arctic ozone hole',
  imageId: 'mynHUSa'
}, {
  id: 2,
  name: 'Mohammad Abdus Salam',
  profession: 'physicist',
  accomplishment: 'electromagnetism theory',
  imageId: 'bE7W1ji'
}, {
  id: 3,
  name: 'Percy Lavon Julian',
  profession: 'chemist',
  accomplishment: 'pioneering cortisone drugs, steroids and birth control pills',
  imageId: 'IOjWm71'
}, {
  id: 4,
  name: 'Subrahmanyan Chandrasekhar',
  profession: 'astrophysicist',
  accomplishment: 'white dwarf star mass calculations',
  imageId: 'lrWQx8l'
}];
```

```js src/utils.js
export function getImageUrl(person) {
  return (
    'https://react.dev/images/docs/scientists/' +
    person.imageId +
    's.jpg'
  );
}
```

```css
ul { list-style-type: none; padding: 0px 10px; }
li {
  margin-bottom: 10px;
  display: grid;
  grid-template-columns: auto 1fr;
  gap: 20px;
  align-items: center;
}
img { width: 100px; height: 100px; border-radius: 50%; }
```

:::info[交互示例]
[在 React 官方文档运行或编辑此示例 ↗](https://react.dev/learn/rendering-lists#splitting-a-list-in-two)
:::

在该解答中，`map` 调用被直接内联到父级 `<ul>` 元素中。不过，如果你觉得引入变量更容易阅读，也可以这样做。

被渲染的两个列表之间仍然存在一些重复。可以进一步将重复部分提取到 `<ListSection>` 组件中：

```js src/App.js
import { people } from './data.js';
import { getImageUrl } from './utils.js';

function ListSection({ title, people }) {
  return (
    <>
      <h2>{title}</h2>
      <ul>
        {people.map(person =>
          <li key={person.id}>
            <img
              src={getImageUrl(person)}
              alt={person.name}
            />
            <p>
              <b>{person.name}:</b>
              {' ' + person.profession + ' '}
              known for {person.accomplishment}
            </p>
          </li>
        )}
      </ul>
    </>
  );
}

export default function List() {
  const chemists = people.filter(person =>
    person.profession === 'chemist'
  );
  const everyoneElse = people.filter(person =>
    person.profession !== 'chemist'
  );
  return (
    <article>
      <h1>Scientists</h1>
      <ListSection
        title="Chemists"
        people={chemists}
      />
      <ListSection
        title="Everyone Else"
        people={everyoneElse}
      />
    </article>
  );
}
```

```js src/data.js
export const people = [{
  id: 0,
  name: 'Creola Katherine Johnson',
  profession: 'mathematician',
  accomplishment: 'spaceflight calculations',
  imageId: 'MK3eW3A'
}, {
  id: 1,
  name: 'Mario José Molina-Pasquel Henríquez',
  profession: 'chemist',
  accomplishment: 'discovery of Arctic ozone hole',
  imageId: 'mynHUSa'
}, {
  id: 2,
  name: 'Mohammad Abdus Salam',
  profession: 'physicist',
  accomplishment: 'electromagnetism theory',
  imageId: 'bE7W1ji'
}, {
  id: 3,
  name: 'Percy Lavon Julian',
  profession: 'chemist',
  accomplishment: 'pioneering cortisone drugs, steroids and birth control pills',
  imageId: 'IOjWm71'
}, {
  id: 4,
  name: 'Subrahmanyan Chandrasekhar',
  profession: 'astrophysicist',
  accomplishment: 'white dwarf star mass calculations',
  imageId: 'lrWQx8l'
}];
```

```js src/utils.js
export function getImageUrl(person) {
  return (
    'https://react.dev/images/docs/scientists/' +
    person.imageId +
    's.jpg'
  );
}
```

```css
ul { list-style-type: none; padding: 0px 10px; }
li {
  margin-bottom: 10px;
  display: grid;
  grid-template-columns: auto 1fr;
  gap: 20px;
  align-items: center;
}
img { width: 100px; height: 100px; border-radius: 50%; }
```

:::info[交互示例]
[在 React 官方文档运行或编辑此示例 ↗](https://react.dev/learn/rendering-lists#splitting-a-list-in-two)
:::

特别细心的读者可能会发现，调用两次 `filter` 会让我们检查每个人的职业两次。读取一个属性非常快，因此这个例子中没有问题。如果你的逻辑更加耗费资源，可以用手动构造数组的循环替换 `filter` 调用，这样只需检查每个人一次。

实际上，如果 `people` 永不变化，可以将这段代码移出组件。对 React 而言，重要的是最终得到一个 JSX 节点数组。它并不关心如何生成该数组：

```js src/App.js
import { people } from './data.js';
import { getImageUrl } from './utils.js';

let chemists = [];
let everyoneElse = [];
people.forEach(person => {
  if (person.profession === 'chemist') {
    chemists.push(person);
  } else {
    everyoneElse.push(person);
  }
});

function ListSection({ title, people }) {
  return (
    <>
      <h2>{title}</h2>
      <ul>
        {people.map(person =>
          <li key={person.id}>
            <img
              src={getImageUrl(person)}
              alt={person.name}
            />
            <p>
              <b>{person.name}:</b>
              {' ' + person.profession + ' '}
              known for {person.accomplishment}
            </p>
          </li>
        )}
      </ul>
    </>
  );
}

export default function List() {
  return (
    <article>
      <h1>Scientists</h1>
      <ListSection
        title="Chemists"
        people={chemists}
      />
      <ListSection
        title="Everyone Else"
        people={everyoneElse}
      />
    </article>
  );
}
```

```js src/data.js
export const people = [{
  id: 0,
  name: 'Creola Katherine Johnson',
  profession: 'mathematician',
  accomplishment: 'spaceflight calculations',
  imageId: 'MK3eW3A'
}, {
  id: 1,
  name: 'Mario José Molina-Pasquel Henríquez',
  profession: 'chemist',
  accomplishment: 'discovery of Arctic ozone hole',
  imageId: 'mynHUSa'
}, {
  id: 2,
  name: 'Mohammad Abdus Salam',
  profession: 'physicist',
  accomplishment: 'electromagnetism theory',
  imageId: 'bE7W1ji'
}, {
  id: 3,
  name: 'Percy Lavon Julian',
  profession: 'chemist',
  accomplishment: 'pioneering cortisone drugs, steroids and birth control pills',
  imageId: 'IOjWm71'
}, {
  id: 4,
  name: 'Subrahmanyan Chandrasekhar',
  profession: 'astrophysicist',
  accomplishment: 'white dwarf star mass calculations',
  imageId: 'lrWQx8l'
}];
```

```js src/utils.js
export function getImageUrl(person) {
  return (
    'https://react.dev/images/docs/scientists/' +
    person.imageId +
    's.jpg'
  );
}
```

```css
ul { list-style-type: none; padding: 0px 10px; }
li {
  margin-bottom: 10px;
  display: grid;
  grid-template-columns: auto 1fr;
  gap: 20px;
  align-items: center;
}
img { width: 100px; height: 100px; border-radius: 50%; }
```

:::info[交互示例]
[在 React 官方文档运行或编辑此示例 ↗](https://react.dev/learn/rendering-lists#splitting-a-list-in-two)
:::

::::

#### 一个组件中的嵌套列表 {#nested-lists-in-one-component}

根据下面的数组制作食谱列表！对数组中的每份食谱，将名称显示为 `<h2>`，将食材列在 `<ul>` 中。

:::details[提示]

需要嵌套两次不同的 `map` 调用。

:::

```js src/App.js
import { recipes } from './data.js';

export default function RecipeList() {
  return (
    <div>
      <h1>Recipes</h1>
    </div>
  );
}
```

```js src/data.js
export const recipes = [{
  id: 'greek-salad',
  name: 'Greek Salad',
  ingredients: ['tomatoes', 'cucumber', 'onion', 'olives', 'feta']
}, {
  id: 'hawaiian-pizza',
  name: 'Hawaiian Pizza',
  ingredients: ['pizza crust', 'pizza sauce', 'mozzarella', 'ham', 'pineapple']
}, {
  id: 'hummus',
  name: 'Hummus',
  ingredients: ['chickpeas', 'olive oil', 'garlic cloves', 'lemon', 'tahini']
}];
```

:::info[交互示例]
[在 React 官方文档运行或编辑此示例 ↗](https://react.dev/learn/rendering-lists#nested-lists-in-one-component)
:::

::::details[解答]

下面是一种做法：

```js src/App.js
import { recipes } from './data.js';

export default function RecipeList() {
  return (
    <div>
      <h1>Recipes</h1>
      {recipes.map(recipe =>
        <div key={recipe.id}>
          <h2>{recipe.name}</h2>
          <ul>
            {recipe.ingredients.map(ingredient =>
              <li key={ingredient}>
                {ingredient}
              </li>
            )}
          </ul>
        </div>
      )}
    </div>
  );
}
```

```js src/data.js
export const recipes = [{
  id: 'greek-salad',
  name: 'Greek Salad',
  ingredients: ['tomatoes', 'cucumber', 'onion', 'olives', 'feta']
}, {
  id: 'hawaiian-pizza',
  name: 'Hawaiian Pizza',
  ingredients: ['pizza crust', 'pizza sauce', 'mozzarella', 'ham', 'pineapple']
}, {
  id: 'hummus',
  name: 'Hummus',
  ingredients: ['chickpeas', 'olive oil', 'garlic cloves', 'lemon', 'tahini']
}];
```

:::info[交互示例]
[在 React 官方文档运行或编辑此示例 ↗](https://react.dev/learn/rendering-lists#nested-lists-in-one-component)
:::

`recipes` 中的每个元素已经包含 `id` 字段，因此外层循环用它作为 `key`。而循环遍历食材时，没有可用的 ID。不过，合理假设同一食谱中不会将同一种食材列出两次，因此食材名称可作为 `key`。也可以修改数据结构添加 ID，或者使用索引作为 `key`（但这样就无法安全地重新排列食材了）。

::::

#### 提取列表项组件 {#extracting-a-list-item-component}

`RecipeList` 组件包含两个嵌套的 `map` 调用。为简化代码，请从中提取一个 `Recipe` 组件，它接收 `id`、`name` 和 `ingredients` props。外层的 `key` 应该放在哪里，为什么？

```js src/App.js
import { recipes } from './data.js';

export default function RecipeList() {
  return (
    <div>
      <h1>Recipes</h1>
      {recipes.map(recipe =>
        <div key={recipe.id}>
          <h2>{recipe.name}</h2>
          <ul>
            {recipe.ingredients.map(ingredient =>
              <li key={ingredient}>
                {ingredient}
              </li>
            )}
          </ul>
        </div>
      )}
    </div>
  );
}
```

```js src/data.js
export const recipes = [{
  id: 'greek-salad',
  name: 'Greek Salad',
  ingredients: ['tomatoes', 'cucumber', 'onion', 'olives', 'feta']
}, {
  id: 'hawaiian-pizza',
  name: 'Hawaiian Pizza',
  ingredients: ['pizza crust', 'pizza sauce', 'mozzarella', 'ham', 'pineapple']
}, {
  id: 'hummus',
  name: 'Hummus',
  ingredients: ['chickpeas', 'olive oil', 'garlic cloves', 'lemon', 'tahini']
}];
```

:::info[交互示例]
[在 React 官方文档运行或编辑此示例 ↗](https://react.dev/learn/rendering-lists#extracting-a-list-item-component)
:::

::::details[解答]

可以将外层 `map` 中的 JSX 复制粘贴到一个新的 `Recipe` 组件中，并返回这段 JSX。然后，将 `recipe.name` 改成 `name`，将 `recipe.id` 改成 `id`，以此类推，再将它们作为 props 传给 `Recipe`：

```js
import { recipes } from './data.js';

function Recipe({ id, name, ingredients }) {
  return (
    <div>
      <h2>{name}</h2>
      <ul>
        {ingredients.map(ingredient =>
          <li key={ingredient}>
            {ingredient}
          </li>
        )}
      </ul>
    </div>
  );
}

export default function RecipeList() {
  return (
    <div>
      <h1>Recipes</h1>
      {recipes.map(recipe =>
        <Recipe {...recipe} key={recipe.id} />
      )}
    </div>
  );
}
```

```js src/data.js
export const recipes = [{
  id: 'greek-salad',
  name: 'Greek Salad',
  ingredients: ['tomatoes', 'cucumber', 'onion', 'olives', 'feta']
}, {
  id: 'hawaiian-pizza',
  name: 'Hawaiian Pizza',
  ingredients: ['pizza crust', 'pizza sauce', 'mozzarella', 'ham', 'pineapple']
}, {
  id: 'hummus',
  name: 'Hummus',
  ingredients: ['chickpeas', 'olive oil', 'garlic cloves', 'lemon', 'tahini']
}];
```

:::info[交互示例]
[在 React 官方文档运行或编辑此示例 ↗](https://react.dev/learn/rendering-lists#extracting-a-list-item-component)
:::

这里，`<Recipe {...recipe} key={recipe.id} />` 是语法简写，表示「将 `recipe` 对象中的所有属性作为 props 传给 `Recipe` 组件」。也可以显式编写每个 prop：`<Recipe id={recipe.id} name={recipe.name} ingredients={recipe.ingredients} key={recipe.id} />`。

**注意，`key` 要设在 `<Recipe>` 本身，而不是 `Recipe` 返回的根 `<div>` 上。** 这是因为这个 `key` 是外部数组直接需要的。以前你有一个 `<div>` 数组，每个 `<div>` 都需要 `key`；现在你有一个 `<Recipe>` 数组。换句话说，提取组件时，别忘了将 `key` 留在复制粘贴的 JSX 外部。

::::

#### 带有分隔符的列表 {#list-with-a-separator}

这个示例渲染日本俳人立花北枝（Tachibana Hokushi）的一首著名俳句，其每一行都被包裹在 `<p>` 标签中。你的任务是，在相邻段落之间插入 `<hr />` 分隔符。最终结构应该如下：

```js
<article>
  <p>I write, erase, rewrite</p>
  <hr />
  <p>Erase again, and then</p>
  <hr />
  <p>A poppy blooms.</p>
</article>
```

俳句只有三行，但你的解答应适用于任意行数。注意 `<hr />` 元素只会出现在 `<p>` 元素*之间*，而不出现在开头或结尾！

```js
const poem = {
  lines: [
    'I write, erase, rewrite',
    'Erase again, and then',
    'A poppy blooms.'
  ]
};

export default function Poem() {
  return (
    <article>
      {poem.lines.map((line, index) =>
        <p key={index}>
          {line}
        </p>
      )}
    </article>
  );
}
```

```css
body {
  text-align: center;
}
p {
  font-family: Georgia, serif;
  font-size: 20px;
  font-style: italic;
}
hr {
  margin: 0 120px 0 120px;
  border: 1px dashed #45c3d8;
}
```

:::info[交互示例]
[在 React 官方文档运行或编辑此示例 ↗](https://react.dev/learn/rendering-lists#list-with-a-separator)
:::

（这是少数可以接受使用索引作为 key 的情况之一，因为诗歌的各行永远不会重新排序。）

:::details[提示]

需要将 `map` 转换为手动循环，或者使用 Fragment。

:::

::::details[解答]

可以手动编写循环，遍历时将 `<hr />` 和 `<p>...</p>` 插入输出数组：

```js
const poem = {
  lines: [
    'I write, erase, rewrite',
    'Erase again, and then',
    'A poppy blooms.'
  ]
};

export default function Poem() {
  let output = [];

  // Fill the output array
  poem.lines.forEach((line, i) => {
    output.push(
      <hr key={i + '-separator'} />
    );
    output.push(
      <p key={i + '-text'}>
        {line}
      </p>
    );
  });
  // Remove the first <hr />
  output.shift();

  return (
    <article>
      {output}
    </article>
  );
}
```

```css
body {
  text-align: center;
}
p {
  font-family: Georgia, serif;
  font-size: 20px;
  font-style: italic;
}
hr {
  margin: 0 120px 0 120px;
  border: 1px dashed #45c3d8;
}
```

:::info[交互示例]
[在 React 官方文档运行或编辑此示例 ↗](https://react.dev/learn/rendering-lists#list-with-a-separator)
:::

直接使用原始行索引作为 `key` 已经行不通，因为分隔符与段落现在位于同一个数组中。不过可以添加后缀，给它们设置不同的 key，例如 `key={i + '-text'}`。

另一种做法是渲染一组 Fragment，每个 Fragment 中包含 `<hr />` 和 `<p>...</p>`。然而 `<>...</>` 简写语法不支持传递 key，所以需要显式编写 `<Fragment>`：

```js
import { Fragment } from 'react';

const poem = {
  lines: [
    'I write, erase, rewrite',
    'Erase again, and then',
    'A poppy blooms.'
  ]
};

export default function Poem() {
  return (
    <article>
      {poem.lines.map((line, i) =>
        <Fragment key={i}>
          {i > 0 && <hr />}
          <p>{line}</p>
        </Fragment>
      )}
    </article>
  );
}
```

```css
body {
  text-align: center;
}
p {
  font-family: Georgia, serif;
  font-size: 20px;
  font-style: italic;
}
hr {
  margin: 0 120px 0 120px;
  border: 1px dashed #45c3d8;
}
```

:::info[交互示例]
[在 React 官方文档运行或编辑此示例 ↗](https://react.dev/learn/rendering-lists#list-with-a-separator)
:::

记住，Fragment（通常写作 `<> </>`）能将 JSX 节点组合到一起，而无需增加额外的 `<div>`！

::::
