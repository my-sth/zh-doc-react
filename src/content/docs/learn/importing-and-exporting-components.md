---
title: "导入与导出组件"
slug: "learn/importing-and-exporting-components"
original: "https://react.dev/learn/importing-and-exporting-components"
sourceHash: "824008d669470fa7b80a3380f7d7ff473696384559b1f9d1f33394c45d18f5ee"
---

组件的神奇之处在于可复用性：可以创建由其他组件组合构成的组件。不过，随着嵌套的组件越来越多，往往适合将它们拆分到不同文件中。这既可以让文件容易浏览，又能在更多地方复用组件。

:::tip[你将学到]

- 什么是根组件文件
- 如何导入与导出组件
- 何时使用默认导入/导出与具名导入/导出
- 如何从同一文件导入和导出多个组件
- 如何将组件拆分到多个文件

:::

## 根组件文件 {#the-root-component-file}

在[编写第一个组件](/zh-doc-react/learn/your-first-component/)一节中，你创建了一个 `Profile` 组件和渲染它的 `Gallery` 组件：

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
[在 React 官方文档运行或编辑此示例 ↗](https://react.dev/learn/importing-and-exporting-components#the-root-component-file)
:::

它们目前都放在一个**根组件文件**中，在本例中名为 `App.js`。不过根据项目配置的不同，根组件可能位于其他文件中。如果你使用 Next.js 等具备基于文件的路由机制的框架，每个页面的根组件都会不同。

## 导出与导入组件 {#exporting-and-importing-a-component}

假如将来想改变应用的首页，在上面放置一份科学书籍列表；或者想将所有个人资料放到其他位置，该怎么办？可以将 `Gallery` 和 `Profile` 移出根组件文件，使它们更加模块化，并可在其他文件中复用。移动一个组件只需要三步：

1. **创建**一个新的 JS 文件，用来放置组件。
2. 从这个文件中**导出**函数组件（采用[默认导出](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Statements/export#using_the_default_export)或[具名导出](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Statements/export#using_named_exports)）。
3. 在需要使用该组件的文件中**导入**它（采用对应的[默认导入](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Statements/import#importing_defaults)或[具名导入](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Statements/import#import_a_single_export_from_a_module)语法）。

下面我们将 `Profile` 和 `Gallery` 从 `App.js` 中移出，放入名为 `Gallery.js` 的新文件。现在可以修改 `App.js`，从 `Gallery.js` 导入 `Gallery`：

```js src/App.js
import Gallery from './Gallery.js';

export default function App() {
  return (
    <Gallery />
  );
}
```

```js src/Gallery.js
function Profile() {
  return (
    <img
      src="https://react.dev/images/docs/scientists/QIrZWGIs.jpg"
      alt="Alan L. Hart"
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
[在 React 官方文档运行或编辑此示例 ↗](https://react.dev/learn/importing-and-exporting-components#exporting-and-importing-a-component)
:::

注意，这个示例已经被拆分为两个组件文件：

1. `Gallery.js`：
   - 定义 `Profile` 组件。它只在本文件内使用，因此未导出。
   - 将 `Gallery` 组件作为**默认导出**。
2. `App.js`：
   - 从 `Gallery.js` **默认导入** `Gallery`。
   - 将根组件 `App` 作为**默认导出**。

:::info[提示]

你可能会遇到省略 `.js` 文件扩展名的写法：

```js
import Gallery from './Gallery';
```

在 React 中，`'./Gallery.js'` 和 `'./Gallery'` 都可以正常工作，不过前者更加接近[原生 ES Modules](https://developer.mozilla.org/docs/Web/JavaScript/Guide/Modules) 的工作方式。

:::

#### 默认导出与具名导出 {#default-vs-named-exports}

JavaScript 有两种主要的值导出方式：默认导出和具名导出。到目前为止，我们的示例都只使用了默认导出。不过，同一个文件中可以使用其中一种，也可以同时使用两种方式。**一个文件最多只能有一个默认导出，但可以有任意多个具名导出。**

![默认导出与具名导出](https://react.dev/images/docs/illustrations/i_import-export.svg)

导出组件的方式决定了需要如何导入它。如果试图用具名导出的导入方式来导入默认导出，就会发生错误！可以借助下表区分：

| 语法 | 导出语句 | 导入语句 |
| --- | --- | --- |
| 默认 | `export default function Button() {}` | `import Button from './Button.js';` |
| 具名 | `export function Button() {}` | `import { Button } from './Button.js';` |

编写默认导入时，你可以在 `import` 后面使用任意名字。例如，也可以写成 `import Banana from './Button.js'`，它仍然会提供相同的默认导出。反过来，具名导入两侧的名称必须匹配，所以它们才叫*具名*导入！

**如果文件只导出一个组件，人们通常使用默认导出；如果文件导出多个组件和值，就采用具名导出。** 无论你偏好哪种代码风格，都应该为组件函数和存放这些函数的文件使用有意义的名称。不建议使用 `export default () => {}` 这样的匿名组件，因为它们会增加调试难度。

## 从同一文件导出与导入多个组件 {#exporting-and-importing-multiple-components-from-the-same-file}

要是你只想展示一个 `Profile`，而不是整个画廊，该怎么办？你也可以导出 `Profile` 组件。但 `Gallery.js` 已经有一个默认导出，而不能有*两个*默认导出。你可以新建文件进行默认导出，也可以为 `Profile` 添加*具名导出*。**一个文件只能有一个默认导出，但可以有许多具名导出！**

:::info[提示]

为了降低混淆默认导出和具名导出的可能，有的团队会选择坚持使用一种风格（默认或具名），或者避免在同一个文件中混用。采用适合你团队的方式即可！

:::

首先，在 `Gallery.js` 中以具名导出的方式**导出** `Profile`（没有 `default` 关键字）：

```js
export function Profile() {
  // ...
}
```

随后，在 `App.js` 中以具名导入的方式（使用大括号）从 `Gallery.js` **导入** `Profile`：

```js
import { Profile } from './Gallery.js';
```

最后，在 `App` 组件中**渲染** `<Profile />`：

```js
export default function App() {
  return <Profile />;
}
```

现在，`Gallery.js` 包含两个导出：默认导出的 `Gallery` 和具名导出的 `Profile`。`App.js` 导入了两者。试试在下方官方示例里将 `<Profile />` 改成 `<Gallery />`，再改回来：

```js src/App.js
import Gallery from './Gallery.js';
import { Profile } from './Gallery.js';

export default function App() {
  return (
    <Profile />
  );
}
```

```js src/Gallery.js
export function Profile() {
  return (
    <img
      src="https://react.dev/images/docs/scientists/QIrZWGIs.jpg"
      alt="Alan L. Hart"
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
[在 React 官方文档运行或编辑此示例 ↗](https://react.dev/learn/importing-and-exporting-components#exporting-and-importing-multiple-components-from-the-same-file)
:::

现在你正在混用默认导出和具名导出：

- `Gallery.js`：
  - 将 `Profile` 组件作为**名为 `Profile` 的具名导出**。
  - 将 `Gallery` 组件作为**默认导出**。
- `App.js`：
  - 从 `Gallery.js` **具名导入名为 `Profile` 的组件**。
  - 从 `Gallery.js` **默认导入** `Gallery`。
  - 将根组件 `App` 作为**默认导出**。

:::tip[小结]

本节你学到了：

- 什么是根组件文件
- 如何导入与导出组件
- 何时、如何使用默认导入/导出与具名导入/导出
- 如何从同一个文件导出多个组件

:::

## 动手练习

#### 进一步拆分组件 {#split-the-components-further}

目前，`Gallery.js` 同时导出了 `Profile` 和 `Gallery`，略显混乱。

将 `Profile` 组件移动到自己的 `Profile.js` 文件中，然后修改 `App` 组件，使它依次渲染 `<Profile />` 和 `<Gallery />`。

你可以对 `Profile` 使用默认导出或具名导出，但务必在 `App.js` 和 `Gallery.js` 中使用与之对应的导入语法！可以参考上面深入探讨中的表格：

| 语法 | 导出语句 | 导入语句 |
| --- | --- | --- |
| 默认 | `export default function Button() {}` | `import Button from './Button.js';` |
| 具名 | `export function Button() {}` | `import { Button } from './Button.js';` |

:::details[提示]

记得在调用组件的地方导入所用组件。`Gallery` 不也使用了 `Profile` 吗？

:::

```js src/App.js
import Gallery from './Gallery.js';
import { Profile } from './Gallery.js';

export default function App() {
  return (
    <div>
      <Profile />
    </div>
  );
}
```

```js src/Gallery.js active
// Move me to Profile.js!
export function Profile() {
  return (
    <img
      src="https://react.dev/images/docs/scientists/QIrZWGIs.jpg"
      alt="Alan L. Hart"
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

```js src/Profile.js
```

```css
img { margin: 0 10px 10px 0; height: 90px; }
```

:::info[交互示例]
[在 React 官方文档运行或编辑此示例 ↗](https://react.dev/learn/importing-and-exporting-components#split-the-components-further)
:::

使用其中一种导出方式实现功能后，再换另一种方式实现。

::::details[解答]

这是使用具名导出的解答：

```js src/App.js
import Gallery from './Gallery.js';
import { Profile } from './Profile.js';

export default function App() {
  return (
    <div>
      <Profile />
      <Gallery />
    </div>
  );
}
```

```js src/Gallery.js
import { Profile } from './Profile.js';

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
export function Profile() {
  return (
    <img
      src="https://react.dev/images/docs/scientists/QIrZWGIs.jpg"
      alt="Alan L. Hart"
    />
  );
}
```

```css
img { margin: 0 10px 10px 0; height: 90px; }
```

:::info[交互示例]
[在 React 官方文档运行或编辑此示例 ↗](https://react.dev/learn/importing-and-exporting-components#split-the-components-further)
:::

这是使用默认导出的解答：

```js src/App.js
import Gallery from './Gallery.js';
import Profile from './Profile.js';

export default function App() {
  return (
    <div>
      <Profile />
      <Gallery />
    </div>
  );
}
```

```js src/Gallery.js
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
img { margin: 0 10px 10px 0; height: 90px; }
```

:::info[交互示例]
[在 React 官方文档运行或编辑此示例 ↗](https://react.dev/learn/importing-and-exporting-components#split-the-components-further)
:::

::::
