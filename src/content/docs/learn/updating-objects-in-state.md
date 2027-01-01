---
title: "更新状态中的对象"
slug: "learn/updating-objects-in-state"
original: "https://react.dev/learn/updating-objects-in-state"
sourceHash: "14d793edc4513a72fdd2e2d2f156511c21e415f19179aacc4d747b12214bc0be"
---

状态可以保存任何类型的 JavaScript 值，包括对象。不过，你不应该直接更改 React 状态中保存的对象。要更新对象时，你需要创建一个新的对象（或复制已有的对象），然后将状态设置为这个副本。

:::tip[你将学到]

- 如何正确更新 React 状态中的对象
- 如何在不修改原对象的情况下更新嵌套对象
- 什么是不可变性，以及如何避免破坏它
- 如何使用 Immer 减少对象复制的重复代码

:::

## 什么是直接修改？ {#whats-a-mutation}

你可以将任何类型的 JavaScript 值存入状态。

```js
const [x, setX] = useState(0);
```

到目前为止，你一直在使用数字、字符串和布尔值。这些类型的 JavaScript 值是“不可变的（immutable）”，即不能改变或者说“只读”。你可以触发一次重新渲染，*替换*某个值：

```js
setX(5);
```

状态 `x` 从 `0` 变成了 `5`，但*数字 `0` 本身*并未发生改变。在 JavaScript 中，数字、字符串和布尔值等内置原始值不可能发生任何改变。

现在看看状态中的一个对象：

```js
const [position, setPosition] = useState({ x: 0, y: 0 });
```

从技术上讲，*对象本身*的内容是可以改变的。**这种操作被称为直接修改（mutation）：**

```js
position.x = 5;
```

然而，虽然 React 状态中的对象在技术上是可变的，但你应当将它们**视同**不可变的值（就像数字、布尔值和字符串一样）。不要直接修改它们，而是应该始终替换它们。

## 将状态视为只读 {#treat-state-as-read-only}

换句话说，你应该**将任何存入状态中的 JavaScript 对象视为只读。**

这个示例在状态中保存了一个对象以表示当前指针的位置。当你触碰预览区或移动其中的光标时，红点应该随之移动。但是，红点却停留在初始位置：

```js {expectedErrors: {'react-compiler': [11]}}
import { useState } from 'react';

export default function MovingDot() {
  const [position, setPosition] = useState({
    x: 0,
    y: 0
  });
  return (
    <div
      onPointerMove={e => {
        position.x = e.clientX;
        position.y = e.clientY;
      }}
      style={{
        position: 'relative',
        width: '100vw',
        height: '100vh',
      }}>
      <div style={{
        position: 'absolute',
        backgroundColor: 'red',
        borderRadius: '50%',
        transform: `translate(${position.x}px, ${position.y}px)`,
        left: -10,
        top: -10,
        width: 20,
        height: 20,
      }} />
    </div>
  );
}
```

```css
body { margin: 0; padding: 0; height: 250px; }
```

:::info[交互示例]
[前往 React 官方文档运行示例](https://react.dev/learn/updating-objects-in-state#treat-state-as-read-only)
:::

问题出在这段代码上：

```js
onPointerMove={e => {
  position.x = e.clientX;
  position.y = e.clientY;
}}
```

这段代码修改了[上一次渲染](/zh-doc-react/learn/state-as-a-snapshot/#rendering-takes-a-snapshot-in-time)中赋给 `position` 的对象。但由于没有使用状态设置函数，React 完全不知道对象已经发生变化。因此，React 没有做出任何响应。这就像一顿饭已经吃完了才试图更改点单。虽然有时直接修改状态也能奏效，但我们不推荐这么做。你应该将一次渲染中能够访问的状态值视为只读。

在这种情况下，要真正[触发重新渲染](/zh-doc-react/learn/state-as-a-snapshot/#setting-state-triggers-renders)，请**创建一个*新*对象，并将它传给状态设置函数：**

```js
onPointerMove={e => {
  setPosition({
    x: e.clientX,
    y: e.clientY
  });
}}
```

通过 `setPosition`，你在告诉 React：

- 使用这个新对象替换 `position`
- 并再次渲染该组件

现在注意，当你触碰预览区或将光标悬停在预览区时，红点就会跟随指针移动：

```js
import { useState } from 'react';

export default function MovingDot() {
  const [position, setPosition] = useState({
    x: 0,
    y: 0
  });
  return (
    <div
      onPointerMove={e => {
        setPosition({
          x: e.clientX,
          y: e.clientY
        });
      }}
      style={{
        position: 'relative',
        width: '100vw',
        height: '100vh',
      }}>
      <div style={{
        position: 'absolute',
        backgroundColor: 'red',
        borderRadius: '50%',
        transform: `translate(${position.x}px, ${position.y}px)`,
        left: -10,
        top: -10,
        width: 20,
        height: 20,
      }} />
    </div>
  );
}
```

```css
body { margin: 0; padding: 0; height: 250px; }
```

:::info[交互示例]
[前往 React 官方文档运行示例](https://react.dev/learn/updating-objects-in-state#treat-state-as-read-only)
:::

<details>
<summary>深入探讨：局部直接修改没有问题</summary>

#### 局部直接修改没有问题 {#local-mutation-is-fine}

像这样的代码存在问题，因为它修改的是状态中*已经存在*的对象：

```js
position.x = e.clientX;
position.y = e.clientY;
```

但像下面这样的代码**完全没问题**，因为你直接修改的是*刚刚创建*的新对象：

```js
const nextPosition = {};
nextPosition.x = e.clientX;
nextPosition.y = e.clientY;
setPosition(nextPosition);
```

事实上，这完全等价于下面的写法：

```js
setPosition({
  x: e.clientX,
  y: e.clientY
});
```

只有在改变状态中*已经存在*的对象时，直接修改才有问题。直接修改一个刚创建的对象没有问题，因为*还没有其他代码引用它*。修改它不会意外影响依赖它的东西。这称为“局部直接修改（local mutation）”。你甚至可以[在渲染期间](/zh-doc-react/learn/keeping-components-pure/#local-mutation-your-components-little-secret)进行局部直接修改，非常方便，完全没问题！

</details>

## 使用展开语法复制对象 {#copying-objects-with-the-spread-syntax}

在上一个示例中，`position` 对象总是根据当前光标位置重新创建。但很多时候，你会希望新创建的对象中包含*已有*的数据。例如，你可能只想更新表单中的*一个*字段，而保留其他所有字段之前的值。

下面这些输入框无法正常工作，因为 `onChange` 处理函数直接修改了状态：

```js {expectedErrors: {'react-compiler': [11, 15, 19]}}
import { useState } from 'react';

export default function Form() {
  const [person, setPerson] = useState({
    firstName: 'Barbara',
    lastName: 'Hepworth',
    email: 'bhepworth@sculpture.com'
  });

  function handleFirstNameChange(e) {
    person.firstName = e.target.value;
  }

  function handleLastNameChange(e) {
    person.lastName = e.target.value;
  }

  function handleEmailChange(e) {
    person.email = e.target.value;
  }

  return (
    <>
      <label>
        First name:
        <input
          value={person.firstName}
          onChange={handleFirstNameChange}
        />
      </label>
      <label>
        Last name:
        <input
          value={person.lastName}
          onChange={handleLastNameChange}
        />
      </label>
      <label>
        Email:
        <input
          value={person.email}
          onChange={handleEmailChange}
        />
      </label>
      <p>
        {person.firstName}{' '}
        {person.lastName}{' '}
        ({person.email})
      </p>
    </>
  );
}
```

```css
label { display: block; }
input { margin-left: 5px; margin-bottom: 5px; }
```

:::info[交互示例]
[前往 React 官方文档运行示例](https://react.dev/learn/updating-objects-in-state#copying-objects-with-the-spread-syntax)
:::

例如，下面这行代码直接修改了过去某次渲染的状态：

```js
person.firstName = e.target.value;
```

可靠地实现所需行为的方法是创建一个新对象，然后将其传给 `setPerson`。不过，由于只有其中一个字段发生了变化，这里你还需要**将已有数据复制过去**：

```js
setPerson({
  firstName: e.target.value, // New first name from the input
  lastName: person.lastName,
  email: person.email
});
```

可以使用 `...` [对象展开语法](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Spread_syntax#spread_in_object_literals)，这样就无须分别复制每一个属性。

```js
setPerson({
  ...person, // Copy the old fields
  firstName: e.target.value // But override this one
});
```

现在表单正常工作了！

注意，这里并没有为每个输入框声明单独的状态变量。对于大型表单，只要正确更新状态，将所有数据集中保存在一个对象中非常方便！

```js
import { useState } from 'react';

export default function Form() {
  const [person, setPerson] = useState({
    firstName: 'Barbara',
    lastName: 'Hepworth',
    email: 'bhepworth@sculpture.com'
  });

  function handleFirstNameChange(e) {
    setPerson({
      ...person,
      firstName: e.target.value
    });
  }

  function handleLastNameChange(e) {
    setPerson({
      ...person,
      lastName: e.target.value
    });
  }

  function handleEmailChange(e) {
    setPerson({
      ...person,
      email: e.target.value
    });
  }

  return (
    <>
      <label>
        First name:
        <input
          value={person.firstName}
          onChange={handleFirstNameChange}
        />
      </label>
      <label>
        Last name:
        <input
          value={person.lastName}
          onChange={handleLastNameChange}
        />
      </label>
      <label>
        Email:
        <input
          value={person.email}
          onChange={handleEmailChange}
        />
      </label>
      <p>
        {person.firstName}{' '}
        {person.lastName}{' '}
        ({person.email})
      </p>
    </>
  );
}
```

```css
label { display: block; }
input { margin-left: 5px; margin-bottom: 5px; }
```

:::info[交互示例]
[前往 React 官方文档运行示例](https://react.dev/learn/updating-objects-in-state#copying-objects-with-the-spread-syntax)
:::

注意，`...` 展开语法进行的是“浅层复制”，也就是只复制一层。这让它很快，但同时意味着如果想更新嵌套属性，就要多次使用展开语法。

<details>
<summary>深入探讨：多个字段共用一个事件处理函数</summary>

#### 多个字段共用一个事件处理函数 {#using-a-single-event-handler-for-multiple-fields}

你也可以在对象定义中使用 `[` 和 `]` 方括号来指定一个具有动态名称的属性。下面是同一个示例，但是用一个事件处理函数取代了三个不同的函数：

```js
import { useState } from 'react';

export default function Form() {
  const [person, setPerson] = useState({
    firstName: 'Barbara',
    lastName: 'Hepworth',
    email: 'bhepworth@sculpture.com'
  });

  function handleChange(e) {
    setPerson({
      ...person,
      [e.target.name]: e.target.value
    });
  }

  return (
    <>
      <label>
        First name:
        <input
          name="firstName"
          value={person.firstName}
          onChange={handleChange}
        />
      </label>
      <label>
        Last name:
        <input
          name="lastName"
          value={person.lastName}
          onChange={handleChange}
        />
      </label>
      <label>
        Email:
        <input
          name="email"
          value={person.email}
          onChange={handleChange}
        />
      </label>
      <p>
        {person.firstName}{' '}
        {person.lastName}{' '}
        ({person.email})
      </p>
    </>
  );
}
```

```css
label { display: block; }
input { margin-left: 5px; margin-bottom: 5px; }
```

:::info[交互示例]
[前往 React 官方文档运行示例](https://react.dev/learn/updating-objects-in-state#using-a-single-event-handler-for-multiple-fields)
:::

这里的 `e.target.name` 指的是给 `<input>` DOM 元素设置的 `name` 属性。

</details>

## 更新嵌套对象 {#updating-a-nested-object}

考虑如下的嵌套对象结构：

```js
const [person, setPerson] = useState({
  name: 'Niki de Saint Phalle',
  artwork: {
    title: 'Blue Nana',
    city: 'Hamburg',
    image: 'https://react.dev/images/docs/scientists/Sd1AgUOm.jpg',
  }
});
```

如果要更新 `person.artwork.city`，通过直接修改来实现非常容易：

```js
person.artwork.city = 'New Delhi';
```

但在 React 中，你要将状态视为不可变！要改变 `city`，需要先创建新的 `artwork` 对象（预先填入之前对象中的数据），再创建一个新的 `person` 对象，它指向新的 `artwork`：

```js
const nextArtwork = { ...person.artwork, city: 'New Delhi' };
const nextPerson = { ...person, artwork: nextArtwork };
setPerson(nextPerson);
```

或者，将其写成一次函数调用：

```js
setPerson({
  ...person, // Copy other fields
  artwork: { // but replace the artwork
    ...person.artwork, // with the same one
    city: 'New Delhi' // but in New Delhi!
  }
});
```

这样写有点啰嗦，但在许多情况下运行得很好：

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
[前往 React 官方文档运行示例](https://react.dev/learn/updating-objects-in-state#updating-a-nested-object)
:::

<details>
<summary>深入探讨：对象并不真正嵌套</summary>

#### 对象并不真正嵌套 {#objects-are-not-really-nested}

像下面这样的对象在代码中看起来是“嵌套”的：

```js
let obj = {
  name: 'Niki de Saint Phalle',
  artwork: {
    title: 'Blue Nana',
    city: 'Hamburg',
    image: 'https://react.dev/images/docs/scientists/Sd1AgUOm.jpg',
  }
};
```

然而，“嵌套”并不能准确描述对象的行为方式。当代码执行时，并不存在所谓的“嵌套”对象。你看到的实际上是两个不同的对象：

```js
let obj1 = {
  title: 'Blue Nana',
  city: 'Hamburg',
  image: 'https://react.dev/images/docs/scientists/Sd1AgUOm.jpg',
};

let obj2 = {
  name: 'Niki de Saint Phalle',
  artwork: obj1
};
```

`obj1` 对象并不在 `obj2` “里面”。例如，`obj3` 也可以“指向” `obj1`：

```js
let obj1 = {
  title: 'Blue Nana',
  city: 'Hamburg',
  image: 'https://react.dev/images/docs/scientists/Sd1AgUOm.jpg',
};

let obj2 = {
  name: 'Niki de Saint Phalle',
  artwork: obj1
};

let obj3 = {
  name: 'Copycat',
  artwork: obj1
};
```

如果直接修改 `obj3.artwork.city`，就会同时影响 `obj2.artwork.city` 和 `obj1.city`。因为 `obj3.artwork`、`obj2.artwork` 和 `obj1` 是同一个对象。当你将对象理解为“嵌套”时，这很难看出来。实际上，它们是通过属性相互“指向”的独立对象。

</details>

### 使用 Immer 编写简洁的更新逻辑 {#write-concise-update-logic-with-immer}

如果状态嵌套得很深，可以考虑[将其扁平化](/zh-doc-react/learn/choosing-the-state-structure/#avoid-deeply-nested-state)。但是，如果你不想改变状态结构，或许更愿意用一种方法简化嵌套展开。[Immer](https://github.com/immerjs/use-immer) 是一个流行的库，允许你使用便捷但具有直接修改特征的语法，并替你处理副本创建。使用 Immer 时，你编写的代码看起来像在“打破规则”直接修改对象：

```js
updatePerson(draft => {
  draft.artwork.city = 'Lagos';
});
```

但与普通的直接修改不同，它不会覆盖过去的状态！

<details>
<summary>深入探讨：Immer 如何工作？</summary>

#### Immer 如何工作？ {#how-does-immer-work}

Immer 提供的 `draft` 是一种特殊的对象，称为 [Proxy（代理）](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Proxy)，它会“记录”你对其执行的操作。这就是为什么你可以随意对它进行任意直接修改！在底层，Immer 识别 `draft` 中哪些部分发生了改变，并生成一个包含这些更改的全新对象。

</details>

试用 Immer：

1. 运行 `npm install use-immer`，将 Immer 添加为依赖项。
2. 然后将 `import { useState } from 'react'` 替换为 `import { useImmer } from 'use-immer'`。

下面是改为使用 Immer 的上述示例：

```js
import { useImmer } from 'use-immer';

export default function Form() {
  const [person, updatePerson] = useImmer({
    name: 'Niki de Saint Phalle',
    artwork: {
      title: 'Blue Nana',
      city: 'Hamburg',
      image: 'https://react.dev/images/docs/scientists/Sd1AgUOm.jpg',
    }
  });

  function handleNameChange(e) {
    updatePerson(draft => {
      draft.name = e.target.value;
    });
  }

  function handleTitleChange(e) {
    updatePerson(draft => {
      draft.artwork.title = e.target.value;
    });
  }

  function handleCityChange(e) {
    updatePerson(draft => {
      draft.artwork.city = e.target.value;
    });
  }

  function handleImageChange(e) {
    updatePerson(draft => {
      draft.artwork.image = e.target.value;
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

```css
label { display: block; }
input { margin-left: 5px; margin-bottom: 5px; }
img { width: 200px; height: 200px; }
```

:::info[交互示例]
[前往 React 官方文档运行示例](https://react.dev/learn/updating-objects-in-state#write-concise-update-logic-with-immer)
:::

注意事件处理函数现在简洁了很多。你可以在单个组件中任意混合和搭配使用 `useState` 与 `useImmer`。Immer 是让更新处理函数保持简洁的好方法，尤其是在状态存在嵌套结构、复制对象导致大量重复代码的时候。

<details>
<summary>深入探讨：为什么 React 不推荐直接修改状态？</summary>

#### 为什么 React 不推荐直接修改状态？ {#why-is-mutating-state-not-recommended-in-react}

有几个原因：

- **调试：** 如果你使用 `console.log` 并且不直接修改状态，就不会因为最近的状态变化而让过去的日志被覆盖。所以你可以清楚地看到状态在多次渲染之间如何变化。
- **优化：** React 常见的[优化策略](/zh-doc-react/reference/react/memo/)依赖于：如果之前的 props 或状态与接下来的相同，就跳过工作。如果从不直接修改状态，检查是否有变化就会非常快。如果 `prevObj === obj`，你就能确保其内部不可能发生变化。
- **新功能：** 我们正在构建的 React 新功能依赖于状态被[视为快照](/zh-doc-react/learn/state-as-a-snapshot/)。如果直接修改过往版本的状态，可能会让你无法使用这些新功能。
- **需求变更：** 一些应用功能，比如实现撤销/重做、显示更改历史，或者让用户将表单重置为较早的值，在没有直接修改任何东西的情况下会更容易实现。因为你可以在内存中保留状态的过去副本，并在合适时重新利用。如果一开始就使用直接修改的方式，未来可能很难添加这些功能。
- **更简单的实现：** 因为 React 不依赖直接修改，所以无须对你的对象做特别的操作。它无须像许多“响应式”方案那样劫持属性、总是把对象包装成 Proxy，或者在初始化时做其他工作。这也是为什么 React 允许将任何对象（不管多大）存入状态，却不会引入额外的性能或正确性隐患。

在实际使用中，你往往能够在 React 里直接修改状态而暂时不出问题，但我们强烈建议你不要这么做，这样你才能享受到我们基于这种机制开发的 React 新功能。未来的贡献者，甚至将来的你自己，都会感谢这一决定！

</details>

:::tip[小结]

- 将 React 中的所有状态视为不可变的。
- 当你将对象存入状态时，直接修改它不会触发渲染，还会改变之前渲染“快照”中的状态。
- 不要直接修改对象，而是创建它的一个*新*版本，通过将状态设为这个新对象来触发重新渲染。
- 可以使用 `{...obj, something: 'newValue'}` 对象展开语法创建对象副本。
- 展开语法是浅层复制：只深入一层。
- 要更新嵌套对象，需要从更新的位置开始，一路向上创建副本。
- 可以使用 Immer 减少重复的复制代码。

:::

## 试试这些挑战

#### 修复不正确的状态更新 {#fix-incorrect-state-updates}

这个表单里存在一些错误。多次点击增加分数的按钮，注意分数并不增加。然后编辑名字（first name），看看分数突然“追赶上”之前的更改了。最后编辑姓氏（last name），发现分数已经完全消失了。

你的任务是修复所有这些错误。修复时，也请解释每个错误的发生原因。

```js {expectedErrors: {'react-compiler': [11]}}
import { useState } from 'react';

export default function Scoreboard() {
  const [player, setPlayer] = useState({
    firstName: 'Ranjani',
    lastName: 'Shettar',
    score: 10,
  });

  function handlePlusClick() {
    player.score++;
  }

  function handleFirstNameChange(e) {
    setPlayer({
      ...player,
      firstName: e.target.value,
    });
  }

  function handleLastNameChange(e) {
    setPlayer({
      lastName: e.target.value
    });
  }

  return (
    <>
      <label>
        Score: <b>{player.score}</b>
        {' '}
        <button onClick={handlePlusClick}>
          +1
        </button>
      </label>
      <label>
        First name:
        <input
          value={player.firstName}
          onChange={handleFirstNameChange}
        />
      </label>
      <label>
        Last name:
        <input
          value={player.lastName}
          onChange={handleLastNameChange}
        />
      </label>
    </>
  );
}
```

```css
label { display: block; margin-bottom: 10px; }
input { margin-left: 5px; margin-bottom: 5px; }
```

:::info[交互示例]
[前往 React 官方文档完成挑战](https://react.dev/learn/updating-objects-in-state#fix-incorrect-state-updates)
:::

<details>
<summary>解答</summary>

下面的版本修复了两个错误：

```js
import { useState } from 'react';

export default function Scoreboard() {
  const [player, setPlayer] = useState({
    firstName: 'Ranjani',
    lastName: 'Shettar',
    score: 10,
  });

  function handlePlusClick() {
    setPlayer({
      ...player,
      score: player.score + 1,
    });
  }

  function handleFirstNameChange(e) {
    setPlayer({
      ...player,
      firstName: e.target.value,
    });
  }

  function handleLastNameChange(e) {
    setPlayer({
      ...player,
      lastName: e.target.value
    });
  }

  return (
    <>
      <label>
        Score: <b>{player.score}</b>
        {' '}
        <button onClick={handlePlusClick}>
          +1
        </button>
      </label>
      <label>
        First name:
        <input
          value={player.firstName}
          onChange={handleFirstNameChange}
        />
      </label>
      <label>
        Last name:
        <input
          value={player.lastName}
          onChange={handleLastNameChange}
        />
      </label>
    </>
  );
}
```

```css
label { display: block; }
input { margin-left: 5px; margin-bottom: 5px; }
```

:::info[交互示例]
[前往 React 官方文档查看解答](https://react.dev/learn/updating-objects-in-state#fix-incorrect-state-updates)
:::

`handlePlusClick` 的问题在于，它直接修改了 `player` 对象。结果，React 不知道需要重新渲染，所以没有更新屏幕上的分数。这就是为什么你编辑名字时，状态得到更新，导致触发一次重新渲染，同时*也*更新了屏幕上的分数。

`handleLastNameChange` 的问题在于，它没有将已有的 `...player` 字段复制到新对象中。这就是为什么编辑姓氏后，分数丢失了。

</details>

#### 找到并修复直接修改 {#find-and-fix-the-mutation}

一个固定背景上有一个可拖动的方块。你可以使用下拉选择框改变方块的颜色。

但这里存在一个错误。如果先移动方块，再改变它的颜色，背景（本不应该移动！）会“跳”到方块所在的位置。不过，这不应该发生：`Background` 的 `position` prop 被设为 `initialPosition`，即 `{ x: 0, y: 0 }`。为什么颜色发生变化后，背景也移动了？

找到并修复这个错误。

<details>
<summary>提示</summary>

如果某个东西发生意外改变，就存在直接修改。找到 `App.js` 中的直接修改并修复它。

</details>

```js {expectedErrors: {'react-compiler': [17]}} src/App.js
import { useState } from 'react';
import Background from './Background.js';
import Box from './Box.js';

const initialPosition = {
  x: 0,
  y: 0
};

export default function Canvas() {
  const [shape, setShape] = useState({
    color: 'orange',
    position: initialPosition
  });

  function handleMove(dx, dy) {
    shape.position.x += dx;
    shape.position.y += dy;
  }

  function handleColorChange(e) {
    setShape({
      ...shape,
      color: e.target.value
    });
  }

  return (
    <>
      <select
        value={shape.color}
        onChange={handleColorChange}
      >
        <option value="orange">orange</option>
        <option value="lightpink">lightpink</option>
        <option value="aliceblue">aliceblue</option>
      </select>
      <Background
        position={initialPosition}
      />
      <Box
        color={shape.color}
        position={shape.position}
        onMove={handleMove}
      >
        Drag me!
      </Box>
    </>
  );
}
```

```js src/Box.js
import { useState } from 'react';

export default function Box({
  children,
  color,
  position,
  onMove
}) {
  const [
    lastCoordinates,
    setLastCoordinates
  ] = useState(null);

  function handlePointerDown(e) {
    e.target.setPointerCapture(e.pointerId);
    setLastCoordinates({
      x: e.clientX,
      y: e.clientY,
    });
  }

  function handlePointerMove(e) {
    if (lastCoordinates) {
      setLastCoordinates({
        x: e.clientX,
        y: e.clientY,
      });
      const dx = e.clientX - lastCoordinates.x;
      const dy = e.clientY - lastCoordinates.y;
      onMove(dx, dy);
    }
  }

  function handlePointerUp(e) {
    setLastCoordinates(null);
  }

  return (
    <div
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      style={{
        width: 100,
        height: 100,
        cursor: 'grab',
        backgroundColor: color,
        position: 'absolute',
        border: '1px solid black',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        transform: `translate(
          ${position.x}px,
          ${position.y}px
        )`,
      }}
    >{children}</div>
  );
}
```

```js src/Background.js
export default function Background({
  position
}) {
  return (
    <div style={{
      position: 'absolute',
      transform: `translate(
        ${position.x}px,
        ${position.y}px
      )`,
      width: 250,
      height: 250,
      backgroundColor: 'rgba(200, 200, 0, 0.2)',
    }} />
  );
};
```

```css
body { height: 280px; }
select { margin-bottom: 10px; }
```

:::info[交互示例]
[前往 React 官方文档完成挑战](https://react.dev/learn/updating-objects-in-state#find-and-fix-the-mutation)
:::

<details>
<summary>解答</summary>

问题出在 `handleMove` 中的直接修改上。它修改了 `shape.position`，但这是与 `initialPosition` 所指向的同一个对象。所以形状和背景都发生了移动。（由于是直接修改，变化不会反映到屏幕上，直到另一次不相关的更新，即颜色更改，触发了重新渲染。）

修复方法是移除 `handleMove` 中的直接修改，并使用展开语法复制形状。注意，`+=` 属于直接修改，因此需要将其重写为普通的 `+` 运算。

```js src/App.js
import { useState } from 'react';
import Background from './Background.js';
import Box from './Box.js';

const initialPosition = {
  x: 0,
  y: 0
};

export default function Canvas() {
  const [shape, setShape] = useState({
    color: 'orange',
    position: initialPosition
  });

  function handleMove(dx, dy) {
    setShape({
      ...shape,
      position: {
        x: shape.position.x + dx,
        y: shape.position.y + dy,
      }
    });
  }

  function handleColorChange(e) {
    setShape({
      ...shape,
      color: e.target.value
    });
  }

  return (
    <>
      <select
        value={shape.color}
        onChange={handleColorChange}
      >
        <option value="orange">orange</option>
        <option value="lightpink">lightpink</option>
        <option value="aliceblue">aliceblue</option>
      </select>
      <Background
        position={initialPosition}
      />
      <Box
        color={shape.color}
        position={shape.position}
        onMove={handleMove}
      >
        Drag me!
      </Box>
    </>
  );
}
```

```js src/Box.js
import { useState } from 'react';

export default function Box({
  children,
  color,
  position,
  onMove
}) {
  const [
    lastCoordinates,
    setLastCoordinates
  ] = useState(null);

  function handlePointerDown(e) {
    e.target.setPointerCapture(e.pointerId);
    setLastCoordinates({
      x: e.clientX,
      y: e.clientY,
    });
  }

  function handlePointerMove(e) {
    if (lastCoordinates) {
      setLastCoordinates({
        x: e.clientX,
        y: e.clientY,
      });
      const dx = e.clientX - lastCoordinates.x;
      const dy = e.clientY - lastCoordinates.y;
      onMove(dx, dy);
    }
  }

  function handlePointerUp(e) {
    setLastCoordinates(null);
  }

  return (
    <div
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      style={{
        width: 100,
        height: 100,
        cursor: 'grab',
        backgroundColor: color,
        position: 'absolute',
        border: '1px solid black',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        transform: `translate(
          ${position.x}px,
          ${position.y}px
        )`,
      }}
    >{children}</div>
  );
}
```

```js src/Background.js
export default function Background({
  position
}) {
  return (
    <div style={{
      position: 'absolute',
      transform: `translate(
        ${position.x}px,
        ${position.y}px
      )`,
      width: 250,
      height: 250,
      backgroundColor: 'rgba(200, 200, 0, 0.2)',
    }} />
  );
};
```

```css
body { height: 280px; }
select { margin-bottom: 10px; }
```

:::info[交互示例]
[前往 React 官方文档查看解答](https://react.dev/learn/updating-objects-in-state#find-and-fix-the-mutation)
:::

</details>

#### 使用 Immer 更新一个对象 {#update-an-object-with-immer}

这是前一个挑战中那个存在错误的示例。这一次，请使用 Immer 修复直接修改。为了方便，`useImmer` 已经导入，所以只要改变 `shape` 状态变量，改用它即可。

```js {expectedErrors: {'react-compiler': [18]}} src/App.js
import { useState } from 'react';
import { useImmer } from 'use-immer';
import Background from './Background.js';
import Box from './Box.js';

const initialPosition = {
  x: 0,
  y: 0
};

export default function Canvas() {
  const [shape, setShape] = useState({
    color: 'orange',
    position: initialPosition
  });

  function handleMove(dx, dy) {
    shape.position.x += dx;
    shape.position.y += dy;
  }

  function handleColorChange(e) {
    setShape({
      ...shape,
      color: e.target.value
    });
  }

  return (
    <>
      <select
        value={shape.color}
        onChange={handleColorChange}
      >
        <option value="orange">orange</option>
        <option value="lightpink">lightpink</option>
        <option value="aliceblue">aliceblue</option>
      </select>
      <Background
        position={initialPosition}
      />
      <Box
        color={shape.color}
        position={shape.position}
        onMove={handleMove}
      >
        Drag me!
      </Box>
    </>
  );
}
```

```js src/Box.js
import { useState } from 'react';

export default function Box({
  children,
  color,
  position,
  onMove
}) {
  const [
    lastCoordinates,
    setLastCoordinates
  ] = useState(null);

  function handlePointerDown(e) {
    e.target.setPointerCapture(e.pointerId);
    setLastCoordinates({
      x: e.clientX,
      y: e.clientY,
    });
  }

  function handlePointerMove(e) {
    if (lastCoordinates) {
      setLastCoordinates({
        x: e.clientX,
        y: e.clientY,
      });
      const dx = e.clientX - lastCoordinates.x;
      const dy = e.clientY - lastCoordinates.y;
      onMove(dx, dy);
    }
  }

  function handlePointerUp(e) {
    setLastCoordinates(null);
  }

  return (
    <div
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      style={{
        width: 100,
        height: 100,
        cursor: 'grab',
        backgroundColor: color,
        position: 'absolute',
        border: '1px solid black',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        transform: `translate(
          ${position.x}px,
          ${position.y}px
        )`,
      }}
    >{children}</div>
  );
}
```

```js src/Background.js
export default function Background({
  position
}) {
  return (
    <div style={{
      position: 'absolute',
      transform: `translate(
        ${position.x}px,
        ${position.y}px
      )`,
      width: 250,
      height: 250,
      backgroundColor: 'rgba(200, 200, 0, 0.2)',
    }} />
  );
};
```

```css
body { height: 280px; }
select { margin-bottom: 10px; }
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
[前往 React 官方文档完成挑战](https://react.dev/learn/updating-objects-in-state#update-an-object-with-immer)
:::

<details>
<summary>解答</summary>

这是使用 Immer 重写的解答。注意事件处理函数虽然使用的是直接修改风格的写法，但错误并没有发生。这是因为在底层，Immer 永远不会直接修改已有的对象。

```js src/App.js
import { useImmer } from 'use-immer';
import Background from './Background.js';
import Box from './Box.js';

const initialPosition = {
  x: 0,
  y: 0
};

export default function Canvas() {
  const [shape, updateShape] = useImmer({
    color: 'orange',
    position: initialPosition
  });

  function handleMove(dx, dy) {
    updateShape(draft => {
      draft.position.x += dx;
      draft.position.y += dy;
    });
  }

  function handleColorChange(e) {
    updateShape(draft => {
      draft.color = e.target.value;
    });
  }

  return (
    <>
      <select
        value={shape.color}
        onChange={handleColorChange}
      >
        <option value="orange">orange</option>
        <option value="lightpink">lightpink</option>
        <option value="aliceblue">aliceblue</option>
      </select>
      <Background
        position={initialPosition}
      />
      <Box
        color={shape.color}
        position={shape.position}
        onMove={handleMove}
      >
        Drag me!
      </Box>
    </>
  );
}
```

```js src/Box.js
import { useState } from 'react';

export default function Box({
  children,
  color,
  position,
  onMove
}) {
  const [
    lastCoordinates,
    setLastCoordinates
  ] = useState(null);

  function handlePointerDown(e) {
    e.target.setPointerCapture(e.pointerId);
    setLastCoordinates({
      x: e.clientX,
      y: e.clientY,
    });
  }

  function handlePointerMove(e) {
    if (lastCoordinates) {
      setLastCoordinates({
        x: e.clientX,
        y: e.clientY,
      });
      const dx = e.clientX - lastCoordinates.x;
      const dy = e.clientY - lastCoordinates.y;
      onMove(dx, dy);
    }
  }

  function handlePointerUp(e) {
    setLastCoordinates(null);
  }

  return (
    <div
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      style={{
        width: 100,
        height: 100,
        cursor: 'grab',
        backgroundColor: color,
        position: 'absolute',
        border: '1px solid black',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        transform: `translate(
          ${position.x}px,
          ${position.y}px
        )`,
      }}
    >{children}</div>
  );
}
```

```js src/Background.js
export default function Background({
  position
}) {
  return (
    <div style={{
      position: 'absolute',
      transform: `translate(
        ${position.x}px,
        ${position.y}px
      )`,
      width: 250,
      height: 250,
      backgroundColor: 'rgba(200, 200, 0, 0.2)',
    }} />
  );
};
```

```css
body { height: 280px; }
select { margin-bottom: 10px; }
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
[前往 React 官方文档查看解答](https://react.dev/learn/updating-objects-in-state#update-an-object-with-immer)
:::

</details>
