---
title: "添加交互"
slug: "learn/adding-interactivity"
original: "https://react.dev/learn/adding-interactivity"
sourceHash: "b347ee369113bea136ade3a44c470002cad6cde92c14fc16578a5727caa7992e"
---

屏幕上的一些内容会随着用户输入而更新。例如，点击图片轮播图可以切换当前展示的图片。在 React 中，随时间变化的数据叫作 *状态（state）*。你可以为任何组件添加状态，并在需要时更新它。在本章，你将学习如何编写能够处理交互、更新自身状态，并随时间显示不同内容的组件。

:::tip[你将学到]

- [如何处理用户发起的事件](/zh-doc-react/learn/responding-to-events/)
- [如何借助状态让组件“记住”信息](/zh-doc-react/learn/state-a-components-memory/)
- [React 如何分两个阶段更新 UI](/zh-doc-react/learn/render-and-commit/)
- [为什么改变状态后它不会立即更新](/zh-doc-react/learn/state-as-a-snapshot/)
- [如何让多次状态更新排队](/zh-doc-react/learn/queueing-a-series-of-state-updates/)
- [如何更新状态中的对象](/zh-doc-react/learn/updating-objects-in-state/)
- [如何更新状态中的数组](/zh-doc-react/learn/updating-arrays-in-state/)

:::

## 响应事件 {#responding-to-events}

React 允许你给 JSX 添加 *事件处理函数（event handler）*。事件处理函数是你自己编写的函数，当用户点击、悬停或聚焦表单输入框等交互发生时，它就会执行。

像 `<button>` 这样的内置组件仅支持 `onClick` 等浏览器内置事件。不过，你也可以创建自己的组件，并为它们的事件处理函数 props 任意选择适合业务的名称。

```js
export default function App() {
  return (
    <Toolbar
      onPlayMovie={() => alert('Playing!')}
      onUploadImage={() => alert('Uploading!')}
    />
  );
}

function Toolbar({ onPlayMovie, onUploadImage }) {
  return (
    <div>
      <Button onClick={onPlayMovie}>
        Play Movie
      </Button>
      <Button onClick={onUploadImage}>
        Upload Image
      </Button>
    </div>
  );
}

function Button({ onClick, children }) {
  return (
    <button onClick={onClick}>
      {children}
    </button>
  );
}
```

```css
button { margin-right: 10px; }
```

:::info[交互示例]
[前往 React 官方文档运行示例](https://react.dev/learn/adding-interactivity#responding-to-events)
:::

阅读 **[响应事件](/zh-doc-react/learn/responding-to-events/)**，了解如何添加事件处理函数。

## 状态：组件的记忆 {#state-a-components-memory}

组件通常要根据交互改变屏幕上的内容。在表单中输入文字应该更新输入框；点击轮播图的“下一张”应该切换显示的图片；点击“购买”应该将商品放进购物车。组件需要能够“记住”当前的输入值、当前图片以及购物车。在 React 中，这种专属于组件的记忆叫作 *状态（state）*。

你可以使用 [`useState`](/zh-doc-react/reference/react/useState/) Hook 给组件添加状态。*Hook* 是一种特殊的函数，允许组件使用 React 的功能（状态就是其中之一）。`useState` Hook 让你声明一个状态变量。它接受初始状态，并返回一对值：当前状态和用于更新它的状态设置函数。

```js
const [index, setIndex] = useState(0);
const [showMore, setShowMore] = useState(false);
```

下面展示了图片轮播图如何在点击时使用和更新状态：

```js
import { useState } from 'react';
import { sculptureList } from './data.js';

export default function Gallery() {
  const [index, setIndex] = useState(0);
  const [showMore, setShowMore] = useState(false);
  const hasNext = index < sculptureList.length - 1;

  function handleNextClick() {
    if (hasNext) {
      setIndex(index + 1);
    } else {
      setIndex(0);
    }
  }

  function handleMoreClick() {
    setShowMore(!showMore);
  }

  let sculpture = sculptureList[index];
  return (
    <>
      <button onClick={handleNextClick}>
        Next
      </button>
      <h2>
        <i>{sculpture.name} </i>
        by {sculpture.artist}
      </h2>
      <h3>
        ({index + 1} of {sculptureList.length})
      </h3>
      <button onClick={handleMoreClick}>
        {showMore ? 'Hide' : 'Show'} details
      </button>
      {showMore && <p>{sculpture.description}</p>}
      <img
        src={sculpture.url}
        alt={sculpture.alt}
      />
    </>
  );
}
```

```js src/data.js
export const sculptureList = [{
  name: 'Homenaje a la Neurocirugía',
  artist: 'Marta Colvin Andrade',
  description: 'Although Colvin is predominantly known for abstract themes that allude to pre-Hispanic symbols, this gigantic sculpture, an homage to neurosurgery, is one of her most recognizable public art pieces.',
  url: 'https://react.dev/images/docs/scientists/Mx7dA2Y.jpg',
  alt: 'A bronze statue of two crossed hands delicately holding a human brain in their fingertips.'
}, {
  name: 'Floralis Genérica',
  artist: 'Eduardo Catalano',
  description: 'This enormous (75 ft. or 23m) silver flower is located in Buenos Aires. It is designed to move, closing its petals in the evening or when strong winds blow and opening them in the morning.',
  url: 'https://react.dev/images/docs/scientists/ZF6s192m.jpg',
  alt: 'A gigantic metallic flower sculpture with reflective mirror-like petals and strong stamens.'
}, {
  name: 'Eternal Presence',
  artist: 'John Woodrow Wilson',
  description: 'Wilson was known for his preoccupation with equality, social justice, as well as the essential and spiritual qualities of humankind. This massive (7ft. or 2,13m) bronze represents what he described as "a symbolic Black presence infused with a sense of universal humanity."',
  url: 'https://react.dev/images/docs/scientists/aTtVpES.jpg',
  alt: 'The sculpture depicting a human head seems ever-present and solemn. It radiates calm and serenity.'
}, {
  name: 'Moai',
  artist: 'Unknown Artist',
  description: 'Located on the Easter Island, there are 1,000 moai, or extant monumental statues, created by the early Rapa Nui people, which some believe represented deified ancestors.',
  url: 'https://react.dev/images/docs/scientists/RCwLEoQm.jpg',
  alt: 'Three monumental stone busts with the heads that are disproportionately large with somber faces.'
}, {
  name: 'Blue Nana',
  artist: 'Niki de Saint Phalle',
  description: 'The Nanas are triumphant creatures, symbols of femininity and maternity. Initially, Saint Phalle used fabric and found objects for the Nanas, and later on introduced polyester to achieve a more vibrant effect.',
  url: 'https://react.dev/images/docs/scientists/Sd1AgUOm.jpg',
  alt: 'A large mosaic sculpture of a whimsical dancing female figure in a colorful costume emanating joy.'
}, {
  name: 'Ultimate Form',
  artist: 'Barbara Hepworth',
  description: 'This abstract bronze sculpture is a part of The Family of Man series located at Yorkshire Sculpture Park. Hepworth chose not to create literal representations of the world but developed abstract forms inspired by people and landscapes.',
  url: 'https://react.dev/images/docs/scientists/2heNQDcm.jpg',
  alt: 'A tall sculpture made of three elements stacked on each other reminding of a human figure.'
}, {
  name: 'Cavaliere',
  artist: 'Lamidi Olonade Fakeye',
  description: "Descended from four generations of woodcarvers, Fakeye's work blended traditional and contemporary Yoruba themes.",
  url: 'https://react.dev/images/docs/scientists/wIdGuZwm.png',
  alt: 'An intricate wood sculpture of a warrior with a focused face on a horse adorned with patterns.'
}, {
  name: 'Big Bellies',
  artist: 'Alina Szapocznikow',
  description: "Szapocznikow is known for her sculptures of the fragmented body as a metaphor for the fragility and impermanence of youth and beauty. This sculpture depicts two very realistic large bellies stacked on top of each other, each around five feet (1,5m) tall.",
  url: 'https://react.dev/images/docs/scientists/AlHTAdDm.jpg',
  alt: 'The sculpture reminds a cascade of folds, quite different from bellies in classical sculptures.'
}, {
  name: 'Terracotta Army',
  artist: 'Unknown Artist',
  description: 'The Terracotta Army is a collection of terracotta sculptures depicting the armies of Qin Shi Huang, the first Emperor of China. The army consisted of more than 8,000 soldiers, 130 chariots with 520 horses, and 150 cavalry horses.',
  url: 'https://react.dev/images/docs/scientists/HMFmH6m.jpg',
  alt: '12 terracotta sculptures of solemn warriors, each with a unique facial expression and armor.'
}, {
  name: 'Lunar Landscape',
  artist: 'Louise Nevelson',
  description: 'Nevelson was known for scavenging objects from New York City debris, which she would later assemble into monumental constructions. In this one, she used disparate parts like a bedpost, juggling pin, and seat fragment, nailing and gluing them into boxes that reflect the influence of Cubism’s geometric abstraction of space and form.',
  url: 'https://react.dev/images/docs/scientists/rN7hY6om.jpg',
  alt: 'A black matte sculpture where the individual elements are initially indistinguishable.'
}, {
  name: 'Aureole',
  artist: 'Ranjani Shettar',
  description: 'Shettar merges the traditional and the modern, the natural and the industrial. Her art focuses on the relationship between man and nature. Her work was described as compelling both abstractly and figuratively, gravity defying, and a "fine synthesis of unlikely materials."',
  url: 'https://react.dev/images/docs/scientists/okTpbHhm.jpg',
  alt: 'A pale wire-like sculpture mounted on concrete wall and descending on the floor. It appears light.'
}, {
  name: 'Hippos',
  artist: 'Taipei Zoo',
  description: 'The Taipei Zoo commissioned a Hippo Square featuring submerged hippos at play.',
  url: 'https://react.dev/images/docs/scientists/6o5Vuyu.jpg',
  alt: 'A group of bronze hippo sculptures emerging from the sett sidewalk as if they were swimming.'
}];
```

```css
h2 { margin-top: 10px; margin-bottom: 0; }
h3 {
 margin-top: 5px;
 font-weight: normal;
 font-size: 100%;
}
img { width: 120px; height: 120px; }
button {
  display: block;
  margin-top: 10px;
  margin-bottom: 10px;
}
```

:::info[交互示例]
[前往 React 官方文档运行示例](https://react.dev/learn/adding-interactivity#state-a-components-memory)
:::

阅读 **[状态：组件的记忆](/zh-doc-react/learn/state-a-components-memory/)**，了解如何记住一个值并在交互时更新它。

## 渲染与提交 {#render-and-commit}

组件在显示到屏幕之前，必须由 React 渲染。理解这个过程中的各个步骤，将帮助你思考代码如何运行并解释它的行为。

想象你的组件就像厨房里的厨师，用食材制作美味佳肴。在这个场景中，React 是负责接受顾客的点单、将菜送到餐桌的服务员。UI 从收到请求到交付的过程有三个步骤：

1. **触发**渲染（把顾客点的菜告诉厨房）
2. **渲染**组件（厨房准备点单的食物）
3. **提交**到 DOM（将点单的菜放到餐桌上）

<div class="react-diagram-group">
  <figure class="react-doc-diagram"><img src="/zh-doc-react/images/i_render-and-commit1.png" alt="React 扮演餐厅里的服务员，接收顾客点单并将其送到组件厨房。" loading="lazy" /><figcaption>触发</figcaption></figure>
  <figure class="react-doc-diagram"><img src="/zh-doc-react/images/i_render-and-commit2.png" alt="负责制作卡片的厨师将刚做好的卡片组件交给 React。" loading="lazy" /><figcaption>渲染</figcaption></figure>
  <figure class="react-doc-diagram"><img src="/zh-doc-react/images/i_render-and-commit3.png" alt="React 将卡片送到顾客桌上。" loading="lazy" /><figcaption>提交</figcaption></figure>
</div>

阅读 **[渲染与提交](/zh-doc-react/learn/render-and-commit/)**，了解 UI 更新的生命周期。

## 状态是快照 {#state-as-a-snapshot}

不同于普通 JavaScript 变量，React 状态的行为更像快照。设置状态并不会改变你手中已有的状态变量，而是触发重新渲染。起初，这一点可能令人意外！

```js
console.log(count);  // 0
setCount(count + 1); // Request a re-render with 1
console.log(count);  // Still 0!
```

这种行为能帮助你避免一些微妙的错误。这里有一个小聊天应用。试着猜一下，如果先按下“Send”，*然后*把收件人改为 Bob，会发生什么？五秒后 `alert` 会显示谁的名字？

```js
import { useState } from 'react';

export default function Form() {
  const [to, setTo] = useState('Alice');
  const [message, setMessage] = useState('Hello');

  function handleSubmit(e) {
    e.preventDefault();
    setTimeout(() => {
      alert(`You said ${message} to ${to}`);
    }, 5000);
  }

  return (
    <form onSubmit={handleSubmit}>
      <label>
        To:{' '}
        <select
          value={to}
          onChange={e => setTo(e.target.value)}>
          <option value="Alice">Alice</option>
          <option value="Bob">Bob</option>
        </select>
      </label>
      <textarea
        placeholder="Message"
        value={message}
        onChange={e => setMessage(e.target.value)}
      />
      <button type="submit">Send</button>
    </form>
  );
}
```

```css
label, textarea { margin-bottom: 10px; display: block; }
```

:::info[交互示例]
[前往 React 官方文档运行示例](https://react.dev/learn/adding-interactivity#state-as-a-snapshot)
:::

阅读 **[状态是快照](/zh-doc-react/learn/state-as-a-snapshot/)**，了解为什么在事件处理函数内，状态看起来是“固定”且不变的。

## 将一系列状态更新加入队列 {#queueing-a-series-of-state-updates}

这个组件存在一个错误：点击“+3”只会让分数增加一次。

```js
import { useState } from 'react';

export default function Counter() {
  const [score, setScore] = useState(0);

  function increment() {
    setScore(score + 1);
  }

  return (
    <>
      <button onClick={() => increment()}>+1</button>
      <button onClick={() => {
        increment();
        increment();
        increment();
      }}>+3</button>
      <h1>Score: {score}</h1>
    </>
  )
}
```

```css
button { display: inline-block; margin: 10px; font-size: 20px; }
```

:::info[交互示例]
[前往 React 官方文档运行示例](https://react.dev/learn/adding-interactivity#queueing-a-series-of-state-updates)
:::

[状态是快照](/zh-doc-react/learn/state-as-a-snapshot/)解释了这种现象发生的原因。设置状态会请求一次新的渲染，但在已经运行的代码中，状态不会因此改变。所以调用 `setScore(score + 1)` 后，`score` 仍然是 `0`。

```js
console.log(score);  // 0
setScore(score + 1); // setScore(0 + 1);
console.log(score);  // 0
setScore(score + 1); // setScore(0 + 1);
console.log(score);  // 0
setScore(score + 1); // setScore(0 + 1);
console.log(score);  // 0
```

你可以在设置状态时传入一个 *更新函数（updater function）* 来解决这个问题。注意，将 `setScore(score + 1)` 替换为 `setScore(s => s + 1)` 后，“+3”按钮就正常工作了。这样就可以将多次状态更新加入队列。

```js
import { useState } from 'react';

export default function Counter() {
  const [score, setScore] = useState(0);

  function increment() {
    setScore(s => s + 1);
  }

  return (
    <>
      <button onClick={() => increment()}>+1</button>
      <button onClick={() => {
        increment();
        increment();
        increment();
      }}>+3</button>
      <h1>Score: {score}</h1>
    </>
  )
}
```

```css
button { display: inline-block; margin: 10px; font-size: 20px; }
```

:::info[交互示例]
[前往 React 官方文档运行示例](https://react.dev/learn/adding-interactivity#queueing-a-series-of-state-updates)
:::

阅读 **[将一系列状态更新加入队列](/zh-doc-react/learn/queueing-a-series-of-state-updates/)**，了解如何让一连串的状态更新排队。

## 更新状态中的对象 {#updating-objects-in-state}

状态可以保存任何类型的 JavaScript 值，包括对象。不过，你不应该直接修改 React 状态中保存的对象和数组。需要更新对象或数组时，你应该创建一个新的对象或数组（或复制已有的），然后把状态更新为这个副本。

通常，你会使用 `...` 展开语法复制想要更改的对象和数组。例如，更新一个嵌套对象可以像这样：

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
[前往 React 官方文档运行示例](https://react.dev/learn/adding-interactivity#updating-objects-in-state)
:::

如果代码中复制对象的操作变得烦琐，可以使用 [Immer](https://github.com/immerjs/use-immer) 这样的库减少重复代码：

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
[前往 React 官方文档运行示例](https://react.dev/learn/adding-interactivity#updating-objects-in-state)
:::

阅读 **[更新状态中的对象](/zh-doc-react/learn/updating-objects-in-state/)**，了解正确更新对象的方式。

## 更新状态中的数组 {#updating-arrays-in-state}

数组是另一种可以存储在状态中的可变 JavaScript 对象，你应该将它视为只读的。与对象一样，当你想更新状态中存储的数组时，需要创建一个新的数组（或复制已有的数组），然后将状态设置为新的数组：

```js
import { useState } from 'react';

const initialList = [
  { id: 0, title: 'Big Bellies', seen: false },
  { id: 1, title: 'Lunar Landscape', seen: false },
  { id: 2, title: 'Terracotta Army', seen: true },
];

export default function BucketList() {
  const [list, setList] = useState(
    initialList
  );

  function handleToggle(artworkId, nextSeen) {
    setList(list.map(artwork => {
      if (artwork.id === artworkId) {
        return { ...artwork, seen: nextSeen };
      } else {
        return artwork;
      }
    }));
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

:::info[交互示例]
[前往 React 官方文档运行示例](https://react.dev/learn/adding-interactivity#updating-arrays-in-state)
:::

如果代码中复制数组的操作变得烦琐，可以使用 [Immer](https://github.com/immerjs/use-immer) 这样的库减少重复代码：

```js
import { useState } from 'react';
import { useImmer } from 'use-immer';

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
[前往 React 官方文档运行示例](https://react.dev/learn/adding-interactivity#updating-arrays-in-state)
:::

阅读 **[更新状态中的数组](/zh-doc-react/learn/updating-arrays-in-state/)**，了解如何正确更新数组。

## 接下来学什么？ {#whats-next}

前往 [响应事件](/zh-doc-react/learn/responding-to-events/)，逐篇阅读本章内容！

或者，如果你已经熟悉这些主题，不妨接着阅读 [管理状态](/zh-doc-react/learn/managing-state/)？
