---
title: "实战教程：井字棋"
slug: "learn/tutorial-tic-tac-toe"
original: "https://react.dev/learn/tutorial-tic-tac-toe"
sourceHash: "b6cd1e26716e830f713cf78965989c0ee5857fc0ee1ffd50e68eda74bc86b87a"
---

在本教程中，你将制作一个小型井字棋游戏。本教程不要求你具备任何 React 知识。你在这里学到的技术是构建任何 React 应用的基础，完整理解它们将帮助你深入理解 React。

:::info[注意]
本教程面向喜欢**动手学习**、希望快速尝试制作实际作品的人。如果你更喜欢循序渐进地学习每个概念，请从[描述 UI](/zh-doc-react/learn/describing-the-ui/)开始。
:::

本教程分为以下几个部分：

- [教程准备](#setup-for-the-tutorial)会为你提供跟随教程学习的**起点**。
- [概览](#overview)会讲解 React 的**基础知识**：组件、props 和 state。
- [完成游戏](#completing-the-game)会讲解 React 开发中**最常用的技术**。
- [添加时间旅行](#adding-time-travel)会让你更**深入地理解** React 的独特优势。

### 你将构建什么？ {#what-are-you-building}

在本教程中，你将使用 React 构建一个交互式井字棋游戏。

你可以在这里看到完成后的效果：

```js src/App.js
import { useState } from 'react';

function Square({ value, onSquareClick }) {
  return (
    <button className="square" onClick={onSquareClick}>
      {value}
    </button>
  );
}

function Board({ xIsNext, squares, onPlay }) {
  function handleClick(i) {
    if (calculateWinner(squares) || squares[i]) {
      return;
    }
    const nextSquares = squares.slice();
    if (xIsNext) {
      nextSquares[i] = 'X';
    } else {
      nextSquares[i] = 'O';
    }
    onPlay(nextSquares);
  }

  const winner = calculateWinner(squares);
  let status;
  if (winner) {
    status = 'Winner: ' + winner;
  } else {
    status = 'Next player: ' + (xIsNext ? 'X' : 'O');
  }

  return (
    <>
      <div className="status">{status}</div>
      <div className="board-row">
        <Square value={squares[0]} onSquareClick={() => handleClick(0)} />
        <Square value={squares[1]} onSquareClick={() => handleClick(1)} />
        <Square value={squares[2]} onSquareClick={() => handleClick(2)} />
      </div>
      <div className="board-row">
        <Square value={squares[3]} onSquareClick={() => handleClick(3)} />
        <Square value={squares[4]} onSquareClick={() => handleClick(4)} />
        <Square value={squares[5]} onSquareClick={() => handleClick(5)} />
      </div>
      <div className="board-row">
        <Square value={squares[6]} onSquareClick={() => handleClick(6)} />
        <Square value={squares[7]} onSquareClick={() => handleClick(7)} />
        <Square value={squares[8]} onSquareClick={() => handleClick(8)} />
      </div>
    </>
  );
}

export default function Game() {
  const [history, setHistory] = useState([Array(9).fill(null)]);
  const [currentMove, setCurrentMove] = useState(0);
  const xIsNext = currentMove % 2 === 0;
  const currentSquares = history[currentMove];

  function handlePlay(nextSquares) {
    const nextHistory = [...history.slice(0, currentMove + 1), nextSquares];
    setHistory(nextHistory);
    setCurrentMove(nextHistory.length - 1);
  }

  function jumpTo(nextMove) {
    setCurrentMove(nextMove);
  }

  const moves = history.map((squares, move) => {
    let description;
    if (move > 0) {
      description = 'Go to move #' + move;
    } else {
      description = 'Go to game start';
    }
    return (
      <li key={move}>
        <button onClick={() => jumpTo(move)}>{description}</button>
      </li>
    );
  });

  return (
    <div className="game">
      <div className="game-board">
        <Board xIsNext={xIsNext} squares={currentSquares} onPlay={handlePlay} />
      </div>
      <div className="game-info">
        <ol>{moves}</ol>
      </div>
    </div>
  );
}

function calculateWinner(squares) {
  const lines = [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],
    [0, 4, 8],
    [2, 4, 6],
  ];
  for (let i = 0; i < lines.length; i++) {
    const [a, b, c] = lines[i];
    if (squares[a] && squares[a] === squares[b] && squares[a] === squares[c]) {
      return squares[a];
    }
  }
  return null;
}
```

```css src/styles.css
* {
  box-sizing: border-box;
}

body {
  font-family: sans-serif;
  margin: 20px;
  padding: 0;
}

.square {
  background: #fff;
  border: 1px solid #999;
  float: left;
  font-size: 24px;
  font-weight: bold;
  line-height: 34px;
  height: 34px;
  margin-right: -1px;
  margin-top: -1px;
  padding: 0;
  text-align: center;
  width: 34px;
}

.board-row:after {
  clear: both;
  content: '';
  display: table;
}

.status {
  margin-bottom: 10px;
}
.game {
  display: flex;
  flex-direction: row;
}

.game-info {
  margin-left: 20px;
}
```

:::info[交互示例]
[在 React 官方原文中运行、编辑完成版井字棋游戏](https://react.dev/learn/tutorial-tic-tac-toe#what-are-you-building)。
:::

如果你现在还看不懂这段代码，或者不熟悉代码中的语法，也不用担心！本教程旨在帮助你理解 React 及其语法。

建议你在继续学习之前先体验一下上面的井字棋游戏。你会注意到，棋盘右边有一个带编号的列表，记录了游戏中发生的所有走法；随着游戏进行，该列表会不断更新。

体验完成版游戏后，请继续往下阅读。本教程会从一个更加简单的模板开始。接下来，我们先完成准备工作，让你可以开始构建游戏。

## 教程准备 {#setup-for-the-tutorial}

打开下方的在线代码编辑器，点击右上角的 **Fork**，即可在新标签页中通过 CodeSandbox 网站打开编辑器。CodeSandbox 允许你在浏览器中编写代码，并预览用户看到的应用效果。打开的新标签页应该显示一个空方格，以及本教程的初始代码。

```js src/App.js
export default function Square() {
  return <button className="square">X</button>;
}
```

```css src/styles.css
* {
  box-sizing: border-box;
}

body {
  font-family: sans-serif;
  margin: 20px;
  padding: 0;
}

.square {
  background: #fff;
  border: 1px solid #999;
  float: left;
  font-size: 24px;
  font-weight: bold;
  line-height: 34px;
  height: 34px;
  margin-right: -1px;
  margin-top: -1px;
  padding: 0;
  text-align: center;
  width: 34px;
}

.board-row:after {
  clear: both;
  content: '';
  display: table;
}

.status {
  margin-bottom: 10px;
}
.game {
  display: flex;
  flex-direction: row;
}

.game-info {
  margin-left: 20px;
}
```

:::info[交互示例]
[在 React 官方原文中打开初始代码并通过 Fork 开始操作](https://react.dev/learn/tutorial-tic-tac-toe#setup-for-the-tutorial)。
:::

:::info[注意]
你也可以在本地开发环境中跟随本教程学习。为此，需要：

1. 安装 [Node.js](https://nodejs.org/en/)。
2. 在之前打开的 CodeSandbox 标签页中，点击左上角按钮打开菜单，然后选择 **Download Sandbox**，将文件压缩包下载到本地。
3. 解压压缩包，再打开终端，使用 `cd` 切换到解压后的目录。
4. 使用 `npm install` 安装依赖项。
5. 运行 `npm start` 启动本地服务器，并按照提示在浏览器中查看运行的代码。

如果遇到困难，不要因此停下学习！先在线继续学习，以后再尝试本地环境。
:::

## 概览 {#overview}

既然准备工作已经完成，现在我们来概览一下 React！

### 查看初始代码 {#inspecting-the-starter-code}

在 CodeSandbox 中，你会看到三个主要区域：

![包含初始代码的 CodeSandbox](/zh-doc-react/images/tutorial/react-starter-code-codesandbox.png)

1. *Files*（文件）区域：列出 `src` 文件夹中的 `App.js`、`index.js`、`styles.css` 等文件，以及名为 `public` 的文件夹。
2. *代码编辑器*区域：显示所选文件的源代码。
3. *浏览器*区域：显示编写的代码最终呈现的效果。

*Files* 区域中应该已选中 `App.js` 文件。它在*代码编辑器*中的内容应为：

```jsx
export default function Square() {
  return <button className="square">X</button>;
}
```

*浏览器*区域应该显示一个里面有 X 的方格，如下图所示：

![填有 X 的方格](/zh-doc-react/images/tutorial/x-filled-square.png)

现在，我们来看看初始代码中的各个文件。

#### `App.js` {#appjs}

`App.js` 中的代码创建了一个*组件*。在 React 中，组件是一段可复用的代码，代表用户界面的一部分。组件用于渲染、管理和更新应用的 UI 元素。我们逐行查看这个组件，看看它做了什么：

```js {1}
export default function Square() {
  return <button className="square">X</button>;
}
```

第一行定义了一个名为 `Square` 的函数。JavaScript 的 `export` 关键字使得这个函数可以在文件外部访问。`default` 关键字告诉其他使用这段代码的文件，它是当前文件的主要函数。

```js {2}
export default function Square() {
  return <button className="square">X</button>;
}
```

第二行返回一个按钮。JavaScript 的 `return` 关键字表示其后面的内容会作为值返回给函数的调用者。`<button>` 是一个 *JSX 元素*。JSX 元素将 JavaScript 代码和 HTML 标签结合起来，描述你想要展示的内容。`className="square"` 是按钮的一个属性（即 *prop*），告诉 CSS 如何设置按钮的样式。`X` 是按钮内部显示的文本，而 `</button>` 结束该 JSX 元素，表示后续内容不应放在按钮里面。

#### `styles.css` {#stylescss}

在 CodeSandbox 的 *Files* 区域中点击名为 `styles.css` 的文件。该文件定义 React 应用的样式。前两个 *CSS 选择器*（`*` 和 `body`）定义了应用大部分区域的样式，而 `.square` 选择器定义了所有 `className` 属性设置为 `square` 的组件的样式。在你的代码中，它匹配 `App.js` 文件中 Square 组件返回的按钮。

#### `index.js` {#indexjs}

在 CodeSandbox 的 *Files* 区域点击名为 `index.js` 的文件。在本教程中你不需要编辑这个文件，但它是 `App.js` 中创建的组件与 Web 浏览器之间的桥梁。

```jsx
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './styles.css';

import App from './App';
```

第 1～5 行将所有必要的部分引入：

- React
- React 与 Web 浏览器通信的库（React DOM）
- 组件的样式
- 在 `App.js` 中创建的组件

文件中的其余代码将这些部分整合起来，并把最终的产品注入 `public` 文件夹中的 `index.html`。

### 构建棋盘 {#building-the-board}

让我们回到 `App.js`。本教程的剩余部分都将在这里编写。

目前棋盘只有一个方格，但你需要九个！如果直接复制粘贴方格来创建两个方格，如下所示：

```js {2}
export default function Square() {
  return <button className="square">X</button><button className="square">X</button>;
}
```

你会遇到这个错误：

:::danger[控制台错误]
/src/App.js: Adjacent JSX elements must be wrapped in an enclosing tag. Did you want a JSX Fragment `<>...</>`?

相邻的 JSX 元素必须由一个外层标签包裹。你是否想使用 JSX Fragment `<>...</>`？
:::

React 组件需要返回单个 JSX 元素，而不是像两个按钮这样的多个相邻 JSX 元素。要解决这个问题，可以使用 *Fragment*（`<>` 和 `</>`）包裹多个相邻的 JSX 元素，如下所示：

```js {3-6}
export default function Square() {
  return (
    <>
      <button className="square">X</button>
      <button className="square">X</button>
    </>
  );
}
```

现在应该会看到：

![两个填有 X 的方格](/zh-doc-react/images/tutorial/two-x-filled-squares.png)

很好！现在只需要再复制粘贴几次，添加九个方格，然后……

![九个填有 X 的方格排成一行](/zh-doc-react/images/tutorial/nine-x-filled-squares.png)

糟糕！这些方格全都排成一行，而不是棋盘所需的网格。要解决这个问题，需要使用 `div` 将方格分组为多行，并添加一些 CSS 类。在此过程中，可以给每个方格一个编号，以便确定各方格显示的位置。

在 `App.js` 文件中，将 `Square` 组件更新为以下内容：

```js {3-19}
export default function Square() {
  return (
    <>
      <div className="board-row">
        <button className="square">1</button>
        <button className="square">2</button>
        <button className="square">3</button>
      </div>
      <div className="board-row">
        <button className="square">4</button>
        <button className="square">5</button>
        <button className="square">6</button>
      </div>
      <div className="board-row">
        <button className="square">7</button>
        <button className="square">8</button>
        <button className="square">9</button>
      </div>
    </>
  );
}
```

`styles.css` 中定义的 CSS 会为 `className` 为 `board-row` 的 div 设置样式。现在你已经使用带样式的 `div` 将组件分组为多行，井字棋棋盘就做好了：

![填有数字 1 至 9 的井字棋棋盘](/zh-doc-react/images/tutorial/number-filled-board.png)

但现在有一个问题。名为 `Square` 的组件其实已经不是一个方格了。将它重命名为 `Board`，来解决这个问题：

```js {1}
export default function Board() {
  //...
}
```

此时，代码应该类似于这样：

```js
export default function Board() {
  return (
    <>
      <div className="board-row">
        <button className="square">1</button>
        <button className="square">2</button>
        <button className="square">3</button>
      </div>
      <div className="board-row">
        <button className="square">4</button>
        <button className="square">5</button>
        <button className="square">6</button>
      </div>
      <div className="board-row">
        <button className="square">7</button>
        <button className="square">8</button>
        <button className="square">9</button>
      </div>
    </>
  );
}
```

```css src/styles.css
* {
  box-sizing: border-box;
}

body {
  font-family: sans-serif;
  margin: 20px;
  padding: 0;
}

.square {
  background: #fff;
  border: 1px solid #999;
  float: left;
  font-size: 24px;
  font-weight: bold;
  line-height: 34px;
  height: 34px;
  margin-right: -1px;
  margin-top: -1px;
  padding: 0;
  text-align: center;
  width: 34px;
}

.board-row:after {
  clear: both;
  content: '';
  display: table;
}

.status {
  margin-bottom: 10px;
}
.game {
  display: flex;
  flex-direction: row;
}

.game-info {
  margin-left: 20px;
}
```

:::info[交互示例]
[在 React 官方原文章节中运行、编辑棋盘代码](https://react.dev/learn/tutorial-tic-tac-toe#building-the-board)。
:::

:::info[注意]
悄悄说一句……要输入的代码相当多！直接复制粘贴本页的代码也没问题。不过，如果你愿意接受一点挑战，建议只复制自己已经手动输入过至少一次的代码。
:::

### 通过 props 传递数据 {#passing-data-through-props}

接下来，你希望点击某个方格时，将该方格的值从空值改为 "X"。按照目前构建棋盘的方式，你将不得不复制粘贴更新方格的代码九次（每个方格一次）！React 的组件架构允许你创建可复用的组件，避免杂乱、重复的代码，而不用复制粘贴。

首先，将 `Board` 组件中定义第一个方格的那行代码（`<button className="square">1</button>`）复制到一个新的 `Square` 组件中：

```js {1-3}
function Square() {
  return <button className="square">1</button>;
}

export default function Board() {
  // ...
}
```

然后更新 Board 组件，使用 JSX 语法渲染 `Square` 组件：

```js {5-19}
// ...
export default function Board() {
  return (
    <>
      <div className="board-row">
        <Square />
        <Square />
        <Square />
      </div>
      <div className="board-row">
        <Square />
        <Square />
        <Square />
      </div>
      <div className="board-row">
        <Square />
        <Square />
        <Square />
      </div>
    </>
  );
}
```

注意，与浏览器内置的 `div` 不同，自定义组件 `Board` 和 `Square` 的名称必须以大写字母开头。

我们来看看效果：

![填满数字 1 的棋盘](/zh-doc-react/images/tutorial/board-filled-with-ones.png)

糟糕！之前的方格编号丢失了，现在每个方格都显示 "1"。要解决这个问题，你将使用 *props*，把每个方格应当显示的值从父组件（`Board`）传给子组件（`Square`）。

更新 `Square` 组件以读取从 `Board` 传来的 `value` prop：

```js {1}
function Square({ value }) {
  return <button className="square">1</button>;
}
```

`function Square({ value })` 表示可以向 Square 组件传入一个名为 `value` 的 prop。

现在，你希望在每个方格中显示 `value` 而不是 `1`。试着这样写：

```js {2}
function Square({ value }) {
  return <button className="square">value</button>;
}
```

哎呀，这不是你想要的效果：

![填满 value 字样的棋盘](/zh-doc-react/images/tutorial/board-filled-with-value.png)

你想渲染的是组件中名为 `value` 的 JavaScript 变量，而不是 "value" 这个单词。要从 JSX 中“切换到 JavaScript”，需要使用花括号。在 JSX 中这样用花括号包裹 `value`：

```js {2}
function Square({ value }) {
  return <button className="square">{value}</button>;
}
```

此时，你应该看到一个空棋盘：

![空棋盘](/zh-doc-react/images/tutorial/empty-board.png)

原因是 `Board` 组件尚未向所渲染的每个 `Square` 组件传递 `value` prop。要解决这一问题，请为 `Board` 渲染的每个 `Square` 添加 `value` prop：

```js {5-7,10-12,15-17}
export default function Board() {
  return (
    <>
      <div className="board-row">
        <Square value="1" />
        <Square value="2" />
        <Square value="3" />
      </div>
      <div className="board-row">
        <Square value="4" />
        <Square value="5" />
        <Square value="6" />
      </div>
      <div className="board-row">
        <Square value="7" />
        <Square value="8" />
        <Square value="9" />
      </div>
    </>
  );
}
```

现在应该又能看到一个由数字组成的网格：

![填有数字 1 至 9 的井字棋棋盘](/zh-doc-react/images/tutorial/number-filled-board.png)

更新后的代码应该如下所示：

```js src/App.js
function Square({ value }) {
  return <button className="square">{value}</button>;
}

export default function Board() {
  return (
    <>
      <div className="board-row">
        <Square value="1" />
        <Square value="2" />
        <Square value="3" />
      </div>
      <div className="board-row">
        <Square value="4" />
        <Square value="5" />
        <Square value="6" />
      </div>
      <div className="board-row">
        <Square value="7" />
        <Square value="8" />
        <Square value="9" />
      </div>
    </>
  );
}
```

```css src/styles.css
* {
  box-sizing: border-box;
}

body {
  font-family: sans-serif;
  margin: 20px;
  padding: 0;
}

.square {
  background: #fff;
  border: 1px solid #999;
  float: left;
  font-size: 24px;
  font-weight: bold;
  line-height: 34px;
  height: 34px;
  margin-right: -1px;
  margin-top: -1px;
  padding: 0;
  text-align: center;
  width: 34px;
}

.board-row:after {
  clear: both;
  content: '';
  display: table;
}

.status {
  margin-bottom: 10px;
}
.game {
  display: flex;
  flex-direction: row;
}

.game-info {
  margin-left: 20px;
}
```

:::info[交互示例]
[在 React 官方原文章节中运行、编辑通过 props 传值的棋盘](https://react.dev/learn/tutorial-tic-tac-toe#passing-data-through-props)。
:::

### 构建交互式组件 {#making-an-interactive-component}

让我们在点击 `Square` 组件时填入一个 `X`。在 `Square` 内声明名为 `handleClick` 的函数。然后，在 `Square` 返回的按钮 JSX 元素的 props 中添加 `onClick`：

```js {2-4,9}
function Square({ value }) {
  function handleClick() {
    console.log('clicked!');
  }

  return (
    <button
      className="square"
      onClick={handleClick}
    >
      {value}
    </button>
  );
}
```

如果现在点击某个方格，你应该能在 CodeSandbox 的 *Browser* 区域底部的 *Console* 标签页中看到一条日志 `"clicked!"`。再次点击方格会再次记录 `"clicked!"`。消息相同的重复控制台日志不会在控制台中创建更多行，而是在第一条 `"clicked!"` 日志旁显示一个递增的计数器。

:::info[注意]
如果在本地开发环境中跟随本教程，需要打开浏览器的控制台。例如，如果使用 Chrome 浏览器，可以按快捷键 **Shift + Ctrl + J**（Windows/Linux）或 **Option + ⌘ + J**（macOS）查看控制台。
:::

下一步，你希望 Square 组件“记住”它被点击过，并填入一个 "X" 标记。组件使用 *state（状态）* 来“记住”数据。

React 提供了一个特殊的函数 `useState`，你可以在组件中调用它，让组件“记住”信息。我们将 `Square` 的当前值存入 state，并在 `Square` 被点击时修改它。

在文件顶部导入 `useState`。移除 `Square` 组件的 `value` prop。作为替代，在 `Square` 开头添加一行调用 `useState` 的代码，让它返回一个名为 `value` 的状态变量：

```js {1,3,4}
import { useState } from 'react';

function Square() {
  const [value, setValue] = useState(null);

  function handleClick() {
    //...
```

`value` 保存该值，而 `setValue` 是一个可用于修改该值的函数。传给 `useState` 的 `null` 用作此状态变量的初始值，因此这里的 `value` 初始为 `null`。

由于 `Square` 组件不再接收 props，需要从 Board 组件创建的九个 Square 组件中全部移除 `value` prop：

```js {6-8,11-13,16-18}
// ...
export default function Board() {
  return (
    <>
      <div className="board-row">
        <Square />
        <Square />
        <Square />
      </div>
      <div className="board-row">
        <Square />
        <Square />
        <Square />
      </div>
      <div className="board-row">
        <Square />
        <Square />
        <Square />
      </div>
    </>
  );
}
```

现在，将 `Square` 修改为点击时显示 "X"。把事件处理函数中的 `console.log("clicked!");` 替换为 `setValue('X');`。此时，`Square` 组件如下：

```js {5}
function Square() {
  const [value, setValue] = useState(null);

  function handleClick() {
    setValue('X');
  }

  return (
    <button
      className="square"
      onClick={handleClick}
    >
      {value}
    </button>
  );
}
```

在 `onClick` 处理函数中调用这个 `set` 函数，就是告诉 React：每当其 `<button>` 被点击时，重新渲染该 `Square`。更新后，`Square` 的 `value` 将变为 `'X'`，因此你会在棋盘上看到 "X"。点击任意 Square，都应该会出现 "X"：

![向棋盘添加 X](/zh-doc-react/images/tutorial/tictac-adding-x-s.gif)

每个 Square 都有自己的 state：每个 Square 中保存的 `value` 完全独立于其他 Square。当你在组件中调用 `set` 函数时，React 也会自动更新其内部的子组件。

完成上述修改后，你的代码应该如下所示：

```js src/App.js
import { useState } from 'react';

function Square() {
  const [value, setValue] = useState(null);

  function handleClick() {
    setValue('X');
  }

  return (
    <button
      className="square"
      onClick={handleClick}
    >
      {value}
    </button>
  );
}

export default function Board() {
  return (
    <>
      <div className="board-row">
        <Square />
        <Square />
        <Square />
      </div>
      <div className="board-row">
        <Square />
        <Square />
        <Square />
      </div>
      <div className="board-row">
        <Square />
        <Square />
        <Square />
      </div>
    </>
  );
}
```

```css src/styles.css
* {
  box-sizing: border-box;
}

body {
  font-family: sans-serif;
  margin: 20px;
  padding: 0;
}

.square {
  background: #fff;
  border: 1px solid #999;
  float: left;
  font-size: 24px;
  font-weight: bold;
  line-height: 34px;
  height: 34px;
  margin-right: -1px;
  margin-top: -1px;
  padding: 0;
  text-align: center;
  width: 34px;
}

.board-row:after {
  clear: both;
  content: '';
  display: table;
}

.status {
  margin-bottom: 10px;
}
.game {
  display: flex;
  flex-direction: row;
}

.game-info {
  margin-left: 20px;
}
```

:::info[交互示例]
[在 React 官方原文章节中运行、编辑有独立 state 的方格](https://react.dev/learn/tutorial-tic-tac-toe#making-an-interactive-component)。
:::

### React Developer Tools {#react-developer-tools}

React Developer Tools 可以让你检查 React 组件的 props 和 state。它可作为 [Chrome](https://chrome.google.com/webstore/detail/react-developer-tools/fmkadmapgofadopljbjfkapdkoienihi?hl=en)、[Firefox](https://addons.mozilla.org/en-US/firefox/addon/react-devtools/) 和 [Edge](https://microsoftedge.microsoft.com/addons/detail/react-developer-tools/gpphkfbcpidddadnkolkpfckpihlkkil) 的浏览器扩展使用。

安装之后，在使用 React 的站点上，浏览器开发者工具中会出现一个新的 *Components* 标签页。如果你正在 CodeSandbox 中跟随本教程，需要先在新标签页中打开 sandbox 的预览：

![在新标签页中打开](/zh-doc-react/images/tutorial/sandbox-new-tab.png)

然后，在预览页面中打开浏览器开发者工具，找到 *Components* 标签页：

![Components 标签页](/zh-doc-react/images/tutorial/components-tab.png)

要检查屏幕上的某个特定组件，请使用 Components 标签页左上角的按钮：

![使用开发者工具检查组件](/zh-doc-react/images/tutorial/devtools-inspect.gif)

## 完成游戏 {#completing-the-game}

进行到这里，你已经具备了井字棋游戏的所有基本构件。要完成一个完整的游戏，现在还需要在棋盘上交替添加 "X" 和 "O"，并且需要一种判断获胜者的方法。

### 状态提升 {#lifting-state-up}

目前，每个 `Square` 组件都维护游戏状态的一部分。要判断井字棋的获胜者，`Board` 就得以某种方式了解九个 `Square` 组件各自的状态。

你会怎么处理呢？起初，你可能猜想 `Board` 需要向每个 `Square` “询问”该 `Square` 的状态。虽然在 React 中从技术上来说可以实现这种方法，但我们不建议这样做，因为代码会变得难以理解、容易出现错误且难以重构。更好的做法是将游戏状态保存在父组件 `Board` 中，而不是保存在每个 `Square` 中。这样，`Board` 组件可以通过传递 prop 告诉每个 `Square` 应显示什么，就像之前向每个 Square 传递数字一样。

**要从多个子组件收集数据，或者让两个子组件相互通信，应在它们的父组件中声明共享状态。父组件可以通过 props 将该状态向下传回子组件。这使子组件能够彼此保持同步，并与其父组件保持同步。**

重构 React 组件时，将状态提升到父组件是一种常见的做法。

让我们借此机会尝试一下。编辑 `Board` 组件，声明一个名为 `squares` 的状态变量，其默认值为由九个 null 组成的数组，分别对应九个方格：

```js {3}
// ...
export default function Board() {
  const [squares, setSquares] = useState(Array(9).fill(null));
  return (
    // ...
  );
}
```

`Array(9).fill(null)` 创建一个包含九个元素的数组，并将每个元素设置为 `null`。外层的 `useState()` 调用声明了一个名为 `squares` 的状态变量，其初始值为该数组。数组中的每一项对应一个方格的值。稍后填充棋盘时，`squares` 数组将类似于这样：

```jsx
['O', null, 'X', 'X', 'X', 'O', 'O', null, null]
```

现在，`Board` 组件需要将 `value` prop 向下传给它渲染的每个 `Square`：

```js {6-8,11-13,16-18}
export default function Board() {
  const [squares, setSquares] = useState(Array(9).fill(null));
  return (
    <>
      <div className="board-row">
        <Square value={squares[0]} />
        <Square value={squares[1]} />
        <Square value={squares[2]} />
      </div>
      <div className="board-row">
        <Square value={squares[3]} />
        <Square value={squares[4]} />
        <Square value={squares[5]} />
      </div>
      <div className="board-row">
        <Square value={squares[6]} />
        <Square value={squares[7]} />
        <Square value={squares[8]} />
      </div>
    </>
  );
}
```

接下来，编辑 `Square` 组件，接收 Board 组件传来的 `value` prop。为此，需要移除 Square 组件自己对 `value` 的状态记录，以及按钮上的 `onClick` prop：

```js {1,2}
function Square({value}) {
  return <button className="square">{value}</button>;
}
```

此时，你应该看到一个空的井字棋棋盘：

![空棋盘](/zh-doc-react/images/tutorial/empty-board.png)

代码应该如下所示：

```js src/App.js
import { useState } from 'react';

function Square({ value }) {
  return <button className="square">{value}</button>;
}

export default function Board() {
  const [squares, setSquares] = useState(Array(9).fill(null));
  return (
    <>
      <div className="board-row">
        <Square value={squares[0]} />
        <Square value={squares[1]} />
        <Square value={squares[2]} />
      </div>
      <div className="board-row">
        <Square value={squares[3]} />
        <Square value={squares[4]} />
        <Square value={squares[5]} />
      </div>
      <div className="board-row">
        <Square value={squares[6]} />
        <Square value={squares[7]} />
        <Square value={squares[8]} />
      </div>
    </>
  );
}
```

```css src/styles.css
* {
  box-sizing: border-box;
}

body {
  font-family: sans-serif;
  margin: 20px;
  padding: 0;
}

.square {
  background: #fff;
  border: 1px solid #999;
  float: left;
  font-size: 24px;
  font-weight: bold;
  line-height: 34px;
  height: 34px;
  margin-right: -1px;
  margin-top: -1px;
  padding: 0;
  text-align: center;
  width: 34px;
}

.board-row:after {
  clear: both;
  content: '';
  display: table;
}

.status {
  margin-bottom: 10px;
}
.game {
  display: flex;
  flex-direction: row;
}

.game-info {
  margin-left: 20px;
}
```

:::info[交互示例]
[在 React 官方原文章节中运行、编辑状态提升后的空棋盘](https://react.dev/learn/tutorial-tic-tac-toe#lifting-state-up)。
:::

现在，每个 Square 都会接收一个 `value` prop，其值为 `'X'`、`'O'`，或者表示空方格的 `null`。

接下来，需要改变点击 `Square` 时发生的事情。现在，`Board` 组件负责维护哪些方格已被填充。你需要提供一种方式，让 `Square` 能够更新 `Board` 的状态。由于 state 对定义它的组件而言是私有的，无法直接从 `Square` 更新 `Board` 的 state。

作为替代，你将从 `Board` 组件向 `Square` 组件传递一个函数，并让 `Square` 在方格被点击时调用该函数。先从 `Square` 组件被点击时将调用的函数入手，将该函数命名为 `onSquareClick`：

```js {3}
function Square({ value }) {
  return (
    <button className="square" onClick={onSquareClick}>
      {value}
    </button>
  );
}
```

接下来，将 `onSquareClick` 函数添加到 `Square` 组件的 props 中：

```js {1}
function Square({ value, onSquareClick }) {
  return (
    <button className="square" onClick={onSquareClick}>
      {value}
    </button>
  );
}
```

现在，将 `onSquareClick` prop 连接到 `Board` 组件中一个名为 `handleClick` 的函数。要将 `onSquareClick` 与 `handleClick` 连接起来，请向第一个 `Square` 组件的 `onSquareClick` prop 传递一个函数：

```js {7}
export default function Board() {
  const [squares, setSquares] = useState(Array(9).fill(null));

  return (
    <>
      <div className="board-row">
        <Square value={squares[0]} onSquareClick={handleClick} />
        //...
  );
}
```

最后，在 Board 组件内部定义 `handleClick` 函数，用来更新保存棋盘状态的 `squares` 数组：

```js {4-8}
export default function Board() {
  const [squares, setSquares] = useState(Array(9).fill(null));

  function handleClick() {
    const nextSquares = squares.slice();
    nextSquares[0] = "X";
    setSquares(nextSquares);
  }

  return (
    // ...
  )
}
```

`handleClick` 函数使用 JavaScript 数组的 `slice()` 方法创建 `squares` 数组的一个副本（`nextSquares`）。随后，`handleClick` 更新 `nextSquares` 数组，将 `X` 添加到第一个方格（索引 `[0]`）。

调用 `setSquares` 函数可以让 React 知道组件的 state 发生了变化。这将触发使用 `squares` state 的组件（`Board`）及其子组件（组成棋盘的 `Square` 组件）重新渲染。

:::info[注意]
JavaScript 支持[闭包](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Closures)，即内部函数（如 `handleClick`）可以访问外部函数（如 `Board`）中定义的变量和函数。`handleClick` 函数可以读取 `squares` state 并调用 `setSquares` 方法，因为它们都是在 `Board` 函数内部定义的。
:::

现在你可以向棋盘添加 X 了……但只能添加到左上角的方格。`handleClick` 函数被硬编码为更新左上角方格的索引（`0`）。让我们更新 `handleClick`，使其能够更新任意方格。为 `handleClick` 函数添加一个参数 `i`，接收要更新的方格索引：

```js {4,6}
export default function Board() {
  const [squares, setSquares] = useState(Array(9).fill(null));

  function handleClick(i) {
    const nextSquares = squares.slice();
    nextSquares[i] = "X";
    setSquares(nextSquares);
  }

  return (
    // ...
  )
}
```

接下来，需要向 `handleClick` 传递 `i`。你可能会尝试像这样在 JSX 中直接将方格的 `onSquareClick` prop 设置为 `handleClick(0)`，但这行不通：

```jsx
<Square value={squares[0]} onSquareClick={handleClick(0)} />
```

这是行不通的原因。`handleClick(0)` 的调用会成为渲染棋盘组件的一部分。由于 `handleClick(0)` 通过调用 `setSquares` 修改了棋盘组件的 state，整个棋盘组件会再次重新渲染。但这又会执行一次 `handleClick(0)`，从而导致无限循环：

:::danger[控制台错误]
Too many re-renders. React limits the number of renders to prevent an infinite loop.

重新渲染次数过多。React 限制渲染次数以防止无限循环。
:::

为什么之前没有发生这个问题？

之前传递 `onSquareClick={handleClick}` 时，你是将 `handleClick` 函数作为 prop 向下传递，并没有调用它！而现在，你立即*调用*了该函数，注意 `handleClick(0)` 中的圆括号，因此它执行得过早了。你并*不希望*在用户点击之前调用 `handleClick`！

可以通过创建一个类似 `handleFirstSquareClick` 的函数来调用 `handleClick(0)`，一个类似 `handleSecondSquareClick` 的函数来调用 `handleClick(1)`，以此类推，从而解决这个问题。然后，将这些函数作为 props 向下传递（而不是调用），例如 `onSquareClick={handleFirstSquareClick}`。这样就能解决无限循环问题。

不过，定义九个不同的函数并为每个函数命名，实在过于繁琐。不如这样写：

```js {6}
export default function Board() {
  // ...
  return (
    <>
      <div className="board-row">
        <Square value={squares[0]} onSquareClick={() => handleClick(0)} />
        // ...
  );
}
```

注意新的 `() =>` 语法。这里，`() => handleClick(0)` 是一个*箭头函数*，这是定义函数的一种更简洁的方式。当方格被点击时，`=>` “箭头”之后的代码才会运行，调用 `handleClick(0)`。

现在，你需要更新其余八个方格，在所传递的箭头函数中调用 `handleClick`。确保每次调用 `handleClick` 的实参都对应正确的方格索引：

```js {6-8,11-13,16-18}
export default function Board() {
  // ...
  return (
    <>
      <div className="board-row">
        <Square value={squares[0]} onSquareClick={() => handleClick(0)} />
        <Square value={squares[1]} onSquareClick={() => handleClick(1)} />
        <Square value={squares[2]} onSquareClick={() => handleClick(2)} />
      </div>
      <div className="board-row">
        <Square value={squares[3]} onSquareClick={() => handleClick(3)} />
        <Square value={squares[4]} onSquareClick={() => handleClick(4)} />
        <Square value={squares[5]} onSquareClick={() => handleClick(5)} />
      </div>
      <div className="board-row">
        <Square value={squares[6]} onSquareClick={() => handleClick(6)} />
        <Square value={squares[7]} onSquareClick={() => handleClick(7)} />
        <Square value={squares[8]} onSquareClick={() => handleClick(8)} />
      </div>
    </>
  );
};
```

现在，你又可以通过点击任意方格向棋盘添加 X 了：

![向棋盘填入 X](/zh-doc-react/images/tutorial/tictac-adding-x-s.gif)

但这一次，所有状态管理工作都由 `Board` 组件处理！

你的代码应该如下所示：

```js src/App.js
import { useState } from 'react';

function Square({ value, onSquareClick }) {
  return (
    <button className="square" onClick={onSquareClick}>
      {value}
    </button>
  );
}

export default function Board() {
  const [squares, setSquares] = useState(Array(9).fill(null));

  function handleClick(i) {
    const nextSquares = squares.slice();
    nextSquares[i] = 'X';
    setSquares(nextSquares);
  }

  return (
    <>
      <div className="board-row">
        <Square value={squares[0]} onSquareClick={() => handleClick(0)} />
        <Square value={squares[1]} onSquareClick={() => handleClick(1)} />
        <Square value={squares[2]} onSquareClick={() => handleClick(2)} />
      </div>
      <div className="board-row">
        <Square value={squares[3]} onSquareClick={() => handleClick(3)} />
        <Square value={squares[4]} onSquareClick={() => handleClick(4)} />
        <Square value={squares[5]} onSquareClick={() => handleClick(5)} />
      </div>
      <div className="board-row">
        <Square value={squares[6]} onSquareClick={() => handleClick(6)} />
        <Square value={squares[7]} onSquareClick={() => handleClick(7)} />
        <Square value={squares[8]} onSquareClick={() => handleClick(8)} />
      </div>
    </>
  );
}
```

```css src/styles.css
* {
  box-sizing: border-box;
}

body {
  font-family: sans-serif;
  margin: 20px;
  padding: 0;
}

.square {
  background: #fff;
  border: 1px solid #999;
  float: left;
  font-size: 24px;
  font-weight: bold;
  line-height: 34px;
  height: 34px;
  margin-right: -1px;
  margin-top: -1px;
  padding: 0;
  text-align: center;
  width: 34px;
}

.board-row:after {
  clear: both;
  content: '';
  display: table;
}

.status {
  margin-bottom: 10px;
}
.game {
  display: flex;
  flex-direction: row;
}

.game-info {
  margin-left: 20px;
}
```

:::info[交互示例]
[在 React 官方原文章节中运行、编辑由 Board 管理状态的棋盘](https://react.dev/learn/tutorial-tic-tac-toe#lifting-state-up)。
:::

现在，状态处理逻辑位于 `Board` 组件中，父级 `Board` 组件向其子级 `Square` 组件传递 props，使它们能够正确显示。点击某个 `Square` 时，子级 `Square` 组件会请求父级 `Board` 组件更新棋盘的 state。当 `Board` 的 state 发生变化时，`Board` 组件和每个子 `Square` 都会自动重新渲染。将所有方格的 state 保存在 `Board` 组件中，将使它能够在未来判断获胜者。

我们回顾一下，用户点击棋盘左上角的方格并向其中添加 `X` 时发生了什么：

1. 点击左上角的方格会运行 `button` 从 `Square` 接收到的 `onClick` prop 所对应的函数。`Square` 组件从 `Board` 接收到该函数，作为自己的 `onSquareClick` prop。`Board` 组件直接在 JSX 中定义了该函数，它以 `0` 作为实参调用 `handleClick`。
2. `handleClick` 使用实参（`0`），将 `squares` 数组的第一个元素从 `null` 更新为 `X`。
3. `Board` 组件的 `squares` state 已被更新，因此 `Board` 及其所有子组件都会重新渲染。这使索引为 `0` 的 `Square` 组件的 `value` prop 从 `null` 变为 `X`。

最终用户会看到，在点击之后，左上角的方格从空白变为包含一个 `X`。

:::info[注意]
DOM `<button>` 元素的 `onClick` 属性对 React 有特殊含义，因为它是一个内置组件。对于 Square 这样的自定义组件，命名由你自己决定。可以为 `Square` 的 `onSquareClick` prop 或 `Board` 的 `handleClick` 函数起任意名称，代码都能以相同方式工作。在 React 中，通常使用 `onSomething` 命名表示事件的 props，使用 `handleSomething` 命名处理这些事件的函数定义。
:::

### 为什么不可变性很重要？ {#why-immutability-is-important}

注意，在 `handleClick` 中，你调用 `.slice()` 创建了 `squares` 数组的副本，而不是修改现有数组。为了说明原因，我们需要讨论不可变性，以及为什么值得学习不可变性。

通常有两种修改数据的方法。第一种是直接改变数据的值，即*原地修改（mutate）*数据。第二种是用一个包含预期改动的新副本替换原数据。如果采用原地修改 `squares` 数组的方式，写法如下：

```jsx
const squares = [null, null, null, null, null, null, null, null, null];
squares[0] = 'X';
// Now `squares` is ["X", null, null, null, null, null, null, null, null];
```

下面是不对 `squares` 数组进行原地修改的写法：

```jsx
const squares = [null, null, null, null, null, null, null, null, null];
const nextSquares = ['X', null, null, null, null, null, null, null, null];
// Now `squares` is unchanged, but `nextSquares` first element is 'X' rather than `null`
```

两者结果相同，但不直接原地修改（改变底层数据）会带来一些好处。

不可变性使复杂功能的实现变得容易许多。在本教程的后面，你将实现一个“时间旅行”功能，让你可以回顾游戏历史并“跳回”之前的走法。这样的功能并非游戏独有，撤销和重做某些操作是应用中的常见需求。避免直接修改数据，可以完整保留数据的旧版本，并在之后重新使用这些版本。

不可变性还有另一个好处。默认情况下，父组件的 state 发生变化时，所有子组件都会自动重新渲染，甚至包括没有受到此次变化影响的子组件。虽然重新渲染本身并不会被用户察觉（不应刻意避免它！），但出于性能考虑，你可能希望跳过渲染树中明显未受影响的部分。不可变性让组件能够以极低的成本比较数据是否发生了变化。有关 React 如何选择何时重新渲染组件的更多内容，请参阅 [`memo` API 参考](/zh-doc-react/reference/react/memo/)。

### 轮流落子 {#taking-turns}

现在，是时候修复这个井字棋游戏中的一个重大缺陷了：无法在棋盘上标记 "O"。

默认设置第一步为 "X"。我们给 Board 组件再添加一个状态，用于记录这一点：

```js {2}
function Board() {
  const [xIsNext, setXIsNext] = useState(true);
  const [squares, setSquares] = useState(Array(9).fill(null));

  // ...
}
```

每当某位玩家落子时，就翻转布尔值 `xIsNext`，以确定下一位玩家，并保存游戏状态。你将更新 `Board` 的 `handleClick` 函数，翻转 `xIsNext` 的值：

```js {7,8,9,10,11,13}
export default function Board() {
  const [xIsNext, setXIsNext] = useState(true);
  const [squares, setSquares] = useState(Array(9).fill(null));

  function handleClick(i) {
    const nextSquares = squares.slice();
    if (xIsNext) {
      nextSquares[i] = "X";
    } else {
      nextSquares[i] = "O";
    }
    setSquares(nextSquares);
    setXIsNext(!xIsNext);
  }

  return (
    //...
  );
}
```

现在，点击不同的方格时，它们就会像预期一样交替显示 `X` 和 `O`！

但请等等，还有一个问题。试着多次点击同一个方格：

![O 覆盖 X](/zh-doc-react/images/tutorial/o-replaces-x.gif)

`X` 被 `O` 覆盖了！虽然这可能为游戏增加一个很有趣的变体，但目前我们还是遵循原始规则。

使用 `X` 或 `O` 标记某个方格时，你没有先检查该方格是否已具有 `X` 或 `O` 值。可以通过*提前返回*来修复：先检查方格是否已有 `X` 或 `O`；如果已经被填充，就在 `handleClick` 函数中提前 `return`，在尝试更新棋盘状态之前退出。

```js {2,3,4}
function handleClick(i) {
  if (squares[i]) {
    return;
  }
  const nextSquares = squares.slice();
  //...
}
```

现在，只能在空方格中添加 `X` 或 `O` 了！此时，你的代码应该如下所示：

```js src/App.js
import { useState } from 'react';

function Square({value, onSquareClick}) {
  return (
    <button className="square" onClick={onSquareClick}>
      {value}
    </button>
  );
}

export default function Board() {
  const [xIsNext, setXIsNext] = useState(true);
  const [squares, setSquares] = useState(Array(9).fill(null));

  function handleClick(i) {
    if (squares[i]) {
      return;
    }
    const nextSquares = squares.slice();
    if (xIsNext) {
      nextSquares[i] = 'X';
    } else {
      nextSquares[i] = 'O';
    }
    setSquares(nextSquares);
    setXIsNext(!xIsNext);
  }

  return (
    <>
      <div className="board-row">
        <Square value={squares[0]} onSquareClick={() => handleClick(0)} />
        <Square value={squares[1]} onSquareClick={() => handleClick(1)} />
        <Square value={squares[2]} onSquareClick={() => handleClick(2)} />
      </div>
      <div className="board-row">
        <Square value={squares[3]} onSquareClick={() => handleClick(3)} />
        <Square value={squares[4]} onSquareClick={() => handleClick(4)} />
        <Square value={squares[5]} onSquareClick={() => handleClick(5)} />
      </div>
      <div className="board-row">
        <Square value={squares[6]} onSquareClick={() => handleClick(6)} />
        <Square value={squares[7]} onSquareClick={() => handleClick(7)} />
        <Square value={squares[8]} onSquareClick={() => handleClick(8)} />
      </div>
    </>
  );
}
```

```css src/styles.css
* {
  box-sizing: border-box;
}

body {
  font-family: sans-serif;
  margin: 20px;
  padding: 0;
}

.square {
  background: #fff;
  border: 1px solid #999;
  float: left;
  font-size: 24px;
  font-weight: bold;
  line-height: 34px;
  height: 34px;
  margin-right: -1px;
  margin-top: -1px;
  padding: 0;
  text-align: center;
  width: 34px;
}

.board-row:after {
  clear: both;
  content: '';
  display: table;
}

.status {
  margin-bottom: 10px;
}
.game {
  display: flex;
  flex-direction: row;
}

.game-info {
  margin-left: 20px;
}
```

:::info[交互示例]
[在 React 官方原文章节中运行、编辑轮流落子的游戏](https://react.dev/learn/tutorial-tic-tac-toe#taking-turns)。
:::

### 宣布获胜者 {#declaring-a-winner}

现在玩家可以交替落子了，你将希望在游戏获胜且不再有下一步时将其展示出来。为此，需要添加一个名为 `calculateWinner` 的辅助函数，它接收由九个方格组成的数组，检查是否有人获胜，并根据情况返回 `'X'`、`'O'` 或 `null`。不用太关注 `calculateWinner` 函数，它并不是 React 特有的：

```js src/App.js
export default function Board() {
  //...
}

function calculateWinner(squares) {
  const lines = [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],
    [0, 4, 8],
    [2, 4, 6]
  ];
  for (let i = 0; i < lines.length; i++) {
    const [a, b, c] = lines[i];
    if (squares[a] && squares[a] === squares[b] && squares[a] === squares[c]) {
      return squares[a];
    }
  }
  return null;
}
```

:::info[注意]
将 `calculateWinner` 定义在 `Board` 之前还是之后都没有关系。我们把它放在末尾，这样每次编辑组件时就不需要滚动越过它了。
:::

你将在 `Board` 组件的 `handleClick` 函数中调用 `calculateWinner(squares)` 来检查是否有玩家获胜。进行这个检查的同时，也可以检查用户点击的方格是否已经有 `X` 或 `O`。两种情况下我们都希望提前返回：

```js {2}
function handleClick(i) {
  if (squares[i] || calculateWinner(squares)) {
    return;
  }
  const nextSquares = squares.slice();
  //...
}
```

为了让玩家知道游戏何时结束，可以显示 "Winner: X" 或 "Winner: O" 之类的文本。为此，你将向 `Board` 组件添加一个 `status` 区域。如果游戏已经结束，该状态就显示获胜者；如果游戏仍在进行，则显示下一位轮到哪位玩家：

```js {3-9,13}
export default function Board() {
  // ...
  const winner = calculateWinner(squares);
  let status;
  if (winner) {
    status = "Winner: " + winner;
  } else {
    status = "Next player: " + (xIsNext ? "X" : "O");
  }

  return (
    <>
      <div className="status">{status}</div>
      <div className="board-row">
        // ...
  )
}
```

恭喜！现在你已经拥有一个正常运行的井字棋游戏，而且刚刚学会了 React 的基础知识。所以，*你*才是这里真正的赢家。代码应该如下所示：

```js src/App.js
import { useState } from 'react';

function Square({value, onSquareClick}) {
  return (
    <button className="square" onClick={onSquareClick}>
      {value}
    </button>
  );
}

export default function Board() {
  const [xIsNext, setXIsNext] = useState(true);
  const [squares, setSquares] = useState(Array(9).fill(null));

  function handleClick(i) {
    if (calculateWinner(squares) || squares[i]) {
      return;
    }
    const nextSquares = squares.slice();
    if (xIsNext) {
      nextSquares[i] = 'X';
    } else {
      nextSquares[i] = 'O';
    }
    setSquares(nextSquares);
    setXIsNext(!xIsNext);
  }

  const winner = calculateWinner(squares);
  let status;
  if (winner) {
    status = 'Winner: ' + winner;
  } else {
    status = 'Next player: ' + (xIsNext ? 'X' : 'O');
  }

  return (
    <>
      <div className="status">{status}</div>
      <div className="board-row">
        <Square value={squares[0]} onSquareClick={() => handleClick(0)} />
        <Square value={squares[1]} onSquareClick={() => handleClick(1)} />
        <Square value={squares[2]} onSquareClick={() => handleClick(2)} />
      </div>
      <div className="board-row">
        <Square value={squares[3]} onSquareClick={() => handleClick(3)} />
        <Square value={squares[4]} onSquareClick={() => handleClick(4)} />
        <Square value={squares[5]} onSquareClick={() => handleClick(5)} />
      </div>
      <div className="board-row">
        <Square value={squares[6]} onSquareClick={() => handleClick(6)} />
        <Square value={squares[7]} onSquareClick={() => handleClick(7)} />
        <Square value={squares[8]} onSquareClick={() => handleClick(8)} />
      </div>
    </>
  );
}

function calculateWinner(squares) {
  const lines = [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],
    [0, 4, 8],
    [2, 4, 6],
  ];
  for (let i = 0; i < lines.length; i++) {
    const [a, b, c] = lines[i];
    if (squares[a] && squares[a] === squares[b] && squares[a] === squares[c]) {
      return squares[a];
    }
  }
  return null;
}
```

```css src/styles.css
* {
  box-sizing: border-box;
}

body {
  font-family: sans-serif;
  margin: 20px;
  padding: 0;
}

.square {
  background: #fff;
  border: 1px solid #999;
  float: left;
  font-size: 24px;
  font-weight: bold;
  line-height: 34px;
  height: 34px;
  margin-right: -1px;
  margin-top: -1px;
  padding: 0;
  text-align: center;
  width: 34px;
}

.board-row:after {
  clear: both;
  content: '';
  display: table;
}

.status {
  margin-bottom: 10px;
}
.game {
  display: flex;
  flex-direction: row;
}

.game-info {
  margin-left: 20px;
}
```

:::info[交互示例]
[在 React 官方原文章节中运行、编辑可判断获胜者的井字棋](https://react.dev/learn/tutorial-tic-tac-toe#declaring-a-winner)。
:::

## 添加时间旅行 {#adding-time-travel}

作为最后一个练习，让我们实现“回到过去”的能力，使游戏可以跳回以往的走法。

### 保存走法历史 {#storing-a-history-of-moves}

如果你原地修改了 `squares` 数组，实现时间旅行就会非常困难。

不过，你在每次落子后使用 `slice()` 创建 `squares` 数组的一个新副本，并将其视为不可变数据。这使你能够保存 `squares` 数组过去的每一个版本，并在已经发生的各个回合之间切换。

你将把过去的 `squares` 数组保存在另一个名为 `history` 的数组中，并将它作为新的状态变量保存。`history` 数组表示从第一步到最后一步的所有棋盘状态，其结构类似如下：

```jsx
[
  // Before first move
  [null, null, null, null, null, null, null, null, null],
  // After first move
  [null, null, null, null, 'X', null, null, null, null],
  // After second move
  [null, null, null, null, 'X', null, null, null, 'O'],
  // ...
]
```

### 再次提升状态 {#lifting-state-up-again}

现在，你将编写一个新的顶层组件 `Game`，用来显示过去走法的列表。你将把包含整个游戏历史的 `history` state 放在这里。

将 `history` state 放入 `Game` 组件，可以让你从其子级 `Board` 组件移除 `squares` state。就像之前从 `Square` 组件向 `Board` 组件“提升状态”一样，现在你将状态从 `Board` 提升到顶层 `Game` 组件。这使 `Game` 组件能够完全控制 `Board` 的数据，并可以指示 `Board` 渲染 `history` 中的以往回合。

首先，添加带有 `export default` 的 `Game` 组件，让它渲染 `Board` 组件和一些标记：

```js {1,5-16}
function Board() {
  // ...
}

export default function Game() {
  return (
    <div className="game">
      <div className="game-board">
        <Board />
      </div>
      <div className="game-info">
        <ol>{/*TODO*/}</ol>
      </div>
    </div>
  );
}
```

注意，你从 `function Board() {` 声明之前移除了 `export default` 关键字，并将它们添加到 `function Game() {` 声明之前。这告诉 `index.js` 文件使用 `Game` 组件而不是 `Board` 组件作为顶层组件。`Game` 组件返回的额外 `div` 为之后将添加到棋盘旁的游戏信息留出了空间。

向 `Game` 组件添加一些 state，以记录下一位玩家和走法历史：

```js {2-3}
export default function Game() {
  const [xIsNext, setXIsNext] = useState(true);
  const [history, setHistory] = useState([Array(9).fill(null)]);
  // ...
```

注意，`[Array(9).fill(null)]` 是只包含一项的数组，而这一项本身又是由九个 `null` 组成的数组。

要渲染当前走法对应的方格，需要从 `history` 中读取最后一个方格数组。你不需要为此使用 `useState`，因为在渲染时已有足够的信息来计算它：

```js {4}
export default function Game() {
  const [xIsNext, setXIsNext] = useState(true);
  const [history, setHistory] = useState([Array(9).fill(null)]);
  const currentSquares = history[history.length - 1];
  // ...
```

接下来，在 `Game` 组件内部创建一个 `handlePlay` 函数，由 `Board` 组件调用以更新游戏。将 `xIsNext`、`currentSquares` 和 `handlePlay` 作为 props 传给 `Board` 组件：

```js {6-8,13}
export default function Game() {
  const [xIsNext, setXIsNext] = useState(true);
  const [history, setHistory] = useState([Array(9).fill(null)]);
  const currentSquares = history[history.length - 1];

  function handlePlay(nextSquares) {
    // TODO
  }

  return (
    <div className="game">
      <div className="game-board">
        <Board xIsNext={xIsNext} squares={currentSquares} onPlay={handlePlay} />
        //...
  )
}
```

我们让 `Board` 组件完全由接收到的 props 控制。修改 `Board` 组件，使其接收三个 props：`xIsNext`、`squares` 和一个新的 `onPlay` 函数，玩家落子时，`Board` 可以调用它并传入更新后的方格数组。然后，移除 `Board` 函数中的前两行 `useState` 调用：

```js {1}
function Board({ xIsNext, squares, onPlay }) {
  function handleClick(i) {
    //...
  }
  // ...
}
```

现在，将 `Board` 组件的 `handleClick` 函数中对 `setSquares` 和 `setXIsNext` 的调用替换为一次对新 `onPlay` 函数的调用，这样用户点击方格时，`Game` 组件就可以更新 `Board`：

```js {12}
function Board({ xIsNext, squares, onPlay }) {
  function handleClick(i) {
    if (calculateWinner(squares) || squares[i]) {
      return;
    }
    const nextSquares = squares.slice();
    if (xIsNext) {
      nextSquares[i] = "X";
    } else {
      nextSquares[i] = "O";
    }
    onPlay(nextSquares);
  }
  //...
}
```

`Board` 组件完全由 `Game` 组件传给它的 props 控制。你需要在 `Game` 组件中实现 `handlePlay` 函数，让游戏重新正常运行。

调用 `handlePlay` 时，它应该做什么？记住，以前 Board 用更新后的数组调用 `setSquares`；现在它将更新后的 `squares` 数组传给 `onPlay`。

`handlePlay` 函数需要更新 `Game` 的 state 来触发重新渲染，但你不再拥有可调用的 `setSquares` 函数，因为现在使用 `history` 状态变量保存这些信息。你需要通过将更新后的 `squares` 数组作为一条新的历史记录追加到 `history` 中来更新它。同样，你也希望切换 `xIsNext`，就像 Board 过去所做的那样：

```js {4-5}
export default function Game() {
  //...
  function handlePlay(nextSquares) {
    setHistory([...history, nextSquares]);
    setXIsNext(!xIsNext);
  }
  //...
}
```

这里，`[...history, nextSquares]` 会创建一个新数组，包含 `history` 中的所有项，紧接着是 `nextSquares`。（你可以将 `...history` 的[*展开语法*](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Spread_syntax) 理解为“列举 `history` 中的所有项”。）

例如，如果 `history` 为 `[[null,null,null], ["X",null,null]]`，而 `nextSquares` 为 `["X",null,"O"]`，那么新的数组 `[...history, nextSquares]` 就会是 `[[null,null,null], ["X",null,null], ["X",null,"O"]]`。

到这里，你已经将 state 移入 `Game` 组件中，UI 应该可以完整地正常工作，与重构前一样。此时，代码应该如下所示：

```js src/App.js
import { useState } from 'react';

function Square({ value, onSquareClick }) {
  return (
    <button className="square" onClick={onSquareClick}>
      {value}
    </button>
  );
}

function Board({ xIsNext, squares, onPlay }) {
  function handleClick(i) {
    if (calculateWinner(squares) || squares[i]) {
      return;
    }
    const nextSquares = squares.slice();
    if (xIsNext) {
      nextSquares[i] = 'X';
    } else {
      nextSquares[i] = 'O';
    }
    onPlay(nextSquares);
  }

  const winner = calculateWinner(squares);
  let status;
  if (winner) {
    status = 'Winner: ' + winner;
  } else {
    status = 'Next player: ' + (xIsNext ? 'X' : 'O');
  }

  return (
    <>
      <div className="status">{status}</div>
      <div className="board-row">
        <Square value={squares[0]} onSquareClick={() => handleClick(0)} />
        <Square value={squares[1]} onSquareClick={() => handleClick(1)} />
        <Square value={squares[2]} onSquareClick={() => handleClick(2)} />
      </div>
      <div className="board-row">
        <Square value={squares[3]} onSquareClick={() => handleClick(3)} />
        <Square value={squares[4]} onSquareClick={() => handleClick(4)} />
        <Square value={squares[5]} onSquareClick={() => handleClick(5)} />
      </div>
      <div className="board-row">
        <Square value={squares[6]} onSquareClick={() => handleClick(6)} />
        <Square value={squares[7]} onSquareClick={() => handleClick(7)} />
        <Square value={squares[8]} onSquareClick={() => handleClick(8)} />
      </div>
    </>
  );
}

export default function Game() {
  const [xIsNext, setXIsNext] = useState(true);
  const [history, setHistory] = useState([Array(9).fill(null)]);
  const currentSquares = history[history.length - 1];

  function handlePlay(nextSquares) {
    setHistory([...history, nextSquares]);
    setXIsNext(!xIsNext);
  }

  return (
    <div className="game">
      <div className="game-board">
        <Board xIsNext={xIsNext} squares={currentSquares} onPlay={handlePlay} />
      </div>
      <div className="game-info">
        <ol>{/*TODO*/}</ol>
      </div>
    </div>
  );
}

function calculateWinner(squares) {
  const lines = [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],
    [0, 4, 8],
    [2, 4, 6],
  ];
  for (let i = 0; i < lines.length; i++) {
    const [a, b, c] = lines[i];
    if (squares[a] && squares[a] === squares[b] && squares[a] === squares[c]) {
      return squares[a];
    }
  }
  return null;
}
```

```css src/styles.css
* {
  box-sizing: border-box;
}

body {
  font-family: sans-serif;
  margin: 20px;
  padding: 0;
}

.square {
  background: #fff;
  border: 1px solid #999;
  float: left;
  font-size: 24px;
  font-weight: bold;
  line-height: 34px;
  height: 34px;
  margin-right: -1px;
  margin-top: -1px;
  padding: 0;
  text-align: center;
  width: 34px;
}

.board-row:after {
  clear: both;
  content: '';
  display: table;
}

.status {
  margin-bottom: 10px;
}
.game {
  display: flex;
  flex-direction: row;
}

.game-info {
  margin-left: 20px;
}
```

:::info[交互示例]
[在 React 官方原文章节中运行、编辑状态提升到 Game 的游戏](https://react.dev/learn/tutorial-tic-tac-toe#lifting-state-up-again)。
:::

### 展示以往的走法 {#showing-the-past-moves}

既然你已经记录了井字棋游戏的历史，现在就可以向玩家显示以往走法的列表。

`<button>` 这样的 React 元素是普通的 JavaScript 对象，可以在应用中传递它们。要在 React 中渲染多个元素，可以使用 React 元素数组。

在 state 中，你已经拥有一个表示走法的 `history` 数组，现在需要把它转换为一个 React 元素数组。在 JavaScript 中，要将一个数组转换为另一个数组，可以使用[数组的 `map` 方法](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/map)：

```jsx
[1, 2, 3].map((x) => x * 2) // [2, 4, 6]
```

你将使用 `map` 将走法的 `history` 转换为表示屏幕上按钮的 React 元素，并显示一个按钮列表，用来“跳转”到以往的走法。在 Game 组件中对 `history` 进行 `map`：

```js {11-13,15-27,35}
export default function Game() {
  const [xIsNext, setXIsNext] = useState(true);
  const [history, setHistory] = useState([Array(9).fill(null)]);
  const currentSquares = history[history.length - 1];

  function handlePlay(nextSquares) {
    setHistory([...history, nextSquares]);
    setXIsNext(!xIsNext);
  }

  function jumpTo(nextMove) {
    // TODO
  }

  const moves = history.map((squares, move) => {
    let description;
    if (move > 0) {
      description = 'Go to move #' + move;
    } else {
      description = 'Go to game start';
    }
    return (
      <li>
        <button onClick={() => jumpTo(move)}>{description}</button>
      </li>
    );
  });

  return (
    <div className="game">
      <div className="game-board">
        <Board xIsNext={xIsNext} squares={currentSquares} onPlay={handlePlay} />
      </div>
      <div className="game-info">
        <ol>{moves}</ol>
      </div>
    </div>
  );
}
```

你可以在下面看到代码应该是什么样子。注意，开发者工具的控制台中应该会看到一条错误信息：

:::warning[控制台警告]
Warning: Each child in an array or iterator should have a unique "key" prop. Check the render method of `Game`.

数组或迭代器中的每个子元素都应该有唯一的 "key" prop。请检查 `Game` 的渲染方法。
:::

你将在下一节修复这个错误。

```js src/App.js
import { useState } from 'react';

function Square({ value, onSquareClick }) {
  return (
    <button className="square" onClick={onSquareClick}>
      {value}
    </button>
  );
}

function Board({ xIsNext, squares, onPlay }) {
  function handleClick(i) {
    if (calculateWinner(squares) || squares[i]) {
      return;
    }
    const nextSquares = squares.slice();
    if (xIsNext) {
      nextSquares[i] = 'X';
    } else {
      nextSquares[i] = 'O';
    }
    onPlay(nextSquares);
  }

  const winner = calculateWinner(squares);
  let status;
  if (winner) {
    status = 'Winner: ' + winner;
  } else {
    status = 'Next player: ' + (xIsNext ? 'X' : 'O');
  }

  return (
    <>
      <div className="status">{status}</div>
      <div className="board-row">
        <Square value={squares[0]} onSquareClick={() => handleClick(0)} />
        <Square value={squares[1]} onSquareClick={() => handleClick(1)} />
        <Square value={squares[2]} onSquareClick={() => handleClick(2)} />
      </div>
      <div className="board-row">
        <Square value={squares[3]} onSquareClick={() => handleClick(3)} />
        <Square value={squares[4]} onSquareClick={() => handleClick(4)} />
        <Square value={squares[5]} onSquareClick={() => handleClick(5)} />
      </div>
      <div className="board-row">
        <Square value={squares[6]} onSquareClick={() => handleClick(6)} />
        <Square value={squares[7]} onSquareClick={() => handleClick(7)} />
        <Square value={squares[8]} onSquareClick={() => handleClick(8)} />
      </div>
    </>
  );
}

export default function Game() {
  const [xIsNext, setXIsNext] = useState(true);
  const [history, setHistory] = useState([Array(9).fill(null)]);
  const currentSquares = history[history.length - 1];

  function handlePlay(nextSquares) {
    setHistory([...history, nextSquares]);
    setXIsNext(!xIsNext);
  }

  function jumpTo(nextMove) {
    // TODO
  }

  const moves = history.map((squares, move) => {
    let description;
    if (move > 0) {
      description = 'Go to move #' + move;
    } else {
      description = 'Go to game start';
    }
    return (
      <li>
        <button onClick={() => jumpTo(move)}>{description}</button>
      </li>
    );
  });

  return (
    <div className="game">
      <div className="game-board">
        <Board xIsNext={xIsNext} squares={currentSquares} onPlay={handlePlay} />
      </div>
      <div className="game-info">
        <ol>{moves}</ol>
      </div>
    </div>
  );
}

function calculateWinner(squares) {
  const lines = [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],
    [0, 4, 8],
    [2, 4, 6],
  ];
  for (let i = 0; i < lines.length; i++) {
    const [a, b, c] = lines[i];
    if (squares[a] && squares[a] === squares[b] && squares[a] === squares[c]) {
      return squares[a];
    }
  }
  return null;
}
```

```css src/styles.css
* {
  box-sizing: border-box;
}

body {
  font-family: sans-serif;
  margin: 20px;
  padding: 0;
}

.square {
  background: #fff;
  border: 1px solid #999;
  float: left;
  font-size: 24px;
  font-weight: bold;
  line-height: 34px;
  height: 34px;
  margin-right: -1px;
  margin-top: -1px;
  padding: 0;
  text-align: center;
  width: 34px;
}

.board-row:after {
  clear: both;
  content: '';
  display: table;
}

.status {
  margin-bottom: 10px;
}

.game {
  display: flex;
  flex-direction: row;
}

.game-info {
  margin-left: 20px;
}
```

:::info[交互示例]
[在 React 官方原文章节中运行、编辑带走法列表的游戏](https://react.dev/learn/tutorial-tic-tac-toe#showing-the-past-moves)。
:::

当你在传给 `map` 的函数内部遍历 `history` 数组时，`squares` 参数会依次取得 `history` 的每个元素，`move` 参数则依次取得每一个数组索引：`0`、`1`、`2`……（在大多数情况下，你需要实际的数组元素，但渲染走法列表时只需要索引。）

对于井字棋游戏历史中的每一步，你都创建了一个包含按钮 `<button>` 的列表项 `<li>`。按钮具有一个 `onClick` 处理函数，调用名为 `jumpTo` 的函数（目前尚未实现）。

此时，你应该能看到游戏中发生的走法列表，以及开发者工具控制台中的一条错误。我们来讨论这个 "key" 错误是什么意思。

### 选择 key {#picking-a-key}

渲染一个列表时，React 会存储有关每个已渲染列表项的一些信息。更新列表时，React 需要确定哪些内容发生了变化。你可能添加、移除、重新排序或更新了列表中的项。

想象从下面的列表：

```html
<li>Alexa: 7 tasks left</li>
<li>Ben: 5 tasks left</li>
```

变为：

```html
<li>Ben: 9 tasks left</li>
<li>Claudia: 8 tasks left</li>
<li>Alexa: 5 tasks left</li>
```

除了计数发生更新之外，人看到这个变化，很可能会认为你交换了 Alexa 和 Ben 的顺序，并在 Alexa 和 Ben 之间插入了 Claudia。但 React 是计算机程序，不知道你想做什么，因此你需要为每个列表项指定一个 *key* 属性，将它与其同级的其他列表项区分开来。如果数据来自数据库，可以将 Alexa、Ben 和 Claudia 的数据库 ID 用作 key。

```js {1}
<li key={user.id}>
  {user.name}: {user.taskCount} tasks left
</li>
```

当列表重新渲染时，React 取得每个列表项的 key，并在上一份列表中查找具有匹配 key 的项。如果当前列表有一个之前不存在的 key，React 就创建一个组件。如果当前列表缺少上一份列表中存在的某个 key，React 就销毁之前的组件。如果两个 key 匹配，相应的组件就会移动。

key 告诉 React 每个组件的身份，从而让 React 能够在重新渲染之间保留 state。如果组件的 key 发生变化，该组件就会被销毁，并以新的 state 重新创建。

`key` 是 React 中一个特殊且保留的属性。创建元素时，React 会提取 `key` 属性，并直接将其保存在返回的元素上。尽管表面上 `key` 看起来是作为 props 传递的，但 React 会自动使用 `key` 来判断更新哪些组件。组件无法查询其父组件为它指定了什么 `key`。

**强烈建议在构建动态列表时始终分配合适的 key。** 如果没有合适的 key，可以考虑重新组织数据以获得它。

如果未指定 key，React 会报告错误，并默认使用数组索引作为 key。尝试重新排列列表项或插入、移除列表项时，将数组索引用作 key 会引发问题。显式传入 `key={i}` 可以消除错误，但仍然存在与数组索引相同的问题，因此在大多数情况下不建议这样做。

key 无须在全局范围内唯一，只需要在组件与其同级组件之间唯一即可。

### 实现时间旅行 {#implementing-time-travel}

在井字棋游戏的历史记录中，每一步历史走法都有与之关联的唯一 ID：它的连续步数编号。这些走法不会被重新排序、删除，也不会在中间插入走法，因此可以安全地使用走法索引作为 key。

在 `Game` 函数中，可以通过 `<li key={move}>` 添加 key。重新加载渲染出的游戏后，React 的 "key" 错误应该会消失：

```js {4}
const moves = history.map((squares, move) => {
  //...
  return (
    <li key={move}>
      <button onClick={() => jumpTo(move)}>{description}</button>
    </li>
  );
});
```

```js src/App.js
import { useState } from 'react';

function Square({ value, onSquareClick }) {
  return (
    <button className="square" onClick={onSquareClick}>
      {value}
    </button>
  );
}

function Board({ xIsNext, squares, onPlay }) {
  function handleClick(i) {
    if (calculateWinner(squares) || squares[i]) {
      return;
    }
    const nextSquares = squares.slice();
    if (xIsNext) {
      nextSquares[i] = 'X';
    } else {
      nextSquares[i] = 'O';
    }
    onPlay(nextSquares);
  }

  const winner = calculateWinner(squares);
  let status;
  if (winner) {
    status = 'Winner: ' + winner;
  } else {
    status = 'Next player: ' + (xIsNext ? 'X' : 'O');
  }

  return (
    <>
      <div className="status">{status}</div>
      <div className="board-row">
        <Square value={squares[0]} onSquareClick={() => handleClick(0)} />
        <Square value={squares[1]} onSquareClick={() => handleClick(1)} />
        <Square value={squares[2]} onSquareClick={() => handleClick(2)} />
      </div>
      <div className="board-row">
        <Square value={squares[3]} onSquareClick={() => handleClick(3)} />
        <Square value={squares[4]} onSquareClick={() => handleClick(4)} />
        <Square value={squares[5]} onSquareClick={() => handleClick(5)} />
      </div>
      <div className="board-row">
        <Square value={squares[6]} onSquareClick={() => handleClick(6)} />
        <Square value={squares[7]} onSquareClick={() => handleClick(7)} />
        <Square value={squares[8]} onSquareClick={() => handleClick(8)} />
      </div>
    </>
  );
}

export default function Game() {
  const [xIsNext, setXIsNext] = useState(true);
  const [history, setHistory] = useState([Array(9).fill(null)]);
  const currentSquares = history[history.length - 1];

  function handlePlay(nextSquares) {
    setHistory([...history, nextSquares]);
    setXIsNext(!xIsNext);
  }

  function jumpTo(nextMove) {
    // TODO
  }

  const moves = history.map((squares, move) => {
    let description;
    if (move > 0) {
      description = 'Go to move #' + move;
    } else {
      description = 'Go to game start';
    }
    return (
      <li key={move}>
        <button onClick={() => jumpTo(move)}>{description}</button>
      </li>
    );
  });

  return (
    <div className="game">
      <div className="game-board">
        <Board xIsNext={xIsNext} squares={currentSquares} onPlay={handlePlay} />
      </div>
      <div className="game-info">
        <ol>{moves}</ol>
      </div>
    </div>
  );
}

function calculateWinner(squares) {
  const lines = [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],
    [0, 4, 8],
    [2, 4, 6],
  ];
  for (let i = 0; i < lines.length; i++) {
    const [a, b, c] = lines[i];
    if (squares[a] && squares[a] === squares[b] && squares[a] === squares[c]) {
      return squares[a];
    }
  }
  return null;
}

```

```css src/styles.css
* {
  box-sizing: border-box;
}

body {
  font-family: sans-serif;
  margin: 20px;
  padding: 0;
}

.square {
  background: #fff;
  border: 1px solid #999;
  float: left;
  font-size: 24px;
  font-weight: bold;
  line-height: 34px;
  height: 34px;
  margin-right: -1px;
  margin-top: -1px;
  padding: 0;
  text-align: center;
  width: 34px;
}

.board-row:after {
  clear: both;
  content: '';
  display: table;
}

.status {
  margin-bottom: 10px;
}

.game {
  display: flex;
  flex-direction: row;
}

.game-info {
  margin-left: 20px;
}
```

:::info[交互示例]
[在 React 官方原文章节中运行、编辑添加 key 后的列表](https://react.dev/learn/tutorial-tic-tac-toe#implementing-time-travel)。
:::

在实现 `jumpTo` 之前，需要让 `Game` 组件记录用户当前正在查看哪一步。为此，定义一个名为 `currentMove` 的新状态变量，默认值为 `0`：

```js {4}
export default function Game() {
  const [xIsNext, setXIsNext] = useState(true);
  const [history, setHistory] = useState([Array(9).fill(null)]);
  const [currentMove, setCurrentMove] = useState(0);
  const currentSquares = history[history.length - 1];
  //...
}
```

接下来，更新 `Game` 中的 `jumpTo` 函数，使其更新 `currentMove`。如果你将 `currentMove` 改为的那个数字是偶数，还需要将 `xIsNext` 设置为 `true`。

```js {4-5}
export default function Game() {
  // ...
  function jumpTo(nextMove) {
    setCurrentMove(nextMove);
    setXIsNext(nextMove % 2 === 0);
  }
  //...
}
```

现在，你要对点击方格时调用的 `Game` 的 `handlePlay` 函数进行两处修改。

- 如果“回到过去”，然后从那个时间点重新走一步，你只希望保留到该时间点为止的历史。你不再将 `nextSquares` 添加到 `history` 中所有项（`...` 展开语法）之后，而是添加到 `history.slice(0, currentMove + 1)` 的所有项之后，这样就只保留之前历史的这一部分。
- 每走一步，都需要更新 `currentMove`，让它指向最新的历史记录。

```js {2-4}
function handlePlay(nextSquares) {
  const nextHistory = [...history.slice(0, currentMove + 1), nextSquares];
  setHistory(nextHistory);
  setCurrentMove(nextHistory.length - 1);
  setXIsNext(!xIsNext);
}
```

最后，修改 `Game` 组件，渲染当前选中的走法，而不是始终渲染最后一步走法：

```js {5}
export default function Game() {
  const [xIsNext, setXIsNext] = useState(true);
  const [history, setHistory] = useState([Array(9).fill(null)]);
  const [currentMove, setCurrentMove] = useState(0);
  const currentSquares = history[currentMove];

  // ...
}
```

如果点击游戏历史中的任意一步，井字棋棋盘应该立即更新，展示完成那一步之后棋盘的样子。

```js src/App.js
import { useState } from 'react';

function Square({value, onSquareClick}) {
  return (
    <button className="square" onClick={onSquareClick}>
      {value}
    </button>
  );
}

function Board({ xIsNext, squares, onPlay }) {
  function handleClick(i) {
    if (calculateWinner(squares) || squares[i]) {
      return;
    }
    const nextSquares = squares.slice();
    if (xIsNext) {
      nextSquares[i] = 'X';
    } else {
      nextSquares[i] = 'O';
    }
    onPlay(nextSquares);
  }

  const winner = calculateWinner(squares);
  let status;
  if (winner) {
    status = 'Winner: ' + winner;
  } else {
    status = 'Next player: ' + (xIsNext ? 'X' : 'O');
  }

  return (
    <>
      <div className="status">{status}</div>
      <div className="board-row">
        <Square value={squares[0]} onSquareClick={() => handleClick(0)} />
        <Square value={squares[1]} onSquareClick={() => handleClick(1)} />
        <Square value={squares[2]} onSquareClick={() => handleClick(2)} />
      </div>
      <div className="board-row">
        <Square value={squares[3]} onSquareClick={() => handleClick(3)} />
        <Square value={squares[4]} onSquareClick={() => handleClick(4)} />
        <Square value={squares[5]} onSquareClick={() => handleClick(5)} />
      </div>
      <div className="board-row">
        <Square value={squares[6]} onSquareClick={() => handleClick(6)} />
        <Square value={squares[7]} onSquareClick={() => handleClick(7)} />
        <Square value={squares[8]} onSquareClick={() => handleClick(8)} />
      </div>
    </>
  );
}

export default function Game() {
  const [xIsNext, setXIsNext] = useState(true);
  const [history, setHistory] = useState([Array(9).fill(null)]);
  const [currentMove, setCurrentMove] = useState(0);
  const currentSquares = history[currentMove];

  function handlePlay(nextSquares) {
    const nextHistory = [...history.slice(0, currentMove + 1), nextSquares];
    setHistory(nextHistory);
    setCurrentMove(nextHistory.length - 1);
    setXIsNext(!xIsNext);
  }

  function jumpTo(nextMove) {
    setCurrentMove(nextMove);
    setXIsNext(nextMove % 2 === 0);
  }

  const moves = history.map((squares, move) => {
    let description;
    if (move > 0) {
      description = 'Go to move #' + move;
    } else {
      description = 'Go to game start';
    }
    return (
      <li key={move}>
        <button onClick={() => jumpTo(move)}>{description}</button>
      </li>
    );
  });

  return (
    <div className="game">
      <div className="game-board">
        <Board xIsNext={xIsNext} squares={currentSquares} onPlay={handlePlay} />
      </div>
      <div className="game-info">
        <ol>{moves}</ol>
      </div>
    </div>
  );
}

function calculateWinner(squares) {
  const lines = [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],
    [0, 4, 8],
    [2, 4, 6],
  ];
  for (let i = 0; i < lines.length; i++) {
    const [a, b, c] = lines[i];
    if (squares[a] && squares[a] === squares[b] && squares[a] === squares[c]) {
      return squares[a];
    }
  }
  return null;
}
```

```css src/styles.css
* {
  box-sizing: border-box;
}

body {
  font-family: sans-serif;
  margin: 20px;
  padding: 0;
}

.square {
  background: #fff;
  border: 1px solid #999;
  float: left;
  font-size: 24px;
  font-weight: bold;
  line-height: 34px;
  height: 34px;
  margin-right: -1px;
  margin-top: -1px;
  padding: 0;
  text-align: center;
  width: 34px;
}

.board-row:after {
  clear: both;
  content: '';
  display: table;
}

.status {
  margin-bottom: 10px;
}
.game {
  display: flex;
  flex-direction: row;
}

.game-info {
  margin-left: 20px;
}
```

:::info[交互示例]
[在 React 官方原文章节中运行、编辑时间旅行功能](https://react.dev/learn/tutorial-tic-tac-toe#implementing-time-travel)。
:::

### 最后的整理 {#final-cleanup}

如果仔细查看代码，你可能会注意到，当 `currentMove` 为偶数时，`xIsNext === true`，而当 `currentMove` 为奇数时，`xIsNext === false`。换句话说，如果知道 `currentMove` 的值，就总能确定 `xIsNext` 应该是什么。

没有理由将这两个值都保存在 state 中。事实上，应始终尽量避免冗余的 state。简化 state 中保存的内容可以减少错误，并使代码更容易理解。修改 `Game`，不再将 `xIsNext` 存储为单独的状态变量，而是根据 `currentMove` 计算出来：

```js {4,11,15}
export default function Game() {
  const [history, setHistory] = useState([Array(9).fill(null)]);
  const [currentMove, setCurrentMove] = useState(0);
  const xIsNext = currentMove % 2 === 0;
  const currentSquares = history[currentMove];

  function handlePlay(nextSquares) {
    const nextHistory = [...history.slice(0, currentMove + 1), nextSquares];
    setHistory(nextHistory);
    setCurrentMove(nextHistory.length - 1);
  }

  function jumpTo(nextMove) {
    setCurrentMove(nextMove);
  }
  // ...
}
```

现在不再需要 `xIsNext` 的 state 声明，也不再需要调用 `setXIsNext`。这样，即使在编写组件代码时犯了错，`xIsNext` 也不会再与 `currentMove` 出现不同步的问题。

### 总结 {#wrapping-up}

恭喜！你已经创建了一个井字棋游戏，它能够：

- 让你玩井字棋；
- 显示哪位玩家赢得了游戏；
- 随着游戏进行保存游戏历史；
- 允许玩家回顾游戏历史，查看棋盘的过去版本。

做得很棒！希望现在你已经对 React 的工作方式有了相当不错的认识。

在这里查看最终效果：

```js src/App.js
import { useState } from 'react';

function Square({ value, onSquareClick }) {
  return (
    <button className="square" onClick={onSquareClick}>
      {value}
    </button>
  );
}

function Board({ xIsNext, squares, onPlay }) {
  function handleClick(i) {
    if (calculateWinner(squares) || squares[i]) {
      return;
    }
    const nextSquares = squares.slice();
    if (xIsNext) {
      nextSquares[i] = 'X';
    } else {
      nextSquares[i] = 'O';
    }
    onPlay(nextSquares);
  }

  const winner = calculateWinner(squares);
  let status;
  if (winner) {
    status = 'Winner: ' + winner;
  } else {
    status = 'Next player: ' + (xIsNext ? 'X' : 'O');
  }

  return (
    <>
      <div className="status">{status}</div>
      <div className="board-row">
        <Square value={squares[0]} onSquareClick={() => handleClick(0)} />
        <Square value={squares[1]} onSquareClick={() => handleClick(1)} />
        <Square value={squares[2]} onSquareClick={() => handleClick(2)} />
      </div>
      <div className="board-row">
        <Square value={squares[3]} onSquareClick={() => handleClick(3)} />
        <Square value={squares[4]} onSquareClick={() => handleClick(4)} />
        <Square value={squares[5]} onSquareClick={() => handleClick(5)} />
      </div>
      <div className="board-row">
        <Square value={squares[6]} onSquareClick={() => handleClick(6)} />
        <Square value={squares[7]} onSquareClick={() => handleClick(7)} />
        <Square value={squares[8]} onSquareClick={() => handleClick(8)} />
      </div>
    </>
  );
}

export default function Game() {
  const [history, setHistory] = useState([Array(9).fill(null)]);
  const [currentMove, setCurrentMove] = useState(0);
  const xIsNext = currentMove % 2 === 0;
  const currentSquares = history[currentMove];

  function handlePlay(nextSquares) {
    const nextHistory = [...history.slice(0, currentMove + 1), nextSquares];
    setHistory(nextHistory);
    setCurrentMove(nextHistory.length - 1);
  }

  function jumpTo(nextMove) {
    setCurrentMove(nextMove);
  }

  const moves = history.map((squares, move) => {
    let description;
    if (move > 0) {
      description = 'Go to move #' + move;
    } else {
      description = 'Go to game start';
    }
    return (
      <li key={move}>
        <button onClick={() => jumpTo(move)}>{description}</button>
      </li>
    );
  });

  return (
    <div className="game">
      <div className="game-board">
        <Board xIsNext={xIsNext} squares={currentSquares} onPlay={handlePlay} />
      </div>
      <div className="game-info">
        <ol>{moves}</ol>
      </div>
    </div>
  );
}

function calculateWinner(squares) {
  const lines = [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],
    [0, 4, 8],
    [2, 4, 6],
  ];
  for (let i = 0; i < lines.length; i++) {
    const [a, b, c] = lines[i];
    if (squares[a] && squares[a] === squares[b] && squares[a] === squares[c]) {
      return squares[a];
    }
  }
  return null;
}
```

```css src/styles.css
* {
  box-sizing: border-box;
}

body {
  font-family: sans-serif;
  margin: 20px;
  padding: 0;
}

.square {
  background: #fff;
  border: 1px solid #999;
  float: left;
  font-size: 24px;
  font-weight: bold;
  line-height: 34px;
  height: 34px;
  margin-right: -1px;
  margin-top: -1px;
  padding: 0;
  text-align: center;
  width: 34px;
}

.board-row:after {
  clear: both;
  content: '';
  display: table;
}

.status {
  margin-bottom: 10px;
}
.game {
  display: flex;
  flex-direction: row;
}

.game-info {
  margin-left: 20px;
}
```

:::info[交互示例]
[在 React 官方原文章节中运行、编辑最终版游戏](https://react.dev/learn/tutorial-tic-tac-toe#wrapping-up)。
:::

如果还有额外时间，或者希望练习刚学到的 React 技能，下面是一些可以对井字棋游戏做出的改进，按难度递增排列：

1. 仅对于当前走法，显示 "You are at move #..."（你正在第……步）而不是按钮。
2. 重写 `Board`，使用两个循环生成方格，而不是将它们硬编码。
3. 添加一个切换按钮，让你能按升序或降序排列走法。
4. 有人获胜时，高亮导致获胜的三个方格（如果无人获胜，则显示游戏平局的消息）。
5. 在走法历史列表中，以 (row, col) 格式显示每次走法的位置。

在本教程中，你已经接触了元素、组件、props 和 state 等 React 概念。现在你已经了解这些概念在构建游戏时如何发挥作用，接下来请阅读[用 React 的方式思考](/zh-doc-react/learn/thinking-in-react/)，看看同样的 React 概念在构建应用 UI 时如何发挥作用。
