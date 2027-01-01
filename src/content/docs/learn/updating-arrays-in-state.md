---
title: "更新状态中的数组"
slug: "learn/updating-arrays-in-state"
original: "https://react.dev/learn/updating-arrays-in-state"
sourceHash: "11d16293fef73a974b480d6521a62c9b22b3f3190840e7611d6cc7977c2ea0c4"
---

JavaScript 中的数组是可变的，但存入状态时应该将它们视为不可变。和对象一样，当你想更新状态中存储的数组时，需要创建一个新的数组（或复制已有的数组），然后将状态设置为新数组。

:::tip[你将学到]

- 如何添加、移除或更改 React 状态中数组的元素
- 如何更新数组中的对象
- 如何使用 Immer 减少数组复制的重复代码

:::

## 在不直接修改的情况下更新数组 {#updating-arrays-without-mutation}

在 JavaScript 中，数组只是另一种对象。[和对象一样](/zh-doc-react/learn/updating-objects-in-state/)，**你应该将 React 状态中的数组视为只读。** 这意味着，不应该使用类似 `arr[0] = 'bird'` 的写法重新赋值给数组中的元素，也不应该用 `push()` 和 `pop()` 等直接修改数组的方法。

相反，每次想要更新数组时，你都应该将一个*新的*数组传给状态设置函数。为此，你可以使用 `filter()` 和 `map()` 等不会直接修改原数组的方法，根据状态中的原数组创建一个新数组。然后将状态设置为得到的新数组。

下面是一个常见数组操作的参考表。处理 React 状态中的数组时，你需要避免使用左栏的方法，转而优先使用右栏的方法：

| 操作 | 避免使用（直接修改数组） | 优先使用（返回新数组） |
| --- | --- | --- |
| 添加 | `push`、`unshift` | `concat`、`[...arr]` 展开语法（[示例](#adding-to-an-array)） |
| 移除 | `pop`、`shift`、`splice` | `filter`、`slice`（[示例](#removing-from-an-array)） |
| 替换 | `splice`、`arr[i] = ...` 赋值 | `map`（[示例](#replacing-items-in-an-array)） |
| 排序 | `reverse`、`sort` | 先复制数组（[示例](#making-other-changes-to-an-array)） |

或者，你也可以[使用 Immer](#write-concise-update-logic-with-immer)，这样两栏的方法都可以使用。

:::warning[易错点]

遗憾的是，[ `slice`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/slice) 和 [`splice`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/splice) 名称很相像，作用却很不同：

- `slice` 允许你复制整个数组或其中的一部分。
- `splice` 会**直接修改**数组（插入或删除元素）。

在 React 中，你会更频繁地使用 `slice`（不要带上 `p`！），因为不希望直接修改状态中的对象或数组。[更新状态中的对象](/zh-doc-react/learn/updating-objects-in-state/)解释了何为直接修改，以及为什么不建议对状态这么做。

:::

### 向数组添加元素 {#adding-to-an-array}

`push()` 会直接修改数组，这不是你想要的：

```js
import { useState } from 'react';

let nextId = 0;

export default function List() {
  const [name, setName] = useState('');
  const [artists, setArtists] = useState([]);

  return (
    <>
      <h1>Inspiring sculptors:</h1>
      <input
        value={name}
        onChange={e => setName(e.target.value)}
      />
      <button onClick={() => {
        artists.push({
          id: nextId++,
          name: name,
        });
      }}>Add</button>
      <ul>
        {artists.map(artist => (
          <li key={artist.id}>{artist.name}</li>
        ))}
      </ul>
    </>
  );
}
```

```css
button { margin-left: 5px; }
```

:::info[交互示例]
[前往 React 官方文档运行示例](https://react.dev/learn/updating-arrays-in-state#adding-to-an-array)
:::

正确的做法是创建一个*新*数组，其中包含所有原有元素，*再加上*末尾的一个新元素。有多种方式可以实现这一点，但最简单的方式是使用 `...` [数组展开语法](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Spread_syntax#spread_in_array_literals)：

```js
setArtists( // Replace the state
  [ // with a new array
    ...artists, // that contains all the old items
    { id: nextId++, name: name } // and one new item at the end
  ]
);
```

现在它可以正确运行了：

```js
import { useState } from 'react';

let nextId = 0;

export default function List() {
  const [name, setName] = useState('');
  const [artists, setArtists] = useState([]);

  return (
    <>
      <h1>Inspiring sculptors:</h1>
      <input
        value={name}
        onChange={e => setName(e.target.value)}
      />
      <button onClick={() => {
        setArtists([
          ...artists,
          { id: nextId++, name: name }
        ]);
      }}>Add</button>
      <ul>
        {artists.map(artist => (
          <li key={artist.id}>{artist.name}</li>
        ))}
      </ul>
    </>
  );
}
```

```css
button { margin-left: 5px; }
```

:::info[交互示例]
[前往 React 官方文档运行示例](https://react.dev/learn/updating-arrays-in-state#adding-to-an-array)
:::

数组展开语法还允许你在前面插入元素，只需将该元素放在原有的 `...artists` *之前*：

```js
setArtists([
  { id: nextId++, name: name },
  ...artists // Put old items at the end
]);
```

这样，展开语法既能完成 `push()` 在数组末尾添加元素的工作，也能完成 `unshift()` 在数组开头添加元素的工作。去上面的沙盒中试试吧！

### 从数组移除元素 {#removing-from-an-array}

从数组移除某个元素最简单的方法，就是*将它过滤掉*。换句话说，你将生成一个不包含这个元素的新数组。为此，请使用 `filter` 方法，例如：

```js
import { useState } from 'react';

let initialArtists = [
  { id: 0, name: 'Marta Colvin Andrade' },
  { id: 1, name: 'Lamidi Olonade Fakeye'},
  { id: 2, name: 'Louise Nevelson'},
];

export default function List() {
  const [artists, setArtists] = useState(
    initialArtists
  );

  return (
    <>
      <h1>Inspiring sculptors:</h1>
      <ul>
        {artists.map(artist => (
          <li key={artist.id}>
            {artist.name}{' '}
            <button onClick={() => {
              setArtists(
                artists.filter(a =>
                  a.id !== artist.id
                )
              );
            }}>
              Delete
            </button>
          </li>
        ))}
      </ul>
    </>
  );
}
```

:::info[交互示例]
[前往 React 官方文档运行示例](https://react.dev/learn/updating-arrays-in-state#removing-from-an-array)
:::

多点击几次“Delete”按钮，看看它的点击处理函数。

```js
setArtists(
  artists.filter(a => a.id !== artist.id)
);
```

这里的 `artists.filter(a => a.id !== artist.id)` 表示“创建一个由那些 ID 与 `artist.id` 不同的 `artists` 组成的数组”。换句话说，每个艺术家的“Delete”按钮都会将*那位*艺术家从数组中过滤掉，然后使用得到的数组请求一次重新渲染。注意，`filter` 不会修改原数组。

### 转换数组 {#transforming-an-array}

如果你想改变数组中的部分或全部元素，可以使用 `map()` 创建一个**新**数组。你传给 `map` 的函数可以根据每个元素的数据或索引（或两者），决定如何处理该元素。

在下面这个示例中，一个数组保存了两个圆形和一个正方形的坐标。点击按钮时，仅将两个圆形向下移动 50 像素。它使用 `map()` 生成一个新的数据数组来做到这一点：

```js
import { useState } from 'react';

let initialShapes = [
  { id: 0, type: 'circle', x: 50, y: 100 },
  { id: 1, type: 'square', x: 150, y: 100 },
  { id: 2, type: 'circle', x: 250, y: 100 },
];

export default function ShapeEditor() {
  const [shapes, setShapes] = useState(
    initialShapes
  );

  function handleClick() {
    const nextShapes = shapes.map(shape => {
      if (shape.type === 'square') {
        // No change
        return shape;
      } else {
        // Return a new circle 50px below
        return {
          ...shape,
          y: shape.y + 50,
        };
      }
    });
    // Re-render with the new array
    setShapes(nextShapes);
  }

  return (
    <>
      <button onClick={handleClick}>
        Move circles down!
      </button>
      {shapes.map(shape => (
        <div
          key={shape.id}
          style={{
          background: 'purple',
          position: 'absolute',
          left: shape.x,
          top: shape.y,
          borderRadius:
            shape.type === 'circle'
              ? '50%' : '',
          width: 20,
          height: 20,
        }} />
      ))}
    </>
  );
}
```

```css
body { height: 300px; }
```

:::info[交互示例]
[前往 React 官方文档运行示例](https://react.dev/learn/updating-arrays-in-state#transforming-an-array)
:::

### 替换数组中的元素 {#replacing-items-in-an-array}

替换数组中的一个或多个元素尤其常见。类似 `arr[0] = 'bird'` 的赋值会直接修改原数组，因此同样应该改用 `map`。

要替换某个元素，可以用 `map` 创建一个新数组。在传给 `map` 的函数中，你将通过第二个参数接收元素索引。用它决定返回原有元素（第一个参数）还是其他内容：

```js
import { useState } from 'react';

let initialCounters = [
  0, 0, 0
];

export default function CounterList() {
  const [counters, setCounters] = useState(
    initialCounters
  );

  function handleIncrementClick(index) {
    const nextCounters = counters.map((c, i) => {
      if (i === index) {
        // Increment the clicked counter
        return c + 1;
      } else {
        // The rest haven't changed
        return c;
      }
    });
    setCounters(nextCounters);
  }

  return (
    <ul>
      {counters.map((counter, i) => (
        <li key={i}>
          {counter}
          <button onClick={() => {
            handleIncrementClick(i);
          }}>+1</button>
        </li>
      ))}
    </ul>
  );
}
```

```css
button { margin: 5px; }
```

:::info[交互示例]
[前往 React 官方文档运行示例](https://react.dev/learn/updating-arrays-in-state#replacing-items-in-an-array)
:::

### 向数组插入元素 {#inserting-into-an-array}

有时，你想在并非开头也非末尾的某个特定位置插入元素。这可以通过 `...` 数组展开语法配合 `slice()` 方法实现。`slice()` 方法允许你截取数组的一段。要插入元素，你需要创建一个数组，依次展开插入点*之前*的部分、放入新元素，再展开原数组的剩余部分。

在这个示例中，Insert 按钮总是在索引 `1` 处插入元素：

```js
import { useState } from 'react';

let nextId = 3;
const initialArtists = [
  { id: 0, name: 'Marta Colvin Andrade' },
  { id: 1, name: 'Lamidi Olonade Fakeye'},
  { id: 2, name: 'Louise Nevelson'},
];

export default function List() {
  const [name, setName] = useState('');
  const [artists, setArtists] = useState(
    initialArtists
  );

  function handleClick() {
    const insertAt = 1; // Could be any index
    const nextArtists = [
      // Items before the insertion point:
      ...artists.slice(0, insertAt),
      // New item:
      { id: nextId++, name: name },
      // Items after the insertion point:
      ...artists.slice(insertAt)
    ];
    setArtists(nextArtists);
    setName('');
  }

  return (
    <>
      <h1>Inspiring sculptors:</h1>
      <input
        value={name}
        onChange={e => setName(e.target.value)}
      />
      <button onClick={handleClick}>
        Insert
      </button>
      <ul>
        {artists.map(artist => (
          <li key={artist.id}>{artist.name}</li>
        ))}
      </ul>
    </>
  );
}
```

```css
button { margin-left: 5px; }
```

:::info[交互示例]
[前往 React 官方文档运行示例](https://react.dev/learn/updating-arrays-in-state#inserting-into-an-array)
:::

### 对数组进行其他更改 {#making-other-changes-to-an-array}

有些操作单独使用展开语法以及 `map()`、`filter()` 等非直接修改方法无法实现。例如，你可能想反转或排序一个数组。JavaScript 的 `reverse()` 和 `sort()` 方法会直接修改原数组，因此不能直接使用。

**不过，你可以先复制数组，再对副本执行更改。**

例如：

```js
import { useState } from 'react';

const initialList = [
  { id: 0, title: 'Big Bellies' },
  { id: 1, title: 'Lunar Landscape' },
  { id: 2, title: 'Terracotta Army' },
];

export default function List() {
  const [list, setList] = useState(initialList);

  function handleClick() {
    const nextList = [...list];
    nextList.reverse();
    setList(nextList);
  }

  return (
    <>
      <button onClick={handleClick}>
        Reverse
      </button>
      <ul>
        {list.map(artwork => (
          <li key={artwork.id}>{artwork.title}</li>
        ))}
      </ul>
    </>
  );
}
```

:::info[交互示例]
[前往 React 官方文档运行示例](https://react.dev/learn/updating-arrays-in-state#making-other-changes-to-an-array)
:::

这里，你先通过 `[...list]` 展开语法创建一个原数组的副本。现在有了一个副本，就可以使用 `nextList.reverse()` 或 `nextList.sort()` 等直接修改方法，甚至可以使用 `nextList[0] = "something"` 给单个元素赋值。

然而，**即使复制了数组，也不能直接修改它*内部*已经存在的元素。** 这是因为复制是浅层的，新数组包含的是和原数组相同的元素。因此，如果修改复制数组内的一个对象，你就是在直接修改已有的状态。例如，像下面这样的代码是有问题的：

```js
const nextList = [...list];
nextList[0].seen = true; // Problem: mutates list[0]
setList(nextList);
```

虽然 `nextList` 和 `list` 是两个不同的数组，但 **`nextList[0]` 和 `list[0]` 指向同一个对象。** 所以，通过改变 `nextList[0].seen`，你也同时改变了 `list[0].seen`。这是对状态的直接修改，应该避免！可以用与[更新嵌套 JavaScript 对象](/zh-doc-react/learn/updating-objects-in-state/#updating-a-nested-object)相似的方法解决这个问题：复制希望更改的具体元素，而不是直接修改它们。下面介绍具体方法。

## 更新数组中的对象 {#updating-objects-inside-arrays}

对象并不*真的*位于数组的“内部”。在代码中它们可能看起来位于“内部”，但数组中的每个对象都是独立的值，数组只是“指向”这些对象。这就是为什么改变 `list[0]` 之类的嵌套字段时需要谨慎。另一个人的艺术品列表可能也指向数组中的同一个元素！

**更新嵌套状态时，需要从希望更新的位置开始，一路向上复制，直至最顶层。** 我们来看看它是如何运作的。

在下面的示例中，两个独立的艺术品列表具有相同的初始状态。它们本应该互相隔离，但由于某处直接修改，它们意外共享了状态，导致勾选一个列表中的复选框会影响到另一个列表：

```js
import { useState } from 'react';

let nextId = 3;
const initialList = [
  { id: 0, title: 'Big Bellies', seen: false },
  { id: 1, title: 'Lunar Landscape', seen: false },
  { id: 2, title: 'Terracotta Army', seen: true },
];

export default function BucketList() {
  const [myList, setMyList] = useState(initialList);
  const [yourList, setYourList] = useState(
    initialList
  );

  function handleToggleMyList(artworkId, nextSeen) {
    const myNextList = [...myList];
    const artwork = myNextList.find(
      a => a.id === artworkId
    );
    artwork.seen = nextSeen;
    setMyList(myNextList);
  }

  function handleToggleYourList(artworkId, nextSeen) {
    const yourNextList = [...yourList];
    const artwork = yourNextList.find(
      a => a.id === artworkId
    );
    artwork.seen = nextSeen;
    setYourList(yourNextList);
  }

  return (
    <>
      <h1>Art Bucket List</h1>
      <h2>My list of art to see:</h2>
      <ItemList
        artworks={myList}
        onToggle={handleToggleMyList} />
      <h2>Your list of art to see:</h2>
      <ItemList
        artworks={yourList}
        onToggle={handleToggleYourList} />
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

:::info[交互示例]
[前往 React 官方文档运行示例](https://react.dev/learn/updating-arrays-in-state#updating-objects-inside-arrays)
:::

问题出在像这样的代码上：

```js
const myNextList = [...myList];
const artwork = myNextList.find(a => a.id === artworkId);
artwork.seen = nextSeen; // Problem: mutates an existing item
setMyList(myNextList);
```

尽管 `myNextList` 数组本身是新的，*但其中的元素本身*与原始的 `myList` 数组里的元素是相同的。因此，修改 `artwork.seen` 时改变的是*原来的*艺术品元素。这个艺术品元素也存在于 `yourList` 中，因此产生了错误。这类错误可能很难思考清楚，但好在只要避免直接修改状态，它们就会消失。

**可以使用 `map` 将旧元素替换为它更新后的版本，又不产生直接修改。**

```js
setMyList(myList.map(artwork => {
  if (artwork.id === artworkId) {
    // Create a *new* object with changes
    return { ...artwork, seen: nextSeen };
  } else {
    // No changes
    return artwork;
  }
}));
```

这里的 `...` 是用来[创建对象副本](/zh-doc-react/learn/updating-objects-in-state/#copying-objects-with-the-spread-syntax)的对象展开语法。

采用这种方法，不会直接修改任何已有的状态元素，错误也就修复了：

```js
import { useState } from 'react';

let nextId = 3;
const initialList = [
  { id: 0, title: 'Big Bellies', seen: false },
  { id: 1, title: 'Lunar Landscape', seen: false },
  { id: 2, title: 'Terracotta Army', seen: true },
];

export default function BucketList() {
  const [myList, setMyList] = useState(initialList);
  const [yourList, setYourList] = useState(
    initialList
  );

  function handleToggleMyList(artworkId, nextSeen) {
    setMyList(myList.map(artwork => {
      if (artwork.id === artworkId) {
        // Create a *new* object with changes
        return { ...artwork, seen: nextSeen };
      } else {
        // No changes
        return artwork;
      }
    }));
  }

  function handleToggleYourList(artworkId, nextSeen) {
    setYourList(yourList.map(artwork => {
      if (artwork.id === artworkId) {
        // Create a *new* object with changes
        return { ...artwork, seen: nextSeen };
      } else {
        // No changes
        return artwork;
      }
    }));
  }

  return (
    <>
      <h1>Art Bucket List</h1>
      <h2>My list of art to see:</h2>
      <ItemList
        artworks={myList}
        onToggle={handleToggleMyList} />
      <h2>Your list of art to see:</h2>
      <ItemList
        artworks={yourList}
        onToggle={handleToggleYourList} />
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

:::info[交互示例]
[前往 React 官方文档运行示例](https://react.dev/learn/updating-arrays-in-state#updating-objects-inside-arrays)
:::

一般来说，**你应该只直接修改刚刚创建的对象。** 如果插入的是一件*新的*艺术品，你可以直接修改它。但如果处理的对象已经存在于状态中，就需要创建副本。

### 使用 Immer 编写简洁的更新逻辑 {#write-concise-update-logic-with-immer}

在不进行直接修改的情况下更新嵌套数组，可能会产生一些重复代码。[和对象一样](/zh-doc-react/learn/updating-objects-in-state/#write-concise-update-logic-with-immer)：

- 通常而言，你不应该需要更新嵌套超过几层的状态。如果状态对象嵌套很深，可以考虑[重新组织它们的结构](/zh-doc-react/learn/choosing-the-state-structure/#avoid-deeply-nested-state)，使其扁平化。
- 如果不想改变状态结构，可以使用 [Immer](https://github.com/immerjs/use-immer)，它允许你使用方便的直接修改风格语法，并代你生成所需的副本。

这是使用 Immer 重写的艺术品愿望清单示例：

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
  const [myList, updateMyList] = useImmer(
    initialList
  );
  const [yourList, updateYourList] = useImmer(
    initialList
  );

  function handleToggleMyList(id, nextSeen) {
    updateMyList(draft => {
      const artwork = draft.find(a =>
        a.id === id
      );
      artwork.seen = nextSeen;
    });
  }

  function handleToggleYourList(artworkId, nextSeen) {
    updateYourList(draft => {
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
        artworks={myList}
        onToggle={handleToggleMyList} />
      <h2>Your list of art to see:</h2>
      <ItemList
        artworks={yourList}
        onToggle={handleToggleYourList} />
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
[前往 React 官方文档运行示例](https://react.dev/learn/updating-arrays-in-state#write-concise-update-logic-with-immer)
:::

注意使用 Immer 后，**像 `artwork.seen = nextSeen` 这样的直接修改就没有问题了：**

```js
updateMyTodos(draft => {
  const artwork = draft.find(a => a.id === artworkId);
  artwork.seen = nextSeen;
});
```

这是因为你不是在直接修改*原有*的状态，而是在直接修改 Immer 提供的特殊 `draft` 对象。同样，可以对 `draft` 的内容使用 `push()` 和 `pop()` 等直接修改方法。

在底层，Immer 总会根据你对 `draft` 所做的更改，从头构建下一状态。这让事件处理函数十分简洁，而且永远不会直接修改状态。

:::tip[小结]

- 可以将数组放入状态中，但不能直接改变它们。
- 不要直接修改数组，而应该创建一个*新的*版本，并将状态更新为新数组。
- 可以使用 `[...arr, newItem]` 数组展开语法创建包含新元素的数组。
- 可以使用 `filter()` 和 `map()` 创建经过过滤或转换的新数组。
- 可以使用 Immer 让代码保持简洁。

:::

## 试试这些挑战

#### 更新购物车中的商品 {#update-an-item-in-the-shopping-cart}

填写 `handleIncreaseClick` 的逻辑，使按下“+”后对应的数字增加：

```js
import { useState } from 'react';

const initialProducts = [{
  id: 0,
  name: 'Baklava',
  count: 1,
}, {
  id: 1,
  name: 'Cheese',
  count: 5,
}, {
  id: 2,
  name: 'Spaghetti',
  count: 2,
}];

export default function ShoppingCart() {
  const [
    products,
    setProducts
  ] = useState(initialProducts)

  function handleIncreaseClick(productId) {

  }

  return (
    <ul>
      {products.map(product => (
        <li key={product.id}>
          {product.name}
          {' '}
          (<b>{product.count}</b>)
          <button onClick={() => {
            handleIncreaseClick(product.id);
          }}>
            +
          </button>
        </li>
      ))}
    </ul>
  );
}
```

```css
button { margin: 5px; }
```

:::info[交互示例]
[前往 React 官方文档完成挑战](https://react.dev/learn/updating-arrays-in-state#update-an-item-in-the-shopping-cart)
:::

<details>
<summary>解答</summary>

可以用 `map` 函数创建一个新数组，再使用 `...` 对象展开语法，为新数组创建发生变化的对象的副本：

```js
import { useState } from 'react';

const initialProducts = [{
  id: 0,
  name: 'Baklava',
  count: 1,
}, {
  id: 1,
  name: 'Cheese',
  count: 5,
}, {
  id: 2,
  name: 'Spaghetti',
  count: 2,
}];

export default function ShoppingCart() {
  const [
    products,
    setProducts
  ] = useState(initialProducts)

  function handleIncreaseClick(productId) {
    setProducts(products.map(product => {
      if (product.id === productId) {
        return {
          ...product,
          count: product.count + 1
        };
      } else {
        return product;
      }
    }))
  }

  return (
    <ul>
      {products.map(product => (
        <li key={product.id}>
          {product.name}
          {' '}
          (<b>{product.count}</b>)
          <button onClick={() => {
            handleIncreaseClick(product.id);
          }}>
            +
          </button>
        </li>
      ))}
    </ul>
  );
}
```

```css
button { margin: 5px; }
```

:::info[交互示例]
[前往 React 官方文档查看解答](https://react.dev/learn/updating-arrays-in-state#update-an-item-in-the-shopping-cart)
:::

</details>

#### 从购物车移除一个商品 {#remove-an-item-from-the-shopping-cart}

这个购物车的“+”按钮能够正常工作，但“–”按钮没有任何功能。你需要给它添加事件处理函数，让点击时减少对应商品的 `count`。如果数量为 1 时按下“–”，该商品应该自动从购物车中移除。确保数量永远不会显示 0。

```js
import { useState } from 'react';

const initialProducts = [{
  id: 0,
  name: 'Baklava',
  count: 1,
}, {
  id: 1,
  name: 'Cheese',
  count: 5,
}, {
  id: 2,
  name: 'Spaghetti',
  count: 2,
}];

export default function ShoppingCart() {
  const [
    products,
    setProducts
  ] = useState(initialProducts)

  function handleIncreaseClick(productId) {
    setProducts(products.map(product => {
      if (product.id === productId) {
        return {
          ...product,
          count: product.count + 1
        };
      } else {
        return product;
      }
    }))
  }

  return (
    <ul>
      {products.map(product => (
        <li key={product.id}>
          {product.name}
          {' '}
          (<b>{product.count}</b>)
          <button onClick={() => {
            handleIncreaseClick(product.id);
          }}>
            +
          </button>
          <button>
            –
          </button>
        </li>
      ))}
    </ul>
  );
}
```

```css
button { margin: 5px; }
```

:::info[交互示例]
[前往 React 官方文档完成挑战](https://react.dev/learn/updating-arrays-in-state#remove-an-item-from-the-shopping-cart)
:::

<details>
<summary>解答</summary>

可以先用 `map` 生成一个新数组，再用 `filter` 移除 `count` 被设为 `0` 的那些商品：

```js
import { useState } from 'react';

const initialProducts = [{
  id: 0,
  name: 'Baklava',
  count: 1,
}, {
  id: 1,
  name: 'Cheese',
  count: 5,
}, {
  id: 2,
  name: 'Spaghetti',
  count: 2,
}];

export default function ShoppingCart() {
  const [
    products,
    setProducts
  ] = useState(initialProducts)

  function handleIncreaseClick(productId) {
    setProducts(products.map(product => {
      if (product.id === productId) {
        return {
          ...product,
          count: product.count + 1
        };
      } else {
        return product;
      }
    }))
  }

  function handleDecreaseClick(productId) {
    let nextProducts = products.map(product => {
      if (product.id === productId) {
        return {
          ...product,
          count: product.count - 1
        };
      } else {
        return product;
      }
    });
    nextProducts = nextProducts.filter(p =>
      p.count > 0
    );
    setProducts(nextProducts)
  }

  return (
    <ul>
      {products.map(product => (
        <li key={product.id}>
          {product.name}
          {' '}
          (<b>{product.count}</b>)
          <button onClick={() => {
            handleIncreaseClick(product.id);
          }}>
            +
          </button>
          <button onClick={() => {
            handleDecreaseClick(product.id);
          }}>
            –
          </button>
        </li>
      ))}
    </ul>
  );
}
```

```css
button { margin: 5px; }
```

:::info[交互示例]
[前往 React 官方文档查看解答](https://react.dev/learn/updating-arrays-in-state#remove-an-item-from-the-shopping-cart)
:::

</details>

#### 使用非直接修改方法修复所有直接修改 {#fix-the-mutations-using-non-mutative-methods}

在这个示例中，`App.js` 中的所有事件处理函数都使用了直接修改。因此，编辑和删除待办事项都不起作用。使用非直接修改方法重写 `handleAddTodo`、`handleChangeTodo` 和 `handleDeleteTodo`：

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
  const [todos, setTodos] = useState(
    initialTodos
  );

  function handleAddTodo(title) {
    todos.push({
      id: nextId++,
      title: title,
      done: false
    });
  }

  function handleChangeTodo(nextTodo) {
    const todo = todos.find(t =>
      t.id === nextTodo.id
    );
    todo.title = nextTodo.title;
    todo.done = nextTodo.done;
  }

  function handleDeleteTodo(todoId) {
    const index = todos.findIndex(t =>
      t.id === todoId
    );
    todos.splice(index, 1);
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
[前往 React 官方文档完成挑战](https://react.dev/learn/updating-arrays-in-state#fix-the-mutations-using-non-mutative-methods)
:::

<details>
<summary>解答</summary>

在 `handleAddTodo` 中，可以使用数组展开语法。在 `handleChangeTodo` 中，可以使用 `map` 创建新数组。在 `handleDeleteTodo` 中，可以使用 `filter` 创建新数组。现在列表可以正确工作了：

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
  const [todos, setTodos] = useState(
    initialTodos
  );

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
[前往 React 官方文档查看解答](https://react.dev/learn/updating-arrays-in-state#fix-the-mutations-using-non-mutative-methods)
:::

</details>

#### 使用 Immer 修复所有直接修改 {#fix-the-mutations-using-immer}

这是与上一个挑战相同的示例。这一次，请使用 Immer 修复这些直接修改。为了方便，`useImmer` 已经导入，所以只要改变 `todos` 状态变量，让它改用 `useImmer` 即可。

```js src/App.js
import { useState } from 'react';
import { useImmer } from 'use-immer';
import AddTodo from './AddTodo.js';
import TaskList from './TaskList.js';

let nextId = 3;
const initialTodos = [
  { id: 0, title: 'Buy milk', done: true },
  { id: 1, title: 'Eat tacos', done: false },
  { id: 2, title: 'Brew tea', done: false },
];

export default function TaskApp() {
  const [todos, setTodos] = useState(
    initialTodos
  );

  function handleAddTodo(title) {
    todos.push({
      id: nextId++,
      title: title,
      done: false
    });
  }

  function handleChangeTodo(nextTodo) {
    const todo = todos.find(t =>
      t.id === nextTodo.id
    );
    todo.title = nextTodo.title;
    todo.done = nextTodo.done;
  }

  function handleDeleteTodo(todoId) {
    const index = todos.findIndex(t =>
      t.id === todoId
    );
    todos.splice(index, 1);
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
[前往 React 官方文档完成挑战](https://react.dev/learn/updating-arrays-in-state#fix-the-mutations-using-immer)
:::

<details>
<summary>解答</summary>

使用 Immer 时，你可以按直接修改的方式编写代码，只要直接修改的只是 Immer 提供给你的 `draft` 的各个部分。在这里，所有直接修改都在 `draft` 上执行，所以代码可以正常工作：

```js src/App.js
import { useState } from 'react';
import { useImmer } from 'use-immer';
import AddTodo from './AddTodo.js';
import TaskList from './TaskList.js';

let nextId = 3;
const initialTodos = [
  { id: 0, title: 'Buy milk', done: true },
  { id: 1, title: 'Eat tacos', done: false },
  { id: 2, title: 'Brew tea', done: false },
];

export default function TaskApp() {
  const [todos, updateTodos] = useImmer(
    initialTodos
  );

  function handleAddTodo(title) {
    updateTodos(draft => {
      draft.push({
        id: nextId++,
        title: title,
        done: false
      });
    });
  }

  function handleChangeTodo(nextTodo) {
    updateTodos(draft => {
      const todo = draft.find(t =>
        t.id === nextTodo.id
      );
      todo.title = nextTodo.title;
      todo.done = nextTodo.done;
    });
  }

  function handleDeleteTodo(todoId) {
    updateTodos(draft => {
      const index = draft.findIndex(t =>
        t.id === todoId
      );
      draft.splice(index, 1);
    });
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
[前往 React 官方文档查看解答](https://react.dev/learn/updating-arrays-in-state#fix-the-mutations-using-immer)
:::

此外，你也可以在 Immer 中混合搭配直接修改和非直接修改方法。

例如，在这个版本中，`handleAddTodo` 通过直接修改 Immer 的 `draft` 实现，而 `handleChangeTodo` 和 `handleDeleteTodo` 则使用了非直接修改方法 `map` 和 `filter`：

```js src/App.js
import { useState } from 'react';
import { useImmer } from 'use-immer';
import AddTodo from './AddTodo.js';
import TaskList from './TaskList.js';

let nextId = 3;
const initialTodos = [
  { id: 0, title: 'Buy milk', done: true },
  { id: 1, title: 'Eat tacos', done: false },
  { id: 2, title: 'Brew tea', done: false },
];

export default function TaskApp() {
  const [todos, updateTodos] = useImmer(
    initialTodos
  );

  function handleAddTodo(title) {
    updateTodos(draft => {
      draft.push({
        id: nextId++,
        title: title,
        done: false
      });
    });
  }

  function handleChangeTodo(nextTodo) {
    updateTodos(todos.map(todo => {
      if (todo.id === nextTodo.id) {
        return nextTodo;
      } else {
        return todo;
      }
    }));
  }

  function handleDeleteTodo(todoId) {
    updateTodos(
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
[前往 React 官方文档查看解答](https://react.dev/learn/updating-arrays-in-state#fix-the-mutations-using-immer)
:::

使用 Immer，你可以为每一种情况选择最自然的写法。

</details>
