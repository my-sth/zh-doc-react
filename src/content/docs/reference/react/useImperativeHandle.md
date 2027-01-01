---
title: "useImperativeHandle"
slug: "reference/react/useImperativeHandle"
original: "https://react.dev/reference/react/useImperativeHandle"
sourceHash: "c0ee31ab97c0b08f86836e639cdcbc4472c6cddb250174c83162941267131265"
---

<span id="react-useimperativehandle-title"></span>

`useImperativeHandle` 是一个 React Hook，用来定制作为 [ref](/zh-doc-react/learn/manipulating-the-dom-with-refs/) 暴露的句柄。

```js
useImperativeHandle(ref, createHandle, dependencies?)
```

## 参考 {#reference}

### `useImperativeHandle(ref, createHandle, dependencies?)` {#useimperativehandle}

在组件顶层调用 `useImperativeHandle`，以定制组件暴露的 ref 句柄：

```js
import { useImperativeHandle } from 'react';

function MyInput({ ref }) {
  useImperativeHandle(ref, () => {
    return {
      // ... your methods ...
    };
  }, []);
  // ...
```

[查看下方更多示例。](#usage)

#### 参数 {#parameters}

- `ref`：作为 prop 传给 `MyInput` 组件的 `ref`。
- `createHandle`：一个无参函数，返回你希望暴露的 ref 句柄。ref 句柄可以具有任意类型。通常返回包含待暴露方法的对象。
- **可选** `dependencies`：`createHandle` 代码中引用的所有响应式值的列表。响应式值包括 props、state，以及直接在组件函数体中声明的所有变量和函数。如果你的静态检查器已[针对 React 进行配置](/zh-doc-react/learn/editor-setup/#linting)，它将检查每一个响应式值是否都已被正确列为依赖项。依赖项列表必须具有固定数量的项，并以 `[dep1, dep2, dep3]` 这样的内联方式编写。React 使用 [`Object.is`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/is) 比较每项依赖的当前值和前一次的值。如果重新渲染导致某个依赖项发生变化，或者省略了此参数，则 `createHandle` 函数会重新执行，新创建的句柄将被赋给 ref。

:::info[说明]
从 React 19 开始，[可以将 `ref` 作为 prop 接收](https://react.dev/blog/2024/12/05/react-19#ref-as-a-prop)。在 React 18 及更早的版本中，需要通过 [`forwardRef`](/zh-doc-react/reference/react/forwardRef/) 获取 `ref`。
:::

#### 返回值 {#returns}

`useImperativeHandle` 返回 `undefined`。

## 用法 {#usage}

### 向父组件暴露自定义 ref 句柄 {#exposing-a-custom-ref-handle-to-the-parent-component}

要向父级暴露 DOM 节点，请将 `ref` prop 传给该节点。

```js {2}
function MyInput({ ref }) {
  return <input ref={ref} />;
};
```

在上述代码中，[指向 `MyInput` 的 ref 将接收 `<input>` DOM 节点](/zh-doc-react/learn/manipulating-the-dom-with-refs/)。不过，也可以改为暴露自定义值。要定制暴露的句柄，请在组件顶层调用 `useImperativeHandle`：

```js {4-8}
import { useImperativeHandle } from 'react';

function MyInput({ ref }) {
  useImperativeHandle(ref, () => {
    return {
      // ... your methods ...
    };
  }, []);

  return <input />;
};
```

注意，上面的代码不再将 `ref` 传给 `<input>`。

例如，假设你不想暴露整个 `<input>` DOM 节点，只希望暴露其中的两个方法：`focus` 和 `scrollIntoView`。为此，请将真实的浏览器 DOM 节点保存在一个独立的 ref 中，然后使用 `useImperativeHandle` 暴露一个仅包含希望父组件调用的方法的句柄：

```js {7-14}
import { useRef, useImperativeHandle } from 'react';

function MyInput({ ref }) {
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

  return <input ref={inputRef} />;
};
```

现在，如果父组件拿到了指向 `MyInput` 的 ref，就能调用它的 `focus` 和 `scrollIntoView` 方法，但无法完整访问底层 `<input>` DOM 节点。

:::info[交互示例]
[在 React 官方原文章节中运行、编辑此示例](https://react.dev/reference/react/useImperativeHandle#exposing-a-custom-ref-handle-to-the-parent-component)
:::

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
import { useRef, useImperativeHandle } from 'react';

function MyInput({ ref, ...props }) {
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
};

export default MyInput;
```

```css
input {
  margin: 5px;
}
```

### 暴露自己的命令式方法 {#exposing-your-own-imperative-methods}

通过命令式句柄暴露的方法不必与 DOM 方法完全一致。例如，下面的 `Post` 组件通过命令式句柄暴露了 `scrollAndFocusAddComment` 方法。当你点击按钮时，父级 `Page` 就能滚动评论列表，*并且*使输入框获得焦点：

:::info[交互示例]
[在 React 官方原文章节中运行、编辑此示例](https://react.dev/reference/react/useImperativeHandle#exposing-your-own-imperative-methods)
:::

```js
import { useRef } from 'react';
import Post from './Post.js';

export default function Page() {
  const postRef = useRef(null);

  function handleClick() {
    postRef.current.scrollAndFocusAddComment();
  }

  return (
    <>
      <button onClick={handleClick}>
        Write a comment
      </button>
      <Post ref={postRef} />
    </>
  );
}
```

```js src/Post.js
import { useRef, useImperativeHandle } from 'react';
import CommentList from './CommentList.js';
import AddComment from './AddComment.js';

function Post({ ref }) {
  const commentsRef = useRef(null);
  const addCommentRef = useRef(null);

  useImperativeHandle(ref, () => {
    return {
      scrollAndFocusAddComment() {
        commentsRef.current.scrollToBottom();
        addCommentRef.current.focus();
      }
    };
  }, []);

  return (
    <>
      <article>
        <p>Welcome to my blog!</p>
      </article>
      <CommentList ref={commentsRef} />
      <AddComment ref={addCommentRef} />
    </>
  );
};

export default Post;
```

```js src/CommentList.js
import { useRef, useImperativeHandle } from 'react';

function CommentList({ ref }) {
  const divRef = useRef(null);

  useImperativeHandle(ref, () => {
    return {
      scrollToBottom() {
        const node = divRef.current;
        node.scrollTop = node.scrollHeight;
      }
    };
  }, []);

  let comments = [];
  for (let i = 0; i < 50; i++) {
    comments.push(<p key={i}>Comment #{i}</p>);
  }

  return (
    <div className="CommentList" ref={divRef}>
      {comments}
    </div>
  );
}

export default CommentList;
```

```js src/AddComment.js
import { useRef, useImperativeHandle } from 'react';

function AddComment({ ref }) {
  return <input placeholder="Add comment..." ref={ref} />;
}

export default AddComment;
```

```css
.CommentList {
  height: 100px;
  overflow: scroll;
  border: 1px solid black;
  margin-top: 20px;
  margin-bottom: 20px;
}
```

:::warning[注意]
**不要过度使用 ref。** ref 应仅用于无法通过 props 表达的*命令式行为*，例如滚动到某个节点、使节点聚焦、触发动画、选中文本等。

**如果某项行为可以通过 prop 表达，就不应该使用 ref。** 例如，与其让 `Modal` 组件暴露 `{ open, close }` 这样的命令式句柄，不如使用 `isOpen` prop，例如 `<Modal isOpen={isOpen} />`。[Effect](/zh-doc-react/learn/synchronizing-with-effects/) 可以帮助你通过 props 暴露命令式行为。
:::
