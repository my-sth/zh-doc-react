---
title: "描述用户界面"
slug: "learn/describing-the-ui"
original: "https://react.dev/learn/describing-the-ui"
sourceHash: "e60fe2bac558d200a5f03b7209a9fbada007436cc250a9205cf43faac670ad9f"
---

React 是一个用于渲染用户界面（UI）的 JavaScript 库。UI 由按钮、文本和图片等小单元构成。React 让你能将它们组合成可复用、可嵌套的*组件*。无论是网站还是手机应用，屏幕上的所有内容都可以拆分为组件。本章将介绍如何创建组件、自定义组件，以及根据条件展示 React 组件。

:::tip[本章将学习]

- [如何编写第一个 React 组件](/zh-doc-react/learn/your-first-component/)
- [何时以及如何创建包含多个组件的文件](/zh-doc-react/learn/importing-and-exporting-components/)
- [如何使用 JSX 为 JavaScript 添加标记](/zh-doc-react/learn/writing-markup-with-jsx/)
- [如何在 JSX 中使用大括号，从组件访问 JavaScript 功能](/zh-doc-react/learn/javascript-in-jsx-with-curly-braces/)
- [如何通过 props 配置组件](/zh-doc-react/learn/passing-props-to-a-component/)
- [如何根据条件渲染组件](/zh-doc-react/learn/conditional-rendering/)
- [如何一次渲染多个组件](/zh-doc-react/learn/rendering-lists/)
- [如何保持组件纯净，避免令人困惑的缺陷](/zh-doc-react/learn/keeping-components-pure/)
- [为什么以树的形式理解 UI 很有用](/zh-doc-react/learn/understanding-your-ui-as-a-tree/)

:::

## 编写第一个组件 {#your-first-component}

React 应用由彼此独立的 UI 片段构成，这些片段称为*组件*。React 组件就是一个可以嵌入标记的 JavaScript 函数。组件可以小到一个按钮，也可以大到整个页面。下面的 `Gallery` 组件渲染了三个 `Profile` 组件：

```js
function Profile() {
  return (
    <img
      src="https://react.dev/images/docs/scientists/MK3eW3As.jpg"
      alt="Katherine Johnson"
    />
  );
}

export default function Gallery() {
  return (
    <section>
      <h1>Amazing scientists</h1>
      <Profile />
      <Profile />
      <Profile />
    </section>
  );
}
```

```css
img { margin: 0 10px 10px 0; height: 90px; }
```

:::info[交互示例]
[在 React 官方文档运行或编辑此示例 ↗](https://react.dev/learn/describing-the-ui#your-first-component)
:::

阅读 **[编写第一个组件](/zh-doc-react/learn/your-first-component/)**，了解如何声明和使用 React 组件。

## 导入与导出组件 {#importing-and-exporting-components}

你可以在同一个文件中声明许多组件，但文件太大时就会难以浏览。为此，可以将组件*导出*到单独的文件，再从另一个文件中*导入*：

```js src/App.js hidden
import Gallery from './Gallery.js';

export default function App() {
  return (
    <Gallery />
  );
}
```

```js src/Gallery.js active
import Profile from './Profile.js';

export default function Gallery() {
  return (
    <section>
      <h1>Amazing scientists</h1>
      <Profile />
      <Profile />
      <Profile />
    </section>
  );
}
```

```js src/Profile.js
export default function Profile() {
  return (
    <img
      src="https://react.dev/images/docs/scientists/QIrZWGIs.jpg"
      alt="Alan L. Hart"
    />
  );
}
```

```css
img { margin: 0 10px 10px 0; }
```

:::info[交互示例]
[在 React 官方文档运行或编辑此示例 ↗](https://react.dev/learn/describing-the-ui#importing-and-exporting-components)
:::

阅读 **[导入与导出组件](/zh-doc-react/learn/importing-and-exporting-components/)**，了解如何将组件拆分到各自的文件中。

## 使用 JSX 编写标记 {#writing-markup-with-jsx}

每个 React 组件都是一个 JavaScript 函数，其中可以包含要由 React 渲染到浏览器中的标记。React 组件使用名为 JSX 的语法扩展来表示这些标记。JSX 看起来很像 HTML，但语法更严格，而且能展示动态信息。

如果把已有的 HTML 标记粘贴到 React 组件中，不一定能正常运行：

```js
export default function TodoList() {
  return (
    // This doesn't quite work!
    <h1>Hedy Lamarr's Todos</h1>
    <img
      src="https://react.dev/images/docs/scientists/yXOvdOSs.jpg"
      alt="Hedy Lamarr"
      class="photo"
    >
    <ul>
      <li>Invent new traffic lights
      <li>Rehearse a movie scene
      <li>Improve spectrum technology
    </ul>
  );
}
```

```css
img { height: 90px; }
```

:::info[交互示例]
[在 React 官方文档运行或编辑此示例 ↗](https://react.dev/learn/describing-the-ui#writing-markup-with-jsx)
:::

如果你已经有这样的 HTML 代码，可以使用[转换工具](https://transform.tools/html-to-jsx)修正：

```js
export default function TodoList() {
  return (
    <>
      <h1>Hedy Lamarr's Todos</h1>
      <img
        src="https://react.dev/images/docs/scientists/yXOvdOSs.jpg"
        alt="Hedy Lamarr"
        className="photo"
      />
      <ul>
        <li>Invent new traffic lights</li>
        <li>Rehearse a movie scene</li>
        <li>Improve spectrum technology</li>
      </ul>
    </>
  );
}
```

```css
img { height: 90px; }
```

:::info[交互示例]
[在 React 官方文档运行或编辑此示例 ↗](https://react.dev/learn/describing-the-ui#writing-markup-with-jsx)
:::

阅读 **[使用 JSX 编写标记](/zh-doc-react/learn/writing-markup-with-jsx/)**，了解如何编写有效的 JSX。

## 在 JSX 中使用大括号访问 JavaScript {#javascript-in-jsx-with-curly-braces}

JSX 让你能在 JavaScript 文件中编写类似 HTML 的标记，将渲染逻辑和内容保存在同一个地方。有时你想在标记中添加少量 JavaScript 逻辑，或引用某个动态属性。在这种情况下，可以使用 JSX 大括号为 JavaScript「打开一扇窗」：

```js
const person = {
  name: 'Gregorio Y. Zara',
  theme: {
    backgroundColor: 'black',
    color: 'pink'
  }
};

export default function TodoList() {
  return (
    <div style={person.theme}>
      <h1>{person.name}'s Todos</h1>
      <img
        className="avatar"
        src="https://react.dev/images/docs/scientists/7vQD0fPs.jpg"
        alt="Gregorio Y. Zara"
      />
      <ul>
        <li>Improve the videophone</li>
        <li>Prepare aeronautics lectures</li>
        <li>Work on the alcohol-fuelled engine</li>
      </ul>
    </div>
  );
}
```

```css
body { padding: 0; margin: 0 }
body > div > div { padding: 20px; }
.avatar { border-radius: 50%; height: 90px; }
```

:::info[交互示例]
[在 React 官方文档运行或编辑此示例 ↗](https://react.dev/learn/describing-the-ui#javascript-in-jsx-with-curly-braces)
:::

阅读 **[在 JSX 中使用大括号访问 JavaScript](/zh-doc-react/learn/javascript-in-jsx-with-curly-braces/)**，了解如何从 JSX 访问 JavaScript 数据。

## 向组件传递 props {#passing-props-to-a-component}

React 组件通过 *props* 进行通信。每个父组件都可以通过 props 向子组件传递一些信息。Props 可能会让你想到 HTML 属性，不过你可以通过它们传递任意 JavaScript 值，包括对象、数组、函数，甚至 JSX！

```js
import { getImageUrl } from './utils.js'

export default function Profile() {
  return (
    <Card>
      <Avatar
        size={100}
        person={{
          name: 'Katsuko Saruhashi',
          imageId: 'YfeOqp2'
        }}
      />
    </Card>
  );
}

function Avatar({ person, size }) {
  return (
    <img
      className="avatar"
      src={getImageUrl(person)}
      alt={person.name}
      width={size}
      height={size}
    />
  );
}

function Card({ children }) {
  return (
    <div className="card">
      {children}
    </div>
  );
}

```

```js src/utils.js
export function getImageUrl(person, size = 's') {
  return (
    'https://react.dev/images/docs/scientists/' +
    person.imageId +
    size +
    '.jpg'
  );
}
```

```css
.card {
  width: fit-content;
  margin: 5px;
  padding: 5px;
  font-size: 20px;
  text-align: center;
  border: 1px solid #aaa;
  border-radius: 20px;
  background: #fff;
}
.avatar {
  margin: 20px;
  border-radius: 50%;
}
```

:::info[交互示例]
[在 React 官方文档运行或编辑此示例 ↗](https://react.dev/learn/describing-the-ui#passing-props-to-a-component)
:::

阅读 **[向组件传递 props](/zh-doc-react/learn/passing-props-to-a-component/)**，了解如何传递与读取 props。

## 条件渲染 {#conditional-rendering}

组件往往需要根据不同条件展示不同内容。在 React 中，你可以使用 `if` 语句、`&&` 运算符和 `? :` 运算符等 JavaScript 语法来实现 JSX 的条件渲染。

下面的示例使用 JavaScript 的 `&&` 运算符根据条件渲染一个勾选标记：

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
[在 React 官方文档运行或编辑此示例 ↗](https://react.dev/learn/describing-the-ui#conditional-rendering)
:::

阅读 **[条件渲染](/zh-doc-react/learn/conditional-rendering/)**，了解根据不同条件渲染内容的各种方式。

## 渲染列表 {#rendering-lists}

你经常需要从一组数据渲染多个类似的组件。可以结合 React 使用 JavaScript 的 `filter()` 和 `map()`，将数据数组筛选、转换为组件数组。

你需要为数组的每一项指定一个 `key`。通常会使用数据库中的 ID 作为 `key`。即使列表发生变化，React 也能通过 key 跟踪每一项在列表中的位置。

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
  grid-template-columns: 1fr 1fr;
  align-items: center;
}
img { width: 100px; height: 100px; border-radius: 50%; }
h1 { font-size: 22px; }
h2 { font-size: 20px; }
```

:::info[交互示例]
[在 React 官方文档运行或编辑此示例 ↗](https://react.dev/learn/describing-the-ui#rendering-lists)
:::

阅读 **[渲染列表](/zh-doc-react/learn/rendering-lists/)**，了解如何渲染组件列表，以及如何选择 key。

## 保持组件纯净 {#keeping-components-pure}

有些 JavaScript 函数是*纯函数*。纯函数：

- **只处理自己的事情。** 不改变函数调用前已经存在的对象或变量。
- **相同输入得到相同输出。** 输入完全相同时，纯函数应始终返回相同结果。

严格地将组件编写成纯函数有助于避免随着代码规模扩大而出现的整类难以理解的缺陷和不可预测的行为。下面是一个非纯组件的示例：

```js {expectedErrors: {'react-compiler': [5]}}
let guest = 0;

function Cup() {
  // Bad: changing a preexisting variable!
  guest = guest + 1;
  return <h2>Tea cup for guest #{guest}</h2>;
}

export default function TeaSet() {
  return (
    <>
      <Cup />
      <Cup />
      <Cup />
    </>
  );
}
```

:::info[交互示例]
[在 React 官方文档运行或编辑此示例 ↗](https://react.dev/learn/describing-the-ui#keeping-components-pure)
:::

可以通过传入 prop 来让这个组件变得纯净，而不再修改事先存在的变量：

```js
function Cup({ guest }) {
  return <h2>Tea cup for guest #{guest}</h2>;
}

export default function TeaSet() {
  return (
    <>
      <Cup guest={1} />
      <Cup guest={2} />
      <Cup guest={3} />
    </>
  );
}
```

:::info[交互示例]
[在 React 官方文档运行或编辑此示例 ↗](https://react.dev/learn/describing-the-ui#keeping-components-pure)
:::

阅读 **[保持组件纯净](/zh-doc-react/learn/keeping-components-pure/)**，了解如何将组件写成纯净、可预测的函数。

## 以树的形式理解 UI {#your-ui-as-a-tree}

React 使用树来描述组件与模块之间的关系。

React 渲染树体现的是组件之间的父子关系。

<figure class="react-doc-diagram">
  <img class="react-diagram-light" src="/zh-doc-react/images/generic_render_tree.png" alt="一个包含五个节点的树形图，每个节点表示一个组件。顶端根节点 Root Component 通过标注 renders 的箭头连接 Component A 和 Component C。A 通过 renders 箭头连接 B，C 通过 renders 箭头连接 D。" loading="lazy" />
  <img class="react-diagram-dark" src="/zh-doc-react/images/generic_render_tree.dark.png" alt="一个包含五个节点的树形图，每个节点表示一个组件。顶端根节点 Root Component 通过标注 renders 的箭头连接 Component A 和 Component C。A 通过 renders 箭头连接 B，C 通过 renders 箭头连接 D。" loading="lazy" />
  <figcaption>React 渲染树示例。</figcaption>
</figure>

靠近树顶部（即根组件）的组件称为顶层组件，没有子组件的组件称为叶子组件。这种组件分类有助于理解数据流与渲染性能。

描述 JavaScript 模块之间的关系也是理解应用的一种实用方式。我们将这种树称为模块依赖树。

<figure class="react-doc-diagram">
  <img class="react-diagram-light" src="/zh-doc-react/images/generic_dependency_tree.png" alt="一个包含五个节点的树形图，每个节点表示一个 JavaScript 模块。最上方的 RootModule.js 通过标注 imports 的三条箭头连接 ModuleA.js、ModuleB.js 和 ModuleC.js。ModuleC.js 又通过 imports 箭头连接 ModuleD.js。" loading="lazy" />
  <img class="react-diagram-dark" src="/zh-doc-react/images/generic_dependency_tree.dark.png" alt="一个包含五个节点的树形图，每个节点表示一个 JavaScript 模块。最上方的 RootModule.js 通过标注 imports 的三条箭头连接 ModuleA.js、ModuleB.js 和 ModuleC.js。ModuleC.js 又通过 imports 箭头连接 ModuleD.js。" loading="lazy" />
  <figcaption>模块依赖树示例。</figcaption>
</figure>

构建工具通常使用依赖树将所有相关的 JavaScript 代码打包，供客户端下载和渲染。过大的代码包会降低 React 应用的用户体验。理解模块依赖树有助于排查此类问题。

阅读 **[以树的形式理解 UI](/zh-doc-react/learn/understanding-your-ui-as-a-tree/)**，了解如何为 React 应用创建渲染树和模块依赖树，以及它们为什么是改善用户体验与性能的有用思维模型。

## 接下来学什么？ {#whats-next}

前往[编写第一个组件](/zh-doc-react/learn/your-first-component/)，开始逐页阅读本章！

如果你已经熟悉了这些主题，不妨继续阅读[添加交互](/zh-doc-react/learn/adding-interactivity/)。
