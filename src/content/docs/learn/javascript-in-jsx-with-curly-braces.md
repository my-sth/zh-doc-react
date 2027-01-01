---
title: "在 JSX 中使用大括号访问 JavaScript"
slug: "learn/javascript-in-jsx-with-curly-braces"
original: "https://react.dev/learn/javascript-in-jsx-with-curly-braces"
sourceHash: "e2414b7625135825697d0dd8f0a6e6eb2a5207115f27f076fafd0f0513d6e4b7"
---

JSX 允许你在 JavaScript 文件中编写类似 HTML 的标记，将渲染逻辑和内容放在一起。有时你需要在标记中加入少量 JavaScript 逻辑，或者引用某个动态属性。在这种情况下，可以在 JSX 中使用大括号，为 JavaScript 打开一扇窗。

:::tip[你将学到]

- 如何使用引号传递字符串
- 如何在 JSX 中使用大括号引用 JavaScript 变量
- 如何在 JSX 中使用大括号调用 JavaScript 函数
- 如何在 JSX 中使用大括号传入 JavaScript 对象

:::

## 使用引号传递字符串 {#passing-strings-with-quotes}

当需要给 JSX 传递字符串属性时，可以将它放在单引号或双引号里：

```js
export default function Avatar() {
  return (
    <img
      className="avatar"
      src="https://react.dev/images/docs/scientists/7vQD0fPs.jpg"
      alt="Gregorio Y. Zara"
    />
  );
}
```

```css
.avatar { border-radius: 50%; height: 90px; }
```

:::info[交互示例]
[在 React 官方文档运行或编辑此示例 ↗](https://react.dev/learn/javascript-in-jsx-with-curly-braces#passing-strings-with-quotes)
:::

这里的 `"https://react.dev/images/docs/scientists/7vQD0fPs.jpg"` 和 `"Gregorio Y. Zara"` 是作为字符串传入的。

但如果你想动态指定 `src` 或 `alt` 文本，该怎么做？可以**将 `"` 和 `"` 替换为 `{` 和 `}`，使用 JavaScript 中的值**：

```js
export default function Avatar() {
  const avatar = 'https://react.dev/images/docs/scientists/7vQD0fPs.jpg';
  const description = 'Gregorio Y. Zara';
  return (
    <img
      className="avatar"
      src={avatar}
      alt={description}
    />
  );
}
```

```css
.avatar { border-radius: 50%; height: 90px; }
```

:::info[交互示例]
[在 React 官方文档运行或编辑此示例 ↗](https://react.dev/learn/javascript-in-jsx-with-curly-braces#passing-strings-with-quotes)
:::

注意 `className="avatar"` 和 `src={avatar}` 的区别：前者指定了让图片呈圆形的 CSS 类名 `"avatar"`，后者读取名为 `avatar` 的 JavaScript 变量的值。正是因为大括号允许你直接在标记中使用 JavaScript！

## 使用大括号：通往 JavaScript 世界的窗户 {#using-curly-braces-a-window-into-the-javascript-world}

JSX 是编写 JavaScript 的一种特殊方式。这意味着可以使用大括号 `{ }` 在 JSX 中嵌入 JavaScript。下面的示例先声明了存储科学家姓名的变量 `name`，然后用大括号把它嵌入 `<h1>`：

```js
export default function TodoList() {
  const name = 'Gregorio Y. Zara';
  return (
    <h1>{name}'s To Do List</h1>
  );
}
```

:::info[交互示例]
[在 React 官方文档运行或编辑此示例 ↗](https://react.dev/learn/javascript-in-jsx-with-curly-braces#using-curly-braces-a-window-into-the-javascript-world)
:::

试试在官方示例中将 `name` 的值从 `'Gregorio Y. Zara'` 改为 `'Hedy Lamarr'`，看看列表标题是否发生变化。

大括号中可以使用任意 JavaScript 表达式，包括 `formatDate()` 之类的函数调用：

```js
const today = new Date();

function formatDate(date) {
  return new Intl.DateTimeFormat(
    'en-US',
    { weekday: 'long' }
  ).format(date);
}

export default function TodoList() {
  return (
    <h1>To Do List for {formatDate(today)}</h1>
  );
}
```

:::info[交互示例]
[在 React 官方文档运行或编辑此示例 ↗](https://react.dev/learn/javascript-in-jsx-with-curly-braces#using-curly-braces-a-window-into-the-javascript-world)
:::

### 大括号可以用在哪里？ {#where-to-use-curly-braces}

在 JSX 中，大括号只能用于以下两种场景：

1. **作为文本**直接位于 JSX 标签内部：`<h1>{name}'s To Do List</h1>` 可以正常工作，但 `<{tag}>Gregorio Y. Zara's To Do List</{tag}>` 不行。
2. **作为属性**紧跟在 `=` 后面：`src={avatar}` 会读取变量 `avatar`，而 `src="{avatar}"` 会传入字符串 `"{avatar}"`。

## 使用「双层大括号」：JSX 中的 CSS 和其他对象 {#using-double-curlies-css-and-other-objects-in-jsx}

除了字符串、数字和其他 JavaScript 表达式，还可以在 JSX 中传递对象。对象也用大括号表示，例如 `{ name: "Hedy Lamarr", inventions: 5 }`。因此，要在 JSX 中传递 JavaScript 对象，就必须用另一对大括号将这个对象包起来：<code v-pre>person={{ name: "Hedy Lamarr", inventions: 5 }}</code>。

在 JSX 的内联 CSS 样式中，你可能会看到这种写法。React 并不要求你使用内联样式（大多数情况下用 CSS 类就很好）。但需要内联样式时，你可以给 `style` 属性传递一个对象：

```js
export default function TodoList() {
  return (
    <ul style={{
      backgroundColor: 'black',
      color: 'pink'
    }}>
      <li>Improve the videophone</li>
      <li>Prepare aeronautics lectures</li>
      <li>Work on the alcohol-fuelled engine</li>
    </ul>
  );
}
```

```css
body { padding: 0; margin: 0 }
ul { padding: 20px 20px 20px 40px; margin: 0; }
```

:::info[交互示例]
[在 React 官方文档运行或编辑此示例 ↗](https://react.dev/learn/javascript-in-jsx-with-curly-braces#using-double-curlies-css-and-other-objects-in-jsx)
:::

试试在原文示例中修改 `backgroundColor` 和 `color` 的值。

按下面的方式编写，更容易看清大括号中的 JavaScript 对象：

```js {2-5}
<ul style={
  {
    backgroundColor: 'black',
    color: 'pink'
  }
}>
```

下次在 JSX 中看到 <code v-pre>{{</code> 和 <code v-pre>}}</code> 时，就知道这只不过是在 JSX 大括号中放了一个对象！

:::warning[注意]

内联 `style` 属性的各个样式键用 camelCase（小驼峰命名）表示。例如，HTML 中的 `<ul style="background-color: black">`，在组件中应写成 <code v-pre>&lt;ul style={{ backgroundColor: 'black' }}&gt;</code>。

:::

## JavaScript 对象和大括号的更多用法 {#more-fun-with-javascript-objects-and-curly-braces}

可以将多个表达式放入一个对象，再在 JSX 中通过大括号引用它们：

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
[在 React 官方文档运行或编辑此示例 ↗](https://react.dev/learn/javascript-in-jsx-with-curly-braces#more-fun-with-javascript-objects-and-curly-braces)
:::

在本示例中，JavaScript 对象 `person` 包含一个 `name` 字符串和一个 `theme` 对象：

```js
const person = {
  name: 'Gregorio Y. Zara',
  theme: {
    backgroundColor: 'black',
    color: 'pink'
  }
};
```

组件可以像这样使用 `person` 中的值：

```js
<div style={person.theme}>
  <h1>{person.name}'s Todos</h1>
```

作为模板语言，JSX 非常精简，因为它让你使用 JavaScript 来组织数据和逻辑。

:::tip[小结]

现在，关于 JSX，你已经了解得差不多了：

- JSX 属性中位于引号内的值按字符串传入。
- 大括号让你可以在标记中使用 JavaScript 逻辑和变量。
- 大括号可以用于 JSX 标签内容中，或紧跟在属性的 `=` 之后。
- <code v-pre>{{</code> 和 <code v-pre>}}</code> 并非特殊语法，而是在 JSX 大括号中嵌入一个 JavaScript 对象。

:::

## 动手练习

#### 修复错误 {#fix-the-mistake}

这段代码发生了错误：`Objects are not valid as a React child`（对象不能作为 React 子节点）。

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
      <h1>{person}'s Todos</h1>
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
[在 React 官方文档运行或编辑此示例 ↗](https://react.dev/learn/javascript-in-jsx-with-curly-braces#fix-the-mistake)
:::

你能找到问题吗？

:::details[提示]

看看大括号里放了什么。我们传入的是正确的内容吗？

:::

::::details[解答]

错误的原因是示例尝试将*对象本身*渲染到标记中，而不是字符串：`<h1>{person}'s Todos</h1>` 正在尝试渲染整个 `person` 对象！将原始对象直接作为文本内容会抛出错误，因为 React 不知道你希望如何展示它。

修复方式是将 `<h1>{person}'s Todos</h1>` 改为 `<h1>{person.name}'s Todos</h1>`：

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
[在 React 官方文档运行或编辑此示例 ↗](https://react.dev/learn/javascript-in-jsx-with-curly-braces#fix-the-mistake)
:::

::::

#### 将信息提取到对象中 {#extract-information-into-an-object}

将图片 URL 提取到 `person` 对象中。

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
[在 React 官方文档运行或编辑此示例 ↗](https://react.dev/learn/javascript-in-jsx-with-curly-braces#extract-information-into-an-object)
:::

::::details[解答]

将图片 URL 移到名为 `person.imageUrl` 的属性中，并在 `<img>` 标签里通过大括号读取它：

```js
const person = {
  name: 'Gregorio Y. Zara',
  imageUrl: "https://react.dev/images/docs/scientists/7vQD0fPs.jpg",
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
        src={person.imageUrl}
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
[在 React 官方文档运行或编辑此示例 ↗](https://react.dev/learn/javascript-in-jsx-with-curly-braces#extract-information-into-an-object)
:::

::::

#### 在 JSX 大括号中编写表达式 {#write-an-expression-inside-jsx-curly-braces}

下面的对象中，完整图片 URL 被拆分成四个部分：基础 URL、`imageId`、`imageSize` 和文件扩展名。

我们希望图片 URL 由这些属性拼接而成：基础 URL（始终是 `'https://react.dev/images/docs/scientists/'`）、`imageId`（`'7vQD0fP'`）、`imageSize`（`'s'`）和文件扩展名（始终是 `'.jpg'`）。然而，`<img>` 标签指定 `src` 的方式出了问题。

你能修复它吗？

```js

const baseUrl = 'https://react.dev/images/docs/scientists/';
const person = {
  name: 'Gregorio Y. Zara',
  imageId: '7vQD0fP',
  imageSize: 's',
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
        src="{baseUrl}{person.imageId}{person.imageSize}.jpg"
        alt={person.name}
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
.avatar { border-radius: 50%; }
```

:::info[交互示例]
[在 React 官方文档运行或编辑此示例 ↗](https://react.dev/learn/javascript-in-jsx-with-curly-braces#write-an-expression-inside-jsx-curly-braces)
:::

为了检查修复是否有效，试试在官网示例中将 `imageSize` 的值改为 `'b'`。修改后图片应该变大或变小。

::::details[解答]

可以写成 `src={baseUrl + person.imageId + person.imageSize + '.jpg'}`。

1. `{` 开启 JavaScript 表达式。
2. `baseUrl + person.imageId + person.imageSize + '.jpg'` 产生正确的 URL 字符串。
3. `}` 结束 JavaScript 表达式。

```js
const baseUrl = 'https://react.dev/images/docs/scientists/';
const person = {
  name: 'Gregorio Y. Zara',
  imageId: '7vQD0fP',
  imageSize: 's',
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
        src={baseUrl + person.imageId + person.imageSize + '.jpg'}
        alt={person.name}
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
.avatar { border-radius: 50%; }
```

:::info[交互示例]
[在 React 官方文档运行或编辑此示例 ↗](https://react.dev/learn/javascript-in-jsx-with-curly-braces#write-an-expression-inside-jsx-curly-braces)
:::

还可以将这个表达式移到单独的函数中，如下面的 `getImageUrl`：

```js src/App.js
import { getImageUrl } from './utils.js'

const person = {
  name: 'Gregorio Y. Zara',
  imageId: '7vQD0fP',
  imageSize: 's',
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
        src={getImageUrl(person)}
        alt={person.name}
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

```js src/utils.js
export function getImageUrl(person) {
  return (
    'https://react.dev/images/docs/scientists/' +
    person.imageId +
    person.imageSize +
    '.jpg'
  );
}
```

```css
body { padding: 0; margin: 0 }
body > div > div { padding: 20px; }
.avatar { border-radius: 50%; }
```

:::info[交互示例]
[在 React 官方文档运行或编辑此示例 ↗](https://react.dev/learn/javascript-in-jsx-with-curly-braces#write-an-expression-inside-jsx-curly-braces)
:::

变量和函数能帮助你保持标记简洁！

::::
