---
title: "响应事件"
slug: "learn/responding-to-events"
original: "https://react.dev/learn/responding-to-events"
sourceHash: "d44dff801b9997d05a051268d593df6637a8f0c17ec4b2d376b316f38e4acfb0"
---

React 允许你给 JSX 添加 *事件处理函数（event handler）*。事件处理函数是你自己编写的函数，当用户点击、悬停或聚焦表单输入框等交互发生时，它就会执行。

:::tip[你将学到]

- 编写事件处理函数的不同方式
- 如何从父组件传递事件处理逻辑
- 事件如何传播，以及如何阻止传播

:::

## 添加事件处理函数 {#adding-event-handlers}

要添加一个事件处理函数，首先定义一个函数，然后[将其作为 prop 传递](/zh-doc-react/learn/passing-props-to-a-component/)给相应的 JSX 标签。例如，下面是一个还没有任何功能的按钮：

```js
export default function Button() {
  return (
    <button>
      I don't do anything
    </button>
  );
}
```

:::info[交互示例]
[前往 React 官方文档运行示例](https://react.dev/learn/responding-to-events#adding-event-handlers)
:::

可以通过三个步骤，让用户点击按钮时出现一条消息：

1. 在 `Button` 组件*内部*声明名为 `handleClick` 的函数。
2. 在函数内实现逻辑（用 `alert` 显示消息）。
3. 在 `<button>` JSX 标签上添加 `onClick={handleClick}`。

```js
export default function Button() {
  function handleClick() {
    alert('You clicked me!');
  }

  return (
    <button onClick={handleClick}>
      Click me
    </button>
  );
}
```

```css
button { margin-right: 10px; }
```

:::info[交互示例]
[前往 React 官方文档运行示例](https://react.dev/learn/responding-to-events#adding-event-handlers)
:::

你定义了 `handleClick` 函数，然后将其[作为 prop 传递](/zh-doc-react/learn/passing-props-to-a-component/)给 `<button>`。`handleClick` 就是一个**事件处理函数**。事件处理函数：

- 通常定义在组件*内部*。
- 名称以 `handle` 开头，后面跟事件名称。

按照惯例，事件处理函数通常命名为 `handle` 加事件名称。你会经常看到 `onClick={handleClick}`、`onMouseEnter={handleMouseEnter}` 等写法。

也可以直接在 JSX 内联定义事件处理函数：

```jsx
<button onClick={function handleClick() {
  alert('You clicked me!');
}}>
```

或者，用箭头函数写得更简洁一些：

```jsx
<button onClick={() => {
  alert('You clicked me!');
}}>
```

所有这些写法都是等价的。对于简短的函数，内联事件处理函数很方便。

:::warning[易错点]

传给事件处理函数的函数必须是传递过去的，而不是直接调用的。例如：

| 传递函数（正确） | 调用函数（错误） |
| --- | --- |
| `<button onClick={handleClick}>` | `<button onClick={handleClick()}>` |

两者的区别很细微。在第一个示例中，`handleClick` 函数作为 `onClick` 事件处理函数传递给按钮。这样就告诉 React 要记住它，只有当用户点击按钮时才调用这个函数。

在第二个示例中，`handleClick()` 末尾的 `()` 会在[渲染](/zh-doc-react/learn/render-and-commit/)过程中*立即*执行函数，无须发生点击。这是因为 [JSX 的 `{` 和 `}`](/zh-doc-react/learn/javascript-in-jsx-with-curly-braces/) 中的 JavaScript 会立即执行。

当你编写内联代码时，同样的易错点会以另一种形式出现：

| 传递函数（正确） | 调用函数（错误） |
| --- | --- |
| `<button onClick={() => alert('...')}>` | `<button onClick={alert('...')}>` |

像下面这样传入内联代码，并不会在点击时执行，而是在每次组件渲染时执行：

```jsx
// This alert fires when the component renders, not when clicked!
<button onClick={alert('You clicked me!')}>
```

如果想用内联方式定义事件处理函数，可以像下面这样用匿名函数把它包起来：

```jsx
<button onClick={() => alert('You clicked me!')}>
```

这并不是在每次渲染时执行其中的代码，而是创建一个稍后才会被调用的函数。

这两种情况下，想要传入的都是函数：

- `<button onClick={handleClick}>` 传递的是 `handleClick` 函数。
- `<button onClick={() => alert('...')}>` 传递的是 `() => alert('...')` 函数。

[阅读更多关于箭头函数的内容。](https://javascript.info/arrow-functions-basics)

:::

### 在事件处理函数中读取 props {#reading-props-in-event-handlers}

事件处理函数声明在组件内部，因此可以访问组件的 props。下面这个按钮被点击时，会弹出一个包含其 `message` prop 内容的提示框：

```js
function AlertButton({ message, children }) {
  return (
    <button onClick={() => alert(message)}>
      {children}
    </button>
  );
}

export default function Toolbar() {
  return (
    <div>
      <AlertButton message="Playing!">
        Play Movie
      </AlertButton>
      <AlertButton message="Uploading!">
        Upload Image
      </AlertButton>
    </div>
  );
}
```

```css
button { margin-right: 10px; }
```

:::info[交互示例]
[前往 React 官方文档运行示例](https://react.dev/learn/responding-to-events#reading-props-in-event-handlers)
:::

这样，两个按钮就能显示不同的信息。试着修改传给它们的信息。

### 将事件处理函数作为 props 传递 {#passing-event-handlers-as-props}

你经常会希望由父组件指定子组件的事件处理函数。以按钮为例，取决于 `Button` 组件的使用场景，你可能会希望执行不同的函数，例如一个播放电影，另一个上传图片。

要做到这一点，只需将组件从父组件接收的 prop 作为事件处理函数，像下面这样：

```js
function Button({ onClick, children }) {
  return (
    <button onClick={onClick}>
      {children}
    </button>
  );
}

function PlayButton({ movieName }) {
  function handlePlayClick() {
    alert(`Playing ${movieName}!`);
  }

  return (
    <Button onClick={handlePlayClick}>
      Play "{movieName}"
    </Button>
  );
}

function UploadButton() {
  return (
    <Button onClick={() => alert('Uploading!')}>
      Upload Image
    </Button>
  );
}

export default function Toolbar() {
  return (
    <div>
      <PlayButton movieName="Kiki's Delivery Service" />
      <UploadButton />
    </div>
  );
}
```

```css
button { margin-right: 10px; }
```

:::info[交互示例]
[前往 React 官方文档运行示例](https://react.dev/learn/responding-to-events#passing-event-handlers-as-props)
:::

这里，`Toolbar` 组件渲染了 `PlayButton` 和 `UploadButton`：

- `PlayButton` 将 `handlePlayClick` 作为 `onClick` prop 传递给内部的 `Button`。
- `UploadButton` 将 `() => alert('Uploading!')` 作为 `onClick` prop 传递给内部的 `Button`。

最后，你编写的 `Button` 组件接受名为 `onClick` 的 prop。它通过 `onClick={onClick}` 将这个 prop 直接传给浏览器内置的 `<button>`。这样，React 就知道用户点击时应该调用传入的函数。

如果你使用[设计系统](https://uxdesign.cc/everything-you-need-to-know-about-design-systems-54b109851969)，按钮这类组件通常只包含样式而不规定行为。具体行为由 `PlayButton` 和 `UploadButton` 等组件向下传递事件处理函数来指定。

### 命名事件处理函数 props {#naming-event-handler-props}

像 `<button>` 和 `<div>` 这样的内置组件只支持 `onClick` 等[浏览器事件名称](/zh-doc-react/reference/react-dom/components/common/#common-props)。但是，当你构建自己的组件时，事件处理函数 props 可以按你喜欢的方式命名。

按照惯例，事件处理函数 props 应以 `on` 开头，接着是一个大写字母。

例如，`Button` 组件的 `onClick` prop 也可以叫作 `onSmash`：

```js
function Button({ onSmash, children }) {
  return (
    <button onClick={onSmash}>
      {children}
    </button>
  );
}

export default function App() {
  return (
    <div>
      <Button onSmash={() => alert('Playing!')}>
        Play Movie
      </Button>
      <Button onSmash={() => alert('Uploading!')}>
        Upload Image
      </Button>
    </div>
  );
}
```

```css
button { margin-right: 10px; }
```

:::info[交互示例]
[前往 React 官方文档运行示例](https://react.dev/learn/responding-to-events#naming-event-handler-props)
:::

示例中的 `<button onClick={onSmash}>` 表明，浏览器的 `<button>`（小写）仍然需要名为 `onClick` 的 prop，但你自己编写的 `Button` 组件接收的 prop 叫作什么，完全由你决定！

组件支持多种交互时，可以根据应用中的具体概念命名事件处理函数 props。例如，下面的 `Toolbar` 组件接收 `onPlayMovie` 和 `onUploadImage` 事件处理函数：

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
[前往 React 官方文档运行示例](https://react.dev/learn/responding-to-events#naming-event-handler-props)
:::

注意，`App` 组件无须了解 `Toolbar` 会用 `onPlayMovie` 或 `onUploadImage` 来做*什么*。那是 `Toolbar` 的实现细节。这里，`Toolbar` 将它们作为 `onClick` 处理函数往下传递给 `Button`，但将来也可以在触发某个键盘快捷键时调用。按照 `onPlayMovie` 这样的应用特有交互来命名 props，使得你今后能灵活改变它们的使用方式。

:::tip[注意]

确保为事件处理函数使用恰当的 HTML 标签。例如，处理点击时，应该使用 [`<button onClick={handleClick}>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/button)，而不是 `<div onClick={handleClick}>`。使用浏览器真正的 `<button>` 就能利用键盘导航等浏览器内置行为。如果你不喜欢按钮的浏览器默认样式，想让它看起来像链接或其他 UI 元素，可以通过 CSS 实现。[了解更多关于编写无障碍标记的内容。](https://developer.mozilla.org/en-US/docs/Learn/Accessibility/HTML)

:::

## 事件传播 {#event-propagation}

事件处理函数也会捕获组件的子级中发生的事件。我们称事件在树中向上“冒泡”或“传播”：事件从发生位置开始，然后沿树向上传递。

下面这个 `<div>` 包含两个按钮。`<div>` *以及*每个按钮都有自己的 `onClick` 处理函数。你认为点击按钮时，哪些处理函数会执行？

```js
export default function Toolbar() {
  return (
    <div className="Toolbar" onClick={() => {
      alert('You clicked on the toolbar!');
    }}>
      <button onClick={() => alert('Playing!')}>
        Play Movie
      </button>
      <button onClick={() => alert('Uploading!')}>
        Upload Image
      </button>
    </div>
  );
}
```

```css
.Toolbar {
  background: #aaa;
  padding: 5px;
}
button { margin: 5px; }
```

:::info[交互示例]
[前往 React 官方文档运行示例](https://react.dev/learn/responding-to-events#event-propagation)
:::

点击任意一个按钮，它的 `onClick` 会先执行，随后执行父级 `<div>` 的 `onClick`，所以会出现两条消息。如果点击工具栏本身，就只会执行父级 `<div>` 的 `onClick`。

:::warning[易错点]

React 中的所有事件都会传播，除了 `onScroll`，它只在你绑定它的 JSX 标签上生效。

:::

### 阻止传播 {#stopping-propagation}

事件处理函数接收一个**事件对象**作为唯一参数。按照惯例，它通常叫作 `e`，代表“event”。你可以通过这个对象读取事件的信息。

这个事件对象还允许你停止事件传播。如果你想阻止事件到达父组件，就像下面的 `Button` 组件一样调用 `e.stopPropagation()`：

```js
function Button({ onClick, children }) {
  return (
    <button onClick={e => {
      e.stopPropagation();
      onClick();
    }}>
      {children}
    </button>
  );
}

export default function Toolbar() {
  return (
    <div className="Toolbar" onClick={() => {
      alert('You clicked on the toolbar!');
    }}>
      <Button onClick={() => alert('Playing!')}>
        Play Movie
      </Button>
      <Button onClick={() => alert('Uploading!')}>
        Upload Image
      </Button>
    </div>
  );
}
```

```css
.Toolbar {
  background: #aaa;
  padding: 5px;
}
button { margin: 5px; }
```

:::info[交互示例]
[前往 React 官方文档运行示例](https://react.dev/learn/responding-to-events#stopping-propagation)
:::

点击按钮时：

1. React 调用传给 `<button>` 的 `onClick` 处理函数。
2. 这个定义在 `Button` 中的处理函数执行以下操作：
   - 调用 `e.stopPropagation()`，阻止事件继续向上冒泡。
   - 调用 `onClick` 函数，它是从 `Toolbar` 组件传入的 prop。
3. 这个定义在 `Toolbar` 组件中的函数，显示按钮自己的提示信息。
4. 由于传播已停止，父级 `<div>` 的 `onClick` 处理函数*不会*执行。

由于 `e.stopPropagation()` 的作用，点击按钮现在只会显示一个提示框（来自 `<button>`），而不是两个（来自 `<button>` 和父级工具栏的 `<div>`）。点击一个按钮并不等同于点击围绕它的工具栏，因此阻止传播很适合这个 UI。

<details>
<summary>深入探讨：捕获阶段的事件</summary>

#### 捕获阶段的事件 {#capture-phase-events}

极少数情况下，你可能需要捕获子元素上的所有事件，*即使它们已经阻止了传播*。例如，你希望将每一次点击记录到分析系统中，而无须考虑事件传播逻辑。可以通过在事件名称末尾添加 `Capture` 来实现：

```js
<div onClickCapture={() => { /* this runs first */ }}>
  <button onClick={e => e.stopPropagation()} />
  <button onClick={e => e.stopPropagation()} />
</div>
```

每个事件分三个阶段传播：

1. 事件向下传递，调用所有 `onClickCapture` 处理函数。
2. 执行被点击元素的 `onClick` 处理函数。
3. 事件向上传递，调用所有 `onClick` 处理函数。

捕获阶段的事件对于路由器或分析统计等代码很有用，但你大概不会在普通应用代码中使用它们。

</details>

### 传递处理函数：传播的替代方案 {#passing-handlers-as-alternative-to-propagation}

注意这个点击处理函数如何先执行一行代码，*然后*调用父组件传入的 `onClick` prop：

```js {4,5}
function Button({ onClick, children }) {
  return (
    <button onClick={e => {
      e.stopPropagation();
      onClick();
    }}>
      {children}
    </button>
  );
}
```

在调用父级的 `onClick` 事件处理函数之前，你也可以往这个处理函数里添加更多代码。这种模式提供了事件传播的*另一种选择*。它让子组件可以处理事件，同时允许父组件指定额外的行为。和传播不同，它不是自动发生的。但它的优点在于，你能很清楚地追踪某个事件导致执行的整个代码调用链。

如果依赖事件传播，很难弄清哪些处理函数执行了以及为什么执行，可以试试这种方法。

### 阻止默认行为 {#preventing-default-behavior}

有些浏览器事件具有相关的默认行为。例如，点击 `<form>` 内的按钮时，会发生表单提交事件，默认会重新加载整个页面：

```js
export default function Signup() {
  return (
    <form onSubmit={() => alert('Submitting!')}>
      <input />
      <button>Send</button>
    </form>
  );
}
```

```css
button { margin-left: 5px; }
```

:::info[交互示例]
[前往 React 官方文档运行示例](https://react.dev/learn/responding-to-events#preventing-default-behavior)
:::

你可以在事件对象上调用 `e.preventDefault()`，阻止这一行为：

```js
export default function Signup() {
  return (
    <form onSubmit={e => {
      e.preventDefault();
      alert('Submitting!');
    }}>
      <input />
      <button>Send</button>
    </form>
  );
}
```

```css
button { margin-left: 5px; }
```

:::info[交互示例]
[前往 React 官方文档运行示例](https://react.dev/learn/responding-to-events#preventing-default-behavior)
:::

不要混淆 `e.stopPropagation()` 和 `e.preventDefault()`。两者都很有用，但并不相关：

- [`e.stopPropagation()`](https://developer.mozilla.org/docs/Web/API/Event/stopPropagation) 阻止上层标签所绑定的事件处理函数执行。
- [`e.preventDefault()`](https://developer.mozilla.org/docs/Web/API/Event/preventDefault) 阻止那些具有浏览器默认行为的少数事件执行其默认行为。

## 事件处理函数可以产生副作用吗？ {#can-event-handlers-have-side-effects}

当然可以！事件处理函数是产生副作用的最佳场所。

与渲染函数不同，事件处理函数无须保持[纯净](/zh-doc-react/learn/keeping-components-pure/)，因此非常适合*改变*某些东西。例如，随着输入更新输入框的值，或者点击按钮时修改一个列表。不过，要改变信息，首先必须有一种方式来存储它。在 React 中，这通过[状态，也就是组件的记忆](/zh-doc-react/learn/state-a-components-memory/)实现。下一页将详细介绍它。

:::tip[小结]

- 将函数作为 prop 传给 `<button>` 这样的元素，就能处理事件。
- 事件处理函数必须传递，**而不是调用！** 使用 `onClick={handleClick}`，而不是 `onClick={handleClick()}`。
- 可以单独定义事件处理函数，也可以内联定义。
- 事件处理函数定义在组件内部，所以能够访问 props。
- 可以在父组件中声明事件处理函数，并将其作为 prop 传递给子组件。
- 可以使用适合应用场景的名称定义自己的事件处理函数 props。
- 事件向上传播。调用第一个参数上的 `e.stopPropagation()` 可以阻止它。
- 事件可能具有你不希望执行的浏览器默认行为。调用 `e.preventDefault()` 可以阻止它。
- 在子组件的处理函数中显式调用作为 prop 传入的事件处理函数，是传播的一种不错的替代方式。

:::

## 试试这些挑战

#### 修复一个事件处理函数 {#fix-an-event-handler}

点击这个按钮，本应让页面背景在白色和黑色之间切换。但实际上点击后什么也没发生。请修复这个问题。（不用担心 `handleClick` 内部的逻辑，那部分没有问题。）

```js {expectedErrors: {'react-compiler': [5, 7]}}
export default function LightSwitch() {
  function handleClick() {
    let bodyStyle = document.body.style;
    if (bodyStyle.backgroundColor === 'black') {
      bodyStyle.backgroundColor = 'white';
    } else {
      bodyStyle.backgroundColor = 'black';
    }
  }

  return (
    <button onClick={handleClick()}>
      Toggle the lights
    </button>
  );
}
```

:::info[交互示例]
[前往 React 官方文档完成挑战](https://react.dev/learn/responding-to-events#fix-an-event-handler)
:::

<details>
<summary>解答</summary>

问题在于 `<button onClick={handleClick()}>` 在渲染时*调用*了 `handleClick` 函数，而不是*传递*这个函数。去掉 `()` 调用，把它改成 `<button onClick={handleClick}>` 后就能解决问题：

```js
export default function LightSwitch() {
  function handleClick() {
    let bodyStyle = document.body.style;
    if (bodyStyle.backgroundColor === 'black') {
      bodyStyle.backgroundColor = 'white';
    } else {
      bodyStyle.backgroundColor = 'black';
    }
  }

  return (
    <button onClick={handleClick}>
      Toggle the lights
    </button>
  );
}
```

:::info[交互示例]
[前往 React 官方文档查看解答](https://react.dev/learn/responding-to-events#fix-an-event-handler)
:::

也可以把调用包在另一个函数里，就像 `<button onClick={() => handleClick()}>`：

```js
export default function LightSwitch() {
  function handleClick() {
    let bodyStyle = document.body.style;
    if (bodyStyle.backgroundColor === 'black') {
      bodyStyle.backgroundColor = 'white';
    } else {
      bodyStyle.backgroundColor = 'black';
    }
  }

  return (
    <button onClick={() => handleClick()}>
      Toggle the lights
    </button>
  );
}
```

:::info[交互示例]
[前往 React 官方文档查看解答](https://react.dev/learn/responding-to-events#fix-an-event-handler)
:::

</details>

#### 接好事件处理函数 {#wire-up-the-events}

这个 `ColorSwitch` 组件渲染了一个按钮，预期功能是改变页面颜色。请把它与从父组件接收到的 `onChangeColor` 事件处理函数 prop 连接起来，使点击按钮时颜色发生变化。

完成以后，注意点击按钮也会让页面的点击计数增加。编写父组件的同事坚持认为 `onChangeColor` 没有增加任何计数器。还有什么事情可能发生？请修复它，让点击按钮*只*改变颜色，*不*增加计数。

```js src/ColorSwitch.js active
export default function ColorSwitch({
  onChangeColor
}) {
  return (
    <button>
      Change color
    </button>
  );
}
```

```js src/App.js hidden
import { useState } from 'react';
import ColorSwitch from './ColorSwitch.js';

export default function App() {
  const [clicks, setClicks] = useState(0);

  function handleClickOutside() {
    setClicks(c => c + 1);
  }

  function getRandomLightColor() {
    let r = 150 + Math.round(100 * Math.random());
    let g = 150 + Math.round(100 * Math.random());
    let b = 150 + Math.round(100 * Math.random());
    return `rgb(${r}, ${g}, ${b})`;
  }

  function handleChangeColor() {
    let bodyStyle = document.body.style;
    bodyStyle.backgroundColor = getRandomLightColor();
  }

  return (
    <div style={{ width: '100%', height: '100%' }} onClick={handleClickOutside}>
      <ColorSwitch onChangeColor={handleChangeColor} />
      <br />
      <br />
      <h2>Clicks on the page: {clicks}</h2>
    </div>
  );
}
```

:::info[交互示例]
[前往 React 官方文档完成挑战](https://react.dev/learn/responding-to-events#wire-up-the-events)
:::

<details>
<summary>解答</summary>

首先，需要添加事件处理函数，像 `<button onClick={onChangeColor}>` 这样。

但是，这会引入计数器增加的问题。如果 `onChangeColor` 确实如同事所言没有做这件事，那么问题就在于这个事件向上传播，被某个上面的处理函数执行了计数操作。要解决它，需要停止传播。但别忘了仍然要调用 `onChangeColor`。

```js src/ColorSwitch.js active
export default function ColorSwitch({
  onChangeColor
}) {
  return (
    <button onClick={e => {
      e.stopPropagation();
      onChangeColor();
    }}>
      Change color
    </button>
  );
}
```

```js src/App.js hidden
import { useState } from 'react';
import ColorSwitch from './ColorSwitch.js';

export default function App() {
  const [clicks, setClicks] = useState(0);

  function handleClickOutside() {
    setClicks(c => c + 1);
  }

  function getRandomLightColor() {
    let r = 150 + Math.round(100 * Math.random());
    let g = 150 + Math.round(100 * Math.random());
    let b = 150 + Math.round(100 * Math.random());
    return `rgb(${r}, ${g}, ${b})`;
  }

  function handleChangeColor() {
    let bodyStyle = document.body.style;
    bodyStyle.backgroundColor = getRandomLightColor();
  }

  return (
    <div style={{ width: '100%', height: '100%' }} onClick={handleClickOutside}>
      <ColorSwitch onChangeColor={handleChangeColor} />
      <br />
      <br />
      <h2>Clicks on the page: {clicks}</h2>
    </div>
  );
}
```

:::info[交互示例]
[前往 React 官方文档查看解答](https://react.dev/learn/responding-to-events#wire-up-the-events)
:::

</details>
