---
title: "向组件传递 props"
slug: "learn/passing-props-to-a-component"
original: "https://react.dev/learn/passing-props-to-a-component"
sourceHash: "7db995bc1d0886f9b1842906a0e46968e2a667cb2736751e6b96cbe343378c5c"
---

React 组件通过 *props* 进行通信。每个父组件都可以通过 props 向其子组件传递信息。Props 可能会让你想到 HTML 属性，但你可以传递任何 JavaScript 值，包括对象、数组和函数。

:::tip[你将学到]

- 如何向组件传递 props
- 如何在组件中读取 props
- 如何为 props 指定默认值
- 如何向组件传递 JSX
- props 如何随时间变化

:::

## 熟悉的 props {#familiar-props}

Props 是传给 JSX 标签的信息。例如，`className`、`src`、`alt`、`width` 和 `height` 都是可以传给 `<img>` 的 props：

```js
function Avatar() {
  return (
    <img
      className="avatar"
      src="https://react.dev/images/docs/scientists/1bX5QH6.jpg"
      alt="Lin Lanying"
      width={100}
      height={100}
    />
  );
}

export default function Profile() {
  return (
    <Avatar />
  );
}
```

```css
body { min-height: 120px; }
.avatar { margin: 20px; border-radius: 50%; }
```

:::info[交互示例]
[在 React 官方文档运行或编辑此示例 ↗](https://react.dev/learn/passing-props-to-a-component#familiar-props)
:::

可以传给 `<img>` 标签的 props 是预先定义好的（ReactDOM 遵循 [HTML 标准](https://www.w3.org/TR/html52/semantics-embedded-content.html#the-img-element)）。但你可以向*自己编写的组件*（例如 `<Avatar>`）传入任意 props，以自定义组件。下面来学习如何操作！

## 向组件传递 props {#passing-props-to-a-component}

在以下代码中，`Profile` 组件没有向其子组件 `Avatar` 传递任何 props：

```js
export default function Profile() {
  return (
    <Avatar />
  );
}
```

可以分两步为 `Avatar` 提供 props。

### 第一步：将 props 传递给子组件 {#step-1-pass-props-to-the-child-component}

首先，向 `Avatar` 传递一些 props。例如，传递两个 props：`person`（一个对象）和 `size`（一个数字）：

```js
export default function Profile() {
  return (
    <Avatar
      person={{ name: 'Lin Lanying', imageId: '1bX5QH6' }}
      size={100}
    />
  );
}
```

:::info[提示]

如果 `person=` 后面的双层大括号让你感到困惑，请回想一下，[它们只是在 JSX 大括号中放了一个对象](/zh-doc-react/learn/javascript-in-jsx-with-curly-braces/#using-double-curlies-css-and-other-objects-in-jsx)。

:::

现在，你就可以在 `Avatar` 组件内部读取这些 props 了。

### 第二步：在子组件内部读取 props {#step-2-read-props-inside-the-child-component}

在紧跟 `function Avatar` 的 `({` 与 `})` 之间，列出用逗号分隔的名称 `person, size` 即可读取这些 props。之后就能像使用普通变量一样，在 `Avatar` 代码中使用它们。

```js
function Avatar({ person, size }) {
  // person and size are available here
}
```

向 `Avatar` 添加利用 `person` 和 `size` props 进行渲染的逻辑，就大功告成了。

现在，你可以通过不同的 props 配置 `Avatar`，让它以多种不同的方式渲染。试着在原文中调整它们的值！

```js src/App.js
import { getImageUrl } from './utils.js';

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

export default function Profile() {
  return (
    <div>
      <Avatar
        size={100}
        person={{
          name: 'Katsuko Saruhashi',
          imageId: 'YfeOqp2'
        }}
      />
      <Avatar
        size={80}
        person={{
          name: 'Aklilu Lemma',
          imageId: 'OKS67lh'
        }}
      />
      <Avatar
        size={50}
        person={{
          name: 'Lin Lanying',
          imageId: '1bX5QH6'
        }}
      />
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
body { min-height: 120px; }
.avatar { margin: 10px; border-radius: 50%; }
```

:::info[交互示例]
[在 React 官方文档运行或编辑此示例 ↗](https://react.dev/learn/passing-props-to-a-component#step-2-read-props-inside-the-child-component)
:::

Props 让你可以分别思考父组件与子组件。例如，可以修改 `Profile` 中的 `person` 或 `size` props，而不需要思考 `Avatar` 如何使用这些 props。同样，可以修改 `Avatar` 使用 props 的方式，而不需要查看 `Profile`。

可以把 props 想象成可以调整的「旋钮」。它们的作用与函数实参一样，事实上，props *就是*组件唯一的实参！React 组件函数接收单个参数，即一个 `props` 对象：

```js
function Avatar(props) {
  let person = props.person;
  let size = props.size;
  // ...
}
```

通常不需要整个 `props` 对象，而是会将它解构为单独的 props。

:::warning[注意]

声明 props 时，**不要忘记 `(` 和 `)` 中的一对大括号 `{` 和 `}`**：

```js
function Avatar({ person, size }) {
  // ...
}
```

这种语法称为[解构](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Operators/Destructuring_assignment#Unpacking_fields_from_objects_passed_as_a_function_parameter)，等同于从函数参数中读取属性：

```js
function Avatar(props) {
  let person = props.person;
  let size = props.size;
  // ...
}
```

:::

## 为 prop 指定默认值 {#specifying-a-default-value-for-a-prop}

如果想为某个 prop 指定没有传值时采用的默认值，可以利用解构语法，在参数后面加上 `=` 和默认值：

```js
function Avatar({ person, size = 100 }) {
  // ...
}
```

此时，如果渲染 `<Avatar person={...} />` 而没有提供 `size` prop，则 `size` 会被设为 `100`。

只有缺少 `size` prop，或传入 `size={undefined}` 时，才会使用默认值。如果传入 `size={null}` 或 `size={0}`，则**不会**使用默认值。

## 使用 JSX 展开语法转发 props {#forwarding-props-with-the-jsx-spread-syntax}

有时，传递 props 的代码会非常重复：

```js
function Profile({ person, size, isSepia, thickBorder }) {
  return (
    <div className="card">
      <Avatar
        person={person}
        size={size}
        isSepia={isSepia}
        thickBorder={thickBorder}
      />
    </div>
  );
}
```

重复的代码没有任何问题，有时反而更容易阅读。不过有时你会更注重简洁。有些组件会将所有 props 转发给子组件，就像这里的 `Profile` 对 `Avatar` 所做的那样。这类组件本身并不直接使用任何 props，因此也许更适合使用简洁的「展开」语法：

```js
function Profile(props) {
  return (
    <div className="card">
      <Avatar {...props} />
    </div>
  );
}
```

这会将 `Profile` 的所有 props 转发给 `Avatar`，而无需逐一列出名称。

**请谨慎使用展开语法。** 如果几乎每个组件都使用它，就可能有问题。这往往意味着你应该拆分组件，并将子内容作为 JSX 传递。马上来了解这种做法！

## 将 JSX 作为子内容传递 {#passing-jsx-as-children}

嵌套浏览器内置标签很常见：

```js
<div>
  <img />
</div>
```

有时也希望以相同的方式嵌套自己编写的组件：

```js
<Card>
  <Avatar />
</Card>
```

在 JSX 标签中嵌套内容时，父组件会通过一个名为 `children` 的 prop 接收该内容。例如，下面的 `Card` 组件收到的 `children` prop 为 `<Avatar />`，并会在一个外层 div 中渲染它：

```js src/App.js
import Avatar from './Avatar.js';

function Card({ children }) {
  return (
    <div className="card">
      {children}
    </div>
  );
}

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
```

```js src/Avatar.js
import { getImageUrl } from './utils.js';

export default function Avatar({ person, size }) {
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
[在 React 官方文档运行或编辑此示例 ↗](https://react.dev/learn/passing-props-to-a-component#passing-jsx-as-children)
:::

试着在官方示例中将 `<Card>` 内的 `<Avatar>` 替换为一些文本。这样就能看到，`Card` 可以包裹任意嵌套内容。它无需「知道」内部渲染的具体内容。你会在许多场景中看到这种灵活的模式。

可以将带有 `children` prop 的组件想象成有一个「空洞」，父组件可以用任意 JSX 填充它。你会经常用 `children` prop 实现视觉上的容器，例如面板、网格等。

![一个类似拼图的 Card 卡片，其中有用于放置文本、Avatar 等 children 拼块的插槽](https://react.dev/images/docs/illustrations/i_children-prop.png)

## props 如何随时间变化 {#how-props-change-over-time}

下面的 `Clock` 组件从父组件接收两个 props：`color` 和 `time`。（省略了父组件的代码，因为它使用了[状态（state）](/zh-doc-react/learn/state-a-components-memory/)，我们暂时不展开讨论。）

试试在官网示例的选择框中改变颜色：

```js src/Clock.js active
export default function Clock({ color, time }) {
  return (
    <h1 style={{ color: color }}>
      {time}
    </h1>
  );
}
```

```js src/App.js hidden
import { useState, useEffect } from 'react';
import Clock from './Clock.js';

function useTime() {
  const [time, setTime] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => {
      setTime(new Date());
    }, 1000);
    return () => clearInterval(id);
  }, []);
  return time;
}

export default function App() {
  const time = useTime();
  const [color, setColor] = useState('lightcoral');
  return (
    <div>
      <p>
        Pick a color:{' '}
        <select value={color} onChange={e => setColor(e.target.value)}>
          <option value="lightcoral">lightcoral</option>
          <option value="midnightblue">midnightblue</option>
          <option value="rebeccapurple">rebeccapurple</option>
        </select>
      </p>
      <Clock color={color} time={time.toLocaleTimeString()} />
    </div>
  );
}
```

:::info[交互示例]
[在 React 官方文档运行或编辑此示例 ↗](https://react.dev/learn/passing-props-to-a-component#how-props-change-over-time)
:::

该示例表明，**组件可能在不同时间接收到不同的 props。** Props 并不总是一成不变！这里 `time` prop 每秒都会变化，`color` prop 则在你选择其他颜色时发生变化。Props 反映了组件在任意时间点的数据，而不只是最初的数据。

然而，props 是[不可变的](https://en.wikipedia.org/wiki/Immutable_object)（immutable），这是计算机科学中意为「无法修改」的术语。当组件需要改变其 props（例如响应用户交互或接收到新数据）时，它必须「请求」父组件向它传递*不同的 props*，即一个新的对象！旧 props 随之被弃用，最终 JavaScript 引擎会回收它们占用的内存。

**不要尝试「修改 props」。** 当需要响应用户输入（例如修改所选颜色）时，需要「设置状态」，可以在[状态：组件的记忆](/zh-doc-react/learn/state-a-components-memory/)中学习有关内容。

:::tip[小结]

- 要传递 props，将它们添加到 JSX 中，就像添加 HTML 属性一样。
- 要读取 props，可以使用 `function Avatar({ person, size })` 的解构语法。
- 可以指定默认值，如 `size = 100`。缺少 prop 或 prop 值为 `undefined` 时将使用默认值。
- 可以通过 `<Avatar {...props} />` JSX 展开语法转发全部 props，但不要过度使用！
- `<Card><Avatar /></Card>` 这样的嵌套 JSX 会作为 `Card` 组件的 `children` prop。
- Props 是时间点上的只读快照：每次渲染都会接收到一个新版本的 props。
- 你不能修改 props。需要交互时，需要设置状态。

:::

## 动手练习

#### 提取组件 {#extract-a-component}

这个 `Gallery` 组件包含两份非常相似的个人资料标记。请提取一个 `Profile` 组件，以减少重复。你需要选择向它传递哪些 props。

```js src/App.js
import { getImageUrl } from './utils.js';

export default function Gallery() {
  return (
    <div>
      <h1>Notable Scientists</h1>
      <section className="profile">
        <h2>Maria Skłodowska-Curie</h2>
        <img
          className="avatar"
          src={getImageUrl('szV5sdG')}
          alt="Maria Skłodowska-Curie"
          width={70}
          height={70}
        />
        <ul>
          <li>
            <b>Profession: </b>
            physicist and chemist
          </li>
          <li>
            <b>Awards: 4 </b>
            (Nobel Prize in Physics, Nobel Prize in Chemistry, Davy Medal, Matteucci Medal)
          </li>
          <li>
            <b>Discovered: </b>
            polonium (chemical element)
          </li>
        </ul>
      </section>
      <section className="profile">
        <h2>Katsuko Saruhashi</h2>
        <img
          className="avatar"
          src={getImageUrl('YfeOqp2')}
          alt="Katsuko Saruhashi"
          width={70}
          height={70}
        />
        <ul>
          <li>
            <b>Profession: </b>
            geochemist
          </li>
          <li>
            <b>Awards: 2 </b>
            (Miyake Prize for geochemistry, Tanaka Prize)
          </li>
          <li>
            <b>Discovered: </b>
            a method for measuring carbon dioxide in seawater
          </li>
        </ul>
      </section>
    </div>
  );
}
```

```js src/utils.js
export function getImageUrl(imageId, size = 's') {
  return (
    'https://react.dev/images/docs/scientists/' +
    imageId +
    size +
    '.jpg'
  );
}
```

```css
.avatar { margin: 5px; border-radius: 50%; min-height: 70px; }
.profile {
  border: 1px solid #aaa;
  border-radius: 6px;
  margin-top: 20px;
  padding: 10px;
}
h1, h2 { margin: 5px; }
h1 { margin-bottom: 10px; }
ul { padding: 0px 10px 0px 20px; }
li { margin: 5px; }
```

:::info[交互示例]
[在 React 官方文档运行或编辑此示例 ↗](https://react.dev/learn/passing-props-to-a-component#extract-a-component)
:::

:::details[提示]

先提取其中一位科学家的标记。再找出第二个例子中与它不同的内容，用 props 将这些内容变为可配置项。

:::

::::details[解答]

这个解答中，`Profile` 组件接收多个 props：`imageId`（字符串）、`name`（字符串）、`profession`（字符串）、`awards`（字符串数组）、`discovery`（字符串）和 `imageSize`（数字）。

注意 `imageSize` prop 具有默认值，所以无需向组件传递它。

```js src/App.js
import { getImageUrl } from './utils.js';

function Profile({
  imageId,
  name,
  profession,
  awards,
  discovery,
  imageSize = 70
}) {
  return (
    <section className="profile">
      <h2>{name}</h2>
      <img
        className="avatar"
        src={getImageUrl(imageId)}
        alt={name}
        width={imageSize}
        height={imageSize}
      />
      <ul>
        <li><b>Profession:</b> {profession}</li>
        <li>
          <b>Awards: {awards.length} </b>
          ({awards.join(', ')})
        </li>
        <li>
          <b>Discovered: </b>
          {discovery}
        </li>
      </ul>
    </section>
  );
}

export default function Gallery() {
  return (
    <div>
      <h1>Notable Scientists</h1>
      <Profile
        imageId="szV5sdG"
        name="Maria Skłodowska-Curie"
        profession="physicist and chemist"
        discovery="polonium (chemical element)"
        awards={[
          'Nobel Prize in Physics',
          'Nobel Prize in Chemistry',
          'Davy Medal',
          'Matteucci Medal'
        ]}
      />
      <Profile
        imageId='YfeOqp2'
        name='Katsuko Saruhashi'
        profession='geochemist'
        discovery="a method for measuring carbon dioxide in seawater"
        awards={[
          'Miyake Prize for geochemistry',
          'Tanaka Prize'
        ]}
      />
    </div>
  );
}
```

```js src/utils.js
export function getImageUrl(imageId, size = 's') {
  return (
    'https://react.dev/images/docs/scientists/' +
    imageId +
    size +
    '.jpg'
  );
}
```

```css
.avatar { margin: 5px; border-radius: 50%; min-height: 70px; }
.profile {
  border: 1px solid #aaa;
  border-radius: 6px;
  margin-top: 20px;
  padding: 10px;
}
h1, h2 { margin: 5px; }
h1 { margin-bottom: 10px; }
ul { padding: 0px 10px 0px 20px; }
li { margin: 5px; }
```

:::info[交互示例]
[在 React 官方文档运行或编辑此示例 ↗](https://react.dev/learn/passing-props-to-a-component#extract-a-component)
:::

注意，如果 `awards` 是数组，那么就不需要单独的 `awardCount` prop。可以通过 `awards.length` 统计奖项数量。记住，props 可以传入任意值，包括数组！

另一种解答与本页前面的示例更加相似：将关于一个人的所有信息放到一个对象中，再将该对象作为一个 prop 传递：

```js src/App.js
import { getImageUrl } from './utils.js';

function Profile({ person, imageSize = 70 }) {
  const imageSrc = getImageUrl(person)

  return (
    <section className="profile">
      <h2>{person.name}</h2>
      <img
        className="avatar"
        src={imageSrc}
        alt={person.name}
        width={imageSize}
        height={imageSize}
      />
      <ul>
        <li>
          <b>Profession:</b> {person.profession}
        </li>
        <li>
          <b>Awards: {person.awards.length} </b>
          ({person.awards.join(', ')})
        </li>
        <li>
          <b>Discovered: </b>
          {person.discovery}
        </li>
      </ul>
    </section>
  )
}

export default function Gallery() {
  return (
    <div>
      <h1>Notable Scientists</h1>
      <Profile person={{
        imageId: 'szV5sdG',
        name: 'Maria Skłodowska-Curie',
        profession: 'physicist and chemist',
        discovery: 'polonium (chemical element)',
        awards: [
          'Nobel Prize in Physics',
          'Nobel Prize in Chemistry',
          'Davy Medal',
          'Matteucci Medal'
        ],
      }} />
      <Profile person={{
        imageId: 'YfeOqp2',
        name: 'Katsuko Saruhashi',
        profession: 'geochemist',
        discovery: 'a method for measuring carbon dioxide in seawater',
        awards: [
          'Miyake Prize for geochemistry',
          'Tanaka Prize'
        ],
      }} />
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
.avatar { margin: 5px; border-radius: 50%; min-height: 70px; }
.profile {
  border: 1px solid #aaa;
  border-radius: 6px;
  margin-top: 20px;
  padding: 10px;
}
h1, h2 { margin: 5px; }
h1 { margin-bottom: 10px; }
ul { padding: 0px 10px 0px 20px; }
li { margin: 5px; }
```

:::info[交互示例]
[在 React 官方文档运行或编辑此示例 ↗](https://react.dev/learn/passing-props-to-a-component#extract-a-component)
:::

虽然你在描述一个 JavaScript 对象的属性而不是一组 JSX 属性，所以语法略有不同，但两种示例基本等效，可以选择任意一种方式。

::::

#### 根据 prop 调整图片尺寸 {#adjust-the-image-size-based-on-a-prop}

在此示例中，`Avatar` 接收一个数字类型的 `size` prop 来决定 `<img>` 的宽高。`size` prop 在该示例中设置为 `40`。然而，如果在新标签页打开图片，你会注意到图片本身更大（`160` 像素）。实际图片尺寸取决于请求了哪种尺寸的缩略图。

修改 `Avatar` 组件，根据 `size` prop 请求最接近的图片尺寸。具体来说，如果 `size` 小于 `90`，则向 `getImageUrl` 函数传入 `'s'`（small）而不是 `'b'`（big）。通过渲染不同 `size` prop 值的头像，以及在新标签页中打开图片来验证修改有效。

```js src/App.js
import { getImageUrl } from './utils.js';

function Avatar({ person, size }) {
  return (
    <img
      className="avatar"
      src={getImageUrl(person, 'b')}
      alt={person.name}
      width={size}
      height={size}
    />
  );
}

export default function Profile() {
  return (
    <Avatar
      size={40}
      person={{
        name: 'Gregorio Y. Zara',
        imageId: '7vQD0fP'
      }}
    />
  );
}
```

```js src/utils.js
export function getImageUrl(person, size) {
  return (
    'https://react.dev/images/docs/scientists/' +
    person.imageId +
    size +
    '.jpg'
  );
}
```

```css
.avatar { margin: 20px; border-radius: 50%; }
```

:::info[交互示例]
[在 React 官方文档运行或编辑此示例 ↗](https://react.dev/learn/passing-props-to-a-component#adjust-the-image-size-based-on-a-prop)
:::

::::details[解答]

可以这样实现：

```js src/App.js
import { getImageUrl } from './utils.js';

function Avatar({ person, size }) {
  let thumbnailSize = 's';
  if (size > 90) {
    thumbnailSize = 'b';
  }
  return (
    <img
      className="avatar"
      src={getImageUrl(person, thumbnailSize)}
      alt={person.name}
      width={size}
      height={size}
    />
  );
}

export default function Profile() {
  return (
    <>
      <Avatar
        size={40}
        person={{
          name: 'Gregorio Y. Zara',
          imageId: '7vQD0fP'
        }}
      />
      <Avatar
        size={120}
        person={{
          name: 'Gregorio Y. Zara',
          imageId: '7vQD0fP'
        }}
      />
    </>
  );
}
```

```js src/utils.js
export function getImageUrl(person, size) {
  return (
    'https://react.dev/images/docs/scientists/' +
    person.imageId +
    size +
    '.jpg'
  );
}
```

```css
.avatar { margin: 20px; border-radius: 50%; }
```

:::info[交互示例]
[在 React 官方文档运行或编辑此示例 ↗](https://react.dev/learn/passing-props-to-a-component#adjust-the-image-size-based-on-a-prop)
:::

还可以考虑 [`window.devicePixelRatio`](https://developer.mozilla.org/en-US/docs/Web/API/Window/devicePixelRatio)，从而在高 DPI 屏幕上显示更清晰的图片：

```js src/App.js
import { getImageUrl } from './utils.js';

const ratio = window.devicePixelRatio;

function Avatar({ person, size }) {
  let thumbnailSize = 's';
  if (size * ratio > 90) {
    thumbnailSize = 'b';
  }
  return (
    <img
      className="avatar"
      src={getImageUrl(person, thumbnailSize)}
      alt={person.name}
      width={size}
      height={size}
    />
  );
}

export default function Profile() {
  return (
    <>
      <Avatar
        size={40}
        person={{
          name: 'Gregorio Y. Zara',
          imageId: '7vQD0fP'
        }}
      />
      <Avatar
        size={70}
        person={{
          name: 'Gregorio Y. Zara',
          imageId: '7vQD0fP'
        }}
      />
      <Avatar
        size={120}
        person={{
          name: 'Gregorio Y. Zara',
          imageId: '7vQD0fP'
        }}
      />
    </>
  );
}
```

```js src/utils.js
export function getImageUrl(person, size) {
  return (
    'https://react.dev/images/docs/scientists/' +
    person.imageId +
    size +
    '.jpg'
  );
}
```

```css
.avatar { margin: 20px; border-radius: 50%; }
```

:::info[交互示例]
[在 React 官方文档运行或编辑此示例 ↗](https://react.dev/learn/passing-props-to-a-component#adjust-the-image-size-based-on-a-prop)
:::

Props 让你能在 `Avatar` 组件内部封装此类逻辑（并在需要时修改），因此任何人都可以使用 `<Avatar>` 组件，而不用思考图片是如何被请求以及调整大小的。

::::

#### 通过 `children` prop 传递 JSX {#passing-jsx-in-a-children-prop}

从下面的标记中提取一个 `Card` 组件，通过 `children` prop 向它传递不同的 JSX：

```js
export default function Profile() {
  return (
    <div>
      <div className="card">
        <div className="card-content">
          <h1>Photo</h1>
          <img
            className="avatar"
            src="https://react.dev/images/docs/scientists/OKS67lhm.jpg"
            alt="Aklilu Lemma"
            width={70}
            height={70}
          />
        </div>
      </div>
      <div className="card">
        <div className="card-content">
          <h1>About</h1>
          <p>Aklilu Lemma was a distinguished Ethiopian scientist who discovered a natural treatment to schistosomiasis.</p>
        </div>
      </div>
    </div>
  );
}
```

```css
.card {
  width: fit-content;
  margin: 20px;
  padding: 20px;
  border: 1px solid #aaa;
  border-radius: 20px;
  background: #fff;
}
.card-content {
  text-align: center;
}
.avatar {
  margin: 10px;
  border-radius: 50%;
}
h1 {
  margin: 5px;
  padding: 0;
  font-size: 24px;
}
```

:::info[交互示例]
[在 React 官方文档运行或编辑此示例 ↗](https://react.dev/learn/passing-props-to-a-component#passing-jsx-in-a-children-prop)
:::

:::details[提示]

放在组件标签中的所有 JSX 内容都会作为 `children` prop 传给该组件。

:::

::::details[解答]

下面是在两个地方使用 `Card` 组件的方法：

```js
function Card({ children }) {
  return (
    <div className="card">
      <div className="card-content">
        {children}
      </div>
    </div>
  );
}

export default function Profile() {
  return (
    <div>
      <Card>
        <h1>Photo</h1>
        <img
          className="avatar"
          src="https://react.dev/images/docs/scientists/OKS67lhm.jpg"
          alt="Aklilu Lemma"
          width={100}
          height={100}
        />
      </Card>
      <Card>
        <h1>About</h1>
        <p>Aklilu Lemma was a distinguished Ethiopian scientist who discovered a natural treatment to schistosomiasis.</p>
      </Card>
    </div>
  );
}
```

```css
.card {
  width: fit-content;
  margin: 20px;
  padding: 20px;
  border: 1px solid #aaa;
  border-radius: 20px;
  background: #fff;
}
.card-content {
  text-align: center;
}
.avatar {
  margin: 10px;
  border-radius: 50%;
}
h1 {
  margin: 5px;
  padding: 0;
  font-size: 24px;
}
```

:::info[交互示例]
[在 React 官方文档运行或编辑此示例 ↗](https://react.dev/learn/passing-props-to-a-component#passing-jsx-in-a-children-prop)
:::

如果希望所有 `Card` 始终带有标题，也可以将 `title` 作为单独的 prop：

```js
function Card({ children, title }) {
  return (
    <div className="card">
      <div className="card-content">
        <h1>{title}</h1>
        {children}
      </div>
    </div>
  );
}

export default function Profile() {
  return (
    <div>
      <Card title="Photo">
        <img
          className="avatar"
          src="https://react.dev/images/docs/scientists/OKS67lhm.jpg"
          alt="Aklilu Lemma"
          width={100}
          height={100}
        />
      </Card>
      <Card title="About">
        <p>Aklilu Lemma was a distinguished Ethiopian scientist who discovered a natural treatment to schistosomiasis.</p>
      </Card>
    </div>
  );
}
```

```css
.card {
  width: fit-content;
  margin: 20px;
  padding: 20px;
  border: 1px solid #aaa;
  border-radius: 20px;
  background: #fff;
}
.card-content {
  text-align: center;
}
.avatar {
  margin: 10px;
  border-radius: 50%;
}
h1 {
  margin: 5px;
  padding: 0;
  font-size: 24px;
}
```

:::info[交互示例]
[在 React 官方文档运行或编辑此示例 ↗](https://react.dev/learn/passing-props-to-a-component#passing-jsx-in-a-children-prop)
:::

::::
