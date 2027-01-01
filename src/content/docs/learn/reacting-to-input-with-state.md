---
title: "用状态响应输入"
slug: "learn/reacting-to-input-with-state"
original: "https://react.dev/learn/reacting-to-input-with-state"
sourceHash: "5380bc6be9017d838dbf558a62c6e51648c953685081bebc63c1476fdb8afe41"
---

React 提供了一种以声明方式操作 UI 的方法。你无须直接操作 UI 的各个部分，而是描述组件可能处于的不同状态，并响应用户输入在这些状态之间切换。这与设计师思考 UI 的方式相似。

:::tip[你将学到]
- 声明式 UI 编程与命令式 UI 编程的区别
- 如何枚举组件可能处于的不同视觉状态
- 如何通过代码触发不同视觉状态之间的切换
:::

## 声明式 UI 与命令式 UI 的比较 {#how-declarative-ui-compares-to-imperative}

在设计 UI 交互时，你可能会思考 UI 如何响应用户操作而*变化*。以一个允许用户提交答案的表单为例：

- 用户在表单中输入内容时，「提交」按钮**变为可用**。
- 用户按下「提交」按钮时，表单和按钮都**变为不可用**，加载指示器**出现**。
- 如果网络请求成功，表单将**被隐藏**，并**出现**「谢谢」提示。
- 如果网络请求失败，将**出现**错误提示，表单重新**变为可用**。

在**命令式编程**中，上面的描述直接对应交互的实现方式。你必须根据刚刚发生的事情，编写操作 UI 的具体指令。换个角度想象一下：你坐在某个人驾驶的车里，逐个路口告诉对方应该怎么走。

![车里一个看起来很焦虑的人代表 JavaScript，乘客命令司机执行一连串复杂的转向导航。](/zh-doc-react/images/i_imperative-ui-programming.png)

他们不知道你想去哪里，只会按指令行动。（如果指错路，最后就会到达错误的地点！）这种方式被称为*命令式*，是因为你必须「命令」每个元素，从加载指示器到按钮，告诉计算机*如何*更新 UI。

下面是一个命令式 UI 编程的例子，其中表单*没有*使用 React，只使用浏览器的 [DOM](https://developer.mozilla.org/en-US/docs/Web/API/Document_Object_Model)：


```js src/index.js active
async function handleFormSubmit(e) {
  e.preventDefault();
  disable(textarea);
  disable(button);
  show(loadingMessage);
  hide(errorMessage);
  try {
    await submitForm(textarea.value);
    show(successMessage);
    hide(form);
  } catch (err) {
    show(errorMessage);
    errorMessage.textContent = err.message;
  } finally {
    hide(loadingMessage);
    enable(textarea);
    enable(button);
  }
}

function handleTextareaChange() {
  if (textarea.value.length === 0) {
    disable(button);
  } else {
    enable(button);
  }
}

function hide(el) {
  el.style.display = 'none';
}

function show(el) {
  el.style.display = '';
}

function enable(el) {
  el.disabled = false;
}

function disable(el) {
  el.disabled = true;
}

function submitForm(answer) {
  // Pretend it's hitting the network.
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (answer.toLowerCase() === 'istanbul') {
        resolve();
      } else {
        reject(new Error('Good guess but a wrong answer. Try again!'));
      }
    }, 1500);
  });
}

let form = document.getElementById('form');
let textarea = document.getElementById('textarea');
let button = document.getElementById('button');
let loadingMessage = document.getElementById('loading');
let errorMessage = document.getElementById('error');
let successMessage = document.getElementById('success');
form.onsubmit = handleFormSubmit;
textarea.oninput = handleTextareaChange;
```

```js sandbox.config.json hidden
{
  "hardReloadOnChange": true
}
```

```html public/index.html
<form id="form">
  <h2>City quiz</h2>
  <p>
    What city is located on two continents?
  </p>
  <textarea id="textarea"></textarea>
  <br />
  <button id="button" disabled>Submit</button>
  <p id="loading" style="display: none">Loading...</p>
  <p id="error" style="display: none; color: red;"></p>
</form>
<h1 id="success" style="display: none">That's right!</h1>

<style>
* { box-sizing: border-box; }
body { font-family: sans-serif; margin: 20px; padding: 0; }
</style>
```

:::info[交互示例]
[前往 React 官方文档运行或编辑示例 ↗](https://react.dev/learn/reacting-to-input-with-state#how-declarative-ui-compares-to-imperative)
:::

命令式地操作 UI 对于独立的小例子已经够用，但对于更复杂的系统，管理难度会急剧上升。想象一下，你要更新一个布满这种表单的页面。添加新的 UI 元素或交互时，必须仔细检查所有现有代码，确认没有引入错误（例如忘记显示或隐藏某个元素）。

React 正是为了解决这个问题而设计的。

在 React 中，你不会直接操作 UI，也就是说，不会直接启用、禁用、显示或隐藏组件。相反，你**声明想要显示的内容**，让 React 判断如何更新 UI。就像上出租车时告诉司机目的地，而不是精确地指示每一步在哪里转弯。把你送到目的地是司机的工作，他们甚至可能知道一些你没考虑过的捷径！

![在 React 驾驶的车里，乘客要求被送到地图上的某个地点。React 会判断怎么到达。](/zh-doc-react/images/i_declarative-ui-programming.png)

## 以声明式的方式思考 UI {#thinking-about-ui-declaratively}

上面你已经看到了如何以命令式的方式实现表单。为了更好地理解如何用 React 思考，下面将带你用 React 重新实现这段 UI：

1. **识别**组件不同的视觉状态。
2. **确定**是什么触发了这些状态变化。
3. 使用 `useState` **在内存中表达**状态。
4. **移除**所有非必要的状态变量。
5. **连接**事件处理函数来设置状态。

### 第 1 步：识别组件不同的视觉状态 {#step-1-identify-your-components-different-visual-states}

在计算机科学中，你可能听说过[「状态机」](https://en.wikipedia.org/wiki/Finite-state_machine)处于若干「状态」之一。如果你与设计师一起工作，也可能见过不同「视觉状态」的设计稿。React 位于设计与计算机科学的交汇处，因此这两种思路都为 React 提供了启发。

首先，你需要想象用户可能看到的 UI 的所有不同「状态」：

- **空白（Empty）**：表单的「提交」按钮不可用。
- **输入中（Typing）**：表单的「提交」按钮可用。
- **提交中（Submitting）**：整个表单不可用，并显示加载指示器。
- **成功（Success）**：「谢谢」提示取代表单显示。
- **错误（Error）**：与输入中状态相同，但额外显示错误提示。

像设计师一样，在添加逻辑之前，你可以先为各个状态创建视觉稿或模拟界面（mock）。例如下面这个例子仅模拟表单的视觉部分，由一个名为 `status` 的 prop 控制，默认值为 `'empty'`：


```js
export default function Form({
  status = 'empty'
}) {
  if (status === 'success') {
    return <h1>That's right!</h1>
  }
  return (
    <>
      <h2>City quiz</h2>
      <p>
        In which city is there a billboard that turns air into drinkable water?
      </p>
      <form>
        <textarea />
        <br />
        <button>
          Submit
        </button>
      </form>
    </>
  )
}
```

:::info[交互示例]
[前往 React 官方文档运行或编辑示例 ↗](https://react.dev/learn/reacting-to-input-with-state#step-1-identify-your-components-different-visual-states)
:::

你可以随意命名这个 prop，名字并不重要。试着把 `status = 'empty'` 修改为 `status = 'success'`，就能看到成功提示出现。模拟界面使你能在接入逻辑前迅速迭代 UI。下面是同一组件更完整的原型，仍然由 `status` prop「控制」：


```js
export default function Form({
  // Try 'submitting', 'error', 'success':
  status = 'empty'
}) {
  if (status === 'success') {
    return <h1>That's right!</h1>
  }
  return (
    <>
      <h2>City quiz</h2>
      <p>
        In which city is there a billboard that turns air into drinkable water?
      </p>
      <form>
        <textarea disabled={
          status === 'submitting'
        } />
        <br />
        <button disabled={
          status === 'empty' ||
          status === 'submitting'
        }>
          Submit
        </button>
        {status === 'error' &&
          <p className="Error">
            Good guess but a wrong answer. Try again!
          </p>
        }
      </form>
      </>
  );
}
```

```css
.Error { color: red; }
```

:::info[交互示例]
[前往 React 官方文档运行或编辑示例 ↗](https://react.dev/learn/reacting-to-input-with-state#step-1-identify-your-components-different-visual-states)
:::

#### 一次显示多种视觉状态 {#displaying-many-visual-states-at-once}

如果组件有很多视觉状态，在同一页面上展示所有状态可能会很方便：


```js src/App.js active
import Form from './Form.js';

let statuses = [
  'empty',
  'typing',
  'submitting',
  'success',
  'error',
];

export default function App() {
  return (
    <>
      {statuses.map(status => (
        <section key={status}>
          <h4>Form ({status}):</h4>
          <Form status={status} />
        </section>
      ))}
    </>
  );
}
```

```js src/Form.js
export default function Form({ status }) {
  if (status === 'success') {
    return <h1>That's right!</h1>
  }
  return (
    <form>
      <textarea disabled={
        status === 'submitting'
      } />
      <br />
      <button disabled={
        status === 'empty' ||
        status === 'submitting'
      }>
        Submit
      </button>
      {status === 'error' &&
        <p className="Error">
          Good guess but a wrong answer. Try again!
        </p>
      }
    </form>
  );
}
```

```css
section { border-bottom: 1px solid #aaa; padding: 20px; }
h4 { color: #222; }
body { margin: 0; }
.Error { color: red; }
```

:::info[交互示例]
[前往 React 官方文档运行或编辑示例 ↗](https://react.dev/learn/reacting-to-input-with-state#displaying-many-visual-states-at-once)
:::

这类页面往往称为「动态风格指南」（living styleguides）或「storybook」。

### 第 2 步：确定是什么触发了这些状态变化 {#step-2-determine-what-triggers-those-state-changes}

你可以响应两类输入来触发状态更新：

- **人为输入**，如点击按钮、在字段中输入内容、通过链接导航。
- **计算机输入**，如收到网络响应、计时器结束、图片加载完成。

<div class="react-diagram-group">
  <figure class="react-doc-diagram">
    <img src="/zh-doc-react/images/i_inputs1.png" alt="一根手指。" loading="lazy" />
    <figcaption>人为输入</figcaption>
  </figure>
  <figure class="react-doc-diagram">
    <img src="/zh-doc-react/images/i_inputs2.png" alt="数字 1 和 0。" loading="lazy" />
    <figcaption>计算机输入</figcaption>
  </figure>
</div>

无论哪种情况，**你都必须设置[状态变量](/zh-doc-react/learn/state-a-components-memory/#anatomy-of-usestate)，才能更新 UI。** 对于正在开发的表单，你需要响应几种不同的输入来改变状态：

- **更改文本输入**（人为）：根据输入框是否为空，在*空白*与*输入中*状态之间切换。
- **点击提交按钮**（人为）：将状态切换为*提交中*。
- **网络响应成功**（计算机）：将状态切换为*成功*。
- **网络响应失败**（计算机）：将状态切换为*错误*，并附带相应的错误消息。

:::tip[注意]
人为输入通常需要[事件处理函数](/zh-doc-react/learn/responding-to-events/)！
:::

为了便于直观理解这个流程，可以尝试在纸上用有标签的圆圈表示每个状态，再用箭头表示两个状态之间的变化。如此可以勾勒出许多流程，并在实现之前提前发现和解决问题。

<figure class="react-doc-diagram">
  <img class="react-diagram-light" src="/zh-doc-react/images/responding_to_input_flow.png" alt="从左向右排列的 5 个状态节点：empty 通过 start typing 转向 typing，再通过 press submit 转向 submitting；随后 network error 通向 error，network success 通向 success。" loading="lazy" />
  <img class="react-diagram-dark" src="/zh-doc-react/images/responding_to_input_flow.dark.png" alt="从左向右排列的 5 个状态节点：empty 通过 start typing 转向 typing，再通过 press submit 转向 submitting；随后 network error 通向 error，network success 通向 success。" loading="lazy" />
  <figcaption>表单状态</figcaption>
</figure>

### 第 3 步：用 `useState` 在内存中表达状态 {#step-3-represent-the-state-in-memory-with-usestate}

接下来，你需要使用 [`useState`](/zh-doc-react/reference/react/useState/) 在内存中表达组件的视觉状态。简洁至关重要：每一份状态都是一个「活动部件」，**你应尽可能减少「活动部件」的数量**。越复杂，就越容易产生错误！

先从*绝对必要*的状态入手。例如，你需要存储输入的答案 `answer`，还需要用 `error`（如果存在错误）保存最近一次错误：

```js
const [answer, setAnswer] = useState('');
const [error, setError] = useState(null);
```

然后，你还需要一个状态变量表示当前想要显示哪一种视觉状态。通常有不止一种在内存中表达它的方式，因此你需要试着探索不同的方案。

如果一时想不到最好的表达方式，可以先添加足够多的状态，使你*完全确定*覆盖了所有可能的视觉状态：

```js
const [isEmpty, setIsEmpty] = useState(true);
const [isTyping, setIsTyping] = useState(false);
const [isSubmitting, setIsSubmitting] = useState(false);
const [isSuccess, setIsSuccess] = useState(false);
const [isError, setIsError] = useState(false);
```

你的第一个思路很可能不是最好的，但没关系，重构状态本来就是这个过程的一部分！

### 第 4 步：移除所有非必要的状态变量 {#step-4-remove-any-non-essential-state-variables}

你应该避免状态内容重复，只记录必要的信息。花一点时间重构状态结构，将使组件更容易理解、减少重复，并避免意外的含义。你的目标是**防止内存中的状态无法对应到任何实际希望用户看到的有效 UI**。（例如，绝对不希望一边显示错误提示，一边禁用输入框，否则用户将无法更正错误！）

你可以就状态变量询问自己以下问题：

- **这个状态会造成矛盾吗？** 例如，`isTyping` 和 `isSubmitting` 不可能同时是 `true`。矛盾通常意味着对状态的约束不足。两个布尔值有四种可能的组合，但只有三种对应有效状态。为了消除「不可能的」状态，可以将它们合并成一个 `status`，要求其取值必须是 `'typing'`、`'submitting'` 或 `'success'` 中的一种。
- **另一个状态变量是否已经提供了相同的信息？** 另一种矛盾是 `isEmpty` 和 `isTyping` 不可能同时为 `true`。如果将它们作为独立的状态变量，就可能发生不同步的问题，引发错误。幸运的是，你可以移除 `isEmpty`，改为检查 `answer.length === 0`。
- **能否通过另一个状态变量的反面得到相同的信息？** 无须使用 `isError`，因为可以改为检查 `error !== null`。

经过这次清理，你只剩下 3 个（从 7 个减少而来！）*必要的*状态变量：

```js
const [answer, setAnswer] = useState('');
const [error, setError] = useState(null);
const [status, setStatus] = useState('typing'); // 'typing', 'submitting', or 'success'
```

你能确定它们是必要的，因为移除任意一个都会破坏功能。

#### 使用 reducer 消除「不可能的」状态 {#eliminating-impossible-states-with-a-reducer}

这三个变量已足以表达表单的状态。但是，仍然存在一些并不完全合理的中间状态。例如，当 `status` 为 `'success'` 时，`error` 非空就没有意义。要更精确地为状态建模，可以[将其提取到 reducer 中](/zh-doc-react/learn/extracting-state-logic-into-a-reducer/)。Reducer 可以将多个状态变量统一到一个对象中，并整合所有相关逻辑！

### 第 5 步：连接事件处理函数来设置状态 {#step-5-connect-the-event-handlers-to-set-state}

最后，创建更新状态的事件处理函数。下面是连接了全部事件处理函数之后的最终表单：


```js
import { useState } from 'react';

export default function Form() {
  const [answer, setAnswer] = useState('');
  const [error, setError] = useState(null);
  const [status, setStatus] = useState('typing');

  if (status === 'success') {
    return <h1>That's right!</h1>
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setStatus('submitting');
    try {
      await submitForm(answer);
      setStatus('success');
    } catch (err) {
      setStatus('typing');
      setError(err);
    }
  }

  function handleTextareaChange(e) {
    setAnswer(e.target.value);
  }

  return (
    <>
      <h2>City quiz</h2>
      <p>
        In which city is there a billboard that turns air into drinkable water?
      </p>
      <form onSubmit={handleSubmit}>
        <textarea
          value={answer}
          onChange={handleTextareaChange}
          disabled={status === 'submitting'}
        />
        <br />
        <button disabled={
          answer.length === 0 ||
          status === 'submitting'
        }>
          Submit
        </button>
        {error !== null &&
          <p className="Error">
            {error.message}
          </p>
        }
      </form>
    </>
  );
}

function submitForm(answer) {
  // Pretend it's hitting the network.
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      let shouldError = answer.toLowerCase() !== 'lima'
      if (shouldError) {
        reject(new Error('Good guess but a wrong answer. Try again!'));
      } else {
        resolve();
      }
    }, 1500);
  });
}
```

```css
.Error { color: red; }
```

:::info[交互示例]
[前往 React 官方文档运行或编辑示例 ↗](https://react.dev/learn/reacting-to-input-with-state#step-5-connect-the-event-handlers-to-set-state)
:::

虽然代码比原来的命令式示例更长，但它不容易出错。将所有交互表达为状态变化，使你之后能够引入新的视觉状态而不破坏已有状态，也能更改各个状态下显示的内容，而不必改变交互逻辑本身。

## 小结

- 声明式编程意味着描述每种视觉状态对应的 UI，而不是细致地操作 UI（命令式编程）。
- 开发一个组件时：
  1. 识别所有视觉状态。
  2. 确定触发状态变化的人为因素和计算机因素。
  3. 用 `useState` 为状态建模。
  4. 移除非必要的状态，从而避免错误和矛盾。
  5. 连接事件处理函数来设置状态。

## 练习

#### 添加和移除 CSS 类 {#add-and-remove-a-css-class}

让用户点击图片时，从外层 `<div>` 中*移除* `background--active` CSS 类，同时为 `<img>` *添加* `picture--active` 类。再次点击背景应该恢复原来的 CSS 类。

视觉上，你应该看到点击图片时，紫色背景消失，图片边框高亮。点击图片外部时，背景高亮，图片边框的高亮消失。


```js
export default function Picture() {
  return (
    <div className="background background--active">
      <img
        className="picture"
        alt="Rainbow houses in Kampung Pelangi, Indonesia"
        src="https://react.dev/images/docs/scientists/5qwVYb1.jpeg"
      />
    </div>
  );
}
```

```css
body { margin: 0; padding: 0; height: 250px; }

.background {
  width: 100vw;
  height: 100vh;
  display: flex;
  justify-content: center;
  align-items: center;
  background: #eee;
}

.background--active {
  background: #a6b5ff;
}

.picture {
  width: 200px;
  height: 200px;
  border-radius: 10px;
  border: 5px solid transparent;
}

.picture--active {
  border: 5px solid #a6b5ff;
}
```

:::info[交互示例]
[前往 React 官方文档运行或编辑示例 ↗](https://react.dev/learn/reacting-to-input-with-state#add-and-remove-a-css-class)
:::

::::details[参考答案]

这个组件有两种视觉状态：图片激活和图片未激活。

- 当图片处于激活状态时，CSS 类分别为 `background` 和 `picture picture--active`。
- 当图片处于未激活状态时，CSS 类分别为 `background background--active` 和 `picture`。

只需一个布尔类型的状态变量就能记住图片是否处于激活状态。原任务是移除或添加 CSS 类。但在 React 中，你需要*描述*想要看到的内容，而不是*操作* UI 元素。因此，应根据当前状态计算两个 CSS 类。你还需要[阻止事件传播](/zh-doc-react/learn/responding-to-events/#stopping-propagation)，使图片上的点击不会被误认为是背景上的点击。

通过点击图片，再点击图片外部来验证这个版本：


```js
import { useState } from 'react';

export default function Picture() {
  const [isActive, setIsActive] = useState(false);

  let backgroundClassName = 'background';
  let pictureClassName = 'picture';
  if (isActive) {
    pictureClassName += ' picture--active';
  } else {
    backgroundClassName += ' background--active';
  }

  return (
    <div
      className={backgroundClassName}
      onClick={() => setIsActive(false)}
    >
      <img
        onClick={e => {
          e.stopPropagation();
          setIsActive(true);
        }}
        className={pictureClassName}
        alt="Rainbow houses in Kampung Pelangi, Indonesia"
        src="https://react.dev/images/docs/scientists/5qwVYb1.jpeg"
      />
    </div>
  );
}
```

```css
body { margin: 0; padding: 0; height: 250px; }

.background {
  width: 100vw;
  height: 100vh;
  display: flex;
  justify-content: center;
  align-items: center;
  background: #eee;
}

.background--active {
  background: #a6b5ff;
}

.picture {
  width: 200px;
  height: 200px;
  border-radius: 10px;
  border: 5px solid transparent;
}

.picture--active {
  border: 5px solid #a6b5ff;
}
```

:::info[交互示例]
[前往 React 官方文档运行或编辑示例 ↗](https://react.dev/learn/reacting-to-input-with-state#add-and-remove-a-css-class)
:::

或者，你也可以返回两段不同的 JSX：


```js
import { useState } from 'react';

export default function Picture() {
  const [isActive, setIsActive] = useState(false);
  if (isActive) {
    return (
      <div
        className="background"
        onClick={() => setIsActive(false)}
      >
        <img
          className="picture picture--active"
          alt="Rainbow houses in Kampung Pelangi, Indonesia"
          src="https://react.dev/images/docs/scientists/5qwVYb1.jpeg"
          onClick={e => e.stopPropagation()}
        />
      </div>
    );
  }
  return (
    <div className="background background--active">
      <img
        className="picture"
        alt="Rainbow houses in Kampung Pelangi, Indonesia"
        src="https://react.dev/images/docs/scientists/5qwVYb1.jpeg"
        onClick={() => setIsActive(true)}
      />
    </div>
  );
}
```

```css
body { margin: 0; padding: 0; height: 250px; }

.background {
  width: 100vw;
  height: 100vh;
  display: flex;
  justify-content: center;
  align-items: center;
  background: #eee;
}

.background--active {
  background: #a6b5ff;
}

.picture {
  width: 200px;
  height: 200px;
  border-radius: 10px;
  border: 5px solid transparent;
}

.picture--active {
  border: 5px solid #a6b5ff;
}
```

:::info[交互示例]
[前往 React 官方文档运行或编辑示例 ↗](https://react.dev/learn/reacting-to-input-with-state#add-and-remove-a-css-class)
:::

请记住，如果两段不同的 JSX 描述的是同一棵树，它们的嵌套关系（第一个 `<div>` → 第一个 `<img>`）必须对应起来。否则，切换 `isActive` 会导致下方的整棵树被重新创建，并[重置它的状态](/zh-doc-react/learn/preserving-and-resetting-state/)。这就是为什么在两种情况下返回类似的 JSX 树时，最好写成一段 JSX。

::::

#### 个人资料编辑器 {#profile-editor}

下面是一个使用原生 JavaScript 和 DOM 实现的小型表单。操作一下，了解它的行为：


```js src/index.js active
function handleFormSubmit(e) {
  e.preventDefault();
  if (editButton.textContent === 'Edit Profile') {
    editButton.textContent = 'Save Profile';
    hide(firstNameText);
    hide(lastNameText);
    show(firstNameInput);
    show(lastNameInput);
  } else {
    editButton.textContent = 'Edit Profile';
    hide(firstNameInput);
    hide(lastNameInput);
    show(firstNameText);
    show(lastNameText);
  }
}

function handleFirstNameChange() {
  firstNameText.textContent = firstNameInput.value;
  helloText.textContent = (
    'Hello ' +
    firstNameInput.value + ' ' +
    lastNameInput.value + '!'
  );
}

function handleLastNameChange() {
  lastNameText.textContent = lastNameInput.value;
  helloText.textContent = (
    'Hello ' +
    firstNameInput.value + ' ' +
    lastNameInput.value + '!'
  );
}

function hide(el) {
  el.style.display = 'none';
}

function show(el) {
  el.style.display = '';
}

let form = document.getElementById('form');
let editButton = document.getElementById('editButton');
let firstNameInput = document.getElementById('firstNameInput');
let firstNameText = document.getElementById('firstNameText');
let lastNameInput = document.getElementById('lastNameInput');
let lastNameText = document.getElementById('lastNameText');
let helloText = document.getElementById('helloText');
form.onsubmit = handleFormSubmit;
firstNameInput.oninput = handleFirstNameChange;
lastNameInput.oninput = handleLastNameChange;
```

```js sandbox.config.json hidden
{
  "hardReloadOnChange": true
}
```

```html public/index.html
<form id="form">
  <label>
    First name:
    <b id="firstNameText">Jane</b>
    <input
      id="firstNameInput"
      value="Jane"
      style="display: none">
  </label>
  <label>
    Last name:
    <b id="lastNameText">Jacobs</b>
    <input
      id="lastNameInput"
      value="Jacobs"
      style="display: none">
  </label>
  <button type="submit" id="editButton">Edit Profile</button>
  <p><i id="helloText">Hello, Jane Jacobs!</i></p>
</form>

<style>
* { box-sizing: border-box; }
body { font-family: sans-serif; margin: 20px; padding: 0; }
label { display: block; margin-bottom: 20px; }
</style>
```

:::info[交互示例]
[前往 React 官方文档运行或编辑示例 ↗](https://react.dev/learn/reacting-to-input-with-state#profile-editor)
:::

这个表单有两种模式：在编辑模式中，可以看到输入框；在查看模式中，只能看到结果。根据所处的模式，按钮文本会在「Edit」和「Save」之间切换。当你修改输入框时，底部的欢迎语会实时更新。

你的任务是在下面的沙盒中用 React 重新实现它。为了方便起见，标记已经转换成 JSX，不过你需要像原版一样让输入框显示或隐藏。

确保它也会更新底部的文本！


```js
export default function EditProfile() {
  return (
    <form>
      <label>
        First name:{' '}
        <b>Jane</b>
        <input />
      </label>
      <label>
        Last name:{' '}
        <b>Jacobs</b>
        <input />
      </label>
      <button type="submit">
        Edit Profile
      </button>
      <p><i>Hello, Jane Jacobs!</i></p>
    </form>
  );
}
```

```css
label { display: block; margin-bottom: 20px; }
```

:::info[交互示例]
[前往 React 官方文档运行或编辑示例 ↗](https://react.dev/learn/reacting-to-input-with-state#profile-editor)
:::

::::details[参考答案]

你需要两个状态变量来保存输入值：`firstName` 和 `lastName`。还需要一个 `isEditing` 状态变量，保存是否显示输入框。你*不应该*需要 `fullName` 变量，因为完整姓名总能由 `firstName` 和 `lastName` 计算得出。

最后，你应该使用[条件渲染](/zh-doc-react/learn/conditional-rendering/)，根据 `isEditing` 显示或隐藏输入框。


```js
import { useState } from 'react';

export default function EditProfile() {
  const [isEditing, setIsEditing] = useState(false);
  const [firstName, setFirstName] = useState('Jane');
  const [lastName, setLastName] = useState('Jacobs');

  return (
    <form onSubmit={e => {
      e.preventDefault();
      setIsEditing(!isEditing);
    }}>
      <label>
        First name:{' '}
        {isEditing ? (
          <input
            value={firstName}
            onChange={e => {
              setFirstName(e.target.value)
            }}
          />
        ) : (
          <b>{firstName}</b>
        )}
      </label>
      <label>
        Last name:{' '}
        {isEditing ? (
          <input
            value={lastName}
            onChange={e => {
              setLastName(e.target.value)
            }}
          />
        ) : (
          <b>{lastName}</b>
        )}
      </label>
      <button type="submit">
        {isEditing ? 'Save' : 'Edit'} Profile
      </button>
      <p><i>Hello, {firstName} {lastName}!</i></p>
    </form>
  );
}
```

```css
label { display: block; margin-bottom: 20px; }
```

:::info[交互示例]
[前往 React 官方文档运行或编辑示例 ↗](https://react.dev/learn/reacting-to-input-with-state#profile-editor)
:::

将这个解决方案与原来的命令式代码进行比较。它们有什么区别？

::::

#### 在不使用 React 的情况下重构命令式解决方案 {#refactor-the-imperative-solution-without-react}

下面是上一道练习的原始沙盒，它不使用 React，而是以命令式风格编写的：


```js src/index.js active
function handleFormSubmit(e) {
  e.preventDefault();
  if (editButton.textContent === 'Edit Profile') {
    editButton.textContent = 'Save Profile';
    hide(firstNameText);
    hide(lastNameText);
    show(firstNameInput);
    show(lastNameInput);
  } else {
    editButton.textContent = 'Edit Profile';
    hide(firstNameInput);
    hide(lastNameInput);
    show(firstNameText);
    show(lastNameText);
  }
}

function handleFirstNameChange() {
  firstNameText.textContent = firstNameInput.value;
  helloText.textContent = (
    'Hello ' +
    firstNameInput.value + ' ' +
    lastNameInput.value + '!'
  );
}

function handleLastNameChange() {
  lastNameText.textContent = lastNameInput.value;
  helloText.textContent = (
    'Hello ' +
    firstNameInput.value + ' ' +
    lastNameInput.value + '!'
  );
}

function hide(el) {
  el.style.display = 'none';
}

function show(el) {
  el.style.display = '';
}

let form = document.getElementById('form');
let editButton = document.getElementById('editButton');
let firstNameInput = document.getElementById('firstNameInput');
let firstNameText = document.getElementById('firstNameText');
let lastNameInput = document.getElementById('lastNameInput');
let lastNameText = document.getElementById('lastNameText');
let helloText = document.getElementById('helloText');
form.onsubmit = handleFormSubmit;
firstNameInput.oninput = handleFirstNameChange;
lastNameInput.oninput = handleLastNameChange;
```

```js sandbox.config.json hidden
{
  "hardReloadOnChange": true
}
```

```html public/index.html
<form id="form">
  <label>
    First name:
    <b id="firstNameText">Jane</b>
    <input
      id="firstNameInput"
      value="Jane"
      style="display: none">
  </label>
  <label>
    Last name:
    <b id="lastNameText">Jacobs</b>
    <input
      id="lastNameInput"
      value="Jacobs"
      style="display: none">
  </label>
  <button type="submit" id="editButton">Edit Profile</button>
  <p><i id="helloText">Hello, Jane Jacobs!</i></p>
</form>

<style>
* { box-sizing: border-box; }
body { font-family: sans-serif; margin: 20px; padding: 0; }
label { display: block; margin-bottom: 20px; }
</style>
```

:::info[交互示例]
[前往 React 官方文档运行或编辑示例 ↗](https://react.dev/learn/reacting-to-input-with-state#refactor-the-imperative-solution-without-react)
:::

假设 React 不存在。你能否重构这段代码，让逻辑不那么容易出错，更接近 React 版本？如果像 React 一样显式地表达状态，代码会是什么样子？

如果你不知道从哪里开始，下面的代码骨架已经搭好了大部分结构。如果以它为起点，请补全 `updateDOM` 函数中缺少的逻辑。（需要时请参考原始代码。）


```js src/index.js active
let firstName = 'Jane';
let lastName = 'Jacobs';
let isEditing = false;

function handleFormSubmit(e) {
  e.preventDefault();
  setIsEditing(!isEditing);
}

function handleFirstNameChange(e) {
  setFirstName(e.target.value);
}

function handleLastNameChange(e) {
  setLastName(e.target.value);
}

function setFirstName(value) {
  firstName = value;
  updateDOM();
}

function setLastName(value) {
  lastName = value;
  updateDOM();
}

function setIsEditing(value) {
  isEditing = value;
  updateDOM();
}

function updateDOM() {
  if (isEditing) {
    editButton.textContent = 'Save Profile';
    // TODO: show inputs, hide content
  } else {
    editButton.textContent = 'Edit Profile';
    // TODO: hide inputs, show content
  }
  // TODO: update text labels
}

function hide(el) {
  el.style.display = 'none';
}

function show(el) {
  el.style.display = '';
}

let form = document.getElementById('form');
let editButton = document.getElementById('editButton');
let firstNameInput = document.getElementById('firstNameInput');
let firstNameText = document.getElementById('firstNameText');
let lastNameInput = document.getElementById('lastNameInput');
let lastNameText = document.getElementById('lastNameText');
let helloText = document.getElementById('helloText');
form.onsubmit = handleFormSubmit;
firstNameInput.oninput = handleFirstNameChange;
lastNameInput.oninput = handleLastNameChange;
```

```js sandbox.config.json hidden
{
  "hardReloadOnChange": true
}
```

```html public/index.html
<form id="form">
  <label>
    First name:
    <b id="firstNameText">Jane</b>
    <input
      id="firstNameInput"
      value="Jane"
      style="display: none">
  </label>
  <label>
    Last name:
    <b id="lastNameText">Jacobs</b>
    <input
      id="lastNameInput"
      value="Jacobs"
      style="display: none">
  </label>
  <button type="submit" id="editButton">Edit Profile</button>
  <p><i id="helloText">Hello, Jane Jacobs!</i></p>
</form>

<style>
* { box-sizing: border-box; }
body { font-family: sans-serif; margin: 20px; padding: 0; }
label { display: block; margin-bottom: 20px; }
</style>
```

:::info[交互示例]
[前往 React 官方文档运行或编辑示例 ↗](https://react.dev/learn/reacting-to-input-with-state#refactor-the-imperative-solution-without-react)
:::

::::details[参考答案]

缺少的逻辑包括切换输入框和内容的显示，以及更新标签：


```js src/index.js active
let firstName = 'Jane';
let lastName = 'Jacobs';
let isEditing = false;

function handleFormSubmit(e) {
  e.preventDefault();
  setIsEditing(!isEditing);
}

function handleFirstNameChange(e) {
  setFirstName(e.target.value);
}

function handleLastNameChange(e) {
  setLastName(e.target.value);
}

function setFirstName(value) {
  firstName = value;
  updateDOM();
}

function setLastName(value) {
  lastName = value;
  updateDOM();
}

function setIsEditing(value) {
  isEditing = value;
  updateDOM();
}

function updateDOM() {
  if (isEditing) {
    editButton.textContent = 'Save Profile';
    hide(firstNameText);
    hide(lastNameText);
    show(firstNameInput);
    show(lastNameInput);
  } else {
    editButton.textContent = 'Edit Profile';
    hide(firstNameInput);
    hide(lastNameInput);
    show(firstNameText);
    show(lastNameText);
  }
  firstNameText.textContent = firstName;
  lastNameText.textContent = lastName;
  helloText.textContent = (
    'Hello ' +
    firstName + ' ' +
    lastName + '!'
  );
}

function hide(el) {
  el.style.display = 'none';
}

function show(el) {
  el.style.display = '';
}

let form = document.getElementById('form');
let editButton = document.getElementById('editButton');
let firstNameInput = document.getElementById('firstNameInput');
let firstNameText = document.getElementById('firstNameText');
let lastNameInput = document.getElementById('lastNameInput');
let lastNameText = document.getElementById('lastNameText');
let helloText = document.getElementById('helloText');
form.onsubmit = handleFormSubmit;
firstNameInput.oninput = handleFirstNameChange;
lastNameInput.oninput = handleLastNameChange;
```

```js sandbox.config.json hidden
{
  "hardReloadOnChange": true
}
```

```html public/index.html
<form id="form">
  <label>
    First name:
    <b id="firstNameText">Jane</b>
    <input
      id="firstNameInput"
      value="Jane"
      style="display: none">
  </label>
  <label>
    Last name:
    <b id="lastNameText">Jacobs</b>
    <input
      id="lastNameInput"
      value="Jacobs"
      style="display: none">
  </label>
  <button type="submit" id="editButton">Edit Profile</button>
  <p><i id="helloText">Hello, Jane Jacobs!</i></p>
</form>

<style>
* { box-sizing: border-box; }
body { font-family: sans-serif; margin: 20px; padding: 0; }
label { display: block; margin-bottom: 20px; }
</style>
```

:::info[交互示例]
[前往 React 官方文档运行或编辑示例 ↗](https://react.dev/learn/reacting-to-input-with-state#refactor-the-imperative-solution-without-react)
:::

你编写的 `updateDOM` 函数展示了设置状态时 React 在幕后所做的工作。（不过，对于与上一次设置时相比没有变化的属性，React 还会避免操作 DOM。）

::::
