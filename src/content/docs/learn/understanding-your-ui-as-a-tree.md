---
title: "以树的形式理解 UI"
slug: "learn/understanding-your-ui-as-a-tree"
original: "https://react.dev/learn/understanding-your-ui-as-a-tree"
sourceHash: "aaba02bd9413f6fb4866ab053959ccfff00ac9cdc71f69ba5c8e4e36de8568ff"
---

你的 React 应用已经初具雏形，其中有许多相互嵌套的组件。React 如何跟踪应用程序的组件结构呢？

React 和许多其他 UI 库都将 UI 建模为一棵树。将应用想象成一棵树，有助于理解组件之间的关系。这种理解能够帮助你调试以后会涉及的诸如性能和状态管理之类的问题。

:::tip[你将学到]

- React 如何「看待」组件结构
- 什么是渲染树，以及它有何用处
- 什么是模块依赖树，以及它有何用处

:::

## 以树的形式理解 UI {#your-ui-as-a-tree}

树是表示事物之间关系的一种模型。UI 经常使用树形结构来表示。例如，浏览器使用树形结构为 HTML（[DOM](https://developer.mozilla.org/docs/Web/API/Document_Object_Model/Introduction)）和 CSS（[CSSOM](https://developer.mozilla.org/docs/Web/API/CSS_Object_Model)）建模。移动平台也使用树来表示视图层级。

<figure class="react-doc-diagram">
  <img class="react-diagram-light" src="/zh-doc-react/images/preserving_state_dom_tree.png" alt="三个横向排列的区域：第一部分有三个竖直排列的矩形，标注 Component A、Component B、Component C；标注 React 的箭头指向中间区域，其中组件树的根节点为 A，子节点为 B 和 C。标注 React DOM 的箭头继续指向第三部分浏览器线框图，其中包含八个节点的树，只有与中间区域子树对应的部分被高亮。" loading="lazy" />
  <img class="react-diagram-dark" src="/zh-doc-react/images/preserving_state_dom_tree.dark.png" alt="三个横向排列的区域：第一部分有三个竖直排列的矩形，标注 Component A、Component B、Component C；标注 React 的箭头指向中间区域，其中组件树的根节点为 A，子节点为 B 和 C。标注 React DOM 的箭头继续指向第三部分浏览器线框图，其中包含八个节点的树，只有与中间区域子树对应的部分被高亮。" loading="lazy" />
  <figcaption>React 根据组件创建 UI 树。本例中的 UI 树随后用于渲染到 DOM。</figcaption>
</figure>

与浏览器和移动平台类似，React 也使用树形结构管理 React 应用中组件之间的关系，为这种关系建模。这些树是理解数据如何在 React 应用中流动、如何优化渲染及应用体积的实用工具。

## 渲染树 {#the-render-tree}

组件的一项重要特性是能够由其他组件组合而成。当我们[嵌套组件](/zh-doc-react/learn/your-first-component/#nesting-and-organizing-components)时，就有了父组件和子组件的概念；每个父组件本身也可能是另一个组件的子组件。

渲染 React 应用时，可以将这些关系建模为一棵树，称为渲染树（render tree）。

下面是一个渲染励志名言的 React 应用：

```js src/App.js
import FancyText from './FancyText';
import InspirationGenerator from './InspirationGenerator';
import Copyright from './Copyright';

export default function App() {
  return (
    <>
      <FancyText title text="Get Inspired App" />
      <InspirationGenerator>
        <Copyright year={2004} />
      </InspirationGenerator>
    </>
  );
}

```

```js src/FancyText.js
export default function FancyText({title, text}) {
  return title
    ? <h1 className='fancy title'>{text}</h1>
    : <h3 className='fancy cursive'>{text}</h3>
}
```

```js src/InspirationGenerator.js
import * as React from 'react';
import quotes from './quotes';
import FancyText from './FancyText';

export default function InspirationGenerator({children}) {
  const [index, setIndex] = React.useState(0);
  const quote = quotes[index];
  const next = () => setIndex((index + 1) % quotes.length);

  return (
    <>
      <p>Your inspirational quote is:</p>
      <FancyText text={quote} />
      <button onClick={next}>Inspire me again</button>
      {children}
    </>
  );
}
```

```js src/Copyright.js
export default function Copyright({year}) {
  return <p className='small'>©️ {year}</p>;
}
```

```js src/quotes.js
export default [
  "Don’t let yesterday take up too much of today.” — Will Rogers",
  "Ambition is putting a ladder against the sky.",
  "A joy that's shared is a joy made double.",
  ];
```

```css
.fancy {
  font-family: 'Georgia';
}
.title {
  color: #007AA3;
  text-decoration: underline;
}
.cursive {
  font-style: italic;
}
.small {
  font-size: 10px;
}
```

:::info[交互示例]
[在 React 官方文档运行或编辑此示例 ↗](https://react.dev/learn/understanding-your-ui-as-a-tree#the-render-tree)
:::

<figure class="react-doc-diagram">
  <img class="react-diagram-light" src="/zh-doc-react/images/render_tree.png" alt="包含五个节点的树形图，每个节点都表示一个组件。树根 App 通过两个标注 renders 的箭头指向 InspirationGenerator 和 FancyText。InspirationGenerator 节点又通过两条箭头指向 FancyText 和 Copyright 节点。" loading="lazy" />
  <img class="react-diagram-dark" src="/zh-doc-react/images/render_tree.dark.png" alt="包含五个节点的树形图，每个节点都表示一个组件。树根 App 通过两个标注 renders 的箭头指向 InspirationGenerator 和 FancyText。InspirationGenerator 节点又通过两条箭头指向 FancyText 和 Copyright 节点。" loading="lazy" />
  <figcaption>React 创建由已渲染组件构成的 UI 树，即渲染树。</figcaption>
</figure>

根据示例应用，可以构建上面的渲染树。

树由节点组成，每个节点代表一个组件。例如，`App`、`FancyText`、`Copyright` 都是树中的节点。

React 渲染树中的根节点就是应用的[根组件](/zh-doc-react/learn/importing-and-exporting-components/#the-root-component-file)。本例中的根组件是 `App`，它是 React 渲染的第一个组件。树中的每个箭头都从父组件指向子组件。

#### 渲染树中的 HTML 标签在哪里？ {#where-are-the-html-elements-in-the-render-tree}

你会发现，以上渲染树并未提及每个组件渲染的 HTML 标签。这是因为渲染树仅由 React [组件](/zh-doc-react/learn/your-first-component/#components-ui-building-blocks)组成。

React 作为 UI 框架，并不依赖特定平台。在 react.dev 上，我们展示的示例渲染于 Web 平台，它使用 HTML 标记作为 UI 基础构件。但 React 应用同样可以渲染到移动平台或桌面平台，这些平台可能使用其他 UI 基础构件，例如 [UIView](https://developer.apple.com/documentation/uikit/uiview) 或 [FrameworkElement](https://learn.microsoft.com/en-us/dotnet/api/system.windows.frameworkelement?view=windowsdesktop-7.0)。

这些平台上的 UI 基础构件并不是 React 的组成部分。无论应用最终渲染到哪个平台，React 渲染树都可以帮助我们深入了解 React 应用。

渲染树表示 React 应用的一次渲染过程。借助[条件渲染](/zh-doc-react/learn/conditional-rendering/)，父组件可根据传入的数据渲染不同的子组件。

可以修改应用，使其根据条件渲染一句励志名言或一种颜色。

```js src/App.js
import FancyText from './FancyText';
import InspirationGenerator from './InspirationGenerator';
import Copyright from './Copyright';

export default function App() {
  return (
    <>
      <FancyText title text="Get Inspired App" />
      <InspirationGenerator>
        <Copyright year={2004} />
      </InspirationGenerator>
    </>
  );
}

```

```js src/FancyText.js
export default function FancyText({title, text}) {
  return title
    ? <h1 className='fancy title'>{text}</h1>
    : <h3 className='fancy cursive'>{text}</h3>
}
```

```js src/Color.js
export default function Color({value}) {
  return <div className="colorbox" style={{backgroundColor: value}} />
}
```

```js src/InspirationGenerator.js
import * as React from 'react';
import inspirations from './inspirations';
import FancyText from './FancyText';
import Color from './Color';

export default function InspirationGenerator({children}) {
  const [index, setIndex] = React.useState(0);
  const inspiration = inspirations[index];
  const next = () => setIndex((index + 1) % inspirations.length);

  return (
    <>
      <p>Your inspirational {inspiration.type} is:</p>
      {inspiration.type === 'quote'
      ? <FancyText text={inspiration.value} />
      : <Color value={inspiration.value} />}

      <button onClick={next}>Inspire me again</button>
      {children}
    </>
  );
}
```

```js src/Copyright.js
export default function Copyright({year}) {
  return <p className='small'>©️ {year}</p>;
}
```

```js src/inspirations.js
export default [
  {type: 'quote', value: "Don’t let yesterday take up too much of today.” — Will Rogers"},
  {type: 'color', value: "#B73636"},
  {type: 'quote', value: "Ambition is putting a ladder against the sky."},
  {type: 'color', value: "#256266"},
  {type: 'quote', value: "A joy that's shared is a joy made double."},
  {type: 'color', value: "#F9F2B4"},
];
```

```css
.fancy {
  font-family: 'Georgia';
}
.title {
  color: #007AA3;
  text-decoration: underline;
}
.cursive {
  font-style: italic;
}
.small {
  font-size: 10px;
}
.colorbox {
  height: 100px;
  width: 100px;
  margin: 8px;
}
```

:::info[交互示例]
[在 React 官方文档运行或编辑此示例 ↗](https://react.dev/learn/understanding-your-ui-as-a-tree#the-render-tree)
:::

<figure class="react-doc-diagram">
  <img class="react-diagram-light" src="/zh-doc-react/images/conditional_render_tree.png" alt="包含六个节点的树形图。最上方 App 节点通过标注 renders 的实线箭头指向 InspirationGenerator 和 FancyText。InspirationGenerator 还有三条箭头：指向 FancyText 和 Color 的箭头是标注 renders? 的虚线，指向 Copyright 的是标注 renders 的实线。" loading="lazy" />
  <img class="react-diagram-dark" src="/zh-doc-react/images/conditional_render_tree.dark.png" alt="包含六个节点的树形图。最上方 App 节点通过标注 renders 的实线箭头指向 InspirationGenerator 和 FancyText。InspirationGenerator 还有三条箭头：指向 FancyText 和 Color 的箭头是标注 renders? 的虚线，指向 Copyright 的是标注 renders 的实线。" loading="lazy" />
  <figcaption>使用条件渲染时，不同次渲染的渲染树中可能包含不同组件。</figcaption>
</figure>

本例中，根据 `inspiration.type` 的值，可能会渲染 `<FancyText>` 或 `<Color>`。各次渲染过程对应的渲染树可能不同。

虽然各次渲染之间的渲染树可能不同，但这类树通常有助于识别 React 应用中的*顶层组件*与*叶子组件*。顶层组件是距离根组件最近的组件，它们会影响下方所有组件的渲染性能，并且往往包含最多的复杂逻辑。叶子组件位于树的底部，没有子组件，而且往往被频繁重新渲染。

识别这些组件类别有助于理解应用的数据流与性能。

## 模块依赖树 {#the-module-dependency-tree}

React 应用中另一种可用树建模的关系是模块依赖关系。当我们[拆分组件](/zh-doc-react/learn/importing-and-exporting-components/#exporting-and-importing-a-component)并将逻辑分散到各自的文件中时，会创建 [JS 模块](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules)，可以从这些模块中导出组件、函数或常量。

模块依赖树中的每个节点都是模块，每条分支代表该模块中的一条 `import` 语句。

以前面的 Inspirations 应用为例，可以构建一棵模块依赖树，简称依赖树。

<figure class="react-doc-diagram">
  <img class="react-diagram-light" src="/zh-doc-react/images/module_dependency_tree.png" alt="包含七个节点的树形图，每个节点标注一个模块名称。顶层节点 App.js 通过标注 imports 的三条箭头指向 InspirationGenerator.js、FancyText.js、Copyright.js。InspirationGenerator.js 节点又通过标注 imports 的三条箭头指向 FancyText.js、Color.js 和 inspirations.js。" loading="lazy" />
  <img class="react-diagram-dark" src="/zh-doc-react/images/module_dependency_tree.dark.png" alt="包含七个节点的树形图，每个节点标注一个模块名称。顶层节点 App.js 通过标注 imports 的三条箭头指向 InspirationGenerator.js、FancyText.js、Copyright.js。InspirationGenerator.js 节点又通过标注 imports 的三条箭头指向 FancyText.js、Color.js 和 inspirations.js。" loading="lazy" />
  <figcaption>Inspirations 应用的模块依赖树。</figcaption>
</figure>

树的根节点是根模块，也称为入口文件，通常就是包含根组件的模块。

与同一应用的渲染树相比，两者结构类似，但也有一些显著区别：

- 构成这棵树的节点代表模块，而非组件。
- 非组件模块（例如 `inspirations.js`）也出现在这棵树中。渲染树只包含组件。
- `Copyright.js` 位于 `App.js` 下，而在渲染树中，`Copyright` 组件则是 `InspirationGenerator` 的子组件。这是因为 `InspirationGenerator` 通过 [children prop](/zh-doc-react/learn/passing-props-to-a-component/#passing-jsx-as-children) 接收 JSX，所以它将 `Copyright` 渲染为子组件，但并不导入该模块。

依赖树有助于确定运行 React 应用所需的模块。构建生产环境的 React 应用时，通常有一个构建步骤，将所有必要的 JavaScript 打包并发送到客户端。负责这一过程的工具称为[打包器](https://developer.mozilla.org/en-US/docs/Learn/Tools_and_testing/Understanding_client-side_tools/Overview#the_modern_tooling_ecosystem)（bundler）。打包器会使用依赖树来确定需要包含哪些模块。

随着应用规模增大，包体积通常也会增大。大体积的代码包会给客户端带来较高的下载和运行成本，并可能推迟 UI 绘制的时间。了解应用的依赖树有助于排查这些问题。

<!-- 原文注释：也许还应该深入介绍条件导入。 -->

:::tip[小结]

- 树是表示实体之间关系的一种常见方式，经常用于 UI 建模。
- 渲染树表示单次渲染中 React 组件之间的嵌套关系。
- 使用条件渲染时，不同次渲染的渲染树可能变化。对于不同的 prop 值，组件可能渲染不同的子组件。
- 渲染树有助于识别顶层组件与叶子组件。顶层组件影响其下方所有组件的渲染性能，叶子组件则经常被频繁重新渲染。识别它们有助于理解和调试渲染性能。
- 依赖树表示 React 应用的模块依赖关系。
- 构建工具使用依赖树打包发布应用所需的代码。
- 依赖树有助于排查导致绘制变慢的包体积过大问题，并找出优化打包内容的机会。

:::

<!-- 原文待办：添加练习。 -->
