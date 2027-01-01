---
title: "useDeferredValue"
slug: "reference/react/useDeferredValue"
original: "https://react.dev/reference/react/useDeferredValue"
sourceHash: "93a927c4a457cfd05491ef0ae8e3549f71bebf7931c6cd0e3a5d51e3f145c56f"
---

<span id="react-usedeferredvalue-title"></span>

`useDeferredValue` 是一个 React Hook，可让你推迟 UI 某一部分的更新。

```js
const deferredValue = useDeferredValue(value)
```

## API 参考 {#reference}

### `useDeferredValue(value, initialValue?)` {#usedeferredvalue}

在组件的顶层调用 `useDeferredValue`，取得该值的延迟版本。

```js
import { useState, useDeferredValue } from 'react';

function SearchPage() {
  const [query, setQuery] = useState('');
  const deferredQuery = useDeferredValue(query);
  // ...
}
```

[在下方查看更多示例。](#usage)

#### 参数 {#parameters}

* `value`：希望延迟的值。它可以是任意类型。
* **可选** `initialValue`：在组件首次渲染期间使用的值。如果省略此选项，`useDeferredValue` 在首次渲染时不会进行延迟，因为没有可供替代渲染的 `value` 旧版本。

#### 返回值 {#returns}

- `currentValue`：在首次渲染期间，返回的延迟值为 `initialValue`，或与你提供的值相同。在更新期间，React 会先尝试使用旧值重新渲染（因此返回旧值），然后在后台尝试用新值进行另一次重新渲染（因此返回更新后的值）。

#### 注意事项 {#caveats}

- 当更新处于 Transition 内时，`useDeferredValue` 总会返回新的 `value`，并且不会产生延迟渲染，因为该更新本身已经被延迟。
- 传入 `useDeferredValue` 的值应该是原始值（例如字符串和数字），或在渲染之外创建的对象。如果在渲染期间创建新对象并立即传给 `useDeferredValue`，每次渲染它都会不同，造成不必要的后台重新渲染。
- 当 `useDeferredValue` 收到一个不同的值（使用 [`Object.is`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/is) 比较）时，除了本次渲染（仍使用前一个值），它还会在后台安排一次使用新值的重新渲染。后台重新渲染可以被中断：如果 `value` 再次更新，React 会从头开始执行后台重新渲染。例如，如果用户在输入框中输入的速度比接收延迟值的图表重新渲染的速度快，那么图表只有在用户停止输入之后才会重新渲染。
- `useDeferredValue` 与 [`<Suspense>`](/zh-doc-react/reference/react/Suspense/) 集成。如果新值造成的后台更新使 UI 挂起，用户就不会看到 fallback，而会在数据加载完成之前看到旧的延迟值。
- `useDeferredValue` 本身并不会阻止额外的网络请求。
- `useDeferredValue` 本身不会造成固定的延迟。React 完成原本的重新渲染后，就会立即开始使用新的延迟值进行后台重新渲染。事件（如输入）引起的任何更新都会中断后台重新渲染，并获得更高的优先级。
- `useDeferredValue` 引发的后台重新渲染，在提交到屏幕之前不会触发 Effect。如果后台重新渲染挂起，其 Effect 会在数据加载完成并更新 UI 之后运行。

## 用法 {#usage}

### 加载新内容时显示旧内容 {#showing-stale-content-while-fresh-content-is-loading}

在组件的顶层调用 `useDeferredValue`，以推迟 UI 中某一部分的更新。

```js [[1, 5, "query"], [2, 5, "deferredQuery"]]
import { useState, useDeferredValue } from 'react';

function SearchPage() {
  const [query, setQuery] = useState('');
  const deferredQuery = useDeferredValue(query);
  // ...
}
```

在首次渲染期间，**延迟值**（步骤 2）与你提供的**值**（步骤 1）相同。

在更新期间，**延迟值**（步骤 2）会“落后于”最新的**值**（步骤 1）。具体而言，React 首先会在*不*更新延迟值的情况下重新渲染，然后尝试使用新接收到的值在后台重新渲染。

**我们通过一个示例来了解它何时有用。**

:::info[注意]
此示例假定你使用的是能够[激活 Suspense 边界](/zh-doc-react/reference/react/Suspense/#what-activates-a-suspense-boundary)的数据源，例如使用 [`use`](/zh-doc-react/reference/react/use/) 读取的 Promise。

[了解有关 Suspense 的更多信息。](/zh-doc-react/reference/react/Suspense/)
:::

在此示例中，`SearchResults` 组件在获取搜索结果时会[挂起](/zh-doc-react/reference/react/Suspense/#displaying-a-fallback-while-content-is-loading)。试着输入 `"a"`，等待结果，然后将其编辑为 `"ab"`。`"a"` 的结果会被加载 fallback 所取代。

:::info[交互示例]
[在 React 官方原文章节中运行、编辑此示例](https://react.dev/reference/react/useDeferredValue#showing-stale-content-while-fresh-content-is-loading)。

以下保留完整示例代码。
:::

```js src/App.js
import { Suspense, useState } from 'react';
import SearchResults from './SearchResults.js';

export default function App() {
  const [query, setQuery] = useState('');
  return (
    <>
      <label>
        Search albums:
        <input value={query} onChange={e => setQuery(e.target.value)} />
      </label>
      <Suspense fallback={<h2>Loading...</h2>}>
        <SearchResults query={query} />
      </Suspense>
    </>
  );
}
```

```js src/SearchResults.js
import {use} from 'react';
import { fetchData } from './data.js';

export default function SearchResults({ query }) {
  if (query === '') {
    return null;
  }
  const albums = use(fetchData(`/search?q=${query}`));
  if (albums.length === 0) {
    return <p>No matches for <i>"{query}"</i></p>;
  }
  return (
    <ul>
      {albums.map(album => (
        <li key={album.id}>
          {album.title} ({album.year})
        </li>
      ))}
    </ul>
  );
}
```

```js src/data.js hidden
// Note: the way you would do data fetching depends on
// the framework that you use together with Suspense.
// Normally, the caching logic would be inside a framework.

let cache = new Map();

export function fetchData(url) {
  if (!cache.has(url)) {
    cache.set(url, getData(url));
  }
  return cache.get(url);
}

async function getData(url) {
  if (url.startsWith('/search?q=')) {
    return await getSearchResults(url.slice('/search?q='.length));
  } else {
    throw Error('Not implemented');
  }
}

async function getSearchResults(query) {
  // Add a fake delay to make waiting noticeable.
  await new Promise(resolve => {
    setTimeout(resolve, 1000);
  });

  const allAlbums = [{
    id: 13,
    title: 'Let It Be',
    year: 1970
  }, {
    id: 12,
    title: 'Abbey Road',
    year: 1969
  }, {
    id: 11,
    title: 'Yellow Submarine',
    year: 1969
  }, {
    id: 10,
    title: 'The Beatles',
    year: 1968
  }, {
    id: 9,
    title: 'Magical Mystery Tour',
    year: 1967
  }, {
    id: 8,
    title: 'Sgt. Pepper\'s Lonely Hearts Club Band',
    year: 1967
  }, {
    id: 7,
    title: 'Revolver',
    year: 1966
  }, {
    id: 6,
    title: 'Rubber Soul',
    year: 1965
  }, {
    id: 5,
    title: 'Help!',
    year: 1965
  }, {
    id: 4,
    title: 'Beatles For Sale',
    year: 1964
  }, {
    id: 3,
    title: 'A Hard Day\'s Night',
    year: 1964
  }, {
    id: 2,
    title: 'With The Beatles',
    year: 1963
  }, {
    id: 1,
    title: 'Please Please Me',
    year: 1963
  }];

  const lowerQuery = query.trim().toLowerCase();
  return allAlbums.filter(album => {
    const lowerTitle = album.title.toLowerCase();
    return (
      lowerTitle.startsWith(lowerQuery) ||
      lowerTitle.indexOf(' ' + lowerQuery) !== -1
    )
  });
}
```

```css
input { margin: 10px; }
```

一种常见的替代 UI 模式是*延迟*更新结果列表，并在新结果就绪之前继续显示先前的结果。调用 `useDeferredValue`，向下传递查询的延迟版本：

```js {3,11}
export default function App() {
  const [query, setQuery] = useState('');
  const deferredQuery = useDeferredValue(query);
  return (
    <>
      <label>
        Search albums:
        <input value={query} onChange={e => setQuery(e.target.value)} />
      </label>
      <Suspense fallback={<h2>Loading...</h2>}>
        <SearchResults query={deferredQuery} />
      </Suspense>
    </>
  );
}
```

`query` 会立即更新，因此输入框会显示新值。但是，`deferredQuery` 会在数据加载完成之前保留其先前的值，因此 `SearchResults` 会暂时显示旧结果。

在下面的示例中输入 `"a"`，等待结果加载，然后编辑输入框为 `"ab"`。请注意，现在不再看到 Suspense fallback，而是在新结果加载完成之前看到旧结果列表：

:::info[交互示例]
[在 React 官方原文章节中运行、编辑延迟查询示例](https://react.dev/reference/react/useDeferredValue#showing-stale-content-while-fresh-content-is-loading)。

以下保留完整示例代码。
:::

```js src/App.js
import { Suspense, useState, useDeferredValue } from 'react';
import SearchResults from './SearchResults.js';

export default function App() {
  const [query, setQuery] = useState('');
  const deferredQuery = useDeferredValue(query);
  return (
    <>
      <label>
        Search albums:
        <input value={query} onChange={e => setQuery(e.target.value)} />
      </label>
      <Suspense fallback={<h2>Loading...</h2>}>
        <SearchResults query={deferredQuery} />
      </Suspense>
    </>
  );
}
```

```js src/SearchResults.js
import {use} from 'react';
import { fetchData } from './data.js';

export default function SearchResults({ query }) {
  if (query === '') {
    return null;
  }
  const albums = use(fetchData(`/search?q=${query}`));
  if (albums.length === 0) {
    return <p>No matches for <i>"{query}"</i></p>;
  }
  return (
    <ul>
      {albums.map(album => (
        <li key={album.id}>
          {album.title} ({album.year})
        </li>
      ))}
    </ul>
  );
}
```

```js src/data.js hidden
// Note: the way you would do data fetching depends on
// the framework that you use together with Suspense.
// Normally, the caching logic would be inside a framework.

let cache = new Map();

export function fetchData(url) {
  if (!cache.has(url)) {
    cache.set(url, getData(url));
  }
  return cache.get(url);
}

async function getData(url) {
  if (url.startsWith('/search?q=')) {
    return await getSearchResults(url.slice('/search?q='.length));
  } else {
    throw Error('Not implemented');
  }
}

async function getSearchResults(query) {
  // Add a fake delay to make waiting noticeable.
  await new Promise(resolve => {
    setTimeout(resolve, 1000);
  });

  const allAlbums = [{
    id: 13,
    title: 'Let It Be',
    year: 1970
  }, {
    id: 12,
    title: 'Abbey Road',
    year: 1969
  }, {
    id: 11,
    title: 'Yellow Submarine',
    year: 1969
  }, {
    id: 10,
    title: 'The Beatles',
    year: 1968
  }, {
    id: 9,
    title: 'Magical Mystery Tour',
    year: 1967
  }, {
    id: 8,
    title: 'Sgt. Pepper\'s Lonely Hearts Club Band',
    year: 1967
  }, {
    id: 7,
    title: 'Revolver',
    year: 1966
  }, {
    id: 6,
    title: 'Rubber Soul',
    year: 1965
  }, {
    id: 5,
    title: 'Help!',
    year: 1965
  }, {
    id: 4,
    title: 'Beatles For Sale',
    year: 1964
  }, {
    id: 3,
    title: 'A Hard Day\'s Night',
    year: 1964
  }, {
    id: 2,
    title: 'With The Beatles',
    year: 1963
  }, {
    id: 1,
    title: 'Please Please Me',
    year: 1963
  }];

  const lowerQuery = query.trim().toLowerCase();
  return allAlbums.filter(album => {
    const lowerTitle = album.title.toLowerCase();
    return (
      lowerTitle.startsWith(lowerQuery) ||
      lowerTitle.indexOf(' ' + lowerQuery) !== -1
    )
  });
}
```

```css
input { margin: 10px; }
```

#### 延迟值的底层工作原理是什么？ {#how-does-deferring-a-value-work-under-the-hood}

你可以将它理解为两个步骤：

1. **首先，React 使用新的 `query`（`"ab"`），但仍使用旧的 `deferredQuery`（`"a"`）重新渲染。** 传递给结果列表的 `deferredQuery` 值被*延迟*了：它“落后于”`query` 值。
2. **在后台，React 尝试使用更新为 `"ab"` 的 `query` 和 `deferredQuery` 两者重新渲染。** 如果此次重新渲染完成，React 会将其显示在屏幕上。不过，如果它挂起（`"ab"` 的结果尚未加载），React 会放弃本次渲染尝试，并在数据加载之后重试重新渲染。在数据就绪之前，用户会继续看到过时的延迟值。

延迟的“后台”渲染可以被中断。例如，如果你再次在输入框中输入，React 会放弃该渲染，并使用新值重新开始。React 始终使用最新提供的值。

注意，每次按键仍然会产生一个网络请求。此处被延迟的是显示结果（直至结果就绪），而不是网络请求本身。即使用户继续输入，每次按键的响应也会被缓存，因此按退格键能立即响应且不重新获取数据。

### 指示内容已过时 {#indicating-that-the-content-is-stale}

在上面的示例中，没有任何提示表明最新查询的结果列表仍在加载。如果新结果需要一段时间才能加载，这可能会让用户困惑。要让用户更容易看出结果列表与最新查询不匹配，可以在显示旧结果列表时添加视觉提示：

```js {2}
<div style={{
  opacity: query !== deferredQuery ? 0.5 : 1,
}}>
  <SearchResults query={deferredQuery} />
</div>
```

经过这一修改，刚开始输入时，旧结果列表就会略微变暗，直至新结果列表加载完成。还可以添加 CSS transition 来推迟变暗，使其感觉更加渐进，就像下面的示例：

:::info[交互示例]
[在 React 官方原文章节中运行、编辑此示例](https://react.dev/reference/react/useDeferredValue#indicating-that-the-content-is-stale)。

以下保留完整示例代码。
:::

```js src/App.js
import { Suspense, useState, useDeferredValue } from 'react';
import SearchResults from './SearchResults.js';

export default function App() {
  const [query, setQuery] = useState('');
  const deferredQuery = useDeferredValue(query);
  const isStale = query !== deferredQuery;
  return (
    <>
      <label>
        Search albums:
        <input value={query} onChange={e => setQuery(e.target.value)} />
      </label>
      <Suspense fallback={<h2>Loading...</h2>}>
        <div style={{
          opacity: isStale ? 0.5 : 1,
          transition: isStale ? 'opacity 0.2s 0.2s linear' : 'opacity 0s 0s linear'
        }}>
          <SearchResults query={deferredQuery} />
        </div>
      </Suspense>
    </>
  );
}
```

```js src/SearchResults.js
import {use} from 'react';
import { fetchData } from './data.js';

export default function SearchResults({ query }) {
  if (query === '') {
    return null;
  }
  const albums = use(fetchData(`/search?q=${query}`));
  if (albums.length === 0) {
    return <p>No matches for <i>"{query}"</i></p>;
  }
  return (
    <ul>
      {albums.map(album => (
        <li key={album.id}>
          {album.title} ({album.year})
        </li>
      ))}
    </ul>
  );
}
```

```js src/data.js hidden
// Note: the way you would do data fetching depends on
// the framework that you use together with Suspense.
// Normally, the caching logic would be inside a framework.

let cache = new Map();

export function fetchData(url) {
  if (!cache.has(url)) {
    cache.set(url, getData(url));
  }
  return cache.get(url);
}

async function getData(url) {
  if (url.startsWith('/search?q=')) {
    return await getSearchResults(url.slice('/search?q='.length));
  } else {
    throw Error('Not implemented');
  }
}

async function getSearchResults(query) {
  // Add a fake delay to make waiting noticeable.
  await new Promise(resolve => {
    setTimeout(resolve, 1000);
  });

  const allAlbums = [{
    id: 13,
    title: 'Let It Be',
    year: 1970
  }, {
    id: 12,
    title: 'Abbey Road',
    year: 1969
  }, {
    id: 11,
    title: 'Yellow Submarine',
    year: 1969
  }, {
    id: 10,
    title: 'The Beatles',
    year: 1968
  }, {
    id: 9,
    title: 'Magical Mystery Tour',
    year: 1967
  }, {
    id: 8,
    title: 'Sgt. Pepper\'s Lonely Hearts Club Band',
    year: 1967
  }, {
    id: 7,
    title: 'Revolver',
    year: 1966
  }, {
    id: 6,
    title: 'Rubber Soul',
    year: 1965
  }, {
    id: 5,
    title: 'Help!',
    year: 1965
  }, {
    id: 4,
    title: 'Beatles For Sale',
    year: 1964
  }, {
    id: 3,
    title: 'A Hard Day\'s Night',
    year: 1964
  }, {
    id: 2,
    title: 'With The Beatles',
    year: 1963
  }, {
    id: 1,
    title: 'Please Please Me',
    year: 1963
  }];

  const lowerQuery = query.trim().toLowerCase();
  return allAlbums.filter(album => {
    const lowerTitle = album.title.toLowerCase();
    return (
      lowerTitle.startsWith(lowerQuery) ||
      lowerTitle.indexOf(' ' + lowerQuery) !== -1
    )
  });
}
```

```css
input { margin: 10px; }
```

### 延迟 UI 某一部分的重新渲染 {#deferring-re-rendering-for-a-part-of-the-ui}

也可以将 `useDeferredValue` 作为一种性能优化。当 UI 的某一部分重新渲染缓慢、没有简单的办法优化它，并希望防止它阻塞其余 UI 时，它很有用。

假设你有一个文本框以及一个组件（例如图表或长列表），后者会在每次按键时重新渲染：

```js
function App() {
  const [text, setText] = useState('');
  return (
    <>
      <input value={text} onChange={e => setText(e.target.value)} />
      <SlowList text={text} />
    </>
  );
}
```

首先优化 `SlowList`，使其在 props 相同时跳过重新渲染。为此，[用 `memo` 包装它](/zh-doc-react/reference/react/memo/#skipping-re-rendering-when-props-are-unchanged)：

```js {1,3}
const SlowList = memo(function SlowList({ text }) {
  // ...
});
```

不过，仅在 `SlowList` 的 props 与上一次渲染*相同*时，这才有帮助。现在面临的问题是，当它们*不同时*，也就是实际需要显示不同的视觉结果时，渲染仍很慢。

具体地说，主要性能问题在于：每次在输入框中输入时，`SlowList` 都会收到新的 props，而重新渲染其整个组件树会使输入感觉卡顿。在这种情况下，`useDeferredValue` 可让你优先更新输入框（它必须很快），其次再更新结果列表（允许慢一些）：

```js {3,7}
function App() {
  const [text, setText] = useState('');
  const deferredText = useDeferredValue(text);
  return (
    <>
      <input value={text} onChange={e => setText(e.target.value)} />
      <SlowList text={deferredText} />
    </>
  );
}
```

这并不会让 `SlowList` 的重新渲染更快。不过，它告知 React 可以降低列表重新渲染的优先级，从而不阻塞按键操作。列表会“落后于”输入框，然后再“追上”。与之前一样，React 会尝试尽快更新列表，但不会阻止用户输入。

### useDeferredValue 与未优化重新渲染的区别 {#examples}

#### 延迟重新渲染列表 {#deferred-re-rendering-of-the-list}

在此示例中，`SlowList` 组件的每一项都被**人为减慢**，使你能够看到 `useDeferredValue` 如何帮助保持输入框的响应性。试着在输入框中输入，注意输入感觉很流畅，而列表暂时“落后于”它。

:::info[交互示例]
[在 React 官方原文章节中运行、编辑此示例](https://react.dev/reference/react/useDeferredValue#deferred-re-rendering-of-the-list)。

以下保留完整示例代码。
:::

```js
import { useState, useDeferredValue } from 'react';
import SlowList from './SlowList.js';

export default function App() {
  const [text, setText] = useState('');
  const deferredText = useDeferredValue(text);
  return (
    <>
      <input value={text} onChange={e => setText(e.target.value)} />
      <SlowList text={deferredText} />
    </>
  );
}
```

```js {expectedErrors: {'react-compiler': [19, 20]}} src/SlowList.js
import { memo } from 'react';

const SlowList = memo(function SlowList({ text }) {
  // Log once. The actual slowdown is inside SlowItem.
  console.log('[ARTIFICIALLY SLOW] Rendering 250 <SlowItem />');

  let items = [];
  for (let i = 0; i < 250; i++) {
    items.push(<SlowItem key={i} text={text} />);
  }
  return (
    <ul className="items">
      {items}
    </ul>
  );
});

function SlowItem({ text }) {
  let startTime = performance.now();
  while (performance.now() - startTime < 1) {
    // Do nothing for 1 ms per item to emulate extremely slow code
  }

  return (
    <li className="item">
      Text: {text}
    </li>
  )
}

export default SlowList;
```

```css
.items {
  padding: 0;
  max-height: 300px;
  overflow: auto;
}

.item {
  list-style: none;
  display: block;
  height: 40px;
  padding: 5px;
  margin-top: 10px;
  border-radius: 4px;
  border: 1px solid #aaa;
}
```


#### 未优化的列表重新渲染 {#unoptimized-re-rendering-of-the-list}

在此示例中，`SlowList` 组件的每一项也都被**人为减慢**，但没有使用 `useDeferredValue`。

注意到在输入框中输入感觉非常卡顿。这是因为没有 `useDeferredValue` 时，每次按键都会迫使整个列表以不可中断的方式立即重新渲染。

:::info[交互示例]
[在 React 官方原文章节中运行、编辑此示例](https://react.dev/reference/react/useDeferredValue#unoptimized-re-rendering-of-the-list)。

以下保留完整示例代码。
:::

```js
import { useState } from 'react';
import SlowList from './SlowList.js';

export default function App() {
  const [text, setText] = useState('');
  return (
    <>
      <input value={text} onChange={e => setText(e.target.value)} />
      <SlowList text={text} />
    </>
  );
}
```

```js {expectedErrors: {'react-compiler': [19, 20]}} src/SlowList.js
import { memo } from 'react';

const SlowList = memo(function SlowList({ text }) {
  // Log once. The actual slowdown is inside SlowItem.
  console.log('[ARTIFICIALLY SLOW] Rendering 250 <SlowItem />');

  let items = [];
  for (let i = 0; i < 250; i++) {
    items.push(<SlowItem key={i} text={text} />);
  }
  return (
    <ul className="items">
      {items}
    </ul>
  );
});

function SlowItem({ text }) {
  let startTime = performance.now();
  while (performance.now() - startTime < 1) {
    // Do nothing for 1 ms per item to emulate extremely slow code
  }

  return (
    <li className="item">
      Text: {text}
    </li>
  )
}

export default SlowList;
```

```css
.items {
  padding: 0;
  max-height: 300px;
  overflow: auto;
}

.item {
  list-style: none;
  display: block;
  height: 40px;
  padding: 5px;
  margin-top: 10px;
  border-radius: 4px;
  border: 1px solid #aaa;
}
```

:::warning[陷阱]
这一优化要求用 [`memo`](/zh-doc-react/reference/react/memo/) 包装 `SlowList`。这是因为每当 `text` 改变时，React 都需要能够快速地重新渲染父组件。在该次重新渲染期间，`deferredText` 仍然具有前一个值，因此 `SlowList` 可以跳过重新渲染（其 props 没有改变）。如果没有 [`memo`](/zh-doc-react/reference/react/memo/)，它仍然必须重新渲染，这会使优化失去意义。
:::

#### 延迟值与防抖和节流有什么不同？ {#how-is-deferring-a-value-different-from-debouncing-and-throttling}

有两种你之前可能在这种场景使用过的常见优化技术：

- *防抖（Debouncing）*意味着在更新列表前等待用户停止输入（例如等待一秒）。
- *节流（Throttling）*意味着每隔一段时间更新列表（例如最多每秒一次）。

尽管这些技术在某些情况下很有帮助，但 `useDeferredValue` 更适合优化渲染，因为它与 React 本身深度集成，并能适应用户的设备。

与防抖和节流不同，它不需要选择任何固定延迟。如果用户设备速度快（例如高性能笔记本电脑），延迟的重新渲染几乎立即发生，不会引起注意。如果设备很慢，列表“落后于”输入的程度与设备的速度成比例。

此外，与防抖和节流不同，`useDeferredValue` 执行的延迟重新渲染默认是可中断的。这意味着，如果 React 正在重新渲染较大的列表，但用户又按下一次键，React 会放弃该次重新渲染，处理按键，然后再次在后台开始渲染。相比之下，防抖和节流仍会产生卡顿体验，因为它们是*阻塞式的*：仅仅推迟了渲染阻塞按键操作的时刻。

如果要优化的工作不在渲染期间执行，防抖和节流仍然很有用。例如，它们可以让你发起更少的网络请求。也可以结合使用这些技术。
