---
title: "cache"
slug: "reference/react/cache"
original: "https://react.dev/reference/react/cache"
sourceHash: "4baaad18797562ed2f34bbae7df493e99db66902a51b738c6dbd7f43d24fdb21"
---

<span id="cache-api"></span>

:::info[React 服务端组件]
`cache` 仅用于 [React 服务端组件](/zh-doc-react/reference/rsc/server-components/)。
:::

`cache` 让你缓存数据获取或计算的结果。

```js
const cachedFn = cache(fn);
```

---

## API 参考 {#reference}

### `cache(fn)` {#cache}

在任何组件之外调用 `cache`，为函数创建一个带缓存的版本。

```js {4,7}
import {cache} from 'react';
import calculateMetrics from 'lib/metrics';

const getMetrics = cache(calculateMetrics);

function Chart({data}) {
  const report = getMetrics(data);
  // ...
}
```

首次使用 `data` 调用 `getMetrics` 时，`getMetrics` 会调用 `calculateMetrics(data)` 并将结果存入缓存。如果再次使用相同的 `data` 调用 `getMetrics`，它会返回缓存中的结果，而不是再次调用 `calculateMetrics(data)`。

[参见下方更多示例。](#usage)

#### 参数 {#parameters}

- `fn`：你想要缓存其结果的函数。`fn` 可以接受任意参数并返回任意值。

#### 返回值 {#returns}

`cache` 返回 `fn` 的缓存版本，两者具有相同的类型签名。在此过程中不会调用 `fn`。

使用给定参数调用 `cachedFn` 时，它首先检查缓存中是否存在缓存结果。如果存在，则返回结果；否则，使用这些参数调用 `fn`，将结果存入缓存，并返回结果。只有缓存未命中时才会调用 `fn`。

:::info[提示]
这种基于输入缓存返回值的优化称为[记忆化（memoization）](https://en.wikipedia.org/wiki/Memoization)。我们将 `cache` 返回的函数称为记忆化函数。
:::

#### 注意事项 {#caveats}

- 对于每次服务端请求，React 都会使所有记忆化函数的缓存失效。
- 每次调用 `cache` 都会创建一个新函数。这意味着，多次为同一个函数调用 `cache` 会返回不同的记忆化函数，它们不共享同一缓存。
- `cachedFn` 也会缓存错误。如果 `fn` 在接受某些参数时抛出错误，该错误会被缓存。之后以相同参数调用 `cachedFn` 时，会重新抛出同一个错误。
- `cache` 仅用于[服务端组件](/zh-doc-react/reference/rsc/server-components/)。

---

## 用法 {#usage}

### 缓存开销较大的计算 {#cache-expensive-computation}

使用 `cache` 跳过重复工作。

```js [[1, 7, "getUserMetrics(user)"],[2, 13, "getUserMetrics(user)"]]
import {cache} from 'react';
import calculateUserMetrics from 'lib/user';

const getUserMetrics = cache(calculateUserMetrics);

function Profile({user}) {
  const metrics = getUserMetrics(user);
  // ...
}

function TeamReport({users}) {
  for (let user in users) {
    const metrics = getUserMetrics(user);
    // ...
  }
  // ...
}
```

如果在 `Profile` 和 `TeamReport` 中渲染同一个 `user` 对象，两个组件可以共享计算工作，只需为该 `user` 调用一次 `calculateUserMetrics`。

假设先渲染 `Profile`。它会调用 ① `getUserMetrics`，并检查是否已有缓存结果。由于这是第一次使用该 `user` 调用 `getUserMetrics`，因此缓存未命中。接下来，`getUserMetrics` 会以该 `user` 调用 `calculateUserMetrics`，并将结果写入缓存。

当 `TeamReport` 渲染它的 `users` 列表并遇到同一个 `user` 对象时，会调用 ② `getUserMetrics` 并从缓存读取结果。

如果可以通过传入 [`AbortSignal`](https://developer.mozilla.org/en-US/docs/Web/API/AbortSignal) 中止 `calculateUserMetrics`，那么在 React 渲染结束时，你可以使用 [`cacheSignal()`](/zh-doc-react/reference/react/cacheSignal/) 取消这项开销较大的计算。`calculateUserMetrics` 也可能已经在内部直接使用 `cacheSignal` 处理取消。

:::warning[易错点]

##### 调用不同的记忆化函数会从不同的缓存中读取数据。 {#pitfall-different-memoized-functions}

要访问同一个缓存，组件必须调用同一个记忆化函数。

```js [[1, 7, "getWeekReport"], [1, 7, "cache(calculateWeekReport)"], [1, 8, "getWeekReport"]]
// Temperature.js
import {cache} from 'react';
import {calculateWeekReport} from './report';

export function Temperature({cityData}) {
  // 🚩 Wrong: Calling `cache` in component creates new `getWeekReport` for each render
  const getWeekReport = cache(calculateWeekReport);
  const report = getWeekReport(cityData);
  // ...
}
```

```js [[2, 6, "getWeekReport"], [2, 6, "cache(calculateWeekReport)"], [2, 9, "getWeekReport"]]
// Precipitation.js
import {cache} from 'react';
import {calculateWeekReport} from './report';

// 🚩 Wrong: `getWeekReport` is only accessible for `Precipitation` component.
const getWeekReport = cache(calculateWeekReport);

export function Precipitation({cityData}) {
  const report = getWeekReport(cityData);
  // ...
}
```

上述示例中，② `Precipitation` 和 ① `Temperature` 分别调用 `cache` 来创建一个新的记忆化函数，各自进行缓存查找。如果两个组件都为相同的 `cityData` 渲染，就会重复调用 `calculateWeekReport`。

此外，`Temperature` 每次渲染都会创建 ① 新的记忆化函数，完全无法实现缓存共享。

为了最大限度地提高缓存命中率、减少工作量，两个组件应调用同一个记忆化函数来访问同一缓存。具体来说，可以在一个专门的模块中定义记忆化函数，然后让各个组件通过 [`import`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/import) 导入它。

```js [[3, 5, "export default cache(calculateWeekReport)"]]
// getWeekReport.js
import {cache} from 'react';
import {calculateWeekReport} from './report';

export default cache(calculateWeekReport);
```

```js [[3, 2, "getWeekReport", 0], [3, 5, "getWeekReport"]]
// Temperature.js
import getWeekReport from './getWeekReport';

export default function Temperature({cityData}) {
	const report = getWeekReport(cityData);
  // ...
}
```

```js [[3, 2, "getWeekReport", 0], [3, 5, "getWeekReport"]]
// Precipitation.js
import getWeekReport from './getWeekReport';

export default function Precipitation({cityData}) {
  const report = getWeekReport(cityData);
  // ...
}
```

这里，两个组件都调用 `./getWeekReport.js` 导出的 ③ 同一个记忆化函数，读取和写入同一个缓存。

:::

### 共享数据快照 {#take-and-share-snapshot-of-data}

要在组件之间共享数据快照，请将 `fetch` 等数据获取函数传给 `cache`。当多个组件发起同样的数据获取时，只会执行一次请求，返回的数据会被缓存并在各个组件间共享。整个服务端渲染期间，所有组件都引用同一份数据快照。

```js [[1, 4, "city"], [1, 5, "fetchTemperature(city)"], [2, 4, "getTemperature"], [2, 9, "getTemperature"], [1, 9, "city"], [2, 14, "getTemperature"], [1, 14, "city"]]
import {cache} from 'react';
import {fetchTemperature} from './api.js';

const getTemperature = cache(async (city) => {
	return await fetchTemperature(city);
});

async function AnimatedWeatherCard({city}) {
	const temperature = await getTemperature(city);
	// ...
}

async function MinimalWeatherCard({city}) {
	const temperature = await getTemperature(city);
	// ...
}
```

如果 `AnimatedWeatherCard` 和 `MinimalWeatherCard` 都为同一个 ① `city` 渲染，它们会从 ② 记忆化函数接收到同一份数据快照。

如果 `AnimatedWeatherCard` 和 `MinimalWeatherCard` 为 ② `getTemperature` 提供不同的 ① `city` 参数，`fetchTemperature` 就会被调用两次，每个调用处都会收到不同的数据。

① `city` 充当缓存键。

:::info[提示]

③ 异步渲染仅支持服务端组件。

```js [[3, 1, "async"], [3, 2, "await"]]
async function AnimatedWeatherCard({city}) {
	const temperature = await getTemperature(city);
	// ...
}
```

关于在客户端组件中渲染使用异步数据的组件，请参见 [`use()` 文档](/zh-doc-react/reference/react/use/)。

:::

### 预加载数据 {#preload-data}

通过缓存耗时较长的数据获取，可以在组件渲染之前启动异步工作。

```jsx [[2, 6, "await getUser(id)"], [1, 17, "getUser(id)"]]
const getUser = cache(async (id) => {
  return await db.user.query(id);
});

async function Profile({id}) {
  const user = await getUser(id);
  return (
    <section>
      <img src={user.profilePic} />
      <h2>{user.name}</h2>
    </section>
  );
}

function Page({id}) {
  // ✅ Good: start fetching the user data
  getUser(id);
  // ... some computational work
  return (
    <>
      <Profile id={id} />
    </>
  );
}
```

渲染 `Page` 时，组件调用 ① `getUser`，但请注意，它并没有使用返回的数据。这次提前的 ① `getUser` 调用启动异步数据库查询，同时 `Page` 继续进行其他计算工作并渲染子组件。

渲染 `Profile` 时，我们再次调用 ② `getUser`。如果最初的 ① `getUser` 调用已经返回并缓存了用户数据，那么当 `Profile` ② 请求并等待这份数据时，它只需从缓存读取，无须再次进行远程过程调用。如果 ① 初次数据请求尚未完成，这种模式下的数据预加载也能减少数据获取的延迟。

:::details[深入探讨：缓存异步工作]

#### 缓存异步工作 {#caching-asynchronous-work}

求值一个[异步函数](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/async_function)时，你会获得一个代表这项工作的 [Promise](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise)。该 Promise 保存工作的状态（*pending*、*fulfilled*、*failed*）以及最终确定的结果。

在这个示例中，异步函数 ① `fetchData` 返回一个正在等待 `fetch` 的 Promise。

```js [[1, 1, "fetchData()"], [2, 8, "getData()"], [3, 10, "getData()"]]
async function fetchData() {
  return await fetch(`https://...`);
}

const getData = cache(fetchData);

async function MyComponent() {
  getData();
  // ... some computational work
  await getData();
  // ...
}
```

第一次调用 ② `getData` 时，① `fetchData` 返回的 Promise 被缓存。后续的查找就会返回同一个 Promise。

请注意，第一次 ② `getData` 调用没有使用 `await`，而 ③ 第二次调用使用了。[`await`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/await) 是一个 JavaScript 运算符，会等待并返回 Promise 确定后的结果。第一次 ② `getData` 调用只是启动 `fetch`，将 Promise 缓存起来供第二次 ③ `getData` 调用查找。

如果在 ③ 第二次调用时 Promise 仍处于 *pending*（待定）状态，`await` 就会暂停等待结果。这里的优化在于：等待 `fetch` 的同时，React 可以继续进行计算工作，从而减少 ③ 第二次调用的等待时间。

如果 Promise 已经确定，无论是错误还是 *fulfilled*（已兑现）的结果，`await` 都会立即返回该值（错误时抛出）。两种情况下都能获得性能收益。

:::

:::warning[易错点]

##### 在组件之外调用记忆化函数不会使用缓存。 {#pitfall-memoized-call-outside-component}

```jsx [[1, 3, "getUser"]]
import {cache} from 'react';

const getUser = cache(async (userId) => {
  return await db.user.query(userId);
});

// 🚩 Wrong: Calling memoized function outside of component will not memoize.
getUser('demo-id');

async function DemoProfile() {
  // ✅ Good: `getUser` will memoize.
  const user = await getUser('demo-id');
  return <Profile user={user} />;
}
```

React 只会为组件内部的记忆化函数提供缓存访问能力。在组件外调用 ① `getUser` 时，仍会执行该函数，但既不会读取也不会更新缓存。

这是因为缓存访问能力是通过 [context](/zh-doc-react/learn/passing-data-deeply-with-context/) 提供的，而 context 只能从组件中访问。

:::

:::details[深入探讨：何时使用 cache、memo 或 useMemo？]

#### 何时应使用 `cache`、[`memo`](/zh-doc-react/reference/react/memo/) 或 [`useMemo`](/zh-doc-react/reference/react/useMemo/)？ {#cache-memo-usememo}

这些 API 都提供记忆化能力，但它们预期记忆化的对象、能够访问缓存的对象以及缓存失效的时机有所不同。

#### `useMemo` {#deep-dive-use-memo}

一般而言，应使用 [`useMemo`](/zh-doc-react/reference/react/useMemo/) 缓存客户端组件中跨渲染使用的高开销计算，例如对组件内部的数据转换结果进行记忆化。

```jsx {expectedErrors: {'react-compiler': [4]}} {4}
'use client';

function WeatherReport({record}) {
  const avgTemp = useMemo(() => calculateAvg(record), record);
  // ...
}

function App() {
  const record = getRecord();
  return (
    <>
      <WeatherReport record={record} />
      <WeatherReport record={record} />
    </>
  );
}
```

在这个示例中，`App` 使用同一条记录渲染两个 `WeatherReport`。即使两个组件执行相同的工作，它们也无法共享这项工作。`useMemo` 的缓存仅在组件本地有效。

但是，`useMemo` 能够确保：如果 `App` 重新渲染，而 `record` 对象没有改变，每个组件实例都会跳过计算，并使用记忆化的 `avgTemp` 值。`useMemo` 只缓存具有给定依赖项的最近一次 `avgTemp` 计算结果。

#### `cache` {#deep-dive-cache}

通常，应在服务端组件中使用 `cache`，对可以在组件之间共享的工作进行记忆化。

```js [[1, 12, "<WeatherReport city={city} />"], [3, 13, "<WeatherReport city={city} />"], [2, 1, "cache(fetchReport)"]]
const cachedFetchReport = cache(fetchReport);

function WeatherReport({city}) {
  const report = cachedFetchReport(city);
  // ...
}

function App() {
  const city = "Los Angeles";
  return (
    <>
      <WeatherReport city={city} />
      <WeatherReport city={city} />
    </>
  );
}
```

将上一个示例改为使用 `cache` 后，③ 第二个 `WeatherReport` 实例能够跳过重复工作，并从与 ① 第一个 `WeatherReport` 相同的缓存中读取结果。与上一个示例的另一个区别是，`cache` 也推荐用于 ② 记忆化数据获取，而 `useMemo` 应仅用于计算。

目前，`cache` 只应在服务端组件中使用，缓存会在不同服务端请求之间失效。

#### `memo` {#deep-dive-memo}

应使用 [`memo`](/zh-doc-react/reference/react/memo/)，在组件的 props 未改变时阻止该组件重新渲染。

```js
'use client';

function WeatherReport({record}) {
  const avgTemp = calculateAvg(record);
  // ...
}

const MemoWeatherReport = memo(WeatherReport);

function App() {
  const record = getRecord();
  return (
    <>
      <MemoWeatherReport record={record} />
      <MemoWeatherReport record={record} />
    </>
  );
}
```

本示例中，两个 `MemoWeatherReport` 组件在首次渲染时都会调用 `calculateAvg`。但是，如果 `App` 重新渲染，而 `record` 没有变化，那么所有 props 都没有变化，`MemoWeatherReport` 不会重新渲染。

与 `useMemo` 相比，`memo` 根据 props 对组件渲染进行记忆化，而不是对具体计算进行记忆化。类似 `useMemo`，记忆化组件只缓存具有最近一组 props 值的上一次渲染。一旦 props 发生变化，缓存就会失效，组件会重新渲染。

:::

---

## 故障排查 {#troubleshooting}

### 即使使用相同参数调用，记忆化函数仍会运行 {#memoized-function-still-runs}

参见之前提到的易错点：

- [调用不同的记忆化函数会从不同的缓存中读取数据。](#pitfall-different-memoized-functions)
- [在组件之外调用记忆化函数不会使用缓存。](#pitfall-memoized-call-outside-component)

如果上述情况均不适用，则问题可能出在 React 检查缓存是否存在对应结果的方式上。

如果参数不是[基本类型](https://developer.mozilla.org/en-US/docs/Glossary/Primitive)（例如对象、函数、数组），请确保传入同一个对象引用。

调用记忆化函数时，React 会查找输入参数，看看结果是否已缓存。React 会使用参数的浅相等比较来判断是否命中缓存。

```js
import {cache} from 'react';

const calculateNorm = cache((vector) => {
  // ...
});

function MapMarker(props) {
  // 🚩 Wrong: props is an object that changes every render.
  const length = calculateNorm(props);
  // ...
}

function App() {
  return (
    <>
      <MapMarker x={10} y={10} z={10} />
      <MapMarker x={10} y={10} z={10} />
    </>
  );
}
```

在这种情况下，两个 `MapMarker` 看起来在执行相同的工作，并以相同的 `{x: 10, y: 10, z:10}` 值调用 `calculateNorm`。虽然对象包含相同的值，但它们并非同一个对象引用，因为每个组件都会创建自己的 `props` 对象。

React 会对输入调用 [`Object.is`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/is)，验证是否命中缓存。

```js {3,9}
import {cache} from 'react';

const calculateNorm = cache((x, y, z) => {
  // ...
});

function MapMarker(props) {
  // ✅ Good: Pass primitives to memoized function
  const length = calculateNorm(props.x, props.y, props.z);
  // ...
}

function App() {
  return (
    <>
      <MapMarker x={10} y={10} z={10} />
      <MapMarker x={10} y={10} z={10} />
    </>
  );
}
```

一种解决方法是将向量的各个维度传给 `calculateNorm`。这种方法之所以有效，是因为维度本身都是基本类型。

另一种方法是将向量对象自身作为 prop 传给组件。我们需要向两个组件实例传入同一个对象。

```js {3,9,14}
import {cache} from 'react';

const calculateNorm = cache((vector) => {
  // ...
});

function MapMarker(props) {
  // ✅ Good: Pass the same `vector` object
  const length = calculateNorm(props.vector);
  // ...
}

function App() {
  const vector = [10, 10, 10];
  return (
    <>
      <MapMarker vector={vector} />
      <MapMarker vector={vector} />
    </>
  );
}
```
