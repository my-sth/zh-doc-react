---
title: "forwardRef"
slug: "reference/react/forwardRef"
original: "https://react.dev/reference/react/forwardRef"
sourceHash: "feafea7051456f057d544415da71be39e2442dcff7f98750e589eb178a29a4e0"
---

<span id="react-forwardref-title"></span>

:::warning[已弃用]
在 React 19 中，已经不再需要 `forwardRef`。请直接将 `ref` 作为 prop 传递。

`forwardRef` 将在未来的版本中被弃用。[点击此处了解更多](https://react.dev/blog/2024/04/25/react-19#ref-as-a-prop)。
:::

`forwardRef` 让你的组件能够通过 [ref](/zh-doc-react/learn/manipulating-the-dom-with-refs/) 向父组件暴露一个 DOM 节点。

```js
const SomeComponent = forwardRef(render)
```

## 参考 {#reference}

### `forwardRef(render)` {#forwardref}

调用 `forwardRef()`，让组件能够接收一个 ref，并将其转发给子组件：

```js
import { forwardRef } from 'react';

const MyInput = forwardRef(function MyInput(props, ref) {
  // ...
});
```

[请参阅下面的更多示例。](#usage)

#### 参数 {#parameters}

* `render`：组件的渲染函数。React 调用此函数时，会传入组件从父组件接收到的 props 和 `ref`。你返回的 JSX 将成为组件的输出。

#### 返回值 {#returns}

`forwardRef` 返回一个可以在 JSX 中渲染的 React 组件。与定义为普通函数的 React 组件不同，`forwardRef` 返回的组件还能够接收 `ref` prop。

#### 注意事项 {#caveats}

* 在 Strict Mode（严格模式）下，React 会**调用渲染函数两次**，以[帮助你发现意外的非纯操作](/zh-doc-react/reference/react/useState/#my-initializer-or-updater-function-runs-twice)。这是仅限开发环境的行为，不会影响生产环境。如果渲染函数是纯函数（本就应该如此），这不应影响组件的逻辑。其中一次调用的结果会被忽略。

### `render` 函数 {#render-function}

`forwardRef` 接收一个渲染函数作为参数。React 调用此函数时会传入 `props` 和 `ref`：

```js
const MyInput = forwardRef(function MyInput(props, ref) {
  return (
    <label>
      {props.label}
      <input ref={ref} />
    </label>
  );
});
```

#### 参数 {#render-parameters}

* `props`：父组件传入的 props。
* `ref`：父组件传入的 `ref` 属性。ref 可以是对象或函数。如果父组件未传入 ref，其值为 `null`。你应该将接收到的 `ref` 传给另一个组件，或者传给 [`useImperativeHandle`](/zh-doc-react/reference/react/useImperativeHandle/)。

#### 返回值 {#render-returns}

`forwardRef` 返回一个可以在 JSX 中渲染的 React 组件。与定义为普通函数的 React 组件不同，`forwardRef` 返回的组件能够接收 `ref` prop。

## 用法 {#usage}

### 向父组件暴露 DOM 节点 {#exposing-a-dom-node-to-the-parent-component}

默认情况下，每个组件的 DOM 节点都是私有的。不过，有时向父组件暴露 DOM 节点会很有用，例如允许父组件使其获得焦点。如果希望启用这一能力，可以用 `forwardRef()` 包裹组件定义：

```js {3,11}
import { forwardRef } from 'react';

const MyInput = forwardRef(function MyInput(props, ref) {
  const { label, ...otherProps } = props;
  return (
    <label>
      {label}
      <input {...otherProps} />
    </label>
  );
});
```

你会在 props 之后的第二个参数中收到 ref（步骤 1）。将其传给要暴露的 DOM 节点：

```js {8} [[1, 3, "ref"], [1, 8, "ref", 30]]
import { forwardRef } from 'react';

const MyInput = forwardRef(function MyInput(props, ref) {
  const { label, ...otherProps } = props;
  return (
    <label>
      {label}
      <input {...otherProps} ref={ref} />
    </label>
  );
});
```

这样，父组件 `Form` 就能够访问 `MyInput` 暴露的 `<input>` DOM 节点（步骤 2）：

```js [[1, 2, "ref"], [1, 10, "ref", 41], [2, 5, "ref.current"]]
function Form() {
  const ref = useRef(null);

  function handleClick() {
    ref.current.focus();
  }

  return (
    <form>
      <MyInput label="Enter your name:" ref={ref} />
      <button type="button" onClick={handleClick}>
        Edit
      </button>
    </form>
  );
}
```

这个 `Form` 组件[将 ref 传给](/zh-doc-react/reference/react/useRef/#manipulating-the-dom-with-a-ref) `MyInput`。`MyInput` 组件将该 ref *转发*给浏览器的 `<input>` 标签。这样，`Form` 组件就可以访问该 `<input>` DOM 节点，并调用其 [`focus()`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLElement/focus) 方法。

请注意，暴露组件内部 DOM 节点的 ref 会使得以后更难修改组件的内部实现。通常，你会从按钮或文本输入框等可复用的底层组件暴露 DOM 节点，却不会从头像或评论等应用层组件这样做。

#### 转发 ref 的示例 {#examples}

#### 使文本输入框获得焦点 {#focusing-a-text-input}

点击按钮会使输入框获得焦点。`Form` 组件定义了一个 ref，并将它传给 `MyInput` 组件。`MyInput` 将该 ref 转发给浏览器的 `<input>`，这样 `Form` 组件便可以使 `<input>` 获得焦点。

```js
import { useRef } from 'react';
import MyInput from './MyInput.js';

export default function Form() {
  const ref = useRef(null);

  function handleClick() {
    ref.current.focus();
  }

  return (
    <form>
      <MyInput label="Enter your name:" ref={ref} />
      <button type="button" onClick={handleClick}>
        Edit
      </button>
    </form>
  );
}
```

```js src/MyInput.js
import { forwardRef } from 'react';

const MyInput = forwardRef(function MyInput(props, ref) {
  const { label, ...otherProps } = props;
  return (
    <label>
      {label}
      <input {...otherProps} ref={ref} />
    </label>
  );
});

export default MyInput;
```

```css
input {
  margin: 5px;
}
```

:::info[交互示例]
[在 React 官方原文章节中运行、编辑此示例](https://react.dev/reference/react/forwardRef#focusing-a-text-input)。
:::

#### 播放和暂停视频 {#playing-and-pausing-a-video}

点击按钮会调用 `<video>` DOM 节点上的 [`play()`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLMediaElement/play) 和 [`pause()`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLMediaElement/pause) 方法。`App` 组件定义了一个 ref 并将其传给 `MyVideoPlayer` 组件。`MyVideoPlayer` 将该 ref 转发给浏览器的 `<video>` 节点，这样 `App` 组件便可以播放和暂停 `<video>`。

```js
import { useRef } from 'react';
import MyVideoPlayer from './MyVideoPlayer.js';

export default function App() {
  const ref = useRef(null);
  return (
    <>
      <button onClick={() => ref.current.play()}>
        Play
      </button>
      <button onClick={() => ref.current.pause()}>
        Pause
      </button>
      <br />
      <MyVideoPlayer
        ref={ref}
        src="https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4"
        type="video/mp4"
        width="250"
      />
    </>
  );
}
```

```js src/MyVideoPlayer.js
import { forwardRef } from 'react';

const VideoPlayer = forwardRef(function VideoPlayer({ src, type, width }, ref) {
  return (
    <video width={width} ref={ref}>
      <source
        src={src}
        type={type}
      />
    </video>
  );
});

export default VideoPlayer;
```

```css
button { margin-bottom: 10px; margin-right: 10px; }
```

:::info[交互示例]
[在 React 官方原文章节中运行、编辑此示例](https://react.dev/reference/react/forwardRef#playing-and-pausing-a-video)。
:::

### 在多个组件之间转发 ref {#forwarding-a-ref-through-multiple-components}

你可以将 `ref` 转发给 `MyInput` 这样的自定义组件，而不是直接转发给 DOM 节点：

```js {1,5}
const FormField = forwardRef(function FormField(props, ref) {
  // ...
  return (
    <>
      <MyInput ref={ref} />
      ...
    </>
  );
});
```

如果这个 `MyInput` 组件将 ref 转发给内部的 `<input>`，那么指向 `FormField` 的 ref 就会让你取得这个 `<input>`：

```js {2,5,10}
function Form() {
  const ref = useRef(null);

  function handleClick() {
    ref.current.focus();
  }

  return (
    <form>
      <FormField label="Enter your name:" ref={ref} isRequired={true} />
      <button type="button" onClick={handleClick}>
        Edit
      </button>
    </form>
  );
}
```

`Form` 组件定义一个 ref 并将它传给 `FormField`。`FormField` 将该 ref 转发给 `MyInput`，后者再将其转发给浏览器的 `<input>` DOM 节点。`Form` 正是通过这一过程访问该 DOM 节点。

```js
import { useRef } from 'react';
import FormField from './FormField.js';

export default function Form() {
  const ref = useRef(null);

  function handleClick() {
    ref.current.focus();
  }

  return (
    <form>
      <FormField label="Enter your name:" ref={ref} isRequired={true} />
      <button type="button" onClick={handleClick}>
        Edit
      </button>
    </form>
  );
}
```

```js src/FormField.js
import { forwardRef, useState } from 'react';
import MyInput from './MyInput.js';

const FormField = forwardRef(function FormField({ label, isRequired }, ref) {
  const [value, setValue] = useState('');
  return (
    <>
      <MyInput
        ref={ref}
        label={label}
        value={value}
        onChange={e => setValue(e.target.value)}
      />
      {(isRequired && value === '') &&
        <i>Required</i>
      }
    </>
  );
});

export default FormField;
```

```js src/MyInput.js
import { forwardRef } from 'react';

const MyInput = forwardRef((props, ref) => {
  const { label, ...otherProps } = props;
  return (
    <label>
      {label}
      <input {...otherProps} ref={ref} />
    </label>
  );
});

export default MyInput;
```

```css
input, button {
  margin: 5px;
}
```

:::info[交互示例]
[在 React 官方原文章节中运行、编辑此示例](https://react.dev/reference/react/forwardRef#forwarding-a-ref-through-multiple-components)。
:::

### 暴露命令式句柄，而非 DOM 节点 {#exposing-an-imperative-handle-instead-of-a-dom-node}

你可以不暴露整个 DOM 节点，而是暴露一个称为*命令式句柄*的自定义对象，它提供的方法更为受限。为此，需要定义另一个 ref 来保存 DOM 节点：

```js {2,6}
const MyInput = forwardRef(function MyInput(props, ref) {
  const inputRef = useRef(null);

  // ...

  return <input {...props} ref={inputRef} />;
});
```

将接收到的 `ref` 传给 [`useImperativeHandle`](/zh-doc-react/reference/react/useImperativeHandle/)，并指定希望通过 ref 暴露的值：

```js {6-15}
import { forwardRef, useRef, useImperativeHandle } from 'react';

const MyInput = forwardRef(function MyInput(props, ref) {
  const inputRef = useRef(null);

  useImperativeHandle(ref, () => {
    return {
      focus() {
        inputRef.current.focus();
      },
      scrollIntoView() {
        inputRef.current.scrollIntoView();
      },
    };
  }, []);

  return <input {...props} ref={inputRef} />;
});
```

如果某个组件获得了指向 `MyInput` 的 ref，它将只接收到你的 `{ focus, scrollIntoView }` 对象，而不是 DOM 节点。这样，你就可以将暴露的 DOM 节点相关信息限制在最低必要范围。

```js
import { useRef } from 'react';
import MyInput from './MyInput.js';

export default function Form() {
  const ref = useRef(null);

  function handleClick() {
    ref.current.focus();
    // This won't work because the DOM node isn't exposed:
    // ref.current.style.opacity = 0.5;
  }

  return (
    <form>
      <MyInput placeholder="Enter your name" ref={ref} />
      <button type="button" onClick={handleClick}>
        Edit
      </button>
    </form>
  );
}
```

```js src/MyInput.js
import { forwardRef, useRef, useImperativeHandle } from 'react';

const MyInput = forwardRef(function MyInput(props, ref) {
  const inputRef = useRef(null);

  useImperativeHandle(ref, () => {
    return {
      focus() {
        inputRef.current.focus();
      },
      scrollIntoView() {
        inputRef.current.scrollIntoView();
      },
    };
  }, []);

  return <input {...props} ref={inputRef} />;
});

export default MyInput;
```

```css
input {
  margin: 5px;
}
```

:::info[交互示例]
[在 React 官方原文章节中运行、编辑此示例](https://react.dev/reference/react/forwardRef#exposing-an-imperative-handle-instead-of-a-dom-node)。
:::

[深入了解命令式句柄的使用。](/zh-doc-react/reference/react/useImperativeHandle/)

:::warning[陷阱]
**不要过度使用 ref。** 只应将 ref 用于无法通过 props 表达的*命令式*行为，例如滚动到某个节点、使节点获得焦点、触发动画、选中文本等。

**如果某种行为可以通过 prop 表达，就不应该使用 ref。** 例如，与其从 `Modal` 组件暴露诸如 `{ open, close }` 的命令式句柄，不如让它接收 `isOpen` prop，如 `<Modal isOpen={isOpen} />`。[Effect](/zh-doc-react/learn/synchronizing-with-effects/) 可以帮助你通过 props 暴露命令式行为。
:::

## 故障排查 {#troubleshooting}

### 我的组件被 forwardRef 包裹，但指向它的 ref 始终为 null {#my-component-is-wrapped-in-forwardref-but-the-ref-to-it-is-always-null}

这通常意味着你忘了实际使用接收到的 `ref`。

例如，这个组件没有对它的 `ref` 做任何处理：

```js {1}
const MyInput = forwardRef(function MyInput({ label }, ref) {
  return (
    <label>
      {label}
      <input />
    </label>
  );
});
```

要修复这个问题，请将 `ref` 继续传给 DOM 节点或者另一个能够接收 ref 的组件：

```js {1,5}
const MyInput = forwardRef(function MyInput({ label }, ref) {
  return (
    <label>
      {label}
      <input ref={ref} />
    </label>
  );
});
```

如果某些逻辑是有条件执行的，指向 `MyInput` 的 `ref` 也可能为 `null`：

```js {1,5}
const MyInput = forwardRef(function MyInput({ label, showInput }, ref) {
  return (
    <label>
      {label}
      {showInput && <input ref={ref} />}
    </label>
  );
});
```

如果 `showInput` 为 `false`，ref 就不会被转发给任何节点，指向 `MyInput` 的 ref 将一直为空。条件隐藏在另一个组件中时尤其容易忽略这个问题，例如下例中的 `Panel`：

```js {5,7}
const MyInput = forwardRef(function MyInput({ label, showInput }, ref) {
  return (
    <label>
      {label}
      <Panel isExpanded={showInput}>
        <input ref={ref} />
      </Panel>
    </label>
  );
});
```
